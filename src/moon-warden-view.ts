import {BRUSH} from './world-ink-brush.mjs';
type WorldPaint=(frame:number,x:number,y:number,w:number,h:number,alpha:number,angle?:number,ground?:boolean)=>boolean;
import type Phaser from 'phaser';
import {attackOutline,attackZones} from './attack-geometry.mjs';
import {WARDEN_PATTERNS,WARDEN_ORB,wardenChainReach} from './moon-warden.mjs';
import {effectProgress} from './vfx.mjs';
type G=Phaser.GameObjects.Graphics;
type Paint=(frame:number,x:number,y:number,w:number,h:number,alpha:number,angle?:number,ground?:boolean)=>boolean;
const TAU=2*Math.PI,clamp=(p:number)=>Math.max(0,Math.min(1,p));
export const WARDEN_INK_ATLAS='warden-ink-effects',WARDEN_INK_CELL=256;
function link(g:G,x:number,y:number,a:number,scale=1,warning=false,opacity=1){
 // Vector interlocked chain silhouette with alternating link planes.
 const c=warning?0xff9999:0xb8a0e6,dark=warning?0x733c55:0x3b224a;
 for(const [width,color,alpha] of [[4.5,dark,.95],[2,c,.88]]){g.lineStyle(width*scale,color,alpha*opacity);g.beginPath();for(let i=0;i<=14;i++){const t=TAU*i/14,px=Math.cos(t)*7*scale,py=Math.sin(t)*3.9*scale,xx=x+Math.cos(a)*px-Math.sin(a)*py,yy=y+Math.sin(a)*px+Math.cos(a)*py;if(i)g.lineTo(xx,yy);else g.moveTo(xx,yy);}g.closePath();g.strokePath();}
}
function chain(g:G,x:number,y:number,tx:number,ty:number,warning=false,opacity=1){const d=Math.hypot(tx-x,ty-y),a=Math.atan2(ty-y,tx-x);for(let i=8,j=0;i<d;i+=11,j++)link(g,x+Math.cos(a)*i,y+Math.sin(a)*i,a+(j%2?.12:-.12),j%2?.77:1,warning,opacity);}
function strip(g:G,z:any,p:number){const poly=(r:number,fill:boolean)=>{const pts=attackOutline({...z,radius:r});g.beginPath();pts.forEach((pt:any,i:number)=>i?g.lineTo(pt.x,pt.y):g.moveTo(pt.x,pt.y));g.closePath();if(fill)g.fillPath();else g.strokePath();};g.fillStyle(0xc6324f,.19);poly(z.radius,true);g.fillStyle(0xf86c80,.27);poly(z.radius*clamp(p),true);g.lineStyle(4,0x77273f,.68);poly(z.radius,false);g.lineStyle(2,0xff8a90,.95);poly(z.radius,false);chain(g,z.x,z.y,z.x+Math.cos(z.angle)*z.radius,z.y+Math.sin(z.angle)*z.radius,true,.74);}
function sigil(g:G,x:number,y:number,r:number,p:number,c=0x8deaff){g.fillStyle(c,.07+.10*p).fillCircle(x,y,r);for(const k of [1,.84,.54])g.lineStyle(k===1?2.5:1.3,c,.84).strokeCircle(x,y,r*k);for(let i=0;i<8;i++){const a=i*TAU/8,b=a+TAU*3/8;g.lineStyle(1.15,c,.65).lineBetween(x+Math.cos(a)*r*.83,y+Math.sin(a)*r*.83,x+Math.cos(b)*r*.83,y+Math.sin(b)*r*.83);}}
function moonCage(g:G,q:any,p:number,breaking=false){const {x,y,radius:r,angle:a,halfAngle:gap}=q,fade=breaking?clamp(1-p):1;
 g.fillStyle(0xcd344d,.18*fade).fillCircle(x,y,r);
 if(!breaking){g.fillStyle(0xff5369,.28).fillCircle(x,y,r*clamp(p));}
 sigil(g,x,y,r*.87,p,0xffa3a3);
 const height=breaking?40*(1-p):Math.min(40,14+p*48),start=a+gap,end=a+TAU-gap,n=42;
 for(let i=0;i<=n;i++){const t=start+(end-start)*i/n,xx=x+Math.cos(t)*r,yy=y+Math.sin(t)*r;
  if(i%4===0){g.lineStyle(2.5,0x442c5c,.9*fade).lineBetween(xx,yy,xx,yy-height);for(let h=3;h<height;h+=10)link(g,xx,yy-h,Math.PI/2,.82,false,fade);}
  link(g,xx,yy,t+Math.PI/2,.99,false,fade);link(g,xx,yy-height,t+Math.PI/2,.99,false,fade);
 }
 if(!breaking){const dx=Math.cos(a),dy=Math.sin(a);g.lineStyle(4,0x98ffd2,.95).beginPath().moveTo(x+dx*(r-31)+dy*14,y+dy*(r-31)-dx*14).lineTo(x+dx*(r+10),y+dy*(r+10)).lineTo(x+dx*(r-31)-dy*14,y+dy*(r-31)+dx*14).strokePath();g.lineStyle(2.3,0xffe6a4,.95).beginPath().arc(x,y,r,a-gap,a+gap,false).strokePath();}
}
export function wardenWarning(g:G,over:G,e:any,q:any,p:number,paint:Paint){
 if(q.pattern===WARDEN_PATTERNS[0]){for(const z of attackZones(q))strip(g,z,p);return;}
 if(q.pattern===WARDEN_PATTERNS[1]){sigil(g,e.x,e.y,80,p);for(const [i,z] of (q.spots||[]).entries()){sigil(g,z.x,z.y,32,p);paint(1,z.x,z.y-24,55,55,.46+.5*p,-Math.PI/2);}return;}
 moonCage(g,q,p);
}
export function wardenHazard(g:G,h:any,paint:Paint,t:number,brush?:WorldPaint){
 if(h.kind==='wardenChain'){const a=h.angle,r=wardenChainReach(h,h.age),dx=Math.cos(a),dy=Math.sin(a),tx=h.x+dx*r,ty=h.y+dy*r;
  g.lineStyle(7,0x7654b7,.25).lineBetween(h.x,h.y,tx,ty);const n=Math.max(1,Math.min(6,Math.ceil(r/78)));let all=true;for(let i=0;i<n;i++){const d=(i+.5)*r/n;all=!!brush?.(BRUSH.chain,h.x+dx*d,h.y+dy*d,r/n,22,.95,a,true)&&all;}if(!all)chain(g,h.x,h.y,tx,ty);paint(0,tx-dx*17,ty-dy*17,75,47,.94,a);return;}
 if(h.kind==='wardenOrb'){if(h.delay>0){sigil(g,h.x,h.y,27,.6);return;}const a=h.angle;paint(1,h.x-Math.cos(a)*13,h.y-10-Math.sin(a)*13,73,60,.99,a);g.lineStyle(1.4,0x7ed9fa,.56).strokeCircle(h.x,h.y,h.radius);return;}
 const a=clamp(h.ttl/.35);g.fillStyle(0x6bb6f5,.22*a).fillCircle(h.x,h.y,h.radius);paint(2,h.x,h.y-9,h.radius*2.2,h.radius*1.7,.66*a,0,true);g.lineStyle(2,0x9bedff,.66*a).strokeCircle(h.x,h.y,h.radius);
}
export function wardenImpact(g:G,f:any,paint:Paint,brush?:WorldPaint){const p=effectProgress(f),a=clamp(1-p);
 if(f.kind==='wardenTether'){const dx=f.x-f.fromX,dy=f.y-f.fromY,r=Math.hypot(dx,dy),angle=Math.atan2(dy,dx),n=Math.max(1,Math.min(5,Math.ceil(r/70)));let all=true;for(let i=0;i<n;i++){const t=(i+.5)/n;all=!!brush?.(BRUSH.chain,f.fromX+dx*t,f.fromY+dy*t,r/n,20,a,angle,true)&&all;}if(!all)chain(g,f.fromX,f.fromY,f.x,f.y,false,a);return;}
 if(f.pattern===WARDEN_PATTERNS[1]){sigil(g,f.x,f.y,80,a);return;}
 if(f.pattern===WARDEN_ORB){paint(2,f.x,f.y-14,105*(.7+.3*p),90*(.6+.4*p),clamp(a*2));g.lineStyle(3,0xa2e9ff,.87*a).strokeCircle(f.x,f.y,f.radius*clamp(p*2));return;}
 if(f.pattern===WARDEN_PATTERNS[2]){
  moonCage(g,f,p,true);
  const r=f.radius;
  // Beam extends upward, not a solid full-screen overlay. All damage is within marked circle.
  paint(3,f.x,f.y-r*1.20,r*2.35,r*3.10,clamp(a*1.7));
  g.lineStyle(12,0xd6a6ff,.40*a).strokeCircle(f.x,f.y,r*clamp(.25+p*1.7));g.lineStyle(3.5,0xffedbb,.94*a).strokeCircle(f.x,f.y,r*clamp(.25+p*1.7));
  for(let i=0;i<12;i++){const t=i*TAU/12,d=r*clamp(p*1.6),x=f.x+Math.cos(t)*d,y=f.y+Math.sin(t)*d;link(g,x,y,t+.8,1,false,a);g.fillStyle(0xffe6a0,.86*a).fillTriangle(x-4,y,x,y-7,x+4,y);}
 }
}
