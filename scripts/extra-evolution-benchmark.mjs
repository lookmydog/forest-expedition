// Paired deterministic simulations: same equipment, points, talents, input policy
// and seed, only the extra evolutions vary. Real engine, no user save.
import fs from 'node:fs';
import {EXTRA_EVOLUTIONS} from '../src/extra-evolutions.mjs';
import {kitIds,kitLoadout,kitExtraSpent} from '../src/class-kits.mjs';
import {createGame,addPlayer,actionWait,step,setInput,skillRuntime,combatBonuses,stages,sanitizeProfile} from '../src/engine.mjs';
import {createTrainingGame} from '../src/training-room.mjs';
import {freshTrainingMetrics,trainingSummary} from '../src/training-telemetry.mjs';
import {seeded,fixture} from './balance-harness.mjs';
import {talentState,talentTrees,talentSpent} from '../src/talents.mjs';
import {DIFFICULTY_IDS,difficultyKey} from '../src/difficulty.mjs';
import {attackExit,attackContains} from '../src/attack-geometry.mjs';
import {summonActors,SUMMONS} from '../src/summoner.mjs';
const dt=.05,actions=['skill','skill1','skill2','skill3'];
const jobs=Object.keys(EXTRA_EVOLUTIONS),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const lists={
 warrior:[['warriorRend','break','spin','warriorRally'],['warriorBash','warriorRiposte','guard','spin'],['warriorRend','warriorBash','warriorRiposte','warriorRally']],
 mage:[['magmaMark','fire','ice','lightning'],['iceWall','blindMist','ice','lightning'],['magmaMark','fire','starShift','guard']],
 archer:[['eagleFocus','snipe','triple','windPierce'],['thornVolley','trap','rain','windPierce'],['snipe','eagleFocus','thornVolley','windPierce']],
 fox:[['foxTail','foxSoul','foxDouble','foxRelease'],['foxDouble','foxClone','foxTail','foxSoul'],['foxBind','foxTail','foxSoul','foxOrbit']],
 cat:[['moonTwin','moonReap','moonStep','moonVeil'],['moonTwin','moonReturn','moonReap','moonBlade'],['moonVeil','moonReturn','moonField','moonBurst']],
 flower:[['thornSeed','spiritBloom','vineBolt','springWard'],['springWard','pureDew','healBloom','bloomBurst'],['thornSeed','spiritBloom','pureDew','bloomField']],
 summoner:[['summonWolf','dreamDeploy','dreamBurst','dreamProtect'],['summonBird','dreamSwap','dreamBurst','summonGolem'],['summonGolem','dreamProtect','dreamDeploy','dreamSwap']]
};
const priorities={
 warrior:['warriorRally','warriorBash','warriorRiposte','warriorRend','break','spin','guard','charge'],
 mage:['magmaMark','iceWall','ice','fire','lightning','blindMist','guard','starShift'],
 archer:['eagleFocus','trap','thornVolley','snipe','rain','triple','windPierce','backshot'],
 fox:['foxRelease','foxTail','foxSoul','foxDouble','foxOrbit','foxCharm','foxBind','foxClone'],
 cat:['moonVeil','moonField','moonStep','moonTwin','moonBlade','moonReap','moonBurst','moonReturn'],
 flower:['thornSeed','spiritBloom','vineBolt','bloomField','bloomBurst','pureDew','healBloom','springWard'],
 summoner:['summonWolf','summonBird','summonGolem','summonResonance','dreamBurst','dreamDeploy','dreamProtect','dreamSwap']
};
function build(job,list,gear,route,branch){
 const p=fixture(job,60,gear,route%2);p.points=59;p.upgrades=[0,0,0,0];p.talents={};
 p.evolutions=Array.from({length:8},(_,i)=>i<4?p.evolutions[i]||'':branch<0?'':EXTRA_EVOLUTIONS[job][i-4][branch].id);
 p.clears=Object.fromEntries(stages.flatMap(s=>DIFFICULTY_IDS.map(d=>[difficultyKey(s.id,d),1])));
 const isWar=job==='warrior',ranks=[0,0,0,0];p[isWar?'warriorLoadout':'classLoadout']=list;p[isWar?'warriorExtraRanks':'classExtraRanks']=ranks;p.classKitJob=job;
 for(const kind of list){const i=kitIds(job).indexOf(kind);(i<4?p.upgrades:ranks)[i%4]=3;p.points-=3;}
 for(const i of [route,(route+1)%3,(route+2)%3])for(const n of talentTrees[job][i].nodes)while(talentState(p,job,n.id).canBuy){p.talents[n.id]=(p.talents[n.id]||0)+1;p.points--;}
 return sanitizeProfile(p,job);
}
function trial(job,list,gear,route,branch,scene,seed){
 return seeded(seed,()=>{
  const profile=build(job,list,gear,route,branch);let g,p;
  if(scene==='boss'){
   g=createGame('rose',false,true,Math.random,{advanced:true,difficulty:gear==='regular'?'normal':process.env.HIGH_DIFFICULTY||'abyss'});g.totalWaves=1;g.training={scenario:'stageBoss',metrics:freshTrainingMetrics()};p=addPlayer(g,'p',job,profile);step(g,dt);if(g.phase!=='playing'||!g.enemies.some(e=>e.kind==='boss'))throw new Error('Boss fixture did not spawn: '+job+' '+gear);
  }else{
   g=createTrainingGame(job,'dummy',profile,list);p=g.players[0];if(scene==='single')g.enemies=g.enemies.slice(0,1);for(const e of g.enemies){e.hp=5e6;e.maxHp=1e7;}
  }
  const actual=kitLoadout(p),last={},casts={},bad=new Set();let frames=0,lowHP=1,lowMP=1,maxDefense=0,shield=0;
  const stamp=JSON.stringify(p.profile);
  for(let i=0;i<(scene==='boss'?75:30)/dt&&g.phase==='playing';i++){
   const e=g.enemies.filter(e=>e.hp>0&&!e.ritual).sort((a,b)=>(b.ritualAnchor?1:0)-(a.ritualAnchor?1:0)||dist(a,p)-dist(b,p))[0];
   if(!e){step(g,dt);continue;}
   const d=dist(e,p)||1,desired=['warrior','cat'].includes(job)?75:job==='archer'?270:200;
   const direction=d>desired+20?1:d<desired-65&&desired>100?-1:0;
   let v={dx:direction*(e.x-p.x)/d,dy:direction*(e.y-p.y)/d,aimX:e.x,aimY:e.y};
   const danger=scene==='boss'?[...g.enemies.flatMap(q=>q.telegraph&&q.telegraph.remaining<.3?[q.telegraph,...(q.telegraph.extra||[])]:[]),...(g.terrain?.zones||[]).filter(z=>z.remaining<.3)].find(z=>attackContains(p,z,6)):null;
   if(scene==='boss'&&p.hp/p.maxHp<.35&&p.potions>0)v.action='potion';
   if(!v.action&&danger){let {x,y}=attackExit(p,danger);if(Math.hypot(x,y)<1){x=p.x-e.x;y=p.y-e.y;}if(Math.hypot(x,y)<1)x=1;const m=Math.hypot(x,y);v.dx=x/m;v.dy=y/m;if(actionWait(g,p,'dash')<=dt)v.action='dash';}
   let order=priorities[job];
   if(job==='summoner'){const wanted=actual.filter(k=>SUMMONS[k]).slice(0,2);order=[...wanted.filter(k=>!summonActors(p).some(s=>s.summonKind===k)),...order.filter(k=>!SUMMONS[k]||wanted.includes(k))];}
   for(const kind of v.action?[]:order){
    const n=actual.indexOf(kind);if(n<0)continue;const a=actions[n];if(actionWait(g,p,a)>dt+1e-8)continue;
    if(['healBloom','pureDew','springWard'].includes(kind)&&p.hp/p.maxHp>.84&&!danger)continue;
    if(kind==='guard'&&!danger&&p.hp/p.maxHp>.7)continue;
    if(['starShift','dreamSwap','dreamProtect'].includes(kind)&&!danger)continue;
    if(kind==='moonReturn'&&d>140||['moonTwin','moonReap','moonBurst'].includes(kind)&&d>150||kind==='foxTail'&&d>175||kind.startsWith('warrior')&&kind!=='warriorRally'&&d>155)continue;
    if(kind==='moonReap'&&(!e.moonMarks||e.moonOwner!==p.id)&&actual.includes('moonTwin'))continue;
    if(kind==='dreamDeploy'&&d>360)continue;
    if(['healBloom','pureDew','springWard'].includes(kind)){v.aimX=p.x;v.aimY=p.y;}
    if(['dreamProtect','dreamSwap'].includes(kind)){const pet=summonActors(p)[0];if(pet){v.aimX=pet.x;v.aimY=pet.y;}}
    v.action=a;break;
   }
   if(!v.action&&d<(desired<=100?128:430)&&actionWait(g,p,'attack')<=dt+1e-8)v.action='attack';
   const prior={...p.skillFloorUntil};setInput(g,p.id,v);step(g,dt);
   for(let n=0;n<4;n++){const a=actions[n],until=p.skillFloorUntil?.[a];if(until&&until!==prior[a]){const kind=actual[n],base=skillRuntime(g,p,n).base.cd;casts[kind]=(casts[kind]||0)+1;if(last[kind]!==undefined&&g.time-last[kind]+1e-6<(kind==='foxDouble'?15:base*.55))bad.add('recast '+kind);last[kind]=g.time;}}
   frames++;lowHP=Math.min(lowHP,p.hp/p.maxHp);lowMP=Math.min(lowMP,p.mp/p.maxMp);maxDefense=Math.max(maxDefense,1-combatBonuses(p).defense);shield+=+(p.shield>0);
   if(!Number.isFinite(p.hp+p.mp)||p.mp<-.0001||p.mp>p.maxMp+.0001||p.hp>p.maxHp+.0001||maxDefense>.500001||p.shieldBudget>3.50001||p.refundBudget>8.0001||p.foxPower>100.001||p.foxPower<0||summonActors(p).length>2)bad.add('budget');
  }
  if(JSON.stringify(p.profile)!==stamp)bad.add('profile');if(talentSpent(p.profile,job)+kitExtraSpent(p.profile)+p.profile.upgrades.reduce((n,v)=>n+v,0)+p.profile.points>59)bad.add('points');
  const t=trainingSummary(g);return {job,route,gear,branch,scene,seed,dps:t.dps,damage:t.totalDamage,healing:t.totalHealing,elapsed:t.seconds,outcome:g.phase,lowHP,lowMP,maxDefense,shieldDuty:shield/Math.max(1,frames),casts,violations:[...bad]};
 });
}
const rows=[];
for(const job of (process.env.JOB?[process.env.JOB]:jobs)){
 for(let route=0;route<3;route++)for(const gear of (process.env.GEAR?[process.env.GEAR]:['regular','fierce']))for(const scene of (process.env.SCENE?[process.env.SCENE]:['single','boss']))for(const seed of [123,456])for(const b of [-1,0,1])rows.push(trial(job,lists[job][route],gear,route,b,scene,seed));
 console.log(job,rows.length);
}
const groups=new Map();for(const r of rows){const key=[r.job,r.route,r.gear,r.scene,r.seed].join('/');(groups.has(key)?groups.get(key):groups.set(key,[]).get(key)).push(r);}
const changes=[...groups.values()].flatMap(([base,...options])=>options.map(r=>({...r,delta:base.dps>0?(r.dps/base.dps-1)*100:null,baseOutcome:base.outcome,baseElapsed:base.elapsed,baseLowHP:base.lowHP})));
const summary={runs:rows.length,pairs:changes.length,violations:rows.filter(r=>r.violations.length).length,
 byJob:jobs.filter(job=>rows.some(r=>r.job===job)).map(job=>{const r=changes.filter(x=>x.job===job),dummy=r.filter(x=>x.scene!=='boss'),boss=r.filter(x=>x.scene==='boss');return {job,dummyMin:dummy.length?Math.min(...dummy.map(x=>x.delta)):null,dummyMax:dummy.length?Math.max(...dummy.map(x=>x.delta)):null,dummyAverage:dummy.length?dummy.reduce((n,x)=>n+x.delta,0)/dummy.length:null,bossWins:boss.filter(x=>x.outcome==='won').length,bossTotal:boss.length,baseWins:rows.filter(x=>x.job===job&&x.scene==='boss'&&x.branch===-1&&x.outcome==='won').length,bossDeaths:boss.filter(x=>x.outcome==='lost').length,baseDeaths:boss.filter(x=>x.baseOutcome==='lost').length/2};}),
 outliers:changes.filter(r=>r.scene!=='boss'&&r.delta>10).sort((a,b)=>b.delta-a.delta),violationsDetail:rows.filter(r=>r.violations.length)};
fs.writeFileSync(process.argv[2]||'/tmp/extra-evolution-balance.json',JSON.stringify({summary,rows}));console.log(JSON.stringify(summary,null,2));if(summary.violations)process.exitCode=1;
