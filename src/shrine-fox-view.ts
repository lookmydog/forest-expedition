import {fireRingBrush} from './world-ink-brush.mjs';
type WorldPaint=(frame:number,x:number,y:number,w:number,h:number,alpha:number,angle?:number,ground?:boolean)=>boolean;
import type Phaser from 'phaser';
import {attackOutline,attackZones} from './attack-geometry.mjs';
import {FOX_BOSS_PATTERNS,FOX_PILLAR,FOX_GHOST,FOX_RING_RADII,foxShotPoint} from './shrine-fox.mjs';
import {effectProgress} from './vfx.mjs';
type G=Phaser.GameObjects.Graphics;
type Paint=(frame:number,x:number,y:number,w:number,h:number,alpha:number,angle?:number,ground?:boolean)=>boolean;
type Clone=(x:number,y:number,size:number,alpha:number,flip:boolean)=>boolean;
const clamp=(x:number)=>Math.min(1,Math.max(0,x)),TAU=Math.PI*2;
export const FOX_INK_ATLAS='fox-boss-ink-effects',FOX_INK_CELL=256;
const palette=[0xff9b5e,0x79dfff];
function rune(g:G,x:number,y:number,r:number,p:number,c=0xffc881){g.lineStyle(2.5,c,.82).strokeCircle(x,y,r);g.lineStyle(1.1,c,.72).strokeCircle(x,y,r*.9);for(let i=0;i<18;i++){const a=i*TAU/18;const dx=Math.cos(a),dy=Math.sin(a);g.lineStyle(2,c,.74).lineBetween(x+dx*r*.91,y+dy*r*.91,x+dx*r*.98-dy*4,y+dy*r*.98+dx*4);}g.lineStyle(1.25,c,.48).strokeCircle(x,y,r*.67);g.fillStyle(c,.08+.04*p).fillCircle(x,y,r);}
function ring(g:G,z:any,p:number,c=0xff6f70){g.fillStyle(0xc52b42,.15).fillCircle(z.x,z.y,z.radius);g.fillStyle(c,.24).fillCircle(z.x,z.y,z.radius*clamp(p));g.lineStyle(4,0x782334,.6).strokeCircle(z.x,z.y,z.radius);g.lineStyle(2.2,c,.95).strokeCircle(z.x,z.y,z.radius);g.lineStyle(1.2,0xffc4a3,.8).strokeCircle(z.x,z.y,z.radius*.88);}
function sector(g:G,z:any,p:number){const draw=(r:number,fill:boolean)=>{const pts=attackOutline({...z,radius:r});g.beginPath();pts.forEach((pt:any,i:number)=>i?g.lineTo(pt.x,pt.y):g.moveTo(pt.x,pt.y));g.closePath();if(fill)g.fillPath();else g.strokePath();};g.fillStyle(0xb83257,.19);draw(z.radius,true);g.fillStyle(0xff73a2,.28);draw(z.radius*clamp(p),true);g.lineStyle(4,0x82314b,.6);draw(z.radius,false);g.lineStyle(2.3,0xff99be,.95);draw(z.radius,false);g.lineStyle(1.4,0xffbfd2,.7);draw(z.radius*.9,false);}
function trail(g:G,h:any,start:number,end:number,alpha:number){const c=palette[h.color];for(const [w,a] of [[h.radius*1.2,.12],[2.3,.80]]){g.lineStyle(w,c,a*alpha);g.beginPath();for(let i=0;i<=24;i++){const pos=foxShotPoint(h,start+(end-start)*i/24);if(i===0)g.moveTo(pos.x,pos.y);else g.lineTo(pos.x,pos.y);}g.strokePath();}}
function leaves(g:G,x:number,y:number,r:number,p:number,n=10){for(let j=0;j<n;j++){const a=j*2.4+p*2.1,d=r*(.35+.65*((j*17%11)/10))*clamp(.45+p),xx=x+Math.cos(a)*d,yy=y+Math.sin(a)*d-15*p;g.fillStyle(j%2?0xffc064:0xc95b37,.82*clamp(1-p));g.fillTriangle(xx-3,yy,xx+3,yy-5,xx+6,yy+3);}}
const ringColors=[0xff6657,0xffc451,0xea80ff];
function annulus(g:G,x:number,y:number,r:number,inner:number,color:number,alpha:number){if(inner>0)g.lineStyle(r-inner,color,alpha).strokeCircle(x,y,(r+inner)/2);else g.fillStyle(color,alpha).fillCircle(x,y,r);}
function fireRing(g:G,q:any,p:number,impact=false,paint?:Paint,brush?:WorldPaint){
 const i=q.ringIndex??0,r=q.radius,inner=q.inner||0,c=ringColors[i]||ringColors[0],a=impact?clamp(1-p):1;
 annulus(g,q.x,q.y,r,inner,c,(impact?.34:.12)*a);
 if(!impact){const fillR=r-(r-inner)*clamp(p);annulus(g,q.x,q.y,r,fillR, c,.20);for(const [j,rr] of FOX_RING_RADII.entries())g.lineStyle(j===i?3.5:1.7,ringColors[j],j===i?.98:.50).strokeCircle(q.x,q.y,rr);}
 else{
  const m=(r+inner)*.5,width=r-inner,rr=inner?m:r*.48,frame=fireRingBrush(inner,r),painted=frame!==null&&brush?.(frame,q.x,q.y,r*2,r*2,Math.min(1,a*1.65),p*.13,true),count=painted?(i===0?8:i===1?7:5):i===0?16:i===1?13:8,swell=clamp(p*6),height=.48+.52*swell;
  if(!painted)g.lineStyle(Math.max(4,width*.24),c,.64*a).strokeCircle(q.x,q.y,m);
  for(const rad of [r,inner].filter(x=>x>0)){g.lineStyle(6,c,.87*a).strokeCircle(q.x,q.y,rad);g.lineStyle(2.5,0xffefd1,.88*a).strokeCircle(q.x,q.y,rad);}
  for(let j=0;j<count;j++){const theta=j*TAU/count,x=q.x+Math.cos(theta)*rr,y=q.y+Math.sin(theta)*rr;
   paint?.(3,x,painted?y:y-width*.27,width*(painted?.84:1.52),width*(painted?.95:1.82)*height,clamp(a*2.2),0);
   // ink sparks remain on the actual annulus and don't obscure other layers.
   if(!painted)g.fillStyle(c,.8*a).fillTriangle(x-8,y,x,y-22*height,x+8,y);
  }
  leaves(g,q.x,q.y,r,p,18);
 }
}
function ghosts(g:G,points:any[],slot:number,orbs:any[],p:number,paint:Paint,clone:Clone,age=0){
 for(const [i,z] of points.entries())if(i!==slot)clone(z.x,z.y,160,.53+.15*p,Math.cos(orbs.find(o=>o.source===i)?.angle||0)<0);
 for(const o of orbs)if(!o.fired&&!paint(1,o.x,o.y-32,48,48,.95)){g.fillStyle(0x7354e2,.85).fillCircle(o.x,o.y-32,10);g.fillStyle(0xc8edff,.95).fillCircle(o.x,o.y-32,5);}
 const real=points[slot];if(real)rune(g,real.x,real.y+6,30,p,0xffdf9c);
}
export function foxWarning(g:G,over:G,e:any,q:any,p:number,paint:Paint,clone:Clone,ghostPaint:Paint=paint){if(q.pattern===FOX_BOSS_PATTERNS[0]){for(const h of q.shots||[]){const pt=foxShotPoint(h,0),a=h.angle;paint(h.color,pt.x-Math.cos(a)*8,pt.y-27,62,48,.7+.3*p,a);}return;}
 if(q.pattern===FOX_BOSS_PATTERNS[1]&&q.ghostVolley){ghosts(over,q.points,q.swapped?q.slot:0,q.orbs,p,ghostPaint,clone);return;}
 if(q.stage==='concentric'){fireRing(g,q,p,false);return;}
 if(q.pattern===FOX_BOSS_PATTERNS[1]){for(const [i,z] of attackZones(q).entries()){sector(g,z,p);if(i!==(q.swapped?q.slot:0)){clone(z.x,z.y,160,.42+.22*p,Math.cos(z.angle)<0);paint(2,z.x,z.y-24,95,80,.23+.14*p,z.angle);}}rune(over,e.x,e.y+6,30,p,0xffdf9c);leaves(g,e.x,e.y-24,100,p);return;}
 rune(g,q.x,q.y,184,p);
 if(q.stage==='ring'){for(const [i,z] of q.spots.entries())ring(over,z,clamp(p*1.6-i*.065));ring(g,q,p*.24);}
 else {ring(over,q,clamp((p-.65)/.35));}
}
export function foxHazardView(g:G,h:any,paint:Paint,t:number,clone?:Clone,ghostPaint:Paint=paint){
 if(h.kind==='foxGhostVolley'){if(clone)ghosts(g,h.points,h.slot,h.orbs,clamp(h.age/.65),ghostPaint,clone,h.age);return;}
 if(h.kind==='foxGhostShot'){if(!ghostPaint(1,h.x,h.y-10,48,48,.99)){g.fillStyle(0x8f72f6,.95).fillCircle(h.x,h.y-10,11);g.fillStyle(0xc9f5ff,.95).fillCircle(h.x,h.y-10,5);}return;}
 if(h.kind==='foxBossShot'){const last=foxShotPoint(h,Math.max(0,h.age-.04)),a=Math.atan2(h.y-last.y,h.x-last.x);paint(h.color,h.x-Math.cos(a)*19,h.y-Math.sin(a)*19-8,87,65,.96,a);return;}
 if(h.kind==='foxBossPillar'){ring(g,h,clamp(1-h.remaining/.8));return;}
 const a=clamp(h.ttl/.3);g.fillStyle(h.color?0x65bbff:0xff763c,.13*a).fillCircle(h.x,h.y,h.radius);paint(h.color,h.x,h.y-10,58,48,.72*a,Math.sin(t*.002+h.x)*.4-.9,true);g.lineStyle(1.2,palette[h.color],.58*a).strokeCircle(h.x,h.y,h.radius);
}
export function foxImpact(g:G,f:any,paint:Paint,clone:Clone,ghostPaint:Paint=paint,brush?:WorldPaint){const p=effectProgress(f),a=clamp(1-p);
 if(f.pattern===FOX_GHOST){ghostPaint(1,f.x,f.y-12,52*(.7+.35*p),48,clamp(a*2),0);return;}
 if(f.pattern===FOX_BOSS_PATTERNS[2]&&f.ringIndex!=null){fireRing(g,f,p,true,paint,brush);return;}
 if(f.pattern===FOX_BOSS_PATTERNS[1]){for(const [i,z] of (f.zones||[]).entries()){const d=z.radius*clamp(.22+p*2.5),dx=Math.cos(z.angle),dy=Math.sin(z.angle);if(i!==f.slot&&p<.6)clone(z.x,z.y,160,.6*a,dx<0);paint(2,z.x+dx*d,z.y+dy*d-12,132,105,.95*a,z.angle);leaves(g,z.x+dx*d,z.y+dy*d,66,p,7);}return;}
 if(f.pattern===FOX_PILLAR||f.pattern===FOX_BOSS_PATTERNS[2]){const big=f.pattern===FOX_BOSS_PATTERNS[2],r=f.radius;const swell=clamp(p*5);paint(3,f.x,f.y-r*.74,r*(big?2.5:2.3)*(.6+.4*swell),r*(big?2.8:3.5)*(.35+.65*swell),clamp(a*2.3));g.lineStyle(big?9:4,0xf95a32,.45*a).strokeCircle(f.x,f.y,r*clamp(.12+2*p));g.lineStyle(2.7,0xffdfab,.92*a).strokeCircle(f.x,f.y,r*clamp(.12+2*p));leaves(g,f.x,f.y,r,p,big?20:6);}
}
