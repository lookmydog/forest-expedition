"""Rebuild Chapter VI cast animations from reviewed idle and distinct skill art.
Usage: python scripts/refine-chapter6-boss-casts.py <new 6x5 contact sprite sheet>
Requires Pillow, numpy, opencv; output 172 cels/form. Existing base sprite/feet
remain the reference, and runtime silhouette normalization prevents size jumps.
"""
from pathlib import Path
import numpy as np
import cv2,sys,json,hashlib,math
from PIL import Image,ImageDraw
cv2.setNumThreads(1)
A=Path('public/art/battle'); manifest=Path('src/chapter-six-art.json'); data=json.loads(manifest.read_text())
sheet=np.asarray(Image.open(sys.argv[1]).convert('RGBA')).copy()
sheet[:,:,3][sheet[:,:,3]<35]=0
mask=sheet[:,:,3]>75
def cuts(proj,n):
 res=[0]
 for i in range(1,n):
  c=round(len(proj)*i/n);w=round(len(proj)/n*.21)
  res.append(min(range(max(res[-1]+50,c-w),min(len(proj)-50,c+w)),key=lambda j:(int(proj[j-1:j+2].sum()),abs(j-c))))
 return res+[len(proj)]
ys=cuts(mask.sum(axis=1),6);print('rows',ys,flush=True)
rows=[]
for t,b in zip(ys,ys[1:]):
 xs=cuts(mask[t:b].sum(axis=0),5);print('cols',xs,flush=True);row=[]
 for l,r in zip(xs,xs[1:]):
  q=sheet[t:b,l:r].copy()
  n,labels,stats,_=cv2.connectedComponentsWithStats((q[:,:,3]>70).astype(np.uint8))
  assert n>1
  largest=stats[1:,4].max();keep=[k for k in range(1,n) if stats[k,4]>=max(9,largest*.055)]
  # remove brush haze/background and stray neighbor fragment
  valid=cv2.dilate(np.isin(labels,keep).astype(np.uint8),np.ones((5,5),np.uint8))
  q[:,:,3]*=valid
  pic=Image.fromarray(q);box=pic.getchannel('A').getbbox()
  assert box and min(box[2]-box[0],box[3]-box[1])>40
  row.append(pic.crop(box))
 rows.append(row)
def cel(im,i):
 c=im.width//176;return im.crop((i%c*176,i//c*176,(i%c+1)*176,(i//c+1)*176))
def mass(p):return np.sqrt(np.sum((np.asarray(p)[:,:,3]/255.)**1.5))
def align(p,ref):
 pic=p.crop(p.getchannel('A').getbbox());scale=min(mass(ref)/mass(pic),164/max(pic.size))
 pic=pic.resize(tuple(max(1,round(x*scale)) for x in pic.size),Image.Resampling.LANCZOS);z=Image.new('RGBA',(176,176));z.alpha_composite(pic,((176-pic.width)//2,169-pic.height));return z
def shift(p,dx=0,dy=0,angle=0):
 q=p.rotate(angle,Image.Resampling.BICUBIC,expand=False);z=Image.new('RGBA',p.size);z.alpha_composite(q,(round(dx),round(dy)));return z
def warp(a,b,t):
 if t<=0:return a.copy()
 if t>=1:return b.copy()
 if t>.5:return warp(b,a,1-t)
 x,y=np.asarray(a,dtype=np.float32)/255,np.asarray(b,dtype=np.float32)/255
 def grey(z):return np.uint8((.12+z[:,:,3]*(.3+.58*(z[:,:,:3]@np.array([.299,.587,.114]))))*255)
 f=cv2.calcOpticalFlowFarneback(grey(x),grey(y),None,.5,4,21,4,7,1.5,0);mag=np.maximum(.001,np.linalg.norm(f,axis=-1));f*=np.minimum(1,13/mag)[:,:,None]
 yy,xx=np.mgrid[:176,:176].astype('float32');z=x.copy();z[:,:,:3]*=z[:,:,3:]
 z=cv2.remap(z,xx-f[:,:,0]*t,yy-f[:,:,1]*t,cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT);z[:,:,:3]/=np.maximum(z[:,:,3:],1e-5);z[z[:,:,3]<.045]=0
 return Image.fromarray(np.uint8(np.clip(z*255+.5,0,255)))
def path(keys,n):
 out=[]
 for i in range(n):
  t=(len(keys)-1)*i/(n-1);j=min(len(keys)-2,int(t));out.append(warp(keys[j],keys[j+1],t-j))
 return out
def atlas(frames,file):
 cols=8;im=Image.new('RGBA',(176*cols,176*math.ceil(len(frames)/cols)))
 for i,f in enumerate(frames):im.alpha_composite(f,(i%cols*176,i//cols*176))
 im.save(file,'WEBP',quality=80,alpha_quality=95,method=4)
preview=Image.new('RGB',(6*176,6*176),'#99a6a5')
keys=['26','27','28','29','30a','30b']
for i,k in enumerate(keys):
 file=A/f'chapter6-boss-{k}.webp';old=Image.open(Path(sys.argv[2])/file.name if len(sys.argv)>2 else file).convert('RGBA')
 idle=cel(old,0);walk=align(cel(old,11),idle);wind=align(cel(old,39),idle)
 # Preserve original idle/hurt/death. Correct the small previous walk pose.
 frames=[cel(old,j) for j in range(8)]+path([idle,walk,idle,shift(walk,dx=-2,angle=-2),idle],13)[:-1]+[cel(old,j) for j in range(20,32)]
 preview.paste(idle,(0,i*176),idle)
 for j,raw in enumerate(rows[i]):
  hit=align(raw,idle);preview.paste(hit,((j+1)*176,i*176),hit)
  anticipate=shift(wind,dx=-2-j*.45,angle=[2,-2,1,3,-3][j])
  # actual hit art begins at contact, the final windup approaches it.
  near=warp(anticipate,hit,.32)
  follow=shift(hit,dx=[2,4,1,0,-2][j],dy=[0,-2,-1,1,0][j],angle=[-2,2,-1,1,0][j])
  frames+=path([idle,anticipate,near],10)+path([hit,follow,hit],8)+path([hit,anticipate,idle],10)
 assert len(frames)==172
 atlas(frames,file);b=data['bosses'][k];b['frames']=len(frames);b['authoredKeys']=9;b['sha256']=hashlib.sha256(file.read_bytes()).hexdigest()
 print(k,len(frames),file.stat().st_size,flush=True)
manifest.write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
preview.save('/tmp/bossfix-review/pose-contact-sheet.jpg',quality=92)
