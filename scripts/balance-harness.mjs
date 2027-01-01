import {iceCoverSafePoint} from '../src/fenrir-ice-cover.mjs';
import {humanHazardDanger,PULL_PATTERN,tornadoDanger} from '../src/fenrir-human-hazards.mjs';
import {fenrirHowlZone,FENRIR_WOLF} from '../src/fenrir-boss.mjs';
import {moonPattern,moonHazard} from '../src/moon-knight.mjs';
import {attackContains,attackExit} from '../src/attack-geometry.mjs';
// Headless benchmark only. Never imported by the game or LAN server.
// All damage, healing, movement, costs and cooldowns resolve in the live engine.
import {actionWait,addPlayer,characterEngineStats,createGame,freshProfile,monsterCards,
  sanitizeProfile,setInput,skillRuntime,slots,allSpecialties,stages,step} from '../src/engine.mjs';
import {evolutionOptions,evolutionLevel} from '../src/builds.mjs';
import {talentTrees,talentState,talentSpent} from '../src/talents.mjs';
import {relicKeys} from '../src/relics.mjs';
import {DIFFICULTY_IDS,difficultyKey,recommendedLevel} from '../src/difficulty.mjs';
import {publicJobs} from '../src/roster-availability.mjs';
import {TRAINING_JOBS,createTrainingGame} from '../src/training-room.mjs';
import {freshTrainingMetrics,trainingSummary} from '../src/training-telemetry.mjs';

export const JOBS=publicJobs(TRAINING_JOBS);
export const LEVELS=[1,20,40,60];
export const STRESS=['fierce','swift','ward','focus','critical'];
export const DT=.05;
export const WINDOWS=[30,60];
const actions=['skill','skill1','skill2','skill3'];
const round=n=>Math.round(n*1000)/1000;
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);

// The engine currently calls Math.random directly. Scope a seeded RNG to each
// synchronous trial, restoring it even if a trial fails. No game code changes.
export function seeded(seed,fn){
 let s=seed>>>0;const old=Math.random;
 Math.random=()=>{s=(Math.imul(1664525,s)+1013904223)>>>0;return s/4294967296;};
 try{return fn();}finally{Math.random=old;}
}
function bestCard(slot,effect){
 return Object.entries(monsterCards).filter(([,c])=>c.slot===slot&&c.effect===effect)
 .sort((a,b)=>b[1].value-a[1].value||a[0].localeCompare(b[0]))[0]?.[0];
}
// Reproducible legal fixture, not a claim that a new Lv.1 player owns gear,
// not an optimizer and not a player save. Stress affixes are intentionally stacked.
export function fixture(job,level,build='naked',variant=0){
 const p=freshProfile();p.level=level;p.points=level-1;if(job==='fenrir')p.fenrirUnlocked=true;if(job==='water'){p.waterUnlocked=true;if(level>=26){p.classKitJob='water';p.classLoadout=variant%2?['waterVortex','waterShield','waterLotus','waterCage']:['waterWave','waterRain','waterBlade','waterDragon'];}}
 if(build==='naked')return sanitizeProfile(p,job);
 const stress=STRESS.includes(build);
 const rarity=stress?3:level===1?0:level<40?1:2;
 const rank=stress?5:level===1?0:level<40?1:3;
 p.specialty=level>=4?allSpecialties(job)[variant%2].id:'none';
 for(let i=0;i<4;i++){
  const r=Math.min(3,Math.floor(p.points/(4-i)),stress?3:level<20?0:level<40?1:2);
  p.upgrades[i]=r;p.points-=r;
  if(level>=evolutionLevel(i))p.evolutions[i]=evolutionOptions(job)[i][(variant+i)%2].id;
 }
 for(const [i,slot] of slots.entries()){
  const id='bench-'+slot,affix=rarity===0?'':stress?build:['fierce','ward','focus'][i];
  const item={id,slot,rarity,rank,affix,set:stress?job:''};
  if(stress&&slot==='weapon'&&relicKeys(job).length)item.relic=relicKeys(job)[variant%relicKeys(job).length];
  p.inventory.push(item);p.equipped[slot]=id;
  if(rarity>0){const card=bestCard(slot,stress?build:affix);if(card){p.cards[card]={rank:stress?3:1,copies:0};p.cardSlots[slot]=card;}}
 }
 // Real purchase prerequisites and shared budget; round robin branches to
 // explore different builds without giving fake all-max talent allocations.
 const branches=talentTrees[job],order=[0,1,2].map(i=>branches[(i+variant)%3]);
 let changed=true;
 while(p.points>0&&changed){changed=false;
  for(const b of order){
   const n=b.nodes.find(n=>!n.kit&&talentState(p,job,n.id).canBuy);
   if(n&&p.points>0){p.talents[n.id]=(p.talents[n.id]||0)+1;p.points--;changed=true;}
  }
 }
 return sanitizeProfile(p,job);
}
export function panel(g,p){
 const s=characterEngineStats(g,p);
 return {job:p.job,level:p.profile.level,hp:p.maxHp,mp:p.maxMp,attack:s.attack,
  theoreticalBasicDps:round(s.dps),damageBonus:round(s.b.damage-1),crit:round(s.b.crit),
  cooldownReduction:round(1-s.b.cooldown),damageReduction:round(1-s.b.defense),mpPerSec:round(s.regen),
  move:round(s.move),weapon:s.weapon,armor:s.armor,accessory:s.accessory,
  skillRanks:p.profile.upgrades,talentRanks:talentSpent(p.profile,p.job),unspent:p.profile.points,
  specialty:p.profile.specialty,evolutions:p.profile.evolutions,gear:p.profile.inventory,
  cards:p.profile.cardSlots,
  skills:actions.map((_,i)=>{const x=skillRuntime(g,p,i);return {name:x.base.name,cost:x.cost,cd:round(x.cd),baseResolvedDamage:round(x.damage)};})};
}
function closest(g,p){return g.enemies.filter(e=>e.hp>0).sort((a,b)=>(b.ritualAnchor?1:0)-(a.ritualAnchor?1:0)||dist(a,p)-dist(b,p)||a.id.localeCompare(b.id))[0];}
const priorities={water:[0,2,1,3],fenrir:[3,0,2,1],
 warrior:[2,1,0,3],mage:[1,2,0,3],archer:[2,1,0,3],fox:[3,0,2,1],
 cat:[1,0,2,3],flower:[1,2,3,0],summoner:[0,1,2,3]
};
// Fixed controller, not an optimal player. No potion, no reaction dodge;
// walks toward target to a class-appropriate range. Explicit aim, real inputs.
// Flower support skills aim at self; the current engine chooses lowest ally.
export function drive(g,p,policy,counts,options={}){
 if(p.hp<=0)return;
 const e=closest(g,p);if(!e){setInput(g,p.id,{dx:0,dy:0});return;}
 if(policy==='evade'){
  // A separate playability probe, not comparable to the fixed no-dodge baseline.
  // React only to real authored telegraphs and the actual available dash/potion.
  if(p.hp/p.maxHp<.38&&p.potions>0){setInput(g,p.id,{action:'potion',dx:0,dy:0});counts.requests.potion=(counts.requests.potion||0)+1;return;}
  if(e.iceCover&&(e.telegraph?.pattern===FENRIR_WOLF[3]||e.telegraph?.coverBreath||e.c4CoverPreparing)){
   const q=iceCoverSafePoint(e,p);if(q){const d=dist(p,q);if(d>5){setInput(g,p.id,{dx:(q.x-p.x)/d,dy:(q.y-p.y)/d,...((e.telegraph?.remaining??1)<.35&&d>55&&actionWait(g,p,'dash')<=DT?{action:'dash'}:{})});return;}setInput(g,p.id,{dx:0,dy:0});return;}
  }
  if(e.fenrirBoss&&e.telegraph?.pattern===PULL_PATTERN&&attackContains(p,e.telegraph)){
   const q=e.telegraph;let dx=p.x-q.x,dy=p.y-q.y;if(Math.hypot(dx,dy)<1){dx=1;dy=0;}const d=Math.hypot(dx,dy);
   setInput(g,p.id,{dx:dx/d,dy:dy/d,...(q.remaining<.65&&actionWait(g,p,'dash')<=DT?{action:'dash'}:{})});return;
  }
  const threats=[...g.enemies.flatMap(q=>[...humanHazardDanger(q),...tornadoDanger(q.c4Tornadoes)].map(a=>a.z)),...g.enemies.flatMap(q=>(q.iceCover?.blocks||[]).filter(b=>!b.landed&&b.remaining<=.27)),...g.enemies.flatMap(q=>q.fenrirHowl&&!q.fenrirHowl.hitIds.includes(p.id)?[{...fenrirHowlZone(q.fenrirHowl,.18),howl:true}]:[]),...g.enemies.flatMap(q=>(q.fenrirRocks||[]).filter(r=>r.remaining<=.27)),...g.enemies.flatMap(q=>q.telegraph&&q.telegraph.remaining<=(moonPattern(q.telegraph.pattern)?.58:.27)?[q.telegraph,...(q.telegraph.extra||[])]:[]),...(g.terrain?.zones||[]).filter(z=>z.remaining<=.27),...(g.hazards||[]).filter(z=>z.kind==='crystalMine'&&z.remaining<=.27||z.kind==='crystalShard'||moonHazard(z)&&z.delay<=0)];
  const danger=threats.find(z=>attackContains(p,z,5));
  if(danger){
   let {x:dx,y:dy}=danger.howl?{x:danger.x-p.x,y:danger.y-p.y}:attackExit(p,danger);const collapse=g.enemies.find(q=>q.telegraph?.pattern===FENRIR_WOLF[7]&&q.telegraph.remaining<=.27)?.telegraph;if(collapse&&[collapse,...collapse.extra].some(z=>attackContains(p,z,5))){const c=(collapse.safeLane+.5)*collapse.plan.width;dx=collapse.plan.vertical?c-p.x:0;dy=collapse.plan.vertical?0:c-p.y;}if(Math.hypot(dx,dy)<1){dx=p.x-e.x;dy=p.y-e.y;}if(Math.hypot(dx,dy)<1)dx=1;
   const l=Math.hypot(dx,dy),wantDash=actionWait(g,p,'dash')<=DT+1e-8;
   setInput(g,p.id,{dx:dx/l,dy:dy/l,...(wantDash?{action:'dash'}:{})});if(wantDash)counts.requests.dash=(counts.requests.dash||0)+1;return;
  }
 }
 const d=dist(e,p),melee=['warrior','cat','fenrir'].includes(p.job);
 const wanted=options.kiteRange??(melee?65:Math.min(220,characterEngineStats(g,p).reach*.60));
 let dx=0,dy=0;if(d>wanted+(options.kiteRange?4:12)){dx=(e.x-p.x)/d;dy=(e.y-p.y)/d;}
 else if(options.kiteRange&&d<wanted-4&&d>0){
  const a=Math.atan2(p.y-e.y,p.x-e.x);let best=-Infinity;
  for(const turn of [0,.42,-.42,.84,-.84,1.26,-1.26,1.57,-1.57]){
   const x=Math.cos(a+turn),y=Math.sin(a+turn),nx=Math.max(40,Math.min(920,p.x+x*60)),ny=Math.max(40,Math.min(600,p.y+y*60));
   const score=Math.hypot(nx-e.x,ny-e.y)+.2*Math.hypot(nx-p.x,ny-p.y);
   if(score>best){best=score;dx=x;dy=y;}
  }
 }
 const aim={dx,dy,aimX:e.x,aimY:e.y};let action='';
 if(policy==='rotation'||policy==='evade'){
  for(const n of priorities[p.job]){
   const a=actions[n],rt=skillRuntime(g,p,n);
   if(p.job==='water'&&rt?.base.kind==='waterShield'&&(p.hp/p.maxHp>.8||!e.telegraph))continue;
   if(p.job==='water'&&rt?.base.kind==='waterLotus'&&p.hp/p.maxHp>.8)continue;
   if(p.job==='flower'&&n===1&&g.players.every(q=>q.hp/q.maxHp>.78))continue;
   if(p.job==='cat'&&n===3&&!(e.moonMarks>=2))continue;
   if(p.job==='summoner'&&n===3&&p.summons.length<2)continue;
   if(p.job==='warrior'&&n===3&&!e.telegraph)continue;
   if(!rt||d>(melee?180:420)||options.allowSkill&&!options.allowSkill(rt,e,d))continue;
   if(actionWait(g,p,a)<=DT+1e-8){action=a;break;}
  }
  if(!action&&actions.some((a,i)=>p.cooldowns[a]<=DT&&p.mp<skillRuntime(g,p,i).cost))counts.manaLimitedTicks++;
 }
 if(!action&&d<=characterEngineStats(g,p).reach&&actionWait(g,p,'attack')<=DT+1e-8)action='attack';
 if(action){counts.requests[action]=(counts.requests[action]||0)+1;
  if(p.job==='flower'&&['skill1','skill2'].includes(action)){aim.aimX=p.x;aim.aimY=p.y;}
  setInput(g,p.id,{...aim,action});
 }else setInput(g,p.id,aim);
}
// No synthetic damage. A single dummy is the stock practice dummy with the
// other two removed; group is the stock 3 targets. Moving/boss use stock HP.
export function trainingTrial(job,level,build,scenario,policy,seed=123,variant=0){
 return seeded(seed,()=>{
  const g=createTrainingGame(job,scenario==='single'?'dummy':scenario,fixture(job,level,build,variant));
  if(scenario==='single')g.enemies=g.enemies.slice(0,1);
  // Stock dummy geometry and stationary flag. Neutral, very large HP pool
  // avoids killing a target or injecting an ice debuff into the rotation.
  if(['single','dummy'].includes(scenario))for(const e of g.enemies){e.maxHp=10000000;e.hp=e.maxHp/2;e.frozen=0;}
  const p=g.players[0];return {job,level,build,variant,scenario,policy,seed,panel:panel(g,p),...simulate(g,policy)};
 });
}
// Isolated stock spawn in one-room test. totalWaves=1 exercises the actual
// boss-spawn calculation without pretending a dungeon was cleared.
export function bossRoom(job,stage,difficulty,level,build,seed=123,policy='rotation',windows=WINDOWS){
 return seeded(seed,()=>{
  const p=fixture(job,level,build);
  for(const s of stages)for(const d of DIFFICULTY_IDS)p.clears[difficultyKey(s.id,d)]=1;
  const g=createGame(stage.id,false,true,Math.random,{difficulty,advanced:true});
  g.totalWaves=1;g.training={scenario:'stageBoss',metrics:freshTrainingMetrics()};
  addPlayer(g,'solo',job,p);step(g,DT);
  const initialBossHp=g.enemies.find(e=>e.kind==='boss')?.maxHp??0,initialRoomHp=g.enemies.reduce((n,e)=>n+e.maxHp,0);
  return {job,stage:stage.id,difficulty,level,build,seed,policy,initialBossHp,initialRoomHp,...simulate(g,policy,windows)};
 });
}
// Use actual LAN combat engine and roster; no network or user profile access.
// One opening boss room isolates party count and composition; LAN does not have
// solo talents/evolutions. Mark benchmark training only to suppress rewards.
export function partyTrial(jobs,seed=123,level=20){
 return seeded(seed,()=>{
  const g=createGame('forest',false,false,Math.random,{party:true});g.totalWaves=1;
  g.training={scenario:'partyBoss',metrics:freshTrainingMetrics()};
  jobs.forEach((job,i)=>addPlayer(g,'p'+i,job,fixture(job,level,'regular')));
  step(g,DT);
  const initialBossHp=g.enemies.find(e=>e.kind==='boss')?.maxHp??0;
  return {jobs,level,seed,initialBossHp,talentsEnabled:g.players.some(p=>p.talentsEnabled),...simulate(g,'rotation')};
 });
}
function simulate(g,policy,requestedWindows=WINDOWS){
 const start=g.time,startHp=g.players.map(p=>p.hp),startProfile=g.players.map(p=>JSON.stringify(p.profile));
 const c={manaLimitedTicks:0,requests:{},shieldTicks:0,invTicks:0,netHpLoss:0,minMpRatio:1,minHpRatio:1,mpSamples:0};
 const frames=Math.round(requestedWindows.at(-1)/DT),windows=[];
 for(let i=1;i<=frames;i++){
  if(g.phase==='playing'){
   const before=g.players.map(p=>p.hp);
   for(const p of g.players)drive(g,p,policy,c);
   step(g,DT);
   for(const [j,p] of g.players.entries()){
    c.netHpLoss+=Math.max(0,before[j]-p.hp);
    c.minMpRatio=Math.min(c.minMpRatio,p.mp/p.maxMp);c.minHpRatio=Math.min(c.minHpRatio,p.hp/p.maxHp);
    c.shieldTicks+=+(p.shield>0);c.invTicks+=+(p.inv>0);c.mpSamples++;
   }
  }
  if(requestedWindows.some(w=>Math.round(w/DT)===i)){
   const t=trainingSummary(g),elapsed=g.time-start,window=i*DT;
   windows.push({window,elapsed:round(elapsed),outcome:g.phase,damage:t.totalDamage,
    dps:round(t.totalDamage/Math.max(DT,elapsed)),windowDps:round(t.totalDamage/window),
    basicDamage:t.basicDamage,skillDamage:t.skillDamage,dotDamage:t.dotDamage,byKind:{...t.byKind},
    skillHealing:t.skillHealing,netHpLoss:c.netHpLoss,hp:g.players.map(p=>round(p.hp)),mp:g.players.map(p=>round(p.mp)),
    shieldDuty:round(c.shieldTicks/Math.max(1,c.mpSamples)),invDuty:round(c.invTicks/Math.max(1,c.mpSamples)),
    minHpRatio:round(c.minHpRatio),minMpRatio:round(c.minMpRatio),manaLimitedTicks:c.manaLimitedTicks,
    requests:{...c.requests},remainingEnemies:g.enemies.length});
  }
 }
 return {startHp,windows,profileUnchanged:g.players.every((p,i)=>JSON.stringify(p.profile)===startProfile[i])};
}
export function runBaseline(seeds=[123]){
 const training=[],bossRooms=[],parties=[];
 for(const seed of seeds){
  for(const job of JOBS){
   for(const level of LEVELS)for(const build of ['naked','regular']){
    for(const scenario of ['single','dummy','moving','boss'])training.push(trainingTrial(job,level,build,scenario,'rotation',seed));
    training.push(trainingTrial(job,level,build,'single','basic',seed));
   }
   for(const build of STRESS)for(const variant of [0,1])for(const scenario of ['single','dummy','moving','boss'])
    training.push(trainingTrial(job,60,build,scenario,'rotation',seed,variant));
   for(const stage of stages)for(const difficulty of DIFFICULTY_IDS)
    bossRooms.push(bossRoom(job,stage,difficulty,recommendedLevel(stage,difficulty),'regular',seed));
  }
  for(const level of [1,20])for(const n of [1,2,3,4]){parties.push(partyTrial(Array(n).fill('warrior'),seed,level),partyTrial(Array(n).fill('flower'),seed,level));if(n>=2)parties.push(partyTrial(['warrior','flower','mage','archer'].slice(0,n),seed,level));}
 }
 return {schema:1,seeds,training,bossRooms,parties};
}

// Actual selected ten-king room, with all escort mobs and challenge scaling.
// Earlier rounds are cleared only to enter the target room: this does NOT
// claim a full ten-round human playthrough. Profiles are disposable fixtures.
export function rushBossTrial(job,level,seed=123,wave=4){
 return seeded(seed,()=>{
  const profile=fixture(job,level,'regular');profile.clears=Object.fromEntries(stages.map(s=>[s.id,1]));
  const g=createGame('forest',false,true,Math.random,{advanced:true,mode:'rush'}),p=addPlayer(g,'solo',job,profile);step(g,DT);
  for(let i=1;i<wave;i++){
   for(const e of g.enemies)e.hp=0;step(g,DT);if(g.enemies.some(e=>e.mushroomChild)){for(const e of g.enemies)e.hp=0;step(g,DT);}
   const gate=g.portal;if(!gate)throw Error('rush room transition missing');Object.assign(p,{x:gate.x,y:gate.y});setInput(g,p.id,{});step(g,DT);
  }
  if(g.stage!==stages[wave-1].id||g.wave!==wave)throw Error('wrong rush room');
  const boss=g.enemies.find(e=>e.kind==='boss');
  const bossHp=boss.maxHp,bossBudget=boss.mushroomHpBudget||boss.maxHp,fullKit=!!boss.moonKnightEnhanced,start=g.time,c={requests:{},manaLimitedTicks:0};let minHpRatio=1;
  for(let i=0;i<90/DT&&g.phase==='playing';i++){drive(g,p,'evade',c);step(g,DT);minHpRatio=Math.min(minHpRatio,p.hp/p.maxHp);}
  return {job,level,seed,wave,bossHp,bossBudget,fullKit,outcome:g.phase,elapsed:round(g.time-start),minHpRatio:round(minHpRatio)};
 });
}

export const rushMoonTrial=(job,level,seed=123)=>rushBossTrial(job,level,seed,4);
