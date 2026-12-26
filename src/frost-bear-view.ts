import type Phaser from 'phaser';
import {attackOutline,attackZones} from './attack-geometry.mjs';
import {effectProgress} from './vfx.mjs';
type G=Phaser.GameObjects.Graphics;
const clamp=(n:number)=>Math.max(0,Math.min(1,n));
function path(g:G,points:{x:number,y:number}[]){g.beginPath();for(const [i,p] of points.entries())i?g.lineTo(p.x,p.y):g.moveTo(p.x,p.y);g.closePath();}
function fillZone(g:G,z:any,color:number,alpha:number){const vertices=attackOutline(z);if(vertices.length){g.fillStyle(color,alpha);path(g,vertices);g.fillPath();}else g.fillStyle(color,alpha).fillCircle(z.x,z.y,z.radius);}
function strokeZone(g:G,z:any,color:number,alpha:number,width=2){const vertices=attackOutline(z);if(vertices.length){g.lineStyle(width,color,alpha);path(g,vertices);g.strokePath();}else g.lineStyle(width,color,alpha).strokeCircle(z.x,z.y,z.radius);}
function snow(g:G,x:number,y:number,r:number,alpha:number){g.lineStyle(1.4,0xe2f7ff,alpha);for(let i=0;i<3;i++){const a=i*Math.PI/3;g.lineBetween(x-Math.cos(a)*r,y-Math.sin(a)*r,x+Math.cos(a)*r,y+Math.sin(a)*r);}}
/** Warn using the exact shared fan/strip/circle geometry, never a large circle
 * around a directional attack. Orange edge = enemy danger, cyan = ice.
 */
export function frostBearWarning(ground:G,over:G,q:any,progress:number){
 const p=clamp(progress);
 for(const z of attackZones(q)){
  fillZone(ground,z,0x69c6f3,.16+.10*p);strokeZone(ground,z,0xff7560,.96,3);
  strokeZone(over,z,0xff7560,.94,2);
  if(z.shape==='sector'){
   ground.lineStyle(2,0xd5f5ff,.38+.30*p).lineBetween(z.x,z.y,z.x+Math.cos(z.angle)*z.radius*p,z.y+Math.sin(z.angle)*z.radius*p);
   for(let j=0;j<3;j++){const a=z.angle-z.halfAngle*.64+j*z.halfAngle*.64;const d=z.radius*.72; snow(ground,z.x+Math.cos(a)*d,z.y+Math.sin(a)*d,6,.5+p*.3);}
  }else if(z.shape==='strip'){
   ground.lineStyle(2,0xd5f5ff,.7).lineBetween(z.x,z.y,z.x+Math.cos(z.angle)*z.radius*p,z.y+Math.sin(z.angle)*z.radius*p);
   for(let i=1;i<=4;i++){const d=i*z.radius/5,x=z.x+Math.cos(z.angle)*d,y=z.y+Math.sin(z.angle)*d;snow(ground,x,y,5,.45+.3*p);}
  }else{
   // Each actual strike point has an independent circumference and countdown.
   over.lineStyle(2.8,0xffe2bb,.95).beginPath().arc(z.x,z.y,z.radius,-Math.PI/2,-Math.PI/2+Math.PI*2*p).strokePath();
   snow(ground,z.x,z.y,8+4*p,.5+.4*p);
   // Descending glint is a warning cue, not an additional damage object.
   if(p>.63){
    const a=(p-.63)/.37,tip=z.y-90*(1-a),top=tip-46,w=12;
    // Faceted overhead spear visibly descends to the warned target exactly at
    // the impact moment. The burst art starts only after authoritative hit.
    over.lineStyle(1.8,0xe3f7ff,.55).lineBetween(z.x,top-16,z.x,top+4);
    over.fillStyle(0x8bd9f4,.95).fillTriangle(z.x-w,top,z.x+w,top,z.x,tip);
    over.fillStyle(0xe4faff,.96).fillTriangle(z.x-w,top,z.x+1,top+5,z.x,tip);
    over.fillStyle(0x398cc1,.85).fillTriangle(z.x+w,top,z.x+1,top+5,z.x,tip);
    over.lineStyle(1.6,0xf4fdff,.9).lineBetween(z.x+1,top+5,z.x,tip);
   }
  }
 }
}
/** Fixed GPU atlas is primary. Exact ground flash and bounded crystal/fog
 * primitives are fallback when an impact pool is full or texture is absent. */
export function frostBearImpact(g:G,f:any,cheap:boolean,painted:boolean){
 const p=effectProgress(f),alpha=clamp(1-p),r=f.radius;
 fillZone(g,f,0x7acbea,.08*alpha);strokeZone(g,f,0xb8e7ff,.26*alpha,1.2);
 if(painted)return;
 if(f.shape==='sector'){
  for(let i=0;i<(cheap?5:8);i++){const a=f.angle-f.halfAngle+(i+.5)/(cheap?5:8)*f.halfAngle*2,d=r*(.45+.55*p);
   g.lineStyle(11,0x9ee4fa,.13*alpha).lineBetween(f.x,f.y,f.x+Math.cos(a)*d,f.y+Math.sin(a)*d);
   g.lineStyle(2,0xe5fbff,.65*alpha).lineBetween(f.x+Math.cos(a)*d*.3,f.y+Math.sin(a)*d*.3,f.x+Math.cos(a)*d,f.y+Math.sin(a)*d);}
 }else{
  const n=f.shape==='strip'?(cheap?4:6):3;
  for(let i=0;i<n;i++){const d=(i+.5)*r/n,x=f.shape==='strip'?f.x+Math.cos(f.angle)*d:f.x+Math.cos(i*2.4)*r*.35,y=f.shape==='strip'?f.y+Math.sin(f.angle)*d:f.y+Math.sin(i*2.4)*r*.22,h=(f.shape==='strip'?64:48)*Math.min(1,.45+p*2.1),w=11;
   g.fillStyle(0x64bce9,.7*alpha).fillTriangle(x-w,y,x+w,y,x+3,y-h);
   g.fillStyle(0xdff8ff,.9*alpha).fillTriangle(x-2,y,x-w,y,x+3,y-h);
   g.lineStyle(1.4,0xffffff,.8*alpha).lineBetween(x+3,y-h,x,y);}
 }
}
