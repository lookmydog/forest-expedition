"""Pack the native-alpha hand-painted Cat slash source into atlas 36.

Usage: python scripts/make-cat-slash-art.py path/to/cat-ink-original.png
The original generated 4 × 4 watercolor sheet is retained separately. Its
reference was the game's ink-vfx atlas; rows are twin, reap, mark, shatter.
All cells retain a common grid anchor and alpha. Never normalize individual
poses, draw outlines, introduce a background, or invent extra hit geometry.
"""
from pathlib import Path
import argparse
from PIL import Image

ROOT=Path(__file__).resolve().parents[1]
CELL=144

def pack(source):
    im=Image.open(source)
    if im.mode!='RGBA' or im.getchannel('A').getextrema()!=(0,255):
        raise ValueError('Expected native RGBA alpha, not an opaque sheet')
    w,h=im.size
    if w!=h or w<576:
        raise ValueError('Expected a square 4 × 4 source')
    atlas=Image.new('RGBA',(CELL*4,CELL*4))
    for row in range(4):
        for col in range(4):
            cell=im.crop((round(col*w/4),round(row*h/4),round((col+1)*w/4),round((row+1)*h/4)))
            cw,ch=cell.size
            # One constant inset for the entire sheet; preserves all visible
            # bristles and relative positions between frames.
            inset=round(min(cw,ch)*.037)
            a=cell.getchannel('A')
            bounds=a.point(lambda p:255 if p>16 else 0).getbbox()
            if not bounds or bounds[0]<inset or bounds[1]<inset or bounds[2]>cw-inset or bounds[3]>ch-inset:
                raise ValueError(f'Cell {row},{col} has visible pigment on the trim boundary')
            tile=cell.crop((inset,inset,cw-inset,ch-inset)).resize((CELL,CELL),Image.Resampling.LANCZOS)
            atlas.paste(tile,(col*CELL,row*CELL))
    return atlas

def main():
    parser=argparse.ArgumentParser();parser.add_argument('source',type=Path)
    atlas=pack(parser.parse_args().source)
    dest=ROOT/'public/art/battle/vfx-36.webp'
    atlas.save(dest,quality=92,method=6,alpha_quality=100)
    if dest.stat().st_size>=180_000:
        raise ValueError('Atlas exceeded the existing mobile asset budget')
    print(dest.stat().st_size)
if __name__=='__main__':main()
