import {createFenrirBossPreview,step} from '../src/engine.mjs';
import {createTrainingGame} from '../src/training-room.mjs';
import {trainingSummary} from '../src/training-telemetry.mjs';
import {fixture,drive,seeded,JOBS} from './balance-harness.mjs';
const rows=[];
for(const job of JOBS)for(const build of (process.env.NATIVE_ELEMENT_BUILDS||'naked,regular,fierce').split(','))for(const seed of [128,129,130])for(const enabled of [false,true]){
 const variant=seed%3;
 const dummy=seeded(seed,()=>{
  const g=createTrainingGame(job,'dummy',fixture(job,60,build,variant));g.nativeElements=enabled;
  g.enemies=g.enemies.slice(0,1);for(const e of g.enemies){e.maxHp=10000000;e.hp=e.maxHp/2;e.frozen=0;}
  const p=g.players[0],counts={requests:{},manaLimitedTicks:0};
  for(let i=0;i<1200;i++){drive(g,p,'rotation',counts);step(g,.05);}
  return trainingSummary(g).dps;
 });
 const boss=seeded(seed,()=>{
  const g=createFenrirBossPreview(job,fixture(job,60,build,variant),Math.random);g.nativeElements=enabled;g.fenrirIntro=false;
  const p=g.players[0],counts={requests:{},manaLimitedTicks:0};let minHp=p.hp;
  for(let i=0;i<4600&&g.phase==='playing';i++){drive(g,p,'evade',counts);step(g,.05);minHp=Math.min(minHp,p.hp);}
  return {outcome:g.phase,seconds:g.time,hp:p.hp,minHp};
 });
 rows.push({job,build,seed,enabled,dps:dummy,...boss});
}
const pairs=rows.filter(r=>!r.enabled).map(a=>{const b=rows.find(r=>r.enabled&&r.job===a.job&&r.build===a.build&&r.seed===a.seed);return {job:a.job,build:a.build,seed:a.seed,dpsBefore:a.dps,dpsAfter:b.dps,dpsPct:(b.dps/a.dps-1)*100,secondsBefore:a.seconds,secondsAfter:b.seconds,before:a.outcome,after:b.outcome};});
console.log(JSON.stringify({rows,pairs,summary:JOBS.map(job=>{const r=pairs.filter(a=>a.job===job);return {job,meanDpsPct:r.reduce((s,a)=>s+a.dpsPct,0)/r.length,maxDpsPct:Math.max(...r.map(a=>a.dpsPct)),before:r.filter(a=>a.before==='won').length,after:r.filter(a=>a.after==='won').length};})},null,2));
