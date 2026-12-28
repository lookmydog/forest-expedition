// Read-only disposable first-chapter combat probe, no user saves.
// Use the fixed evade controller and real walking into graph doors.
// Run: node scripts/combat-polish-probe.mjs [output-path]
import {writeFileSync} from 'node:fs';
import {createGame,addPlayer,step,setInput,stages} from '../src/engine.mjs';
import {recommendedLevel,DIFFICULTY_IDS,difficultyKey} from '../src/difficulty.mjs';
import {fixture,seeded,drive,JOBS} from './balance-harness.mjs';
const rows=[];
for(const job of JOBS)for(const stage of stages.slice(0,4))for(const diff of DIFFICULTY_IDS)for(const seed of [123,456])rows.push(seeded(seed,()=>{
 const level=Math.min(60,recommendedLevel(stage,diff)),pr=fixture(job,level,'regular',0);for(const s of stages)for(const d of DIFFICULTY_IDS)pr.clears[difficultyKey(s.id,d)]=1;
 const g=createGame(stage.id,false,true,Math.random,{advanced:true,difficulty:diff,graph:true,combatFocus:true}),p=addPlayer(g,'probe',job,pr);step(g,.05);
 const counts={requests:{},manaLimitedTicks:0};let lost=0,minHP=1,combat=0,last=0,cleared=0,hp0=g.enemies.reduce((n,e)=>n+e.maxHp,0);
 for(let k=0;k<2200;k++){
  if(g.phase==='lost'||p.hp<=0)break;
  if(g.phase==='playing'){
   if(g.wave>2)break;combat+=.05;last=g.wave;drive(g,p,'evade',counts);
  }else{
   if(last>=2){cleared=2;break;}if(last===1)cleared=1;
   const gate=g.graph.gates.find(o=>!o.locked&&!g.graph.nodes[o.to]?.visited)||g.graph.gates.find(o=>!o.locked&&!g.graph.nodes[o.to]?.cleared);
   if(!gate){setInput(g,p.id,{dx:0,dy:0});}else{const dx=gate.x-p.x,dy=gate.y-p.y,d=Math.hypot(dx,dy)||1;setInput(g,p.id,{dx:dx/d,dy:dy/d});}
  }
  const before=p.hp;step(g,.05);lost+=Math.max(0,before-p.hp);minHP=Math.min(minHP,p.hp/p.maxHp);
 }
 return {job,stage:stage.id,diff,seed,level,hp0,cleared,dead:p.hp<=0||g.phase==='lost',received:lost,minHP:+minHP.toFixed(3),combat:+combat.toFixed(2)};
}));writeFileSync(process.argv[2]||'/tmp/combat-polish-probe.json',JSON.stringify(rows,null,2));console.log({trials:rows.length,cleared:rows.filter(r=>r.cleared>=2).length,deaths:rows.filter(r=>r.dead).length});
