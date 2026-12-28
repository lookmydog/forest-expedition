import {BRUSH} from './world-ink-brush.mjs';
type WorldPaint=(frame:number,x:number,y:number,w:number,h:number,alpha:number,angle?:number,ground?:boolean)=>boolean;
import type Phaser from 'phaser';
import {attackOutline} from './attack-geometry.mjs';
import {AMBER_PATTERNS,AMBER_BREAK,AMBER_BURST} from './amber-beetle.mjs';
import {effectProgress} from './vfx.mjs';
type G=Phaser.GameObjects.Graphics;
type Paint=(frame:number,x:number,y:number,w:number,h:number,alpha:number,angle?:number,ground?:boolean)=>boolean;
export const AMBER_INK_ATLAS='amber-ink-effects',AMBER_INK_CELL=256;
const cap=(p:number)=>Math.max(0,Math.min(1,p));
function circle(g:G,x:number,y:number,r:number,p:number){g.fillStyle(0xd94038,.17).fillCircle(x,y,r);g.fillStyle(0xff735c,.25).fillCircle(x,y,r*cap(p));g.lineStyle(2.5,0xff9c83,.95).strokeCircle(x,y,r);g.lineStyle(1.5,0xffc2a3,.8).strokeCircle(x,y,r*.88);}
export function amberWarning(g:G,e:any,q:any,p:number,paint:Paint){
 if(q.pattern===AMBER_PATTERNS[0]){const pts=attackOutline(q);g.fillStyle(0xce4233,.21).beginPath();pts.forEach((v:any,i:number)=>i?g.lineTo(v.x,v.y):g.moveTo(v.x,v.y));g.closePath().fillPath();g.lineStyle(3,0xff9f82,.93).strokePath();const dx=Math.cos(q.angle),dy=Math.sin(q.angle);g.lineStyle(3,0xffd5a3,.9);for(let i=60;i<q.radius;i+=100){const x=q.x+dx*i,y=q.y+dy*i;g.lineBetween(x-dx*25-dy*24,y-dy*25+dx*24,x,y);g.lineBetween(x,y,x-dx*25+dy*24,y-dy*25-dx*24);}paint(0,e.x-dx*26,e.y-dy*26-18,120,100,.45+p*.45,q.angle);return;}
 if(q.pattern===AMBER_PATTERNS[1]){for(const z of q.spots||[])circle(g,z.x,z.y,z.radius,p);paint(4,e.x,e.y-12,104,104,.55+p*.3,0,true);return;}
 circle(g,q.x,q.y,150,p);paint(4,q.x,q.y,300,300,.55,0,true);
}
export function amberMotion(g:G,e:any,paint:Paint,brush?:WorldPaint,showWarning=true){const c=e.amberCharge;if(c){const dx=Math.cos(c.angle),dy=Math.sin(c.angle);paint(0,e.x-dx*64,e.y-dy*64-12,205,175,1,c.angle);g.lineStyle(4,0xffcf73,.8).lineBetween(e.x,e.y,e.x-dx*105,e.y-dy*105);}
 const s=e.amberCocoon;if(!s)return;
 const frac=cap(s.hp/s.maxHp);paint(3,e.x,e.y-32,155,175,.97);g.lineStyle(2,0xffd26a,.9).strokeEllipse(e.x,e.y,105,56);
 for(const h of s.absorbed||[]){const p=cap(s.age/.75),x=h.x+(e.x-h.x)*p,y=h.y+(e.y-h.y)*p; if(p<1){paint(2,h.x,h.y,86,86,.9*(1-p),0,true);const dx=e.x-h.x,dy=e.y-h.y;brush?.(BRUSH.amberStream,(e.x+h.x)/2,(e.y+h.y)/2,Math.hypot(dx,dy),21,.72*(1-p),Math.atan2(dy,dx),true);g.lineStyle(2,0xffb947,.55);g.beginPath().moveTo(h.x,h.y);for(let i=1;i<=12;i++){const t=i/12,curve=Math.sin(Math.PI*t)*.14;g.lineTo(h.x+dx*t-dy*curve,h.y+dy*t+dx*curve);}g.strokePath();g.fillStyle(0xffefaa,.95).fillCircle(x,y,7);}}
 g.fillStyle(0x352318,.95).fillRect(e.x-48,e.y-103,96,7);g.fillStyle(0xffc64b,1).fillRect(e.x-47,e.y-102,94*frac,5);g.lineStyle(1,0xffebbc,.9).strokeRect(e.x-48,e.y-103,96,7);
 if(showWarning&&s.remaining<.65){g.fillStyle(0xf04c35,.08+(.65-s.remaining)*.16).fillRect(38,38,884,564);g.lineStyle(3,0xff8b63,.8).strokeRect(38,38,884,564);g.lineStyle(4,0xff7454,.8).strokeCircle(e.x,e.y,145+35*Math.sin(s.remaining*16));}
}
export function amberHazardView(g:G,h:any,paint:Paint,showWarning=true){
 if(h.kind==='amberPool'){g.fillStyle(0xb67615,.27).fillCircle(h.x,h.y,h.radius);g.lineStyle(1.5,0xf2bc4f,.8).strokeCircle(h.x,h.y,h.radius);if(!paint(2,h.x,h.y,h.radius*2.18,h.radius*2.18,1,0,true)){g.fillStyle(0xd5931e,.88).fillEllipse(h.x,h.y,h.radius*1.55,h.radius*1.05);for(let i=0;i<6;i++){const a=i*2.39996;g.fillStyle(0xe5a72d,.9).fillEllipse(h.x+Math.cos(a)*h.radius*.57,h.y+Math.sin(a)*h.radius*.42,22,12);}g.fillStyle(0xffdc84,.85).fillEllipse(h.x-9,h.y-7,25,7);}return;}
 if(h.kind==='amberFall'){const p=1-cap(h.ttl/h.total);if(showWarning)circle(g,h.x,h.y,h.radius,p);paint(1,h.x,h.y-90*(1-p)-24,95,105,1);return;}
 const r=h.radius*cap(h.age/h.life);paint(4,h.x,h.y,r*2.18,r*2.18,.95,0,true);g.lineStyle(5,0xffd887,.87).strokeCircle(h.x,h.y,r);
}
export function amberImpact(g:G,f:any,paint:Paint){if(f.soundOnly)return;const p=effectProgress(f),alpha=cap(1-p);if(f.pattern===AMBER_PATTERNS[1]){paint(5,f.x,f.y-15,110,118,alpha);return;}if(f.pattern===AMBER_PATTERNS[0]){paint(5,f.x,f.y-13,140,140,alpha);return;}if(f.pattern===AMBER_BURST||f.pattern===AMBER_BREAK){const big=f.pattern===AMBER_BURST,r=big?Math.max(180,1000*p):180;paint(5,f.x,f.y-18,r,r,alpha);if(big){for(let i=0;i<22;i++){const a=i*2.39996,d=p*(160+(i%7)*94);g.fillStyle(i%2?0xffc14a:0xffedbb,alpha).fillTriangle(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d-10,f.x+Math.cos(a)*d-7,f.y+Math.sin(a)*d+8,f.x+Math.cos(a)*d+7,f.y+Math.sin(a)*d+8);}}}}
