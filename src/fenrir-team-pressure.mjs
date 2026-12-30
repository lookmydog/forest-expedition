// Stage 20 team challenge only: two moving giant ice tornadoes, no ground
// tracking mark or residual frost pool. Boss HP and stats remain unchanged.
import {trialStat} from './fenrir-party-stats.mjs';
import {attackContains,attackZones} from './attack-geometry.mjs';
import {FENRIR_HUMAN,FENRIR_WOLF,fenrirBossHidden,fenrirGuardActive} from './fenrir-boss.mjs';
import {TORNADO_PATTERN,TORNADO_RADIUS,TORNADO_SPEEDS,TORNADO_LIFE,tickTornadoGroup,tornadoDanger} from './fenrir-human-hazards.mjs';
export const TEAM_HUNT='寒獵追封';
export const TEAM_HUNT_RULES=Object.freeze({count:2,radius:TORNADO_RADIUS*3,speedFactor:.60,life:TORNADO_LIFE,spawnClearance:30});
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const alive=g=>g.players.filter(p=>p.hp>0&&!p.disconnected);
export const teamChallenge=g=>!!(g?.fenrirBossPreview&&g.trialMode==='challenge'&&g.party&&g.players.length>1);
const canPressure=e=>e.hp>0&&e.fenrirForm!=='transform'&&!fenrirBossHidden(e)&&!fenrirGuardActive(e);
const damageOf=(g,p)=>g.trialStats?.[p.id]?.damage||0;
const ranged=p=>!['warrior','cat'].includes(p.job);
const score=(g,e,p)=>damageOf(g,p)/(Math.max(1,g.time))+(ranged(p)?12:0)+dist(e,p)*.025;
const orderTargets=(g,e,exclude=[])=>alive(g).filter(p=>!exclude.includes(p.id)).sort((a,b)=>
 (e.teamPressureCounts?.[a.id]||0)-(e.teamPressureCounts?.[b.id]||0)||score(g,e,b)-score(g,e,a)||a.id.localeCompare(b.id));
function countTarget(g,e,p){if(!p)return;(e.teamPressureCounts??={})[p.id]=(e.teamPressureCounts[p.id]||0)+1;trialStat(g,p.id,'targeted',1);}
export function selectTeamPrimary(g,e,current,dt){
 if(!teamChallenge(g)||alive(g).length<2||e.telegraph||e.fenrirCast||e.fenrirDash||e.fenrirHowl||e.fenrirGuard||e.fenrirReactiveDodge||e.fenrirReactiveWindow>0||e.recovery>0||(e.cd||0)>dt||e.tauntUntil>g.time)return current;
 if(e.fenrirForm==='wolf'){
  // Rotate the opening target of tracked moves as well as the subsequent
  // claws. Do not redirect fixed arenas, pending guard or ice preparations.
  if(![0,2,4,5].includes(e.fenrirCycle)||e.iceCover||e.fenrirGuardDue||g.time<(e.teamWolfFocusAt||0))return current;
  const next=orderTargets(g,e,[e.teamFocusId||current?.id])[0];
  if(!next)return current;
  e.teamWolfFocusAt=g.time+1.25;e.teamFocusId=next.id;countTarget(g,e,next);return next;
 }
 if(e.fenrirForm!=='human'||g.time<(e.teamPursuitAt||0))return current;
 const party=alive(g),large=party.length>=3;
 // Prefer recent actual HP loss and ranged exposure, not a hard-coded mage
 // target. A short repeat penalty gives teammates time to re-engage.
 const oldest=e.teamBurstSamples?.[0],elapsed=Math.max(.4,g.time-(oldest?.at??g.time));
 const danger=p=>{const recent=oldest?.damageById?Math.max(0,damageOf(g,p)-(oldest.damageById[p.id]||0))/elapsed:0;
  const v=score(g,e,p)+(large?recent*.60:0);return large&&p.id===e.teamFocusId?v*.72:v;};
 const candidate=party.filter(p=>large||p.id!==current?.id).sort((a,b)=>danger(b)-danger(a))[0];
 if(!candidate||score(g,e,candidate)<8)return current;
 e.teamPursuitAt=g.time+(party.length>=4?2.8:large?3.5:4.5);e.teamFocusId=candidate.id;countTarget(g,e,candidate);
 // Insert one pursuit between scheduled attacks at most. This is a fully
 // warned existing move (not extra damage or continuous invulnerability).
 if(large&&e.fenrirCycle>0&&e.fenrirCycle>(e.teamHumanHuntCycle??-1)&&dist(e,candidate)>190)e.teamHumanHuntDue=candidate.id;
 return candidate;
}
export function selectTeamContinuation(g,e,current,pattern,segment){
 if(!teamChallenge(g)||alive(g).length<2)return current;
 const allowed=[FENRIR_HUMAN[0],FENRIR_HUMAN[7],FENRIR_HUMAN[11],FENRIR_WOLF[0],FENRIR_WOLF[2],FENRIR_WOLF[4]];
 if(!allowed.includes(pattern))return current;
 const q=orderTargets(g,e,[current?.id])[0];if(!q)return current;
 e.targetId=q.id;e.teamFocusId=q.id;countTarget(g,e,q);
 if(e.fenrirForm==='human'){e.fenrirComboOrigin={x:q.x,y:q.y};e.fenrirComboRetargeted=e.fenrirTeamWolfSize>=3;}
 return q;
}
// Require a safe end position for every living player when adding a new
// secondary warning. The existing primary geometry is never weakened/changed.
// Frost field ticks and other warnings are also considered, not ignored.
export function teamPressureSafe(players,zones){
 if(!zones.length)return true;
 const safe=q=>zones.every(z=>!attackContains(q,z,6));
 return players.every(p=>{
  if(safe(p))return true;
  // Early exit; do not allocate dozens of points each simulation slice.
  for(const d of [42,80,112])for(let i=0;i<16;i++){
   const a=i*Math.PI/8,q={x:clamp(p.x+Math.cos(a)*d,24,936),y:clamp(p.y+Math.sin(a)*d,32,608)};
   if(safe(q))return true;
  }
  return false;
 });
}
const rawZones=e=>[...attackZones(e.telegraph),...(e.fenrirRocks||[])];
const protectedPattern=q=>[TORNADO_PATTERN,FENRIR_HUMAN[9],FENRIR_HUMAN[10],FENRIR_WOLF[3],FENRIR_WOLF[4],FENRIR_WOLF[6],FENRIR_WOLF[7]].includes(q?.pattern);
// Pick separate launch points near the pursued players, never directly on
// a player. At least 30 world units of empty space beyond the true radius.
export function teamTornadoSpawn(g,e,party,targets){
 const r=TEAM_HUNT_RULES.radius,clearance=z=>Math.min(...party.map(p=>dist(p,z)));
 const points=target=>[160,205,250,330,420].flatMap(d=>Array.from({length:16},(_,i)=>{
  const a=i*Math.PI/8;return {x:clamp(target.x+Math.cos(a)*d,38+r,922-r),y:clamp(target.y+Math.sin(a)*d,38+r,602-r),radius:r,angle:a};
 })).filter(z=>clearance(z)>=r+TEAM_HUNT_RULES.spawnClearance&&teamPressureSafe(party,[...rawZones(e),z]));
 const list=targets.map(t=>points(t).sort((a,b)=>dist(a,t)-dist(b,t)));let best=null,score=Infinity;
 for(const a of list[0])for(const b of list[1]){
  const cost=dist(a,targets[0])+dist(b,targets[1]);if(cost>=score)break;
  if(dist(a,b)<2*r+12||!teamPressureSafe(party,[...rawZones(e),a,b]))continue;
  best=[a,b];score=cost;
 }
 return best;
}
function addPressure(g,e,flash){
 if(e.iceCover||e.fenrirTornadoes?.length||!canPressure(e)||alive(g).length<2||!e.telegraph||e.telegraph.teamPressureChecked||e.telegraph.remaining<.48||protectedPattern(e.telegraph)||g.time<(e.teamPressureAt||0)||e.teamTornadoes?.length)return;
 e.telegraph.teamPressureChecked=true;
 const party=alive(g),rules=TEAM_HUNT_RULES,targets=orderTargets(g,e,[e.targetId]).slice(0,2);
 // Two-player groups still receive two tornadoes, one for each living role.
 if(targets.length<2)targets.push(...orderTargets(g,e,targets.map(p=>p.id)).slice(0,2-targets.length));
 if(targets.length!==2)return;
 const zones=teamTornadoSpawn(g,e,party,targets);if(!zones)return;
 e.teamTornadoSerial=(e.teamTornadoSerial||0)+1;
 e.teamTornadoes=zones.map((z,i)=>({...z,id:'team-tornado-'+e.teamTornadoSerial+'-'+i,targetId:targets[i].id,age:0,total:rules.life,remaining:rules.life,speed:(party.length>=3?Math.round(TORNADO_SPEEDS[i]*1.23):TORNADO_SPEEDS[i])*rules.speedFactor,heading:z.angle,vx:0,vy:0,spawnGrace:0}));
 for(const p of targets)countTarget(g,e,p);
 // The previous circle can finish sooner than the five-second chaser.
 // Never stack additional giant pairs or share an authored safe corridor.
 e.teamPressureAt=g.time+rules.life+(party.length===2?3.5:1.4);
 e.teamHuntWaves=(e.teamHuntWaves||0)+1;g.trialHuntWaves=(g.trialHuntWaves||0)+1;
 flash('combo',e.x,e.y-28,0,e.id,{ttl:.7,text:TEAM_HUNT+'・巨型冰龍捲'});
}
// Detect genuine burst from actual HP damage, not displayed numbers or
// gear level. This uses a two-second rolling window and a long shared
// cooldown. A stronger group earns one extra ordinary counter/guard,
// not a permanent damage multiplier or immunity.
export function sampleTeamBurst(g,e){
 if(!teamChallenge(g)||alive(g).length<2||e.hp<=0||e.fenrirForm==='transform'){
  if(e?.fenrirForm==='transform'){delete e.teamBurstSamples;delete e.teamBurstCounterDue;delete e.teamBurstSampleAt;}
  return false;
 }
 if(g.time<(e.teamBurstSampleAt||0))return false;
 e.teamBurstSampleAt=g.time+.22;
 const sum=g.players.reduce((n,p)=>n+damageOf(g,p),0)+(g.trialStats?.unassigned?.damage||0);
 const samples=e.teamBurstSamples??=[];samples.push({at:g.time,sum,...(e.fenrirForm==='human'&&alive(g).length>=3?{damageById:Object.fromEntries(g.players.map(p=>[p.id,damageOf(g,p)]))}:{})});
 while(samples.length>1&&samples[1].at<=g.time-2)samples.shift();
 if(samples.length<2||g.time-samples[0].at<1.55||g.time<(e.teamBurstCooldown||0)||e.teamBurstCounterDue||e.fenrirGuard||e.fenrirGuardDue)return false;
 const delta=sum-samples[0].sum,limit=e.maxHp*(e.fenrirForm==='wolf'?.032:alive(g).length>=3?.029:.038);
 if(delta<limit)return false;
 e.teamBurstCooldown=g.time+(e.fenrirForm==='human'&&alive(g).length>=3?5.2:alive(g).length>=4?6.8:7.5);e.teamBurstCount=(e.teamBurstCount||0)+1;g.trialBurstCounters=(g.trialBurstCounters||0)+1;
 if(e.fenrirForm==='wolf')e.fenrirGuardDue=true;
 else e.teamBurstCounterDue=true;
 return true;
}
export function tickTeamPressure(g,e,dt,strike,flash){
 const clear=()=>{delete e.teamTornadoes;delete e.teamTornadoCooldowns;delete e.teamWarnings;delete e.teamFrostFields;};
 if(!teamChallenge(g)||e.hp<=0||alive(g).length<2){clear();return;}
 if(e.fenrirForm==='transform'){clear();sampleTeamBurst(g,e);return;}
 sampleTeamBurst(g,e);
 // Do not invalidate the normal tornado spell, cover shadow, or a mandated
 // safe corridor. The giant pair dissipates before those attacks begin.
 if(protectedPattern(e.telegraph)||e.fenrirTornadoes?.length||e.iceCover?.blocks?.some(b=>!b.landed)||fenrirBossHidden(e)){clear();return;}
 if(e.teamTornadoes?.length){
  tickTornadoGroup(e,dt,alive(g),(owner,z,pattern,opt)=>{
   const loss=strike(owner,z,pattern,opt);
   if(loss>0){e.teamHuntHits=(e.teamHuntHits||0)+1;g.trialHuntHits=(g.trialHuntHits||0)+1;}
   return loss;
  },{key:'teamTornadoes',cooldownKey:'teamTornadoCooldowns',pattern:TEAM_HUNT});
 }
 addPressure(g,e,flash);
}
export const teamPressureDanger=e=>tornadoDanger(e?.teamTornadoes,.75);
