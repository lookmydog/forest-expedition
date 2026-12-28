import {BRUSH} from './world-ink-brush.mjs';
type WorldPaint=(frame:number,x:number,y:number,w:number,h:number,alpha:number,angle?:number,ground?:boolean)=>boolean;
import type Phaser from 'phaser';
import {attackOutline} from './attack-geometry.mjs';
import {ROOT_PATTERNS,ROOT_SPORE,rootFissurePose} from './ancient-root.mjs';
import {effectProgress} from './vfx.mjs';
type G=Phaser.GameObjects.Graphics;type Paint=(frame:number,x:number,y:number,w:number,h:number,alpha:number,angle?:number,ground?:boolean)=>boolean;
export const ROOT_INK_ATLAS='root-ink-effects',ROOT_INK_CELL=256;
const cap=(p:number)=>Math.max(0,Math.min(1,p)),TAU=Math.PI*2;
function sector(g:G,z:any,p:number){
 for(const [r,alpha] of [[z.radius,.17],[z.radius*cap(p),.24]]){const pts=attackOutline({...z,radius:r});g.fillStyle(0xc84538,alpha).beginPath();pts.forEach((a:any,i:number)=>i?g.lineTo(a.x,a.y):g.moveTo(a.x,a.y));g.closePath().fillPath();if(r===z.radius)g.lineStyle(2.5,0xff9a77,.94).strokePath();}
}
function spores(g:G,x:number,y:number,r:number,p:number){for(let i=0;i<9;i++){const theta=i*2.39996,d=r*(.4+.6*((i*19%41)/41));g.fillStyle(i%2?0xbff57f:0xf1ffc0,.83).fillCircle(x+Math.cos(theta)*d,y+Math.sin(theta)*d-20-p*35,2+i%3);}}
export function rootWarning(g:G,e:any,q:any,p:number,paint:Paint){
 if(q.pattern===ROOT_PATTERNS[0]){for(const z of q.sectors||[])sector(g,z,p);g.fillStyle(0xdb7948,.55).fillEllipse(e.x,e.y+6,68,26);return;}
 if(q.pattern===ROOT_PATTERNS[1]){paint(1,e.x,e.y-73,150,145,.84,0,true);for(const s of q.spots||[]){g.fillStyle(0x94ca66,.18).fillCircle(s.x,s.y,s.radius);g.lineStyle(2,0xc3f99a,.9).strokeCircle(s.x,s.y,s.radius);g.lineStyle(1,0xd8f5b2,.8).strokeCircle(s.x,s.y,s.radius*.75);for(let i=0;i<6;i++){const a=i*TAU/6;g.lineBetween(s.x+Math.cos(a)*s.radius*.72,s.y+Math.sin(a)*s.radius*.72,s.x+Math.cos(a)*s.radius,s.y+Math.sin(a)*s.radius);}spores(g,s.x,s.y,s.radius,p);}return;}
 const r=q.radius;g.fillStyle(0xb4a35f,.10).fillCircle(q.x,q.y,r);g.lineStyle(2.5,0xffcb7b,.88).strokeCircle(q.x,q.y,r);g.lineStyle(2,0xff9a65,.65).strokeCircle(q.x,q.y,r*cap(p));
 paint(4,q.x,q.y,r*1.9,r*1.9,.48+p*.20,-p*4,true);paint(4,e.x,e.y-8,145,145,.82,-p*7,true);
 for(let i=0;i<10;i++){const a=i*2.39996+p*3,d=r*(1-p*.86)*(.65+i%3*.12);g.fillStyle(i%3?0xb1c86b:0xffd084,.8).fillEllipse(q.x+Math.cos(a)*d,q.y+Math.sin(a)*d,10,5);}
}
export function rootHazardView(g:G,h:any,paint:Paint,brush?:WorldPaint){
 if(h.kind==='rootSpore'){if(brush?.(BRUSH.spore,h.x-h.dx*10,h.y-h.dy*10,48,23,.98,h.angle+Math.PI,true))return;g.fillStyle(0x9cf55a,.34).fillCircle(h.x,h.y,17);g.fillStyle(0xf1ffc1,.97).fillCircle(h.x,h.y,6);g.lineStyle(3,0x8bba55,.8).lineBetween(h.x,h.y,h.x-h.dx*22,h.y-h.dy*22);return;}
 const p=cap(h.age/h.life),r=h.radius*p;
 if(h.kind==='rootFissure'){const pose=rootFissurePose(h,h.age),r=pose.radius;for(const base of h.sectors||[]){const z={...base,angle:base.angle+pose.turn};sector(g,{...z,radius:r},1);const d=r*.51;for(const off of [-.63,.63]){const a=z.angle+z.halfAngle*off,x=z.x+Math.cos(a)*d,y=z.y+Math.sin(a)*d;paint(0,x,y-8,Math.max(55,r*1.2),Math.max(50,r*.82),.99,a,true);g.lineStyle(3,0xe77d48,.82).lineBetween(z.x,z.y,x,y);}}return;}
 paint(5,h.x,h.y,r*2.23,r*2.23,1,0,true);g.lineStyle(7,0xd4a75b,.65).strokeCircle(h.x,h.y,r);g.lineStyle(2,0xffe0a0,.96).strokeCircle(h.x,h.y,r);
}
export function rootImpact(g:G,f:any,paint:Paint){if(f.soundOnly)return;const p=effectProgress(f),alpha=cap(1-p);if(f.pattern===ROOT_PATTERNS[1]){paint(1,f.x,f.y-40,95,95,alpha,0,true);spores(g,f.x,f.y,32,p);}else if(f.pattern===ROOT_SPORE){paint(1,f.x,f.y-12,52,52,alpha,0,true);}}
export function rootHealView(g:G,f:any,paint:Paint,brush?:WorldPaint){const p=effectProgress(f),dx=f.x-f.fromX,dy=f.y-f.fromY;if(!brush?.(BRUSH.healStream,(f.x+f.fromX)/2,(f.y+f.fromY)/2,Math.hypot(dx,dy),20,.85*(1-p),Math.atan2(dy,dx),true))g.lineStyle(4,0xace57a,.85*(1-p)).lineBetween(f.fromX,f.fromY,f.x,f.y);paint(1,f.x,f.y-10,80,80,1-p,0,true);spores(g,f.x,f.y,35,p);}
