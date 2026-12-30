"""Pack eight-cel versions of the existing painted Mage and Archer art.
No geometry or gameplay. Intermediate cells use premultiplied alpha and
small, bounded within-cell texture motion, not white or geometric overlays.
"""
from pathlib import Path
import json,subprocess,math,sys
import numpy as np
from PIL import Image,ImageEnhance
ART=Path('public/art/battle');S=112
config=json.loads(subprocess.check_output(['node','--input-type=module','-e',"""
import {FX_ATLASES,atlasCellSize,fxFrame} from './src/vfx.mjs';
import {HERO_SMOOTH_ART} from './src/ranged-smooth-vfx.mjs';
let refs={};for(const a of Object.values(HERO_SMOOTH_ART).flat())for(const k of [a,...(a.endsWith('A')?['A','B','C','D'].map(c=>a.slice(0,-1)+c):[]),'blast1','blast2','blast3','cloneA','cloneB','cloneC','cloneD','charmA','charmB','charmC','charmD','release1','release2','release3','wardA','wardB','wardC','wardD']){const x=fxFrame(k);if(x)refs[k]={...x,cell:atlasCellSize(x.atlas)}}
console.log(JSON.stringify({...HERO_SMOOTH_ART,refs}));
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
ink={'ice':13,'lightning':14,'fireShot':12,'arrow':16,'foxFire':18,'moonBlade':19,'moonStep':19,'moonBurst':35,'vineA':20,'healBloomA':21,'enemyWing':23,'enemyHeavy':27}
legacy={'foxClone':['cloneA','cloneB','cloneC','cloneD'],'foxCharm':['charmA','charmB','charmC','charmD'],'foxRelease':['release1','release2','release3','release3'],'moonField':['wardA','wardB','wardC','wardD']}
loops={'mageWardA','iceWallA','mageMagmaSigilA','eagleFocusA','thornVolleyA','archerBackA','archerTripleShotA','archerPoisonShotA','archerPierceShotA','archerChargeSnipeA','archerChargePierceA','foxReleaseRingA','foxBindV2A','foxCharmMarkA','foxAuraA','moonDomainA','moonVeilA','bloomFieldA','springWardA','flowerChargePearlA','flowerChargeGoldA','dreamProtectA','dreamDeployA','dreamResonanceA','dreamSpiritShotA'}
def frames(name):
    if name=='mageSpiritOrb':
        src=rgba('mage-spirit-orb.webp').resize((S,S),Image.Resampling.LANCZOS)
        # Orb contact uses the original .62 origin; no motion of the tip.
        return [pulse(src,i,False) for i in range(8)]
    if name in ink or name=='dreamBatBeam':
        src=crop(rgba('world-ink-attack-v2.webp'),192,10) if name=='dreamBatBeam' else crop(rgba('ink-vfx.webp'),160,ink[name])
        if S==112:return [pulse(src,i,False) for i in range(8)]
        # Move a subtle highlight across the original brush and taper the
        # existing edges, retaining the exact original alpha footprint.
        out=[];arr=np.asarray(src,dtype=np.float32);yy,xx=np.mgrid[:S,:S]
        for i in range(8):
            wave=0.985+0.068*np.sin(i*math.tau/8+xx/17+yy/25)
            pixels=arr.copy();pixels[:,:,:3]=np.clip(arr[:,:,:3]*wave[:,:,None],0,255)
            pixels[:,:,3]=arr[:,:,3]*(.95+.04*np.sin(i*math.tau/8+xx/23-yy/21))
            out.append(Image.fromarray(np.clip(pixels+.5,0,255).astype(np.uint8),'RGBA'))
        return out
    if name=='fireBlast':
        a,b,c=[art(k) for k in ['blast1','blast2','blast3']]
        return [a,b,pulse(b,2,False),pulse(b,3,False),pulse(b,4,False),pulse(b,5,False),blend(b,c,.35),c]
    a,b,c,d=[art(x) for x in legacy[name]] if name in legacy else [art(name[:-1]+x) for x in 'ABCD']
    # Rain's first half is falling arrows only; landing artwork starts
    # at 50% and the engine's actual separate contact event.
    if name=='catTwinInkA':return [a,pulse(a,1,False),b,blend(b,c,.45),c,blend(c,d,.45),d,pulse(d,7,False)]
    if name=='archerRainA':return [a,blend(a,b,.45),b,pulse(b,3,False),c,blend(c,d,.45),d,pulse(d,7,False)]
    return [a,blend(a,b,.5),b,blend(b,c,.5),c,blend(c,d,.5),d,blend(d,a,.5) if name in loops else pulse(d,7,False)]
groups=[('mage',40),('archer',41),('fox',42),('cat',43),('flower',44),('summoner',45)]
if '--extra-only' in sys.argv:groups=groups[2:]
if '--summoner-only' in sys.argv:groups=groups[-1:]
for key,index in groups:
    S=112 if index<42 else 96
    names=config[key];out=Image.new('RGBA',(S*8,S*len(names)))
    for row,name in enumerate(names):
        for i,f in enumerate(frames(name)):out.alpha_composite(f,(i*S,row*S))
    p=ART/f'vfx-{index}.webp';out.save(p,'WEBP',quality=82,alpha_quality=90,method=4)
    print(p,out.size,p.stat().st_size)
