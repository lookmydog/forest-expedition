"""Eight painted vector frames for the shadow copy's blue spirit-fire and impact.
Generate the fixed atlas, used by both the battle renderer and guide."""
from pathlib import Path
from PIL import Image
import math, subprocess, tempfile
root = Path(__file__).resolve().parents[1] / 'public/art/battle'
def svg(frame, impact):
    t = frame / 3
    parts = []
    if not impact:
        # A pointed, three-tailed will-o'-the-wisp facing right.
        parts.append('<path d="M15 79 Q49 62 28 42 Q56 42 67 60 Q78 31 96 22 Q89 51 124 59 Q143 72 121 87 Q94 108 75 85 Q52 105 12 102 Q43 83 15 79Z" fill="url(#flame)" stroke="#7868c5" stroke-width="2.5"/>')
        parts.append('<path d="M67 79 Q87 72 88 48 Q103 58 121 69 Q128 79 105 86 Q89 91 67 79Z" fill="#c5f5ff" stroke="#f6f6ff" stroke-width="2"/>')
        parts.append('<path d="M13 64 Q36 53 61 66 M7 92 Q25 95 47 86 M40 31 Q58 43 64 56" fill="none" stroke="#c7beff" stroke-width="3" stroke-linecap="round"/>')
        transform=f'translate(72 72) scale({.67+.30*t:.3f} {1.10-.24*t:.3f}) translate(-72 -72)'
    else:
        # Multiple curved blue fire petals; no circle or misleading area marker.
        for k in range(5):
            a=k*72+12+frame*10
            parts.append(f'<path transform="rotate({a} 72 72)" d="M72 76 Q50 52 71 12 Q69 47 93 51 Q93 67 72 76Z" fill="url(#flame)" stroke="#b7ccff" stroke-width="2.2"/>')
        parts.append('<path d="M72 35 L80 64 L109 72 L80 80 L72 110 L64 80 L36 72 L64 64Z" fill="#effbff" opacity=".86"/>')
        transform=f'translate(72 72) scale({.53+.44*t:.3f}) translate(-72 -72)'
    for k in range(6):
        a=k*math.tau/6+0.35
        rr=43+17*t
        x=72+rr*math.cos(a);y=72+rr*math.sin(a)
        parts.append(f'<path d="M{x:.1f} {y-5:.1f} l3 5 -3 5 -3 -5Z" fill="#d8f4ff" opacity="{.83-.38*t:.2f}"/>')
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="144" height="144" viewBox="0 0 144 144"><defs><linearGradient id="flame" x1="0" y1="1" x2="1" y2="0"><stop stop-color="#6c58b3" stop-opacity=".25"/><stop offset=".55" stop-color="#8eadff" stop-opacity=".94"/><stop offset="1" stop-color="#c5f5ff"/></linearGradient></defs><g transform="{transform}" opacity="{1-.18*t:.2f}">{"".join(parts)}</g></svg>'
with tempfile.TemporaryDirectory() as tmp:
    atlas=Image.new('RGBA',(576,288))
    for row in range(2):
        for frame in range(4):
            source=Path(tmp)/f'{row}-{frame}.svg'
            target=source.with_suffix('.png')
            source.write_text(svg(frame,bool(row)))
            subprocess.run(['inkscape',str(source),'--export-filename='+str(target)],check=True,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
            atlas.paste(Image.open(target).convert('RGBA'),(144*frame,144*row))
    atlas.save(root/'vfx-21.webp',quality=86,alpha_quality=93,method=5)
