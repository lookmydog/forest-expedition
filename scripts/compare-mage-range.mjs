import assert from 'node:assert/strict';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
const repo=fileURLToPath(new URL('..',import.meta.url)).replace(/\/$/,''),previous=resolve(process.argv[2]||'');
if(!process.argv[2])throw Error('Pass a baseline checkout or git archive containing src/');
async function run(root){
 const {createTrainingGame}=await import(root+'/src/training-room.mjs'),{freshProfile,step,setInput,skillCatalog,combatBonuses}=await import(root+'/src/engine.mjs'),{evolutions}=await import(root+'/src/builds.mjs');
 const list=skillCatalog('mage'),result=[];
 for(let i=-1;i<8;i++)for(const branch of i<0?[null]:[null,0,1])for(let a=0;a<4;a++)for(const [x,y] of [[30,20],[105,0],[110,60],[60,80],[140,20],[205,0],[-95,0],[0,128],[220,40],[305,0]]){
  let seed=123;Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const code=i<0?'attack':list[i].kind,load=[code,...list.map(k=>k.kind).filter(k=>k!==code)].filter(k=>k!=='attack').slice(0,4),pr={...freshProfile(),level:60,points:59,clears:{forest:1,marsh:1,ruins:1,temple:1},evolutions:Array(8).fill('')};
  if(branch!==null)pr.evolutions[i]=evolutions.mage[i][branch].id;
  const g=createTrainingGame('mage','dummy',pr,load),p=g.players[0],e=g.enemies[0],angle=a*Math.PI/2,c=Math.cos(angle),s=Math.sin(angle);
  Object.assign(p,{x:480,y:320,facing:angle,mp:p.maxMp});Object.assign(e,{x:p.x+c*x-s*y,y:p.y+s*x+c*y});g.enemies=[e];
  setInput(g,p.id,{action:i<0?'attack':'skill',aimX:p.x+c*140,aimY:p.y+s*140});step(g,.025);setInput(g,p.id,{});
  for(let n=0;n<62;n++)step(g,.02);
  result.push({hp:e.hp,armor:e.armor,dot:e.dot,slow:e.slow,mp:p.mp,playerHp:p.hp,x:p.x,y:p.y,shield:p.shield,inv:p.inv,cd:p.cooldowns,ward:combatBonuses(p).defense,rangeZones:p.kitZones,marks:e.kitMarks,blind:e.blindUntil,frozen:e.frozen,procs:p.procs,kitTimes:p.kitTimes});
 }
 return result;
}
const b=await run(previous),n=await run(repo);assert.deepEqual(n,b);console.log(n.length+' paired engine outcomes identical (HP, MP, position, cooldown, statuses, shield, field defense).');
