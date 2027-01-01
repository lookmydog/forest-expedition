import {iceCoverSafePoint} from './fenrir-ice-cover.mjs';
import {humanHazardDanger,PULL_PATTERN} from './fenrir-human-hazards.mjs';
import {teamPressureDanger,teamChallenge} from './fenrir-team-pressure.mjs';
// Local trial only. AI sends the same input commands as a human player; the
// combat engine still owns movement, MP, cooldowns, hits, and all nine links.
import {attackContains,attackZones} from './attack-geometry.mjs';
import {fenrirBossHidden,fenrirGuardActive,fenrirReactiveDodging,fenrirHowlZone,FENRIR_BOSS_HP,FENRIR_WOLF,FENRIR_HEAD_ASSIST,fenrirGuardTotal,FENRIR_GUARD_LOWER,fenrirFrostArmor,fenrirFrostResists,fenrirDamageType} from './fenrir-boss.mjs';
import {PARTY_LINKS} from './party-links.mjs';
import {RESCUE_RANGE,RESCUE_LIMIT} from './party-coop.mjs';
import {partyHP} from './combat-balance.mjs';
import {moonCount} from './moon-marks.mjs';
export const TRIAL_JOBS=Object.freeze(['warrior','mage','archer','fox','cat','flower','summoner','fenrir','water']);
export const TRIAL_MODES=Object.freeze(['practice','challenge']);
const SLOTS=['skill','skill1','skill2','skill3'];
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const at=(p,a,d)=>({x:clamp(p.x+Math.cos(a)*d,24,936),y:clamp(p.y+Math.sin(a)*d,32,608)});
const angle=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x);
const vec=(a,b,stop=0)=>{const d=dist(a,b);return d<=stop?{dx:0,dy:0}:{dx:(b.x-a.x)/d,dy:(b.y-a.y)/d};};
const idle={dx:0,dy:0};
const aim=(action,p,target,move=idle)=>({...move,action,aimX:target.x,aimY:target.y});
export function trialRoster(main,companions=[]){
 const seen=new Set([main]);return (Array.isArray(companions)?companions:[]).filter(x=>{
  if(!x||!TRIAL_JOBS.includes(x.job)||!x.profile||x.job==='fenrir'&&!x.profile.fenrirUnlocked||x.job==='water'&&!x.profile.waterUnlocked||seen.has(x.job))return false;seen.add(x.job);return true;
 }).slice(0,3);
}
export const trialBossHp=(mode,n)=>Math.round(FENRIR_BOSS_HP*(mode==='challenge'?partyHP(clamp(n,1,4)):1));
export function trialActiveBoss(g){return g.enemies.find(e=>e.fenrirBoss&&e.hp>0);}
export function trialBossTargetable(e){return !!(e&&e.hp>0&&e.fenrirForm!=='transform'&&!fenrirBossHidden(e)&&!fenrirGuardActive(e)&&!fenrirReactiveDodging(e));}
function warnings(e,p){
 if(!e)return [];
 const out=[...attackZones(e.telegraph).map(z=>({z,t:e.telegraph.remaining??1})),...teamPressureDanger(e),...humanHazardDanger(e,p)];
 for(const r of e.fenrirRocks||[])out.push({z:r,t:r.remaining??1});
 for(const r of e.iceCover?.blocks||[])if(!r.landed)out.push({z:r,t:r.remaining});
 const w=e.fenrirHowl;if(w&&!w.hitIds?.includes(p.id)){
  // Ring arrival is calculated from the visible current wave, not a future attack.
  const d=dist(p,w),t=Math.max(0,(d-w.radius)/510);
  if(t<.8)out.push({z:fenrirHowlZone(w,Math.min(.60,t+.18)),t});
 }
 const dash=e.fenrirDash;if(dash&&!dash.hitIds?.includes(p.id))out.push({z:{x:e.x,y:e.y,shape:'strip',radius:dist(e,dash.to),angle:angle(e,dash.to),halfWidth:58},t:0});
 return out;
}
const inDanger=(point,z,pad=9)=>attackContains(point,z,pad);
const risk=(point,zones)=>zones.reduce((n,{z,t})=>n+(inDanger(point,z)?(t<.35?5:2):0),0);
function safeStep(g,p,e,zones,desired,kind='walk'){
 const a=angle(p,desired),len=kind==='dash'?118:Math.max(28,Math.min(92,(p.job==='cat'?246:205)*.36));
 const candidates=Array.from({length:16},(_,i)=>at(p,a+i*Math.PI/8,len));
 let best=null,score=Infinity;
 for(const q of candidates){
  if(dist(p,q)<len*.35)continue;
  const danger=risk(q,zones),edge=Math.min(q.x-24,936-q.x,q.y-32,608-q.y),targetDist=dist(q,desired);
  // End point safety dominates. Walking through a dangerous area before impact
  // is allowed; the dash uses its normal 0.32s invulnerability, never extra.
  // Giant funnels are moving threats, not stationary marks. Prefer
  // genuine clearance, particularly when already near the wide footprint.
  const giantPenalty=(e.teamTornadoes||[]).reduce((sum,t)=>{
   const margin=dist(q,t)-t.radius;return sum+Math.max(0,65-margin)*2.4;
  },0);
  const v=danger*1000+targetDist*.20+Math.max(0,55-edge)*.35+Number(dist(q,e)<30)*40+giantPenalty;
  if(v<score){score=v;best=q;}
 }
 return best||p;
}
function rangeFor(p,k,r){
 const range={spin:128,charge:245,break:175,warriorRend:112,warriorBash:105,warriorRiposte:115,
  fire:420,ice:350,lightning:350,magmaMark:430,iceWall:360,blindMist:360,
  triple:460,rain:430,trap:80,backshot:460,snipe:510,windPierce:425,thornVolley:430,
  foxOrbit:305,foxCharm:340,foxTail:165,foxBind:325,foxSoul:400,foxDouble:300,
  moonBlade:325,moonStep:220,moonField:300,moonBurst:145,moonTwin:110,moonReturn:125,moonReap:145,
  vineBolt:370,bloomBurst:175,thornSeed:325,spiritBloom:325,
  fenrirTornado:200,summonWolf:360,summonBird:360,summonGolem:360,summonResonance:360,dreamDeploy:325,dreamBurst:325};
 return range[k]??Math.max(50,r?.r||130);
}
const isSupport=k=>['healBloom','bloomField','springWard','pureDew','bloomBurst'].includes(k);
const isSummon=k=>['summonWolf','summonBird','summonGolem'].includes(k);
const activePet=(p,k)=>p.summons?.find(s=>s.summonKind===k&&s.hp>0);
const finishKind=(p,k)=>k==='summonWolf'&&activePet(p,k)?'summonCommandWolf':k==='summonBird'&&activePet(p,k)?'summonCommandBird':k;
function linkPriority(g,p,e,k){
 if(!g.partyLinks)return 0;
 const action=finishKind(p,k);
 let priority=0;
 for(const [id,d] of Object.entries(PARTY_LINKS)){
  if((g.linkCooldowns?.[id]||0)>g.time)continue;
  const partners=g.players.filter(q=>q!==p&&q.hp>0&&q.job===(d.to===p.job?d.from:d.to));
  if(!partners.length)continue;
  const mark=d.water&&p.job!=='water'?Object.values(e.waterMarks||{}).find(m=>m.until>g.time&&m.layers>0):e.partyMarks?.[id];
  if(d.to===p.job&&d.finish?.includes(action)&&mark?.until>g.time&&partners.some(q=>q.id===mark.owner)&&(!(id==='frostMoon')||moonCount(e,p)>0))priority=Math.max(priority,95);
  if(d.from===p.job&&d.strike?.includes(action)&&!(mark?.until>g.time))priority=Math.max(priority,32);
 }
 return priority;
}

function holdForPartner(g,p,e,s,api){
 if(!g.partyLinks)return false;
 const kind=finishKind(p,s.kind),map=p.trialLinkHold??={};
 // At most 0.65 s of holding, once per real cooldown cycle. Never stall a
 // DPS rotation indefinitely because the human elects not to prime.
 for(const [key,d] of Object.entries(PARTY_LINKS)){
  if(d.to!==p.job||!d.finish?.includes(kind)||(g.linkCooldowns?.[key]||0)>g.time||e.partyMarks?.[key]?.until>g.time)continue;
  const partner=g.players.find(q=>q!==p&&q.hp>0&&q.job===d.from);
  if(!partner||dist(partner,e)>400)continue;
  const canPrime=SLOTS.some((a,i)=>d.strike?.includes(api.runtime(g,partner,i)?.base.kind)&&api.wait(g,partner,a)<=.20);
  if(!canPrime)continue;
  if(map[s.kind]===undefined)map[s.kind]=g.time+.65;
  return g.time<map[s.kind];
 }
 return false;
}
function lowest(g,p,range=280){return g.players.filter(q=>q.hp>0&&dist(q,p)<=range).sort((a,b)=>a.hp/a.maxHp-b.hp/b.maxHp)[0]||p;}
function supportTarget(g,p,k){const q=lowest(g,p);if(k==='bloomBurst')return p;return q;}
function supportScore(g,p,k,e){
 const q=lowest(g,p),hp=q.hp/q.maxHp;
 if(k==='healBloom')return hp<.73?85:0;
 if(k==='pureDew')return (q.cleansePoison>0||q.terrainSlow>0||hp<.55)?65:0;
 if(k==='springWard')return hp<.65||q===p&&hp<.80?60:0;
 if(k==='bloomField'){
  const warrior=g.players.find(w=>w.job==='warrior'&&w.hp>0&&w.warriorRally?.ttl>0&&dist(w,p)<260);
  return warrior?87:hp<.79?70:0;
 }
 if(k==='bloomBurst')return g.players.some(q=>q.hp>0&&q.hp/q.maxHp<.78&&dist(q,p)<165)?73:0;
 return 0;
}
function supportScoreAction(g,p,k,e,r,desired){
 const s=supportScore(g,p,k,e);
 if(s>0){
  if(k==='bloomField'){const w=g.players.find(w=>w.job==='warrior'&&w.hp>0&&w.warriorRally?.ttl>0&&dist(w,p)<260);if(w)return {score:s,target:w.warriorRally};}
  return {score:s,target:supportTarget(g,p,k)};
 }
 return null;
}
function specialScore(g,p,e,k,slots,zones){
 const hp=p.hp/p.maxHp,now=g.time,range=dist(p,e);
 if(k==='waterShield')return hp<.8?55:0;
 if(k==='waterLotus')return g.players.some(q=>q.hp>0&&q.hp/q.maxHp<.82&&dist(p,q)<140)?85:0;
 if(k==='waterCage')return range<300&&!(e.waterVulnerableUntil>now)?54:0;
 if(k==='guard')return (p.job==='warrior'&&range<=250&&e.targetId!==p.id&&!(e.tauntUntil>now))?53:hp<.70?30:0;
 if(k==='warriorRally')return g.players.some(q=>q.job==='flower'&&q.bloomField?.ttl>0&&dist(q.bloomField,p)<100)?90:range<120?35:0;
 if(k==='eagleFocus')return !p.procs?.eagleFocus?44:0;
 if(k==='foxRelease')return 70;
 if(k==='moonVeil')return hp<.75?43:0;
 if(k==='foxClone'||k==='starShift')return 0; // used for evasive reposition, not a damage spell
 if(k==='dreamProtect')return hp<.75&&p.summons?.some(s=>s.hp>0)?72:0;
 if(k==='dreamSwap')return 0; // no blind relocation into an attack
 if(k==='dreamDeploy')return p.summons?.some(s=>s.hp>0)&&(!p.kitDeployedUntil||p.kitDeployedUntil<=now)?48:0;
 if(k==='summonResonance')return p.summons?.filter(s=>s.hp>0).length>=2?48:0;
 if(isSummon(k)&&!activePet(p,k))return 67;
 if(k==='foxDouble')return !p.foxDouble?58:0;
 if(k==='foxOrbit')return !p.foxOrbs?45:0;
 if(k==='moonBurst'||k==='moonReap')return moonCount(e,p)>=2?49:moonCount(e,p)>0?27:0;
 if(k==='moonField'&&p.moonField)return 0;
 if(k==='bloomField'&&p.bloomField)return 0;
 if(k==='magmaMark'&&p.kitTimes?.magmaMark>now)return 0;
 if(k==='trap'&&p.traps?.length)return 0;
 return 25;
}
function escapeSkill(g,p,e,slots,zones,to){
 const t=zones.filter(a=>inDanger(p,a.z)).reduce((n,a)=>Math.min(n,a.t),Infinity);
 if(p.job==='warrior'&&t<=.24&&t>.07&&slots.some(s=>s.kind==='guard'&&s.ready))return aim(slots.find(s=>s.kind==='guard'&&s.ready).action,p,e);
 for(const k of ['starShift','foxClone','moonVeil']){
  const s=slots.find(s=>s.kind===k&&s.ready);if(!s||t>.40||k==='foxClone'&&p.foxFold)continue;
  const q=at(p,angle(p,to),k==='starShift'?155:115);
  if(k==='moonVeil'||risk(q,zones)<risk(p,zones))return aim(s.action,p,q);
 }
 return null;
}
export function trialAiCommand(g,p,tools){
 if(!p?.trialAI||p.hp<=0||p.fenrirFrozen>0||g.phase!=='playing'||g.fenrirIntro)return idle;
 const e=trialActiveBoss(g);if(!e)return idle;
 const now=g.time,slots=SLOTS.map((action,i)=>{const r=tools.runtime(g,p,i);return {action,r,kind:r?.base.kind,ready:tools.wait(g,p,action)===0};}).filter(s=>s.kind);
 for(const s of slots)if(!s.ready&&p.trialLinkHold)delete p.trialLinkHold[s.kind];
 const targetable=trialBossTargetable(e),zones=warnings(e,p),d=dist(p,e),lead=g.players[0],injured=lowest(g,p);
 const melee=['warrior','cat','fenrir'].includes(p.job),base=tools.reach(p.job)?.range||300;
 const wantsMelee=melee||slots.some(s=>s.ready&&s.kind==='trap'&&!p.traps?.length&&g.players.some(q=>q.job==='summoner'&&q.hp>0))||slots.some(s=>s.ready&&s.kind==='foxTail'&&g.players.some(q=>q.job==='mage'&&q.hp>0));
 const team=teamChallenge(g),guardPreparing=team&&e.fenrirGuard&&e.fenrirGuard.age<fenrirGuardTotal(e)-FENRIR_GUARD_LOWER;
 const desiredRange=(targetable||guardPreparing)?(wantsMelee?(p.job==='warrior'?75:p.job==='archer'?64:95):p.job==='archer'?280:p.job==='flower'?215:Math.min(240,base*.72)):210;
 let desired=at(e,angle(e,p)||Math.PI/2,desiredRange);
 if(p.job==='flower'&&injured.hp/injured.maxHp<.70&&dist(p,injured)>220)desired=at(injured,angle(injured,p),150);
 // Avoid occupying exactly the same spot; do not push the human or alter hitboxes.
 for(const q of g.players)if(q!==p&&q.hp>0&&dist(p,q)<28)desired=at(p,angle(q,p)+.35,65);
 const imminent=zones.filter(a=>a.t<=(teamChallenge(g)?.90:.72)),unsafe=imminent.some(a=>inDanger(p,a.z));
 if(p.dodge)return idle;
 if(e.iceCover&&(e.telegraph?.pattern===FENRIR_WOLF[3]||(team&&e.iceCover.ready&&!e.telegraph&&!e.fenrirCast))){
  const shelter=iceCoverSafePoint(e,p);
  if(shelter){const d=dist(p,shelter);if(d<=9)return idle;
   if(e.telegraph&&e.telegraph.remaining<.42&&d>55&&tools.wait(g,p,'dash')===0)return aim('dash',p,shelter,vec(p,shelter));
   return vec(p,shelter,5);
  }
 }
 // During the suction, choose a true outward escape rather than repeatedly
 // stepping toward the boss. Use ordinary dodge only when time is short.
 if(e.telegraph?.pattern===PULL_PATTERN&&inDanger(p,e.telegraph)){
  const q=e.telegraph,dir=dist(p,q)>1?angle(q,p):angle(q,g.players[0])+.5;
  const escape=at(q,dir,q.radius+22);
  if(q.remaining<.62&&tools.wait(g,p,'dash')===0)return aim('dash',p,escape,vec(p,escape));
  return vec(p,escape);
 }
 const giantChaser=(e.teamTornadoes||[]).filter(t=>dist(p,t)<t.radius+65).sort((a,b)=>dist(p,a)-dist(p,b))[0];
 if(giantChaser){
  const escape=at(giantChaser,angle(giantChaser,p),giantChaser.radius+115);
  // Prefer lateral movement around the funnel. Do not stop in its path to
  // finish a cast, even when the ordinary warning circle is already clear.
  desired=escape;
  if(!unsafe)return vec(p,safeStep(g,p,e,imminent,escape));
 }
 if(unsafe){
  // For a shield–moon pair, a healthy warrior may deliberately time a real
  // guard instead of fleeing early. The engine rewards only an actual hit.
  const shieldPartner=p.job==='warrior'&&g.players.some(q=>q.job==='cat'&&q.hp>0&&SLOTS.some((_,i)=>tools.runtime(g,q,i)?.base.kind==='moonTwin'));
  const guardSlot=slots.find(s=>s.kind==='guard'&&s.ready),guardTime=imminent.filter(a=>inDanger(p,a.z,0)).reduce((t,a)=>Math.min(t,a.t),Infinity);
  if(shieldPartner&&p.timedGuard>0&&guardTime<=p.timedGuard+.05&&p.inv<=.05)return idle;
  if(shieldPartner&&guardSlot&&p.hp/p.maxHp>.43&&p.inv<=.05&&guardTime>.04&&guardTime<=.43){
   if(guardTime<=.28)return aim(guardSlot.action,p,e);
   return idle;
  }
  const to=safeStep(g,p,e,imminent,desired),urgent=imminent.some(a=>a.t<=.29&&inDanger(p,a.z,0)),dashTo=safeStep(g,p,e,imminent,desired,'dash');
  if(urgent&&!p.inv&&p.job==='warrior'){const guard=escapeSkill(g,p,e,slots,imminent,to);if(guard?.action===slots.find(s=>s.kind==='guard')?.action)return guard;}
  if(urgent&&tools.wait(g,p,'dash')===0&&p.inv<.09)return aim('dash',p,dashTo,vec(p,dashTo));
  const escape=escapeSkill(g,p,e,slots,imminent,to);if(escape&&p.inv<.09)return escape;
  return vec(p,to);
 }
 if(p.rescueCast)return idle;
 if(g.party&&lead.hp<=0&&(lead.rescues||0)<RESCUE_LIMIT&&!g.players.some(a=>a!==p&&a.rescueCast?.target===lead.id)){
  if(dist(p,lead)>RESCUE_RANGE-12)return vec(p,lead,RESCUE_RANGE-16);
  if(tools.wait(g,p,'revive')===0)return aim('revive',p,lead);
 }
 const fallen=g.players.find(q=>q!==p&&q.hp<=0&&(q.rescues||0)<RESCUE_LIMIT&&dist(q,p)<RESCUE_RANGE&&!g.players.some(a=>a!==p&&a.rescueCast?.target===q.id));
 if(fallen&&tools.wait(g,p,'revive')===0)return aim('revive',p,fallen);
 if(p.hp/p.maxHp<.35&&tools.wait(g,p,'potion')===0)return aim('potion',p,p);
 if(p.cast||p.chargeMotion)return idle;
 let choices=[];
 for(const s of slots){
  if(!s.ready)continue;
  const k=s.kind,support=supportScoreAction(g,p,k,e,s.r,desired);
  if(support){choices.push({...s,...support});continue;}
  if(!targetable||guardPreparing)continue;
  // Do not spend a long-cooldown damage skill just before a known switch;
  // basic attacks continue normally, and healing/guard remain independent.
  const frost=fenrirFrostArmor(e);if(frost&&frost.remaining<1.1&&fenrirFrostResists(e,fenrirDamageType(p))&&s.r?.damage>0&&s.r?.cd>2.5&&linkPriority(g,p,e,k)<90)continue;
  if(isSupport(k)&&['healBloom','springWard','pureDew'].includes(k))continue;
  let score=specialScore(g,p,e,k,slots,zones),target=e;
  if(k==='dreamDeploy')target=e;
  if(k==='bloomField'&&p.bloomField)continue;
  if(k==='bloomBurst'&&d>rangeFor(p,k,s.r))continue;
  if(k==='warriorRally'||k==='eagleFocus'||k==='guard'||k==='foxRelease'||k==='moonVeil'||k==='dreamProtect')target=p;
  if(score<=0)continue;
  const r=rangeFor(p,k,s.r),assist=e.fenrirForm==='wolf'?FENRIR_HEAD_ASSIST:0;
  if(target===e&&d>r+assist-7)continue;
  if(['charge','moonStep','moonReturn','backshot'].includes(k)){
   const end=at(p,angle(p,e)+(k==='moonReturn'||k==='backshot'?Math.PI:0),k==='moonStep'?Math.min(170,d):k==='charge'?Math.min(185,d):95);
   if(risk(end,imminent)>0)continue;
  }
  if(holdForPartner(g,p,e,s,tools))continue;
  score+=linkPriority(g,p,e,k);
  if(e.recovery>0&&s.r?.damage>0)score+=10;
  if(k==='fire'&&e.partyMarks?.foxStar?.until>now)score+=5;
  choices.push({...s,score,target});
 }
 choices.sort((a,b)=>b.score-a.score);
 if(choices.length&&(!p.basicCharge||choices[0].score>=60))return aim(choices[0].action,p,choices[0].target);
 if(targetable&&!guardPreparing&&tools.wait(g,p,'attack')===0&&tools.basicTarget(g,p)){
  // Mage and flower can use their utility charge during safe windows. Others
  // keep ordinary attacks, preserving their own build's actual damage.
  const chargeGoal=p.job==='mage'&&p.mp/p.maxMp<.55?1:p.job==='flower'&&injured.hp/injured.maxHp<.82?1:0;
  if(p.basicCharge){if(p.basicCharge.elapsed>=1.02)return aim('basicRelease',p,e);return idle;}
  if(chargeGoal&&!(p.mageChargeReadyAt>now)&&!(p.flowerChargeReadyAt>now)&&!imminent.length)return aim('basicStart',p,e);
  return aim('attack',p,e);
 }
 if(p.basicCharge)return aim('basicCancel',p,p);
 if(risk(desired,imminent)>0)desired=safeStep(g,p,e,imminent,desired);
 if(!targetable&&e.fenrirForm==='transform')return vec(p,desired,25);
 return vec(p,desired,18);
}
export function updateTrialAI(g,api){
 if(!g.fenrirBossPreview||g.fenrirIntro||g.phase!=='playing')return;
 for(const p of g.players.filter(p=>p.trialAI)){
  if(p.hp<=0)continue;
  // Human-scale decision cadence; this is real seconds, not FPS-dependent.
  if((p.trialDecisionAt||0)>g.time)continue;
  p.trialDecisionAt=g.time+(teamChallenge(g)?.20:.13);
  const command=trialAiCommand(g,p,api);
  p.trialIntent=command.action||((command.dx||command.dy)?'move':'wait');
  api.input(g,p.id,command);
 }
}
export {trialStat} from './fenrir-party-stats.mjs';
export function trialSummary(g){
 return {phase1:g.trialPhase1End??null,phase2:g.trialWolfStart===undefined?null:Math.max(0,g.time-g.trialWolfStart),mode:g.trialMode||'practice',bossHP:g.trialBossHP||FENRIR_BOSS_HP,unassigned:g.trialStats?.unassigned?.damage||0,
  players:g.players.map(p=>({id:p.id,job:p.job,ai:!!p.trialAI,level:p.profile.level,hp:p.hp,maxHp:p.maxHp,...(g.trialStats?.[p.id]||{damage:0,healing:0,taken:0,potion:0}),links:Object.entries(p.linkCounts||{}).map(([k,count])=>({name:PARTY_LINKS[k]?.name||k,count})),assists:Object.entries(p.trialLinkAssists||{}).map(([k,count])=>({name:PARTY_LINKS[k]?.name||k,count}))})),
  links:Object.entries(g.linkCounts||{}).map(([k,count])=>({name:PARTY_LINKS[k]?.name||k,count}))};
}
// Read-only setup guide: report missing equipped skills instead of promising
// links based on class membership alone. Runtime attribution remains in party-links.
export function trialLinkAvailability(players,skillAtSlot){
 const equipped=p=>new Set([0,1,2,3].map(i=>skillAtSlot(p,i)?.kind));
 const normalize=k=>k==='summonCommandWolf'?'summonWolf':k==='summonCommandBird'?'summonBird':k;
 const special={flowerOath:[['bloomField'],['warriorRally']],forestSpring:[['summonGolem','dreamDeploy'],['healBloom','bloomField','bloomBurst']],shieldMoon:[['guard'],['moonTwin']]};
 return Object.entries(PARTY_LINKS).flatMap(([key,d])=>{
  const from=players.find(p=>p.job===d.from),to=players.find(p=>p.job===d.to);
  if(!from||!to)return [];
  const a=equipped(from),b=equipped(to),x=special[key]?.[0]||d.strike||[],y=special[key]?.[1]||d.finish||[];
  const fromReady=key==='forestSpring'?x.every(k=>a.has(k)):x.some(k=>a.has(normalize(k))),toReady=y.some(k=>b.has(normalize(k)));
  return [{key,name:d.name,ready:fromReady&&toReady,from:d.from,to:d.to}];
 });
}
