"""Render actual isolated engine traces with implemented art; not a device screen recording."""
from PIL import Image,ImageDraw,ImageFont
import sys,math,json
from pathlib import Path
import functools
A=Path('public/art/battle');W=432;H=288;S=W/960
font=ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc',14,index=3);sm=ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc',11,index=3)
@functools.lru_cache(maxsize=100)
def asset(k):return Image.open(A/(k+'.webp')).convert('RGBA')
@functools.lru_cache(maxsize=500)
def cell(k,n,c):
 im=asset(k);cols=im.width//c;return im.crop((n%cols*c,n//cols*c,(n%cols+1)*c,(n//cols+1)*c))
def draw(im,q):
 if not q:return
 k=q.get('key','water-player-fx');a=cell(k,q['frame'],192).resize((max(1,int(q['w']*S)),max(1,int(q['h']*S))),Image.Resampling.LANCZOS).rotate(-math.degrees(q['angle']),Image.Resampling.BICUBIC,expand=True)
 a.putalpha(a.getchannel('A').point(lambda n:round(n*q['alpha'])));im.alpha_composite(a,(round(q['x']*S-a.width/2),round(q['y']*S-a.height/2)))
def actor(im,x,y,frame,job='water',facing=0,flip=None):
 if job=='water':k='water-player-motion';c=176;size=55
 elif job=='slime':k='forest-showcase-mobs';c=asset(k).height//2;frame=0;size=42
 else:k='world-hero-'+job;c=256;frame=0;size=52
 a=cell(k,frame,c).resize((size,size),Image.Resampling.LANCZOS)
 if (math.cos(facing)<0 if flip is None else flip):a=a.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
 im.alpha_composite(a,(round(x*S-size/2),round(y*S-size*.93)))
def render(name,f):
 im=asset('world-floor-seathrone').resize((W,H),Image.Resampling.LANCZOS).copy();p,e=f['player'],f['enemy']
 for q in f['fx']:
  if q.get('key')!='water-player-orbs' or q.get('frame')==3:draw(im,q)
 actor(im,e['x'],e['y'],0,'slime')
 if f['partner']:q=f['partner'];actor(im,q['x'],q['y'],0,q['job'])
 actor(im,p['x'],p['y'],p['frame'],facing=p['facing'],flip=p.get('flip'))
 for q in f['fx']:
  if q.get('key')=='water-player-orbs' and q.get('frame')!=3:draw(im,q)
 if p['charge']:
  tier=2 if p['charge']>=2 else 1 if p['charge']>=1 else 0
  draw(im,{'key':'water-player-orbs','frame':tier,'x':p['hand']['x'],'y':p['hand']['y'],'w':36+12*tier,'h':36+12*tier,'angle':0,'alpha':.9})
 d=ImageDraw.Draw(im)
 if e['mark']:d.text((e['x']*S,e['y']*S+7),'水紋×'+str(e['mark']),font=sm,fill='#cbffff',stroke_width=1,stroke_fill='#22454d',anchor='mt')
 for q in f['damage'][-3:]:d.text((q['x']*S,q['y']*S),str(q['text']),font=sm,fill='#fff6c6',stroke_width=1,stroke_fill='#41382f',anchor='mm')
 canvas=Image.new('RGB',(W,H+49),'#142d39');canvas.paste(im.convert('RGB'),(0,31));d=ImageDraw.Draw(canvas);d.text((8,5),name,font=font,fill='#def9fc');d.text((W-8,5),'HP '+str(p['hp'])+'/'+str(p['maxHp']),font=sm,fill='#c9f8d8',anchor='ra');d.text((8,H+33),'MP '+str(round(p['mp']))+'/'+str(p['maxMp'])+'  |  真實引擎回放・非實機錄影',font=sm,fill='#c4e1e8');return canvas
clips=json.load(open(sys.argv[1]));dest=Path(sys.argv[2]);dest.mkdir(exist_ok=True,parents=True)
groups=[('左右手部發射',clips)] if len(clips)==6 else [('普攻雙段蓄力',clips[:3]),('技能1-4',clips[3:7]),('技能5-8',clips[7:11]),('聯攜',clips[11:])]
for label,subset in groups:
 frames=[]
 samples=Image.new('RGB',(W,(H+49)*len(subset)*3));j=0
 for cl in subset:
  for i in [0,len(cl['frames'])//3,len(cl['frames'])//2]:
   samples.paste(render(cl['name'],cl['frames'][i]),(0,j*(H+49)));j+=1
 palette=samples.quantize(colors=128)
 for cl in subset:
  chunk=[render(cl['name'],f).quantize(palette=palette,dither=Image.Dither.NONE) for f in cl['frames']];frames.extend([chunk[0]]*5+chunk+[chunk[-1]]*4)
 path=dest/('水精靈-'+label+'.gif');frames[0].save(path,save_all=True,append_images=frames[1:],duration=50,loop=0,disposal=1,optimize=True);print(path,len(frames),path.stat().st_size,flush=True)
