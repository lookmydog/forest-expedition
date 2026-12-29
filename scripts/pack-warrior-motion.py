"""Pack three ImageGen transparent sheets into 20 uniformly scaled game poses.

Usage: python scripts/pack-warrior-motion.py walk.png contact.png dodge.png
Dependencies: Pillow, NumPy, SciPy. Each source uses two rows of isolated sprites.
"""
from pathlib import Path
from sys import argv
from PIL import Image
import numpy as np
from scipy.ndimage import label, find_objects

CELL=224
BASELINE=213
ROOT=108
OUT=Path('public/art/battle/warrior-smooth-motion.webp')

def parts(path,count,scale):
    src=Image.open(path).convert('RGBA')
    alpha=np.asarray(src.getchannel('A'))
    labels,_=label(alpha>16)
    boxes=[]
    for i,sl in enumerate(find_objects(labels)):
        if sl is None: continue
        y,x=sl
        if (labels[y,x]==i+1).sum()>1000:
            boxes.append((x.start,y.start,x.stop,y.stop))
    boxes.sort(key=lambda b:(int((b[1]+b[3])/src.height),b[0]))
    if len(boxes)!=count: raise ValueError(f'{path}: expected {count} sprites, found {len(boxes)}')
    for b in boxes:
        # Preserve the generated silhouette; trim near-zero transparent specks.
        im=src.crop((max(0,b[0]-2),max(0,b[1]-2),min(src.width,b[2]+2),min(src.height,b[3]+2)))
        im.putalpha(im.getchannel('A').point(lambda a:a if a>8 else 0))
        a=np.asarray(im.getchannel('A'));h,w=a.shape
        _,xs=np.where(a[int(h*.54):int(h*.72),:]>64)
        root=float(np.median(xs)) if len(xs) else w/2
        im=im.resize((round(w*scale),round(h*scale)),Image.Resampling.LANCZOS)
        # Ground all frames at the original baseline and hip/root. Uniform scale
        # per sequence: never stretch width or height independently.
        x=max(3,min(CELL-im.width-3,round(ROOT-root*scale)))
        y=BASELINE-im.height
        if y<3:raise ValueError('frame too tall')
        cell=Image.new('RGBA',(CELL,CELL))
        cell.alpha_composite(im,(x,y))
        yield cell

frames=[*parts(argv[1],8,.376),*parts(argv[2],6,.342),*parts(argv[3],6,.425)]
atlas=Image.new('RGBA',(CELL*5,CELL*4))
for i,frame in enumerate(frames):atlas.alpha_composite(frame,((i%5)*CELL,(i//5)*CELL))
atlas.save(OUT,'WEBP',quality=92,method=4,exact=True)
print(OUT,atlas.size,OUT.stat().st_size)
