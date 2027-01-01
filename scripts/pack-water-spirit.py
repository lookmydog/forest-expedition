"""Pack approved watercolor source artwork. Sixteen authored poses, optical-flow inbetweens."""
import sys,math,cv2
from pathlib import Path
import numpy as np
from PIL import Image,ImageOps
cv2.setNumThreads(1)
A=Path('public/art/battle');C=176
def read(path):return Image.open(path).convert('RGBA')
def grid(src,nx,ny):
 a=np.array(src);a[:,:,3][a[:,:,3]<40]=0
 mask=a[:,:,3]>90
 def cuts(proj,n):
  out=[0]
  for i in range(1,n):
   c=round(len(proj)*i/n);w=round(len(proj)/n*.16)
   out.append(min(range(c-w,c+w),key=lambda j:(int(proj[j-1:j+2].sum()),abs(j-c))))
  return out+[len(proj)]
 ys=cuts(mask.sum(1),ny);result=[]
 for top,bottom in zip(ys,ys[1:]):
  xs=cuts(mask[top:bottom].sum(0),nx)
  for l,r in zip(xs,xs[1:]):
   q=a[top:bottom,l:r].copy();n,labels,stats,_=cv2.connectedComponentsWithStats((q[:,:,3]>70).astype(np.uint8));largest=stats[1:,4].max();keep=[k for k in range(1,n) if stats[k,4]>=max(8,largest*.045)]
   q[:,:,3]*=cv2.dilate(np.isin(labels,keep).astype(np.uint8),np.ones((5,5),np.uint8))
   im=Image.fromarray(q);result.append(im.crop(im.getbbox()))
 return result
def align(q):
 s=min(158/q.width,158/q.height);q=q.resize((round(q.width*s),round(q.height*s)),Image.Resampling.LANCZOS);im=Image.new('RGBA',(C,C));im.alpha_composite(q,((C-q.width)//2,164-q.height));return im
def shift(q,dx,dy,angle=0):
 i=Image.new('RGBA',(C,C));i.alpha_composite(q.rotate(angle,Image.Resampling.BICUBIC),(round(dx),round(dy)));return i
def warp(a,b,t):
 if t<=0:return a.copy()
 if t>=1:return b.copy()
 if t>.5:return warp(b,a,1-t)
 x,y=np.asarray(a,dtype=np.float32)/255,np.asarray(b,dtype=np.float32)/255
 def gray(z):return np.uint8((.12+z[:,:,3]*(.3+.58*(z[:,:,:3]@np.array([.299,.587,.114]))))*255)
 f=cv2.calcOpticalFlowFarneback(gray(x),gray(y),None,.5,4,21,4,7,1.5,0);mag=np.maximum(.001,np.linalg.norm(f,axis=-1));f*=np.minimum(1,13/mag)[:,:,None]
 yy,xx=np.mgrid[:C,:C].astype('float32');z=x.copy();z[:,:,:3]*=z[:,:,3:];z=cv2.remap(z,xx-f[:,:,0]*t,yy-f[:,:,1]*t,cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT);z[:,:,:3]/=np.maximum(z[:,:,3:],1e-5);z[z[:,:,3]<.045]=0
 return Image.fromarray(np.uint8(np.clip(z*255+.5,0,255)))
def path(keys,n):
 out=[]
 for i in range(n):
  t=(len(keys)-1)*i/(n-1);j=min(len(keys)-2,int(t));out.append(warp(keys[j],keys[j+1],t-j))
 return out
def atlas(frames,file,cell,cols):
 out=Image.new('RGBA',(cell*cols,cell*math.ceil(len(frames)/cols)))
 for i,q in enumerate(frames):out.alpha_composite(q,(i%cols*cell,i//cols*cell))
 out.save(file,'WEBP',quality=81,alpha_quality=95,method=4)
keys=[align(q) for q in grid(read(sys.argv[1]),4,4)]
# Source idle/prayer look left while the locomotion and attack keys look right.
# Normalize before interpolation so the body does not turn backwards mid-cast.
for n in (0,1):keys[n]=ImageOps.mirror(keys[n])
idle=keys[0];frames=path([idle,shift(idle,0,-4),idle],12)+path([keys[2],keys[3],keys[2]],16)+path([idle,keys[6],shift(keys[6],3,-2),idle],10)+path([idle,keys[4],keys[5],idle],12)+path([idle,keys[7],idle],6)
frames+=path([idle,keys[7],shift(keys[7],0,5,12)],8)
frames+=path([keys[8],shift(keys[8],0,-3),keys[8]],12)+path([keys[9],shift(keys[9],0,-4),keys[9]],12)
for i in range(8):
 k=keys[i+8];wind=shift(keys[1],0,1,2);frames+=path([idle,wind,warp(wind,k,.32)],10)+path([k,shift(k,2,-2,-2),k],8)+path([k,wind,idle],10)
assert len(frames)==312
atlas(frames,A/'water-player-motion.webp',C,16)
if '--motion-only' in sys.argv:sys.exit(0)
portrait=read(sys.argv[2]);portrait.thumbnail((720,720),Image.Resampling.LANCZOS);portrait.save(A/'water-portrait.webp',quality=91,method=6)
idle.save(A/'water-icon.webp',quality=90)
# Approved user icons, exact circular mask and no white background.
icons=Image.open(sys.argv[3]).convert('RGBA')
for i in range(8):
 x=[218,585,951,1318][i%4];y=[244,620][i//4];d=160
 im=icons.crop((x-d,y-d,x+d,y+d)).resize((96,96),Image.Resampling.LANCZOS);a=np.array(im);yy,xx=np.mgrid[:96,:96];a[:,:,3]=np.clip((47.5-np.hypot(xx-47.5,yy-47.5))*255,0,255).astype('uint8');Image.fromarray(a).save(A/f'water-skill-{i}.webp',quality=91)
preview=Image.new('RGBA',(C*4,C*4))
for i,k in enumerate(keys):preview.alpha_composite(k,(i%4*C,i//4*C))
preview.save('/tmp/water-poses.png')
if len(sys.argv)>4:
 fx=grid(read(sys.argv[4]),4,2);cells=[]
 for j,q in enumerate(fx):
  for i in range(12):
   u=i/11
   # Treat each full VFX as one shape, never repeating miniature stamps.
   rot=-(i/12*360) if j in (1,6) else 0
   k=q.rotate(rot,Image.Resampling.BICUBIC,expand=True) if rot else q
   span=181 if j in (1,3,5,6) else round(166+20*math.sin(math.pi*u))
   scale=min(span/k.width,span/k.height);k=k.resize((round(k.width*scale),round(k.height*scale)),Image.Resampling.LANCZOS)
   im=Image.new('RGBA',(192,192));im.alpha_composite(k,((192-k.width)//2,(192-k.height)//2));cells.append(im)
 atlas(cells,A/'water-player-fx.webp',192,12)
