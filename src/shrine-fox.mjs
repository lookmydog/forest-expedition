// Stage five: serialized, authoritative raid phases, shared by story and LAN.
export const FOX_BOSS_PATTERNS=Object.freeze(['狐火亂舞','楓影魅惑','九尾天火祭']);
export const FOX_GHOST='幻影鬼火',FOX_RING_RADII=Object.freeze([455,300,145]),FOX_RING_TIMES=Object.freeze([.88,.58,.55]);
export const FOX_PILLAR='九尾天火祭・炎柱',FOX_OPENING=2,FOX_SHOT_LIFE=1.65;
export const foxBossPattern=p=>FOX_BOSS_PATTERNS.includes(p)||p===FOX_PILLAR||p===FOX_GHOST;
export const isShrineFox=(stage,e)=>stage==='shrine'&&e?.kind==='boss'&&!e.secretGuardian&&!e.ritualAnchor;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),TAU=2*Math.PI;
const angle=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x);
const circle=(x,y,r)=>({x,y,radius:r});
const sector=(p,target)=>({...p,shape:'sector',angle:angle(p,target),halfAngle:.52,radius:200});
export const foxBossScale=p=>p===FOX_BOSS_PATTERNS[0]?.43:p===FOX_BOSS_PATTERNS[1]?.64:p===FOX_GHOST?.36:p===FOX_PILLAR?.55:p===FOX_BOSS_PATTERNS[2]?.83:1;
export function foxShotPoint(h,t){
 const u=clamp(t/h.life,0,1),a=h.angle+h.curve*u+(h.steer||0)*u,dist=28+h.distance*u;
 return {x:h.originX+Math.cos(a)*dist,y:h.originY+Math.sin(a)*dist};
}
export function foxShotPlans(e,target){
 // Aim at the locked player bearing; gentle convergence keeps the paths
 // predictable. Alternating curves form an interleaved expanding spiral.
 const a=angle(e,target),n=e.hp<e.maxHp*.5?10:8,dist=clamp(Math.hypot(e.x-target.x,e.y-target.y)+110,230,355);
 return Array.from({length:n},(_,i)=>({kind:'foxBossShot',owner:e.id,pattern:FOX_BOSS_PATTERNS[0],originX:e.x,originY:e.y,angle:a+TAU*i/n,aim:a,targetId:target.id,steer:0,curve:(i%2?-.62:.62),distance:dist,radius:18,life:FOX_SHOT_LIFE,ttl:FOX_SHOT_LIFE,age:0,color:i%2,hitIds:[]}));
}
export function foxRing(x,y,index=0){
 const radius=FOX_RING_RADII[index],inner=FOX_RING_RADII[index+1]||0,total=FOX_RING_TIMES[index];
 return {x,y,radius,inner,pattern:FOX_BOSS_PATTERNS[2],stage:'concentric',ringIndex:index,remaining:total,total};
}
export function foxFestival(e,target,free){return foxRing(e.x,e.y,0);}
export const foxNextRing=q=>q.ringIndex<2?foxRing(q.x,q.y,q.ringIndex+1):null;
export function foxGhostOrbs(points,target){return points.flatMap((p,i)=>{
 const a=angle(p,target),dx=Math.cos(a),dy=Math.sin(a);
 return Array.from({length:3},(_,j)=>({x:p.x-dx*40-dy*(j-1)*25,y:p.y-dy*40+dx*(j-1)*25,angle:a,delay:j*.28,source:i,orb:j}));
 });}
export function foxGhostVolley(e,q,target){return {kind:'foxGhostVolley',owner:e.id,pattern:FOX_BOSS_PATTERNS[1],x:e.x,y:e.y,points:q.points,slot:q.slot,orbs:(q.orbs||foxGhostOrbs(q.points,target)).map(o=>({...o})),age:0,ttl:1.02,life:1.02,targetId:q.targetId};}
export function foxGhostShot(e,o,target){const a=angle(o,target);return {...o,kind:'foxGhostShot',owner:e.id,pattern:FOX_GHOST,angle:a,age:0,ttl:2.15,life:2.15,radius:14,targetId:target.id,hitIds:[]};}
export function tickFoxGhost(h,target,dt){if(target?.hp>0){const desired=angle(h,target),d=Math.atan2(Math.sin(desired-h.angle),Math.cos(desired-h.angle));h.angle+=clamp(d,-2.15*dt,2.15*dt);}
 h.age+=dt;h.ttl=Math.max(0,h.life-h.age);h.x+=Math.cos(h.angle)*225*dt;h.y+=Math.sin(h.angle)*225*dt;}
export function foxTelegraph(e,target,free=(x,y)=>({x,y})){
 const n=(Math.max(1,e.pattern||1)-1)%3,a=angle(e,target);
 if(n===0)return {...circle(e.x,e.y,28),pattern:FOX_BOSS_PATTERNS[0],angle:a,shots:foxShotPlans(e,target),remaining:1.18,total:1.18,targetId:target.id};
 if(n===1){
  const dx=-Math.sin(a)*112,dy=Math.cos(a)*112;
  const points=[{x:e.x,y:e.y},free(clamp(e.x+dx,42,918),clamp(e.y+dy,100,600),26),free(clamp(e.x-dx,42,918),clamp(e.y-dy,100,600),26)];
  const slot=e.pattern%2?1:2;
  return {...circle(e.x,e.y,28),pattern:FOX_BOSS_PATTERNS[1],points,slot,swapped:false,ghostVolley:true,orbs:foxGhostOrbs(points,target),remaining:.86,total:.86,targetId:target.id};
 }
 return foxFestival(e,target,free);
}
export function foxSwap(e,q){if(q.pattern!==FOX_BOSS_PATTERNS[1]||q.swapped||q.remaining>q.total*.48)return false;const p=q.points[q.slot];e.x=p.x;e.y=p.y;q.swapped=true;return true;}
export function foxFestivalHazards(e,q){
 // All nine outer positions are announced; only the next circle detonates.
 return q.spots.map((p,i)=>({...p,kind:'foxBossPillar',owner:e.id,pattern:FOX_PILLAR,delay:i*.20+.12,remaining:i*.20+.12,ttl:i*.20+.12,order:i,color:i%2}));
}
export function foxCenter(q){return {...circle(q.centerX,q.centerY,116),pattern:FOX_BOSS_PATTERNS[2],stage:'center',spots:q.spots,remaining:2.88,total:2.88,targetId:q.targetId,centerX:q.centerX,centerY:q.centerY};}

export function steerFoxShot(h,target,dt){
 if(!target||!(target.hp>0))return;
 const desired=clamp(Math.atan2(Math.sin(angle({x:h.originX,y:h.originY},target)-h.aim),Math.cos(angle({x:h.originX,y:h.originY},target)-h.aim)),-.16,.16);
 h.steer=clamp((h.steer||0)+clamp(desired-(h.steer||0),-dt*.13,dt*.13),-.16,.16);
}
