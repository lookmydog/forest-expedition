import {createRiceAdventure,step,setInput,advanceRiceDialogue} from '../src/engine.mjs';
import {fixture,drive,JOBS} from './balance-harness.mjs';
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function go(g,p,x,y){const d=Math.hypot(x-p.x,y-p.y)||1;setInput(g,p.id,{dx:(x-p.x)/d,dy:(y-p.y)/d});}
export function runRice(job,tier,level,build,record=null){
 const g=createRiceAdventure(job,{...fixture(job,level,build),clears:{forest:1}},tier),p=g.players[0],counts={requests:{},hits:{}};let steps=0;let minHP=p.hp;let last='';
 for(;steps<7200&&!['won','lost'].includes(g.phase);steps++){
  const q=g.specialQuest,v=q.vehicle;
  if(q.dialogue)advanceRiceDialogue(g,p.id);
  else if(q.status==='gate')go(g,p,g.portal.x,g.portal.y);
  else if(q.status==='request')go(g,p,480,355);
  else if(q.room===3&&(!g.enemies.length||dist(p,v)>230))go(g,p,Math.min(4710,v.x+35),v.y+30);
  else drive(g,p,'evade',counts);
  step(g,.05);minHP=Math.min(minHP,p.hp);
  if(record&&steps%3===0)record(g);
  const tag=q.room+':'+q.status+':'+q.wave+':'+q.pack;if(tag!==last){last=tag;}
 }
 return {job,tier:g.difficulty,level,phase:g.phase,seconds:Math.round(steps*.05*10)/10,room:g.specialQuest.room,status:g.specialQuest.status,pack:g.specialQuest.pack,x:Math.round(g.specialQuest.vehicle?.x||0),truck:g.specialQuest.vehicle?Math.round(100*g.specialQuest.vehicle.hp/g.specialQuest.vehicle.maxHp):null,hp:Math.round(100*p.hp/p.maxHp),minHP:Math.round(100*minHP/p.maxHp),unlocked:!!p.profile.adventureClears?.['rice-roll-family']};
}
if(process.argv[1]?.endsWith('rice-adventure-balance.mjs')){
 for(const level of [1,60])for(const tier of ['normal'])for(const job of JOBS){try{console.log(JSON.stringify(runRice(job,tier,level,level===1?'naked':'regular')))}catch(e){console.log(job,tier,e.stack);process.exit(1);}}
}
