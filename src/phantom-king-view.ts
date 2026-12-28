import {BRUSH} from './world-ink-brush.mjs';
type WorldPaint=(frame:number,x:number,y:number,w:number,h:number,alpha:number,angle?:number,ground?:boolean)=>boolean;
import type Phaser from 'phaser';
import {attackOutline,attackZones} from './attack-geometry.mjs';
import {KING_PATTERNS,KING_CHARGE,kingStrip} from './phantom-king.mjs';
import {effectProgress} from './vfx.mjs';
type G=Phaser.GameObjects.Graphics;
type Paint=(frame:number,x:number,y:number,w:number,h:number,alpha:number,angle?:number,ground?:boolean)=>boolean;
type Shade=(x:number,y:number,size:number,alpha:number,flip:boolean)=>boolean;
const clamp=(x:number)=>Math.max(0,Math.min(1,x));
const TAU=Math.PI*2;
export const KING_INK_ATLAS='king-ink-effects',KING_INK_CELL=256;
export function kingGhostView(g:G,e:any,paint:Paint,showWarning=true){
 const c=e.kingCharge||e.kingOrder;if(!c)return;
 const z=kingStrip(c.x,c.y,c.angle,c.length,c.halfWidth);
 if(e.kingCharge){if(showWarning)warning(g,g,z,.12,.58);const a=c.angle;paint(1,e.x-Math.cos(a)*32,e.y-20-Math.sin(a)*32,100,85,.84,a);}
 g.lineStyle(2.5,0xff5f67,.8).strokeEllipse(e.x,e.y+6,49,17);
 g.fillStyle(0xe53a61,.18).fillEllipse(e.x,e.y-17,58,68);
}
function path(g:G,z:any){const pts=attackOutline(z);g.beginPath();pts.forEach((p:any,i:number)=>i?g.lineTo(p.x,p.y):g.moveTo(p.x,p.y));g.closePath();}
function filled(g:G,z:any,c:number,a:number){if(z.shape==='strip'){g.fillStyle(c,a);path(g,z);g.fillPath();}else g.fillStyle(c,a).fillCircle(z.x,z.y,z.radius);}
function outline(g:G,z:any,c:number,a:number,w=2){g.lineStyle(w,c,a);if(z.shape==='strip'){path(g,z);g.strokePath();}else g.strokeCircle(z.x,z.y,z.radius);}
function warning(g:G,over:G,z:any,p:number,alpha=1){
 filled(g,z,0xc3314c,.14*alpha);outline(g,z,0x722531,.60*alpha,5);filled(g,{...z,radius:z.radius*clamp(p)},0xf25567,.24*alpha);outline(over,z,0xff7779,.97*alpha,2.35);
 if(z.shape==='strip'){
  const a=z.angle,dx=Math.cos(a),dy=Math.sin(a);
  for(let d=38;d<z.radius;d+=74){
   const x=z.x+dx*d,y=z.y+dy*d;g.lineStyle(1.9,0xffacac,.68*alpha).beginPath().moveTo(x-dx*9-dy*8,y-dy*9+dx*8).lineTo(x+dx*8,y+dy*8).lineTo(x-dx*9+dy*8,y-dy*9-dx*8).strokePath();
  }
 }
}
function lightning(g:G,x:number,y:number,x2:number,y2:number,p:number,seed=1){
 const dx=x2-x,dy=y2-y,len=Math.hypot(dx,dy)||1,nx=-dy/len,ny=dx/len;
 for(const [width,c,alpha] of [[5,0x6835a8,.40],[2.1,0xb279ff,.95],[.85,0xf7daff,.93]]){
  g.lineStyle(width,c,alpha*clamp(1-p*.55)).beginPath().moveTo(x,y);
  for(let i=1;i<=7;i++){const u=i/7,j=i===7?0:Math.sin(i*7.11+seed+p*18)*6;g.lineTo(x+dx*u+nx*j,y+dy*u+ny*j);}g.strokePath();
 }
}
function circleSigil(g:G,x:number,y:number,r:number,p:number){
 const a=.45+.45*p;g.fillStyle(0x8435ac,.16).fillCircle(x,y,r);
 for(const k of [1,.87,.48])g.lineStyle(k===1?2.8:1.6,0xd8a6ff,a).strokeCircle(x,y,r*k);
 for(let i=0;i<8;i++){const theta=TAU*i/8+p*.14,b=theta+TAU*3/8;
  g.lineStyle(1.3,0xb996ff,a).lineBetween(x+Math.cos(theta)*r*.85,y+Math.sin(theta)*r*.85,x+Math.cos(b)*r*.85,y+Math.sin(b)*r*.85);
  g.lineStyle(2,0xf1d1ff,a).lineBetween(x+Math.cos(theta)*r*.90,y+Math.sin(theta)*r*.90,x+Math.cos(theta)*r*.98,y+Math.sin(theta)*r*.98);
 }
}
export function kingWarning(g:G,over:G,e:any,q:any,p:number,paint:Paint){
 if(q.pattern===KING_PATTERNS[1]){circleSigil(g,e.x,e.y,76,p);lightning(over,e.x-22,e.y-62,e.x+22,e.y-118,p,3);return;}
 for(const z of attackZones(q))warning(g,over,z,p);
 if(q.pattern===KING_PATTERNS[0]){
  lightning(over,e.x-27,e.y-20,e.x+45,e.y-66,p,2);
 }else if(q.pattern===KING_PATTERNS[2]){
  // Dark ink dissolves the actual old actor; no collision or target during vanishing.
  if(q.strike===1&&p<.48)paint(1,q.fromX,q.fromY-42,108,112,Math.sin(Math.PI*p/.48)*.78,.2+p);
  if(q.strike===2&&p>.50){
   const a=clamp((p-.50)/.5);lightning(over,q.centerX,q.centerY-120*(1-a),q.centerX,q.centerY,1-a,6);
  }
 }
}
export function kingWaveView(g:G,h:any,paint:Paint){
 const a=h.angle,x=h.x,y=h.y,dx=Math.cos(a),dy=Math.sin(a);
 outline(g,kingStrip(x,y,a,Math.max(0,h.length-h.age*560),h.halfWidth),0xff797f,.56,1.7);
 // Artwork points right in its local frame; rotate in the exact travel direction.
 if(!paint(0,x-dx*14,y-dy*14,112,90,.98,a)){g.lineStyle(8,0xa76aff,.9).beginPath().arc(x-dx*22,y-dy*22,35,a-1.2,a+1.2).strokePath();}
 lightning(g,x-dx*46,y-dy*46,x,y,h.age,2+h.lane);
}
export function kingFogView(g:G,h:any,paint:Paint,t:number,brush?:WorldPaint){
 const a=clamp(h.ttl/.35),pulse=.85+.15*Math.sin(t*.007+h.x);
 g.fillStyle(0x604083,.19*a).fillCircle(h.x,h.y,h.radius);
 if(!brush?.(BRUSH.fog,h.x,h.y,h.radius*1.9,h.radius*1.35,.72*a*pulse,h.x*.07,true))paint(1,h.x,h.y-3,h.radius*2.4,h.radius*2.2,.26*a*pulse,h.x*.07,true);
 g.lineStyle(1.5,0x9376c9,.52*a).strokeCircle(h.x,h.y,h.radius);
}
export function kingImpact(g:G,f:any,paint:Paint,shade:Shade,size:number){
 const p=effectProgress(f),a=clamp(1-p);
 if(f.pattern===KING_PATTERNS[1]){circleSigil(g,f.x,f.y,f.radius,.6*a);return;}
 if(f.pattern!==KING_PATTERNS[2])return;
 for(const [i,z] of (f.zones||[]).entries()){
  if(z.shape!=='strip')continue;const dx=Math.cos(z.angle),dy=Math.sin(z.angle),midX=z.x+dx*z.radius/2,midY=z.y+dy*z.radius/2;
  // Both slashes visually follow their exact strips. The ghostly actor sweeps
  // across each lane; only the real engine strike can cause damage.
  const u=clamp(p*3);if(f.strike===1&&p<.43){shade(z.x+dx*z.radius*u,z.y+dy*z.radius*u,size,.48*clamp(1-p*2),dx<0);}
  if(p<.52)paint(2,midX,midY-8,z.radius*1.02,164,.98*clamp(1-p*1.6),z.angle);
  g.lineStyle(14,0x7041b8,.32*a).lineBetween(z.x,z.y,z.x+dx*z.radius,z.y+dy*z.radius);
  g.lineStyle(4,0xd3a4ff,.85*a).lineBetween(z.x,z.y,z.x+dx*z.radius,z.y+dy*z.radius);
  if(i===0)lightning(g,z.x,z.y,z.x+dx*z.radius,z.y+dy*z.radius,p,4);
 }
 if(f.strike===2){
  const r=100*clamp(.15+p*1.8);g.lineStyle(10,0x6e2aa4,.48*a).strokeCircle(f.x,f.y,r);g.lineStyle(3.8,0xe7c0ff,.96*a).strokeCircle(f.x,f.y,r);
  paint(3,f.x,f.y-30,205*(.55+.45*p),175*(.55+.45*p),a,0);
  for(let i=0;i<8;i++){const theta=i*TAU/8,dx=Math.cos(theta),dy=Math.sin(theta);lightning(g,f.x+dx*r*.28,f.y+dy*r*.28,f.x+dx*r,f.y+dy*r,p,i);}
 }
}
