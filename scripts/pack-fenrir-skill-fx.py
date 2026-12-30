"""Crop two authored 4×4 watercolor key sheets into one 8×8 runtime atlas."""
import argparse, math
from pathlib import Path
from PIL import Image
import numpy as np
C=160
def split(path):
 im=Image.open(path).convert('RGBA');a=np.array(im);m=a[:,:,3]>28
 def seam(v,c,r):
  return min(range(max(2,c-r),min(len(v)-2,c+r)),key=lambda i:(v[i-2:i+2].sum(),abs(i-c)))
 ys=[0]+[seam(m.sum(axis=1),round(i*im.height/4),round(im.height/4*.16)) for i in range(1,4)]+[im.height]
 rows=[]
 for j in range(4):
  a0=a[ys[j]:ys[j+1]]
  xs=[0]+[seam(m[ys[j]:ys[j+1]].sum(axis=0),round(i*im.width/4),round(im.width/4*.15)) for i in range(1,4)]+[im.width]
  row=[]
  for i in range(4):
   z=a0[:,xs[i]:xs[i+1]].copy();z[z[:,:,3]<7]=0
   image=Image.fromarray(z);box=image.getchannel('A').point(lambda a:255 if a>18 else 0).getbbox()
   assert box and box[2]-box[0]>40 and box[3]-box[1]>25,(path,j,i,box)
   x0,y0,x1,y1=box;row.append(image.crop((max(0,x0-5),max(0,y0-5),min(image.width,x1+5),min(image.height,y1+5))))
  rows.append(row)
 return rows
def pack(rows,dest,bottom_rows=(2,4)):
 im=Image.new('RGBA',(C*8,C*8))
 for j,row in enumerate(rows):
  scale=150/max(max(p.size) for p in row)
  keys=[]
  for p in row:
   p=p.resize((round(p.width*scale),round(p.height*scale)),Image.Resampling.LANCZOS)
   q=Image.new('RGBA',(C,C));y=155-p.height if j in bottom_rows else (C-p.height)//2
   q.alpha_composite(p,((C-p.width)//2,y));keys.append(q)
  for f in range(8):
   t=f*3/7;i=min(2,math.floor(t));frac=t-i
   q=Image.blend(keys[i].convert('RGBa'),keys[i+1].convert('RGBa'),frac).convert('RGBA')
   assert q.getchannel('A').getextrema()[1]>100
   im.alpha_composite(q,(f*C,j*C))
 im.save(dest,quality=88,alpha_quality=98,method=6)
if __name__=='__main__':
 p=argparse.ArgumentParser();p.add_argument('impact');p.add_argument('magic');a=p.parse_args()
 pack(split(a.impact)+split(a.magic),Path('public/art/fenrir-player/skill-fx.webp'))
