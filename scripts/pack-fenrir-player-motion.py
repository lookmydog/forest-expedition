"""Pack new Fenrir key poses with bounded single-source interpolation.
Run from the repository root with the two approved 4-row x 6-column source sheets.
No gameplay values or engine timing are encoded in the atlas.
"""
import argparse, math
from pathlib import Path
from PIL import Image
import numpy as np
import cv2
from importlib.util import spec_from_file_location,module_from_spec
spec=spec_from_file_location('motion',Path(__file__).with_name('refine-chapter4-motion.py'))
m=module_from_spec(spec);spec.loader.exec_module(m)
C=144
def clean(im):
    z=np.array(im.convert('RGBA'));z[z[:,:,3]<27]=0
    n,l,stats,_=cv2.connectedComponentsWithStats((z[:,:,3]>55).astype('uint8'),8)
    big=max(stats[1:,4]);keep=[k for k in range(1,n) if stats[k,4]>=max(22,big*.012)]
    z[:,:,3]*=cv2.dilate(np.isin(l,keep).astype('uint8'),np.ones((3,3),'uint8'))
    q=Image.fromarray(z);return q.crop(q.getchannel('A').getbbox())
def pack_keys(file):
    rows=m.key_grid(file,4,6);keys=[clean(p) for r in rows for p in r]
    assert len(keys)==24
    # Reference the existing neutral body, not each pose independently.
    ref=keys[0]
    scale=min(124/ref.height,124/max(p.width for p in keys),130/max(p.height for p in keys))
    out=[]
    for n,p in enumerate(keys):
        p=p.resize((round(p.width*scale),round(p.height*scale)),Image.Resampling.LANCZOS)
        q=Image.new('RGBA',(C,C))
        # Existing low stance and leap have independent silhouettes; preserve
        # their proportions instead of stretching limbs to match standing height.
        lift=10 if n==14 else 5 if n==13 else 0
        q.alpha_composite(p,((C-p.width)//2,133-p.height-lift));out.append(q)
    return out
def make_frames(k):
    P=lambda ids,n:m.path([k[i] for i in ids],n)
    # The hit is already resolved when the action pose begins. First cels show
    # contact or immediate launch, followed by the visual follow-through.
    idle=[]
    for v in (1,.986,.978,.986):
        base=k[0]; h=round(C*v);q=Image.new('RGBA',(C,C));q.alpha_composite(base.resize((C,h),Image.Resampling.LANCZOS),(0,C-h));idle.append(q)
    return (idle + P([1,2,3,4,1],9)[:-1] +
        P([5,12,14,15,0],6) + P([7,8,11,0],6) +
        P([7,8,9,10,11,0],8) + P([12,13,14,14,15,15,0],8) +
        P([16,17,15,0],6) + P([18,7,8,0],6) +
        P([19,19,19,0],6) + P([20,20,18,0],6) +
        P([7,21,10,21,11,0],8) + P([12,15,0],4))
def main():
    a=argparse.ArgumentParser();a.add_argument('human');a.add_argument('wolf');x=a.parse_args()
    dest=Path('public/art/fenrir-player')
    keys={}
    for form,f in [('human',x.human),('wolf',x.wolf)]:
        k=keys[form]=pack_keys(f);seq=make_frames(k);assert len(seq)==76
        m.atlas(dest/(form+'-motion.webp'),seq,C,8)
    old=Image.open(dest/'wolf-atlas.webp').convert('RGBA')
    # Reuse the approved luminous silhouette during the species transition,
    # avoiding geometric morphs between unlike anatomy.
    def transition_key(i):
        z=clean(m.cel(old,i,192));z.thumbnail((124,124),Image.Resampling.LANCZOS)
        q=Image.new('RGBA',(C,C));q.alpha_composite(z,((C-z.width)//2,133-z.height));return q
    seq=[keys['human'][0],keys['human'][23],transition_key(1),transition_key(2),
         transition_key(2),transition_key(3),keys['wolf'][23],keys['wolf'][0]]
    m.atlas(dest/'transition-motion.webp',seq,C,8)
    old=Image.open(dest/'claw-vfx.webp').convert('RGBA')
    fx=[m.cel(old,i,144) for i in range(4)]
    m.atlas(dest/'claw-motion.webp',m.path(fx,8),144,8)
if __name__=='__main__':main()
