"""Color-ink sprite inbetweens for existing monsters and bosses.
Uses premultiplied-alpha two-way optical flow on original approved cels.
Only rendered intermediate frames change; exact original contact keyframes,
foot anchors, gameplay collision & timing remain source assets.
Requires Pillow, numpy, opencv-python-headless.
"""
from pathlib import Path
import math
import numpy as np
from PIL import Image
import cv2
cv2.setNumThreads(1)

def read_cels(path, source_cell, target_cell, start=0, count=4):
    im=Image.open(path).convert('RGBA')
    cols=im.width//source_cell
    if im.width%source_cell or im.height%source_cell or start+count>cols*(im.height//source_cell):
        raise ValueError(f'Invalid source sheet: {path} {im.size} {source_cell}')
    return [im.crop((i%cols*source_cell,i//cols*source_cell,(i%cols+1)*source_cell,(i//cols+1)*source_cell)).resize((target_cell,target_cell),Image.Resampling.LANCZOS) for i in range(start,start+count)]

def intermediate_frames(a,b,ts):
    """Photosensitive colors and alpha are warped together. At divergent
    silhouettes reduce ghosts with robust confidence weights; preserve the
    union's actual bounding envelope. Does not draw from an unrelated pose.
    """
    A=np.asarray(a,dtype=np.float32)/255.;B=np.asarray(b,dtype=np.float32)/255.
    if A.shape!=B.shape or A.shape[2]!=4:raise ValueError('expected matching RGBA')
    h,w=A.shape[:2]
    # Alpha edge and painted luminance both help optical flow track feet,
    # face and weapons. The neutral background never appears in output.
    def gray(x):
        lum=.299*x[:,:,0]+.587*x[:,:,1]+.114*x[:,:,2]
        return np.uint8(np.clip((.12+x[:,:,3]*(.30+.58*lum))*255,0,255))
    g1,g2=gray(A),gray(B)
    def flow(a,b):
        f=cv2.calcOpticalFlowFarneback(a,b,None,.5,4,19 if w<160 else 25,4,7,1.5,0)
        mag=np.maximum(1e-3,np.linalg.norm(f,axis=2))
        return f*np.minimum(1,w*.23/mag)[:,:,None]
    F,R=flow(g1,g2),flow(g2,g1)
    yy,xx=np.mgrid[:h,:w].astype(np.float32)
    def premul(x):return np.concatenate([x[:,:,:3]*x[:,:,3:],x[:,:,3:]],axis=2)
    P,Q=premul(A),premul(B)
    def warp(im,f,t):
        return cv2.remap(im,xx-f[:,:,0]*t,yy-f[:,:,1]*t,cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT,borderValue=(0,0,0,0))
    # Same foot baseline / canvas, preserve silhouette bounds within old
    # frames' union plus one antialiasing pixel.
    mask=np.maximum(A[:,:,3],B[:,:,3])>0.045
    ys,xs=np.where(mask)
    if len(xs)==0:raise ValueError('empty source')
    x0,x1=max(0,int(xs.min())-1),min(w,int(xs.max())+2)
    y0,y1=max(0,int(ys.min())-1),min(h,int(ys.max())+2)
    bound=np.zeros((h,w),np.float32);bound[y0:y1,x0:x1]=1.
    output=[]
    for t in ts:
        if t<=0: output.append(a.copy());continue
        if t>=1: output.append(b.copy());continue
        L,M=warp(P,F,t),warp(Q,R,1-t)
        # Retain an opaque core rather than double transparent outlines.
        # A disagreement in alpha is most visible at silhouette edges;
        # choose a stronger nearby source there without extending bounds.
        v=L*(1-t)+M*t
        aL,aM=L[:,:,3],M[:,:,3]
        overlap=np.minimum(aL,aM)
        larger=np.maximum(aL,aM)
        alpha=np.clip(v[:,:,3]+.14*(larger-overlap)*math.sin(math.pi*t),0,1)*bound
        rgb=v[:,:,:3]/np.maximum(v[:,:,3:4],1e-5)
        pixels=np.dstack([np.clip(rgb,0,1),alpha]);pixels[alpha<.02]=0
        output.append(Image.fromarray(np.uint8(np.clip(pixels*255+.5,0,255)),'RGBA'))
    return output

def write_atlas(path,frames,cols,quality=83):
    if not frames or cols<=0:raise ValueError('empty atlas')
    w,h=frames[0].size
    rows=math.ceil(len(frames)/cols)
    sheet=Image.new('RGBA',(w*cols,h*rows))
    for i,cell in enumerate(frames):
        if cell.size!=(w,h):raise ValueError('inconsistent cell dimensions')
        if not cell.getchannel('A').getbbox():raise ValueError(f'empty cell {i}')
        sheet.alpha_composite(cell,(i%cols*w,i//cols*h))
    sheet.save(path,'WEBP',quality=quality,alpha_quality=92,method=4)
    return sheet.size,Path(path).stat().st_size
