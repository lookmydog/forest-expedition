// Human Fenrir spell geometry and timing. No damage is dealt until the
// authoritative engine strike callback; the same world-space zones are used
// by warning, collision, rendering and AI.
import {attackContains} from './attack-geometry.mjs';

export const TORNADO_PATTERN='冰龍捲',PULL_PATTERN='冰核坍縮';
export const TORNADO_COUNT=2,TORNADO_LIFE=5,TORNADO_RADIUS=34,TORNADO_HIT_COOLDOWN=1.55,TORNADO_FREEZE_TIME=1;
export const TORNADO_SPEEDS=Object.freeze([138,152]);
export const PULL_RADIUS=118,PULL_RATIO=.82,PULL_WARNING=3.4,PULL_OFFSET=74;
// These two spells bypass the legacy human geometry multiplier. Their
// builders produce final world-space radii. Tornadoes spawn directly;
// suction retains its fixed warning and exact damage geometry.
export const TORNADO_BASE_RADIUS=TORNADO_RADIUS,PULL_BASE_RADIUS=PULL_RADIUS;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const circle=(x,y,radius)=>({x,y,radius});
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const live=p=>p&&(p.hp===undefined||p.hp>0)&&!p.disconnected&&Number.isFinite(p.x)&&Number.isFinite(p.y);
const point=(x,y,r)=>({x:clamp(x,38+r,922-r),y:clamp(y,38+r,602-r)});
const validZone=z=>z&&Number.isFinite(z.x)&&Number.isFinite(z.y)&&z.radius>0&&Number.isFinite(z.radius);

export function tornadoSpawnZones(e,target,players=[]){
 // Two launch points on either side of Fenrir. No ground tell, so reject
 // instant spawn overlap with living players and preserve separation.
 const a=target?Math.atan2(target.y-e.y,target.x-e.x):Math.PI/2,party=players.filter(live);
 if(target&&!party.includes(target)&&live(target))party.push(target);
 const candidates=Array.from({length:24},(_,i)=>{const angle=a+Math.PI/2+i*Math.PI/12;return {...point(e.x+Math.cos(angle)*88,e.y+Math.sin(angle)*88,TORNADO_RADIUS),radius:TORNADO_RADIUS,angle};});
 const clearance=p=>party.length?Math.min(...party.map(q=>dist(p,q))):Infinity;
 let best=null,bestScore=-Infinity;
 for(let i=0;i<candidates.length;i++)for(let j=i+1;j<candidates.length;j++){
  const u=candidates[i],v=candidates[j],sep=dist(u,v);if(sep<2*TORNADO_RADIUS+10)continue;
  const clear=Math.min(clearance(u),clearance(v));const score=Math.min(100,clear)*10+Math.min(176,sep)-Math.abs(dist(u,e)-88)-Math.abs(dist(v,e)-88);
  if(score>bestScore){best=[u,v];bestScore=score;}
 }
 if(!best){const b=point(e.x,e.y,112);best=[circle(b.x-75,b.y,TORNADO_RADIUS),circle(b.x+75,b.y,TORNADO_RADIUS)];}
 return best.map(({x,y,radius})=>({x,y,radius}));
}

export function spawnTornadoes(e,q,players=[],flash){
 if(!e||e.hp<=0||e.fenrirForm!=='human')return [];
 const party=players.filter(live),primary=party.find(p=>p.id===(q?.targetId??e.targetId));
 const ordered=primary?[primary,...party.filter(p=>p!==primary)]:party;
 const zones=Array.isArray(q)?q:[q,...(q?.extra||[])];
 // Use the exact launch positions at cast time. Standalone callers with
 // no explicit launch geometry receive the same safe two-circle layout.
 const warned=Array.from({length:TORNADO_COUNT},(_,i)=>validZone(zones[i])?zones[i]:null);
 const fallback=tornadoSpawnZones(e,primary||party[0],party).map(z=>({...z,radius:TORNADO_RADIUS}));
 e.fenrirTornadoSerial=(e.fenrirTornadoSerial||0)+1;
 e.fenrirTornadoes=warned.map((w,i)=>{
  const z=w||fallback[i],target=ordered[i%Math.max(1,ordered.length)],angle=Math.atan2(z.y-e.y,z.x-e.x);
  return {id:'fenrir-tornado-'+e.fenrirTornadoSerial+'-'+i,x:z.x,y:z.y,radius:z.radius,remaining:TORNADO_LIFE,total:TORNADO_LIFE,age:0,speed:e.fenrirTeamWolfSize>=3?Math.round(TORNADO_SPEEDS[i]*1.23):TORNADO_SPEEDS[i],targetId:target?.id||'',angle,heading:angle,vx:0,vy:0,spawnGrace:party.some(p=>dist(p,z)<z.radius+16)?.24:0};
 });
 e.fenrirTornadoCooldowns??=[];
 for(const t of e.fenrirTornadoes)flash?.('fenrirStrike',t.x,t.y,t.radius,e.id,{pattern:TORNADO_PATTERN,ttl:.36});
 return e.fenrirTornadoes;
}

// The sweep is a true capsule (old/new circle plus the middle strip), not a
// test at some stale target position or a large all-encompassing attack box.
function sweep(from,to,r){
 const length=dist(from,to),zones=[circle(to.x,to.y,r)];
 if(length>1e-8)zones.push(circle(from.x,from.y,r),{x:from.x,y:from.y,shape:'strip',radius:length,angle:Math.atan2(to.y-from.y,to.x-from.x),halfWidth:r});
 return zones;
}
function retarget(t,party,counts){
 // Keep existing living target stable; downed/disconnected targets release
 // their slot. Reassign toward the nearest least-targeted living player.
 const old=party.find(p=>p.id===t.targetId);
 if(old)return old;
 const chosen=[...party].sort((a,b)=>(counts.get(a.id)||0)-(counts.get(b.id)||0)||dist(a,t)-dist(b,t))[0];
 if(chosen){t.targetId=chosen.id;counts.set(chosen.id,(counts.get(chosen.id)||0)+1);}
 else t.targetId='';
 return chosen;
}
export function tickTornadoes(e,dt,players=[],strike,flash){
 if(!e||e.fenrirForm!=='human'||e.hp<=0){clearHumanHazards(e);return 0;}
 return tickTornadoGroup(e,dt,players,strike,{key:'fenrirTornadoes',cooldownKey:'fenrirTornadoCooldowns',pattern:TORNADO_PATTERN});
}
// Identical motion/contact algorithm for regular and team tornadoes, with
// independent state. The caller controls eligibility and overlap.
export function tickTornadoGroup(e,dt,players=[],strike,{key,cooldownKey,pattern}){
 const clear=()=>{delete e[key];delete e[cooldownKey];};
 if(!e[key]?.length||!Number.isFinite(dt)||dt<=0)return 0;
 let time=dt,loss=0;
 while(time>1e-8&&e[key].length){
  // Substep even in a long frame so a brief crossing is detected and chase
  // speed/contact cooldown remain independent of renderer frame rate.
  const slice=Math.min(time,.05,Math.max(...e[key].map(t=>t.remaining)));
  if(slice<=1e-8){clear();break;}
  time-=slice;
  const party=players.filter(live),counts=new Map();
  for(const t of e[key])if(party.some(p=>p.id===t.targetId))counts.set(t.targetId,(counts.get(t.targetId)||0)+1);
  const zones=[];
  for(const t of e[key]){
   const age=Math.min(slice,t.remaining),old={x:t.x,y:t.y},target=retarget(t,party,counts);
   if(target){
    // Small individual pursuit offsets keep the four silhouettes from
    // becoming one identical sprite, without creating a safe hole on the
    // pursued character: the offsets are smaller than the collision radius.
    const spread=Math.min(24,t.radius*.65);
    const goal=point(target.x+Math.cos(t.angle)*spread,target.y+Math.sin(t.angle)*spread,0);
    const dx=goal.x-t.x,dy=goal.y-t.y,d=Math.hypot(dx,dy),advance=Math.min(d,t.speed*age);
    if(d>1e-8)Object.assign(t,point(t.x+dx/d*advance,t.y+dy/d*advance,0));
   }
   t.vx=age>0?(t.x-old.x)/age:0;t.vy=age>0?(t.y-old.y)/age:0;
   if(Math.hypot(t.vx,t.vy)>1e-8)t.heading=Math.atan2(t.vy,t.vx);
   t.age=Math.min(t.total,t.age+age);t.remaining=Math.max(0,t.total-t.age);
   if(t.spawnGrace>0)t.spawnGrace=Math.max(0,t.spawnGrace-age);else zones.push(...sweep(old,t,t.radius));
  }
  const cooling=(e[cooldownKey]||[]).map(c=>({id:c.id,left:c.left-slice})).filter(c=>c.left>1e-8);
  const hitIds=cooling.map(c=>c.id),blocked=new Set(hitIds);
  if(zones.length&&typeof strike==='function'){
   // Exactly ONE authoritative strike over the union, so two simultaneous
   // contacts can strike one player only once. The engine appends all
   // contacted actor IDs (including dodges and summoned allies) to hitIds.
   const amount=strike(e,zones,pattern,{secondary:true,noFx:true,persistent:true,hitIds});
   if(Number.isFinite(amount)&&amount>0)loss+=amount;
   // Also mark real player contacts for a simple callback which does not
   // mutate hitIds, as used by headless fixtures.
   for(const p of party)if(!blocked.has(p.id)&&!hitIds.includes(p.id)&&zones.some(z=>attackContains(p,z)))hitIds.push(p.id);
   for(const id of new Set(hitIds))if(!blocked.has(id))cooling.push({id,left:TORNADO_HIT_COOLDOWN});
  }
  e[cooldownKey]=cooling;
  e[key]=e[key].filter(t=>t.remaining>1e-8);
 }
 if(!e[key]?.length){delete e[cooldownKey];delete e[key];}
 return loss;
}

export function pullBurstZone(e,target){
 // The chosen center is fixed at the start of the visible warning, offset
 // toward Fenrir from the target so walking outward is an actual option.
 const t=target||e;
 let dx=e.x-t.x,dy=e.y-t.y,d=Math.hypot(dx,dy);
 if(d<1e-8){dx=480-t.x;dy=320-t.y;d=Math.hypot(dx,dy);}
 if(d<1e-8){dx=0;dy=1;d=1;}
 const p=point(t.x+dx/d*PULL_OFFSET,t.y+dy/d*PULL_OFFSET,PULL_RADIUS);
 return circle(p.x,p.y,PULL_BASE_RADIUS);
}
// Despite the suction, full normal movement remains stronger. Do not
// overwrite input, velocity, facing, dash motion or invulnerability.
export function tickIcePull(e,q,dt,players=[],move,speed){
 if(!e||e.hp<=0||e.fenrirForm!=='human'||q?.pattern!==PULL_PATTERN||!validZone(q)||!Number.isFinite(dt)||dt<=0||!(q.remaining>0)||typeof move!=='function')return 0;
 const elapsed=Math.min(dt,q.remaining);
 let pulled=0;
 for(const p of players){
  if(!live(p)||p.dodge||p.timedDodge?.left>0||!attackContains(p,q))continue;
  const dx=q.x-p.x,dy=q.y-p.y,d=Math.hypot(dx,dy);
  if(d<=1e-8)continue;
  const raw=typeof speed==='function'?speed(p):speed,run=Number.isFinite(raw)?Math.max(0,raw):200;
  const n=Math.min(d,run*PULL_RATIO*elapsed);
  if(n<=0)continue;
  move(p,dx/d*n,dy/d*n);pulled++;
 }
 return pulled;
}
// AI can avoid both the live current circle and a short extrapolation of
// its measured velocity. Rendering reads the actual circles directly.
export function humanHazardDanger(e){
 return tornadoDanger(e?.fenrirTornadoes);
}
export function tornadoDanger(tornadoes,lookAhead=.28){
 return (tornadoes||[]).flatMap(t=>{
  const next=point(t.x+(t.vx||0)*lookAhead,t.y+(t.vy||0)*lookAhead,0),zones=sweep(t,next,t.radius);
  return zones.map((z,i)=>({z,t:i===0?lookAhead:0}));
 });
}
export function clearHumanHazards(e){
 if(!e)return;
 delete e.fenrirTornadoes;delete e.fenrirTornadoCooldowns;
}
