// Real engine sustained basic attack and fixed-stage charge series. No skill
// use or synthetic damage, identical unarmored training targets.
import {createTrainingGame} from '../src/training-room.mjs';
import {freshProfile,step,setInput} from '../src/engine.mjs';
import {seeded} from './balance-harness.mjs';
const run=(level,count,tier)=>seeded(123,()=>{
 const g=createTrainingGame('fox','dummy',{...freshProfile(),level,foxUnlocked:true}),p=g.players[0],e=g.enemies[0];Object.assign(p,{x:400,y:320,facing:0});g.walls=[];g.terrain=null;g.enemies=Array.from({length:count},(_,i)=>({...e,id:'t'+i,x:480+i*15,y:320,hp:1e6,maxHp:1e6,frozen:999,cd:999}));
 const dt=.05;let chargeAt=-1;
 for(let i=0;i<1200;i++){let a;if(!tier)a='attack';else if(chargeAt<0&&p.cooldowns.attack<=dt){a='basicStart';chargeAt=g.time;}else if(chargeAt>=0&&g.time-chargeAt>=tier+.001){a='basicRelease';chargeAt=-1;}setInput(g,p.id,{action:a,aimX:480,aimY:320});step(g,dt);}
 return Math.round(g.enemies.reduce((n,e)=>n+1e6-e.hp,0)/60*100)/100;
});
for(const l of [1,20,40,60])for(const n of [1,3]){const d=[0,1,2].map(t=>run(l,n,t));console.log(l,n,d,'ratios',d.slice(1).map(v=>(v/d[0]*100).toFixed(1)+'%'));}
