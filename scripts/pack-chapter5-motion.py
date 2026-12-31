"""Pack reviewed Chapter 5 hand-drawn key poses into transparent game sheets.
No cross-fade/ghost silhouettes. Use motion-limited single-source flow between
adjacent drawings and preserve each authored endpoint. Asset-only, not a release.
Usage: python scripts/pack-chapter5-motion.py RAW_DIR REVIEW_DIR
"""
from pathlib import Path
import sys, json, math, importlib.util
import numpy as np
import cv2
from PIL import Image,ImageDraw,ImageFont
cv2.setNumThreads(1)
spec=importlib.util.spec_from_file_location('motion',Path(__file__).with_name('refine-chapter4-motion.py'))
motion=importlib.util.module_from_spec(spec);spec.loader.exec_module(motion)
RAW=Path(sys.argv[1]); REVIEW=Path(sys.argv[2]); REVIEW.mkdir(parents=True,exist_ok=True)
DEST=Path('public/art/battle'); CJK='/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc'
FONT=ImageFont.truetype(CJK,19,index=3); SMALL=ImageFont.truetype(CJK,15,index=3)
STAGES=[
(21,'赤砂荒野',['赤砂獵犬','赤尾沙蠍','熔砂精靈'],'赤鬃獅王',['赤爪連擊','獅王追撲','赤砂咆哮','炎鬃旋斬','荒王反獵']),
(22,'流沙古城',['流沙毒蛇','青金聖甲蟲','沙影怨靈'],'沙蝕巨蛇',['毒牙噴射','流沙潛襲','巨尾橫掃','沙穴吞噬','蛇王蛻皮']),
(23,'日炎神殿',['日炎守衛','金羽靈鷹','曦光精靈'],'日曜神官',['日輪光束','聖炎落柱','日曜印記','光影交替','日蝕審判']),
(24,'黃金陵墓',['陵墓木乃伊','冥犬守衛','冥燈幽靈'],'不朽法老',['冥砂飛彈','王墓守衛','咒印連爆','黃金封棺','冥界審判']),
(25,'永晝王座',['金翼哨衛','赤金幼獅','日輪騎士'],'太陽神拉・第一型態',['金翼光刃','烈日追星','日冕旋光','神權鎮壓','日曜護體'])]
SECOND=('太陽神拉・第二型態',['神翼風暴','太陽墜擊','日珥環爆','永晝之火','日蝕終焉'])
def extract(path,rows,cols,cell):
 im=Image.open(path).convert('RGBA'); a=np.asarray(im).copy()
 # All generated files must have real alpha and blank grid gutters.
 if np.mean(a[:,:,3]<16)<.12:
  # Some generated alpha mattes include paper wash. Remove the low-alpha
  # background rather than baking a solid rectangle into the game.
  if np.percentile(a[:,:,3],25)>205: raise ValueError(f'{path} opaque background')
  a[:,:,3]=np.clip((a[:,:,3].astype(float)-175)*255/55,0,255).astype('uint8')
  if np.mean(a[:,:,3]<16)<.12: raise ValueError(f'{path} has no usable transparency')
 mask=a[:,:,3]>48
 def cuts(proj,num):
  size=len(proj);out=[0]
  for i in range(1,num):
   center=round(size*i/num); spread=round(size/num*.22)
   out.append(min(range(max(out[-1]+8,center-spread),min(size-8,center+spread)),key=lambda v:(int(proj[v-2:v+3].sum()),abs(v-center))))
  return out+[size]
 ys=cuts(mask.sum(axis=1),rows); rr=[]
 for j in range(rows):
  xs=cuts(mask[ys[j]:ys[j+1],:].sum(axis=0),cols)
  cells=[]
  for i in range(cols):
   z=a[ys[j]:ys[j+1],xs[i]:xs[i+1]].copy()
   z[:,:,3][z[:,:,3]<18]=0
   n,l,s,_=cv2.connectedComponentsWithStats((z[:,:,3]>35).astype('uint8'),8)
   if n<2: raise ValueError(f'empty {path} row {j} col {i}')
   biggest=max(s[1:,4]); keep=[k for k in range(1,n) if s[k,4]>=max(12,biggest*.008)]
   m=cv2.dilate(np.isin(l,keep).astype('uint8'),np.ones((5,5),'uint8'));z[:,:,3]*=m
   p=Image.fromarray(z);box=p.getchannel('A').getbbox()
   if not box or box[2]-box[0]<20 or box[3]-box[1]<20: raise ValueError((path,j,i,box))
   cells.append(p.crop(box))
  rr.append(cells)
 # Stable per-creature scaling: one factor across all poses.
 def align(poses):
  scale=(cell-12)/max(max(p.size) for p in poses)
  res=[]
  for p in poses:
   p=p.resize((max(1,round(p.width*scale)),max(1,round(p.height*scale))),Image.Resampling.LANCZOS)
   s=Image.new('RGBA',(cell,cell));s.alpha_composite(p,((cell-p.width)//2,cell-6-p.height));res.append(s)
  return res
 return [align(row) for row in rr] if rows==3 else align([p for row in rr for p in row])
def warp(a,b,t):
 if t<=0:return a.copy()
 if t>=1:return b.copy()
 if t>.5:return warp(b,a,1-t)
 x,y=np.asarray(a,dtype=np.float32)/255,np.asarray(b,dtype=np.float32)/255
 h,w=x.shape[:2]
 def grey(z):return np.uint8((.12+z[:,:,3]*(.3+.58*(z[:,:,:3]@np.array([.299,.587,.114]))))*255)
 f=cv2.calcOpticalFlowFarneback(grey(x),grey(y),None,.5,4,21,4,7,1.5,0)
 # A six-pixel minimum cell gutter prevents any intermediate artwork clipping.
 mag=np.maximum(.001,np.linalg.norm(f,axis=-1));f*=np.minimum(1,min(8,w*.055)/mag)[:,:,None]
 yy,xx=np.mgrid[:h,:w].astype('float32');p=x.copy();p[:,:,:3]*=p[:,:,3:]
 z=cv2.remap(p,xx-f[:,:,0]*t,yy-f[:,:,1]*t,cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT)
 z[:,:,:3]/=np.maximum(z[:,:,3:],1e-5);z[z[:,:,3]<.045]=0
 return Image.fromarray(np.uint8(np.clip(z*255+.5,0,255)))
def path(keys,n):
 out=[]
 for i in range(n):
  t=(len(keys)-1)*i/max(1,n-1);j=min(len(keys)-2,int(t))
  out.append(warp(keys[j],keys[j+1],t-j))
 return out
def pack(name,frames,cell):
 file=DEST/(name+'.webp');motion.atlas(file,frames,cell)
 return {'key':name,'cell':cell,'frames':len(frames),'file':str(file),'sha':__import__('hashlib').sha256(file.read_bytes()).hexdigest()}
def thumb(draw,text,x,y,font=FONT,col='#dfc99a'): draw.text((x,y),text,font=font,fill=col,anchor='mt')
def background(w,h):
 im=Image.new('RGB',(w,h),'#292b2b');d=ImageDraw.Draw(im);d.rectangle((12,12,w-13,h-13),outline='#7e6846',width=2);return im
def paste(im,frame,cx,by,scale=1):
 frame=frame.resize((round(frame.width*scale),round(frame.height*scale)),Image.Resampling.LANCZOS)
 im.paste(frame,(round(cx-frame.width/2),by-frame.height),frame)
def gif(path_,frames,ms=50):
 # stable global palette limits shimmering in player-facing GIF previews
 first=frames[0].convert('P',palette=Image.Palette.ADAPTIVE,colors=256)
 # choose palette from all key phases, not just idle
 montage=Image.new('RGB',(frames[0].width,frames[0].height*min(8,len(frames))))
 for j,i in enumerate(np.linspace(0,len(frames)-1,min(8,len(frames)),dtype=int)):montage.paste(frames[i],(0,j*frames[0].height))
 pal=montage.quantize(colors=256)
 q=[x.quantize(palette=pal,dither=Image.Dither.NONE) for x in frames]
 q[0].save(path_,save_all=True,append_images=q[1:],duration=ms,loop=0,optimize=False,disposal=2)
def breathe(p,n=8):
 out=[]
 for i in range(n):
  factor=1+.018*math.sin(2*math.pi*i/n)
  h=round(p.height*factor);z=p.resize((p.width,h),Image.Resampling.BICUBIC)
  canvas=Image.new('RGBA',p.size);canvas.alpha_composite(z,(0,p.height-h));out.append(canvas)
 return out
def mobframes(row):
 idle,a,b,c,wind,hit=row
 walk=path([idle,a,c,b,idle],13)[:-1]
 idleloop=breathe(idle)
 windup=path([idle,a,wind],8)
 contact=path([wind,hit],6)
 recover=path([hit,c,idle],8)
 # 42 frames, independent rest/move/wind/impact/recovery. No synthetic death poses
 # in this pre-review batch: death art will be authored after shape approval.
 return walk+idleloop+windup+contact+recover
def bossframes(k):
 idle=breathe(k[0])
 walk=path([k[0],k[1],k[0],k[2],k[0]],13)[:-1]
 hurt=path([k[0],k[3],k[0]],6)
 dead=path([k[0],k[14],k[15]],6)
 seq=idle+walk+hurt+dead
 for j in range(5):
  w,h=k[4+j*2:6+j*2]
  seq+=path([k[0],w],8)+path([w,h],6)+path([h,k[0]],8)
 return seq
manifest={'chapter':'赤砂失落王國','status':'art review only','mobs':{},'bosses':{},'frameContracts':{'mob':{'walk':[0,12],'idle':[12,8],'windup':[20,8],'contact':[28,6],'recovery':[34,8]},'boss':{'idle':[0,8],'walk':[8,12],'hurt':[20,6],'death':[26,6],'skills':{'offset':32,'stride':22,'windup':8,'contact':6,'recovery':8}}}}
for num,name,mobnames,bossname,skills in STAGES:
 src=RAW/f'm{num}.png'
 if src.exists():
  rows=extract(src,3,6,112);frames=[mobframes(r) for r in rows]
  assert all(len(f)==42 for f in frames)
  manifest['mobs'][str(num)]={'names':mobnames,**pack(f'chapter5-mobs-{num}',sum(frames,[]),112),'authoredKeys':18}
  canvases=[]
  for phase,begin,length in [('移動',0,12),('攻擊：預備／命中／收招',20,22)]:
   for i in range(length*2 if phase=='移動' else length):
    frame=background(780,266);d=ImageDraw.Draw(frame);thumb(d,f'{num}關  {name}　小怪｜{phase}',390,22)
    for j,n in enumerate(mobnames):
     x=145+j*245;paste(frame,frames[j][begin+i%length],x,205,1.25);thumb(d,n,x,220,SMALL)
    canvases.append(frame)
  gif(REVIEW/f'{num}-mobs.gif',canvases,60)
 for suffix,bn,ss in ([('a',bossname,skills),('b',*SECOND)] if num==25 else [('',bossname,skills)]):
  src=RAW/f'b{num}{suffix}.png'
  if not src.exists():continue
  k=extract(src,4,4,176);f=bossframes(k);assert len(f)==142
  key=f'{num}{suffix}';manifest['bosses'][key]={'name':bn,'skills':ss,**pack(f'chapter5-boss-{key}',f,176),'authoredKeys':16}
  canvases=[]
  for j,sk in enumerate(ss):
   for i in range(22):
    frame=background(540,320);d=ImageDraw.Draw(frame)
    thumb(d,f'{num}關  {bn}',270,20);thumb(d,f'{j+1}. {sk}',270,48,SMALL)
    paste(frame,f[32+j*22+i],270,278,1.15)
    thumb(d,'預備' if i<8 else '命中' if i<14 else '收招',270,290,SMALL)
    canvases.append(frame)
  gif(REVIEW/f'{key}-boss.gif',canvases,65)
(Path('src')/'chapter-five-art.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(manifest,ensure_ascii=False))
