import {BRUSH,GROUND} from './world-ink-brush.mjs';
type WorldPaint=(frame:number,x:number,y:number,w:number,h:number,alpha:number,angle?:number,ground?:boolean)=>boolean;
import type Phaser from 'phaser';
import {MUSHROOM_JUMP,MUSHROOM_POISON,MUSHROOM_SPLIT} from './mushroom-boss.mjs';
type G=Phaser.GameObjects.Graphics;
export function mushroomWarning(g:G,over:G,q:any,progress:number){
 const {x,y,radius:r}=q,p=Math.max(0,Math.min(1,progress));
 if(q.pattern===MUSHROOM_JUMP){
  // Red boundary is the exact inclusive visual counterpart of the engine
  // hit area; the inner disk reaches it at the landing tick.
  g.fillStyle(0x941e28,.10).fillCircle(x,y,r);
  g.fillStyle(0xe8494f,.38).fillCircle(x,y,r*p);
  over.lineStyle(3.7,0xff776e,.97).strokeCircle(x,y,r);
  if(p>0)over.lineStyle(1.7,0xffa498,.89).strokeCircle(x,y,r*p);
 }else{
  g.fillStyle(0x8cae44,.20+.16*p).fillCircle(x,y,r);
  over.lineStyle(3.2,0xff7560,.97).strokeCircle(x,y,r);
  over.lineStyle(2,0xe5f4a0,.9).beginPath().arc(x,y,r,-Math.PI/2,-Math.PI/2+Math.PI*2*p).strokePath();
  for(let i=0;i<6;i++){const a=i*Math.PI/3;g.fillStyle(0xd1db83,.43).fillCircle(x+Math.cos(a)*r*.48,y+Math.sin(a)*r*.48,4+3*p);}
 }
}
export function mushroomImpact(g:G,f:any,cheap:boolean,paint?:WorldPaint){
 const p=Math.max(0,Math.min(1,1-f.ttl/(f.visualDuration||1.12))),a=1-p,r=f.radius,x=f.x,y=f.y,n=cheap?9:16;
 const art=f.pattern===MUSHROOM_POISON?GROUND.poison:f.pattern===MUSHROOM_SPLIT?GROUND.moon:BRUSH.slam;
 const size=r*(f.pattern===MUSHROOM_POISON?1.95:1.72);
 if(paint?.(art,x,y-r*.06,size,size,Math.min(1,a*1.6),0,true)){
  if(f.pattern===MUSHROOM_POISON)paint(BRUSH.fog,x,y-r*.18,r*1.35,r*.72,Math.min(.64,a),.08,true);
  g.lineStyle(2.2,f.pattern===MUSHROOM_POISON?0xcef19a:f.pattern===MUSHROOM_SPLIT?0xd6b8ef:0xffd7a1,a*.72).strokeCircle(x,y,r);
  return true;
 }
 if(f.pattern===MUSHROOM_POISON){
  for(let i=0;i<n;i++){const theta=i*2.399963,d=(.15+.67*((i*7)%n)/n)*r,rad=11+12*p+(i%4)*4;g.fillStyle(i%2?0x7ea634:0xb5d75d,a*.33).fillEllipse(x+Math.cos(theta)*d,y+Math.sin(theta)*d-14*p,rad*2,rad*1.24);}
  g.lineStyle(3,0xd4ef85,a*.72).strokeCircle(x,y,r*(.72+.25*p));return;
 }
 const split=f.pattern===MUSHROOM_SPLIT;
 g.fillStyle(split?0xc4a9ec:0xff7555,a*.17).fillCircle(x,y,r);
 g.lineStyle(split?4:7,split?0xc5a8ef:0xffa36e,a*.9).strokeCircle(x,y,r*Math.min(1,.18+p*2.2));
 g.lineStyle(2,0xffecd4,a*.82).strokeCircle(x,y,r*Math.min(1,.1+p*2.6));
 for(let i=0;i<n;i++){
  const t=i*Math.PI*2/n,dist=r*(.20+.80*p),xx=x+Math.cos(t)*dist,yy=y+Math.sin(t)*dist-18*Math.sin(p*Math.PI),sz=2+(i%4)*1.5;
  if(split){g.fillStyle(i%2?0xe8c6ff:0xa679d1,a*.85).fillCircle(xx,yy,sz*1.6);}
  else {g.fillStyle(i%2?0xca9f72:0x956e51,a*.88).fillTriangle(xx-sz,yy+sz,xx+sz,yy+sz,xx,yy-sz*2);g.lineStyle(2,0xffb485,a*.80).lineBetween(x+Math.cos(t)*dist*.6,y+Math.sin(t)*dist*.6,xx,yy);}
 }
}
