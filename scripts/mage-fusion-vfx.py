"""Seven four-frame, GPU-resident mage combo sequences.
No runtime texture generation; SVG strokes/painted gradients match class kit assets."""
from pathlib import Path
from PIL import Image
import math, tempfile, subprocess
from concurrent.futures import ThreadPoolExecutor
ROOT=Path(__file__).resolve().parents[1]/'public/art/battle'
SETS=[['sigil','ignition','phoenix','iceThunder'],['storm','steam','starGate']]
PALETTES={
 'sigil':('#8e2528','#ff7844','#ffe4a1'),'ignition':('#9c2630','#ff932e','#fff0ae'),
 'phoenix':('#b72c28','#ff9b2f','#fff5bf'),'iceThunder':('#4f52a3','#9edbff','#effbff'),
 'storm':('#4c579b','#91d3ff','#f7edff'),'steam':('#795ca2','#b7dbdc','#fff0ca'),'starGate':('#526b9d','#a6c7f0','#fff1b1')}
def art(name,i):
    t=i/3
    dark,mid,light=PALETTES[name]
    results=[]
    def path(d,fill='url(#heat)',stroke=light,w=1.5,opacity=1,transform=''):
        results.append(f'<path d="{d}" fill="{fill}" stroke="{stroke}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round" opacity="{opacity:.3f}" transform="{transform}"/>')
    def shards(n,start=9,end=58):
        for k in range(n):
            a=k*360/n+12+11*t
            r=start+(end-start)*(.5+.5*t)
            x=72+r*math.cos(math.radians(a));y=72+r*math.sin(math.radians(a))
            path(f'M{x:.1f} {y-5:.1f} l2.8 5 -2.8 5 -2.8 -5Z',light,mid,.4,.8-.35*t)
    if name=='sigil':
        path('M72 8 L105 34 L95 58 L113 85 L72 137 L31 85 L49 58 L39 34Z','url(#heat)',dark,3)
        path('M72 110 Q42 86 57 61 Q65 45 61 31 Q91 47 85 72 Q98 60 99 49 Q122 92 72 110Z','url(#core)',light,2)
        path('M72 108 L72 83 M48 88 L60 75 M96 88 L85 75','none',light,2)
        transform=f'translate(72 72) scale({.88+.09*math.sin(i*math.pi/2):.3f}) translate(-72 -72)'
    elif name=='ignition':
        for k in range(7):
            path('M72 76 Q44 51 72 7 Q69 43 99 50 Q105 69 72 76Z','url(#heat)',light,2,.84,f'rotate({k*360/7+6*i:.1f} 72 72)')
        path('M72 36 L82 61 L115 72 L82 83 L72 115 L61 83 L29 72 L61 61Z','url(#core)',light,2)
        shards(9);transform=f'translate(72 72) scale({.52+.44*t:.3f}) translate(-72 -72)'
    elif name=='phoenix':
        # Bird silhouette, distinct feather wings and curling tail. Wings spread over the four frames.
        wing=f'M68 77 Q44 {32+6*(1-t):.1f} 7 {13+14*(1-t):.1f} Q17 40 7 58 Q29 54 21 78 Q39 68 33 95 Q56 84 68 77Z'
        path(wing,'url(#heat)',dark,2.3);path(wing,'url(#heat)',dark,2.3,1,'translate(144 0) scale(-1 1)')
        for k in range(3):
            path(f'M64 {73+k*5} Q{32+k*4} {41+k*13} {15+k*13} {25+k*19}','none',light,2.1,.94)
            path(f'M64 {73+k*5} Q{32+k*4} {41+k*13} {15+k*13} {25+k*19}','none',light,2.1,.94,'translate(144 0) scale(-1 1)')
        path('M72 35 Q58 29 68 18 Q78 11 84 23 L97 29 L83 35 Q95 56 77 79 Q85 102 113 123 Q81 124 73 91 Q62 123 30 130 Q52 106 61 79 Q53 57 72 35Z','url(#core)',dark,2.1)
        path('M70 99 Q72 118 83 139 Q58 133 64 111 M58 93 Q35 113 17 110 M86 92 Q108 111 130 107','none',light,2.4)
        path('M74 18 L74 12 L82 4 L81 17 Z',light,dark,1.5);path('M83 26 L86 26','none',dark,2)
        shards(7);transform=f'translate(72 72) scale({.62+.35*t:.3f}) translate(-72 -72)'
    elif name in ('iceThunder','storm'):
        count=5 if name=='storm' else 3
        for k in range(count):
            path('M72 79 L52 35 L64 11 L86 35 L80 65 L97 91 L76 107Z','url(#heat)',light,1.6,.84,f'rotate({k*360/count+12*i} 72 72)')
            path('M64 17 L83 42 L64 52 L86 76 L72 97 L80 74 L56 56 L74 46Z','url(#core)',light,1.8,.98,f'rotate({k*360/count+25} 72 72)')
        shards(8);transform=f'translate(72 72) scale({.64+.32*t:.3f}) translate(-72 -72)'
    elif name=='steam':
        # Split ice/fire plume with soft steam curls (not an AoE circle).
        path('M14 91 Q2 70 25 59 Q18 37 45 34 Q50 9 78 23 Q104 10 113 38 Q139 42 125 62 Q150 89 114 102 Q84 130 57 111 Q26 126 14 91Z','url(#heat)',mid,1.9,.63)
        path('M16 84 Q38 50 63 63 Q75 83 45 101 Q28 108 18 97Z','#83cfff','#e7fbff',1.8,.95)
        path('M126 87 Q98 55 78 69 Q77 45 91 30 Q111 57 121 60 Q136 67 126 87Z','#f29e61','#ffefc4',1.8,.94)
        path('M32 82 Q46 98 64 83 Q87 62 105 88 M24 57 Q41 40 59 51 Q90 70 117 48 M48 108 Q75 119 92 102','none','#edfbef',3.5,.88)
        for k in range(4):
            path('M69 91 L64 66 L73 42 L83 70 L75 92Z','url(#core)',light,1.0,.83,f'rotate({k*90+8*i} 72 72)')
        shards(6);transform=f'translate(72 72) scale({.60+.35*t:.3f}) translate(-72 -72)'
    else:
        path('M72 12 L91 52 L132 72 L91 92 L72 132 L52 92 L12 72 L52 52Z','url(#heat)',light,2,.85)
        path('M72 40 L102 72 L72 104 L42 72Z','none',light,2.8,.95)
        for k in range(4):path('M72 6 L82 29 L72 40 L62 29Z','url(#core)',light,1.8,.9,f'rotate({k*90+8*i} 72 72)')
        shards(6);transform=f'translate(72 72) scale({.69+.29*t:.3f}) translate(-72 -72)'
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="144" height="144" viewBox="0 0 144 144"><defs><linearGradient id="heat" x1="0" y1="1" x2="1" y2="0"><stop stop-color="{dark}" stop-opacity=".4"/><stop offset=".45" stop-color="{mid}" stop-opacity=".96"/><stop offset="1" stop-color="{light}"/></linearGradient><radialGradient id="core"><stop stop-color="{light}"/><stop offset=".6" stop-color="{mid}"/><stop offset="1" stop-color="{mid}" stop-opacity=".25"/></radialGradient></defs><g transform="{transform}" opacity="{1-.18*t:.3f}">{"".join(results)}</g></svg>'
with tempfile.TemporaryDirectory() as temp:
    def render(task):
        atlas,row,kind,i=task;f=Path(temp)/f'{atlas}-{row}-{i}.svg';f.write_text(art(kind,i));out=f.with_suffix('.png')
        subprocess.run(['inkscape',str(f),'--export-filename='+str(out)],check=True,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
        return atlas,row,i,out
    sheets=[Image.new('RGBA',(576,144*len(kinds))) for kinds in SETS]
    with ThreadPoolExecutor(max_workers=4) as pool:
        for atlas,row,i,png in pool.map(render,[(a,r,k,i) for a,ss in enumerate(SETS) for r,k in enumerate(ss) for i in range(4)]):
            sheets[atlas].paste(Image.open(png).convert('RGBA'),(144*i,144*row))
    for a,sheet in enumerate(sheets):
        name=ROOT/f'vfx-{22+a}.webp';sheet.save(name,quality=85,alpha_quality=90,method=5);print(name.name,name.stat().st_size)
