"""Interpolate approved Fenrir brush effects in premultiplied-alpha space.

Run from repository root. 4 painted source keyframes per row become 12
samples; original ink.webp remains unchanged.
"""
from PIL import Image
from pathlib import Path

source = Image.open(Path('public/art/fenrir-boss/ink.webp')).convert('RGBA')
unit = 224
atlas = Image.new('RGBA', (unit * 12, unit * 4))
for row in range(4):
    keys = [source.crop((i*unit,row*unit,(i+1)*unit,(row+1)*unit)) for i in range(4)]
    for i in range(12):
        t = i * 3 / 11
        lo = min(2, int(t))
        part = t-lo
        if part == 0:
            frame = keys[lo]
        elif part == 1:
            frame = keys[lo+1]
        else:
            # Avoid dark halos on transparent watercolor edges.
            frame = Image.blend(keys[lo].convert('RGBa'), keys[lo+1].convert('RGBa'), part).convert('RGBA')
        atlas.paste(frame,(i*unit,row*unit))
atlas.save('public/art/fenrir-boss/ink-smooth.webp', 'WEBP', quality=90, method=6, exact=True)
