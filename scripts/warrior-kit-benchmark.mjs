// Same live engine as the game, fixed controller, two deterministic seeds.
// All 70 unordered 8-of-4 sets; 4 levels, three training scenarios, plus five
// stacked gear stress variants. Each build spends an actual legal point budget.
import fs from 'node:fs';
import {createTrainingGame} from '../src/training-room.mjs';
import {createGame,addPlayer,stages,actionWait,skillRuntime,setInput,step,sanitizeProfile,combatBonuses} from '../src/engine.mjs';
import {WARRIOR_IDS,WARRIOR_DEFAULT,warriorCounterReady,warriorLoadout,warriorRallyDefense} from '../src/warrior-kit.mjs';
import {talentTrees,talentState,talentSpent} from '../src/talents.mjs';
import {difficultyKey,DIFFICULTY_IDS} from '../src/difficulty.mjs';
import {trainingSummary,freshTrainingMetrics} from '../src/training-telemetry.mjs';
import {seeded,fixture,STRESS} from './balance-harness.mjs';
const dt=.05,seconds=30,seeds=[123,456],levels=[1,20,40,60];
export function combinations(a,n){if(!n)return[[]];return a.flatMap((v,i)=>combinations(a.slice(i+1),n-1).map(r=>[v,...r]));}
const all=combinations(WARRIOR_IDS,4);
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),round=x=>Math.round(x*100)/100;
function buildProfile(level,gear,loadout,route,legacy=false){
 const p=fixture('warrior',level,gear,route%2);p.points=level-1;p.talents={};p.upgrades=[0,0,0,0];p.warriorExtraRanks=[0,0,0,0];p.clears={forest:1,marsh:1,ruins:1,temple:1};p.warriorLoadout=loadout;
 // Spend skill ranks on equipped abilities, never unequipped. Higher tiers put
 // equal point budgets into ranks across all sets.
 for(let rank=0;rank<3&&level>=20;rank++)for(const kind of loadout){if(p.points<=0)break;const i=WARRIOR_IDS.indexOf(kind);(i<4?p.upgrades:p.warriorExtraRanks)[i<4?i:i-4]++;p.points--;}
 const order=[route,(route+1)%3,(route+2)%3];
 for(const i of order)for(const n of talentTrees.warrior[i].nodes.filter(n=>!legacy||!n.kit))while(talentState(p,'warrior',n.id).canBuy){p.talents[n.id]=(p.talents[n.id]||0)+1;p.points--;}
 return sanitizeProfile(p,'warrior');
}
function trial(loadout,level,gear,scenario,seed,route,legacy=false){
 return seeded(seed,()=>{
  const profile=buildProfile(level,gear,loadout,route,legacy),late=scenario.startsWith('rose-');
  let g,p;
  if(late){for(const stage of stages)for(const d of DIFFICULTY_IDS)profile.clears[difficultyKey(stage.id,d)]=1;g=createGame('rose',false,true,Math.random,{difficulty:scenario.slice(5),advanced:true});g.totalWaves=1;g.training={scenario:'stageBoss',metrics:freshTrainingMetrics()};p=addPlayer(g,'solo','warrior',profile);step(g,dt);}
  else{g=createTrainingGame('warrior',scenario==='single'?'dummy':scenario,profile,loadout);p=g.players[0];}
  if(legacy){g.warriorKit=false;p.warriorKit=false;} // historical phase-2 default slots and talents, same stats & policy.
  if(scenario==='single')g.enemies=g.enemies.slice(0,1);
  if(['single','dummy'].includes(scenario))for(const e of g.enemies){e.hp=5e6;e.maxHp=1e7;e.frozen=0;}
  const actualLoadout=warriorLoadout(p),casts={},lastCast={},minGap={},bad=[],damageSamples=[];
  let defense=0,shield=0,inv=0,shieldBudget=0,mpLow=1,hpLow=1,frames=0,netHpLoss=0,combo=0,rally=0;
  const profileStamp=JSON.stringify(p.profile);
  for(let i=0;i<(late?60:seconds)/dt&&g.phase==='playing';i++){
   const e=g.enemies.filter(e=>e.hp>0).sort((a,b)=>(b.ritualAnchor?1:0)-(a.ritualAnchor?1:0)||dist(a,p)-dist(b,p))[0];
   if(!e){step(g,dt);continue;}
   const d=dist(e,p),threat=g.enemies.some(x=>x.telegraph&&x.telegraph.remaining<.28&&dist(x.telegraph,p)<x.telegraph.radius+10);
   const v={dx:d>77?(e.x-p.x)/d:0,dy:d>77?(e.y-p.y)/d:0,aimX:e.x,aimY:e.y};
   if(late&&p.hp/p.maxHp<.35&&p.potions>0)v.action='potion';
   const danger=late?[...g.enemies.flatMap(q=>q.telegraph&&q.telegraph.remaining<.27?[q.telegraph,...(q.telegraph.extra||[])]:[]),...(g.terrain?.zones||[]).filter(z=>z.remaining<.27)].find(z=>dist(z,p)<z.radius+5&&dist(z,p)>=(z.inner||0)):null;
   if(!v.action&&danger){
    const guardIndex=actualLoadout.indexOf('guard'),guard=guardIndex===0?'skill':'skill'+guardIndex;
    if(guardIndex>=0&&actionWait(g,p,guard)<=dt+1e-8)v.action=guard;
    else{let dx=p.x-danger.x,dy=p.y-danger.y;if(Math.hypot(dx,dy)<1){dx=p.x-e.x;dy=p.y-e.y;}if(Math.hypot(dx,dy)<1)dx=1;const m=Math.hypot(dx,dy);v.dx=dx/m;v.dy=dy/m;if(actionWait(g,p,'dash')<=dt+1e-8)v.action='dash';}
   }
   const candidates=[
    ...(threat?['guard','warriorBash']:[]),
    ...(warriorCounterReady(p,g.time)?['warriorRiposte']:[]),
    'warriorRend','break','charge','spin','warriorRiposte','warriorBash',
    ...(!warriorRallyDefense(p)&&(scenario==='boss'||late||scenario==='moving')?['warriorRally']:[])
   ];
   for(const kind of v.action?[]:candidates){const n=actualLoadout.indexOf(kind);if(n<0||d>180)continue;const a=n?'skill'+n:'skill';if(actionWait(g,p,a)<=dt+1e-8){v.action=a;break;}}
   if(!v.action&&d<=105&&actionWait(g,p,'attack')<=dt+1e-8)v.action='attack';
   const before=p.hp,at=g.time,prior={...p.skillFloorUntil};setInput(g,p.id,v);step(g,dt);
   for(let n=0;n<4;n++){const a=n?'skill'+n:'skill',until=p.skillFloorUntil?.[a];if(until&&until!==prior[a]){const kind=actualLoadout[n],base=skillRuntime(g,p,n).base.cd;casts[kind]=(casts[kind]||0)+1;if(lastCast[kind]!==undefined){const gap=g.time-lastCast[kind];minGap[kind]=Math.min(minGap[kind]??Infinity,gap);if(gap+1e-7<base*.55)bad.push('cooldown floor '+kind);}lastCast[kind]=g.time;}}
   defense=Math.max(defense,1-combatBonuses(p).defense);shield+=+(p.shield>0);inv+=+(p.inv>0);shieldBudget=Math.max(shieldBudget,p.shieldBudget||0);mpLow=Math.min(mpLow,p.mp/p.maxMp);hpLow=Math.min(hpLow,p.hp/p.maxHp);netHpLoss+=Math.max(0,before-p.hp);frames++;
   if(p.warriorRally?.ttl>0)rally++;
   combo+=g.fx.filter(f=>['warriorCleave','warriorCounter'].includes(f.kind)&&f.ttl===f.visualDuration).length;
   if(!Number.isFinite(p.hp+p.mp)||p.mp<-.00001||p.mp>p.maxMp+.0001||p.hp>p.maxHp+.0001||defense>.500001)bad.push('nonfinite or budget');
  }
  const t=trainingSummary(g);
  if(JSON.stringify(p.profile)!==profileStamp)bad.push('training changed profile');
  const spent=talentSpent(p.profile,'warrior')+p.profile.upgrades.reduce((a,b)=>a+b,0)+(p.profile.warriorExtraRanks||[]).reduce((a,b)=>a+b,0)+p.profile.points;
  if(spent>level-1)bad.push('skill points');
  return {loadout,level,gear,scenario,seed,route,legacy,dps:round(t.dps),damage:t.totalDamage,elapsed:round(t.seconds),outcome:g.phase,hp:round(p.hp/p.maxHp),hpLow:round(hpLow),mpLow:round(mpLow),defense:round(defense),shieldDuty:round(shield/Math.max(1,frames)),invDuty:round(inv/Math.max(1,frames)),rallyDuty:round(rally/Math.max(1,frames)),netHpLoss,casts,combo,spent,violations:[...new Set(bad)]};
 });
}
const result=[];
if(process.argv.includes('--supplement')){
 for(const seed of seeds)for(const level of levels){
  for(const scenario of ['single','dummy','boss','moving'])result.push(trial(WARRIOR_DEFAULT,level,'regular',scenario,seed,0,true));
  for(const loadout of all)result.push(trial(loadout,level,'regular','moving',seed,0));
 }
 for(const seed of seeds)for(const scenario of ['rose-normal','rose-abyss']){
  for(const loadout of all)result.push(trial(loadout,60,'regular',scenario,seed,0));
  result.push(trial(WARRIOR_DEFAULT,60,'regular',scenario,seed,0,true));
 }
 for(const gear of STRESS)for(const route of [0,1,2])for(const scenario of ['single','boss'])result.push(trial(WARRIOR_DEFAULT,60,gear,scenario,123,route,true));
 fs.writeFileSync(process.argv[2]||'warrior-kit-supplement.json',JSON.stringify(result));
 console.log(JSON.stringify({runs:result.length,violations:result.filter(r=>r.violations.length).length,late:['rose-normal','rose-abyss'].map(s=>({scenario:s,won:result.filter(r=>r.scenario===s&&!r.legacy&&r.outcome==='won').length,total:result.filter(r=>r.scenario===s&&!r.legacy).length,legacy:result.filter(r=>r.scenario===s&&r.legacy)}))},null,2));
 if(result.some(r=>r.violations.length))process.exitCode=1;
 process.exit();
}
for(const seed of seeds)for(const level of levels)for(const scenario of ['single','dummy','boss']){
 for(const loadout of all)result.push(trial(loadout,level,'regular',scenario,seed,0));
 result.push(trial(WARRIOR_DEFAULT,level,'regular',scenario,seed,0,true));
}
for(const gear of STRESS)for(const route of [0,1,2])for(const scenario of ['single','boss']){
 for(const loadout of all)result.push(trial(loadout,60,gear,scenario,123,route));
 result.push(trial(WARRIOR_DEFAULT,60,gear,scenario,123,route,true));
}
fs.writeFileSync(process.argv[2]||'warrior-kit-benchmark.json',JSON.stringify(result));
const groups=[];
for(const level of levels)for(const scenario of ['single','dummy','boss']){
 const rows=result.filter(r=>r.level===level&&r.gear==='regular'&&r.scenario===scenario&&!r.legacy),legacy=result.filter(r=>r.level===level&&r.gear==='regular'&&r.scenario===scenario&&r.legacy);
 const score=loadout=>rows.filter(r=>r.loadout.join(',')===loadout.join(',')).reduce((a,r)=>a+r.dps,0)/seeds.length;
 const sorted=all.map(l=>({loadout:l,dps:round(score(l))})).sort((a,b)=>b.dps-a.dps);
 groups.push({level,scenario,best:sorted[0],median:sorted[35],worst:sorted.at(-1),legacyDps:round(legacy.reduce((a,r)=>a+r.dps,0)/legacy.length),defaultDps:round(score(WARRIOR_DEFAULT)),won:rows.filter(r=>r.outcome==='won').length,total:rows.length});
}
const stress=result.filter(r=>r.gear!=='regular'&&!r.legacy),violations=result.filter(r=>r.violations.length);
console.log(JSON.stringify({runs:result.length,combos:all.length,violations:violations.length,examples:violations.slice(0,3),groups,stress:{runs:stress.length,maxSingle:stress.filter(r=>r.scenario==='single').sort((a,b)=>b.dps-a.dps)[0],maxDefense:Math.max(...stress.map(r=>r.defense)),maxShieldDuty:Math.max(...stress.map(r=>r.shieldDuty)),maxRallyDuty:Math.max(...stress.map(r=>r.rallyDuty))}},null,2));
if(violations.length)process.exitCode=1;
