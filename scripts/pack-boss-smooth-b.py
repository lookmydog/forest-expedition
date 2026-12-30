from pathlib import Path
import importlib.util
import itertools
from PIL import Image,ImageDraw
import numpy as np
ROOT=Path(__file__).resolve().parent.parent
ART=ROOT/'public/art/battle'
spec=importlib.util.spec_from_file_location('monster_motion_common',ROOT/'scripts/monster-motion-common.py')
mod=importlib.util.module_from_spec(spec); spec.loader.exec_module(mod)
names=['volcano','castle','castle-special','moonprison','moonprison-special','frost','astral','astral-special']
pairs=list(itertools.combinations(range(4),2))
allframes=[]
for name in names:
    originals=mod.read_cels(ART/('world-boss-'+name+'.webp'),320,192)
    frames=[]
    for x,y in pairs:
        inbetweens=mod.intermediate_frames(originals[x],originals[y],[1/3,2/3])
        q=np.maximum(np.asarray(originals[x])[:,:,3],np.asarray(originals[y])[:,:,3])
        qy,qx=np.where(q>11)
        for t,im in enumerate(inbetweens):
            a=np.asarray(im)[:,:,3]
            ay,ax=np.where(a>11)
            assert ax.min()>=qx.min()-1 and ax.max()<=qx.max()+1 and ay.min()>=qy.min()-1 and ay.max()<=qy.max()+1, (name,x,y,t)
            assert a.max()>220 and a.min()==0
        frames.extend(inbetweens)
    allframes.extend(frames)
    print(name, len(frames))
    # for review pairs in six rows: original A, interp t1,t2, original B
    panel=Image.new('RGB',(640,6*146),(66,82,85)); d=ImageDraw.Draw(panel)
    for j,(x,y) in enumerate(pairs):
        d.text((2,j*146+3),f'{name} {x}-{y}',fill='white')
        for i,im in enumerate([originals[x],frames[j*2],frames[j*2+1],originals[y]]):
            c=im.resize((136,136),Image.Resampling.LANCZOS); panel.paste(c,(i*144,j*146+12),c)
    panel.save(f'/tmp/boss-b-{name}.jpg',quality=92)
for i in range(3):
    p=ART/f'boss-smooth-b{i}.webp'; frames=allframes[36*i:36*(i+1)]; print(p.name,len(frames),mod.write_atlas(p,frames,6,quality=83))
    im=Image.open(p);assert im.mode=='RGBA'
    for j in range(len(frames)):
        x=j%6*192;y=j//6*192; a=np.asarray(im.crop((x,y,x+192,y+192)))[:,:,3]
        assert a.max()>220 and a.min()==0
assert len(allframes)==96
