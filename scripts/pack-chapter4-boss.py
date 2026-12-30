"""Pack approved Chapter 4 art. Input: extracted chapter4-materials and four generated floors in stage order.
Downsample each cel independently to avoid filtering between atlas cells.
"""
from PIL import Image
from pathlib import Path
import sys,json
src=Path(sys.argv[1]);dst=Path('public/art/battle')
manifest=json.loads((src/'manifest.json').read_text())
stages=['frostwood','glacier','blizzard','permafrost']
for stage,(name,b),floor in zip(stages,manifest['bosses'].items(),sys.argv[2:]):
 im=Image.open(floor).convert('RGB').resize((960,640),Image.Resampling.LANCZOS)
 im.save(dst/f'world-floor-{stage}.webp',quality=83,method=4)
 # one screenshot/thumbnail can reuse same full floor without storing twice
 key=Image.open(src/b['key_atlas']).convert('RGBA')
 fallback=Image.new('RGBA',(640,640))
 for j,n in enumerate([0,4,5,3]):
  fallback.alpha_composite(key.crop((n%4*320,n//4*320,(n%4+1)*320,(n//4+1)*320)),(j%2*320,j//2*320))
 fallback.save(dst/f'world-boss-{stage}.webp',quality=80,method=4)
 im=Image.open(src/b['motion_atlas']).convert('RGBA');cell=176
 out=Image.new('RGBA',(cell*8,cell*10))
 for n in range(73):
  frame=im.crop((n%8*320,n//8*320,(n%8+1)*320,(n//8+1)*320)).resize((cell,cell),Image.Resampling.LANCZOS)
  out.alpha_composite(frame,(n%8*cell,n//8*cell))
 out.save(dst/f'chapter4-boss-{stage}.webp',quality=76,method=4)
# original effect cels cropped individually; texture atlas 6*4
cell=192;out=Image.new('RGBA',(6*cell,4*cell))
for n,(name,v) in enumerate(manifest['effects'].items()):
 im=Image.open(src/v['file']).convert('RGBA').resize((cell,cell),Image.Resampling.LANCZOS)
 out.alpha_composite(im,(n%6*cell,n//6*cell))
out.save(dst/'chapter4-boss-effects.webp',quality=83,method=4)
