// Stage 20, scaled local team challenge only. No damage buffs, stat changes,
// added HP, or invulnerability. Secondary hazards are real, independently
// telegraphed strikes; the same geometry is shared by AI, renderer and hits.
import {trialStat} from './fenrir-party-stats.mjs';
import {attackContains,attackZones} from './attack-geometry.mjs';
import {FENRIR_HUMAN,FENRIR_WOLF,fenrirBossHidden,fenrirGuardActive} from './fenrir-boss.mjs';
export const TEAM_HUNT='寒獵追封',TEAM_FROST='追封殘霜';
export const TEAM_HUNT_RULES=Object.freeze({humanRadius:88,wolfRadius:102,lock:.60,warning:1.24,stagger:.26,fieldLife:2.10,fieldTick:.70});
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
const point=p=>({x:clamp(p.x,48,912),y:clamp(p.y,55,585)});
const rawZones=e=>[...attackZones(e.telegraph),...(e.fenrirRocks||[]),...(e.teamFrostFields||[])];
const protectedPattern=q=>[FENRIR_HUMAN[9],FENRIR_HUMAN[10],FENRIR_WOLF[3],FENRIR_WOLF[4],FENRIR_WOLF[6],FENRIR_WOLF[7]].includes(q?.pattern);
function addPressure(g,e,flash){
 if(e.iceCover||!canPressure(e)||alive(g).length<2||!e.telegraph||e.telegraph.teamPressureChecked||e.telegraph.remaining<.48||protectedPattern(e.telegraph)||g.time<(e.teamPressureAt||0)||e.teamWarnings?.length)return;
 e.telegraph.teamPressureChecked=true;
 const target=e.targetId,party=alive(g),rules=TEAM_HUNT_RULES,number=party.length-1;
 const queue=[];for(const p of orderTargets(g,e,[target]).slice(0,number)){
  const c=point(p),total=rules.warning+queue.length*rules.stagger,radius=e.fenrirForm==='wolf'?rules.wolfRadius:rules.humanRadius;
  const z={...c,radius,total,remaining:total,targetId:p.id,locked:false};
  if(!teamPressureSafe(party,[...rawZones(e),...queue,z]))continue;
  queue.push(z);countTarget(g,e,p);
 }
 if(!queue.length)return;
 e.teamWarnings=queue;
 // More active threats for a larger party, fixed minimum between waves.
 e.teamPressureAt=g.time+(e.fenrirForm==='human'&&party.length>=3?(party.length>=4?1.65:2.05):party.length===2?2.9:party.length===3?2.45:2.20);
 e.teamHuntWaves=(e.teamHuntWaves||0)+1;g.trialHuntWaves=(g.trialHuntWaves||0)+1;
 flash('combo',e.x,e.y-28,0,e.id,{ttl:.7,text:TEAM_HUNT});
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
 if(!teamChallenge(g)||e.hp<=0)return;
 if(e.fenrirForm==='transform'){delete e.teamWarnings;delete e.teamFrostFields;sampleTeamBurst(g,e);return;}
 sampleTeamBurst(g,e);
 // Never let independent hazards invalidate an authored whole-arena safe
 // lane. Disperse earlier secondary marks before such a warning resolves.
 if(protectedPattern(e.telegraph)||e.iceCover?.blocks?.some(b=>!b.landed)){e.teamWarnings=[];e.teamFrostFields=[];return;}
 // Existing fields tick independently. No body obstruction or permanent ice.
 const party=alive(g),fields=(e.teamFrostFields||[]).filter(f=>f.remaining>0);
 for(const f of fields){f.remaining-=dt;f.tick-=dt;if(f.tick<=1e-8&&f.remaining>0){f.tick+=TEAM_HUNT_RULES.fieldTick;strike(e,[f],TEAM_FROST,{secondary:true,noFx:true,persistent:true});}}
 e.teamFrostFields=fields.filter(f=>f.remaining>1e-8);
 const warnings=e.teamWarnings||[],active=[];
 for(const z of warnings){
  const p=party.find(p=>p.id===z.targetId);
  if(!p){continue;} // downed target's pending secondary warning dissipates
  if(!z.locked){
   const next={...z,...point(p)};
   const others=warnings.filter(q=>q!==z&&q.remaining>0);
   if(dist(z,next)>1.5&&teamPressureSafe(party,[...rawZones(e),...others,next]))Object.assign(z,next);
   if(z.remaining-dt<=TEAM_HUNT_RULES.lock+1e-8)z.locked=true;
  }
  z.remaining=Math.max(0,z.remaining-dt);
  if(z.remaining>1e-8){active.push(z);continue;}
  // Keep exact fixed impact circle. If a different primary pattern has made
  // the visible hazard combination unsafe, fizzle the secondary only.
  if(!teamPressureSafe(party,[...rawZones(e),z])){flash('combo',z.x,z.y,0,e.id,{ttl:.35,text:'冰印消散'});continue;}
  const loss=strike(e,[z],TEAM_HUNT,{secondary:true,noFx:true});e.teamHuntHits=(e.teamHuntHits||0)+(loss>0?1:0);g.trialHuntHits=(g.trialHuntHits||0)+(loss>0?1:0);
  flash('fenrirStrike',z.x,z.y,z.radius,e.id,{pattern:TEAM_HUNT,ttl:.62,teamPressure:true});
  const life=TEAM_HUNT_RULES.fieldLife;const f={x:z.x,y:z.y,radius:z.radius*.82,remaining:life,total:life,tick:TEAM_HUNT_RULES.fieldTick};
  if(e.teamFrostFields.length<4&&teamPressureSafe(party,[...rawZones(e),f]))e.teamFrostFields.push(f);
 }
 e.teamWarnings=active;
 addPressure(g,e,flash);
}
export function teamPressureDanger(e){return [
 ...(e?.teamWarnings||[]).map(z=>({z,t:z.remaining})),
 ...(e?.teamFrostFields||[]).map(z=>({z,t:Math.max(0,z.tick)}))
];}
