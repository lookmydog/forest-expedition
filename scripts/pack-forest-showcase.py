"""Pack reviewed ImageGen source sheets into stable foot-aligned game atlases.
Usage: python scripts/pack-forest-showcase.py FLOOR FOREGROUND BOSS HERO FX [VINE] [MOBS]
"""
from PIL import Image
import numpy as np
from pathlib import Path
import sys,math
out=Path('public/art/battle')
floor,front,boss,hero,fx,*vine=map(Path,sys.argv[1:])
Image.open(floor).convert('RGB').resize((1152,768),Image.Resampling.LANCZOS).save(out/'forest-showcase-floor.webp',quality=86,method=6)
# Only the periphery may occlude a sprite; keep the field itself absolutely clear.
im=Image.open(front).convert('RGBA').resize((1152,768),Image.Resampling.LANCZOS)
a=np.array(im);y,x=np.mgrid[0:a.shape[0],0:a.shape[1]]
d=np.minimum.reduce([x,a.shape[1]-1-x,y,a.shape[0]-1-y])
fade=np.clip((58-d)/24,0,1);a[:,:,3]=(a[:,:,3]*fade).astype('uint8')
Image.fromarray(a).save(out/'forest-showcase-front.webp',quality=85,method=6)
def pack(source,boxes,anchors,size,scale,cols,name,hands=None,quality=87,method=6):
 im=Image.open(source).convert('RGBA');rows=math.ceil(len(boxes)/cols);sheet=Image.new('RGBA',(size*cols,size*rows));anchors_out=[]
 for i,(box,anchor) in enumerate(zip(boxes,anchors)):
  crop=im.crop(box);ax=(anchor[0]-box[0])*scale;ay=(anchor[1]-box[1])*scale
  crop=crop.resize((round(crop.width*scale),round(crop.height*scale)),Image.Resampling.LANCZOS)
  cell=Image.new('RGBA',(size,size));p=(round(size/2-ax),round(size*.94-ay));cell.alpha_composite(crop,p)
  sheet.alpha_composite(cell,((i%cols)*size,(i//cols)*size))
  if hands:
   anchors_out.append([[round((hx-anchor[0])*scale/size,4),round((hy-anchor[1])*scale/size,4)] for hx,hy in hands[i]])
 sheet.save(out/name,quality=quality,method=method)
 print(name,sheet.size,'hand offsets',anchors_out)
# Components across the nominal grid are separated with measured per-pose boxes, not clipped.
pack(boss,[(63,29,600,568),(654,79,1254,569),(17,668,668,1175),(711,658,1197,1163)],[(331,554),(955,554),(337,1145),(955,1147)],384,.54,2,'forest-showcase-boss.webp',[
 [(115,453),(553,446)],[(724,441),(1175,430)],[(76,1089),(603,1094)],[(777,1038),(1149,1041)]])
pack(hero,[(19,80,417,356),(480,79,848,354),(924,77,1295,358),(1366,77,1744,356),(39,511,333,809),(462,526,882,809),(914,540,1288,808),(1361,580,1706,807)],
 [(215,345),(661,342),(1112,346),(1548,344),(215,797),(653,796),(1083,794),(1538,792)],
 288,.64,4,'forest-showcase-hero.webp')
# FX are centered, each independently sized to 92% of the atlas cell.
im=Image.open(fx).convert('RGBA');sheet=Image.new('RGBA',(512,512))
for i,box in enumerate([(0,0,634,620),(634,0,1269,620),(0,620,634,1240),(634,620,1269,1240)]):
 c=im.crop(box);a=c.getchannel('A');b=a.point(lambda x:255 if x>30 else 0).getbbox();c=c.crop(b)
 c.thumbnail((236,236),Image.Resampling.LANCZOS)
 sheet.alpha_composite(c,((i%2)*256+(256-c.width)//2,(i//2)*256+(256-c.height)//2))
sheet.save(out/'forest-showcase-effects.webp',quality=88,method=6)
if vine:
 im=Image.open(vine[0]).convert('RGBA');b=im.getchannel('A').point(lambda x:255 if x>25 else 0).getbbox();im=im.crop(b);im=im.resize((200,880),Image.Resampling.LANCZOS);im.save(out/'forest-showcase-vine.webp',quality=87,method=4)
if len(vine)>1:
 pack(vine[1],[(66,117,383,375),(510,184,828,379),(968,48,1246,335),(1373,139,1731,368),(29,533,402,799),(456,533,837,800),(904,535,1301,800),(1335,510,1750,801)],[(222,365),(665,369),(1107,364),(1552,358),(251,790),(652,791),(1107,791),(1553,792)],224,.49,4,'forest-showcase-mobs.webp',quality=86,method=4)
