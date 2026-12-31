"""Prepare the generated 5×6 colored ink effect sheet for actual game rendering.
Keep the source alpha, trim low-alpha edge speckle, isolate each cell and fit its
painted alpha inside the circular/elliptical footprint used by the game.
Usage: python scripts/pack-chapter5-boss-fx.py source.png"""
from PIL import Image,ImageOps,ImageFilter
import numpy as np, sys, hashlib, json
from pathlib import Path
src=Image.open(sys.argv[1]).convert('RGBA')
a=np.array(src); a[:,:,3]=np.clip((a[:,:,3].astype(float)-10)*255/245,0,255).astype('uint8');a[a[:,:,3]==0]=0
def cuts(v,n):
 out=[0];size=len(v)
 for i in range(1,n):
  center=round(size*i/n);window=round(size/n*.10)
  out.append(min(range(center-window,center+window+1),key=lambda x:(v[x-2:x+3].sum(),abs(x-center))))
 return out+[size]
ys=cuts((a[:,:,3]>55).sum(axis=1),6)
atlas=Image.new('RGBA',(192*5,192*8))
info=[]
for i in range(6):
 xs=cuts((a[ys[i]:ys[i+1],:,3]>55).sum(axis=0),5)
 for j in range(5):
  frame=i*5+j;p=Image.fromarray(a[ys[i]:ys[i+1],xs[j]:xs[j+1]].copy())
  box=p.getchannel('A').getbbox();assert box
  p=p.crop(box)
  # Aim projectile heads and laser streaks towards the canonical +X direction.
  if frame==15:p=p.rotate(145,Image.Resampling.BICUBIC,expand=True)
  elif frame in (21,22):p=p.rotate(-35,Image.Resampling.BICUBIC,expand=True)
  elif frame==5:p=p.rotate(-45,Image.Resampling.BICUBIC,expand=True)
  p=p.crop(p.getchannel('A').getbbox())
  # Stretch only the axial beam source to make it occupy the full painted lane.
  if frame in (10,22):p=p.resize((176,145),Image.Resampling.LANCZOS)
  # Enforce an inscribed ellipse/circle by scaling, never clipping an effect.
  ar=np.asarray(p);yy,xx=np.where(ar[:,:,3]>8)
  max_r=max(1,np.hypot(xx-(p.width-1)/2,yy-(p.height-1)/2).max())
  scale=min(184/max(p.size),91/max_r)
  p=p.resize((max(1,round(p.width*scale)),max(1,round(p.height*scale))),Image.Resampling.LANCZOS)
  canvas=Image.new('RGBA',(192,192));canvas.alpha_composite(p,((192-p.width)//2,(192-p.height)//2))
  alpha=canvas.getchannel('A')
  # Single soft dark-pigment halo improves bright gold readability on beige maps.
  rim=Image.new('RGBA',(192,192),(77,49,31,0))
  rim.putalpha(alpha.filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(.8)).point(lambda a:round(a*.32)))
  rim.alpha_composite(canvas);canvas=rim
  arr=np.array(canvas);arr[arr[:,:,3]<8]=0
  canvas=Image.fromarray(arr);atlas.alpha_composite(canvas,(j*192,i*192))
  mask=arr[:,:,3]>10; assert mask.sum()>350,(frame,mask.sum())
  info.append({'frame':frame,'alphaPixels':int(mask.sum()),'sha256':hashlib.sha256(arr.tobytes()).hexdigest()})
assert len(set(x['sha256'] for x in info))==30
# The sun prominence has two different inner radii. Map its painted ring
# onto the exact outer damage band, with a clean transparent center.
ring=np.asarray(atlas.crop((2*192,5*192,3*192,6*192))).copy()
yy,xx=np.mgrid[:192,:192].astype('float32');dx=xx-95.5;dy=yy-95.5;rr=np.hypot(dx,dy)
for slot,inner in [(30,85/159),(31,165/241)]:
 lo=inner*96+1.5;hi=94
 source=38+(rr-lo)*(53/(hi-lo))
 fac=source/np.maximum(rr,.01)
 sx=np.clip(95.5+dx*fac,0,190.999);sy=np.clip(95.5+dy*fac,0,190.999)
 x0=np.floor(sx).astype(int);y0=np.floor(sy).astype(int);wx=(sx-x0)[:,:,None];wy=(sy-y0)[:,:,None]
 z=np.uint8(ring[y0,x0]*(1-wx)*(1-wy)+ring[y0,x0+1]*wx*(1-wy)+ring[y0+1,x0]*(1-wx)*wy+ring[y0+1,x0+1]*wx*wy)
 z[(rr<lo)|(rr>hi)]=0;z[z[:,:,3]<8]=0
 atlas.alpha_composite(Image.fromarray(z),((slot%5)*192,(slot//5)*192))
 info.append({'frame':slot,'alphaPixels':int((z[:,:,3]>10).sum()),'sha256':hashlib.sha256(z.tobytes()).hexdigest()})

# Radial eclipse arcs: the original painted sun is cut into one canonical
# quarter-wedge. Three rotated copies form one eclipse, never three suns.
for slot,frame,global_,half in [(32,14,False,np.pi/4),(33,29,True,np.pi/4),(34,29,True,5*np.pi/18)]:
 source=np.asarray(atlas.crop(((frame%5)*192,(frame//5)*192,(frame%5+1)*192,(frame//5+1)*192))).copy()
 y,x=np.mgrid[:192,:192].astype('float32')
 X=(x+.5)/192;Y=((y+.5)/192-.5)*2*np.sin(half);R=np.hypot(X,Y);A=np.arctan2(Y,X)
 # The full-map cast has a central corona and an extended smoky edge; its
 # real radius is unchanged. Smaller eclipse uses the normal painted radius.
 if global_:
  sr=np.where(R<.39,R/.39*90,78+7*np.sin(R*18+A*12))
  fog=np.where(R<.39,1,np.maximum(.13,.6*(1-R)))
 else:
  sr=R*94;fog=np.ones_like(R)
 sx=np.clip(95.5+np.cos(A)*sr,0,190.999);sy=np.clip(95.5+np.sin(A)*sr,0,190.999)
 x0=np.floor(sx).astype(int);y0=np.floor(sy).astype(int);wx=(sx-x0)[:,:,None];wy=(sy-y0)[:,:,None]
 z=np.uint8(source[y0,x0]*(1-wx)*(1-wy)+source[y0,x0+1]*wx*(1-wy)+source[y0+1,x0]*(1-wx)*wy+source[y0+1,x0+1]*wx*wy)
 z[:,:,3]=np.uint8(z[:,:,3]*fog)
 mask=(R<=.992)&(np.abs(Y)<=X*np.tan(half)-.002)
 z[~mask]=0;z[z[:,:,3]<8]=0
 assert not np.any(z[~mask,3])
 atlas.alpha_composite(Image.fromarray(z),((slot%5)*192,(slot//5)*192))
 info.append({'frame':slot,'alphaPixels':int((z[:,:,3]>10).sum()),'sha256':hashlib.sha256(z.tobytes()).hexdigest()})
# Poison cloud uses the established watercolor poison ground texture.
ground=Image.open('public/art/battle/world-ink-ground-v2.webp').convert('RGBA');cols=ground.width//192
poison=ground.crop(((7%cols)*192,(7//cols)*192,(7%cols+1)*192,(7//cols+1)*192))
a=np.array(poison);a[rr>93]=0;a[a[:,:,3]<8]=0
atlas.alpha_composite(Image.fromarray(a),(0,7*192))
info.append({'frame':35,'alphaPixels':int((a[:,:,3]>10).sum()),'sha256':hashlib.sha256(a.tobytes()).hexdigest()})
path=Path('public/art/battle/chapter5-boss-ink-v2.webp');atlas.save(path,lossless=True,method=6)
Path('src/chapter-five-boss-fx-art.json').write_text(json.dumps({'key':'chapter5-boss-ink-v2','cell':192,'frames':36,'sha256':hashlib.sha256(path.read_bytes()).hexdigest(),'cells':info},indent=2)+'\n')
bg=Image.new('RGBA',atlas.size,'#5a4e3b');bg.alpha_composite(atlas);bg.convert('RGB').resize((720,864)).save('/tmp/chapter5-boss-ink-v2.jpg')
print(path,path.stat().st_size)
