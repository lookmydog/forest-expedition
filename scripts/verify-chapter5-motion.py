"""Verify transparent shape bounds and unique frames in pre-review atlases."""
from PIL import Image
from pathlib import Path
import json,hashlib
import numpy as np
manifest=json.loads(Path('src/chapter-five-art.json').read_text())
result={}
for entry in list(manifest['mobs'].values())+list(manifest['bosses'].values()):
 im=Image.open(entry['file']).convert('RGBA');c=entry['cell'];n=entry['frames'];assert im.width==8*c and im.height==((n+7)//8)*c
 assert hashlib.sha256(Path(entry['file']).read_bytes()).hexdigest()==entry['sha']
 hashes=[];sizes=[]
 for i in range(n):
  a=np.asarray(im.crop((i%8*c,i//8*c,(i%8+1)*c,(i//8+1)*c)))
  m=a[:,:,3]>40
  assert m.sum()>100 and np.any(a[:,:,3]>160),(entry['key'],i)
  assert not m[0].any() and not m[-1].any() and not m[:,0].any() and not m[:,-1].any(), (entry['key'],i,'edge')
  hashes.append(hashlib.sha256(a.tobytes()).hexdigest());sizes.append(int(m.sum()))
 result[entry['key']]={'cells':n,'unique':len(set(hashes)),'minVisiblePixels':min(sizes)}
print(json.dumps(result,ensure_ascii=False,indent=2))
