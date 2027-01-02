"""Pack generated Earth Core Rift ink art (source sheets + separately drawn poses).
Motion-limited single-source optical flow, no ghost crossfades. Source art not
preloaded. Asset-generation only; collision timing lives in engine.
Usage: python scripts/pack-chapter8-art.py RAW_DIR
"""
import sys, math, json, hashlib
from pathlib import Path
from PIL import Image
import numpy as np
from scipy.ndimage import gaussian_filter, map_coordinates
raw=Path(sys.argv[1]); dest=Path('public/art/battle'); dest.mkdir(exist_ok=True)
manifest={'chapter':8,'mobs':{},'bosses':{},'effects':{},'note':'generated key poses with bounded local motion inbetweens; per-skill independent effect and motion timing'}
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
 file=dest/(key+'.webp');im.save(file,format='WEBP',quality=66,method=4,alpha_quality=92)
 return {'key':key,'file':str(file),'frames':len(frames),'cell':[cw,ch],'sha256':hashlib.sha256(file.read_bytes()).hexdigest()}

# Preserve generated alpha and trim only transparent padding; no chroma-keying.
parts=extract('parts',4,4); rawboss=Image.open(raw/'bosses.png').convert('RGBA')
xs=[0,458,886,1330,1774]; ys=[0,443,887]
bosses=[]
for i in [0,1,2,3,4]:
 r,c=divmod(i,4); p=rawboss.crop((xs[c],ys[r],xs[c+1],ys[r+1])); bosses.append(p.crop(p.getchannel('A').getbbox()))
# Boss 38 uses separate head/segments physically; full body atlas remains
# a reference pose for death and rendering outside the active segmented battle.
def solid(p,cell=176):
 p=p.copy();p.thumbnail((cell-18,cell-18),Image.Resampling.LANCZOS);q=Image.new('RGBA',(cell,cell));q.alpha_composite(p,((cell-p.width)//2,cell-8-p.height));return q
def normalized(p,base,cell=176):
 p=solid(p,cell);a=np.asarray(p)[:,:,3];b=np.asarray(base)[:,:,3];k=max(.88,min(1.15,math.sqrt((b>96).sum()/max(1,(a>96).sum()))));return move(p,sx=k,sy=k)
for i,(n,suffix) in enumerate([(36,''),(37,''),(37,'b'),(38,''),(39,'')]):
 flows.clear();base=solid(parts[8] if n==38 else bosses[i]); hit=normalized(parts[[2,4,5,8,12][i]],base)
 if n==38:hit=move(base,dx=1,dy=-3,angle=-4)
 frames=breath(base)+path([base,move(base,dx=2,dy=-4,angle=-2),base,move(base,dx=-2,dy=-2,angle=2),base],13)[:-1]+path([base,move(base,dx=-3,angle=3),base],6)+[move(base,dy=j*1.1,angle=j*2,alpha=1-j*.17) for j in range(6)]
 for k in range(5):
  pre=move(base,dx=[-4,-2,-1,1,-2][k],dy=[0,-3,-4,-2,-1][k],angle=[-2,1,-2,3,0][k])
  imp=move(hit,dx=[3,4,-2,2,0][k],dy=[-1,-2,-4,1,-3][k],angle=[3,0,2,-2,0][k])
  if n==36 and k in [1,4]:
   shell=normalized(parts[0],base)
   frames+=path([base,shell],10)
   # Rotate the actual shell around its own center, no foot-origin spin.
   sh=parts[0].copy();sh.thumbnail((138,138),Image.Resampling.LANCZOS)
   for j in range(8):
    q=sh.rotate(-j*45,resample=Image.Resampling.BICUBIC,expand=True)
    q.thumbnail((156,156),Image.Resampling.LANCZOS);cell=Image.new('RGBA',(176,176));cell.alpha_composite(q,((176-q.width)//2,168-q.height));frames.append(cell)
   frames+=path([shell,base],10)
  else:frames+=path([base,pre],10)+path([pre,imp],8)+path([imp,base],10)
 assert len(frames)==172
 key=f'chapter8-boss-{n}{suffix}'
 manifest['bosses'][str(n)+suffix]={**atlas(key,frames,176,176),'authoredKeys':2 if n!=38 else 1}
mobs=extract('mobs',4,3);hits=extract('mob-hits',4,3)
# VFX sheet uses alpha, with soft edges retained. Crop fixed equal cells so
# the diffuse glow cannot merge adjacent art.
fximg=Image.open(raw/'effects.png').convert('RGBA')
effects=[fximg.crop((i%3*512,i//3*256,(i%3+1)*512,(i//3+1)*256)) for i in range(12)]
def effectFrame(p,t,w=320,h=192):
 p=p.copy();p.thumbnail((int((w-12)*(.62+.38*t)),int((h-12)*(.62+.38*t))),Image.Resampling.LANCZOS)
 a=math.sin(math.pi*max(.03,min(.97,t)))**.45;p.putalpha(p.getchannel('A').point(lambda v:round(v*a)))
 q=Image.new('RGBA',(w,h));q.alpha_composite(p,((w-p.width)//2,(h-p.height)//2));return q
for i in range(4):
 frames=[];vfx=[]
 for j in range(3):
  n=i*3+j;flows.clear();idle=solid(mobs[n],112);hit=normalized(hits[n],idle,112)
  wind=move(idle,dx=-2,dy=-2,angle=2)
  frames+=path([idle,move(idle,dx=1,dy=-3,angle=-3),idle,move(idle,dx=-1,dy=1,angle=3),idle],13)[:-1]+breath(idle)+path([idle,wind],8)+path([wind,hit],6)+path([hit,idle],8)
  vfx+=[effectFrame(effects[n],k/17) for k in range(18)]
 assert len(frames)==126 and len(vfx)==54
 manifest['mobs'][str(i+36)]=atlas(f'chapter8-mobs-{i+36}',frames,112,112)
 manifest['effects'][str(i+36)]=atlas(f'chapter8-mob-attack-{i+36}',vfx,320,192)
def propCell(p):
 p=p.copy();p.thumbnail((190,190),Image.Resampling.LANCZOS);q=Image.new('RGBA',(192,192));q.alpha_composite(p,((192-p.width)//2,(192-p.height)//2));return q
manifest['parts']=atlas('chapter8-parts',[propCell(p) for p in parts],192,192,4)
manifest['bossEffects']=atlas('chapter8-effects',[propCell(p) for p in effects],192,192,4)
maps=Image.open(raw/'maps.png').convert('RGB')
for i,name in enumerate(['lavavein','magnetcave','deepchasm','silknest']):
 r,c=divmod(i,2);q=maps.crop((c*768,r*512,(c+1)*768,(r+1)*512)).resize((960,640),Image.Resampling.LANCZOS)
 q.save(dest/('world-floor-'+name+'.webp'),quality=77,method=4)
Path('src/chapter-eight-art.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2))
print(json.dumps({k:len(v) if isinstance(v,dict) else v for k,v in manifest.items()},ensure_ascii=False))
