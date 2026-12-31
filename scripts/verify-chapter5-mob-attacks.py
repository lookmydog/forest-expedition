from PIL import Image
from pathlib import Path
import numpy as np,hashlib
from collections import Counter
for s in range(21,26):
 im=Image.open(f'public/art/battle/chapter5-mob-attack-{s}.webp').convert('RGBA')
 assert im.size==(2560,1344)
 for j in range(3):
  hashes=[];nonempty=0;edge=0
  for k in range(18):
   n=j*18+k;m=np.asarray(im.crop((n%8*320,n//8*192,(n%8+1)*320,(n//8+1)*192)))
   a=m[:,:,3];hashes.append(hashlib.sha256(m.tobytes()).hexdigest());nonempty+=int((a>20).any())
   edge+=int((a[0]>60).any() or (a[-1]>60).any() or (a[:,0]>60).any() or (a[:,-1]>60).any())
  assert len(set(hashes))>=16,(s,j,len(set(hashes)))
  assert nonempty>=16,(s,j,nonempty)
  assert edge==0,(s,j,edge)
  print(s,j,'visible',nonempty,'unique',len(set(hashes)),'border',edge)
