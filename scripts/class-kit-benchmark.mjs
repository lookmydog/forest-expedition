import {attackContains,attackExit} from '../src/attack-geometry.mjs';
import fs from 'node:fs';
import {createTrainingGame} from '../src/training-room.mjs';
import {createGame,addPlayer,stages,actionWait,skillRuntime,setInput,step,sanitizeProfile,combatBonuses} from '../src/engine.mjs';
import {CLASS_EXTRA,CLASS_PRESETS,kitIds,defaultKit,validKitLoadout,kitLoadout,kitExtraSpent} from '../src/class-kits.mjs';
import {talentTrees,talentState,talentSpent} from '../src/talents.mjs';
import {difficultyKey,DIFFICULTY_IDS} from '../src/difficulty.mjs';
import {trainingSummary,freshTrainingMetrics} from '../src/training-telemetry.mjs';
import {seeded,fixture,STRESS} from './balance-harness.mjs';
import {SUMMONS,summonActors} from '../src/summoner.mjs';
const dt=.05,seedList=[123,456],levels=[1,20,40,60];
export const combinations=(a,n)=>n?a.flatMap((v,i)=>combinations(a.slice(i+1),n-1).map(r=>[v,...r])):[[]];
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),round=n=>Math.round(n*100)/100;
const priorities={mage:['magmaMark','iceWall','ice','fire','lightning','blindMist','guard','starShift'],archer:['eagleFocus','trap','thornVolley','snipe','rain','triple','windPierce','backshot'],fox:['foxRelease','foxTail','foxSoul','foxDouble','foxOrbit','foxCharm','foxBind','foxClone'],cat:['moonVeil','moonField','moonStep','moonTwin','moonBlade','moonReap','moonBurst','moonReturn'],flower:['thornSeed','spiritBloom','vineBolt','bloomField','bloomBurst','pureDew','healBloom','springWard'],summoner:['summonWolf','summonBird','summonGolem','summonResonance','dreamBurst','dreamDeploy','dreamProtect','dreamSwap']};
function build(job,level,gear,loadout,route,legacy){
 const p=fixture(job,level,gear,route%2);p.points=level-1;p.talents={};p.upgrades=[0,0,0,0];p.classExtraRanks=[0,0,0,0];p.classKitJob=job;p.classLoadout=loadout;
 for(const stage of stages)for(const d of DIFFICULTY_IDS)p.clears[difficultyKey(stage.id,d)]=1;
 for(let r=0;r<3&&level>=20;r++)for(const k of loadout)if(p.points>0){const i=kitIds(job).indexOf(k);(i<4?p.upgrades:p.classExtraRanks)[i<4?i:i-4]++;p.points--;}
 for(const i of [route,(route+1)%3,(route+2)%3])for(const n of talentTrees[job][i].nodes.filter(n=>!legacy||!n.kit))while(talentState(p,job,n.id).canBuy){p.talents[n.id]=(p.talents[n.id]||0)+1;p.points--;}
 return sanitizeProfile(p,job);
}
function selectRoute(job,l){return CLASS_PRESETS[job].map((b,i)=>({i,n:b.ids.filter(k=>l.includes(k)).length})).sort((a,b)=>b.n-a.n)[0].i}
export function trial(job,loadout,level,gear,scenario,seed,route=selectRoute(job,loadout),legacy=false,limit=undefined){
 return seeded(seed,()=>{
  const profile=build(job,level,gear,loadout,route,legacy),late=scenario.startsWith('rose-');let g,p;
  if(late){g=createGame('rose',false,true,Math.random,{difficulty:scenario.slice(5),advanced:true,classKit:!legacy});g.totalWaves=1;g.training={scenario:'stageBoss',metrics:freshTrainingMetrics()};p=addPlayer(g,'p',job,profile);step(g,dt);g.discoveryPlan=null;}
  else {g=createTrainingGame(job,scenario==='single'?'dummy':scenario,profile,loadout);p=g.players[0];}
  if(legacy){g.classKit=false;p.classKit=false;}
  if(scenario==='single')g.enemies=g.enemies.slice(0,1);
  if(['single','dummy'].includes(scenario))for(const e of g.enemies){e.hp=5e6;e.maxHp=1e7;e.frozen=0;e.cd=9999;}
  const actual=kitLoadout(p),last={},casts={},bad=new Set();let frames=0,lowHP=1,lowMP=1,heal=0,maxDefense=0,shield=0,maxInv=0,tot=0;
  const stamp=JSON.stringify(p.profile);
  for(let i=0;i<(limit??(late?60:30))/dt&&g.phase==='playing';i++){
   const e=g.enemies.filter(e=>e.hp>0&&!e.ritual).sort((a,b)=>(b.ritualAnchor?1:0)-(a.ritualAnchor?1:0)||dist(a,p)-dist(b,p))[0];
   if(!e){step(g,dt);continue;}
   const d=dist(e,p)||1,desired=job==='cat'?75:job==='archer'?280:job==='fox'?200:230;
   let v={dx:d>desired+30?(e.x-p.x)/d:d<desired-65&&job!=='cat'?(p.x-e.x)/d:0,dy:d>desired+30?(e.y-p.y)/d:d<desired-65&&job!=='cat'?(p.y-e.y)/d:0,aimX:e.x,aimY:e.y};
   if(late&&p.hp/p.maxHp<.35&&p.potions>0)v.action='potion';
   const danger=(late||scenario==='boss'||scenario==='moving')?[...g.enemies.flatMap(q=>q.telegraph&&q.telegraph.remaining<.27?[q.telegraph,...(q.telegraph.extra||[])]:[]),...(g.terrain?.zones||[]).filter(z=>z.remaining<.27)].find(z=>attackContains(p,z,6)):null;
   if(!v.action&&danger){let {x,y}=attackExit(p,danger);if(Math.hypot(x,y)<1){x=p.x-e.x;y=p.y-e.y;}if(Math.hypot(x,y)<1)x=1;let m=Math.hypot(x,y);v.dx=x/m;v.dy=y/m;const guard=actual.indexOf('guard');if(guard>=0&&actionWait(g,p,guard?'skill'+guard:'skill')<=dt+1e-8)v.action=guard?'skill'+guard:'skill';else if(actionWait(g,p,'dash')<=dt+1e-8)v.action='dash';}
   let order=priorities[job];if(job==='flower'&&p.hp/p.maxHp<.7)order=['healBloom','bloomBurst','pureDew','springWard',...order];if(job==='summoner'){const wanted=['summonWolf','summonBird','summonGolem'].filter(k=>actual.includes(k)).slice(0,2);order=[...wanted.filter(k=>!summonActors(p).some(s=>s.summonKind===k)),...order.filter(k=>!SUMMONS[k]||wanted.includes(k))];}
   for(const kind of v.action?[]:order){
    const n=actual.indexOf(kind);if(n<0)continue;const a=n?'skill'+n:'skill';
    if(actionWait(g,p,a)>dt+1e-8)continue;
    if(['healBloom','pureDew','springWard'].includes(kind)&&p.hp/p.maxHp>.85&&!danger)continue;
    if(kind==='guard'&&!danger&&p.hp/p.maxHp>.7)continue;
    if(kind==='starShift'&&!danger)continue;
    if(kind==='moonReturn'&&d>140||['moonTwin','moonReap','moonBurst'].includes(kind)&&d>150||kind==='foxTail'&&d>175)continue;
    if(kind==='moonReap'&&(!e.moonMarks||e.moonOwner!==p.id)&&actual.includes('moonTwin'))continue;
    if(kind==='dreamSwap'&&!danger||kind==='dreamProtect'&&!danger||kind==='dreamDeploy'&&d>360)continue;
    if(['healBloom','pureDew','springWard','spiritBloom'].includes(kind)&&kind!=='spiritBloom'){v.aimX=p.x;v.aimY=p.y;}
    if(kind==='dreamProtect'||kind==='dreamSwap'){const pet=summonActors(p)[0];if(pet){v.aimX=pet.x;v.aimY=pet.y;}}
    v.action=a;break;
   }
   if(!v.action&&d<(job==='cat'?126:430)&&actionWait(g,p,'attack')<=dt+1e-8)v.action='attack';
   const prior={...p.skillFloorUntil};setInput(g,p.id,v);step(g,dt);
   for(let n=0;n<4;n++){const a=n?'skill'+n:'skill',until=p.skillFloorUntil?.[a];if(until&&until!==prior[a]){const kind=actual[n],base=skillRuntime(g,p,n).base.cd;casts[kind]=(casts[kind]||0)+1;if(last[kind]!==undefined&&g.time-last[kind]+1e-6<(kind==='foxDouble'?15:base*.55))bad.add('recast '+kind);last[kind]=g.time;}}
   frames++;lowHP=Math.min(lowHP,p.hp/p.maxHp);lowMP=Math.min(lowMP,p.mp/p.maxMp);maxDefense=Math.max(maxDefense,1-combatBonuses(p).defense);shield+=+(p.shield>0);maxInv+=+(p.inv>0);
   if(!Number.isFinite(p.hp+p.mp)||p.mp<-.0001||p.mp>p.maxMp+.0001||p.hp>p.maxHp+.0001||maxDefense>.500001||p.shieldBudget>3.50001||p.refundBudget>8.0001||p.foxPower>100.001||summonActors(p).length>2)bad.add('budget');
  }
  const t=trainingSummary(g);if(JSON.stringify(p.profile)!==stamp)bad.add('profile');if(talentSpent(p.profile,job)+kitExtraSpent(p.profile)+p.profile.upgrades.reduce((n,v)=>n+v,0)+p.profile.points>level-1)bad.add('points');
  return {job,loadout,level,gear,scenario,seed,route,legacy,dps:round(t.dps),damage:t.totalDamage,heal:t.totalHealing,elapsed:round(t.seconds),outcome:g.phase,lowHP:round(lowHP),lowMP:round(lowMP),defense:round(maxDefense),shieldDuty:round(shield/Math.max(1,frames)),invDuty:round(maxInv/Math.max(1,frames)),casts,violations:[...bad]};
 });
}
if(process.argv[1]?.endsWith('class-kit-benchmark.mjs')){
 const job=process.argv[2],out=process.argv[3]||'/tmp/class-kit-'+job+'.json',quick=process.argv.includes('--quick'),fullBoss=process.argv.includes('--late'),rows=[];
 const lists=combinations(kitIds(job),4).filter(l=>validKitLoadout(l,{clears:{forest:1,marsh:1,ruins:1,temple:1}},job,true));
 if(fullBoss){for(const seed of seedList)for(const d of DIFFICULTY_IDS)for(const l of [...lists,defaultKit(job)])rows.push(trial(job,l,60,'regular','rose-'+d,seed,selectRoute(job,l),l===defaultKit(job)));}else{
 for(const level of quick?[60]:levels)for(const seed of quick?[123]:seedList)for(const scen of quick?['single','boss']:['dummy','moving','boss']){
 for(const l of lists)rows.push(trial(job,l,level,'regular',scen,seed));
 for(const route of [0,1,2])rows.push(trial(job,defaultKit(job),level,'regular',scen,seed,route,true));
 }
 if(!quick)for(const gear of STRESS)for(const route of [0,1,2])for(const scen of ['single','boss'])for(const l of CLASS_PRESETS[job].map(b=>b.ids))rows.push(trial(job,l,60,gear,scen,123,route));
 }
 fs.writeFileSync(out,JSON.stringify(rows));console.log(JSON.stringify({job,runs:rows.length,violations:rows.filter(r=>r.violations.length).length,summary:[...new Set(rows.map(r=>r.scenario))].map(s=>({scenario:s,best:Math.max(...rows.filter(r=>r.scenario===s&&!r.legacy&&r.level===60&&r.gear==='regular').map(r=>r.dps)),old:Math.max(...rows.filter(r=>r.scenario===s&&r.legacy&&r.level===60&&r.gear==='regular').map(r=>r.dps)),won:rows.filter(r=>r.scenario===s&&!r.legacy&&r.outcome==='won').length,total:rows.filter(r=>r.scenario===s&&!r.legacy).length}))}));if(rows.some(r=>r.violations.length))process.exitCode=1;
}
