import {attackContains,attackExit} from '../src/attack-geometry.mjs';
import fs from 'node:fs';
import {createGame,addPlayer,stages,configurePartyCombat,step,actionWait,setInput,skillRuntime,combatBonuses,sanitizeProfile} from '../src/engine.mjs';
import {CLASS_PRESETS,kitIds,kitLoadout,kitExtraSpent} from '../src/class-kits.mjs';
import {talentTrees,talentState,talentSpent} from '../src/talents.mjs';
import {DIFFICULTY_IDS,difficultyKey} from '../src/difficulty.mjs';
import {freshTrainingMetrics,trainingSummary} from '../src/training-telemetry.mjs';
import {seeded,fixture} from './balance-harness.mjs';
import {SUMMONS,summonActors} from '../src/summoner.mjs';
import {RELIC_VARIANTS} from '../src/gear-variants.mjs';
import {RELICS} from '../src/relics.mjs';
const dt=.05,jobs=['warrior','mage','archer','fox','cat','flower','summoner'],dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),round=n=>Math.round(n*100)/100;
const orders={warrior:['warriorRend','break','spin','charge','warriorRiposte','warriorBash','warriorRally','guard'],mage:['magmaMark','iceWall','ice','fire','lightning','blindMist','guard','starShift'],archer:['eagleFocus','trap','thornVolley','snipe','rain','triple','windPierce','backshot'],fox:['foxRelease','foxTail','foxSoul','foxDouble','foxOrbit','foxCharm','foxBind','foxClone'],cat:['moonVeil','moonField','moonStep','moonTwin','moonBlade','moonReap','moonBurst','moonReturn'],flower:['thornSeed','spiritBloom','vineBolt','bloomField','bloomBurst','pureDew','healBloom','springWard'],summoner:['summonWolf','summonBird','summonGolem','summonResonance','dreamBurst','dreamDeploy','dreamProtect','dreamSwap']};
const warriorBuilds=[['spin','charge','break','warriorRend'],['guard','warriorBash','warriorRiposte','spin'],['warriorRally','charge','spin','break']];
function select(job,party){const route=job==='warrior'?(party.includes('flower')?2:party.includes('cat')?1:0):job==='mage'?(party.includes('cat')||party.includes('archer')?1:0):job==='archer'?(party.includes('summoner')?2:0):job==='flower'?(party.includes('warrior')?2:1):job==='summoner'?(party.includes('flower')?1:0):0;return {route,loadout:job==='warrior'?warriorBuilds[route]:CLASS_PRESETS[job][route].ids};}
const relicTargets={
 thorn_sweep:['spin','warriorRend'],oath_charge:['charge','warriorRally'],iron_bastion:['guard','warriorBash','warriorRiposte'],
 ember_echo:['fire','magmaMark'],frost_domain:['ice','iceWall'],thunder_relay:['lightning','blindMist'],
 five_wind:['triple','snipe','eagleFocus'],hunter_echo:['trap','thornVolley'],rain_bind:['rain'],
 fox_split:['foxOrbit','foxTail'],fox_echo:['foxClone','foxDouble','foxSoul'],fox_siren:['foxCharm','foxBind'],
 cat_shadow:['moonReturn','moonTwin'],cat_ward:['moonField','moonVeil'],cat_eclipse:['moonBurst','moonReap','moonTwin'],
 flower_mercy:['healBloom','pureDew'],flower_seed:['bloomField','thornSeed','spiritBloom'],flower_haven:['bloomBurst','springWard'],
 dream_guard:['summonGolem','dreamProtect'],dream_command:['summonWolf','summonResonance','dreamDeploy'],dream_vigil:['summonBird','dreamBurst']
};
function profile(job,party,level,relic,variant){const {route,loadout:initial}=select(job,party);const p=fixture(job,level,'regular',route%2);let loadout=initial;
 if(relic){const ids=[...(relicTargets[relic]||[]),...initial,...kitIds(job)];loadout=[...new Set(ids)].slice(0,4);const a={id:'test-relic',slot:'weapon',rarity:3,rank:3,relic,variantUnlocked:true,variantMode:variant};p.inventory=p.inventory.filter(i=>i.slot!=='weapon');p.inventory.push(a);p.equipped.weapon=a.id;}
 p.points=level-1;p.talents={};p.upgrades=[0,0,0,0];const key=job==='warrior'?'warriorExtraRanks':'classExtraRanks';p[key]=[0,0,0,0];if(job==='warrior')p.warriorLoadout=loadout;else {p.classKitJob=job;p.classLoadout=loadout;}
 p.clears=Object.fromEntries(stages.flatMap(s=>DIFFICULTY_IDS.map(d=>[difficultyKey(s.id,d),1])));
 for(let r=0;r<3;r++)for(const k of loadout)if(p.points>0){const i=kitIds(job).indexOf(k);(i<4?p.upgrades:p[key])[i<4?i:i-4]++;p.points--;}
 for(const i of [route,(route+1)%3,(route+2)%3])for(const n of talentTrees[job][i].nodes)while(talentState(p,job,n.id).canBuy){p.talents[n.id]=(p.talents[n.id]||0)+1;p.points--;}
 return sanitizeProfile(p,job);
}
function controller(g,p){
 const e=g.enemies.filter(e=>e.hp>0&&!e.ritual).sort((a,b)=>(b.ritualAnchor?1:0)-(a.ritualAnchor?1:0)||dist(a,p)-dist(b,p))[0];if(!e)return {};
 const job=p.job,l=kitLoadout(p),d=dist(e,p)||1,desired=['warrior','cat'].includes(job)?78:job==='archer'?270:job==='fox'?155:215;
 const v={dx:d>desired+25?(e.x-p.x)/d:d<desired-70&&!['warrior','cat'].includes(job)?(p.x-e.x)/d:0,dy:d>desired+25?(e.y-p.y)/d:d<desired-70&&!['warrior','cat'].includes(job)?(p.y-e.y)/d:0,aimX:e.x,aimY:e.y};
 const danger=[...g.enemies.flatMap(q=>q.telegraph&&q.telegraph.remaining<.25?[q.telegraph,...(q.telegraph.extra||[])]:[]),...(g.terrain?.zones||[]).filter(z=>z.remaining<.25)].find(z=>attackContains(p,z,5));
 if(p.hp/p.maxHp<.32&&p.potions>0)v.action='potion';
 if(!v.action&&danger){let {x:dx,y:dy}=attackExit(p,danger);if(Math.hypot(dx,dy)<1){dx=p.x-e.x;dy=p.y-e.y;}if(Math.hypot(dx,dy)<1)dx=1;const n=Math.hypot(dx,dy);v.dx=dx/n;v.dy=dy/n;let i=l.indexOf('guard');if(i>=0&&actionWait(g,p,i?'skill'+i:'skill')<=dt+1e-8)v.action=i?'skill'+i:'skill';else if(actionWait(g,p,'dash')<=dt+1e-8)v.action='dash';}
 const ally=g.players.filter(q=>q.hp>0).sort((a,b)=>a.hp/a.maxHp-b.hp/b.maxHp)[0];
 let order=orders[job];
 if(job==='flower'&&ally.hp/ally.maxHp<.65)order=['healBloom','bloomBurst','pureDew','springWard',...order];
 if(job==='summoner'){const wanted=['summonWolf','summonBird','summonGolem'].filter(k=>l.includes(k)).slice(0,2);order=[...wanted.filter(k=>!summonActors(p).some(s=>s.summonKind===k)),...order.filter(k=>!SUMMONS[k]||wanted.includes(k))];}
 for(const kind of v.action?[]:order){let n=l.indexOf(kind);if(n===-1)continue;const a=n?'skill'+n:'skill';if(actionWait(g,p,a)>dt+1e-8)continue;
 if(['spin','warriorRend','break','warriorRiposte','warriorBash','moonTwin','moonReap','moonBurst','moonReturn','foxTail'].includes(kind)&&d>175)continue;
 if(['healBloom','pureDew','springWard'].includes(kind)&&ally.hp/ally.maxHp>.85&&!danger)continue;
 if(kind==='guard'&&!danger&&p.hp/p.maxHp>.7||kind==='starShift'&&!danger||kind==='dreamSwap'&&!danger||kind==='dreamProtect'&&!danger)continue;
 if(['healBloom','pureDew','springWard'].includes(kind)){v.aimX=ally.x;v.aimY=ally.y;}
 if(kind==='dreamSwap'||kind==='dreamProtect'){const s=summonActors(p)[0];if(s){v.aimX=s.x;v.aimY=s.y;}}
 v.action=a;break;}
 if(!v.action&&d<(['cat','warrior'].includes(job)?125:430)&&actionWait(g,p,'attack')<=dt+1e-8)v.action='attack';
 return v;
}
export function run(party,difficulty,seed,links,stage='rose',relic=null,variant=false){
 return seeded(seed,()=>{
  const g=createGame(stage,false,true,Math.random,{difficulty,advanced:true,party:party.length>1,partyKit:party.length>1,partyLinks:links});g.totalWaves=1;g.training={scenario:'teamBoss',metrics:freshTrainingMetrics()};g.discoveryPlan=null;
  for(const [i,job] of party.entries())addPlayer(g,'p'+i,job,profile(job,party,60,relic,variant));configurePartyCombat(g,stage==='forest'?6:60);step(g,dt);
  let bad=new Set(),last=new Map(),minHP=1,maxDef=0;let elapsed=0;
  const stamps=g.players.map(p=>JSON.stringify(p.profile));
  for(let frame=0;frame<(stage==='forest'?35:60)/dt&&g.phase==='playing';frame++){
   const prior=g.players.map(p=>({...p.skillFloorUntil}));for(const p of g.players)if(p.hp>0)setInput(g,p.id,controller(g,p));step(g,dt);
   for(const [i,p] of g.players.entries()){maxDef=Math.max(maxDef,1-combatBonuses(p).defense);minHP=Math.min(minHP,p.hp/p.maxHp);
    if(!Number.isFinite(p.hp+p.mp)||p.hp>p.maxHp+.0001||p.mp<-.0001||p.mp>p.maxMp+.0001||p.shieldBudget>3.50001||p.refundBudget>8.001||p.foxPower>100.001||summonActors(p).length>2)bad.add('budget');
    for(let n=0;n<4;n++){const a=n?'skill'+n:'skill',until=p.skillFloorUntil?.[a],key=p.id+':'+n;if(until&&until!==prior[i][a]){const k=skillRuntime(g,p,n).base,prev=last.get(key);if(prev!==undefined&&g.time-prev+1e-6<(k.kind==='foxDouble'?15:k.cd*.55))bad.add('recast '+k.kind);last.set(key,g.time);}}
   }elapsed++;
  }
  for(const [i,p] of g.players.entries())if(JSON.stringify(p.profile)!==stamps[i])bad.add('profile');
  if(maxDef>.50001)bad.add('defense');
  const t=trainingSummary(g);return {party,difficulty,seed,links,stage,relic,variant,outcome:g.phase,dps:round(t.dps),damage:t.totalDamage,seconds:round(t.seconds),minHP:round(minHP),defense:round(maxDef),linkCounts:g.linkCounts||{},violations:[...bad]};
 });
}
function combos(n,min=0,p=[]){return p.length===n?[p]:jobs.slice(min).flatMap((j,i)=>combos(n,min+i,[...p,j]));}
if(process.argv[1]?.endsWith('party-2-benchmark.mjs')){
 const part=Number(process.argv[2]),out=process.argv[3],list=[2,3,4].flatMap(n=>combos(n)),rows=[];
 if(process.argv.includes('--gear')){for(const [key,d] of Object.entries(RELIC_VARIANTS))if(jobs.indexOf(RELICS[key].job)===part)for(const s of [123,456])for(const variant of [false,true])for(const stage of ['forest','rose'])rows.push(run([RELICS[key].job],'normal',s,false,stage,key,variant));}
 else for(const [i,party] of list.entries())if(i%7===part)for(const difficulty of DIFFICULTY_IDS)for(const seed of [123,456])for(const links of [false,true])rows.push(run(party,difficulty,seed,links,'rose'));
 fs.writeFileSync(out,JSON.stringify(rows));console.log(JSON.stringify({part,runs:rows.length,violations:rows.filter(r=>r.violations.length).length,won:rows.filter(r=>r.outcome==='won').length,linkActivations:rows.reduce((n,r)=>n+Object.values(r.linkCounts).reduce((x,y)=>x+y,0),0)}));
}
