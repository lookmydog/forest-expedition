"""Original silver/blue twin blades, violet crescent and local moon-mark fragments.
Four fixed native-alpha cells per row, 144 px; no reused generic weapon artwork.
Rasterize with Inkscape; no runtime texture generation.
"""
from pathlib import Path
import random,subprocess,tempfile
from PIL import Image
ROOT=Path(__file__).resolve().parents[1]
CELL=144
DEFS="""<defs>
<linearGradient id="silver" x1="0" y1="1" x2=".85" y2=".1"><stop stop-color="#49677b"/><stop offset=".38" stop-color="#7bbbd8"/><stop offset=".75" stop-color="#d6f5ff"/><stop offset="1" stop-color="#fffbea"/></linearGradient>
<linearGradient id="violet" x1="0" y1="1" x2=".8" y2=".14"><stop stop-color="#584779"/><stop offset=".43" stop-color="#a18bcd"/><stop offset=".76" stop-color="#f1daff"/><stop offset="1" stop-color="#fff0c9"/></linearGradient>
<radialGradient id="halo"><stop stop-color="#ccbcff" stop-opacity=".62"/><stop offset=".62" stop-color="#9a7fc7" stop-opacity=".20"/><stop offset="1" stop-color="#67527d" stop-opacity="0"/></radialGradient>
</defs>"""
def svg(body):return f'<svg xmlns="http://www.w3.org/2000/svg" width="144" height="144" viewBox="0 0 144 144">{DEFS}{body}</svg>'
def blade(mirror=False,purple=False,opacity=1,heavy=False):
    # All vertices stay inside the authoritative forward strip, with negative
    # space between brush strands so actors and warning cues remain readable.
    d='M6 120 C27 89 55 37 96 17 Q120 6 138 12 C105 21 84 49 65 80 Q43 116 6 120Z' if not heavy else 'M6 130 C38 120 51 61 81 28 Q110 4 138 15 C112 23 104 67 86 95 Q62 131 6 130Z'
    core='M12 117 C44 101 60 52 94 27 Q115 12 134 13 C98 25 83 55 66 83 Q45 114 12 117Z' if not heavy else 'M12 128 Q48 116 68 66 Q96 21 133 17 Q107 43 89 87 Q65 127 12 128Z'
    edge='M13 116 Q44 96 65 60 Q100 19 132 13' if not heavy else 'M13 126 Q46 108 67 65 Q101 24 133 17'
    c='#584472' if purple else '#3c627d';glow='#ffe9c2' if purple else '#e9fcff'
    t=' transform="translate(0 144) scale(1 -1)"' if mirror else ''
    b=f'<g{t} opacity="{opacity}"><path d="{d}" fill="{c}" stroke="{c}" stroke-width="3.2" stroke-linejoin="round" opacity=".86"/><path d="{d}" fill="url(#{ "violet" if purple else "silver"})" opacity=".92"/><path d="{core}" fill="{glow}" opacity=".83"/><path d="{edge}" fill="none" stroke="{glow}" stroke-width="2.4" stroke-linecap="round"/>'
    # Dry-brush wisps are sparse and trailing, not another hit area.
    b+=f'<path d="M17 128 Q55 121 76 92 M29 108 Q44 86 48 65 M78 53 Q97 28 122 25" stroke="{c}" stroke-width="2.2" opacity=".65" fill="none" stroke-linecap="round"/>'
    return b+'</g>'
def twin(i):
    if i==0:body=blade()
    elif i==1:body=blade(opacity=.62)+blade(True)
    elif i==2:body=blade(opacity=.37)+blade(True,opacity=.68)
    else:body=blade(opacity=.15)+blade(True,opacity=.28)
    return svg(body)
def reap(i):
    body=blade(purple=True,heavy=True,opacity=[1,.92,.58,.24][i])
    return svg(body)
def mark(i):
    opacity=[.98,.92,.6,.25][i]
    return svg(f'<g opacity="{opacity}"><path d="M85 16 A56 56 0 1 0 115 110 A46 46 0 0 1 85 16Z" fill="#8da4d1" stroke="#453d6e" stroke-width="4"/><path d="M82 19 A52 52 0 1 0 109 109 A43 43 0 0 1 82 19Z" fill="#e5e9ff"/><path d="M112 35 L116 47 L128 51 L116 55 L112 67 L108 55 L96 51 L108 47Z" fill="#fff3c7"/></g>')
def shatter(i):
    # Shards from a crescent, never a full opaque damage circle.
    r=[24,33,44,52][i];a=[.97,.86,.63,.29][i]
    body=f'<circle cx="72" cy="72" r="{35+i*7}" fill="url(#halo)" opacity="{a}"/>'
    for j in range(7):
        theta=(-133+j*42)+[0,4,8,13][i]
        body+=f'<g transform="translate(72 72) rotate({theta})" opacity="{a}"><path d="M{r-8} -5 Q{r+2} -10 {r+12} -2 L{r+1} 7 Z" fill="#8473b0" stroke="#433b65" stroke-width="1.7"/><path d="M{r-4} -3 L{r+9} -2 L{r+1} 4Z" fill="#f4e9ff"/><circle cx="{r+7}" cy="9" r="1.8" fill="#f8d9a2"/></g>'
    if i<2:
        body+=f'<path d="M73 39 Q78 61 104 72 Q78 78 72 105 Q65 80 40 72 Q66 64 73 39Z" fill="#fff0cf" opacity="{.9-i*.28}"/>'
    return svg(body)
def main():
    atlas=Image.new('RGBA',(CELL*4,CELL*4))
    with tempfile.TemporaryDirectory() as d:
        for row,fn in enumerate([twin,reap,mark,shatter]):
            for i in range(4):
                p=Path(d)/f'{row}-{i}.svg';p.write_text(fn(i));out=p.with_suffix('.png')
                subprocess.run(['inkscape',str(p),'--export-type=png',f'--export-filename={out}','--export-width=288','--export-height=288'],check=True,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
                im=Image.open(out).convert('RGBA').resize((CELL,CELL),Image.Resampling.LANCZOS)
                if row<2:
                    rng=random.Random(802+row);pix=im.load()
                    for y in range(CELL):
                        for x in range(CELL):
                            r,g,b,a=pix[x,y]
                            if a>4:
                                grain=rng.random();shade=.91+.09*grain
                                pix[x,y]=(int(r*shade),int(g*shade),int(b*shade),int(a*(.70 if grain<.065 else .91+.09*grain)))
                atlas.paste(im,(i*CELL,row*CELL))
    atlas.save(ROOT/'public/art/battle/vfx-36.webp',quality=93,method=6,alpha_quality=100)
if __name__=='__main__':main()
