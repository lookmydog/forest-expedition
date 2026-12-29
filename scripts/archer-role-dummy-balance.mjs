// Fixed-seed 60 s dummy trials: actual HP deltas, not an optimum build.
import {readFileSync,writeFileSync} from 'node:fs';
import {createTrainingGame} from '../src/training-room.mjs';
import {setInput,step,actionWait} from '../src/engine.mjs';
import {kitLoadout} from '../src/class-kits.mjs';
import {seeded,fixture} from './balance-harness.mjs';
// A private profile may be supplied locally; it is never included in output.
const original=process.argv[3]?JSON.parse(readFileSync(process.argv[3],'utf8')):fixture('archer',47,'general'),dt=.025;
function run(profile,name,count,mode,seed){return seeded(seed,()=>{
 const g=createTrainingGame('archer','dummy',structuredClone(profile),['triple','rain','snipe','eagleFocus']),p=g.players[0],e=g.enemies[0];
 Object.assign(p,{x:130,y:320,facing:0});g.walls=[];
 g.enemies=[400,455,510,565].slice(0,count).map((x,i)=>({...e,id:'bench-'+i,x,y:320,hp:1e7,maxHp:1e7,cd:9999,frozen:9999,trainingDummy:true}));
 const actions=Object.fromEntries(kitLoadout(p).map((k,i)=>[k,i===0?'skill':'skill'+i]));
 let shots={},before=p.mp;const hold=mode==='charge1'?1:mode==='charge2'?2:0;
 for(let i=0;i<2400;i++){
  let action;
  const k=mode==='rotation'?['eagleFocus','snipe','triple','rain']:mode==='focus-snipe'?['eagleFocus','snipe']:mode==='snipe'?['snipe']:[];
  for(const v of k){const a=actions[v];if(actionWait(g,p,a)===0){action=a;shots[v]=(shots[v]||0)+1;break;}}
  if(!action&&hold){
   if(p.basicCharge){if(p.basicCharge.elapsed>=hold-1e-8){action='basicRelease';shots.release=(shots.release||0)+1;}}
   else if(actionWait(g,p,'attack')===0)action='basicStart';
  }else if(!action&&actionWait(g,p,'attack')===0){action='attack';shots.attack=(shots.attack||0)+1;}
  setInput(g,p.id,{...(action?{action,aimX:400,aimY:320}:{})});step(g,dt);
 }
 return {name,count,mode,seed,dps:g.training.metrics.totalDamage/g.time,each:g.enemies.map(e=>1e7-e.hp),byKind:g.training.metrics.byKind,shots};
});}
const rows=[];
for(const [name,pr] of [['user47',original],['lv60-general',fixture('archer',60,'general')],['lv60-swift',fixture('archer',60,'swift')],['lv1-naked',fixture('archer',1,'naked')]])for(const count of [1,3,4])for(const mode of ['normal','charge1','charge2','snipe','focus-snipe','rotation'])for(const seed of [123,234,345])rows.push(run(pr,name,count,mode,seed));
if(process.argv[2])writeFileSync(process.argv[2],JSON.stringify(rows,null,2));
console.log(rows.length,'runs',rows.filter(x=>x.dps===0).length,'zero');
