from PIL import Image,ImageDraw,ImageFont
from pathlib import Path
import json,sys
m=json.loads(Path('src/chapter-five-art.json').read_text())
font='/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc'
f=ImageFont.truetype(font,26,index=3);s=ImageFont.truetype(font,20,index=3);sm=ImageFont.truetype(font,17,index=3)
im=Image.new('RGB',(1100,1450),'#f6eee0');d=ImageDraw.Draw(im)
d.rectangle((0,0,1100,97),fill='#302d29');d.text((550,20),'第五章　赤砂失落王國',font=f,fill='#f6db99',anchor='mt')
d.text((550,59),'水墨色彩・小怪與首領姿態審閱',font=s,fill='#e1d7bf',anchor='mt')
def actor(entry,frame,cx,y,size):
 c=entry['cell'];a=Image.open(entry['file']).convert('RGBA');v=a.crop((frame%8*c,frame//8*c,(frame%8+1)*c,(frame//8+1)*c));v=v.resize((size,size),Image.Resampling.LANCZOS)
 im.paste(v,(round(cx-size/2),y),v)
for i,st in enumerate(range(21,26)):
 key=str(st);y=110+i*266
 d.rounded_rectangle((15,y,1085,y+248),radius=12,fill='#fffaf0',outline='#c7ac79',width=2)
 name=['赤砂荒野','流沙古城','日炎神殿','黃金陵墓','永晝王座'][i]
 d.text((32,y+12),f'{st}　{name}',font=f,fill='#65472d')
 mob=m['mobs'].get(key)
 if mob:
  for j,n in enumerate(mob['names']):
   x=132+j*157;actor(mob,j*42,x,y+66,120);d.text((x,y+194),n,font=sm,fill='#59432e',anchor='mt')
 forms=[key] if st!=25 else ['25a','25b']
 for j,k in enumerate(forms):
  b=m['bosses'].get(k)
  if b:
   x=824 if st!=25 else 719+j*245;actor(b,0,x,y+40,170);d.text((x,y+214),b['name'],font=sm,fill='#65472d',anchor='mt')
 d.line((560,y+42,560,y+228),fill='#dbc9a6',width=1)
im.save(sys.argv[1])
