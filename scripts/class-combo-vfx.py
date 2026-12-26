"""Derive 4-frame combination artwork from the game's existing painted atlases.
Deterministic offline composition; no per-frame generation or additional gameplay.
Each row is one skill, four columns are its impact/expansion/fade frames.
"""
from pathlib import Path
from PIL import Image, ImageEnhance, ImageDraw
import math

ROOT=Path(__file__).resolve().parents[1]/"public/art/battle"
CELL=144
# (back layer atlas,row; foreground atlas,row; accent; foreground rotation)
GROUPS=[
  [(16,1,16,0,(255,229,145),-65),(16,2,11,0,(121,231,212),-40),(16,3,11,1,(149,238,138),0)],
  [(17,2,17,0,(255,161,94),0),(13,0,17,2,(255,220,120),0),(17,3,17,0,(189,144,255),20),(13,0,21,0,(241,175,255),-20)],
  [(18,0,18,1,(191,167,255),-20),(18,0,18,2,(220,244,255),-25),(13,1,18,3,(204,241,255),0),(18,0,18,2,(180,190,255),65)],
  [(19,0,19,3,(163,237,130),0),(19,0,9,3,(255,184,211),0),(19,2,9,1,(255,235,155),0),(19,1,19,3,(255,204,226),0)],
  [(20,3,12,3,(181,175,255),0),(20,3,12,0,(255,186,125),0),(20,3,12,1,(178,217,255),0),(20,2,12,2,(151,227,164),0)]
]
def tile(atlas,row,frame):
    im=Image.open(ROOT/f'vfx-{atlas}.webp').convert('RGBA')
    return im.crop((frame*CELL,row*CELL,(frame+1)*CELL,(row+1)*CELL))
def layer(src,scale,alpha,angle=0):
    sz=round(CELL*scale)
    src=src.resize((sz,sz),Image.Resampling.LANCZOS)
    if angle: src=src.rotate(angle,Image.Resampling.BICUBIC,expand=True)
    src.putalpha(src.getchannel('A').point(lambda x:round(x*alpha)))
    return src
def centered(dest,im,dx=0,dy=0): dest.alpha_composite(im,((CELL-im.width)//2+dx,(CELL-im.height)//2+dy))
for gi,rows in enumerate(GROUPS):
    sheet=Image.new('RGBA',(CELL*4,CELL*len(rows)))
    for ri,(a,b,c,d,col,rot) in enumerate(rows):
        for f in range(4):
            im=Image.new('RGBA',(CELL,CELL))
            centered(im,layer(tile(a,b,f),[.76,.97,1.06,1.08][f],[.75,.88,.68,.30][f]))
            centered(im,layer(tile(c,d,f),[.86,1,1.02,.98][f],[.96,1,.88,.46][f],rot))
            # Small four-point motes frame the painted skill, not ground circles.
            accent=Image.new('RGBA',(CELL,CELL));draw=ImageDraw.Draw(accent)
            for j in range(5):
                theta=gi*.7+ri*.5+j*2*math.pi/5+f*.2
                r=24+f*10+(j%2)*8; x=72+math.cos(theta)*r;y=72+math.sin(theta)*r
                s=[3,4,3,2][f]; opacity=[210,245,155,60][f]
                draw.polygon([(x,y-s*2),(x+s/2,y-s/2),(x+s*2,y),(x+s/2,y+s/2),(x,y+s*2),(x-s/2,y+s/2),(x-s*2,y),(x-s/2,y-s/2)],fill=(*col,opacity))
            im.alpha_composite(accent)
            sheet.alpha_composite(im,(f*CELL,ri*CELL))
    sheet.save(ROOT/f'vfx-{24+gi}.webp',quality=86,method=6)
