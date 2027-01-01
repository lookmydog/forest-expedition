"""Pack two four-pose watercolor running cycles without distorting feet."""
import sys
from pathlib import Path
from scipy import ndimage as ndi
import numpy as np
from PIL import Image
W,H=128,160
src=Image.open(sys.argv[1]).convert('RGBA')
keys=[]
for y in range(2):
    row=[]
    for x in range(4):
        a=np.array(src.crop((round(x*src.width/4),round(y*src.height/2),round((x+1)*src.width/4),round((y+1)*src.height/2))))
        a[:,:,3][a[:,:,3]<40]=0
        labels,n=ndi.label(a[:,:,3]>90)
        sizes=np.bincount(labels.ravel());sizes[0]=0;largest=sizes.max()
        keep=np.flatnonzero(sizes>=max(8,largest*.035))
        a[:,:,3]*=ndi.binary_dilation(np.isin(labels,keep),iterations=2)
        q=Image.fromarray(a);row.append(q.crop(q.getbbox()))
    scale=min(120/max(q.width for q in row),150/max(q.height for q in row))
    keys.append([])
    for q in row:
        q=q.resize((round(q.width*scale),round(q.height*scale)),Image.Resampling.LANCZOS)
        cell=Image.new('RGBA',(W,H));cell.alpha_composite(q,((W-q.width)//2,156-q.height));keys[-1].append(cell)
out=Image.new('RGBA',(W*4,H*2))
for y,row in enumerate(keys):
    for i,k in enumerate(row):
        out.alpha_composite(k,(W*i,H*y))
out.save(Path('public/art/battle/rice-family-chase.webp'),'WEBP',quality=87,method=6)
preview=Image.new('RGBA',out.size,(243,239,225,255));preview.alpha_composite(out);preview.save('/tmp/rice-chase-atlas.png')
