"""Pack the generated, native-transparent 4x4 flower charge sheet (atlas 38).

Row 1 and 2 breathing orbs, row 3 contact petals, row 4 area bloom; row-level
constant crop keeps each animation's anchor intact. The area bloom's
normalized disk is clipped to the actual heal radius. Source retained separately.
Usage: python scripts/pack-flower-charge-art.py SOURCE.png
"""
from pathlib import Path
import argparse,math
from PIL import Image
ROOT=Path(__file__).resolve().parents[1];CELL=144
def pack(source):
    im=Image.open(source)
    if im.mode!='RGBA' or im.getchannel('A').getextrema()!=(0,255) or im.width!=im.height:
        raise ValueError('Expected a square native-alpha sheet')
    w,h=im.size;atlas=Image.new('RGBA',(CELL*4,CELL*4))
    for row,inset_fraction in enumerate([.135,.045,.035,0]):
        for col in range(4):
            cell=im.crop((round(col*w/4),round(row*h/4),round((col+1)*w/4),round((row+1)*h/4)))
            cw,ch=cell.size;inset=round(min(cw,ch)*inset_fraction)
            bound=cell.getchannel('A').point(lambda a:255 if a>16 else 0).getbbox()
            if not bound or bound[0]<inset or bound[1]<inset or bound[2]>cw-inset or bound[3]>ch-inset:
                raise ValueError(f'Cell {row},{col} crosses trim margin')
            tile=cell.crop((inset,inset,cw-inset,ch-inset)).resize((CELL,CELL),Image.Resampling.LANCZOS)
            if row==3:
                pix=tile.load()
                for y in range(CELL):
                    for x in range(CELL):
                        if math.hypot(x+.5-CELL/2,y+.5-CELL/2)>CELL/2:
                            pix[x,y]=(0,0,0,0)
            atlas.paste(tile,(CELL*col,CELL*row))
    return atlas
def main():
    p=argparse.ArgumentParser();p.add_argument('source',type=Path);a=p.parse_args()
    dest=ROOT/'public/art/battle/vfx-38.webp';pack(a.source).save(dest,quality=90,method=6,alpha_quality=100)
    if dest.stat().st_size>=180_000:raise ValueError('Atlas over existing mobile asset budget')
    print(dest.stat().st_size)
if __name__=='__main__':main()
