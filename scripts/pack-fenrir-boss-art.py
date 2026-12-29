from PIL import Image
from pathlib import Path
import sys
# Preserve authentic imagegen alpha; bound each tile independently.
out=Path(__file__).resolve().parent.parent/'public/art/fenrir-boss'
out.mkdir(exist_ok=True)
for name,side,cell,source in [('head',2,384,sys.argv[1]),('paws',2,320,sys.argv[2]),('ink',4,224,sys.argv[3])]:
 im=Image.open(source).convert('RGBA')
 atlas=Image.new('RGBA',(cell*side,cell*side))
 for y in range(side):
  for x in range(side):
   ys=[0,round(im.height*.40),im.height] if name=='paws' else [round(j*im.height/side) for j in range(side+1)]
   tile=im.crop((round(x*im.width/side),ys[y],round((x+1)*im.width/side),ys[y+1]))
   mask=tile.getchannel('A').point(lambda a: 255 if a>=20 else 0)
   box=mask.getbbox()
   if not box: raise ValueError(f'empty {name} {x}/{y}')
   tile=tile.crop(box); tile.thumbnail((cell-10,cell-10),Image.Resampling.LANCZOS)
   atlas.alpha_composite(tile, (x*cell+(cell-tile.width)//2,y*cell+(cell-tile.height)//2))
 atlas.save(out/(name+'.webp'),quality=82,method=6)
 print(name,(out/(name+'.webp')).stat().st_size,atlas.size)
 bg=Image.new('RGBA',atlas.size,'#77909f');bg.alpha_composite(atlas);bg.convert('RGB').save('/tmp/fenrir-'+name+'.jpg')
if len(sys.argv)>4:
 im=Image.open(sys.argv[4]).convert('RGBA')
 im=im.crop(im.getchannel('A').point(lambda a: 255 if a>=20 else 0).getbbox())
 im.thumbnail((720,360),Image.Resampling.LANCZOS)
 im.save(out/'torso.webp',quality=82,method=6)
 print('torso',(out/'torso.webp').stat().st_size,im.size)
