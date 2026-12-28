// Reproducible 360-case comparison: node scripts/summon-survival.mjs [output.json]
// Uses actual Boss room engine and fixed evade/rotation policy; not a human playthrough.
import {createGame,addPlayer,step,stages,actionWait,skillRuntime,setInput,characterEngineStats} from '../src/engine.mjs';
import {kitSetTrial} from '../src/class-kits.mjs';
import {DIFFICULTY_IDS,difficultyKey} from '../src/difficulty.mjs';
import {freshTrainingMetrics} from '../src/training-telemetry.mjs';
import {seeded,fixture,drive} from './balance-harness.mjs';
import {writeFileSync} from 'node:fs';
const DT=.05,builds=[['夢獸追獵',['summonWolf','summonBird','summonResonance','dreamBurst']],['古森守護',['summonWolf','summonGolem','dreamDeploy','dreamProtect']],['星羽戰術',['summonBird','summonGolem','dreamSwap','dreamBurst']]];
function run(stage,difficulty,[name,load],seed){
 return seeded(seed,()=>{
 const profile=fixture('summoner',60,'general');for(const s of stages)for(const d of DIFFICULTY_IDS)profile.clears[difficultyKey(s.id,d)]=1;
 const g=createGame(stage.id,false,true,Math.random,{difficulty,advanced:true});g.totalWaves=1;g.training={scenario:'stageBoss',metrics:freshTrainingMetrics()};
 const p=addPlayer(g,'solo','summoner',profile);kitSetTrial(p,load);step(g,DT);
 const seen=new Set(),events=new WeakSet(),spawns={},deaths={},lives={},health={},counts={requests:{},manaLimitedTicks:0};let maxPets=0,evades=0;
 for(let frame=0;frame<1200&&g.phase==='playing'&&p.hp>0;frame++){
  drive(g,p,'evade',counts);step(g,DT);
  for(const s of p.summons||[]){if(s.hp<=0)continue;const k=s.summonKind;if(!seen.has(s.id)){seen.add(s.id);spawns[k]=(spawns[k]||0)+1;lives[s.id]={k,start:g.time};(health[k]??=[]).push(s.maxHp);}
   const state=lives[s.id];state.end=g.time;state.hp=s.hp;
  }
  maxPets=Math.max(maxPets,p.summons?.length||0);
  for(const f of g.fx){if(f.kind==='summonEvade'&&!events.has(f)){events.add(f);evades++;}if(f.kind==='summonFade'&&!events.has(f)){events.add(f);const k=f.text.includes('幻夢狼')?'summonWolf':f.text.includes('星羽靈鳥')?'summonBird':'summonGolem';deaths[k]=(deaths[k]||0)+1;const s=Object.values(lives).reverse().find(v=>v.k===k&&!v.death);if(s)s.death=g.time;}}
 }
 return {stage:stage.id,difficulty,name,seed,time:g.time,phase:g.phase,playerHp:p.hp,bossHp:g.enemies.find(e=>e.kind==='boss')?.hp||0,spawns,deaths,lives,health,maxPets,evades};
 });
}
const results=[];
for(const s of stages)for(const d of DIFFICULTY_IDS)for(const b of builds)for(const seed of [123,987])results.push(run(s,d,b,seed));
if(process.argv[2])writeFileSync(process.argv[2],JSON.stringify(results,null,2));
for(const d of DIFFICULTY_IDS){const a=results.filter(r=>r.difficulty===d);console.log(d,'runs',a.length,'died runs',a.filter(r=>Object.values(r.deaths).reduce((x,y)=>x+y,0)>0).length,'max deaths',Math.max(...a.map(r=>Object.values(r.deaths).reduce((x,y)=>x+y,0))), 'clears',a.filter(r=>r.phase==='won').length,'player death',a.filter(r=>r.playerHp<=0).length);for(const k of ['summonWolf','summonBird','summonGolem']){const sp=a.reduce((x,r)=>x+(r.spawns[k]||0),0),de=a.reduce((x,r)=>x+(r.deaths[k]||0),0);console.log(k,sp,de,sp?Math.round(de/sp*100):0);}}
for(const k of ['summonWolf','summonBird','summonGolem']){const dt=results.flatMap(r=>Object.values(r.lives).filter(x=>x.k===k&&x.death).map(x=>x.death-x.start));console.log(k,'time to death range',dt.length?Math.min(...dt):null,dt.length?dt.sort((a,b)=>a-b)[Math.floor(dt.length/2)]:null);}
