"""Pack six generated key cels per creature into 24 frame game atlases.
Inputs: four RGBA images in stage order. Motion in-between cels use optical flow.
"""
import sys, importlib.util
from pathlib import Path
from PIL import Image
import numpy as np
import cv2
spec=importlib.util.spec_from_file_location('common',Path(__file__).with_name('monster-motion-common.py'))
common=importlib.util.module_from_spec(spec);spec.loader.exec_module(common)
C=112
for stage,path in enumerate(sys.argv[1:],16):
 src=Image.open(path).convert('RGBA')
 sheet=Image.new('RGBA',(C*8,C*9))
 alpha=np.asarray(src.getchannel('A'))>55
 def seam(projection,center,spread):
  return min(range(max(1,center-spread),min(len(projection)-1,center+spread)+1),key=lambda i:(int(projection[i-1:i+2].sum()),abs(i-center)))
 ys=[0]+[seam(alpha.sum(axis=1),round(i*src.height/3),45) for i in (1,2)]+[src.height]
 for row in range(3):
  cells=[];bounds=[]
  xs=[0]+[seam(alpha[ys[row]:ys[row+1],:].sum(axis=0),round(i*src.width/6),24) for i in range(1,6)]+[src.width]
  for col in range(6):
   im=src.crop((xs[col],ys[row],xs[col+1],ys[row+1]))
   ar=np.array(im);ar[:,:,3][ar[:,:,3]<24]=0
   n,labels,stats,_=cv2.connectedComponentsWithStats((ar[:,:,3]>35).astype('uint8'),8)
   big=max(stats[1:,4]);keep=[i for i in range(1,n) if stats[i,4]>max(20,big*.012)]
   mask=np.isin(labels,keep).astype('uint8');mask=cv2.dilate(mask,np.ones((3,3),'uint8'))
   ar[:,:,3]*=mask
   im=Image.fromarray(ar);box=im.getchannel('A').point(lambda x:255 if x>45 else 0).getbbox()
   assert box and box[2]-box[0]>45,(stage,row,col,box)
   cells.append(im.crop(box));bounds.append(box)
  # fixed scale across the six poses; do not independently stretch limbs
  scale=96/max(max(im.width,im.height) for im in cells)
  poses=[]
  for im in cells:
   im=im.resize((max(1,round(im.width*scale)),max(1,round(im.height*scale))),Image.Resampling.LANCZOS)
   p=Image.new('RGBA',(C,C));p.alpha_composite(im,((C-im.width)//2,105-im.height));poses.append(p)
  idle,a,b,wind,hit,dead=poses
  flow=common.intermediate_frames
  seq=flow(a,b,(0,.25,.5,.75))+flow(b,a,(0,.25,.5,.75))
  seq+=flow(idle,a,(0,.5))+flow(a,idle,(0,.5))
  seq+=flow(idle,wind,(0,1/3,2/3,1))
  seq+=flow(hit,idle,(0,1/3,2/3,1))
  seq+=[wind,wind,dead,dead]
  assert len(seq)==24
  for i,p in enumerate(seq):
   assert p.getchannel('A').getextrema()[0]==0 and p.getchannel('A').getextrema()[1]>150
   idx=row*24+i;sheet.alpha_composite(p,(idx%8*C,idx//8*C))
 sheet.save(f'public/art/battle/chapter4-mobs-{stage}.webp',quality=84,alpha_quality=100,method=4)
