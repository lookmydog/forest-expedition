// Stage five: serialized, authoritative raid phases, shared by story and LAN.
export const FOX_BOSS_PATTERNS=Object.freeze(['狐火亂舞','楓影魅惑','九尾天火祭']);
export const FOX_PILLAR='九尾天火祭・炎柱',FOX_OPENING=2,FOX_SHOT_LIFE=1.65;
export const foxBossPattern=p=>FOX_BOSS_PATTERNS.includes(p)||p===FOX_PILLAR;
export const isShrineFox=(stage,e)=>stage==='shrine'&&e?.kind==='boss'&&!e.secretGuardian&&!e.ritualAnchor;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),TAU=2*Math.PI;
const angle=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x);
const circle=(x,y,r)=>({x,y,radius:r});
const sector=(p,target)=>({...p,shape:'sector',angle:angle(p,target),halfAngle:.52,radius:200});
export const foxBossScale=p=>p===FOX_BOSS_PATTERNS[0]?.46:p===FOX_BOSS_PATTERNS[1]?.64:p===FOX_PILLAR?.55:p===FOX_BOSS_PATTERNS[2]?.92:1;
export function foxShotPoint(h,t){
 const u=clamp(t/h.life,0,1),a=h.angle+h.curve*u+(h.steer||0)*u,dist=28+h.distance*u;
 return {x:h.originX+Math.cos(a)*dist,y:h.originY+Math.sin(a)*dist};
}
export function foxShotPlans(e,target){
 // Aim at the locked player bearing; gentle convergence keeps the paths
 // predictable. Alternating curves form an interleaved expanding spiral.
 const a=angle(e,target),n=e.hp<e.maxHp*.5?8:6,dist=clamp(Math.hypot(e.x-target.x,e.y-target.y)+110,230,355);
 return Array.from({length:n},(_,i)=>({kind:'foxBossShot',owner:e.id,pattern:FOX_BOSS_PATTERNS[0],originX:e.x,originY:e.y,angle:a+TAU*i/n,aim:a,targetId:target.id,steer:0,curve:(i%2?-.62:.62),distance:dist,radius:18,life:FOX_SHOT_LIFE,ttl:FOX_SHOT_LIFE,age:0,color:i%2,hitIds:[]}));
}
export function foxFestival(e,target,free){
 const center=free(clamp(target.x,216,744),clamp(target.y,216,424),10),base=angle(center,e);
 const spots=Array.from({length:9},(_,i)=>circle(center.x+Math.cos(base+i*TAU/9)*151,center.y+Math.sin(base+i*TAU/9)*151,37));
 return {...circle(center.x,center.y,116),pattern:FOX_BOSS_PATTERNS[2],stage:'ring',spots,extra:spots,remaining:1.16,total:1.16,targetId:target.id,centerX:center.x,centerY:center.y};
}
export function foxTelegraph(e,target,free=(x,y)=>({x,y})){
 const n=(Math.max(1,e.pattern||1)-1)%3,a=angle(e,target);
 if(n===0)return {...circle(e.x,e.y,28),pattern:FOX_BOSS_PATTERNS[0],angle:a,shots:foxShotPlans(e,target),remaining:1.18,total:1.18,targetId:target.id};
 if(n===1){
  const dx=-Math.sin(a)*112,dy=Math.cos(a)*112;
  const points=[{x:e.x,y:e.y},free(clamp(e.x+dx,42,918),clamp(e.y+dy,100,600),26),free(clamp(e.x-dx,42,918),clamp(e.y-dy,100,600),26)];
  const zones=points.map(p=>sector(p,target)),slot=e.pattern%2?1:2;
  return {...zones[0],pattern:FOX_BOSS_PATTERNS[1],extra:zones.slice(1),points,slot,swapped:false,remaining:1.27,total:1.27,targetId:target.id};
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
