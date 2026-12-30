// Repeatable stage-20 balance probe using normal public battle entry, real
// player inputs, damage and telegraphs. No synthetic HP loss or invulnerability.
import {createFenrirBossPreview,step} from '../src/engine.mjs';
import {fixture,drive,seeded,JOBS} from './balance-harness.mjs';
const results=[];
for(const [policy,seeds] of [['rotation',[123]],['evade',[123,456,789]]])for(const seed of seeds)for(const job of JOBS)for(const build of ['regular','fierce']){
 results.push(seeded(seed,()=>{
  const g=createFenrirBossPreview(job,fixture(job,60,build)),p=g.players[0],e=g.enemies[0];g.fenrirIntro=false;
  const counts={requests:{},manaLimitedTicks:0};let wolfStart=null;const attacks=new Set();
  for(let i=0;i<2400&&g.phase==='playing';i++){
   drive(g,p,policy,counts);step(g,.05);
   if(e.fenrirForm==='wolf'){wolfStart??=g.time;if(e.telegraph)attacks.add(e.telegraph.pattern);if(e.fenrirCast)attacks.add(e.fenrirCast.pattern);if(e.fenrirHowl)attacks.add(e.fenrirHowl.pattern);}
  }
  return {seed,job,build,policy,outcome:g.phase,seconds:+g.time.toFixed(1),wolfSeconds:wolfStart===null?null:+(g.time-wolfStart).toFixed(1),wolfAttacks:attacks.size,wolfAttackNames:[...attacks],comboBreaks:e.fenrirComboBreakCount||0,playerHp:p.hp,bossHp:e.hp};
 }));
}
console.log(JSON.stringify(results,null,2));
