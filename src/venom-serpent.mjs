// Stage 12: authoritative lanes, locked ambush, marked geysers and wave.
import {kingRayLength,kingStrip} from './phantom-king.mjs';
export const VENOM_PATTERNS=Object.freeze(['蝕骨毒液噴射','泥沼潛襲','幽毒花沼綻放']);
export const VENOM_BOLT='腐蝕毒彈',VENOM_GEYSER='紫毒間歇泉',VENOM_RUSH='毒菇狂奔',VENOM_OPENING=2,VENOM_TRACK=1.5,VENOM_LOCK=.42;
export const isVenomSerpent=(stage,e)=>stage==='toxin'&&e?.kind==='boss'&&!e.secretGuardian&&!e.ritualAnchor;
export const venomPattern=p=>VENOM_PATTERNS.includes(p)||[VENOM_BOLT,VENOM_GEYSER,VENOM_RUSH].includes(p);
export const venomHidden=e=>e?.kind==='boss'&&e.telegraph?.pattern===VENOM_PATTERNS[1];
export const venomDamageScale=p=>({[VENOM_BOLT]:.23,[VENOM_PATTERNS[1]]:.60,[VENOM_PATTERNS[2]]:.42,[VENOM_GEYSER]:.42,[VENOM_RUSH]:.40}[p]??1);
export const venomHazard=h=>['venomBolt','venomPool','venomWave'].includes(h.kind);
export const venomCasting=h=>h.kind==='venomWave'||h.kind==='venomBolt';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),angle=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x);
export function venomTelegraph(e,target,hard=false,free=(x,y)=>({x,y}),enemies=[]){
 const i=(Math.max(1,e.pattern||1)-1)%3,a=angle(e,target);
 if(i===0){
  const count=e.phase2?5:hard?4:3,reach=clamp(Math.hypot(target.x-e.x,target.y-e.y)+95,205,365);
  const lanes=Array.from({length:count},(_,j)=>{const theta=a+(j-(count-1)/2)*.32,len=kingRayLength(e,theta,reach);return {...kingStrip(e.x,e.y,theta,len,13),endX:e.x+Math.cos(theta)*len,endY:e.y+Math.sin(theta)*len,delay:j*.10};});
  return {...lanes[0],extra:lanes.slice(1),lanes,pattern:VENOM_PATTERNS[0],remaining:1.20,total:1.20};
 }
 if(i===1){const pos=free(clamp(target.x,44,916),clamp(target.y,44,596),22);return {...pos,radius:74,pattern:VENOM_PATTERNS[1],remaining:VENOM_TRACK+VENOM_LOCK,total:VENOM_TRACK+VENOM_LOCK,track:VENOM_TRACK,locked:false,fromX:e.x,fromY:e.y,targetId:target.id};}
 // Widely spaced fixed puddles: keep a dry path between them. Rotate the
 // layout relative to the boss, clamping to the same playable floor.
 const spots=[],count=hard||e.phase2?7:6;
 for(let j=0;j<count;j++){const theta=a+j*Math.PI*2/count,r=j%2?270:175,pos=free(clamp(e.x+Math.cos(theta)*r,58,902),clamp(e.y+Math.sin(theta)*r,58,582),16);if(spots.every(s=>Math.hypot(s.x-pos.x,s.y-pos.y)>105)&&Math.hypot(e.x-pos.x,e.y-pos.y)>95)spots.push({...pos,radius:55});}
 for(const [x,y] of [[170,120],[480,95],[790,120],[165,320],[795,320],[170,520],[480,545],[790,520]]){if(spots.length>=count)break;const pos=free(x,y,16);if(spots.every(s=>Math.hypot(s.x-pos.x,s.y-pos.y)>105)&&Math.hypot(e.x-pos.x,e.y-pos.y)>95)spots.push({...pos,radius:55});}
 const waveRadius=Math.max(...[[38,38],[922,38],[38,602],[922,602]].map(([x,y])=>Math.hypot(x-e.x,y-e.y)));
 const charges=enemies.filter(s=>s.hp>0&&s.kind==='poisoncap'&&!s.foxCharm&&!s.ritualAnchor).slice(0,3).map(s=>{const theta=angle(s,target),len=kingRayLength(s,theta,Math.min(255,Math.hypot(s.x-target.x,s.y-target.y)+40));return {id:s.id,...kingStrip(s.x,s.y,theta,len,21)};});
 return {...(spots[0]||{x:e.x,y:e.y,radius:55}),extra:spots.slice(1),spots,cx:e.x,cy:e.y,waveRadius,charges,pattern:VENOM_PATTERNS[2],remaining:1.85,total:1.85};
}
export function venomTrack(q,target,dt,free){
 if(q.locked)return;
 if(target&&q.track>0)Object.assign(q,free(clamp(target.x,44,916),clamp(target.y,44,596),22));
 q.track=Math.max(0,q.track-dt);if(q.track<=1e-8)q.locked=true;
}
export function venomBolts(e,q){return q.lanes.map((z,i)=>({...z,kind:'venomBolt',pattern:VENOM_BOLT,owner:e.id,originX:z.x,originY:z.y,length:z.radius,radius:13,age:0,life:z.radius/440,ttl:z.radius/440+z.delay,hitIds:[],lane:i}));}
export function venomBoltPos(h){const d=Math.min(h.length,h.age*440);return {x:h.originX+Math.cos(h.angle)*d,y:h.originY+Math.sin(h.angle)*d};}
export const venomPool=(e,h)=>({kind:'venomPool',owner:e.id,x:h.x,y:h.y,radius:31,ttl:4});
export function venomWave(e,q){return {kind:'venomWave',owner:e.id,x:q.cx,y:q.cy,radius:q.waveRadius,life:q.waveRadius/620,ttl:q.waveRadius/620,age:0,hitIds:[],pattern:VENOM_PATTERNS[2]};}
export const venomRing=(h,lo,hi)=>({x:h.x,y:h.y,inner:h.radius*clamp(lo/h.life,0,1),radius:h.radius*clamp(hi/h.life,0,1)});
export function applyVenomPoison(p,now){
 if(!(p.cleansePoison>0)){p.venomStacks=0;p.venomStackAt=0;p.mushroomPoisonDamage=0;p.poisonTick=1;}
 if(!(p.venomStackAt>now)){p.venomStacks=Math.min(3,(p.venomStacks||0)+1);p.venomStackAt=now+.8;}
 p.cleansePoison=3;p.mushroomPoisonDamage=Math.max(p.mushroomPoisonDamage||0,p.venomStacks||1);
}
