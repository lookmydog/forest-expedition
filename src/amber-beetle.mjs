// Stage 13: authoritative segmented charges, resin pools, breakable cocoon.
import {kingRayLength,kingStrip} from './phantom-king.mjs';
export const AMBER_PATTERNS=Object.freeze(['連環巨角突進','凝珀花雨','琥珀聖繭・碎晶天劫']);
export const AMBER_PULSE='琥珀震波',AMBER_BURST='碎晶天劫',AMBER_BREAK='聖繭破碎',AMBER_OPENING=3;
export const isAmberBeetle=(stage,e)=>stage==='pollen'&&e?.kind==='boss'&&!e.secretGuardian&&!e.ritualAnchor;
export const amberPattern=p=>AMBER_PATTERNS.includes(p)||[AMBER_PULSE,AMBER_BURST,AMBER_BREAK].includes(p);
export const amberDamageScale=p=>({[AMBER_PATTERNS[0]]:.63,[AMBER_PATTERNS[1]]:.32,[AMBER_PULSE]:.23,[AMBER_BURST]:.95}[p]??1);
export const amberHazard=h=>['amberFall','amberPool','amberPulse'].includes(h.kind);
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
export function amberChargeWarning(e,target,count,segment=1){
 let angle=Math.atan2(target.y-e.y,target.x-e.x),length=kingRayLength(e,angle,1200);
 if(length<65){angle=Math.atan2(320-e.y,480-e.x);length=kingRayLength(e,angle,1200);}
 const total=segment===1?1.12:.5;
 return {...kingStrip(e.x,e.y,angle,length,68),pattern:AMBER_PATTERNS[0],count,segment,remaining:total,total,targetId:target.id};
}
export function amberTelegraph(e,target,hard,free,enemies){
 const i=(Math.max(1,e.pattern||1)-1)%3;
 if(i===0)return amberChargeWarning(e,target,hard||e.phase2?4:3);
 if(i===1){
  const spots=[],a=Math.atan2(target.y-e.y,target.x-e.x),count=hard||e.phase2?6:5;
  const add=(x,y)=>{const p=free(clamp(x,60,900),clamp(y,60,580),16);if(spots.every(s=>Math.hypot(s.x-p.x,s.y-p.y)>88))spots.push({...p,radius:44});};
  add(target.x,target.y);for(let j=0;j<10&&spots.length<count;j++){const t=a+j*2.39996;add(target.x+Math.cos(t)*(100+(j%2)*50),target.y+Math.sin(t)*(100+(j%2)*50));}
  for(const [x,y] of [[160,120],[480,90],[800,120],[160,510],[800,510]])if(spots.length<count)add(x,y);
  return {...spots[0],extra:spots.slice(1),spots,pattern:AMBER_PATTERNS[1],remaining:1.08,total:1.08,beetles:enemies.filter(s=>s.kind==='amber_beetle'&&s.hp>0).map(s=>s.id)};
 }
 return {x:480,y:320,radius:150,pattern:AMBER_PATTERNS[2],remaining:.65,total:.65,fromX:e.x,fromY:e.y};
}
export function amberFalls(e,q){return q.spots.map((s,i)=>({...s,kind:'amberFall',owner:e.id,ttl:.32+i*.16,total:.32+i*.16}));}
export function amberPool(e,h){return {kind:'amberPool',owner:e.id,x:h.x,y:h.y,radius:h.radius,ttl:12};}
export function amberCocoon(e,players,pools){
 const count=Math.min(6,pools.length),duration=Math.max(2.8,4-count*.20);
 // Small timed barrier based on boss health, capped for support builds.
 const max=Math.max(36,Math.min(110*Math.max(1,players),Math.round(e.maxHp*.055)));
 return {hp:max,maxHp:max,total:duration,remaining:duration,pulse:1,absorbed:pools.slice(0,6).map(h=>({x:h.x,y:h.y})),age:0};
}
export function amberShieldHit(e,damage){
 if(!e.amberCocoon)return null;
 const s=e.amberCocoon,before=s.hp;s.hp=Math.max(0,s.hp-Math.max(0,damage));return before-s.hp;
}
export function amberPulse(e){return {kind:'amberPulse',owner:e.id,x:e.x,y:e.y,radius:190,life:.58,age:0,ttl:.58,hitIds:[]};}
export function amberRing(h,lo,hi){return {x:h.x,y:h.y,inner:h.radius*clamp(lo/h.life,0,1),radius:h.radius*clamp(hi/h.life,0,1)};}
