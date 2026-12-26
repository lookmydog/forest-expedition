"""Pack one generated 3×2 transparent ice atlas into six isolated GPU cells.
Usage: python scripts/pack-frost-ink.py SOURCE.png
Cell content is normalized; runtime assigns the effect-specific aspect ratio.
"""
from pathlib import Path
from PIL import Image, ImageChops, ImageDraw
import sys
im=Image.open(sys.argv[1]).convert('RGBA'); w,h=im.size
assert w%3==0 and h%2==0
cell=256; out=Image.new('RGBA',(cell*3,cell*2)); cw,ch=w//3,h//2
for n in range(6):
    c,r=n%3,n//3; obj=im.crop((c*cw,r*ch,(c+1)*cw,(r+1)*ch))
    alpha=obj.getchannel('A'); bbox=alpha.point(lambda x:255 if x>=36 else 0).getbbox(); assert bbox
    x0,y0,x1,y1=bbox; margin=6
    obj=obj.crop((max(0,x0-margin),max(0,y0-margin),min(cw,x1+margin),min(ch,y1+margin)))
    # Alpha fades in the outer 5px of every independent crop, preventing
    # neighboring sprite bleed without flattening the watercolor edge.
    a=obj.getchannel('A'); data=[]; ow,oh=obj.size
    for y in range(oh):
        for x in range(ow):
            v=a.getpixel((x,y)); fade=min(1,x/5,y/5,(ow-1-x)/5,(oh-1-y)/5)
            data.append(round(v*fade) if v>=4 else 0)
    a.putdata(data);obj.putalpha(a)
    obj=obj.resize((cell-8,cell-8),Image.Resampling.LANCZOS)
    out.alpha_composite(obj,(c*cell+4,r*cell+4))
    print(n,bbox)
path=Path(__file__).resolve().parents[1]/'public/art/battle/frost-ink-effects.webp'
out.save(path,quality=91,method=6)
print(path,path.stat().st_size)
