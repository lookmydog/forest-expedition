"""Pack generated transparent sprite rows and full scenes from a JSON manifest."""
import sys,json,math
from pathlib import Path
import numpy as np
from PIL import Image
from scipy.ndimage import label,find_objects,binary_dilation
out=Path('public/art/battle')
manifest=json.load(open(sys.argv[1]))
def pack_row(source,rows,cell,cat):
 im=Image.open(source).convert('RGBA');a=np.array(im);alpha=a[:,:,3]
 if (alpha<10).mean()<.26:raise ValueError(f'not transparent {source}')
 h,w=alpha.shape;lab,n=label(alpha>28);sz=np.bincount(lab.ravel());objects=find_objects(lab)
 grid=[[] for _ in range(rows*4)]
 for idx,box in enumerate(objects,1):
  if sz[idx]<max(20,w*h*.000012):continue
  ys,xs=box;cx=(xs.start+xs.stop)/2;cy=(ys.start+ys.stop)/2
  col=min(3,max(0,int(cx/w*4)));row=min(rows-1,max(0,int(cy/h*rows)))
  grid[row*4+col].append((idx,box,int(sz[idx])))
 frames=[]
 for i,parts in enumerate(grid):
  if not parts:raise ValueError(f'empty {source} frame {i}')
  primary=max(parts,key=lambda x:x[2])
  if primary[2]<w*h/(rows*4)*.04:raise ValueError(f'tiny {source} frame {i}: {primary[2]}')
  main=primary[1];keep=[p for p in parts if p[2]>=primary[2]*.0015 or (p[1][1].start>=main[1].start-12 and p[1][1].stop<=main[1].stop+12)]
  y0=max(0,min(p[1][0].start for p in keep)-4);y1=min(h,max(p[1][0].stop for p in keep)+4)
  x0=max(0,min(p[1][1].start for p in keep)-4);x1=min(w,max(p[1][1].stop for p in keep)+4)
  patch=a[y0:y1,x0:x1].copy()
  mask=binary_dilation(np.isin(lab[y0:y1,x0:x1],[p[0] for p in keep]),iterations=3)
  patch[:,:,3]=np.where(mask,patch[:,:,3],0)
  ys,xs=np.where(patch[:,:,3]>48)
  low=xs[ys>=np.quantile(ys,.83)]
  ax=float(np.clip(np.median(low) if len(low) else patch.shape[1]/2,patch.shape[1]*.36,patch.shape[1]*.64))
  frames.append((Image.fromarray(patch),ax,float(ys.max())))
 for row in range(rows):
  rowframes=frames[row*4:row*4+4]
  ext=max(max(x,im.width-x) for im,x,y in rowframes)
  maxup=max(y for im,x,y in rowframes);maxdown=max(im.height-y for im,x,y in rowframes)
  maxHeight=cell*(.66 if cat=='hero' else .81 if cat=='boss' else .70)
  s=min(cell*.45/ext,maxHeight/maxup,cell*.045/max(3,maxdown))
  yield rowframes,s
def write_sheet(frames,s,cell,cols,cat,key):
 rows=math.ceil(len(frames)/cols);atlas=Image.new('RGBA',(cell*cols,cell*rows))
 for i,(im,ax,ay) in enumerate(frames):
  im=im.resize((max(1,round(im.width*s)),max(1,round(im.height*s))),Image.Resampling.LANCZOS)
  pose=Image.new('RGBA',(cell,cell));pose.alpha_composite(im,(round(cell*.5-ax*s),round(cell*.94-ay*s)))
  if pose.getchannel('A').getbbox() is None:raise ValueError(f'{key} blank pose')
  atlas.alpha_composite(pose,(i%cols*cell,i//cols*cell))
 atlas.save(out/f'world-{cat}-{key}.webp',quality=86,method=4)
 print(cat,key,atlas.size,round(s,3),flush=True)
for item in manifest.get('floors',[]):
 im=Image.open(item['path']).convert('RGB').resize((960,640),Image.Resampling.LANCZOS)
 im.save(out/f'world-floor-{item["id"]}.webp',quality=86,method=4)
 print('floor',item['id'],im.size,flush=True)
for item in manifest.get('heroes',[]):
 rows=list(pack_row(item['path'],2,256,'hero'));frames=[f for row,_ in rows for f in row]
 write_sheet(frames,min(s for _,s in rows),256,4,'hero',item['id'])
for cat,entries,cell in [('boss',manifest.get('bosses',[]),320),('mob',manifest.get('mobs',[]),176)]:
 for item in entries:
  rows=list(pack_row(item['path'],len(item['ids']),cell,cat))
  for key,(frames,s) in zip(item['ids'],rows):write_sheet(frames,s,cell,2,cat,key)
