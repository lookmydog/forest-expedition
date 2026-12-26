"""Original pressure-drawn numeric glyphs, deterministic rasterization (Pillow)."""
from PIL import Image,ImageDraw,ImageFilter
import math,random,xml.etree.ElementTree as ET
from pathlib import Path
# Each hand-shaped stroke is an ordered polyline with local brush pressure.
# Coordinates are italic, slightly unequal, with a broad calligraphic body.
P={
'0':[[(43,18,14),(28,19,13),(15,38,15),(9,64,14),(13,83,14),(28,85,14),(43,69,14),(52,43,14),(51,24,10),(43,18,7)]],
'1':[[(17,38,8),(33,23,12),(44,15,11),(37,37,15),(27,64,16),(20,88,11)]],
'2':[[(15,35,9),(25,20,13),(42,16,13),(51,25,14),(45,41,16),(29,54,15),(14,68,13),(7,83,14),(31,80,15),(47,78,9)]],
'3':[[(18,29,9),(36,17,14),(51,20,13),(48,35,15),(31,46,13),(42,50,14),(44,65,15),(30,81,15),(12,85,12),(7,78,8)]],
'4':[[(38,17,11),(15,44,15),(7,58,12),(33,57,12),(52,54,8)],[(48,18,12),(43,39,15),(32,69,16),(26,88,10)]],
'5':[[(51,18,10),(33,20,14),(20,22,13),(15,46,13),(31,43,15),(43,51,15),(40,67,16),(26,82,14),(9,85,11),(6,75,7)]],
'6':[[(50,18,9),(31,20,14),(17,39,15),(9,63,14),(13,81,15),(29,84,15),(43,72,15),(44,54,14),(31,47,14),(14,57,10)]],
'7':[[(13,24,9),(32,20,14),(53,17,14),(39,40,14),(27,63,16),(17,88,10)]],
'8':[[(40,16,12),(24,21,14),(18,35,13),(32,47,15),(47,56,14),(42,73,15),(26,85,13),(11,82,13),(8,68,13),(21,52,14),(43,39,14),(53,25,11),(40,16,8)]],
'9':[[(47,19,12),(29,17,13),(16,33,15),(13,49,13),(25,56,14),(43,47,14),(49,24,11),(48,40,15),(37,67,16),(22,84,13),(9,85,8)]],
'+':[[(6,48,9),(49,45,11)],[(33,25,10),(22,69,10)]],
'−':[[(8,50,9),(49,47,11)]],
'M':[[(5,84,9),(23,19,12),(29,59,10),(54,19,12),(43,84,10)]],
'I':[[(35,17,12),(18,84,12)]],
'S':[[(51,24,9),(37,17,13),(20,27,14),(19,40,14),(37,52,14),(40,67,15),(24,84,13),(8,78,9)]],
'★':[]
}
W,H=72,104; chars='0123456789+−MIS★ '; cols=8; rows=math.ceil(len(chars)/cols); rng=random.Random(226)
atlas=Image.new('RGBA',(W*cols,H*rows))
for i,ch in enumerate(chars):
 mask=Image.new('L',(W,H));d=ImageDraw.Draw(mask)
 if ch=='★':
  pts=[(35+math.cos(-math.pi/2+j*math.pi/5)*(25 if j%2==0 else 11),49+math.sin(-math.pi/2+j*math.pi/5)*(25 if j%2==0 else 11)) for j in range(10)]
  d.polygon(pts,fill=255)
 for pts in P.get(ch,[]):
  # Round pressure strokes, with fine deterministic brush-edge breakup.
  for a,b in zip(pts,pts[1:]):
   n=max(1,math.ceil(math.hypot(b[0]-a[0],b[1]-a[1])*2))
   for j in range(n+1):
    u=j/n;x=8+a[0]+(b[0]-a[0])*u;y=a[1]+(b[1]-a[1])*u;r=(a[2]+(b[2]-a[2])*u)/2
    r*=.93+rng.random()*.14;d.ellipse((x-r,y-r,x+r,y+r),fill=255)
 if ch==' ':
  continue
 outline=mask.filter(ImageFilter.MaxFilter(9))
 tile=Image.new('RGBA',(W,H),(25,19,16,0));tile.putalpha(outline)
 fill=Image.new('RGBA',(W,H),(255,255,255,0)); pix=fill.load(); mp=mask.load()
 for y in range(H):
  for x in range(W):
   if mp[x,y]:
    grain=rng.randrange(222,256) if rng.random()<.22 else 255
    if rng.random()<.045:grain=rng.randrange(132,215)
    pix[x,y]=(grain,grain,grain,255)
 tile.alpha_composite(fill);atlas.alpha_composite(tile,((i%cols)*W,(i//cols)*H))
out=Path('public/art/battle');atlas.save(out/'ink-digits.png',optimize=True)
root=ET.Element('font');ET.SubElement(root,'info',face='InkBrushDigits',size='104');ET.SubElement(root,'common',lineHeight='104',base='90',scaleW=str(atlas.width),scaleH=str(atlas.height),pages='1',packed='0')
pages=ET.SubElement(root,'pages');ET.SubElement(pages,'page',id='0',file='ink-digits.png')
cs=ET.SubElement(root,'chars',count=str(len(chars)))
for i,ch in enumerate(chars):
 advance=24 if ch==' ' else 46 if ch=='1' else 49 if ch=='★' else 61
 ET.SubElement(cs,'char',id=str(ord(ch)),x=str((i%cols)*W),y=str((i//cols)*H),width=str(W if ch!=' ' else 0),height=str(H if ch!=' ' else 0),xoffset='0',yoffset='0',xadvance=str(advance),page='0',chnl='15')
ET.ElementTree(root).write(out/'ink-digits.xml',encoding='utf-8',xml_declaration=True)
