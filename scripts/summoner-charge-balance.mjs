// 60s measured actual engine HP deltas; deterministic dummy setup, not optimum DPS.
import {createTrainingGame} from '../src/training-room.mjs';
import {step,setInput,actionWait} from '../src/engine.mjs';
import {fixture,seeded} from './balance-harness.mjs';
import {writeFileSync} from 'node:fs';
const dt=.025,run=(lvl,build,count,mode)=>seeded(231,()=>{
 const g=createTrainingGame('summoner','dummy',fixture('summoner',lvl,build)),p=g.players[0],e=g.enemies[0];Object.assign(p,{x:400,y:384,facing:0});g.walls=[];
 g.enemies=[500,570,640].slice(0,count).map((x,i)=>({...e,id:'bench-'+i,x,y:320,hp:1e7,maxHp:1e7,cd:999,frozen:999,trainingDummy:true}));
 const tier=mode.endsWith('2')?2:1,mixed=mode.startsWith('mix'),charge=mode!=='normal';let releases=0,normal=0,maxBat=0;
 for(let i=0;i<2400;i++){
  const wait=actionWait(g,p,'attack');
  if(p.basicCharge){if(p.basicCharge.elapsed>=tier-1e-8){setInput(g,p.id,{action:'basicRelease',aimX:800,aimY:384});releases++;}else setInput(g,p.id,{});}
  else if(wait===0){if(charge&&(!mixed||!p.chargeBat)){setInput(g,p.id,{action:'basicStart'});}else{setInput(g,p.id,{action:'attack',aimX:500,aimY:320});normal++;}}
  else setInput(g,p.id,{});
  step(g,dt);maxBat=Math.max(maxBat,Number(!!p.chargeBat));
 }
 return {lvl,build,count,mode,dps:g.training.metrics.totalDamage/g.time,damage:g.training.metrics.totalDamage,normal,releases,maxBat,batDamage:g.training.metrics.byKind.batChargeHit||0,mp:p.mp};
});
const a=[];for(const lvl of [1,30,60])for(const build of ['naked','general','swift'])for(const count of [1,3])for(const mode of ['normal','charge1','charge2','mix1','mix2'])a.push(run(lvl,build,count,mode));
for(const mode of ['charge1','charge2','mix1','mix2']){const ratios=a.filter(r=>r.mode===mode).map(r=>r.dps/a.find(b=>b.lvl===r.lvl&&b.build===r.build&&b.count===r.count&&b.mode==='normal').dps);console.log(mode,Math.min(...ratios),Math.max(...ratios));}
if(process.argv[2])writeFileSync(process.argv[2],JSON.stringify(a,null,2));
