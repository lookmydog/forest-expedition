// Paired reproducible human-form probe. Real player movement, actual attacks,
// legal builds at Lv60, range held near the class's real basic attack reach.
import {createFenrirBossPreview,characterEngineStats,step} from '../src/engine.mjs';
import {fixture,drive,seeded} from './balance-harness.mjs';
const results=[];
for(const seed of [123,456])for(const job of ['mage','archer','fox','flower','summoner'])for(const build of ['regular','fierce']){
 results.push(seeded(seed,()=>{
  const g=createFenrirBossPreview(job,fixture(job,60,build)),p=g.players[0],e=g.enemies[0];g.fenrirIntro=false;
  const wanted=Math.min(365,characterEngineStats(g,p).reach-8);
  const counts={requests:{},manaLimitedTicks:0};let loss=0,far=0,total=0,healed=0,pressures=0;const attacks={};let previous=null;
  for(let i=0;i<2400&&g.phase==='playing'&&e.fenrirForm==='human';i++){
   drive(g,p,'evade',counts,{kiteRange:wanted});let hp=p.hp,bhp=e.hp;step(g,.05);loss+=Math.max(0,hp-p.hp);healed+=Math.max(0,e.hp-bhp);total++;
   far+=+(Math.hypot(p.x-e.x,p.y-e.y)>300);
   if(e.telegraph&&e.telegraph!==previous){attacks[e.telegraph.pattern]=(attacks[e.telegraph.pattern]||0)+1;pressures+=+(e.telegraph.pursuit===true&&(!e.telegraph.segment||e.telegraph.segment===0));}previous=e.telegraph;
  }
  return {seed,job,build,wanted,phase:e.fenrirForm,outcome:g.phase,seconds:+g.time.toFixed(2),hpLoss:loss,farPct:+(100*far/total).toFixed(1),healed,pressures,attacks,comboBreaks:e.fenrirComboBreakCount||0,bossHp:e.hp,playerHp:p.hp};
 }));
}
console.log(JSON.stringify(results,null,2));
