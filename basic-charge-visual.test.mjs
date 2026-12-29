import test from 'node:test';
import assert from 'node:assert/strict';
import {basicChargeVisual,basicChargePalette} from './src/basic-charge-visual.mjs';
import {basicChargeJob} from './src/archer-basic-charge.mjs';
import {fxFrame} from './src/vfx.mjs';
import {forestHeroFrame} from './src/forest-showcase.mjs';
import {createTrainingGame} from './src/training-room.mjs';
import {freshProfile,step,setInput} from './src/engine.mjs';
const actor=(job,elapsed=0)=>({job,id:'p',x:500,y:320,hp:100,facing:0,basicCharge:{elapsed}});
const jobs=['warrior','archer','summoner','fox','mage','cat','flower'];
test('all seven public charged jobs have stage-specific artwork, hue, and valid status geometry',()=>{
 for(const job of jobs){
  assert(basicChargeJob(job));
  const first=basicChargeVisual(actor(job,1),2000),second=basicChargeVisual(actor(job,2),2000),start=basicChargeVisual(actor(job,.15),100);
  assert.equal(start.tier,0);assert.equal(first.tier,1);assert.equal(second.tier,2);
  assert.notEqual(first.color,second.color);assert.notEqual(first.art,second.art);
  assert(first.haloWidth<second.haloWidth&&second.haloWidth<90);assert(second.focusSize<50);
  assert(fxFrame(first.art));assert(fxFrame(second.art));assert(fxFrame(first.ground));
  assert.equal(first.focusX,job==='warrior'?478:['summoner','fox','mage','cat','flower'].includes(job)?525:533);assert(first.focusY<320);assert.equal(first.particles.length,9);
 }
 assert.equal(new Set(jobs.map(j=>basicChargePalette(j).kind)).size,4);
});
test('hold geometry is relative to current actor coordinates, not a stale charge location',()=>{
 const p=actor('summoner',1.4),before=basicChargeVisual(p,1300);Object.assign(p,{x:620,y:450,facing:Math.PI});
 const after=basicChargeVisual(p,1300);assert.equal(after.focusX,595);assert(after.focusY<450);
 assert.equal(after.tier,before.tier);assert.equal(p.basicCharge.elapsed,1.4);
});
test('release/cancel/death/disconnection never leaves a false ready visual; unsupported jobs remain unchanged',()=>{
 const p=actor('warrior',2);
 for(const extra of [{hp:0},{disconnected:true},{dodge:{}},{cast:{}},{chargeMotion:{}},{basicCharge:null},{basicCharge:{elapsed:2,release:{}}}]){
  assert.equal(basicChargeVisual({...p,...extra},900),null);
 }
 for(const j of ['lancer','fenrir'])assert.equal(basicChargeVisual(actor(j,2),900),null);
});
test('reduced motion stays static; cheap mode bounds particles and uses same readiness; pulse derives from real event',()=>{
 const p=actor('archer',2),event={kind:'basicChargeReady',tier:2,ttl:.14,visualDuration:.28};
 const r=basicChargeVisual(p,500,event,true,true),s=basicChargeVisual(p,3500,event,true,true);
 assert.deepEqual(r,s);assert.equal(r.particles.length,6);assert.equal(r.tier,2);assert.equal(r.pulse,.5);
 assert.equal(basicChargeVisual(p,500,{...event,tier:1}).pulse,0);assert.equal(basicChargeVisual(p,500,{...event,ttl:-1}).pulse,0);
});
test('actual simulation still owns both thresholds, emits exactly two ready events, has no damage before release',()=>{
 for(const job of jobs){
  const g=createTrainingGame(job,'dummy',{...freshProfile(),level:60}),p=g.players[0],e=g.enemies[0];
  Object.assign(p,{x:400,y:320,facing:0});g.walls=[];Object.assign(e,{x:500,y:320,hp:1e6,maxHp:1e6,frozen:999,cd:999,trainingDummy:true});g.enemies=[e];
  setInput(g,p.id,{action:'basicStart',aimX:e.x,aimY:e.y});step(g,.025);const seen=new Set();
  for(let i=0;i<84;i++){step(g,.025);for(const f of g.fx)if(f.kind==='basicChargeReady')seen.add(f.tier);const old=JSON.stringify(p);basicChargeVisual(p,g.time*1000,g.fx.find(f=>f.kind==='basicChargeReady'));assert.equal(JSON.stringify(p),old);}
  assert.deepEqual([...seen],[1,2]);assert.equal(e.hp,1e6);assert.equal(basicChargeVisual(p,g.time*1000).tier,2);assert.equal(forestHeroFrame(p,{moving:false}),4);assert.notEqual(forestHeroFrame(p,{moving:true,distance:50}),4);
  setInput(g,p.id,{action:'basicCancel'});step(g,.025);assert.equal(basicChargeVisual(p,g.time*1000),null);
 }
});
