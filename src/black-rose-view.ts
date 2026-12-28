import type Phaser from 'phaser';
import {attackOutline} from './attack-geometry.mjs';
import {ROSE_PATTERNS,ROSE_RETURN,ROSE_FEATHER,ROSE_MARK_LOCK,roseSweepZone} from './black-rose.mjs';
import {effectProgress} from './vfx.mjs';
type G=Phaser.GameObjects.Graphics;type Paint=(frame:number,x:number,y:number,w:number,h:number,alpha:number,angle?:number,ground?:boolean)=>boolean;
export const ROSE_INK_ATLAS='rose-ink-effects',ROSE_INK_CELL=256;
const cap=(p:number)=>Math.max(0,Math.min(1,p)),TAU=Math.PI*2;
function circle(g:G,x:number,y:number,r:number,p:number){g.fillStyle(0xc63c56,.15).fillCircle(x,y,r);g.fillStyle(0xff506f,.22).fillCircle(x,y,r*cap(p));g.lineStyle(2.5,0xff829a,.95).strokeCircle(x,y,r);g.lineStyle(1.3,0xffb0b9,.68).strokeCircle(x,y,r*.87);}
function sector(g:G,z:any,p:number){for(const [r,alpha] of [[z.radius,.16],[z.radius*cap(p),.22]]){const pts=attackOutline({...z,radius:r});g.fillStyle(0xe23d58,alpha).beginPath();pts.forEach((v:any,i:number)=>i?g.lineTo(v.x,v.y):g.moveTo(v.x,v.y));g.closePath().fillPath();if(r===z.radius)g.lineStyle(3,0xff8ca0,.96).strokePath();}}
function petals(g:G,x:number,y:number,r:number,p:number){for(let i=0;i<12;i++){const a=i*2.39996+p*3,d=r*(.4+.58*((i*19%41)/41));g.fillStyle(i%3?0xb83557:0xff99a9,.82).fillEllipse(x+Math.cos(a)*d,y+Math.sin(a)*d-15*Math.sin(a+p*4),6+i%4,3+i%2);}}
// Bounded additive-looking glow around the rotating crown, below actors.
function crownGlow(g:G,x:number,y:number,r:number,p:number,opacity=1){for(let i=0;i<18;i++){const a=i*TAU/18+p,d=r+(i%3-1)*11+Math.sin(p*2+i)*6,px=x+Math.cos(a)*d,py=y+Math.sin(a)*d;const twinkle=.52+.48*Math.sin(p*3+i*2.4)**2,alpha=opacity*twinkle;g.fillStyle(i%3?0xff527f:0xffbd72,.15*alpha).fillCircle(px,py,9+i%3);g.fillStyle(i%3?0xff9cae:0xffdba2,.48*alpha).fillCircle(px,py,4+i%2);g.fillStyle(0xfff3cf,.92*alpha).fillCircle(px,py,1.8+i%2);}}
export function roseWarning(g:G,e:any,q:any,p:number,paint:Paint){
 if(q.pattern===ROSE_PATTERNS[0]||q.pattern===ROSE_RETURN){sector(g,q,p);paint(0,e.x+Math.cos(q.angle)*85,e.y+Math.sin(q.angle)*85-5,150,145,.36+p*.39,q.angle+Math.PI,true);return;}
 if(q.pattern===ROSE_PATTERNS[1]){for(const s of q.spots||[])circle(g,s.x,s.y,s.radius,p);petals(g,e.x,e.y-45,110,p);return;}
 if(q.pattern===ROSE_PATTERNS[2]){circle(g,q.x,q.y,q.radius,q.locked?cap(1-q.remaining/(q.lockDuration||1.7)):.20);const r=60+65*p;paint(2,q.x,q.y-r*.18,r,r,.95,0,true);petals(g,q.x,q.y,q.radius*.77,p);return;}
 paint(4,e.x,e.y,460,460,.36+p*.30,p*2,true);g.lineStyle(2.5,0xffcf8a,.84).strokeCircle(e.x,e.y,108+70*p);petals(g,e.x,e.y,210,p);crownGlow(g,e.x,e.y,237,p*2,.9);
}
export function roseHazardView(g:G,h:any,paint:Paint,showWarning=true){
 if(h.kind==='roseMark'){const p=cap(h.ttl/(h.total||3));if(showWarning){g.fillStyle(0x751c39,.25*p).fillCircle(h.x,h.y,h.radius);g.lineStyle(2,0xdd6387,.8).strokeCircle(h.x,h.y,h.radius);}paint(3,h.x,h.y,h.radius*1.8,h.radius*1.8,.32+.22*p,0,true);petals(g,h.x,h.y,h.radius*.85,(1-p)*2);return;}
 if(h.kind==='roseSweep'){
  const p=cap(h.age/h.life),z=roseSweepZone(h,Math.max(0,h.age-.13),h.age),a=z.angle,d=h.radius*.68;
  sector(g,{...z,halfAngle:Math.max(z.halfAngle,.06)},1);
  paint(0,h.x+Math.cos(a)*d,h.y+Math.sin(a)*d-8,155,155,1,a+Math.PI,true);petals(g,h.x+Math.cos(a)*d,h.y+Math.sin(a)*d,72,p);return;
 }
 if(h.kind==='roseRain'){const p=1-cap(h.ttl/h.total);if(showWarning)circle(g,h.x,h.y,h.radius,p);paint(1,h.x,h.y-105*(1-p)-15,94,108,1,0,true);return;}
 if(h.delay>0)return;
 // Each projectile has an always-visible vector core; painted feather budget is bounded.
 const a=h.angle,dx=h.dx,dy=h.dy,x=h.x,y=h.y;
 g.lineStyle(5,0xba3150,.8).lineBetween(x-dx*24,y-dy*24,x,y);
 g.fillStyle(0xff667e,.95).fillTriangle(x+dx*13,y+dy*13,x-dx*11-dy*8,y-dy*11+dx*8,x-dx*11+dy*8,y-dy*11-dx*8);
 g.lineStyle(2,0xffdfba,.9).lineBetween(x-dx*10,y-dy*10,x+dx*11,y+dy*11);
 paint(5,x-dx*10,y-dy*10,63,47,.95,a,true);
}
export function roseMotion(g:G,e:any,paint:Paint,t:number){
 if(e.roseActive===ROSE_PATTERNS[3]||e.roseHaste>0){const p=t*.001;paint(4,e.x,e.y,400,400,e.roseActive===ROSE_PATTERNS[3]?.68:.35,p,true);petals(g,e.x,e.y,192,p);crownGlow(g,e.x,e.y,211,p,e.roseActive===ROSE_PATTERNS[3]?1:.55);if(e.roseHaste>0)g.lineStyle(2,0xffc778,.9).strokeEllipse(e.x,e.y+5,100,35);}
}
export function roseImpact(g:G,f:any,paint:Paint){if(f.soundOnly)return;const p=effectProgress(f),a=cap(1-p);if(f.pattern===ROSE_PATTERNS[1]){paint(3,f.x,f.y-12,115,100,a*.9,0,true);petals(g,f.x,f.y,f.radius,p);}else if(f.pattern===ROSE_PATTERNS[2]){paint(3,f.x,f.y-28,f.radius*2.4,f.radius*2.4,Math.min(1,a*1.6),0,true);petals(g,f.x,f.y,f.radius,p);g.lineStyle(3,0xff9fae,.8*a).strokeCircle(f.x,f.y,f.radius);}}
