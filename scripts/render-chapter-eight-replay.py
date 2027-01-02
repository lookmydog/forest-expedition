"""Render live-engine state traces with actual arena and sprite assets, not a browser capture."""
from PIL import Image,ImageDraw,ImageFont,ImageChops
from pathlib import Path
import math,json,sys,functools,numpy as np
SRC=Path(sys.argv[1]);OUT=Path(sys.argv[2]);OUT.mkdir(parents=True,exist_ok=True);A=Path('public/art/battle')
W,H=480,320;S=W/960
font='/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc';F=ImageFont.truetype(font,16,index=3);SM=ImageFont.truetype(font,12,index=3);SML=ImageFont.truetype(font,10,index=3)
names={'lavavein':'36 熔甲巨龜','magnetcave':'37 磁晶雙子','deepchasm':'38 深淵巨蜈','silknest':'39 裂界織魔','lavavein-mobs':'36 小怪','magnetcave-mobs':'37 小怪','deepchasm-mobs':'38 小怪','silknest-mobs':'39 小怪'}
@functools.lru_cache(maxsize=64)
def image(key):return Image.open(A/f'{key}.webp').convert('RGBA')
@functools.lru_cache(maxsize=2000)
def atlas(key,frame,cell):
 src=image(key);cols=src.width//cell;return src.crop((frame%cols*cell,frame//cols*cell,(frame%cols+1)*cell,(frame//cols+1)*cell))
def xy(x,y):return (round(x*S),round(y*S))
def zone_mask(z):
 a=Image.new('L',(W,H));d=ImageDraw.Draw(a);x,y=z['x'],z['y'];r=z['radius'];ang=z.get('angle',0)
 if z.get('shape')=='strip':
  w=z['halfWidth'];dx=math.cos(ang);dy=math.sin(ang)
  pts=[(x-dy*w,y+dx*w),(x+dx*r-dy*w,y+dy*r+dx*w),(x+dx*r+dy*w,y+dy*r-dx*w),(x+dy*w,y-dx*w)];d.polygon([xy(*p) for p in pts],fill=255)
 elif z.get('shape')=='sector':
  h=z['halfAngle'];pts=[(x,y)]+[(x+math.cos(ang-h+2*h*i/40)*r,y+math.sin(ang-h+2*h*i/40)*r) for i in range(41)];d.polygon([xy(*p) for p in pts],fill=255)
 else:
  d.ellipse((*xy(x-r,y-r),*xy(x+r,y+r)),fill=255);inner=z.get('inner') or 0
  if inner:d.ellipse((*xy(x-inner,y-inner),*xy(x+inner,y+inner)),fill=0)
 return a
def overlay(im,z,color,alpha):
 mask=zone_mask(z);layer=Image.new('RGBA',(W,H),color);layer.putalpha(mask.point(lambda v:round(v*alpha)));im.alpha_composite(layer)
 # Draw crisp outline from mask, preserving wedges and ring safe areas.
 from PIL import ImageFilter
 edge=ImageChops.subtract(mask,mask.filter(ImageFilter.MinFilter(3)));layer=Image.new('RGBA',(W,H),color);layer.putalpha(edge.point(lambda v:min(255,round(v*min(.94,alpha*4)))));im.alpha_composite(layer)
def inkfx(im,z,palette,alpha,frame):
 x,y=z['x'],z['y'];r=z['radius'];w=r*2;h=r*2;ang=z.get('angle',0)
 if z.get('shape')=='strip':x+=math.cos(ang)*r*.5;y+=math.sin(ang)*r*.5;w=r;h=z['halfWidth']*2
 if z.get('shape')=='sector':
  x+=math.cos(ang)*r*.45;y+=math.sin(ang)*r*.45;w=r;h=r*2*math.sin(z['halfAngle'])
 # Texture constrained to actual damage zone (never covers a safe wedge)
 if w>0 and h>0:
  key='world-ink-attack-v2' if frame>=32 else 'world-ink-ground-v2';n=frame-32 if frame>=32 else frame
  tex=atlas(key,n,192).resize((max(1,round(w*S)),max(1,round(h*S))),Image.Resampling.BILINEAR)
  if z.get('shape'):tex=tex.rotate(-math.degrees(ang),resample=Image.Resampling.BICUBIC,expand=True)
  layer=Image.new('RGBA',(W,H));layer.paste(tex,(round(x*S-tex.width/2),round(y*S-tex.height/2)));layer.putalpha(ImageChops.multiply(layer.getchannel('A'),zone_mask(z)).point(lambda v:round(v*alpha)));im.alpha_composite(layer)
 overlay(im,z,palette,.15*alpha)
def fxColor(pattern):
 if '毒' in pattern:return (101,161,77,255),33
 if any(k in pattern for k in ('冥','咒','蝕')):return (132,85,170,255),40
 if any(k in pattern for k in ('火','炎','日','陽','金','翼')):return (237,165,49,255),39
 return (191,124,72,255),34
def actor(im,o):
 art=o.get('art')
 if not art:return
 key=art['key'];c=art.get('cell') or (224 if key.startswith('warrior-smooth') else 144 if key.startswith('warrior-skill') else 256 if key.startswith('forest-showcase-hero') else 224)
 if key.startswith('forest-showcase-hero'):c=image(key).height//2
 try:p=atlas(key,int(art['frame']),c)
 except Exception:return
 size=max(1,round(art['size']*S));p=p.resize((size,size),Image.Resampling.LANCZOS)
 if art.get('flip'):p=p.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
 if o.get('burrow'):p.putalpha(p.getchannel('A').point(lambda v:round(v*.18)))
 if o.get('c5Decoy') or o.get('c6Part')=='mirror':p.putalpha(p.getchannel('A').point(lambda v:round(v*.54)))
 x,y=xy(o['x'],o['y']+8-art.get('height',0));d=ImageDraw.Draw(im);d.ellipse((x-size*.18,y-5,x+size*.18,y+5),fill=(74,60,44,120));im.alpha_composite(p,(x-size//2,y-round(size*.96)))
def render(stage,key,f):
 im=image('world-floor-'+stage).resize((W,H),Image.Resampling.LANCZOS).copy();b=f['boss'];p=f['player'];d=ImageDraw.Draw(im)
 for actor_state in [b,*f['adds']]:
  if actor_state.get('warning'):
   for z in actor_state['warning']['zones']:overlay(im,z,(142,105,177,255) if actor_state['warning'].get('harmless') else (210,66,51,255),.24)
 phys=b.get('physical') or {}
 for z in phys.get('warnings') or []:overlay(im,z,(210,66,51,255),.27)
 for z in phys.get('current') or []:overlay(im,z,(205,161,90,255),.18)
 field=b.get('field') or {}
 for z in field.get('current') or []:
  overlay(im,z,(105,151,184,255),.28 if field.get('kind')=='eye' else .17)
  if field.get('kind')=='eye':
   x,y=xy(z['x'],z['y']);r=z['inner']*S;ImageDraw.Draw(im).ellipse((x-r,y-r,x+r,y+r),outline=(187,245,230,245),width=3)
 props=b.get('props') or {}
 for o in props.get('c7Mirrors') or []:
  x,y=xy(o['x'],o['y']);ImageDraw.Draw(im).ellipse((x-10,y-17,x+10,y+17),fill='#907ba7',outline='#e4d4fb',width=2)
 if props.get('c7Pillar'):
  o=props['c7Pillar'];x,y=xy(o['x'],o['y']);ImageDraw.Draw(im).ellipse((x-11,y-18,x+11,y+18),fill='#eee4b5',outline='#cc9c56',width=2)
 if b.get('guard'):
  guard=b['guard'];overlay(im,dict(x=b['x'],y=b['y'],radius=90,shape='sector',angle=guard['angle'],halfAngle=guard['halfAngle']),(241,204,111,255),.32)
 for z in f['fx']:
  if z['kind']=='chapter5Strike':
   col,_=fxColor(z.get('pattern',''));overlay(im,z,col,(.36 if z.get('pattern')=='雷霆落海' else .25 if z.get('pattern')=='日蝕終焉' else .18 if z.get('pattern')=='光影交替' else .10)*min(1,z.get('ttl',.5)/.52))
 for pool in b.get('pools') or []:
  if pool.get('pattern')=='雷霆落海':overlay(im,pool,(40,158,216,255),.32)
  if pool.get('pattern')=='導電水窪':overlay(im,pool,(74,215,239,255),.28)
  if pool.get('pattern')=='潮痕印記':overlay(im,pool,(64,181,223,255),.26)
 for q in f.get('ink',[]):
  if q.get('key','').startswith('chapter8-mob-attack-'):
   src=image(q['key']);cols=src.width//320;n=q['frame'];tex=src.crop((n%cols*320,n//cols*192,(n%cols+1)*320,(n//cols+1)*192)).resize((max(1,round(q['w']*S)),max(1,round(q['h']*S))),Image.Resampling.LANCZOS)
  else:tex=(image('chapter6-ritual-wave').crop((0,q['frame']*192,768,(q['frame']+1)*192)) if q.get('key')=='chapter6-ritual-wave' else atlas(q.get('key','chapter6-boss-ink'),q['frame'],384 if q.get('key') in ('chapter6-leviathan-vfx','chapter6-leviathan-deep-vfx') else 192)).resize((max(1,round(q['w']*S)),max(1,round(q['h']*S))),Image.Resampling.LANCZOS)
  tex=tex.rotate(-math.degrees(q['angle']),resample=Image.Resampling.BICUBIC,expand=True)
  tex.putalpha(tex.getchannel('A').point(lambda a:round(a*q['alpha'])))
  x,y=xy(q['x'],q['y']);im.alpha_composite(tex,(x-tex.width//2,y-tex.height//2))
 actors=[b,p,*f['adds']]
 for o in sorted(actors,key=lambda o:o['y']):actor(im,o)
 d=ImageDraw.Draw(im)
 for v in f['adds']:
  if v.get('maxHp'):
   x,y=xy(v['x'],v['y']+18);d.rectangle((x-22,y,x+22,y+5),fill='#4B352C');d.rectangle((x-22,y,x-22+44*v['hp']/v['maxHp'],y+5),fill='#D7674C');d.text((x,y+9),('負極' if v.get('c8Polarity')==-1 else '正極' if v.get('c8Polarity')==1 else v.get('c8PartName') or '可擊破'),font=SML,fill='#F5E3C6',stroke_width=1,stroke_fill='#4B352C',anchor='mt')
 for z in f['fx']:
  if z['kind'] in ('hurt','damage','combo') and z.get('text') and z.get('ttl',0)>.30:
   x,y=xy(z['x'],z['y']-12);d.text((max(30,min(W-30,x)),max(65,min(H-20,y))),str(z['text']),font=SM,fill='#FFF0D0',stroke_width=2,stroke_fill='#6B3527',anchor='mm')
 # fixed trace header and HP lines. Fictional overlay explicitly labels replay.
 result=Image.new('RGB',(W,H+70),'#25323a');result.paste(im.convert('RGB'),(0,49));d=ImageDraw.Draw(result);d.text((10,5),names[key]+'　｜　'+f['label'],font=F,fill='#FFEAC4')
 d.rectangle((12,36,275,46),fill='#5B4038');d.rectangle((12,36,12+263*max(0,b['hp']/b['maxHp']),46),fill='#C65A46')
 d.text((285,32),f"王 HP {b['hp']}/{b['maxHp']}",font=SM,fill='#FFE9C4')
 d.text((10,H+52),f"玩家 HP {p['hp']}/{p['maxHp']}　｜　引擎回放（非實機錄影）",font=SM,fill='#F5E3C6')
 return result
if __name__=='__main__':
 for j,p in enumerate(sorted(SRC.glob('*.json'))):
  r=json.loads(p.read_text());key=r['key'];frames=[]
  for cl in r['clips']:
   chunk=[render(r['stage'],key,x) for x in cl['frames']]  # 20fps engine samples, keep every contact frame
   if chunk:frames.extend([chunk[0]]*7+chunk+[chunk[-1]]*6)
  if not frames:continue
  rh=frames[0].height;mosaic=Image.new('RGB',(W,rh*10))
  for k,i in enumerate(np.linspace(0,len(frames)-1,10,dtype=int)):mosaic.paste(frames[i],(0,k*rh))
  pal=mosaic.quantize(colors=192);seq=[x.quantize(palette=pal,dither=Image.Dither.NONE) for x in frames]
  dst=OUT/(names[key]+'-戰鬥動畫.gif');seq[0].save(dst,save_all=True,append_images=seq[1:],duration=50,loop=0,optimize=True,disposal=1)
  print(dst,len(seq),dst.stat().st_size,flush=True)
