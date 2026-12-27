// Stage 8 authoritative attacks. The gap in the temporary cage is a real passable exit.
import {kingRayLength,kingStrip} from './phantom-king.mjs';
export const WARDEN_PATTERNS=Object.freeze(['幽冥鎖鏈','鬼火提燈陣','鎖月牢獄']);
export const WARDEN_ORB='鬼火爆裂',WARDEN_OPENING=2,WARDEN_CHAIN_SPEED=630,WARDEN_CAGE_RADIUS=124;
export const wardenPattern=p=>WARDEN_PATTERNS.includes(p)||p===WARDEN_ORB;
export const isMoonWarden=(stage,e)=>stage==='moonprison'&&e?.kind==='boss'&&!e.secretGuardian&&!e.ritualAnchor;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),TAU=Math.PI*2;
const delta=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b)),bearing=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x);
export const wardenDamageScale=p=>p===WARDEN_PATTERNS[0]?.69:p===WARDEN_ORB?.45:p===WARDEN_PATTERNS[2]?1.12:1;
export function wardenCage(e,target,free=(x,y)=>({x,y})){
 const r=WARDEN_CAGE_RADIUS,x=clamp(target.x,45,915),y=clamp(target.y,45,595);
 // Choose an accessible direction, preferably outward from the boss, but
 // never point the single gap into the map boundary.
 const preferred=bearing(e,target);
 const angles=Array.from({length:16},(_,i)=>preferred+i*TAU/16);
 const clear=angles.filter(a=>{const tx=x+Math.cos(a)*(r+32),ty=y+Math.sin(a)*(r+32);if(tx<42||tx>918||ty<42||ty>598)return false;const pt=free(tx,ty,14);return Math.hypot(pt.x-tx,pt.y-ty)<8;});
 const a=clear.length?clear.sort((a,b)=>Math.abs(delta(a,preferred))-Math.abs(delta(b,preferred)))[0]:Math.atan2(320-y,480-x);
 return {shape:'wardenCage',x,y,radius:r,angle:a,halfAngle:.60,remaining:1.88,total:1.88,pattern:WARDEN_PATTERNS[2],targetId:target.id};
}
export function wardenCageLimit(before,after,q){
 if(!q||q.shape!=='wardenCage')return after;
 const bx=before.x-q.x,by=before.y-q.y,ax=after.x-q.x,ay=after.y-q.y,bd=Math.hypot(bx,by),ad=Math.hypot(ax,ay);
 if(bd>=q.radius||ad<q.radius)return after;
 // Evaluate the actual segment's crossing angle, not its destination angle.
 const dx=ax-bx,dy=ay-by,A=dx*dx+dy*dy,B=2*(bx*dx+by*dy),C=bx*bx+by*by-q.radius*q.radius;
 const t=A>0?clamp((-B+Math.sqrt(Math.max(0,B*B-4*A*C)))/(2*A),0,1):0;
 const a=Math.atan2(by+dy*t,bx+dx*t);
 if(Math.abs(delta(a,q.angle))<=q.halfAngle)return after;
 const endAngle=Math.atan2(ay,ax);return {x:q.x+Math.cos(endAngle)*(q.radius-2),y:q.y+Math.sin(endAngle)*(q.radius-2)};
}
export function wardenTelegraph(e,target,free=(x,y)=>({x,y})){
 const n=(Math.max(1,e.pattern||1)-1)%3,a=bearing(e,target),angry=e.hp<e.maxHp*.5;
 if(n===0){const zones=(angry?[0,-.52,.52]:[-.26,.26]).map(offset=>kingStrip(e.x,e.y,a+offset,kingRayLength(e,a+offset,400),22));return {...zones[0],extra:zones.slice(1),remaining:1.18,total:1.18,pattern:WARDEN_PATTERNS[0]};}
 if(n===1){
  const count=angry?5:4,spots=Array.from({length:count},(_,i)=>free(clamp(e.x+Math.cos(a+TAU*i/count)*100,43,917),clamp(e.y+Math.sin(a+TAU*i/count)*100,62,598),12));
  return {x:e.x,y:e.y,radius:80,spots,remaining:1.24,total:1.24,pattern:WARDEN_PATTERNS[1],targetId:target.id};
 }
 return wardenCage(e,target,free);
}
export function wardenChains(e,zones){return zones.filter(z=>z.radius>0).map(z=>({...z,kind:'wardenChain',owner:e.id,pattern:WARDEN_PATTERNS[0],length:z.radius,life:z.radius/WARDEN_CHAIN_SPEED+.32,ttl:z.radius/WARDEN_CHAIN_SPEED+.32,age:0,hitIds:[]}));}
export function wardenChainReach(h,age){const flight=h.length/WARDEN_CHAIN_SPEED;return age<=flight?Math.min(h.length,age*WARDEN_CHAIN_SPEED):h.length*clamp(1-(age-flight)/.32,0,1);}
export function wardenChainZone(h,start,end){const d=Math.max(0,start*WARDEN_CHAIN_SPEED-10),to=Math.min(h.length,end*WARDEN_CHAIN_SPEED+10);return to>d?kingStrip(h.x+Math.cos(h.angle)*d,h.y+Math.sin(h.angle)*d,h.angle,to-d,h.halfWidth):null;}
export function wardenOrbs(e,q,target){return q.spots.map((p,i)=>({...p,kind:'wardenOrb',owner:e.id,pattern:WARDEN_ORB,angle:bearing(p,target)+(i%2?.85:-.85),targetId:q.targetId,radius:20,life:2.7+i*.12,ttl:2.7+i*.12,age:0,delay:i*.12,hitIds:[]}));}
export function tickWardenOrb(h,target,dt){
 const active=Math.max(0,dt-Math.max(0,h.delay||0));h.delay=Math.max(0,(h.delay||0)-dt);if(active<=0)return false;
 h.age+=active;h.ttl=Math.max(0,h.life-h.age);
 if(target){const a=bearing(h,target);h.angle+=clamp(delta(a,h.angle),-active*1.65,active*1.65);}
 h.x=clamp(h.x+Math.cos(h.angle)*116*active,40,920);h.y=clamp(h.y+Math.sin(h.angle)*116*active,40,600);
 return h.age>.4;
}
export function wardenPool(e,h){return {kind:'wardenPool',owner:e.id,x:h.x,y:h.y,radius:42,ttl:2.2};}
