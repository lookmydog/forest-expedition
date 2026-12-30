"""Pack four authored, transparent 4x4 keyframe sheets without changing
the original Mage/Archer body scale, baseline or aspect ratio.
Usage: python scripts/pack-ranged-motion.py mage_walk mage_skill archer_walk archer_skill
"""
from PIL import Image
from pathlib import Path
from sys import argv
import numpy as np
from scipy.ndimage import label, binary_dilation
from statistics import median
CELL=256; BASELINE=241; OUTPUT_CELL=192
ART=Path('public/art/battle')
def clean(cell):
    aa=np.asarray(cell.getchannel('A')); ll,_=label(aa>64)
    counts=np.bincount(ll.ravel());counts[0]=0
    n=int(counts.argmax())
    if counts[n]<1800: raise ValueError('missing isolated character')
    mask=ll==n
    # Preserve antialias near the main silhouette; remove disconnected arrows,
    # speckles and generator transparency halos, never paint a projectile.
    a=np.where(binary_dilation(mask,iterations=2),aa,0).astype('uint8')
    cell.putalpha(Image.fromarray(a))
    cell=cell.crop(cell.getbbox())
    return cell
def extract(path):
    src=Image.open(path).convert('RGBA')
    return [clean(src.crop((round(c*src.width/4),round(r*src.height/4),round((c+1)*src.width/4),round((r+1)*src.height/4)))) for r in range(4) for c in range(4)]
def root(im):
    a=np.asarray(im.getchannel('A'));h,w=a.shape
    _,xs=np.where(a[int(h*.56):int(h*.76)]>80)
    return float(np.median(xs)) if len(xs) else w/2
for j,job in enumerate(['mage','archer']):
    old=Image.open(ART/f'world-hero-{job}.webp').convert('RGBA').crop((0,0,256,256))
    a=old.getchannel('A'); box=a.point(lambda v:255 if v>64 else 0).getbbox()
    old=old.crop(box);target_h=old.height;target_root=box[0]+root(old)
    atlas=Image.new('RGBA',(CELL*8,CELL*4))
    for sheet in range(2):
        fs=extract(argv[1+j*2+sheet])
        # one uniform scale per sheet based on standing figures, not per pose
        samples=fs[:12] if sheet==0 else [fs[i] for i in [0,1,2,3,7,8,9,11,15]]
        scale=target_h/median([im.height for im in samples])
        for i,im in enumerate(fs):
            pivot=root(im);w,h=round(im.width*scale),round(im.height*scale)
            if w>249 or h>232:raise ValueError(f'oversize {job} {sheet} {i}: {w}x{h}')
            frame=im.resize((w,h),Image.Resampling.LANCZOS)
            # Feet use authored baseline; no frame-to-frame stretching.
            x=max(3,min(CELL-w-3,round(target_root-pivot*scale)));y=BASELINE-h
            a=sheet*16+i
            atlas.alpha_composite(frame,((a%8)*CELL+x,(a//8)*CELL+y))
    atlas=atlas.resize((OUTPUT_CELL*8,OUTPUT_CELL*4),Image.Resampling.LANCZOS)
    path=ART/f'{job}-smooth-motion.webp';atlas.save(path,'WEBP',quality=89,method=4,alpha_quality=95)
    print(job,atlas.size,path.stat().st_size)
