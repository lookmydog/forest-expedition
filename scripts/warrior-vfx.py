"""Author vector combat sprites, rasterized once into a transparent GPU atlas.
Run with Python/Pillow and Inkscape; not required at build/runtime."""
import math,random,subprocess,tempfile
from pathlib import Path
from PIL import Image
OUT=Path(__file__).resolve().parents[1]/'public/art/battle/vfx-14.webp'
N=144; atlas=Image.new('RGBA',(N*4,N*6))
pal=[('#ed735e','#ffe4a1','#7d2934'),('#e8b75b','#fff5c6','#8a6135'),('#85d9d1','#f6fff3','#2c7578'),('#f2ca6d','#fcf9bc','#806333'),('#f27369','#fff5c4','#a33732'),('#9ee9d2','#fff3b3','#3c8f82')]
def path(d,fill,stroke='none',sw=1,opacity=1):
 return f'<path d="{d}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}" stroke-linecap="round" stroke-linejoin="round" opacity="{opacity}"/>'
def poly(points,fill,opacity=1):
 return f'<polygon points="{points}" fill="{fill}" opacity="{opacity}"/>'
def frame(kind,i):
 a,b,c=pal[kind]; t=i/3; rng=random.Random(42+kind*8+i)
 content=[]
 # tapered cutting arcs, fractured metal shards, shield plate and banners;
 # negative space (no opaque circles) keeps the target readable.
 if kind in (0,2,4):
  for j in range(3 if kind==4 else 2):
   r=48+j*8; rot=-27+j*38+20*t
   content.append(f'<g transform="translate(72 72) rotate({rot}) scale({.85+.15*t}) translate(-72 -72)">')
   content.append(path(f'M {25-j*3} {104-j*8} Q 18 30 112 {25+j*9} Q 140 34 132 66 Q 118 38 85 51 Q 46 60 {25-j*3} {104-j*8} Z','url(#blade)',c,.6,.95-j*.2))
   content.append(path(f'M {30-j*2} {99-j*8} Q 43 45 112 {30+j*9}', 'none',b,2,.92))
   content.append('</g>')
  if kind==4:
   content.append(path('M 13 77 Q 70 120 131 65 Q 110 131 56 125 Q 25 118 13 77 Z','url(#blade)',a,1,.9))
 elif kind==1:
  x=68+8*t
  content.append(f'<g transform="translate({x-72} 0) rotate({-10+14*t} 72 72)">')
  content.append(path('M72 17 L110 34 L107 76 Q100 108 72 126 Q44 109 37 76 L34 34Z','url(#plate)',b,3))
  content.append(path('M72 28 L99 40 L96 74 Q89 99 72 110 Q55 99 48 74 L45 40Z','none',c,3))
  content.append(path('M72 42 L84 64 L72 88 L60 64Z',b,a,1))
  content.append(path('M28 44 L10 28 M24 78 L4 81 M115 48 L137 32 M112 82 L141 98','none',b,3))
  content.append('</g>')
 else:
  # field / counter: ornamental crest, wing-like spokes and amber/silver blades.
  for j in range(6 if kind==3 else 8):
   ang=j*(360/(6 if kind==3 else 8))+i*5
   content.append(f'<g transform="rotate({ang} 72 72)">')
   content.append(path('M72 13 L85 40 L77 56 L72 38 L67 56 L59 40Z','url(#blade)',b,.7,.85))
   content.append(path('M51 23 Q47 48 63 60 M93 23 Q97 48 81 60','none',a,2,.8))
   content.append('</g>')
  if kind==3:
   content.append(path('M61 49 L83 49 L83 84 L72 95 L61 84Z','url(#plate)',b,1.7,.85))
   content.append(path('M72 54 L72 84 M65 63 L79 63','none',b,2,.88))
  else:
   content.append(path('M15 72 Q46 19 72 36 Q98 19 129 72 Q98 112 72 100 Q46 112 15 72Z','none',b,3,.88))
 for j in range(16):
  ang=rng.uniform(0,math.tau);rr=rng.uniform(35,66)+t*3;x=72+math.cos(ang)*rr;y=72+math.sin(ang)*rr
  content.append(poly(f'{x:.1f},{y-3:.1f} {x+2:.1f},{y:.1f} {x:.1f},{y+3:.1f} {x-2:.1f},{y:.1f}',b, .5+.45*rng.random()))
 return f'<svg xmlns="http://www.w3.org/2000/svg" width="144" height="144" viewBox="0 0 144 144"><defs><linearGradient id="blade" x1="0" y1="1" x2="1" y2="0"><stop stop-color="{c}" stop-opacity=".1"/><stop offset=".45" stop-color="{a}" stop-opacity=".93"/><stop offset=".77" stop-color="{b}"/><stop offset="1" stop-color="{a}" stop-opacity=".12"/></linearGradient><radialGradient id="plate"><stop stop-color="{b}" stop-opacity=".85"/><stop offset=".5" stop-color="{a}" stop-opacity=".55"/><stop offset="1" stop-color="{c}" stop-opacity=".08"/></radialGradient></defs><g opacity="{1-.09*t}">{"".join(content)}</g></svg>'
with tempfile.TemporaryDirectory() as tmp:
 for k in range(6):
  for i in range(4):
   svg=Path(tmp)/'frame.svg';png=Path(tmp)/'frame.png';svg.write_text(frame(k,i))
   subprocess.run(['inkscape',str(svg),'--export-filename='+str(png)],check=True,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
   atlas.paste(Image.open(png).convert('RGBA'),(i*N,k*N))
atlas.save(OUT,quality=81,alpha_quality=90,method=6)
print(OUT,atlas.size,OUT.stat().st_size)
