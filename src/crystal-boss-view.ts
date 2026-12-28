import {BRUSH,GROUND} from './world-ink-brush.mjs';
type WorldPaint=(frame:number,x:number,y:number,w:number,h:number,alpha:number,angle?:number,ground?:boolean)=>boolean;
import type Phaser from 'phaser';
import {CRYSTAL_PATTERNS,CRYSTAL_MINE,CRYSTAL_SHARD,crystalShardPosition,crystalBeamProgress} from './crystal-boss.mjs';
import {attackOutline} from './attack-geometry.mjs';
type G=Phaser.GameObjects.Graphics;
const clamp=(x:number,a=0,b=1)=>Math.max(a,Math.min(b,x));
type Point={x:number,y:number};
function path(g:G,points:Point[]){g.beginPath();for(const [i,p] of points.entries())i?g.lineTo(p.x,p.y):g.moveTo(p.x,p.y);g.closePath();}
function polygon(g:G,points:Point[],color:number,alpha=1){g.fillStyle(color,alpha);path(g,points);g.fillPath();}
function line(g:G,a:Point,b:Point,w:number,c:number,alpha=1){g.lineStyle(w,c,alpha).lineBetween(a.x,a.y,b.x,b.y);}
const transform=(x:number,y:number,a:number,u:number,v:number):Point=>({x:x+Math.cos(a)*u-Math.sin(a)*v,y:y+Math.sin(a)*u+Math.cos(a)*v});
function beamPoint(z:any,u:number,v:number){return transform(z.x,z.y,z.angle,u,v);}
// Prism with eight luminous facets, not a ring. All shards use the same
// bounded footprint as their authoritative moving collision radius.
function prism(g:G,x:number,y:number,size:number,a:number,alpha:number){
 const p=(u:number,v:number)=>transform(x,y,a,u*size,v*size);
 const pts=[p(0,-1.45),p(.58,-.57),p(.66,.57),p(0,1.05),p(-.66,.57),p(-.58,-.57)],mid=p(0,0);
 g.fillStyle(0x7545ff,.17*alpha).fillEllipse(x,y,size*2.2,size*2.8);
 polygon(g,pts,0x241e68,alpha);
 polygon(g,[pts[0],pts[1],mid],0x8fdcff,alpha);
 polygon(g,[pts[0],mid,pts[5]],0xe5faff,alpha);
 polygon(g,[pts[1],pts[2],mid],0x5964cc,alpha);
 polygon(g,[pts[2],pts[3],mid],0x5940a1,alpha);
 polygon(g,[pts[3],pts[4],mid],0x8b54da,alpha);
 polygon(g,[pts[4],pts[5],mid],0xa889ff,alpha);
 polygon(g,[pts[0],p(.13,-.45),p(.08,.61),pts[3],p(-.08,.42),p(-.08,-.45)],0xf0e8ff,.72*alpha);
 g.lineStyle(1.7,0xbeeaff,.92*alpha);path(g,pts);g.strokePath();
 line(g,pts[0],mid,1.3,0xffffff,.85*alpha);
}
function crystalBurst(g:G,x:number,y:number,r:number,p:number,alpha:number,cheap:boolean){
 const n=cheap?8:14,spread=r*(.22+.78*p);
 g.fillStyle(0x8575ff,.20*alpha).fillCircle(x,y,r);
 g.lineStyle(5,0xacb9ff,.75*alpha).strokeCircle(x,y,r*Math.min(1,.20+p*2.6));
 g.lineStyle(2,0xe7faff,.80*alpha).strokeCircle(x,y,r*Math.min(1,.36+p*2.3));
 for(let i=0;i<n;i++){const a=i*Math.PI*2/n+.12,dx=Math.cos(a),dy=Math.sin(a),d=spread*(.75+(i%3)*.13);prism(g,x+dx*d,y+dy*d,(3+i%4)*(1-.5*p),a+Math.PI/2+p,alpha);line(g,{x:x+dx*d*.54,y:y+dy*d*.54},{x:x+dx*d,y:y+dy*d},1.2,0xc9faff,.55*alpha);}
}
export function crystalWarning(ground:G,over:G,e:any,q:any,p:number,cheap:boolean){
 p=clamp(p);
 if(q.pattern===CRYSTAL_PATTERNS[2]){
  // No circular warning or damage field: expose exactly five initial cores.
  for(let i=0;i<5;i++){const angle=(q.angle||e.facing||0)+i*Math.PI*2/5,xx=q.x+Math.cos(angle)*46,yy=q.y+Math.sin(angle)*46;
   ground.fillStyle(0x7e92ef,.14*p).fillCircle(xx,yy,30);over.lineStyle(1.5,0xa6d8ff,.5+p*.3).strokeCircle(xx,yy,32);
   prism(over,xx,yy-5,10+8*p,angle+Math.PI/2,.48+.42*p);
  }return;
 }
 const pts=attackOutline(q);
 if(q.pattern===CRYSTAL_PATTERNS[0]){
  polygon(ground,pts,0xd06b48,.18+.11*p);over.lineStyle(3,0xff7560,.97);path(over,pts);over.strokePath();
  for(let u=40;u<q.radius;u+=78){const a=beamPoint(q,u-12,-13),b=beamPoint(q,u+8,0),c=beamPoint(q,u-12,13);line(over,a,b,3,0xffdfb1,.7);line(over,b,c,3,0xffdfb1,.7);}
  return;
 }
 // The fixed faint footprint is the actual hit width; two high-contrast
 // red parallel countdown lines converge to its center and meet on fire.
 polygon(ground,pts,0x8f8fff,.13+.08*p);over.lineStyle(1.4,0xf4b2a7,.55);path(over,pts);over.strokePath();
 p=crystalBeamProgress(q);
 const side=q.halfWidth*(1-p);
 for(const sign of [-1,1])line(over,beamPoint(q,0,side*sign),beamPoint(q,q.radius,side*sign),3.4,0xff6d64,.98);
 if(q.beamLocked){
  // Legacy saved casts may still have a hold; new overlap fires immediately.
  polygon(ground,pts,0xff7555,.16+.16*(1-q.remaining));
  line(over,beamPoint(q,0,0),beamPoint(q,q.radius,0),4.5,0xff504a,1);
 }
 for(let i=0;i<(cheap?4:8);i++){const u=q.radius*(i+.5)/(cheap?4:8);prism(ground,beamPoint(q,u,0).x,beamPoint(q,u,0).y,2.5+2*p,q.angle+Math.PI/2,.24+.48*p);}
 prism(over,q.x,q.y-22,10+5*p,q.angle+Math.PI/2,.8);
}
export function crystalGroundHazard(g:G,h:any,t:number,cheap:boolean,paint?:WorldPaint,showWarning=true){
 if(h.kind==='crystalMine'){
  const p=clamp(1-h.remaining),r=h.radius;
  if(showWarning){g.fillStyle(0x8e7afe,.11).fillCircle(h.x,h.y,r);g.fillStyle(0xe06b66,.23).fillCircle(h.x,h.y,r*p);
  g.lineStyle(2.8,0xff7560,.96).strokeCircle(h.x,h.y,r);
  g.lineStyle(2,0xffe3a4,.82).beginPath().arc(h.x,h.y,r,-Math.PI/2,-Math.PI/2+Math.PI*2*p).strokePath();}
  if(paint?.(BRUSH.mine,h.x,h.y-9,52,55,.98,0,true))return;
  g.fillStyle(0x18264b,.66).fillEllipse(h.x,h.y+3,37,12);
  prism(g,h.x-12,h.y-9,7,-.35,.9);prism(g,h.x+12,h.y-11,8,.32,.94);prism(g,h.x,h.y-15,11,.02,1);return;
 }
 const next=crystalShardPosition(h,h.age+.04),angle=Math.atan2(next.y-h.y,next.x-h.x)+Math.PI/2;
 const alpha=clamp(h.ttl/.24);
 g.fillStyle(0x99b4ff,.15*alpha).fillCircle(h.x,h.y,h.radius);
 g.lineStyle(1.2,0xc1e8ff,.52*alpha).strokeCircle(h.x,h.y,h.radius);
 for(let i=1;i<=(cheap?2:4);i++){const old=crystalShardPosition(h,Math.max(0,h.age-i*.045));g.fillStyle(0x8f9cff,.16*alpha/i).fillCircle(old.x,old.y-4,14/i);}
 if(!paint?.(BRUSH.crystal,h.x,h.y-4,h.radius*1.42,h.radius*1.92,alpha,angle,true))prism(g,h.x,h.y-8,20,angle,alpha);
}
export function crystalChargeMotion(g:G,e:any,cheap:boolean,paint?:WorldPaint){
 const c=e.crystalCharge,angle=c.angle,r=Math.min(c.travelled,100);
 for(let i=0;i<(cheap?3:5);i++){const d=r*(i+1)/(cheap?3:5),x=e.x-Math.cos(angle)*d,y=e.y-Math.sin(angle)*d,a=1-(i+1)/(cheap?4:6);
  g.fillStyle(0x867cfa,.15*a).fillEllipse(x,y+5,38*(1-i*.1),16);
  if(!paint?.(BRUSH.crystal,x,y-6,15,22,a*.68,angle+Math.PI/2,true))prism(g,x,y-10,6*a,angle+Math.PI/2,a*.56);
 }
 line(g,beamPoint({x:e.x,y:e.y,angle},-r,0),{x:e.x,y:e.y},4,0xa9d8ff,.48);
}
export function crystalImpact(g:G,f:any,cheap:boolean,paint?:WorldPaint){
 const p=clamp(1-f.ttl/(f.visualDuration||.9)),a=1-p;
 if(f.pattern===CRYSTAL_MINE||f.pattern===CRYSTAL_SHARD){if(paint?.(GROUND.frost,f.x,f.y,f.radius*2,f.radius*2,Math.min(1,a*1.5),0,true)){g.lineStyle(2,0xcceeff,a*.8).strokeCircle(f.x,f.y,f.radius);return true;}crystalBurst(g,f.x,f.y,f.radius,p,a,cheap);return false;}
 if(f.pattern===CRYSTAL_PATTERNS[1]){
  const full=f.halfWidth,active=clamp(1-p*1.8)*full;
  // Layered transparent aura then brilliant thin core; authoritative
  // damage already resolved at the exact fixed-strip impact.
  polygon(g,attackOutline(f),0xa78fff,.18*a);
  const dx=Math.cos(f.angle),dy=Math.sin(f.angle);
  if(paint?.(BRUSH.crystalBeam,f.x+dx*f.radius*.5,f.y+dy*f.radius*.5,f.radius,Math.max(2,active*2),Math.min(1,a*1.8),f.angle,true)){
   line(g,{x:f.x,y:f.y},{x:f.x+dx*f.radius,y:f.y+dy*f.radius},Math.max(1,active*.12),0xf0faff,.82*a);
   return true;
  }
  for(const [w,c,o] of [[active*2,0x6f64df,.35],[active*1.4,0x85c9ff,.65],[Math.max(2,active*.62),0xd9eaff,.9],[Math.max(1,active*.23),0xffffff,1]] as const)
   line(g,{x:f.x,y:f.y},{x:f.x+Math.cos(f.angle)*f.radius,y:f.y+Math.sin(f.angle)*f.radius},w,c,o*a);
  for(let i=0;i<(cheap?5:9);i++){const u=f.radius*(i+.5)/(cheap?5:9),v=(i%2?1:-1)*full*(.25+.65*p),q=beamPoint(f,u,v);prism(g,q.x,q.y,3+3*a,f.angle+p*2,a*.9);}
  return;
 }
 crystalBurst(g,f.x,f.y,Math.min(45,f.radius),p,a,cheap);
}
