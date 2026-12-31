from PIL import Image, ImageOps, ImageDraw
from pathlib import Path
import sys
src=Path(sys.argv[1]); dest=Path('public/art/battle'); dest.mkdir(parents=True,exist_ok=True)
def load(name): return Image.open(src/name).convert('RGBA')
def trim(im):
    box=im.getchannel('A').point(lambda x:255 if x>22 else 0).getbbox()
    return im.crop(box) if box else im
def cells(im,cols,rows):
    return [trim(im.crop((round(x*im.width/cols),round(y*im.height/rows),round((x+1)*im.width/cols),round((y+1)*im.height/rows)))) for y in range(rows) for x in range(cols)]
def fit(im,w,h):
    im=trim(im); im.thumbnail((w-8,h-8),Image.Resampling.LANCZOS)
    out=Image.new('RGBA',(w,h)); out.alpha_composite(im,((w-im.width)//2,h-im.height-4));return out
def atlas(name,frames,w,h,cols):
    out=Image.new('RGBA',(w*cols,h*((len(frames)+cols-1)//cols)))
    for i,im in enumerate(frames):out.alpha_composite(fit(im,w,h),(i%cols*w,i//cols*h))
    out.save(dest/name,'WEBP',quality=85,method=6)
def floor(name,file,size):
    im=Image.open(src/file).convert('RGB');im=ImageOps.fit(im,size,Image.Resampling.LANCZOS);im.save(dest/name,'WEBP',quality=83,method=6)
truck=cells(load('胖卡-故障行駛與營業.png'),2,2)
closed=trim(Image.open(sys.argv[2]).convert('RGBA'))
# Rotate only the two hubs, preserving the original body and tire silhouette.
# Coordinates correspond to source image before alpha trimming; resized preview positions.
raw=Image.open(sys.argv[2]).convert('RGBA'); bb=raw.getchannel('A').point(lambda x:255 if x>22 else 0).getbbox()
frames=[]
for i in range(8):
    q=closed.copy()
    for cx,cy,rx,ry in [(284,329,18,24),(460,280,16,23)]:
        scale=1024/400; x=round(cx*scale-bb[0]); y=round(cy*scale-bb[1]); a=round(rx*scale); b=round(ry*scale)
        box=(x-a,y-b,x+a,y+b); patch=closed.crop(box).resize((96,96),Image.Resampling.LANCZOS).rotate(i*45,resample=Image.Resampling.BICUBIC).resize((2*a,2*b),Image.Resampling.LANCZOS)
        mask=Image.new('L',(2*a,2*b));ImageDraw.Draw(mask).ellipse((4,4,2*a-5,2*b-5),fill=255);q.paste(patch,(x-a,y-b),mask)
    frames.append(q)
atlas('rice-truck-quest.webp',[truck[0],truck[3],*frames],256,208,5)
npcraw=load('飯捲一家-動作關鍵姿勢.png'); ys=[0,round(npcraw.height*.350),round(npcraw.height*.705),npcraw.height];npc=[trim(npcraw.crop((round(x*npcraw.width/4),ys[y],round((x+1)*npcraw.width/4),ys[y+1]))) for y in range(3) for x in range(4)];repair=cells(load('老闆修車-三個關鍵姿勢.png'),3,1)
atlas('rice-npc-quest.webp',npc+repair,128,160,5)
atlas('rice-meal-quest.webp',cells(load('海苔飯捲-奶綠套餐V2.png'),3,1),128,128,3)
for i,n in [(0,'father'),(4,'mother'),(8,'child')]:fit(npc[i],128,160).save(dest/f'rice-portrait-{n}.webp','WEBP',quality=86)
floor('rice-road.webp','漫長的歸途-道路底圖.png',(960,640))
floor('rice-rest.webp','旅途飯香驛站-獨立底圖.png',(960,640))
floor('rice-adventure-card.webp','旅途飯香驛站-概念.png',(640,360))
