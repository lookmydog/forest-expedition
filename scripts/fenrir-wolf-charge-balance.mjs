import {createTrainingGame} from '../src/training-room.mjs';
import {step,setInput,actionWait} from '../src/engine.mjs';
import {fixture,seeded} from './balance-harness.mjs';
const results=[];
for(const seed of [128,129,130])for(const form of ['human','wolf'])for(const count of [1,3])for(const tier of [0,1,2])results.push(seeded(seed,()=>{
 const g=createTrainingGame('fenrir','dummy',fixture('fenrir',60,'regular')),p=g.players[0];p.x=400;p.y=320;p.facing=0;p.fenrirForm=form==='wolf'?7:0;
 g.enemies=g.enemies.slice(0,count);for(const [i,e] of g.enemies.entries())Object.assign(e,{x:465,y:320+(i-1)*13,hp:1e6,maxHp:1e6,cd:999,frozen:999,trainingDummy:true});
 const seconds=form==='wolf'?6.95:60;let releases=0;
 for(let i=0;i<Math.floor(seconds/.05);i++){
  let input={};const target=g.enemies[0];if(tier===0){if(actionWait(g,p,'attack')===0)input={action:'attack',aimX:target.x,aimY:target.y};}
  else if(!p.chargeMotion){if(p.basicCharge){if(p.basicCharge.elapsed>=tier-.0001){input={action:'basicRelease',aimX:target.x,aimY:target.y};releases++;}}else if(actionWait(g,p,'attack')===0)input={action:'basicStart'};}
  // Reposition between pounces by normal walking toward a 60 unit spacing.
  if(!p.chargeMotion&&Math.abs(p.x-target.x)<46&&tier===2)input.dx=p.x<target.x?-1:1;
  setInput(g,p.id,input);step(g,.05);
 }
 const damage=g.enemies.reduce((n,e)=>n+e.maxHp-e.hp,0);return {seed,form,count,tier,dps:damage/seconds,releases};
}));
console.log(JSON.stringify(results,null,2));for(const form of ['human','wolf'])for(const count of [1,3]){const avg=tier=>results.filter(x=>x.form===form&&x.count===count&&x.tier===tier).reduce((s,x)=>s+x.dps,0)/3;console.log(form,count,[0,1,2].map(t=>avg(t).toFixed(1)).join(' / '));if(avg(1)>avg(0)||avg(2)>avg(0))process.exitCode=1;}
