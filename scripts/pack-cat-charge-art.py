"""Pack original native transparent watercolor charge art into atlas 37.
Usage: python scripts/pack-cat-charge-art.py SOURCE.png
The first two rows use the true release sector as a clipping envelope. The
rest of the grid is a hand focus, not an attack hit box.
"""
from pathlib import Path
import argparse,math
from PIL import Image
ROOT=Path(__file__).resolve().parents[1];CELL=144
def pack(src):
    im=Image.open(src)
    if im.mode!='RGBA' or im.getchannel('A').getextrema()!=(0,255) or im.width!=im.height:
        raise ValueError('Expected native-alpha square sheet')
    w,h=im.size;atlas=Image.new('RGBA',(CELL*4,CELL*4))
    for row in range(4):
        for col in range(4):
            tile=im.crop((round(col*w/4),round(row*h/4),round((col+1)*w/4),round((row+1)*h/4))).resize((CELL,CELL),Image.Resampling.LANCZOS)
            if row<2:
                half=math.pi/(12 if row==0 else 4);pix=tile.load()
                for y in range(CELL):
                    for x in range(CELL):
                        u=(x+.5)/CELL;v=((y+.5)/CELL-.5)*2*math.sin(half)
                        if math.hypot(u,v)>1 or abs(v)>u*math.tan(half):
                            # Only clipping outside expected geometry, never
                            # modifying the underlying opaque paint inside.
                            pix[x,y]=(0,0,0,0)
            if tile.getchannel('A').point(lambda a:255 if a>16 else 0).getbbox() is None:
                raise ValueError(f'Empty cell {row},{col}')
            atlas.paste(tile,(CELL*col,CELL*row))
    return atlas
def main():
    p=argparse.ArgumentParser();p.add_argument('source',type=Path);a=p.parse_args()
    atlas=pack(a.source);dest=ROOT/'public/art/battle/vfx-37.webp'
    atlas.save(dest,quality=91,method=6,alpha_quality=100)
    if dest.stat().st_size>=180_000:raise ValueError('Atlas exceeds existing mobile asset budget')
    print(dest.stat().st_size)
if __name__=='__main__':main()
