import {BRUSH} from './world-ink-brush.mjs';
type WorldPaint=(frame:number,x:number,y:number,w:number,h:number,alpha:number,angle?:number,ground?:boolean)=>boolean;
import type Phaser from 'phaser';
import {attackOutline,attackZones} from './attack-geometry.mjs';
import {BLOOM_PATTERNS,BLOOM_SEED,BLOOM_POLLEN,bloomSweepZone} from './bloom-boss.mjs';
import {effectProgress} from './vfx.mjs';
type G=Phaser.GameObjects.Graphics;
type Paint=(frame:number,x:number,y:number,w:number,h:number,alpha:number,angle?:number,ground?:boolean)=>boolean;
export const BLOOM_INK_ATLAS='bloom-ink-effects',BLOOM_INK_CELL=256;
const TAU=Math.PI*2,clamp=(p:number)=>Math.max(0,Math.min(1,p));
function sector(g:G,q:any,p:number){const pts=attackOutline(q);g.fillStyle(0xcc534b,.17).beginPath();pts.forEach((v:any,i:number)=>i?g.lineTo(v.x,v.y):g.moveTo(v.x,v.y));g.closePath().fillPath();g.lineStyle(3,0xff9d8b,.94).strokePath();
 const inner=attackOutline({...q,radius:q.radius*clamp(p)});g.fillStyle(0xf65b53,.23).beginPath();inner.forEach((v:any,i:number)=>i?g.lineTo(v.x,v.y):g.moveTo(v.x,v.y));g.closePath().fillPath();}
function circle(g:G,x:number,y:number,r:number,p:number){g.fillStyle(0xc33d50,.15).fillCircle(x,y,r);g.fillStyle(0xf77b65,.23).fillCircle(x,y,r*clamp(p));g.lineStyle(3,0xff9688,.9).strokeCircle(x,y,r);g.lineStyle(1.4,0xfac4a8,.85).strokeCircle(x,y,r*.92);for(let i=0;i<12;i++){const a=i*TAU/12,b=a+TAU/24;g.lineBetween(x+Math.cos(a)*r*.92,y+Math.sin(a)*r*.92,x+Math.cos(b)*r,y+Math.sin(b)*r);}}
function petals(g:G,x:number,y:number,r:number,p:number,n=16){for(let i=0;i<n;i++){const a=i*2.39996+p*1.5,d=r*(.32+.63*((i*17%29)/29)),xx=x+Math.cos(a)*d,yy=y+Math.sin(a)*d;g.fillStyle(i%3?0xff83bb:0xffe2d8,.75*(1-p*.45)).fillEllipse(xx,yy,5+i%5,3+i%3);}}
export function bloomWarning(g:G,e:any,q:any,p:number,paint:Paint){
 if(q.pattern===BLOOM_PATTERNS[0]){sector(g,q,p);const a=q.angle-q.halfAngle;paint(1,e.x+Math.cos(a)*65,e.y+Math.sin(a)*65-12,148,112,.72,a);}
 else if(q.pattern===BLOOM_PATTERNS[1]){for(const z of attackZones(q))circle(g,z.x,z.y,z.radius,p);petals(g,e.x,e.y-32,70,p,16);}
 else {circle(g,q.x,q.y,q.radius,p);paint(3,q.x,q.y,120+180*p,120+180*p,.24+p*.48,0,true);g.fillStyle(0xffdd7a,.3+p*.4).fillCircle(e.x,e.y-40,7+p*10);petals(g,q.x,q.y,q.radius,p,24);}
}
export function bloomHazardView(g:G,h:any,paint:Paint,brush?:WorldPaint,showWarning=true){
 if(h.kind==='bloomSweep'){const p=clamp(h.age/h.life),a=h.angle-h.halfAngle+2*h.halfAngle*p;const zone=bloomSweepZone(h,Math.max(0,h.age-.085),h.age);sector(g,zone,1);
  paint(1,h.x+Math.cos(a)*h.radius*.48,h.y+Math.sin(a)*h.radius*.48-5,h.radius*1.04,h.radius*.72,1,a);
  for(let j=0;j<4;j++){const angle=a-j*.11;g.lineStyle(2+j,0xffd3a4,.38-j*.06).beginPath().arc(h.x,h.y,h.radius*(.94-j*.05),angle-.45,angle).strokePath();}
  petals(g,h.x+Math.cos(a)*h.radius*.75,h.y+Math.sin(a)*h.radius*.75,64,p,12);return;}
 if(h.kind==='bloomRain'){const p=clamp(1-h.ttl/.50);if(showWarning)circle(g,h.x,h.y,h.radius,p);if(h.ttl<=.50){petals(g,h.x,h.y-95*(1-p),h.radius,p,8);if(!brush?.(BRUSH.bloomSeed,h.x,h.y-90*(1-p)-12,70,41,.9,Math.PI/2,true))g.lineStyle(4,0xff9ad7,.72).lineBetween(h.x+22*(1-p),h.y-110*(1-p),h.x,h.y-12);}return;}
 if(h.kind==='bloomPool'){g.fillStyle(0x9d3a9e,.16).fillCircle(h.x,h.y,h.radius);g.lineStyle(2,0xdf86e1,.72).strokeCircle(h.x,h.y,h.radius);paint(2,h.x,h.y-16,h.radius*2.08,h.radius*2.08,Math.min(.95,h.ttl*2),0,true);return;}
 if(h.kind==='bloomWave'){const p=clamp(h.age/h.life),r=h.radius*p;paint(3,h.x,h.y,2*r,2*r,.91,0,true);g.lineStyle(12,0xdd75ad,.4).strokeCircle(h.x,h.y,r);g.lineStyle(4,0xffe1a8,.93).strokeCircle(h.x,h.y,r);for(let i=0;i<14;i++){const a=i*TAU/14+p*.45,c=Math.cos(a),s=Math.sin(a),d=r*.82;g.lineStyle(5,0x734b32,.8).lineBetween(h.x+c*d,h.y+s*d,h.x+c*r,h.y+s*r);g.lineStyle(2,0xedb18c,.83).lineBetween(h.x+c*d,h.y+s*d,h.x+c*r-s*5,h.y+s*r+c*5);}petals(g,h.x,h.y,r,p,32);return;}
 const a=h.angle||0,dx=Math.cos(a),dy=Math.sin(a);if(brush?.(BRUSH.bloomSeed,h.x-dx*12,h.y-dy*12,50,24,.98,a,true))return;for(const [w,c,o] of [[13,0x79218e,.35],[8,0xca53da,.72],[3,0xffbafa,.98]])g.lineStyle(w,c,o).lineBetween(h.x-dx*24,h.y-dy*24,h.x,h.y);g.fillStyle(0x8b298c,1).fillCircle(h.x,h.y,8);g.fillStyle(0xffcef4,.9).fillCircle(h.x,h.y,4);
}
export function bloomImpact(g:G,f:any,paint:Paint){if(f.soundOnly)return;const p=effectProgress(f),a=clamp(1-p);
 if(f.pattern===BLOOM_PATTERNS[1]){paint(2,f.x,f.y-16,f.radius*2.1,f.radius*2.1,a,0,true);petals(g,f.x,f.y,f.radius,p,12);}
 else if(f.pattern===BLOOM_PATTERNS[2]){paint(3,f.x,f.y,f.radius*2.2,f.radius*2.2,a,0,true);petals(g,f.x,f.y,f.radius,p,10);}
 else if(f.pattern===BLOOM_SEED||f.pattern===BLOOM_POLLEN)petals(g,f.x,f.y,20,p,6);
}
