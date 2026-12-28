"""Optional asset regression: all paint stays inside the real ground outline.
Run from repository root with Pillow and numpy installed."""
from PIL import Image
import numpy as np
n=192
ground=Image.open('public/art/battle/world-ink-ground-v2.webp').convert('RGBA')
attack=Image.open('public/art/battle/world-ink-attack-v2.webp').convert('RGBA')
def alpha(im,i):
    return np.array(im.crop((i%4*n,i//4*n,(i%4+1)*n,(i//4+1)*n)))[:,:,3]
yy,xx=np.indices((n,n));x=(xx+.5-n/2)/(n/2);y=(yy+.5-n/2)/(n/2);d=np.hypot(x,y)
for i in range(32):
    a=alpha(ground,i)
    assert a.max()>30 and np.all(a[d>=1]==0),i
    if i>=16:assert np.all(a[d<=.42]==0),i
for i,p in enumerate([.25,.5,.75,1]):
    a=alpha(attack,16+i);mask=(d>=1)|(np.hypot(x-.86,y)<=1)|(x>=2*p-1)
    assert a.max()>30 and np.all(a[mask]==0),i
for i,inner in enumerate([0,.5,.67,.8,.9,.95]):
    a=alpha(attack,20+i)
    assert a.max()>30 and np.all(a[(d>=1)|(d<=inner)]==0),i
print('42 masks: radius, protected annular centres, crescent safe side and partial sweep verified.')
