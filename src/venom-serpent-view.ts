import {BRUSH} from './world-ink-brush.mjs';
type WorldPaint=(frame:number,x:number,y:number,w:number,h:number,alpha:number,angle?:number,ground?:boolean)=>boolean;
import type Phaser from 'phaser';
import {attackOutline} from './attack-geometry.mjs';
import {VENOM_PATTERNS,VENOM_BOLT,VENOM_GEYSER,VENOM_RUSH} from './venom-serpent.mjs';
import {effectProgress} from './vfx.mjs';
type G=Phaser.GameObjects.Graphics;
type Paint=(frame:number,x:number,y:number,w:number,h:number,alpha:number,angle?:number,ground?:boolean)=>boolean;
export const VENOM_INK_ATLAS='venom-ink-effects',VENOM_INK_CELL=256;
const TAU=Math.PI*2,clamp=(x:number)=>Math.max(0,Math.min(1,x));
function circle(g:G,x:number,y:number,r:number,p:number,locked=false){g.fillStyle(0xd43f53,.16).fillCircle(x,y,r);g.fillStyle(0xff6473,.22).fillCircle(x,y,r*clamp(p));g.lineStyle(locked?4:2.5,locked?0xffd5ac:0xff8d8f,.94).strokeCircle(x,y,r);g.lineStyle(1.2,0xffbba2,.8).strokeCircle(x,y,r*.88);for(let i=0;i<10;i++){const a=i*TAU/10,b=a+TAU/20;g.lineBetween(x+Math.cos(a)*r*.88,y+Math.sin(a)*r*.88,x+Math.cos(b)*r,y+Math.sin(b)*r);}}
function lane(g:G,z:any,p:number){const pts=attackOutline(z);g.fillStyle(0xcb324d,.17).beginPath();pts.forEach((v:any,i:number)=>i?g.lineTo(v.x,v.y):g.moveTo(v.x,v.y));g.closePath().fillPath();g.lineStyle(2,0xff9c98,.9).strokePath();g.lineStyle(3,0xffa38d,.75).lineBetween(z.x,z.y,z.x+Math.cos(z.angle)*z.radius*p,z.y+Math.sin(z.angle)*z.radius*p);}
export function venomWarning(g:G,e:any,q:any,p:number,paint:Paint){
 if(q.pattern===VENOM_PATTERNS[0]){
  for(const z of q.lanes||[]){lane(g,z,p);circle(g,z.endX,z.endY,31,p);}g.fillStyle(0xce61fa,.45+p*.45).fillCircle(e.x+Math.cos(e.facing||0)*12,e.y-44,6+p*6);return;
 }
 if(q.pattern===VENOM_PATTERNS[1]){
  paint(1,q.fromX,q.fromY,103,103,.6*(1-p),p*2,true);
  paint(1,q.x,q.y,q.radius*1.87,q.radius*1.87,.63,p*4,false);circle(g,q.x,q.y,q.radius,q.locked?1:clamp(1-q.track/1.5),q.locked);
  if(q.locked)g.lineStyle(2,0xfff0b7,.85).strokeCircle(q.x,q.y,q.radius*(.9+.1*Math.sin(p*60)));return;
 }
 for(const s of q.spots||[]){paint(4,s.x,s.y,s.radius*2,s.radius*2,.75,0,true);circle(g,s.x,s.y,s.radius,p);}
 for(const s of q.charges||[])lane(g,s,p);
 const r=100+100*p;paint(3,q.cx,q.cy,r*2,r*2,.55,0,true);g.lineStyle(3,0xd789f4,.8).strokeCircle(q.cx,q.cy,r);
}
function mist(g:G,x:number,y:number,r:number,p:number){for(let i=0;i<18;i++){const a=i*2.39996+p*1.5,d=r*(.48+.47*((i*17%29)/29));g.fillStyle(i%3?0xab4ae0:0xeeb9ff,.5*(1-p*.4)).fillEllipse(x+Math.cos(a)*d,y+Math.sin(a)*d,5+i%5,3+i%3);}}
export function venomHazardView(g:G,h:any,paint:Paint){
 if(h.kind==='venomBolt'){if(h.delay>0)return;const a=h.angle||0;paint(0,h.x-Math.cos(a)*22,h.y-Math.sin(a)*22-9-29*(1-clamp(h.age/h.life)),88,88,.99,a);g.fillStyle(0xecc0ff,.8).fillCircle(h.x,h.y,5);return;}
 if(h.kind==='venomPool'){g.fillStyle(0x831c91,.25).fillCircle(h.x,h.y,h.radius);g.lineStyle(1.5,0xe291ee,.75).strokeCircle(h.x,h.y,h.radius);paint(4,h.x,h.y,h.radius*2.2,h.radius*2.2,.9,0,true);return;}
 const p=clamp(h.age/h.life),r=h.radius*p;
 paint(3,h.x,h.y,r*2.25,r*2.25,.8,0,true);g.lineStyle(14,0x9d45c5,.38).strokeCircle(h.x,h.y,r);g.lineStyle(3,0xe6b2fc,.9).strokeCircle(h.x,h.y,r);mist(g,h.x,h.y,r,p);
}
export function venomRushView(g:G,e:any,brush?:WorldPaint){const c=e.venomRush;if(!c)return;const dx=Math.cos(c.angle),dy=Math.sin(c.angle);brush?.(BRUSH.fog,e.x-dx*32,e.y-dy*32,86,34,.80,c.angle,true);g.fillStyle(0xac49d3,.18).fillEllipse(e.x,e.y-12,55,48);g.lineStyle(3,0xe9a2ff,.78).strokeEllipse(e.x,e.y+3,40,22);g.lineStyle(4,0xbd7ee3,.8).lineBetween(e.x,e.y,e.x-Math.cos(c.angle)*36,e.y-Math.sin(c.angle)*36);}
export function venomImpact(g:G,f:any,paint:Paint){if(f.soundOnly)return;const p=effectProgress(f),a=clamp(1-p);
 if(f.pattern===VENOM_GEYSER){const r=f.radius;paint(2,f.x,f.y-r*.58,r*2.2,r*2.8,Math.min(1,a*1.5),0,false);g.lineStyle(2,0xf7a1cd,.7*a).strokeCircle(f.x,f.y,r);mist(g,f.x,f.y,r,p);}
 else if(f.pattern===VENOM_PATTERNS[1]){paint(1,f.x,f.y,f.radius*2.2,f.radius*2.2,a,0,true);paint(2,f.x,f.y-18,100,135,a*.75);for(let i=0;i<18;i++){const t=i*TAU/18,d=f.radius*(.30+p*.72);g.fillStyle(i%3?0x77523a:0xb775c7,a*.85).fillEllipse(f.x+Math.cos(t)*d,f.y+Math.sin(t)*d-12*Math.sin(p*Math.PI),6+i%6,4+i%3);}mist(g,f.x,f.y,f.radius,p);}
 else if(f.pattern===VENOM_BOLT){paint(4,f.x,f.y,f.radius*2.3,f.radius*2.3,a,0,true);mist(g,f.x,f.y,f.radius,p);}
}
