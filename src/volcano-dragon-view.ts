import {fireRingBrush} from './world-ink-brush.mjs';
type WorldPaint=(frame:number,x:number,y:number,w:number,h:number,alpha:number,angle?:number,ground?:boolean)=>boolean;
import type Phaser from 'phaser';
import {attackOutline} from './attack-geometry.mjs';
import {DRAGON_PATTERNS,dragonHazardZone} from './volcano-dragon.mjs';
import {worldBossSize} from './world-ink.mjs';
import {forestBossFrame} from './forest-showcase.mjs';
import {effectProgress} from './vfx.mjs';
type G=Phaser.GameObjects.Graphics;
type Paint=(frame:number,x:number,y:number,width:number,height:number,alpha:number,angle?:number,ground?:boolean)=>boolean;
const clamp=(v:number)=>Math.max(0,Math.min(1,v));
const TAU=Math.PI*2;
export const DRAGON_INK_ATLAS='dragon-ink-effects',DRAGON_INK_CELL=256;
export function dragonMouth(e:any,angle:number,frame=forestBossFrame(e)){
 const [x,y]=[[241,164],[244,155],[283,193],[241,181]][frame]||[283,193],s=worldBossSize('volcano',e);
 return {x:e.x+(Math.cos(angle)<-.15?-1:1)*(x/320-.5)*s,y:e.y+8+(y/320-.94)*s-(e.hopHeight||0)};
}
function path(g:G,z:any){const pts=attackOutline(z);g.beginPath();pts.forEach((p:any,i:number)=>i?g.lineTo(p.x,p.y):g.moveTo(p.x,p.y));g.closePath();}
function zone(g:G,z:any,c:number,a:number){if(z.shape==='sector'){g.fillStyle(c,a);path(g,z);g.fillPath();}else if(z.inner)g.lineStyle(z.radius-z.inner,c,a).strokeCircle(z.x,z.y,(z.radius+z.inner)/2);else g.fillStyle(c,a).fillCircle(z.x,z.y,z.radius);}
function edge(g:G,z:any,c:number,a:number,w=2){g.lineStyle(w,c,a);if(z.shape==='sector'){path(g,z);g.strokePath();}else {g.strokeCircle(z.x,z.y,z.radius);if(z.inner)g.strokeCircle(z.x,z.y,z.inner);}}
function warning(g:G,over:G,z:any,p:number){zone(g,z,0xef5427,.16);edge(g,z,0x72281e,.74,5);if(p>0){if(z.shape==='sector')zone(g,{...z,radius:z.radius*p},0xf95d25,.23);else if(z.inner)zone(g,{...z,radius:z.inner+(z.radius-z.inner)*p},0xf95d25,.27);else zone(g,{...z,radius:z.radius*p},0xf95d25,.28);}edge(over,z,0xff8850,.99,2.6);}
function sparks(g:G,x:number,y:number,r:number,p:number,n=15){
 for(let i=0;i<n;i++){const a=i*2.399963+.6*p,d=r*(.18+.76*((i*37%17)/17))*p,px=x+Math.cos(a)*d,py=y+Math.sin(a)*d-12*Math.sin(p*Math.PI),v=clamp(1-p);g.lineStyle(1.4,i%3?0xffa344:0xffe2a0,.9*v).lineBetween(px,py,px+Math.cos(a)*(7+i%4*3),py+Math.sin(a)*(7+i%4*3)-8);if(i%3===0)g.fillStyle(0x392823,.9*v).fillTriangle(px-3,py+2,px+6,py-2,px+2,py+5);}
}
function fireball(g:G,draw:Paint,x:number,y:number,a:number,size:number){
 if(!draw(0,x-Math.cos(a)*size*.22,y-Math.sin(a)*size*.22,size,size*.76,1,a)){g.fillStyle(0xff6419,.94).fillCircle(x,y,size*.18);g.fillStyle(0xffd359,1).fillCircle(x,y,size*.12);}
}
export function dragonWarning(g:G,over:G,e:any,q:any,p:number,draw:Paint,cheap:boolean,brush?:WorldPaint){
 warning(g,over,q,p);
 const mouth=dragonMouth(e,q.angle??0);
 if(q.pattern===DRAGON_PATTERNS[0]){
  const a=Math.atan2(q.y-mouth.y,q.x-mouth.x);for(let k=0;k<12;k++){const t=k/12,u=t+.04;g.lineStyle(2,0xffbf62,.66).lineBetween(mouth.x+(q.x-mouth.x)*t,mouth.y+(q.y-mouth.y)*t,mouth.x+(q.x-mouth.x)*u,mouth.y+(q.y-mouth.y)*u);}
  if(p>.56){const t=clamp((p-.56)/.44),x=mouth.x+(q.x-mouth.x)*t,y=mouth.y+(q.y-mouth.y)*t-15*Math.sin(t*Math.PI);fireball(over,draw,x,y,a,82);}
  else if(p>.12){const a=.35+.65*p;over.fillStyle(0xffaa38,a*.4).fillCircle(mouth.x,mouth.y,10+13*p);over.fillStyle(0xffe1a1,a).fillCircle(mouth.x,mouth.y,5+5*p);}
 }else if(q.pattern===DRAGON_PATTERNS[1]){
  // Charge glow at the mouth, and a lighter perimeter with the real 120° sector.
  g.lineStyle(1.4,0xffc374,.72).beginPath().arc(q.x,q.y,q.radius*.85,q.angle-q.halfAngle,q.angle+q.halfAngle).strokePath();
  over.fillStyle(0xff7e28,.35+p*.35).fillCircle(mouth.x,mouth.y,8+14*p);over.fillStyle(0xffe6a2,.8).fillCircle(mouth.x,mouth.y,4+7*p);
 }else{
  const pulse=.5+.5*Math.sin(p*Math.PI*7);g.lineStyle(3+2*p,0xffb449,.55+.3*pulse).strokeEllipse(q.fromX,q.fromY+7,70+44*p,23+18*p);
  if(p>.62)sparks(over,e.x,e.y,60,p,cheap?6:12);
  g.lineStyle(1.3,0xff9c59,.54).lineBetween(q.fromX,q.fromY,q.x,q.y);
 }
}
export function dragonHazardView(g:G,h:any,e:any,draw:Paint,cheap:boolean,brush?:WorldPaint,showWarning=true){
 const z=dragonHazardZone(h,h.age),p=clamp(h.age/h.life);
 if(h.kind==='dragonSweep'){
  const outer={shape:'sector',x:h.x,y:h.y,radius:h.radius,angle:h.angle,halfAngle:h.halfAngle};
  if(showWarning)edge(g,outer,0xff8751,.65,2);zone(g,z,0xff702d,.27);edge(g,z,0xffc477,.83,2);
  const m=e?dragonMouth(e,z.angle,2):{x:h.x,y:h.y-62};const ex=h.x+Math.cos(z.angle)*h.radius*.96,ey=h.y+Math.sin(z.angle)*h.radius*.96;
  const a=Math.atan2(ey-m.y,ex-m.x),len=Math.hypot(ex-m.x,ey-m.y);
  if(!draw(1,(m.x+ex)/2,(m.y+ey)/2,len*1.1,Math.min(156,z.radius*Math.sin(z.halfAngle)*3.8),.96,a)){
   g.lineStyle(25,0xff7328,.8).lineBetween(m.x,m.y,ex,ey);g.lineStyle(6,0xffdf8a,.9).lineBetween(m.x,m.y,ex,ey);
  }
  sparks(g,ex,ey,60,p,cheap?5:11);
 }else{
  edge(g,h,0xff8a46,.6,2);const r=(z.radius+z.inner)/2;zone(g,z,0xff5b20,.40);
  const frame=fireRingBrush(z.inner,z.radius);
  if(frame!==null&&brush?.(frame,z.x,z.y,z.radius*2,z.radius*2,.98,p*.12,true)){edge(g,z,0xffbd76,.80,2);sparks(g,z.x,z.y,r,p,cheap?4:8);return;}
  for(let i=0;i<(cheap?14:24);i++){
   const a=i*TAU/(cheap?14:24),b=a+TAU/(cheap?14:24)*.97,j=3*Math.sin(i*3.1+p*9);
   g.lineStyle(18,0xf5521a,.85).beginPath().arc(z.x,z.y,r+j,a,b).strokePath();
   g.lineStyle(6,0xffc252,.98).beginPath().arc(z.x,z.y,r+j,a,b).strokePath();
   const x=z.x+Math.cos(a)*r,y=z.y+Math.sin(a)*r;
   g.fillStyle(0xff8629,.94).fillTriangle(x-6,y+4,x+7,y+3,x+Math.cos(a)*13,y-12-Math.abs(j));
   g.fillStyle(0xffdd83,.90).fillTriangle(x-3,y+2,x+3,y+2,x,y-8);
  }
  for(let i=0;i<(cheap?4:7);i++){
   const a=i*TAU/(cheap?4:7)+p*.65;
   draw(1,z.x+Math.cos(a)*r,z.y+Math.sin(a)*r,Math.min(155,r*.95),84,.93,a+Math.PI/2);
  }
  sparks(g,z.x,z.y,r,p,cheap?8:16);
 }
}
export function dragonLavaView(g:G,h:any,draw:Paint,t:number){
 const a=Math.min(1,h.ttl/.3),r=h.radius;
 g.fillStyle(0xf3541b,.22*a).fillCircle(h.x,h.y,r);
 draw(3,h.x,h.y,r*2,r*2,.90*a,0,true);
 g.lineStyle(1.8,0xff8b40,.8*a).strokeCircle(h.x,h.y,r);
 g.lineStyle(1.4,0xffd668,(.2+.15*Math.sin(t*.007))*a).strokeCircle(h.x,h.y,r*.73);
}
export function dragonImpact(g:G,f:any,draw:Paint,cheap:boolean){
 const p=effectProgress(f),a=clamp(1-p),r=f.radius;
 if(f.pattern===DRAGON_PATTERNS[0]){
  draw(2,f.x,f.y-r*.40,r*2.05*(.7+.3*p),r*2*(.7+.3*p),a,0);
  g.lineStyle(3,0xffb04f,a).strokeCircle(f.x,f.y,r*Math.min(1,.32+p*1.8));sparks(g,f.x,f.y,r,p,cheap?7:18);
 }else if(f.pattern===DRAGON_PATTERNS[2]){
  // Impact emphasizes the claws and fractured ground; the orange ring is the
  // moving hazard, not this decorative central debris.
  draw(2,f.x,f.y-40,135*(.7+.3*p),155*(.7+.3*p),a*.8,0);
  for(let i=0;i<(cheap?5:9);i++){
   const a0=i*TAU/9,dx=Math.cos(a0),dy=Math.sin(a0),d=48+60*p;
   g.lineStyle(5,0x3c211a,.7*a).lineBetween(f.x,f.y,f.x+dx*d,f.y+dy*d);
   g.lineStyle(2,0xff9f33,.75*a).lineBetween(f.x,f.y,f.x+dx*d,f.y+dy*d);
  }sparks(g,f.x,f.y,100,p,cheap?8:19);
 }
}
