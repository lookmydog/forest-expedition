"""Pack eight-cel versions of the existing painted Mage and Archer art.
No geometry or gameplay. Intermediate cells use premultiplied alpha and
small, bounded within-cell texture motion, not white or geometric overlays.
"""
from pathlib import Path
import json,subprocess,math
import numpy as np
from PIL import Image,ImageEnhance
ART=Path('public/art/battle');S=112
config=json.loads(subprocess.check_output(['node','--input-type=module','-e',"""
import {FX_ATLASES,atlasCellSize,fxFrame} from './src/vfx.mjs';
import {RANGED_MAGE_ART,RANGED_ARCHER_ART} from './src/ranged-smooth-vfx.mjs';
let refs={};for(const a of [...RANGED_MAGE_ART,...RANGED_ARCHER_ART])for(const k of [a,...(a.endsWith('A')?['A','B','C','D'].map(c=>a.slice(0,-1)+c):[]),'blast1','blast2','blast3']){const x=fxFrame(k);if(x)refs[k]={...x,cell:atlasCellSize(x.atlas)}}
console.log(JSON.stringify({mage:RANGED_MAGE_ART,archer:RANGED_ARCHER_ART,refs}));
"""],text=True))
images={}
def rgba(path):
    if path not in images:images[path]=Image.open(ART/path).convert('RGBA')
    return images[path]
def crop(im,cell,index):
    cols=im.width//cell
    return im.crop((index%cols*cell,index//cols*cell,index%cols*cell+cell,index//cols*cell+cell)).resize((S,S),Image.Resampling.LANCZOS)
def art(key):
    r=config['refs'][key]
    return crop(rgba(f"vfx-{r['atlas']}.webp"),r['cell'],r['frame'])
def blend(a,b,t):
    A=np.asarray(a,dtype=np.float32)/255;B=np.asarray(b,dtype=np.float32)/255
    alpha=A[:,:,3]*(1-t)+B[:,:,3]*t
    rgb=(A[:,:,:3]*A[:,:,3:]* (1-t)+B[:,:,:3]*B[:,:,3:]*t)/np.maximum(alpha[:,:,None],1e-6)
    return Image.fromarray(np.clip(np.dstack([rgb,alpha])*255+.5,0,255).astype(np.uint8),'RGBA')
def pulse(im,i,scale=True):
    # Maintain original footprint: never expand beyond the source.
    # Gentle material-light changes rather than extra projectile outlines.
    p=math.sin(i*math.tau/8); f=.985-.014*p
    d=Image.new('RGBA',(S,S));n=round(S*f) if scale else S
    src=im.resize((n,n),Image.Resampling.BICUBIC) if n!=S else im.copy()
    alpha=src.getchannel('A')
    src=ImageEnhance.Brightness(src.convert('RGB')).enhance(1+.055*p+.018*i).convert('RGBA')
    src.putalpha(alpha.point(lambda x:round(x*(.96+.035*math.cos(i*math.tau/8)))))
    d.alpha_composite(src,((S-n)//2,(S-n)//2))
    return d
ink={'ice':13,'lightning':14,'fireShot':12,'arrow':16}
loops={'mageWardA','iceWallA','mageMagmaSigilA','eagleFocusA','thornVolleyA','archerBackA','archerTripleShotA','archerPoisonShotA','archerPierceShotA','archerChargeSnipeA','archerChargePierceA'}
def frames(name):
    if name=='mageSpiritOrb':
        src=rgba('mage-spirit-orb.webp').resize((S,S),Image.Resampling.LANCZOS)
        # Orb contact uses the original .62 origin; no motion of the tip.
        return [pulse(src,i,False) for i in range(8)]
    if name in ink:
        src=crop(rgba('ink-vfx.webp'),160,ink[name])
        return [pulse(src,i,False) for i in range(8)]
    if name=='fireBlast':
        a,b,c=[art(k) for k in ['blast1','blast2','blast3']]
        return [a,b,pulse(b,2,False),pulse(b,3,False),pulse(b,4,False),pulse(b,5,False),blend(b,c,.35),c]
    a,b,c,d=[art(name[:-1]+x) for x in 'ABCD']
    # Rain's first half is falling arrows only; landing artwork starts
    # at 50% and the engine's actual separate contact event.
    if name=='archerRainA':return [a,blend(a,b,.45),b,pulse(b,3,False),c,blend(c,d,.45),d,pulse(d,7,False)]
    return [a,blend(a,b,.5),b,blend(b,c,.5),c,blend(c,d,.5),d,blend(d,a,.5) if name in loops else pulse(d,7,False)]
for key,index in [('mage',40),('archer',41)]:
    names=config[key];out=Image.new('RGBA',(S*8,S*len(names)))
    for row,name in enumerate(names):
        for i,f in enumerate(frames(name)):out.alpha_composite(f,(i*S,row*S))
    p=ART/f'vfx-{index}.webp';out.save(p,'WEBP',quality=82,alpha_quality=90,method=4)
    print(p,out.size,p.stat().st_size)
