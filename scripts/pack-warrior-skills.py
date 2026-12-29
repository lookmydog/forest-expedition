"""Pack new painted body keyframes and animate existing project watercolor brush layers.
Run from repo root: python scripts/pack-warrior-skills.py sheet1.png sheet2.png
No runtime image generation; all effects are fixed-size precomposed GPU cells.
"""
from pathlib import Path
from sys import argv
from PIL import Image, ImageDraw, ImageChops
import numpy as np
import math, random
from scipy.ndimage import label, find_objects
ART=Path('public/art/battle')
N=224
body=Image.new('RGBA',(4*N,8*N))
for sheet,path in enumerate(argv[1:3]):
    src=Image.open(path).convert('RGBA')
    a=np.asarray(src.getchannel('A')); labels,_=label(a>16)
    for row in range(4):
        for col in range(4):
            x0=round(col*src.width/4);x1=round((col+1)*src.width/4)
            y0=round(row*src.height/4);y1=round((row+1)*src.height/4)
            cell=src.crop((x0,y0,x1,y1)); aa=np.asarray(cell.getchannel('A'))
            ll,_=label(aa>16)
            counts=np.bincount(ll.ravel());counts[0]=0
            idx=int(counts.argmax()); mask=ll==idx
            if counts[idx]<1000:raise ValueError('missing body pose')
            yy,xx=np.where(mask)
            # Preserve actual edge alpha of the main contiguous silhouette;
            # remove remote generator speckle by retaining only a nearby edge.
            from scipy.ndimage import binary_dilation
            alpha=np.where(binary_dilation(mask,iterations=2),aa,0).astype('uint8')
            cell.putalpha(Image.fromarray(alpha))
            b=cell.getchannel('A').getbbox();cell=cell.crop(b)
            aa=np.asarray(cell.getchannel('A')); h,w=aa.shape
            yy,xx=np.where(aa[max(0,h-90):max(1,h-44),:]>64)
            root=float(np.median(xx)) if len(xx) else w/2
            scale=.63 if sheet==0 else .65
            cell=cell.resize((round(w*scale),round(h*scale)),Image.Resampling.LANCZOS)
            x=max(3,min(N-cell.width-3,round(108-root*scale)));y=213-cell.height
            assert y>=3
            body.alpha_composite(cell,(col*N+x,(sheet*4+row)*N+y))
body.save(ART/'warrior-skill-motion.webp',quality=91,method=4,exact=True)

# Extend the game's already approved real ink-brush art into staged contact,
# sweep, splash, trail, and dissipating frames. Every cell contains a different
# composition; no new opaque geometry or dynamic emitter.
S=144
ink=Image.open(ART/'ink-vfx.webp').convert('RGBA')
old={i:Image.open(ART/f'vfx-{i}.webp').convert('RGBA') for i in [10,14,33]}
def crop(im,n,index):
    return im.crop((index%(im.width//n)*n,index//(im.width//n)*n,index%(im.width//n)*n+n,index//(im.width//n)*n+n))
def brush(index):
    return crop(ink,160,index)
def legacy(i,j):
    return crop(old[i],144,j)
def layer(dst,im,w,h=None,x=72,y=72,angle=0,alpha=1):
    h=h or w
    b=im.getchannel('A').getbbox()
    if not b:return
    im=im.crop(b).resize((max(1,round(w)),max(1,round(h))),Image.Resampling.LANCZOS)
    if angle:im=im.rotate(angle,resample=Image.Resampling.BICUBIC,expand=True)
    if alpha<1:im.putalpha(im.getchannel('A').point(lambda v:round(v*alpha)))
    dst.alpha_composite(im,(round(x-im.width/2),round(y-im.height/2)))
def flecks(dst,kind,t,circle):
    rng=random.Random(701+kind)
    for j in range(9):
        a=rng.uniform(0,math.tau);r=(.46+.40*t)*rng.uniform(39,67)
        x=72+math.cos(a)*r;y=72+math.sin(a)*r
        layer(dst,brush(4),3+3*rng.random(),2+4*rng.random(),x,y,math.degrees(a),.65*(1-t)+.08)
def clip(dst,circle):
    # Leave a transparent gutter and constrain circle-based art to true hit
    # disk. Directional attacks occupy the original strip, not a larger square.
    yy,xx=np.mgrid[:S,:S]
    mask=(np.hypot(xx-71.5,yy-71.5)<=70) if circle else ((xx>=2)&(xx<142)&(yy>=2)&(yy<142))
    a=np.asarray(dst.getchannel('A'));dst.putalpha(Image.fromarray(np.where(mask,a,0).astype('uint8')))
    return dst
names=['Spin','Charge','Break','Guard','Rend','Bash','Riposte','Rally','Cleave','Counter','RallyLink','Silver','Gold','Ward']
fx=Image.new('RGBA',(8*S,len(names)*S))
for k,name in enumerate(names):
    for i in range(8):
        t=i/7; d=Image.new('RGBA',(S,S)); fade=1-.62*t
        circle=name in ['Spin','Charge','Break','Rally','Counter','RallyLink']
        if name=='Spin':
            layer(d,brush(2),132,110,angle=-i*39,alpha=fade)
            layer(d,brush(0),113,99,angle=135-i*39,alpha=.78*fade)
        elif name=='Charge':
            layer(d,brush(3),130,54,angle=0,alpha=fade)
            layer(d,brush(27),70+50*t,46+22*t,x=78,y=77,alpha=.80*fade)
        elif name=='Break':
            layer(d,legacy(10,min(3,i//2)),129,129,angle=-8+i*3,alpha=.80*fade)
            layer(d,brush(27),109,88,x=73,y=84,alpha=fade)
            layer(d,brush(1),113,104,angle=-10+i*4,alpha=.75*(1-t))
        elif name in ['Guard','Ward']:
            wave=math.sin(i*math.tau/8)
            layer(d,brush(9),103+(6*wave if name=='Ward' else 8*t),116,alpha=.92 if name=='Ward' else fade)
            layer(d,brush(7),48,48,x=40,y=42,angle=i*8,alpha=(.25+.12*wave if name=='Ward' else .9*(1-t)))
        elif name=='Rend':
            layer(d,brush(0),124,128,x=74,y=72,angle=-38+i*10,alpha=fade)
            layer(d,legacy(14,min(3,i//2)),132,105,angle=-4+i*2,alpha=.76*fade)
        elif name=='Bash':
            layer(d,brush(9),76,115,x=58+20*t,y=72,angle=-13+i*3,alpha=fade)
            layer(d,brush(7),90,80,x=90,y=72,angle=i*7,alpha=.9*(1-t))
        elif name=='Riposte':
            layer(d,brush(0),129,106,x=73,y=72,angle=42-i*12,alpha=fade)
            layer(d,legacy(14,8+min(3,i//2)),122,126,angle=12-i*3,alpha=.75*fade)
        elif name=='Rally':
            # A continuous golden paint ring; particles follow a fixed orbit.
            layer(d,brush(2),133,118,angle=0,alpha=.35)
            layer(d,legacy(14,12+min(3,i//2)),121,121,angle=0,alpha=.82)
            for j in range(6):
                a=(i/8+j/6)*math.tau
                layer(d,brush(4),13,13,72+55*math.cos(a),72+55*math.sin(a),i*15,.75)
        elif name=='Cleave':
            layer(d,brush(1),132,132,angle=i*9,alpha=fade)
            layer(d,legacy(14,16+min(3,i//2)),114,114,angle=-i*6,alpha=.78*fade)
        elif name in ['Counter','RallyLink']:
            layer(d,brush(2),132,125,angle=i*32,alpha=fade)
            layer(d,brush(7 if name=='Counter' else 4),86,92,angle=-i*13,alpha=.85*fade)
        else:
            b=legacy(33,(0 if name=='Silver' else 2)+(i//4))
            wave=math.sin(i*math.tau/8)
            layer(d,b,128,130+3*wave,angle=wave*3,alpha=.98)
            layer(d,brush(4 if name=='Gold' else 7),22,15,x=88,y=35+10*wave,angle=i*18,alpha=.45+.17*wave)
        if name not in ['Rally','Ward','Silver','Gold']:flecks(d,k,t,circle)
        fx.alpha_composite(clip(d,circle),(i*S,k*S))
fx=fx.resize((8*112,len(names)*112),Image.Resampling.LANCZOS)
fx.save(ART/'vfx-39.webp',quality=81,alpha_quality=85,method=4,exact=True)
print('body',body.size,(ART/'warrior-skill-motion.webp').stat().st_size,'fx',fx.size,(ART/'vfx-39.webp').stat().st_size)
