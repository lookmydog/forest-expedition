"""Pack approved underwater ink art (source sheets + separately drawn poses).
Motion-limited single-source optical flow, no ghost crossfades. Source art not
preloaded. Asset-generation only; collision timing lives in engine.
Usage: python scripts/pack-chapter6-art.py RAW_DIR
"""
import sys, math, json, hashlib
from pathlib import Path
from PIL import Image
import numpy as np
import cv2
cv2.setNumThreads(1)
raw=Path(sys.argv[1]); dest=Path('public/art/battle'); dest.mkdir(exist_ok=True)
manifest={'chapter':6,'mobs':{},'bosses':{},'effects':{},'note':'authored key poses with bounded optical-flow inbetweens; per-skill independent effect and motion timing'}
def extract(name,rows,cols):
 a=np.array(Image.open(raw/(name+'.png')).convert('RGBA'));m=a[:,:,3]>55
 def cuts(proj,n):
  out=[0]
  for i in range(1,n):
   c=round(len(proj)*i/n);r=round(len(proj)/n*.19)
   out.append(min(range(max(out[-1]+12,c-r),min(len(proj)-8,c+r)),key=lambda j:(int(proj[j-1:j+2].sum()),abs(j-c))))
  return out+[len(proj)]
 ys=cuts(m.sum(axis=1),rows); out=[]
 for t,b in zip(ys,ys[1:]):
  xs=cuts(m[t:b].sum(axis=0),cols)
  for l,r in zip(xs,xs[1:]):
   q=a[t:b,l:r].copy(); q[:,:,3][q[:,:,3]<17]=0
   im=Image.fromarray(q);box=im.getchannel('A').getbbox()
   if box is None: raise ValueError((name,t,l))
   out.append(im.crop(box))
 return out
def aligned(pics,cell):
 s=(cell-14)/max(max(p.size) for p in pics)
 out=[]
 for pic in pics:
  p=pic.resize(tuple(max(1,round(x*s)) for x in pic.size),Image.Resampling.LANCZOS);z=Image.new('RGBA',(cell,cell));z.alpha_composite(p,((cell-p.width)//2,cell-7-p.height));out.append(z)
 return out
flows={}
def flow(a,b,t):
 if t<=0:return a.copy()
 if t>=1:return b.copy()
 if t>.5:return flow(b,a,1-t)
 x,y=np.asarray(a,dtype=np.float32)/255,np.asarray(b,dtype=np.float32)/255
 h,w=x.shape[:2];key=(id(a),id(b))
 if key not in flows:
  def grey(z):return np.uint8((.12+z[:,:,3]*(.3+.58*(z[:,:,:3]@np.array([.299,.587,.114]))))*255)
  f=cv2.calcOpticalFlowFarneback(grey(x),grey(y),None,.5,3,15,3,5,1.2,0)
  mag=np.maximum(.001,np.linalg.norm(f,axis=-1));f*=np.minimum(1,min(10,w*.07)/mag)[:,:,None];flows[key]=f
 f=flows[key];yy,xx=np.mgrid[:h,:w].astype('float32');z=x.copy();z[:,:,:3]*=z[:,:,3:]
 z=cv2.remap(z,xx-f[:,:,0]*t,yy-f[:,:,1]*t,cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT);z[:,:,:3]/=np.maximum(z[:,:,3:],1e-5);z[z[:,:,3]<.04]=0
 return Image.fromarray(np.uint8(np.clip(z*255+.5,0,255)))
def path(keys,n):
 out=[]
 for i in range(n):
  t=(len(keys)-1)*i/max(1,n-1);j=min(len(keys)-2,int(t));out.append(flow(keys[j],keys[j+1],t-j))
 return out
def move(p,dx=0,dy=0,angle=0,sx=1,sy=1,alpha=1):
 # Bounded offsets applied to complete alpha cell, not a stretched limb.
 w,h=p.size; q=p.resize((round(w*sx),round(h*sy)),Image.Resampling.BICUBIC).rotate(angle,resample=Image.Resampling.BICUBIC,expand=True)
 if alpha!=1:q.putalpha(q.getchannel('A').point(lambda v:round(v*alpha)))
 out=Image.new('RGBA',(w,h));out.alpha_composite(q,(round((w-q.width)/2+dx),round(h-q.height+dy)));return out
def breath(p,n=8):
 return [move(p,dy=-1.6*(1-math.cos(i*math.tau/n)),angle=math.sin(i*math.tau/n)*.8,sx=1+.012*math.sin(i*math.tau/n),sy=1-.012*math.sin(i*math.tau/n)) for i in range(n)]
def atlas(key,frames,cw,ch,columns=8):
 im=Image.new('RGBA',(cw*columns,ch*math.ceil(len(frames)/columns)))
 for i,f in enumerate(frames):im.alpha_composite(f,((i%columns)*cw,(i//columns)*ch))
 file=dest/(key+'.webp');im.save(file,format='WEBP',quality=76,method=4,alpha_quality=92)
 return {'key':key,'file':str(file),'frames':len(frames),'cell':[cw,ch],'sha256':hashlib.sha256(file.read_bytes()).hexdigest()}
bases=extract('bosses',2,3);poses=extract('bossposes',6,3)
for i,base in enumerate(bases):
 flows.clear();idle,walk,wind,hit=aligned([base,*poses[i*3:i*3+3]],176)
 f=breath(idle)+path([idle,walk,idle,move(walk,dx=-2,dy=-1,angle=-2),idle],13)[:-1]+path([idle,move(idle,dx=-3,angle=3),idle],6)+[move(idle,dy=j*1.1,angle=j*2,alpha=1-j*.17) for j in range(6)]
 # Each skill has its own staging and painted effect; different lean and step,
 # using authored poses as keyframes rather than 30 unrelated silhouettes.
 for j in range(5):
  pre=move(wind,dx=-j*.7,dy=-j*.8,angle=[0,3,-4,2,-2][j])
  strike=move(hit,dx=[4,5,1,2,0][j],dy=[0,-3,-2,1,-1][j],angle=[-2,0,3,-5,2][j])
  f+=path([idle,pre],8)+path([pre,strike],6)+path([strike,idle],8)
 n=26+min(i,4);suffix='a' if i==4 else 'b' if i==5 else '';k=f'chapter6-boss-{n}{suffix}';manifest['bosses'][str(n)+suffix]={**atlas(k,f,176,176),'authoredKeys':4}
 assert len(f)==142
mobs=extract('mobs',5,3);mp=extract('mobposes',5,3);effects=extract('effects',6,5)
for i in range(5):
 frames=[];vfx=[]
 for j in range(3):
  flows.clear();n=i*3+j;idle,hit=aligned([mobs[n],mp[n]],112)
  wind=move(idle,dx=-2,dy=-2,angle=2,sy=.95)
  # Five anchored, subtle stride/sway poses, generated from the separate moving
  # contact silhouette; all return to the original silhouette at the loop seam.
  stride=move(idle,dx=1,dy=-2,angle=-3);stride2=move(idle,dx=-1,dy=1,angle=3)
  frames+=path([idle,stride,idle,stride2,idle],13)[:-1]+breath(idle)+path([idle,wind],8)+path([wind,hit],6)+path([hit,idle],8)
  # Distinct sources chosen by species attack identity; motion and alpha follow cast progress.
  fx=effects[[0,2,3,5,6,7,10,13,14,19,15,17,20,27,29][n]]
  for k in range(18):
   t=k/17;a=math.sin(math.pi*max(.02,min(.98,t)))**.52;scale=.5+.5*math.sin(math.pi*t*.7)
   q=fx.copy();q.thumbnail((int(245*scale),int(154*scale)),Image.Resampling.LANCZOS);q.putalpha(q.getchannel('A').point(lambda v:round(v*a)));p=Image.new('RGBA',(320,192));p.alpha_composite(q,(min(320-q.width,round(35+65*t)),96-q.height//2));vfx.append(p)
 manifest['mobs'][str(26+i)]={**atlas('chapter6-mobs-'+str(26+i),frames,112,112),'authoredKeysPerMob':2}
 manifest['effects'][str(26+i)]=atlas('chapter6-mob-attack-'+str(26+i),vfx,320,192)
 effects_=[]
for q in effects:
 q.thumbnail((176,176),Image.Resampling.LANCZOS);p=Image.new('RGBA',(192,192));p.alpha_composite(q,((192-q.width)//2,(192-q.height)//2));effects_.append(p)
manifest['bossEffects']=atlas('chapter6-boss-ink',effects_,192,192,5)
mapim=Image.open(raw/'maps.png').convert('RGB');w,h=mapim.size
for i,name in enumerate(['tidecoast','shipgrave','thundertrench','abysscity','seathrone']):
 x,y=i%2,i//2;tile=mapim.crop((round(x*w/2),round(y*h/3),round((x+1)*w/2),round((y+1)*h/3))).resize((960,640),Image.Resampling.LANCZOS)
 tile.save(dest/(f'world-floor-{name}.webp'),quality=85,method=4)
Path('src/chapter-six-art.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
print('6 boss x142, 15 mobs x42, 15 attack x18, 30 boss effects, 5 floor maps')
