import test from 'node:test';
import assert from 'node:assert/strict';
import {foxFoldDestination,foxFoldPathClear,foxFoldReturnReady,foxFoldSettings,FOX_CHARGE_DECOY} from './src/fox-foldback.mjs';
import {createTrainingGame} from './src/training-room.mjs';
import {freshProfile,step,setInput} from './src/engine.mjs';
const dt=.05,advance=(g,n)=>{for(let i=0;i<n;i++)step(g,dt)};
function fixture(){const g=createTrainingGame('fox','dummy',{...freshProfile(),level:60,foxUnlocked:true},['foxClone','foxTail','foxSoul','foxDouble']),p=g.players[0];Object.assign(p,{x:400,y:350,facing:0,inv:0});g.walls=[];g.terrain=null;g.enemies=[0,1,2,3].map((i)=>({...g.enemies[0],id:'t'+i,x:480+i*12,y:350,hp:1e5,maxHp:1e5,cd:999,frozen:999}));return {g,p};}
const input=(g,p,action,aimX=600,aimY=350)=>{setInput(g,p.id,{action,aimX,aimY});step(g,dt);setInput(g,p.id,{})};
test('fold settings are bounded; straight sweep stops before walls, blocked or expired return cannot activate',()=>{
 const p={x:400,y:350,hp:100,foxRelease:9,profile:{specialty:'foxfire'}},walls=[{x:460,y:300,w:15,h:100}];
 const s=foxFoldSettings(p,3,{back:900,returnWindow:20,returnRange:1000,inv:5},()=>20);assert.equal(s.distance,210);assert.equal(s.window,3.2);assert.equal(s.returnRange,270);assert.equal(s.inv,.49);
 const q=foxFoldDestination(p,1,0,115,walls);assert(q.x<=446&&q.x>430);assert(!foxFoldPathClear(p,{x:530,y:350},walls));
 p.foxFold={x:530,y:350,until:3,returnRange:230};assert(!foxFoldReturnReady({time:1,walls},p));assert(!foxFoldReturnReady({time:3,walls:[]},p));
});
test('blocked first dash spends no MP; second dash does not add immunity, and wall blocks return',()=>{
 const {g,p}=fixture();g.walls=[{x:415,y:300,w:50,h:100}];const mp=p.mp;input(g,p,'skill');assert(!p.foxFold);assert.equal(p.cooldowns.skill,0);assert(p.mp>=mp);
 g.walls=[];input(g,p,'skill');advance(g,8);assert(p.foxFold);assert(p.x>500);p.inv=0;g.walls=[{x:450,y:300,w:15,h:100}];input(g,p,'skill');assert(p.foxFold);assert(!p.foxFoldReturning);
 g.walls=[];input(g,p,'skill');assert(p.foxFoldReturning);assert.equal(p.inv,0);advance(g,6);assert(Math.abs(p.x-400)<1);assert(p.cooldowns.skill>0);
});
test('second charge hits at most 3 in actual radius; no妖力, no MP, cooldown prevents replacement',()=>{
 const {g,p}=fixture();const mp=p.mp;input(g,p,'basicStart');advance(g,40);input(g,p,'basicRelease');assert.equal(p.foxClone.chargeTier,2);assert.equal(p.foxClone.r,85);const first=p.foxClone;assert(p.foxDecoyReadyAt>g.time+4);
 advance(g,61);assert(!p.foxClone);assert.equal(g.enemies.filter(e=>e.hp<1e5).length,3);assert.equal(p.foxPower,0);assert(p.mp>=mp);
 assert.equal(FOX_CHARGE_DECOY.ttl,3);assert(FOX_CHARGE_DECOY.cooldown>3);assert(first.damage>0);
});
test('fox fold and basic lure have different visible indicators and independent state',()=>{
 const {g,p}=fixture();input(g,p,'basicStart');advance(g,20);input(g,p,'basicRelease');assert(p.foxClone);input(g,p,'skill');assert(p.foxClone&&p.foxFold);assert.notEqual(p.foxClone.x,p.foxFold.x);
 p.hp=0;advance(g,1);assert(!p.foxClone&&!p.foxFold);
});
