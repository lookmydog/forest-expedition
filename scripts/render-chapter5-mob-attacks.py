"""Build fifteen standalone painted effect strips and GIF motion review.
The JSON describes planned geometry; visual-only, no combat mutation.
Uses authored creature atlases plus deterministic layered watercolor strokes.
"""
from PIL import Image,ImageDraw,ImageFont,ImageFilter
from pathlib import Path
import numpy as np, math, random, json, sys
A=Path('public/art/battle'); OUT=Path(sys.argv[1]);OUT.mkdir(parents=True,exist_ok=True)
D=json.loads(Path('src/chapter-five-mob-attacks.json').read_text());W,H=320,192;S=2;N=18
FONT='/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc';F=ImageFont.truetype(FONT,22,index=3);SM=ImageFont.truetype(FONT,15,index=3)
COL={
 'claw':((147,57,36),(245,166,95),(255,225,170)),
 'sting':((110,66,35),(220,151,74),(255,220,139)),
 'fireball':((150,51,22),(245,119,35),(255,231,130)),
 'venom':((43,89,65),(101,164,73),(224,233,129)),
 'ram':((76,83,65),(191,167,101),(248,223,155)),
 'sand':((123,91,51),(201,160,92),(255,225,155)),
 'spear':((157,62,28),(241,147,49),(255,235,153)),
 'feather':((139,105,38),(242,186,68),(255,242,174)),
 'pulse':((137,100,40),(230,173,73),(255,244,194)),
 'wrap':((118,88,59),(196,173,125),(248,229,182)),
 'glaive':((54,36,80),(135,91,166),(222,178,240)),
 'ghost':((46,50,94),(109,105,199),(210,226,255)),
 'dive':((136,100,31),(232,173,60),(255,243,189)),
 'pounce':((141,44,21),(239,107,34),(255,209,109)),
 'sunblade':((148,92,28),(243,164,51),(255,239,157))
}
def clamp(t):return max(0,min(1,t))
def mix(a,b,t):return a+(b-a)*t
def rgb(c,a):return tuple(c)+(round(max(0,min(255,a))),)
def coords(p):return tuple(round(x*S) for x in p)
def line(d,pts,c,w):d.line([coords(p) for p in pts],fill=c,width=max(1,round(w*S)),joint='curve')
def ell(d,x,y,rx,ry,c):d.ellipse(coords((x-rx,y-ry,x+rx,y+ry)),fill=c)
def poly(d,pts,col):d.polygon([coords(p) for p in pts],fill=col)
def arch(cx,cy,r,a,b,flat=1):return [(cx+math.cos(mix(a,b,k/30))*r,cy+math.sin(mix(a,b,k/30))*r*flat) for k in range(31)]
def brush(im,pts,palette,width,opacity,rng):
 # layered irregular ink strokes, with tapered silhouette, dry brush strands.
 d=ImageDraw.Draw(im);dark,mid,light=palette
 for k in range(len(pts)-1):
  t=(k+.5)/(len(pts)-1);w=max(.8,width*(.24+.76*math.sin(math.pi*t)**.7))
  p,q=pts[k],pts[k+1]
  line(d,[p,q],rgb(dark,opacity*.65),w*1.4)
  line(d,[p,q],rgb(mid,opacity*.94),w)
  line(d,[(p[0],p[1]-.12*w),(q[0],q[1]-.12*w)],rgb(light,opacity*.80),w*.25)
  if k%3==0:
   dx=(q[0]-p[0]);dy=(q[1]-p[1]);mag=max(1,math.hypot(dx,dy));s=rng.uniform(-.6,.6)*w
   line(d,[(p[0]-dy/mag*s,p[1]+dx/mag*s),(q[0]-dy/mag*s,q[1]+dx/mag*s)],rgb(mid,opacity*.4),.9)
def flecks(im,x,y,palette,p,n,rad,rng,spread=math.pi):
 d=ImageDraw.Draw(im)
 for j in range(n):
  a=rng.uniform(-spread,spread);r=rad*rng.uniform(.12,.98)*(.15+.85*p)
  xx=x+math.cos(a)*r;yy=y+math.sin(a)*r
  w=rng.uniform(.8,3.6)*(1-p*.5);o=220*(1-p*.75)
  poly(d,[(xx-w,yy),(xx,yy-w*1.8),(xx+w*1.7,yy+.4*w),(xx,yy+w)],rgb(palette[j%3],o))
def cloud(im,x,y,palette,p,radius,rng,flat=.64):
 d=ImageDraw.Draw(im)
 # watercolor granulation using repeated translucent ragged flakes
 for j in range(45):
  a=rng.uniform(0,math.tau);r=radius*math.sqrt(rng.random())*(.16+.84*p)
  xx=x+math.cos(a)*r;yy=y+math.sin(a)*r*flat
  rr=rng.uniform(2,8)*(.6+p*.5)
  poly(d,[(xx+math.cos(i*math.tau/7)*rr*rng.uniform(.7,1.3), yy+math.sin(i*math.tau/7)*rr*flat*rng.uniform(.7,1.3)) for i in range(7)],rgb(palette[j%3],(110-55*p)*rng.uniform(.6,1.2)))
def burst(im,cx,cy,pal,p,radius,rng):
 r=radius*(.2+.8*p);opacity=240*(1-p*.85)
 brush(im,arch(cx,cy,r,0,math.tau,.65),pal,5.5*(1-p)+1,opacity,rng)
 flecks(im,cx,cy,pal,p,24,r,rng)
def projectile(im,x,y,pal,p,rng,kind):
 d=ImageDraw.Draw(im)
 for j in range(8):
  z=j/7;xx=x-38*z;yy=y+math.sin(z*9+p*5)*6*z
  ell(d,xx,yy,11*(1-z)+2,8*(1-z)+1,rgb(pal[0],95*(1-z)))
  ell(d,xx+3,yy,7*(1-z)+1,4*(1-z)+1,rgb(pal[1],160*(1-z)))
 ell(d,x,y,10,9,rgb(pal[0],235));ell(d,x+1,y,7,6,rgb(pal[1],240));ell(d,x+3,y-2,3.7,2.7,rgb(pal[2],255))
 if kind=='ghost':
  brush(im,[(x-7,y+8),(x-18,y+1),(x-22,y-9),(x-12,y-14)],pal,6,175,rng)
  ell(d,x+2,y-2,1.7,2.4,(250,249,219,255));ell(d,x+8,y-2,1.3,2,(250,249,219,255))
 flecks(im,x-6,y,pal,.35,9,18,rng)
def effect(a,i):
 q=i/(N-1);im=Image.new('RGBA',(W*S,H*S));rng=random.Random(9071+sum(map(ord,a['id'])))
 pal=COL[a['effect']];k=a['effect'];ox=96 if k=='pulse' else 48;oy=100;r=a['range'];tx=ox+r
 # Effect starts immediately after windup; travel and impact on separate clocks.
 t=clamp(q/.60);p=clamp((q-.60)/.40);fade=1-p
 if k=='dive':
  x=ox+r*t
  for j in (-1,1):
   pts=[(max(ox,x-90+90*v/16),oy+j*(6+30*(1-v/16)**1.5)) for v in range(17)]
   brush(im,pts,pal,10,230*fade,rng)
   for z in range(4):
    fx=max(ox+12,x-13-z*16);fy=oy+j*(12+7*z);d=ImageDraw.Draw(im)
    poly(d,[(fx-12,fy-3),(fx+3,fy-6),(fx+11,fy),(fx-1,fy+4)],rgb(pal[1],200*fade))
  if q>.55:burst(im,tx,oy,pal,p,24,rng)
 elif k in ('claw','glaive'):
  # Claw twins, scythe crescent and wing dive have distinct trajectories.
  count=2 if k=='claw' else 1
  for j in range(count):
   cy=oy+(j-.5)*19 if count==2 else oy
   f=clamp(t*1.25-j*.12)
   if f<=0:continue
   radius=(r*.66 if k=='glaive' else r*.39)
   cx=ox+(r-radius)*f
   aa=-1.20 if k!='dive' else -.62;bb=1.20 if k!='dive' else .75
   pts=arch(cx,cy,radius,aa,aa+(bb-aa)*max(.08,f),.74 if k=='glaive' else .53)
   brush(im,pts,pal,10 if k=='glaive' else 7,225*fade,rng)
  if q>.55:flecks(im,tx,oy,pal,p,20,29,rng)
 elif k in ('sting','spear','wrap'):
  reach=max(4,r*t);pts=[(ox+reach*j/18,oy+((math.sin(j*.62+q*2)*4 if k=='sting' else math.sin(j*.67)*7 if k=='wrap' else 0))) for j in range(19)]
  brush(im,pts,pal,8 if k=='wrap' else 5,234*fade,rng)
  if k=='wrap':
   brush(im,[(x,y-8*math.sin(j*.7)) for j,(x,y) in enumerate(pts)],pal,5,205*fade,rng)
  else:
   d=ImageDraw.Draw(im);x=ox+reach;poly(d,[(x-22,oy-7),(x,oy),(x-22,oy+7),(x-11,oy)],rgb(pal[2],225*fade))
  if q>.55:flecks(im,tx,oy,pal,p,14,22,rng)
 elif k in ('fireball','ghost','sunblade'):
  if q<.60:
   x=ox+r*clamp(q/.60)
   if k=='sunblade':
    for j in range(2):brush(im,arch(x-4*j,oy,24-j*5,-1.18,1.18,.9),pal,7-j*2,230*fade,rng)
    brush(im,[(x-42,oy-5),(x-22,oy),(x,oy)],pal,3,150,rng)
   else:projectile(im,x,oy,pal,t,rng,k)
  else:
   burst(im,tx,oy,pal,p,a.get('radius',25),rng);cloud(im,tx,oy,pal,p,30,rng)
 elif k in ('venom','feather'):
  for j in (-1,0,1):
   ang=j*a['halfAngle']*.86;x=ox+r*t*math.cos(ang);y=oy+r*t*math.sin(ang)
   if q<.60:
    if k=='venom':projectile(im,x,y,pal,t,rng,k)
    else:
     d=ImageDraw.Draw(im);poly(d,[(x-29,y-3),(x-9,y-7),(x+8,y),(x-9,y+6),(x-20,y+5)],rgb(pal[1],235))
     line(d,[(x-30,y-2),(x+8,y)],rgb(pal[2],245),1.8)
     for f in range(5):line(d,[(x-23+f*3,y),(x-16+f*3,y-5)],rgb(pal[0],210),1)
   else:flecks(im,x,y,pal,p,9,20,rng)
 elif k in ('ram','pounce'):
  cx=ox+r*t
  for j in (-1,1):brush(im,[(ox+max(0,r*t-46)+min(46,max(1,r*t))*v/10,oy+j*(9+9*t+8*v/10)) for v in range(11)],pal,4,180*fade,rng)
  if q>.45:
   cloud(im,cx,oy,pal,p,31,rng);burst(im,cx,oy,pal,p,a.get('radius',29),rng)
 elif k in ('sand','pulse'):
  cx=tx if k=='sand' else ox;rad=a['radius']*(.2+.8*t)
  for j in range(3):
   start=(q*math.tau*1.2+j*math.tau/3);pts=arch(cx,oy,rad*(.57+j*.20),start,start+math.pi*1.2,.63 if k=='sand' else .85)
   brush(im,pts,pal,8-j*2,205*fade,rng)
  cloud(im,cx,oy,pal,p,rad,rng,flat=.55);flecks(im,cx,oy,pal,p,18,rad,rng)
 # subtle granulated alpha, not a flat glossy vector shape
 im=im.resize((W,H),Image.Resampling.LANCZOS)
 arr=np.array(im);noise=np.random.default_rng(135).uniform(.84,1.0,(H,W));arr[:,:,3]=(arr[:,:,3]*noise).astype(np.uint8)
 return Image.fromarray(arr)
def cel(im,n,c=112,cols=8):return im.crop((n%cols*c,n//cols*c,(n%cols+1)*c,(n//cols+1)*c))
def sprite(im,p,cx,cy,size,flip=False):
 p=p.resize((size,size),Image.Resampling.LANCZOS);p=p.transpose(Image.Transpose.FLIP_LEFT_RIGHT) if flip else p
 im.alpha_composite(p,(round(cx-size/2),round(cy-size*.85)))
def preview_ground():
 ww,hh=680,366;rng=np.random.default_rng(777);base=np.zeros((hh,ww,4),np.uint8)
 noise=rng.normal(0,1.1,(hh,ww))
 for j,c in enumerate((191,160,108)):base[:,:,j]=np.clip(c+noise,0,255)
 base[:,:,3]=255
 im=Image.fromarray(base);d=ImageDraw.Draw(im)
 rr=random.Random(27)
 for j in range(70):
  x=rr.randrange(10,ww-10);y=rr.randrange(73,hh-40);z=rr.randrange(2,9)
  d.line([(x,y),(x+z,y-rr.randrange(-2,3))],fill=(164,137,95,255),width=1)
 return im
def warning(im,a,origin,target,t):
 layer=Image.new('RGBA',im.size);d=ImageDraw.Draw(layer);ox,oy=origin;tx,ty=target
 color=(168,48,35,120);edge=(174,51,35,215)
 L=a['range']*1.65
 if a['shape']=='strip':
  h=a['halfWidth']*1.65;d.rectangle((ox,oy-h,ox+L,oy+h),fill=(184,49,32,32),outline=edge,width=2)
 elif a['shape']=='circle':
  r=a['radius']*1.65;d.ellipse((tx-r,ty-r,tx+r,ty+r),fill=(184,49,32,32),outline=edge,width=2)
 else:
  angle=a['halfAngle'];pts=[(ox,oy)]+[(ox+math.cos(-angle+i*angle*2/32)*L,oy+math.sin(-angle+i*angle*2/32)*L) for i in range(33)]
  d.polygon(pts,fill=(184,49,32,32));d.line(pts+[pts[0]],fill=edge,width=2)
 im.alpha_composite(layer)
def make_gif(path,frames):
 # GIF shared palette trained on action samples. Duration 50ms/20fps.
 mosaic=Image.new('RGB',(frames[0].width,frames[0].height*12))
 for j,n in enumerate(np.linspace(0,len(frames)-1,12,dtype=int)):mosaic.paste(frames[n].convert('RGB'),(0,j*frames[0].height))
 pal=mosaic.quantize(colors=256);seq=[x.convert('RGB').quantize(palette=pal,dither=Image.Dither.NONE) for x in frames]
 seq[0].save(path,save_all=True,append_images=seq[1:],loop=0,duration=50,optimize=True,disposal=1)
war=Image.open(A/'warrior-smooth-motion.webp').convert('RGBA');hero=cel(war,0,224,5)
# Separate preview per stage; each attack shown in sequential solo scene.
for st in D['stages']:
 stage=st['stage'];mobs=Image.open(A/f'chapter5-mobs-{stage}.webp').convert('RGBA')
 atlas=Image.new('RGBA',(W*8,H*math.ceil(3*N/8)));frames=[]
 for j,a in enumerate(st['attacks']):
  fx=[effect(a,i) for i in range(N)]
  for i,z in enumerate(fx):
   idx=j*N+i;atlas.alpha_composite(z,(idx%8*W,idx//8*H))
  ox=96 if a['effect']=='pulse' else 48;oy=100;X=65;Y=53;scale=1.65
  origin=(X+ox*scale,Y+oy*scale)
  # Use target at end of direction or radial edge inside the pulse.
  target=(origin[0]+a['range']*scale,origin[1])
  if a['effect']=='pulse':target=(origin[0]+a['radius']*1.65*.78,origin[1])
  ground=preview_ground()
  windn=round(a['windup']*20);traveln=max(4,round(a['travel']*20));recovern=12;total=windn+traveln+recovern
  for k in range(total+6):
   im=ground.copy();d=ImageDraw.Draw(im);d.rectangle((0,0,680,68),fill=(48,42,32,255))
   d.text((20,10),f'{stage}關  {st["name"]}　｜　{a["name"]}',font=F,fill='#ffedc1')
   phase='攻擊前搖' if k<windn else '出招' if k<windn+traveln else '命中／收招' if k<total else '待機'
   d.text((20,39),f'{a["attack"]}　{a["role"]}　｜　{phase}',font=SM,fill='#e7d9b9')
   if k<windn:
    warning(im,a,origin,(origin[0]+a['range']*scale,origin[1]),k/max(1,windn-1))
    idx=20+min(7,int(k/max(1,windn)*8));travel=0
   elif k<windn+traveln:
    t=(k-windn)/max(1,traveln-1);idx=28+min(5,int(t*6));travel=t
   else:
    t=(k-windn-traveln)/max(1,recovern-1);idx=34+min(7,int(clamp(t)*8)) if k<total else 12;travel=1
   if k>=windn and k<total:
    u=.60*((k-windn+1)/traveln) if k<windn+traveln else .60+.40*((k-windn-traveln)/max(1,recovern-1));ff=min(N-1,round(u*(N-1)));z=fx[ff].resize((round(W*scale),round(H*scale)),Image.Resampling.LANCZOS);im.alpha_composite(z,(X,Y))
   dx=0
   if a['effect'] in ('claw','ram','dive','pounce') and k>=windn:dx=min(a['range']*.75,110)*travel*scale
   # actors render over ground effects; impact flecks may render above player only
   height=0
   if a['effect']=='dive':height=36*clamp(k/max(1,windn)) if k<windn else 36*(1-travel)
   elif a['effect'] in ('claw','pounce') and k>=windn and k<windn+traveln:height=(14 if a['effect']=='claw' else 25)*math.sin(math.pi*travel)
   sprite(im,cel(mobs,j*42+idx),origin[0]+dx,origin[1]-height,104)
   sprite(im,hero,target[0],target[1],155,flip=True)
   if k==windn+traveln or k==windn+traveln+1:
    flash=Image.new('RGBA',im.size);dd=ImageDraw.Draw(flash);tx,ty=target
    for n in range(7):
     theta=n*math.tau/7;dd.line((tx+math.cos(theta)*6,ty-18+math.sin(theta)*6,tx+math.cos(theta)*20,ty-18+math.sin(theta)*20),fill=(255,240,183,230),width=3)
    im.alpha_composite(flash)
   ImageDraw.Draw(im).text((340,343),'攻擊素材預覽・非正式遊戲錄影',font=SM,fill='#524330',anchor='mt')
   frames.append(im.resize((612,329),Image.Resampling.LANCZOS))
 atlas.save(A/f'chapter5-mob-attack-{stage}.webp',quality=86,alpha_quality=100,method=4)
 make_gif(OUT/f'{stage}-小怪攻擊.gif',frames)
 print(stage,len(frames),'preview frames')
