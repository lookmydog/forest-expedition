// Deterministic engine comparisons, not physical play. Every stage/difficulty
// gets three level/build policies and two seeds, with and without utility charge.
import {createGame,addPlayer,step,setInput,actionWait,skillRuntime,stages} from '../src/engine.mjs';
import {kitSetTrial} from '../src/class-kits.mjs';
import {DIFFICULTY_IDS,difficultyKey} from '../src/difficulty.mjs';
import {freshTrainingMetrics} from '../src/training-telemetry.mjs';
import {attackContains} from '../src/attack-geometry.mjs';
import {mageChargeReady} from '../src/mage-basic-charge.mjs';
import {seeded,fixture,drive} from './balance-harness.mjs';
import {writeFileSync} from 'node:fs';
const DT=.05,builds=[['general',['fire','ice','lightning','guard']],['focus',['magmaMark','fire','ice','lightning']],['ward',['ice','iceWall','blindMist','starShift']]];
function run(stage,difficulty,route,seed,use){
 return seeded(seed,()=>{
 const [build,loadout]=builds[route],level=route===0?Math.max(10,stage.level):60,pr=fixture('mage',level,build,route%2);
 pr.clears=Object.fromEntries(stages.flatMap(s=>DIFFICULTY_IDS.map(d=>[difficultyKey(s.id,d),1])));
 const g=createGame(stage.id,false,true,Math.random,{advanced:true,difficulty});g.totalWaves=1;g.training={scenario:'stageBoss',metrics:freshTrainingMetrics()};
 const p=addPlayer(g,'solo','mage',pr);kitSetTrial(p,loadout);step(g,DT);const counts={requests:{},manaLimitedTicks:0};let minHp=p.hp,used=0,refund=0;
 for(let frame=0;frame<1800&&g.phase==='playing'&&p.hp>0;frame++){
  const e=g.enemies.filter(e=>e.hp>0).sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))[0];
  const danger=g.enemies.some(e=>e.telegraph&&[e.telegraph,...(e.telegraph.extra||[])].some(z=>attackContains(p,z,14)))||(g.hazards||[]).some(z=>Math.hypot(p.x-z.x,p.y-z.y)<(z.radius||0));
  const skills=['skill','skill1','skill2','skill3'].some((a,i)=>{const r=skillRuntime(g,p,i);return r&&actionWait(g,p,a)<=DT&&p.mp>=r.cost;});
  const safe=use&&e&&!danger&&p.hp/p.maxHp>.4&&!p.dodge&&!p.cast&&!p.wardenBind&&!p.amberFrozen;
  if(safe&&p.basicCharge){
   const t=route===2?2:1;setInput(g,p.id,{action:p.basicCharge.elapsed>=t-1e-7?'basicRelease':undefined,aimX:e.x,aimY:e.y});
  }else if(safe&&mageChargeReady(p,g.time)&&!skills&&p.mp<p.maxMp*.65&&actionWait(g,p,'attack')<=DT){
   setInput(g,p.id,{action:'basicStart',aimX:e.x,aimY:e.y});
  }else if(p.basicCharge){setInput(g,p.id,{action:'basicCancel'});drive(g,p,'evade',counts);}
  else drive(g,p,'evade',counts);
  const old=p.mageChargeReadyAt;step(g,DT);if(p.mageChargeReadyAt!==old){used++;refund+=g.fx.findLast(f=>f.kind==='mageChargeRelease')?.mp||0;}
  minHp=Math.min(minHp,p.hp);
 }
 return {stage:stage.id,difficulty,route,level,seed,use,phase:g.phase,hp:p.hp,minHp,time:g.time,bossHp:g.enemies.filter(e=>e.kind==='boss').reduce((s,e)=>s+e.hp,0),used,refund};
 });
}
const rows=[];for(const s of stages)for(const d of DIFFICULTY_IDS)for(let r=0;r<3;r++)for(const seed of [123,987])for(const use of [false,true])rows.push(run(s,d,r,seed,use));
for(const use of [false,true]){const r=rows.filter(x=>x.use===use);console.log({use,n:r.length,clear:r.filter(x=>x.phase==='won').length,deaths:r.filter(x=>x.hp<=0).length,seconds:r.reduce((s,x)=>s+x.time,0)/r.length,charges:r.reduce((s,x)=>s+x.used,0),refund:r.reduce((s,x)=>s+x.refund,0)});}
if(process.argv[2])writeFileSync(process.argv[2],JSON.stringify(rows,null,2));
