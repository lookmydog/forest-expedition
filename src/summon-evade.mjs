import {teamPressureDanger} from './fenrir-team-pressure.mjs';
import {humanHazardDanger,tornadoDanger} from './fenrir-human-hazards.mjs';
import {fenrirHowlZone} from './fenrir-boss.mjs';
// Summons react to authoritative, visibly announced Boss geometry. No changes
// to hit resolution, invulnerability, HP, MP, speed buffs or player inputs.
import {attackContains,attackZones} from './attack-geometry.mjs';
import {blocked,moveOnFloor} from './dungeon.mjs';
import {wardenCageLimit} from './moon-warden.mjs';
import {moonWaveZone} from './moon-knight.mjs';
import {starRays,starSatellites,starLinks,liveStars} from './star-crown.mjs';
import {foxShotPoint} from './shrine-fox.mjs';
import {crystalShardPosition} from './crystal-boss.mjs';
import {roseSweepZone} from './black-rose.mjs';
import {rootZones} from './ancient-root.mjs';
import {bloomSweepZone,bloomWaveZone} from './bloom-boss.mjs';
export const SUMMON_EVADE=Object.freeze({cooldown:3.0,warningLead:1.1,moveTime:.76,maxDistance:174,lookAhead:.34,padding:7,hold:.16});
const finite=n=>Number.isFinite(n),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
// Not damaging or not a visible ground warning: do not flee a scripted summon
// animation or an unreleased, unannounced projectile.
const nonThreat=new Set(['食人花種植','孢子喚靈','琥珀聖繭・碎晶天劫','狐火亂舞','鬼火提燈陣','王座盛放','五晶旋散','幻影敕令','行星引力場','半月斬','迴旋月牙']);
const pending=new Set(['roseRain','starMeteor','bloomRain','amberFall','crystalMine','foxBossPillar']);
const valid=z=>z&&finite(z.x)&&finite(z.y)&&finite(z.radius)&&z.radius>0&&(!['strip','sector'].includes(z.shape)||finite(z.angle)&&(z.shape==='strip'?finite(z.halfWidth):finite(z.halfAngle)));
const circle=(x,y,radius)=>({x,y,radius});
const sample=(fn,from,to,n=3)=>Array.from({length:n+1},(_,i)=>fn(from+(to-from)*i/n));
export function summonThreats(g,s){
 const out=[],bosses=(g.enemies||[]).filter(e=>e.kind==='boss'&&e.hp>0);
 if(!bosses.length)return out;
 const ids=new Set(bosses.map(e=>e.id));
 const put=(zones,remaining,source)=>{const z=zones.filter(valid);if(z.length&&finite(remaining)&&remaining>0&&remaining<=SUMMON_EVADE.warningLead)out.push({zones:z,remaining,source});};
 for(const boss of bosses){if(boss.fenrirHowl&&!boss.fenrirHowl.hitIds.includes(s.id))put([fenrirHowlZone(boss.fenrirHowl,SUMMON_EVADE.lookAhead)],SUMMON_EVADE.lookAhead,boss.fenrirHowl);for(const rock of boss.fenrirRocks||[])put([rock],rock.remaining,rock);for(const b of boss.iceCover?.blocks||[])if(!b.landed)put([b],b.remaining,b);for(const hazard of [...humanHazardDanger(boss,s),...tornadoDanger(boss.c4Tornadoes)])put([hazard.z],Math.max(.001,hazard.t),hazard.z);for(const hazard of teamPressureDanger(boss))put([hazard.z],Math.max(.001,hazard.t),hazard.z);const q=boss.telegraph;if(!q||nonThreat.has(q.pattern)||q.ghostVolley||!finite(q.remaining)||q.remaining<=0)continue;
  put(attackZones(q),q.coverBreath?Math.min(q.remaining,SUMMON_EVADE.warningLead):q.remaining,q);
 }
 // Already published delayed impact circles and short look-ahead for visible
 // moving boss effects. Never inspect the hidden plans of unfired projectiles.
 for(const h of g.hazards||[]){
  if(!ids.has(h.owner)||!(h.ttl>0))continue;
  if(pending.has(h.kind)){put([h],h.kind==='crystalMine'?Math.max(.001,h.detonateAt-g.time):h.remaining??h.ttl,h);continue;}
  if(h.delay>1e-6||h.hitIds?.includes(s.id))continue;
  // Limit the work for the numerous visible projectile sprites. This is a
  // local avoidance decision, not a map-wide optimal route search.
  if(['roseFeather','moonWave','crystalShard','foxBossShot','foxGhostShot'].includes(h.kind)&&dist(s,h)>185)continue;
  const next=Math.min(h.life??Infinity,(h.age||0)+SUMMON_EVADE.lookAhead),age=h.age||0;
  if(h.kind==='moonWave')put(sample(t=>moonWaveZone(h,t),age,next),SUMMON_EVADE.lookAhead,h);
  else if(h.kind==='crystalShard')put(sample(t=>{const p=crystalShardPosition(h,t);return circle(p.x,p.y,h.radius)},age,next),SUMMON_EVADE.lookAhead,h);
  else if(h.kind==='foxBossShot')put(sample(t=>{const p=foxShotPoint(h,t);return circle(p.x,p.y,h.radius)},age,next),SUMMON_EVADE.lookAhead,h);
  else if(h.kind==='roseFeather'||h.kind==='foxGhostShot'){
   const boss=bosses.find(e=>e.id===h.owner);if(h.kind==='roseFeather'&&boss?.roseStormHits?.[h.wave]?.includes(s.id))continue;
   const a=h.angle||0,speed=h.kind==='foxGhostShot'?225:(h.speed||365),dx=Math.cos(a)*speed,dy=Math.sin(a)*speed;
   const len=Math.min(SUMMON_EVADE.lookAhead,h.ttl);put(sample(t=>circle(h.x+dx*t,h.y+dy*t,h.radius),0,len,4),SUMMON_EVADE.lookAhead,h);
  }else if(h.kind==='starRay')put([...starRays(h,age),...starRays(h,next)],SUMMON_EVADE.lookAhead,h);
  else if(h.kind==='starGravity')put([...starSatellites(h,age),...starSatellites(h,next)],SUMMON_EVADE.lookAhead,h);
  else if(h.kind==='starLinks'){const e=bosses.find(e=>e.id===h.owner);if(e)put(starLinks(e,liveStars(e,g.enemies).filter(a=>a.starLink===e.id)),SUMMON_EVADE.lookAhead,h);}
  else if(h.kind==='roseSweep')put([roseSweepZone(h,age,next)],SUMMON_EVADE.lookAhead,h);
  else if(h.kind==='rootFissure'||h.kind==='rootWave')put(rootZones(h,age,next),SUMMON_EVADE.lookAhead,h);
  else if(h.kind==='bloomSweep')put([bloomSweepZone(h,age,next)],SUMMON_EVADE.lookAhead,h);
  else if(h.kind==='bloomWave')put([bloomWaveZone(h,age,next)],SUMMON_EVADE.lookAhead,h);
 }
 return out;
}
export function summonDangerAt(p,z,padding=SUMMON_EVADE.padding){
 // Preserve a usable safe inner annulus and exact crescent geometry.
 return attackContains(p,z.inner?{...z,inner:Math.max(0,z.inner-padding)}:z,padding);
}
const threatAt=(p,threats)=>threats.filter(t=>t.zones.some(z=>summonDangerAt(p,z)));
function cageAt(g,s){return (g.enemies||[]).map(e=>e.telegraph).find(q=>q?.shape==='wardenCage'&&dist(s,q)<q.radius);}
function pathClear(s,q,g,body,cage){
 const d=dist(s,q),n=Math.max(1,Math.ceil(d/8));
 for(let i=1;i<=n;i++)if(blocked(s.x+(q.x-s.x)*i/n,s.y+(q.y-s.y)*i/n,g.walls||[],body))return false;
 return !cage||dist(wardenCageLimit(s,q,cage),q)<.01;
}
// Deterministic shortest reachable safe point; no random teleports or wall clips.
export function summonEvadePoint(g,p,s,threats,limit,body){
 if(limit<12)return null;
 const cage=cageAt(g,s),hits=threatAt(s,threats);if(!hits.length)return null;
 let best=null,score=Infinity;
 const steps=Math.max(1,Math.ceil(limit/12));
 for(let n=1;n<=steps;n++){
  const r=Math.min(n*12,limit);
  for(let j=0;j<24;j++){
   const a=j*Math.PI/12,q={x:clamp(s.x+Math.cos(a)*r,38,(g.arenaWidth||960)-38),y:clamp(s.y+Math.sin(a)*r,38,602)};
   const d=dist(s,q);if(d<9||dist(q,p)>500||threatAt(q,threats).length||!pathClear(s,q,g,body,cage))continue;
   // Avoid crowding the player (many Boss warnings target the owner),
   // without crossing the leash or sacrificing a reachable safe point.
   const cost=d+Math.max(0,80-dist(q,p))*.62+Math.max(0,dist(q,p)-dist(s,p))*.035;
   if(cost<score){score=cost;best=q;}
  }
  if(best&&n*12>score+12)break;
 }
 return best;
}
export function resetSummonEvade(s){
 delete s.evade;delete s.evadeReadyAt;delete s.evadeProbeAt;
}
export function tickSummonEvade(g,p,s,dt,speed,body,flash){
 if(s.hp<=0)return false;
 const now=g.time,state=s.evade;
 if(state&&state.until<=now){delete s.evade;}
 if(s.evade){
  const e=s.evade;let moving=false;
  if(now<e.moveUntil&&e.left>0){
   // Only allow a bounded replan within the original speed/distance/time
   // budget when a tracking telegraph moves onto the current destination.
   if(now>=(e.probeAt||0)){
    e.probeAt=now+.12;const threats=summonThreats(g,s);
    if(threatAt(e,threats).length&&threatAt(s,threats).length){
     const q=summonEvadePoint(g,p,s,threats,Math.min(e.left,e.speed*(e.moveUntil-now)),body);
     if(q){e.x=q.x;e.y=q.y;}
    }
   }
   const d=dist(s,e),len=Math.min(d,e.speed*dt,e.left);
   if(len>.01){const a=Math.atan2(e.y-s.y,e.x-s.x),old={x:s.x,y:s.y};
    moveOnFloor(s,Math.cos(a)*len,Math.sin(a)*len,g.walls||[],body);
    const cage=cageAt(g,old);if(cage)Object.assign(s,wardenCageLimit(old,s,cage));
    const moved=dist(old,s);e.left=Math.max(0,e.left-moved);s.walk=moved>.1?1:0;if(moved>.1)s.facing=a;
    moving=moved>.1;
   }
  }
  if(moving||threatAt(s,summonThreats(g,s)).length){s.attackPose=0;return 'moving';}
  // Already reached a safe point. A spirit may attack FROM that point
  // without chasing back into the still-armed warning. Normal attack CDs apply.
  return 'hold';
 }
 if(now<(s.evadeReadyAt||0)||now<(s.evadeProbeAt||0))return false;
 s.evadeProbeAt=now+.09;const threats=summonThreats(g,s),hits=threatAt(s,threats);if(!hits.length)return false;
 s.evadeProbeAt=now+.15;
 const time=Math.min(...hits.map(t=>t.remaining)),evadeSpeed=Math.min(285,Math.max(205,speed*1.64));
 const limit=Math.min(SUMMON_EVADE.maxDistance,evadeSpeed*Math.min(SUMMON_EVADE.moveTime,Math.max(0,time-.025)));
 const q=summonEvadePoint(g,p,s,threats,limit,body);
 if(!q)return false; // If no reachable safe spot exists, don't fake a dodge.
 s.evade={...q,speed:evadeSpeed,left:limit,moveUntil:now+Math.min(SUMMON_EVADE.moveTime,time),until:now+Math.min(1.28,time+SUMMON_EVADE.hold),probeAt:now+.12};
 s.evadeReadyAt=now+SUMMON_EVADE.cooldown;
 s.attackPose=0;delete s.path;delete s.pathTarget;delete s.pathTicks;
 flash?.('summonEvade',s.x,s.y,22,p.id,{ttl:.34,source:s.id,facing:Math.atan2(q.y-s.y,q.x-s.x)});
 // Start the movement in the same simulation step. No i-frames granted.
 return tickSummonEvade(g,p,s,dt,speed,body,flash);
}
