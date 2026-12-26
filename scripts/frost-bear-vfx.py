"""Create 3 four-frame fixed battle textures: vapor fan, rising ice pillar,
and a falling/shattering icicle. Antialiased painted vector composites."""
from PIL import Image,ImageDraw,ImageFilter
from pathlib import Path
import random, math
N=144; S=3; H=N*S
ROOT=Path(__file__).resolve().parents[1]/'public/art/battle'
def canvas():return Image.new('RGBA',(H,H))
def poly(d,pts,fill,outline=None,width=1):
 d.polygon([(round(x*S),round(y*S)) for x,y in pts],fill=fill)
 if outline:d.line([(round(x*S),round(y*S)) for x,y in [*pts,pts[0]]],fill=outline,width=max(1,round(width*S)),joint='curve')
def line(d,pts,fill,width=1):d.line([(round(x*S),round(y*S)) for x,y in pts],fill=fill,width=max(1,round(width*S)),joint='curve')
def ell(d,x,y,rx,ry,col):d.ellipse(((x-rx)*S,(y-ry)*S,(x+rx)*S,(y+ry)*S),fill=col)
def crystal(d,x,y,w,h,opacity=255,lean=0):
 # six painted faces and etched highlight; base anchor at x,y
 tip=(x+lean,y-h);l=(x-w*.47,y-h*.52);r=(x+w*.49,y-h*.49);baseL=(x-w*.30,y);baseR=(x+w*.32,y);ridge=(x+lean*.36,y-h*.40)
 poly(d,[tip,r,baseR,(x,y+2),ridge],(51,130,188,opacity))
 poly(d,[tip,l,baseL,(x,y+2),ridge],(125,211,245,opacity))
 poly(d,[tip,ridge,(x,y+2),baseL,l],(162,230,250,opacity))
 poly(d,[tip,l,ridge],(226,250,255,opacity))
 poly(d,[ridge,r,baseR,(x,y+2)],(74,163,214,opacity))
 line(d,[tip,l,baseL,(x,y+2),baseR,r,tip],(189,241,255,opacity),1)
 line(d,[tip,ridge,(x,y+1)],(247,253,255,opacity),1.5)
 line(d,[(x-w*.22,y-h*.4),(x-w*.12,y-h*.55)],(245,254,255,opacity),1)
def mist(f):
 rng=random.Random(122+f);glow=canvas();d=ImageDraw.Draw(glow); reach=[.52,.84,1.,1.][f];alpha=[.76,1,.85,.40][f]
 # All wisps stay in the prewarped sector; projection stretched by renderer.
 for j in range(45):
  a=rng.uniform(-.79,.79);t=rng.uniform(.08,.96)*reach;x=5+134*t*math.cos(a);y=72+63*t*math.sin(a)/math.sin(.84)
  ell(d,x,y,5+17*t,5+13*t,(128,215,246,round(alpha*(50+85*t))))
 glow=glow.filter(ImageFilter.GaussianBlur(5*S));im=canvas();im.alpha_composite(glow)
 cloud=canvas();cd=ImageDraw.Draw(cloud)
 for j in range(36):
  a=rng.uniform(-.68,.68);t=rng.uniform(.15,.90)*reach;x=5+134*t*math.cos(a);y=72+63*t*math.sin(a)/math.sin(.84)
  ell(cd,x,y,5+13*t,3+9*t,(209,243,253,round(alpha*rng.randint(75,145))))
 im.alpha_composite(cloud.filter(ImageFilter.GaussianBlur(3.6*S)));d=ImageDraw.Draw(im)
 for j in range(8):
  a=-.79+j*1.58/7;r=.86*reach if j%3==0 else .97*reach;pts=[]
  for k in range(10):
   t=.08+(r-.08)*k/9;x=5+134*t*math.cos(a);y=72+63*t*math.sin(a)/math.sin(.84)+math.sin(k*.65+j+f*.7)*t*3;pts.append((x,y))
  line(d,pts,(100,190,235,round(44*alpha)),5.8)
  line(d,pts,(221,248,255,round(82*alpha*(.6+.4*(j%2)))),1.25)
 for j in range(44):
  a=rng.uniform(-.78,.78);t=rng.uniform(.14,.98)*reach;x=5+134*t*math.cos(a);y=72+63*t*math.sin(a)/math.sin(.84);s=rng.uniform(.6,1.9)
  poly(d,[(x,y-s*1.5),(x+s,y),(x,y+s*1.5),(x-s,y)],(231,250,255,round(alpha*rng.randint(85,225))))
 return im
def pillar(f):
 im=canvas();gl=canvas();d=ImageDraw.Draw(gl);ell(d,72,115,47,14,(107,203,246,130));gl=gl.filter(ImageFilter.GaussianBlur(6*S));im.alpha_composite(gl);d=ImageDraw.Draw(im)
 a=[180,240,255,105][f];h=[22,70,97,47][f]
 ell(d,72,119,42,10,(30,96,145,100))
 for j,(x,w,hh,lean) in enumerate([(46,22,.60,-9),(92,26,.69,12),(72,40,1,3),(37,17,.40,-6),(106,18,.38,8)]):
  crystal(d,x,115+(j%2)*4,w,h*hh,a,lean)
 for j in range(11):
  theta=j*2.4;r=(f+1)*6+j*1.6;x=72+math.cos(theta)*r;y=113+math.sin(theta)*r*.35
  poly(d,[(x,y),(x+3,y-9),(x+6,y+2)],(205,247,255,max(40,a-50)))
 return im
def icicle(f):
 im=canvas();gl=canvas();d=ImageDraw.Draw(gl);ell(d,72,116,38,9,(129,211,250,135));gl=gl.filter(ImageFilter.GaussianBlur(5*S));im.alpha_composite(gl);d=ImageDraw.Draw(im)
 ell(d,72,118,34,8,(35,107,155,100))
 if f<2:
  top=[8,35][f];bottom=[101,117][f];x=72
  pts=[(x-15,top),(x+16,top+3),(x+11,top+26),(x+2,bottom),(x-5,top+53),(x-11,top+29)]
  poly(d,pts,(100,195,236,245),(217,249,255,235),1.3)
  poly(d,[(x-15,top),(x+1,top+10),(x+2,bottom),(x-5,top+53)],(212,246,255,230))
  line(d,[(x+1,top+10),(x+2,bottom-1)],(255,255,255,240),1.4)
  for j in [-1,1]:line(d,[(x+j*21,top-5),(x+j*15,top+33)],(194,236,255,150),1.6)
 else:
  a=255 if f==2 else 110
  for j in range(9):
   ang=j*2.4;r=12+j*2.2+(f-2)*11;x=72+math.cos(ang)*r;y=115+math.sin(ang)*r*.4
   crystal(d,x,y,7+j%3*3,12+j%4*8,a,math.cos(ang)*9)
  line(d,[(34,116),(52,112),(66,118),(78,109),(94,114),(111,112)],(195,242,255,a),2.7)
 return im
sheet=Image.new('RGBA',(N*4,N*3))
for row,fn in enumerate([mist,pillar,icicle]):
 for f in range(4):sheet.alpha_composite(fn(f).resize((N,N),Image.Resampling.LANCZOS),(f*N,row*N))
sheet.save(ROOT/'vfx-29.webp',quality=90,method=6)
