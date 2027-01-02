"""Pack the 16 generated transparent watercolor props into 192-pixel atlas cells."""
import sys
from PIL import Image, ImageFilter
from pathlib import Path
import numpy as np
from scipy.ndimage import label,binary_dilation
src=Image.open(sys.argv[1]).convert('RGBA')
out=Image.new('RGBA',(768,768))
for i in range(16):
 x,y=i%4,i//4
 a=np.array(src.crop((round(x*src.width/4),round(y*src.height/4),round((x+1)*src.width/4),round((y+1)*src.height/4))))
 labels,num=label(a[:,:,3]>34)
 counts=np.bincount(labels.ravel());counts[0]=0
 mask=labels==counts.argmax()
 # Keep semitransparent painted edges and holes of the main object, not isolated speckle.
 keep=binary_dilation(mask,iterations=7);a[:,:,3]=np.where(keep,a[:,:,3],0)
 im=Image.fromarray(a);bb=im.getchannel('A').getbbox();im=im.crop(bb);im.thumbnail((180,180),Image.Resampling.LANCZOS)
 out.alpha_composite(im,(x*192+(192-im.width)//2,y*192+(192-im.height)//2))
 print(i,bb,im.size)
out.save('public/art/battle/chapter7-v3-parts.webp',quality=88,method=6)
