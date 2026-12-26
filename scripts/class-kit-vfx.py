"""Author fixed vector combat animations, 4 frames per new skill (96 frames).
Native icons and atlases are generated together; no runtime texture generation."""
from pathlib import Path
from PIL import Image
import math,random,tempfile,subprocess,concurrent.futures
ROOT=Path(__file__).resolve().parents[1]/'public/art/battle'
jobs=[
 [('magmaMark','flame'),('iceWall','crystal'),('blindMist','mist'),('starShift','star')],
 [('snipe','arrow'),('eagleFocus','eagle'),('windPierce','wind'),('thornVolley','thorns')],
 [('foxTail','tails'),('foxBind','maple'),('foxSoul','orb'),('foxDouble','double')],
 [('moonTwin','twin'),('moonReturn','return'),('moonReap','reap'),('moonVeil','veil')],
 [('thornSeed','seed'),('springWard','shield'),('pureDew','dew'),('spiritBloom','flower')],
 [('dreamDeploy','flag'),('dreamSwap','swap'),('dreamProtect','link'),('dreamBurst','rune')]
]
pal=[('#e79047','#fff2ac','#783739'),('#a8db78','#f7f7c9','#34756a'),('#d98dca','#fff0c2','#77408f'),('#9fb9f8','#e8f8ff','#4b548d'),('#d5a1dc','#fff2d4','#598b66'),('#86d7d4','#fef4c9','#4e5b9d')]
# Art is not just range circles: pointed blades, crystal facets, botanical
# silhouettes, curved tails, spirits, feathers and rune glyphs.
shapes={
'flame':['M42 116 Q14 85 48 62 Q31 38 72 13 Q57 50 92 59 Q129 76 102 116 Q81 133 72 104 Q61 135 42 116Z','M63 104 Q44 81 74 48 Q66 79 88 88 Q99 115 76 121Z'],
'crystal':['M13 110 L24 55 L40 25 L57 51 L54 115Z','M51 111 L56 29 L78 10 L100 39 L97 117Z','M96 116 L102 54 L118 31 L133 63 L130 116Z','M18 112 L43 68 L54 112 M56 29 L78 58 L100 39 M78 58 L75 113'],
'mist':['M13 95 Q31 62 50 79 Q42 33 77 49 Q110 7 118 65 Q144 61 132 92 Q104 124 65 105 Q27 125 13 95Z','M14 68 Q40 50 59 66 T133 53 M18 105 Q54 83 73 101 T130 88'],
'star':['M72 6 L82 52 L110 34 L94 63 L138 72 L94 82 L111 109 L82 91 L72 138 L62 91 L34 111 L51 82 L7 72 L51 63 L33 34 L62 52Z','M38 74 Q72 31 106 74 Q72 117 38 74Z'],
'arrow':['M9 61 L103 61 L93 43 L139 72 L93 101 L103 83 L9 83 L24 72Z','M12 49 L48 69 L12 95 M25 48 L63 72 L25 98'],
'eagle':['M72 80 Q41 25 8 18 Q24 76 59 95 L72 125 L85 95 Q120 76 136 18 Q103 25 72 80Z','M30 40 L59 75 M114 40 L85 75 M49 96 L72 115 L95 96'],
'wind':['M11 88 Q41 22 107 46 L101 29 L137 55 L101 80 L108 64 Q51 50 11 88Z','M13 107 Q45 58 115 84 L108 72 L139 93 L107 109 L114 97 Q54 74 13 107Z','M12 59 Q42 16 88 26'],
'thorns':['M18 113 Q48 62 72 112 Q91 60 127 108 M25 104 L18 72 L45 93 M49 91 L67 48 L75 90 M89 92 L107 53 L111 94','M20 12 L30 50 L42 35 L34 63 L9 40 L21 42Z M66 15 L79 54 L87 39 L81 68 L53 44 L66 46Z M112 12 L119 47 L133 37 L123 63 L99 41 L112 43Z'],
'tails':['M72 121 Q11 112 11 65 Q16 37 48 22 Q23 56 53 84 Q44 51 74 9 Q69 55 88 81 Q113 60 100 26 Q145 63 127 93 Q114 120 72 121Z','M55 98 Q72 75 89 98 L72 130Z'],
'maple':['M72 10 L82 41 L108 20 L103 52 L136 42 L109 73 L119 91 L84 88 L72 130 L60 88 L25 91 L35 73 L8 42 L41 52 L36 20 L62 41Z','M72 20 L72 120 M42 53 L72 82 L103 53'],
'orb':['M72 21 Q124 21 126 72 Q126 122 72 126 Q21 126 18 72 Q20 21 72 21Z','M107 44 Q54 19 35 70 Q20 112 73 108 Q113 105 104 67 Q95 42 66 57 Q46 73 65 88 Q82 95 90 75','M72 3 L79 23 L72 43 L65 23Z'],
'double':['M38 22 L51 43 L66 27 L70 60 Q68 75 54 82 L67 112 Q43 124 19 111 L34 82 Q16 71 18 52 L20 24 L34 43Z','M96 25 L109 43 L122 23 L128 55 Q130 73 113 82 L127 112 Q103 124 80 111 L93 82 Q77 70 78 54 L81 26Z'],
'twin':['M14 114 Q30 21 124 17 Q78 33 55 82 Q38 111 14 114Z','M16 83 Q87 111 133 27 Q119 123 47 128 Q23 126 16 83Z','M28 106 L119 29 M42 124 L123 55'],
'return':['M21 58 Q67 9 124 47 L103 51 L126 74 L87 70 L98 54 Q55 30 21 58Z','M119 91 Q70 137 18 103 L40 97 L17 75 L57 79 L44 96 Q87 117 119 91Z'],
'reap':['M19 16 Q123 14 131 81 Q125 130 56 123 Q18 116 12 86 Q42 118 88 89 Q130 42 19 16Z','M72 16 L77 58 L120 72 L77 79 L72 125 L65 79 L23 72 L65 58Z'],
'veil':['M13 30 Q63 11 89 32 Q112 54 131 37 Q124 94 97 118 Q67 85 17 123 Q46 65 13 30Z','M25 37 Q68 21 94 57 Q112 79 121 55 M24 104 Q64 66 98 108'],
'seed':['M72 128 Q33 101 38 61 Q43 25 72 19 Q101 25 106 61 Q111 101 72 128Z','M72 118 Q72 79 75 48 M73 73 Q24 69 12 33 Q61 29 73 73Z M76 86 Q122 75 132 43 Q90 38 76 86Z'],
'shield':['M72 14 L125 37 L115 90 Q102 119 72 132 Q42 119 29 90 L19 37Z','M72 31 Q101 56 72 97 Q43 56 72 31Z M72 57 Q103 48 110 67 Q97 91 72 88 Q45 91 32 67 Q43 48 72 57Z'],
'dew':['M72 8 Q56 45 34 70 Q12 99 42 122 Q72 142 102 122 Q132 99 110 70 Q88 45 72 8Z','M48 96 L66 109 L98 65 M58 67 L72 53 L85 67'],
'flower':['M72 75 Q30 80 18 41 Q59 23 72 75 Q46 23 72 7 Q98 23 72 75 Q85 23 126 41 Q114 80 72 75 Q112 93 100 130 Q72 117 72 75 Q44 117 44 130 Q32 93 72 75Z','M72 70 L72 135 M72 114 Q33 102 25 117 Q43 136 72 128 M72 114 Q110 102 119 117 Q101 136 72 128'],
'flag':['M37 134 L37 13 L44 13 L44 23 Q70 9 122 26 L109 48 L123 71 Q78 51 44 75 L44 134Z','M57 35 L72 51 L96 32 L87 58 L103 65 L66 65Z'],
'swap':['M9 47 L88 47 L78 28 L137 58 L78 88 L88 69 L9 69Z','M135 101 L56 101 L66 120 L7 90 L66 60 L56 79 L135 79Z'],
'link':['M48 15 L78 26 L75 52 L60 68 L32 55 L31 27Z','M96 129 L66 118 L69 92 L84 76 L112 89 L113 117Z','M60 64 Q32 102 81 100 M84 79 Q112 43 63 43'],
'rune':['M72 9 L119 34 L135 82 L106 123 L38 123 L9 82 L25 34Z','M72 27 L97 47 L91 80 L72 103 L53 80 L47 47Z','M25 34 L47 47 M119 34 L97 47 M38 123 L53 80 M106 123 L91 80 M72 9 L72 27 M72 103 L72 135']
}
def svg(j,k,i):
 kind,motif=jobs[j][k];a,b,c={('mage',1):('#78cbe9','#ebfbff','#47749e')}.get(('mage' if j==0 else '',k),pal[j]);a,b,c={(0,1):('#7ec9f0','#e8ffff','#3d6c9d'),(0,2):('#8773b4','#c8b8eb','#49385b'),(0,3):('#90cbdf','#fffbc7','#4c749f'),(2,1):('#db8b4e','#ffe8ac','#8b403e'),(2,2):('#cb98ec','#f9e5ff','#763c9a'),(2,3):('#a4aee3','#e9dcff','#67529b'),(4,0):('#81c374','#e9ffbc','#387e56'),(4,2):('#89ddcb','#f7ffff','#4b9592'),(5,0):('#b9c8ed','#ffecc1','#6c668e')}.get((j,k),(a,b,c));t=i/3;rr=random.Random(745+j*40+k*4+i)
 paths=shapes[motif]
 parts=[]
 for z,d in enumerate(paths):
  fill='url(#a)' if z==0 else ('url(#b)' if 'Z' in d else 'none')
  parts.append(f'<path d="{d}" fill="{fill}" stroke="{b if z else c}" stroke-width="{1.8 if z else 2.6}" stroke-linejoin="round" stroke-linecap="round" opacity="{.93-z*.06}"/>')
 for z in range(13):
  angle=rr.uniform(0,math.tau);r=rr.uniform(43,65);x=72+math.cos(angle)*r;y=72+math.sin(angle)*r
  parts.append(f'<path d="M{x:.1f} {y-3:.1f} l2 3 -2 3 -2 -3Z" fill="{b}" opacity="{.35+.5*rr.random():.2f}"/>')
 return f'<svg xmlns="http://www.w3.org/2000/svg" width="144" height="144" viewBox="0 0 144 144"><defs><linearGradient id="a" x1="0" y1="1" x2="1" y2="0"><stop stop-color="{c}" stop-opacity=".3"/><stop offset=".5" stop-color="{a}" stop-opacity=".94"/><stop offset="1" stop-color="{b}" stop-opacity=".8"/></linearGradient><radialGradient id="b"><stop stop-color="{b}" stop-opacity=".9"/><stop offset="1" stop-color="{a}" stop-opacity=".2"/></radialGradient></defs><g transform="translate(72 72) scale({.77+.25*t}) rotate({(-8+12*t) if motif not in ("arrow","wind","flag","swap") else 0}) translate(-72 -72)" opacity="{1-.12*t}">{"".join(parts)}</g></svg>'
def render(args):
 j,k,i,tmp=args;file=Path(tmp)/f'{j}-{k}-{i}.svg';png=file.with_suffix('.png');data=svg(j,k,i);file.write_text(data)
 if i==2:(ROOT/f'class-kit-{jobs[j][k][0]}.svg').write_text(data)
 subprocess.run(['inkscape',str(file),'--export-filename='+str(png)],check=True,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
 return j,k,i,png
with tempfile.TemporaryDirectory() as tmp:
 atlases=[Image.new('RGBA',(576,576)) for _ in jobs]
 with concurrent.futures.ThreadPoolExecutor(max_workers=6) as pool:
  for j,k,i,p in pool.map(render,((j,k,i,tmp) for j in range(6) for k in range(4) for i in range(4))):
   atlases[j].paste(Image.open(p).convert('RGBA'),(i*144,k*144))
 for j,a in enumerate(atlases):
  p=ROOT/f'vfx-{15+j}.webp';a.save(p,quality=81,alpha_quality=90,method=5);print(p.name,p.stat().st_size)
