"""Rasterize the original, code-native dream spirit brush sprites.

Four 144px flight frames (steady core, breathing wisps), four impact frames
(small lilac ink fragments and gold dust). No reused lightning or bat artwork.
Requires Inkscape + Pillow. Output layout matches the shared VFX atlas.
"""
from pathlib import Path
import math
import random
import subprocess
import tempfile
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
CELL = 144

DEFS = """
<defs>
 <radialGradient id="halo"><stop offset="0" stop-color="#ecc6ff" stop-opacity=".78"/><stop offset=".57" stop-color="#8e64bc" stop-opacity=".48"/><stop offset="1" stop-color="#423458" stop-opacity="0"/></radialGradient>
 <radialGradient id="core" cx=".4" cy=".33"><stop stop-color="#fffce0"/><stop offset=".39" stop-color="#ffe59c"/><stop offset=".76" stop-color="#dba65e"/><stop offset="1" stop-color="#754b7f"/></radialGradient>
 <linearGradient id="ink" x1=".05" x2=".95" y1=".4" y2=".6"><stop stop-color="#49334f" stop-opacity=".07"/><stop offset=".48" stop-color="#76539d" stop-opacity=".68"/><stop offset="1" stop-color="#d0acd9" stop-opacity=".95"/></linearGradient>
 <linearGradient id="dust"><stop stop-color="#e0c5f2"/><stop offset=".7" stop-color="#9478b3" stop-opacity=".56"/><stop offset="1" stop-color="#573b72" stop-opacity=".1"/></linearGradient>
</defs>
"""

def wrap(body):
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="144" height="144" viewBox="0 0 144 144">{DEFS}{body}</svg>'

def flight(i):
    # Fixed core at (104,72); only the short ink tail breathes.
    wave=[0,6,0,-6][i]
    body = f'''
    <ellipse cx="100" cy="72" rx="38" ry="34" fill="url(#halo)"/>
    <path d="M126 74 C119 47 103 39 82 50 C64 60 55 {61+wave} 19 {54-wave} C30 {70+wave} 49 {74+wave} 69 72 C46 {80-wave} 37 {90-wave} 11 {92+wave} C43 {98-wave} 69 95 88 88 C108 105 131 95 126 74Z" fill="url(#ink)" opacity=".83"/>
    <path d="M114 53 C91 38 82 68 57 {62+wave} C48 {60+wave} 39 {55+wave} 32 {53+wave} C46 {80+wave} 79 86 98 64 C107 57 115 67 121 73" fill="none" stroke="#9d7dc3" stroke-width="6" stroke-linecap="round" opacity=".72"/>
    <path d="M115 88 C100 102 80 82 64 {86-wave} C47 90 37 {96+wave} 21 {95+wave} C44 105 60 104 78 99 C92 95 106 107 120 91" fill="#614a83" opacity=".42"/>
    <path d="M84 61 C91 43 115 45 124 59 C134 76 122 94 107 97 C92 99 76 86 80 72 C81 67 82 63 84 61Z" fill="#684979" opacity=".9" stroke="#51344e" stroke-width="1.8"/>
    <path d="M91 58 C100 51 112 52 121 64 C127 74 121 88 110 92 C96 97 85 85 87 75 C87 67 90 61 91 58Z" fill="url(#core)" stroke="#d4a66e" stroke-width="1.2"/>
    <path d="M84 73 C86 59 104 46 118 55 M92 91 C105 101 121 92 125 82" fill="none" stroke="#e4c2fb" stroke-width="3" stroke-linecap="round" opacity=".83"/>
    <path d="M104 60 Q106 69 114 72 Q106 74 104 83 Q102 74 94 72 Q102 69 104 60Z" fill="#fff7d6" opacity=".97"/>
    <path d="M96 61 Q100 56 106 57" fill="none" stroke="#fff8df" stroke-width="2.1" stroke-linecap="round" opacity=".85"/>
    <path d="M70 {55+wave} Q56 {52+wave} 47 {46+wave} M53 {96-wave} Q41 {100-wave} 32 {99-wave}" fill="none" stroke="#c2a6dc" stroke-width="1.8" stroke-linecap="round" opacity=".6"/>
    '''
    rng=random.Random(33)
    for j in range(16):
        x=rng.uniform(22,87);y=72+rng.uniform(-26,26)+wave*(1-x/110)
        rr=rng.uniform(.7,1.7);c=['#9d7abf','#ebc6f3','#f5d39b'][j%3]
        body+=f'<circle cx="{x:.2f}" cy="{y:.2f}" r="{rr:.2f}" fill="{c}" opacity="{.24+j%3*.14}"/>'
    return wrap(body)

def impact(i):
    # Small local scattering (never a damage circle). Ink edges recede as the
    # gold dust travels outward; no arrows, electric forks or beam shapes.
    radii=[13,22,31,38];radius=radii[i]
    body=f'<ellipse cx="72" cy="72" rx="{26+i*6}" ry="{24+i*5}" fill="url(#halo)" opacity="{.68-i*.14}"/>'
    rng=random.Random(57)
    for j in range(8):
        angle=j*45+13+rng.uniform(-10,10)
        length=17-i*2+rng.uniform(-4,4);r=radius+rng.uniform(-4,4)
        body+=f'<g transform="translate(72 72) rotate({angle:.1f})"><path d="M{r-5:.1f} -3 Q{r+length*.3:.1f} -8 {r+length:.1f} -2 Q{r+length*.52:.1f} 0 {r+3:.1f} 6 Q{r-5:.1f} 5 {r-5:.1f} -3Z" fill="url(#dust)" opacity="{.83-i*.17}"/><circle cx="{r+length*.74:.1f}" cy="{-6+j%3*5}" r="{2.8-i*.45:.1f}" fill="#ffdfa2" opacity="{.94-i*.16}"/></g>'
    if i<3:
        s=[14,10,6][i]
        body+=f'<path d="M72 {72-s} Q{72+s*.22} {72-s*.2} {72+s} 72 Q{72+s*.2} {72+s*.22} 72 {72+s} Q{72-s*.22} {72+s*.2} {72-s} 72 Q{72-s*.2} {72-s*.22} 72 {72-s}Z" fill="#fff0c9" opacity="{.92-i*.20}"/>'
    return wrap(body)

def main():
    atlas=Image.new('RGBA',(CELL*4,CELL*2))
    with tempfile.TemporaryDirectory() as tmp:
        for row,fn in enumerate([flight,impact]):
            for i in range(4):
                svg=Path(tmp)/f'{row}-{i}.svg';png=svg.with_suffix('.png')
                svg.write_text(fn(i),encoding='utf-8')
                subprocess.run(['inkscape',str(svg),'--export-type=png',f'--export-filename={png}','--export-width=288','--export-height=288'],check=True,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
                im=Image.open(png).convert('RGBA').resize((CELL,CELL),Image.Resampling.LANCZOS)
                atlas.paste(im,(CELL*i,CELL*row))
    atlas.save(ROOT/'public/art/battle/vfx-35.webp',lossless=True,method=6)
if __name__=='__main__':main()
