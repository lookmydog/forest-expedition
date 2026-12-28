import {BRUSH} from './world-ink-brush.mjs';
type WorldPaint=(frame:number,x:number,y:number,w:number,h:number,alpha:number,angle?:number,ground?:boolean)=>boolean;
import type Phaser from 'phaser';
import {attackOutline,attackZones} from './attack-geometry.mjs';
import {STAR_PATTERNS,STAR_METEOR,STAR_BURST,starRays,starSatellites,starLinks} from './star-crown.mjs';
import {effectProgress} from './vfx.mjs';
type G=Phaser.GameObjects.Graphics;
type Paint=(frame:number,x:number,y:number,w:number,h:number,alpha:number,angle?:number,ground?:boolean)=>boolean;
export const STAR_INK_ATLAS='star-ink-effects',STAR_INK_CELL=256;
const TAU=Math.PI*2,clamp=(p:number)=>Math.max(0,Math.min(1,p));
function beam(g:G,z:any,active:boolean,p=1,brush?:WorldPaint){
 const {x,y,radius:r,angle:a}=z,dx=Math.cos(a),dy=Math.sin(a),tx=x+dx*r,ty=y+dy*r;
 const pts=attackOutline(z);g.fillStyle(0xd9415d,active?.13:.23);g.beginPath();pts.forEach((v:any,i:number)=>i?g.lineTo(v.x,v.y):g.moveTo(v.x,v.y));g.closePath();g.fillPath();g.lineStyle(2,0xff8e9f,.8).strokePath();
 if(!active){g.lineStyle(4,0xffa9ac,.65).lineBetween(x,y,x+dx*r*p,y+dy*r*p);return;}
 if(brush?.(BRUSH.starBeam,x+dx*r*.5,y+dy*r*.5,r,z.halfWidth*2,.96,a,true)){g.lineStyle(2,0xffe4a6,.8).lineBetween(x,y,tx,ty);return;}
 for(const [w,c,o] of [[23,0xa14ae5,.24],[13,0xa75cff,.62],[7,0xffd77e,.93],[3,0xfff9d6,.99]])g.lineStyle(w,c,o).lineBetween(x,y,tx,ty);
 g.lineStyle(1.7,0xf7c4ff,.84).beginPath().moveTo(x,y);for(let k=1;k<=Math.ceil(r/13);k++){const d=Math.min(r,k*13),off=Math.sin(k*2.2+p*12)*6;g.lineTo(x+dx*d-dy*off,y+dy*d+dx*off);}g.strokePath();
}
function stars(g:G,x:number,y:number,r:number,p:number,red=false){const color=red?0xff9196:0xffde97;g.fillStyle(red?0xc73755:0x8944cc,.12).fillCircle(x,y,r);if(red)g.fillStyle(0xff5f70,.20).fillCircle(x,y,r*clamp(p));
 for(const f of [1,.91,.65])g.lineStyle(f===1?2.8:1.4,color,.80).strokeCircle(x,y,r*f);
 g.lineStyle(1.6,color,.76);for(let i=0;i<8;i++){const a=i*TAU/8,b=a+3*TAU/8;g.lineBetween(x+Math.cos(a)*r*.90,y+Math.sin(a)*r*.90,x+Math.cos(b)*r*.90,y+Math.sin(b)*r*.90);}
}
export function starWarning(g:G,e:any,q:any,p:number,paint:Paint){
 if(q.pattern===STAR_PATTERNS[0]||q.pattern===STAR_PATTERNS[2]){for(const z of attackZones(q))beam(g,z,false,p);stars(g,e.x,e.y,42,p);return;}
 if(q.pattern===STAR_PATTERNS[1]){stars(g,q.x,q.y,q.radius,p);paint(1,q.x,q.y,q.radius*2.1,q.radius*2.1,.43+p*.22,p*.4,true);for(const r of [103,137])g.lineStyle(2,0xcbb0ff,.85).strokeCircle(q.x,q.y,r);return;}
 if(q.stage==='rain'){for(const z of q.spots||[])stars(g,z.x,z.y,z.radius,p,true);return;}
 stars(g,q.x,q.y,q.radius,p,true);if(p>.70){const n=clamp((p-.70)/.30);paint(2,q.x+(1-n)*135,q.y-(1-n)*190-45,220,220,.84+n*.15);}
}
export function starHazardView(g:G,h:any,actors:any[],paint:Paint,t:number,brush?:WorldPaint,showWarning=true){
 if(h.kind==='starRay'){for(const z of starRays(h,h.age))beam(g,z,true,t,brush);stars(g,h.x,h.y,40,.6);g.lineStyle(4,0xfacb91,.6).strokeCircle(h.x,h.y,65);return;}
 if(h.kind==='starGravity'){stars(g,h.x,h.y,h.radius,0);paint(1,h.x,h.y,h.radius*2.2,h.radius*2.2,.82,h.age*.95,true);for(const r of [103,137])g.lineStyle(2,0xedd3ff,.65).strokeCircle(h.x,h.y,r);for(const s of starSatellites(h))paint(0,s.x,s.y-12,61,61,.97,s.angle*.25);return;}
 if(h.kind==='starLinks'){const owner=actors.find(e=>e.id===h.owner);if(!owner)return;const linked=actors.filter(e=>e.hp>0&&e.starLink===h.owner);for(const z of starLinks(owner,linked))beam(g,z,true,t,brush);for(const s of linked)stars(g,s.x,s.y,35,.6);return;}
 const p=clamp(1-h.ttl/.72);if(showWarning)stars(g,h.x,h.y,h.radius,p,true);if(h.ttl<=.72)paint(2,h.x+(1-p)*32,h.y-12-(1-p)*63,76,76,.94);
}
export function starImpact(g:G,f:any,paint:Paint){const p=effectProgress(f),a=clamp(1-p),r=f.radius;
 paint(3,f.x,f.y-12,r*2.15*(.7+p*.3),r*1.85*(.7+p*.3),clamp(a*1.8),0,true);
 if(f.pattern===STAR_PATTERNS[3])paint(2,f.x+18,f.y-56,180,180,clamp(a*2));
 for(const [w,c] of [[9,0xb88bed],[3,0xffe5b0]])g.lineStyle(w,c,a*.88).strokeCircle(f.x,f.y,r*clamp(.2+p*1.35));
}
