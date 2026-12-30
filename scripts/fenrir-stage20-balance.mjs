import {createFenrirBossPreview,step} from '../src/engine.mjs';
import {fixture,drive,seeded,JOBS} from './balance-harness.mjs';
import {DIFFICULTY_IDS,difficultyKey} from '../src/difficulty.mjs';
// Solo real combat using legal Lv.60 regular equipment, one seeded run per
// class/difficulty. Time budget is generous; no invulnerability or HP edits.
const result=[];
for(const d of DIFFICULTY_IDS)for(const job of JOBS)result.push(seeded(128,()=>{
 const p0=fixture(job,60,'regular');for(const t of DIFFICULTY_IDS){p0.clears[difficultyKey('permafrost',t)]=1;if(t!==d)p0.clears[difficultyKey('fenrir20',t)]=1;}
 const g=createFenrirBossPreview(job,p0,Math.random,{official:true,difficulty:d}),p=g.players[0],e=g.enemies[0];g.fenrirIntro=false;
 let wolf=false;const counts={requests:{},manaLimitedTicks:0};
 for(let i=0;i<10000&&g.phase==='playing';i++){drive(g,p,'evade',counts);step(g,.05);wolf||=e.fenrirForm==='wolf';}
 return {job,d,outcome:g.phase,seconds:+g.time.toFixed(1),wolf,hp:p.hp,bossHP:e.hp};
}));
console.log(JSON.stringify(result,null,2));for(const d of DIFFICULTY_IDS){const a=result.filter(x=>x.d===d);console.log(d,a.filter(x=>x.outcome==='won').length+'/'+a.length,'won',a.filter(x=>x.outcome==='lost').length+' lost',a.filter(x=>x.outcome==='playing').length+' timeout');}
