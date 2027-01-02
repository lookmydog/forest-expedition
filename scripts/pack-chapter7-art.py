"""Pack generated sky-city ink art (source sheets + separately drawn poses).
Motion-limited single-source optical flow, no ghost crossfades. Source art not
preloaded. Asset-generation only; collision timing lives in engine.
Usage: python scripts/pack-chapter7-art.py RAW_DIR
"""
import sys, math, json, hashlib
from pathlib import Path
from PIL import Image
import numpy as np
from scipy.ndimage import gaussian_filter, map_coordinates
raw=Path(sys.argv[1]); dest=Path('public/art/battle'); dest.mkdir(exist_ok=True)
manifest={'chapter':7,'mobs':{},'bosses':{},'effects':{},'note':'generated key poses with bounded local motion inbetweens; per-skill independent effect and motion timing'}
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
   q=a[t:b,l:r].copy(); q[:,:,3]=np.uint8(np.clip((q[:,:,3].astype(float)-48)*255/207,0,255))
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
  # Local Lucas-Kanade flow with regularization; bound the displacement.
  ga=grey(x).astype(float)/255;gb=grey(y).astype(float)/255
  gy,gx=np.gradient(gaussian_filter((ga+gb)/2,1));it=gb-ga
  g=lambda v:gaussian_filter(v,4)
  xx=g(gx*gx)+.001;yy=g(gy*gy)+.001;xy=g(gx*gy);xt=g(gx*it);yt=g(gy*it)
  det=xx*yy-xy*xy;f=np.stack([(xy*yt-yy*xt)/det,(xy*xt-xx*yt)/det],axis=-1)
  mag=np.maximum(.001,np.linalg.norm(f,axis=-1));f*=np.minimum(1,min(10,w*.07)/mag)[:,:,None];flows[key]=f
 f=flows[key];yy,xx=np.mgrid[:h,:w].astype('float32');z=x.copy();z[:,:,:3]*=z[:,:,3:]
 z=np.stack([map_coordinates(z[:,:,k],[yy-f[:,:,1]*t,xx-f[:,:,0]*t],order=1,mode="constant") for k in range(4)],axis=-1);z[:,:,:3]/=np.maximum(z[:,:,3:],1e-5);z[z[:,:,3]<.04]=0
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

bosses=extract('bosses',6,4)
for i in range(6):
 flows.clear();idle,walk,wind,hit=aligned(bosses[4*i:4*i+4],176)
 # Match projected alpha-area at contact to idle (bounded scale correction;
 # anchors remain at feet). Avoid shrink when separate poses include VFX.
 def norm(q):
  a=np.asarray(q)[:,:,3]; b=np.asarray(idle)[:,:,3]; k=max(.89,min(1.11,math.sqrt((b>96).sum()/max(1,(a>96).sum()))))
  return move(q,sx=k,sy=k)
 walk,wind,hit=map(norm,[walk,wind,hit])
 f=breath(idle)+path([idle,walk,idle,move(walk,dx=-2,dy=-1,angle=-2),idle],13)[:-1]+path([idle,move(idle,dx=-3,angle=3),idle],6)+[move(idle,dy=j*1.1,angle=j*2,alpha=1-j*.17) for j in range(6)]
 for j in range(5):
  pre=move(wind,dx=[-3,-1,-2,0,2][j],dy=[-2,-5,0,-1,-3][j],angle=[-4,2,-3,3,0][j])
  contact=move(hit,dx=[4,2,0,3,-1][j],dy=[0,-4,-2,0,-1][j],angle=[-2,0,4,-5,2][j])
  f+=path([idle,pre],10)+path([pre,contact],8)+path([contact,idle],10)
 n=31+min(i,4);suffix='a' if i==4 else 'b' if i==5 else '';key=f'chapter7-boss-{n}{suffix}'
 manifest['bosses'][str(n)+suffix]={**atlas(key,f,176,176),'authoredKeys':4}
 assert len(f)==172
mobs=extract('mobs',5,6);fx=extract('effects',6,5)
for i in range(5):
 frames=[];vfx=[]
 for j in range(3):
  n=i*3+j;flows.clear();idle,hit=aligned(mobs[n*2:n*2+2],112)
  wind=move(idle,dx=-2,dy=-2,angle=2)
  frames+=path([idle,move(idle,dx=1,dy=-3,angle=-3),idle,move(idle,dx=-1,dy=1,angle=3),idle],13)[:-1]+breath(idle)+path([idle,wind],8)+path([wind,hit],6)+path([hit,idle],8)
  effect=fx[[0,4,1,6,2,5,10,12,11,15,17,19,20,28,25][n]]
  for k in range(18):
   t=k/17;a=math.sin(math.pi*max(.02,min(.98,t)))**.52;scale=.45+.55*math.sin(math.pi*t*.7)
   q=effect.copy();q.thumbnail((int(300*scale),int(174*scale)),Image.Resampling.LANCZOS);q.putalpha(q.getchannel('A').point(lambda v:round(v*a)));p=Image.new('RGBA',(320,192));p.alpha_composite(q,((320-q.width)//2,(192-q.height)//2));vfx.append(p)
 manifest['mobs'][str(31+i)]={**atlas('chapter7-mobs-'+str(31+i),frames,112,112),'authoredKeysPerMob':2}
 manifest['effects'][str(31+i)]=atlas('chapter7-mob-attack-'+str(31+i),vfx,320,192)
effects=[]
for q in fx:
 q.thumbnail((180,180),Image.Resampling.LANCZOS);p=Image.new('RGBA',(192,192));p.alpha_composite(q,((192-q.width)//2,(192-q.height)//2));effects.append(p)
manifest['bossEffects']=atlas('chapter7-boss-ink',effects,192,192,5)
mapim=Image.open(raw/'maps.png').convert('RGB');w,h=mapim.size
for i,name in enumerate(['cloudroad','mirrorhall','clocktower','skytemple','skythrone']):
 x,y=i%2,i//2;tile=mapim.crop((round(x*w/2),round(y*h/3),round((x+1)*w/2),round((y+1)*h/3))).resize((960,640),Image.Resampling.LANCZOS)
 tile.save(dest/(f'world-floor-{name}.webp'),quality=85,method=4)
Path('src/chapter-seven-art.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
print('6 bosses x172, 15 mobs x42, 15 attacks x18, 30 distinct boss effects, 5 floors')
