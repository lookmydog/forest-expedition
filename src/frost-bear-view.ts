import type Phaser from 'phaser';
import {attackOutline,attackZones} from './attack-geometry.mjs';
import {effectProgress} from './vfx.mjs';
import {INK_WARNING} from './ink-feedback.mjs';
import {frostInkWarningZone} from './frost-ink-motion.mjs';
type G=Phaser.GameObjects.Graphics;
const clamp=(n:number)=>Math.max(0,Math.min(1,n));
function path(g:G,points:{x:number,y:number}[]){g.beginPath();for(const [i,p] of points.entries())i?g.lineTo(p.x,p.y):g.moveTo(p.x,p.y);g.closePath();}
function fillZone(g:G,z:any,color:number,alpha:number){const vertices=attackOutline(z);if(vertices.length){g.fillStyle(color,alpha);path(g,vertices);g.fillPath();}else g.fillStyle(color,alpha).fillCircle(z.x,z.y,z.radius);}
function strokeZone(g:G,z:any,color:number,alpha:number,width=2){const vertices=attackOutline(z);if(vertices.length){g.lineStyle(width,color,alpha);path(g,vertices);g.strokePath();}else g.lineStyle(width,color,alpha).strokeCircle(z.x,z.y,z.radius);}
/** Red ink progress remains inside the exact authoritative fan/strip/circle.
 * Dry brush flecks are deterministic presentation only. The descent is not a hit. */
export function frostBearWarning(ground:G,over:G,q:any,progress:number,fall?:(z:any,p:number)=>boolean){
 const p=clamp(progress),edge=INK_WARNING.edge;
 for(const z of attackZones(q)){
  fillZone(ground,z,INK_WARNING.fill,.14);strokeZone(ground,z,INK_WARNING.dark,.6,5);
  if(p>0)fillZone(ground,frostInkWarningZone(z,p),INK_WARNING.progress,.28+.11*p);
  strokeZone(over,z,edge,.98,3);
  // Small, rough blue-white frost striations on the ground stay inside danger.
  for(let i=0;i<7;i++){
   const u=(i+1)/8,sign=i%2?1:-1;
   let x=z.x,y=z.y,theta=z.angle||i*2.399963;
   if(z.shape==='sector'){
    theta=z.angle+sign*z.halfAngle*(.20+.52*u);const d=z.radius*(.29+.52*u);
    x+=Math.cos(theta)*d;y+=Math.sin(theta)*d;
   }else if(z.shape==='strip'){
    const d=z.radius*u,side=z.halfWidth*sign*.47;
    x+=Math.cos(theta)*d-Math.sin(theta)*side;y+=Math.sin(theta)*d+Math.cos(theta)*side;
   }else{x+=Math.cos(theta)*z.radius*.53;y+=Math.sin(theta)*z.radius*.53;}
   const l=z.shape?8+u*8:3+u*4;
   ground.lineStyle(3,0x52728b,.20+.15*p).lineBetween(x-Math.cos(theta)*l*.5,y-Math.sin(theta)*l*.5,x+Math.cos(theta)*l*.5,y+Math.sin(theta)*l*.5);
   ground.lineStyle(1.4,0xe5f5ff,.52+.24*p).lineBetween(x-Math.cos(theta)*l*.36,y-Math.sin(theta)*l*.36,x+Math.cos(theta)*l*.52,y+Math.sin(theta)*l*.52);
  }
  if(!z.shape&&p>.57&&!(fall&&fall(z,p))){
   // Bounded low-power/texture-missing fallback: one clear spear aimed at the
   // same actual ground circle, not a separate damage event.
   const a=(p-.57)/.43,tip=z.y-145*(1-a*a),top=tip-76,w=13;
   over.lineStyle(2,0x94c9eb,.65).lineBetween(z.x,top-17,z.x,top+4);
   over.fillStyle(0x8bd9f4,.95).fillTriangle(z.x-w,top,z.x+w,top,z.x,tip);
   over.fillStyle(0xe4faff,.96).fillTriangle(z.x-w,top,z.x+1,top+5,z.x,tip);
   over.fillStyle(0x398cc1,.85).fillTriangle(z.x+w,top,z.x+1,top+5,z.x,tip);
   over.lineStyle(1.6,0xf4fdff,.9).lineBetween(z.x+1,top+5,z.x,tip);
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
