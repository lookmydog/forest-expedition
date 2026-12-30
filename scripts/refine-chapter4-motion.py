"""Pack sharp Chapter 4 key drawings and dedicated anticipation/contact/recovery cels.

Inputs: original boss material manifest, old mob sheets directory, authored
stage 16/18 3x6 key sheets and stage 17/19 6x4 key sheet. The transparent
sprite drawings are externally authored; this script only crops, anchors and
packs them into renderer cells. Between close poses use *single source* warp
(no cross-dissolve / double wing). Keep exact endpoints.
"""
from pathlib import Path
import argparse,json,math
from PIL import Image
import cv2
import numpy as np
cv2.setNumThreads(1)

def key_grid(path,rows,cols):
    im=Image.open(path).convert('RGBA');a=np.array(im);mask=a[:,:,3]>75
    def seam(proj,c,r):
        return min(range(max(2,c-r),min(len(proj)-2,c+r)),key=lambda x:(int(proj[x-2:x+2].sum()),abs(c-x)))
    ys=([0,198,390,610,809,1010,im.height] if rows==6 else [0]+[seam(mask.sum(axis=1),round(i*im.height/rows),round(im.height/rows*.19)) for i in range(1,rows)]+[im.height])
    result=[]
    for j in range(rows):
        xs=[0]+[seam(mask[ys[j]:ys[j+1]].sum(axis=0),round(i*im.width/cols),round(im.width/cols*.20)) for i in range(1,cols)]+[im.width]
        row=[]
        for i in range(cols):
            z=a[ys[j]:ys[j+1],xs[i]:xs[i+1]].copy()
            n,l,stats,_=cv2.connectedComponentsWithStats((z[:,:,3]>55).astype('uint8'),8)
            big=max(stats[1:,4]); keep=[k for k in range(1,n) if stats[k,4]>=max(24,big*.018)]
            m=cv2.dilate(np.isin(l,keep).astype('uint8'),np.ones((3,3),'uint8'))
            z[:,:,3]*=m; z[z[:,:,3]<24]=0
            p=Image.fromarray(z);box=p.getchannel('A').getbbox()
            assert box and box[2]-box[0]>45 and box[3]-box[1]>35,(path,j,i,box)
            row.append(p.crop(box))
        result.append(row)
    return result

def align(poses,old,cell=112):
    # Match approved sprite's typical apparent size rather than independently
    # stretching every pose. Leave room for raised wings / extended limbs.
    oldbox=old.getchannel('A').getbbox(); ref=poses[0]
    scale=min((oldbox[2]-oldbox[0])/ref.width,(oldbox[3]-oldbox[1])/ref.height,
              104/max(max(p.size) for p in poses))
    result=[]
    for p in poses:
        p=p.resize((max(1,round(p.width*scale)),max(1,round(p.height*scale))),Image.Resampling.LANCZOS)
        out=Image.new('RGBA',(cell,cell));out.alpha_composite(p,((cell-p.width)//2,105-p.height));result.append(out)
    return result

def cel(im,n,c):
    cols=im.width//c
    return im.crop((n%cols*c,n//cols*c,(n%cols+1)*c,(n//cols+1)*c))

def warp(a,b,t):
    if t<=0:return a.copy()
    if t>=1:return b.copy()
    # No alpha or RGB blending between independent drawings. Warp a single
    # close pose toward the next source, cap the displacement to preserve anatomy.
    if t>.5:return warp(b,a,1-t)
    x,y=np.asarray(a,dtype=np.float32)/255,np.asarray(b,dtype=np.float32)/255
    h,w=x.shape[:2]
    def grey(z):return np.uint8((.12+z[:,:,3]*(.3+.58*(z[:,:,:3]@np.array([.299,.587,.114]))))*255)
    f=cv2.calcOpticalFlowFarneback(grey(x),grey(y),None,.5,4,21,4,7,1.5,0)
    mag=np.maximum(.001,np.linalg.norm(f,axis=-1));f*=np.minimum(1,w*.12/mag)[:,:,None]
    yy,xx=np.mgrid[:h,:w].astype('float32');p=x.copy();p[:,:,:3]*=p[:,:,3:]
    z=cv2.remap(p,xx-f[:,:,0]*t,yy-f[:,:,1]*t,cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT)
    z[:,:,:3]/=np.maximum(z[:,:,3:],1e-5);z[z[:,:,3]<.045]=0
    return Image.fromarray(np.uint8(np.clip(z*255+.5,0,255)))

def path(keys,n):
    result=[]
    for i in range(n):
        s=(len(keys)-1)*i/max(1,n-1);j=min(len(keys)-2,int(s));result.append(warp(keys[j],keys[j+1],s-j))
    return result

def atlas(out,frames,c,cols=8):
    im=Image.new('RGBA',(cols*c,math.ceil(len(frames)/cols)*c))
    for i,p in enumerate(frames):
        assert p.size==(c,c) and p.getchannel('A').getextrema()[1]>150
        im.alpha_composite(p,(i%cols*c,i//cols*c))
    im.save(out,quality=80 if c==176 else 84,alpha_quality=96,method=4)

def mobs(args):
    sheet16=key_grid(args.stage16,3,6);sheet18=key_grid(args.stage18,3,6);other=key_grid(args.other,6,4)
    for stage,rows in [(16,sheet16),(17,other[:3]),(18,sheet18),(19,other[3:])]:
        old=Image.open(Path(args.old)/f'chapter4-mobs-{stage}.webp').convert('RGBA')
        frames=[]
        for j,row in enumerate(rows):
            prior=[cel(old,j*24+i,112) for i in range(24)]
            d=align(row,prior[8])
            if len(d)==6:
                neutral,a,b,c,wind,hit=d
                gait=[neutral,a,b,c,neutral]
            else:
                neutral,a,wind,hit=d
                # Two new key drawings; do not mix geometrically inconsistent
                # old art into the gait. The eight cels follow a single-source warp.
                gait=[neutral,a,neutral]
            motion=path(gait,9)[:-1]
            float_loop=motion if stage==18 or stage==19 and j==2 else [neutral]*8
            windup=path([neutral,a,wind],6)
            travel=path([wind,a,hit],6)
            settle=path([hit,a,neutral],6)
            hurt=path([neutral,prior[20],neutral],4)
            death=path([neutral,prior[20],prior[22]],4)
            seq=motion+float_loop+windup+travel+settle+hurt+death
            assert len(seq)==42
            frames.extend(seq)
        atlas(Path(args.dest)/f'chapter4-mobs-{stage}.webp',frames,112)

def bosses(args):
    src=Path(args.boss_source)
    manifest=json.loads((src/'manifest.json').read_text())
    for stage,b in zip(('frostwood','glacier','blizzard','permafrost'),manifest['bosses'].values()):
        im=Image.open(src/b['key_atlas']).convert('RGBA')
        k=[cel(im,i,320).resize((176,176),Image.Resampling.LANCZOS) for i in range(16)]
        idle=[k[0]]*4
        walk=path([k[0],k[1],k[0],k[2],k[0]],9)
        hurt=path([k[0],k[3],k[0]],5)
        dead=path([k[14],k[15]],5)
        frames=idle+walk+hurt+dead
        for i in range(5):
            # Independent, explicit clocks. Windup reaches wind key, strike
            # starts from that key and reaches impact, recovery ends neutral.
            w,h=k[4+i*2],k[5+i*2]
            frames+=path([k[0],w],6)+path([w,h],4)+path([h,k[0]],6)
        assert len(frames)==103
        atlas(Path(args.dest)/f'chapter4-boss-{stage}.webp',frames,176)

if __name__=='__main__':
    p=argparse.ArgumentParser()
    for name in ('boss-source','old','stage16','stage18','other','dest'):p.add_argument('--'+name,required=True)
    a=p.parse_args();mobs(a);bosses(a)
