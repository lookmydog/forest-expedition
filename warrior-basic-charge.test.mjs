import test from 'node:test';
import assert from 'node:assert/strict';
import {createTrainingGame} from './src/training-room.mjs';
import {freshProfile,step,setInput,clearPlayerInput} from './src/engine.mjs';
import {BASIC_CHARGE,chargeTier,chargeDamageFactor,chargePushAllowed} from './src/warrior-basic-charge.mjs';
import {createCombatContacts} from './src/combat-input.mjs';
const make=(job='warrior',x=600,y=320)=>{const g=createTrainingGame(job,'dummy',{...freshProfile(job),level:60,points:59}),p=g.players[0],e=g.enemies[0];Object.assign(p,{x:400,y:320,facing:0});Object.assign(e,{x,y,hp:1e6,maxHp:1e6,cd:999,frozen:999});g.walls=[];g.enemies=[e];return {g,p,e}};
const tick=(g,t)=>{for(let i=0;i<Math.round(t/.025);i++)step(g,.025)};
const event=(d,action,more={})=>setInput(d.g,d.p.id,{action,aimX:800,aimY:320,...more});
const hold=(d,t)=>{event(d,'basicStart');step(d.g,.025);tick(d.g,t)};
const release=d=>{event(d,'basicRelease');step(d.g,.025)};
test('exact authoritative tiers, capped charge, no hit before release and duplicate release ignored',()=>{
 for(const [time,tier] of [[.5,0],[1,1],[1.5,1],[2,2],[4,2]]){
  const d=make();hold(d,time);assert.equal(chargeTier(d.p.basicCharge.elapsed),tier);assert.equal(d.e.hp,1e6);assert(d.p.basicCharge.elapsed<=2);
  release(d);const q=d.g.projectiles.find(q=>q.type==='warriorWave');assert.equal(q?.chargeTier||0,tier);
  event(d,'basicRelease');tick(d.g,.7);assert.equal(d.p.basicCharge,null);
  assert.equal(d.e.hp<1e6,tier>0);assert.equal(d.g.fx.filter(f=>f.kind==='warriorWaveLaunch').length,0);
 }
});
test('warrior and archer charge is restricted to supported jobs; tap near target retains original attack; forged release cannot execute',()=>{
 const a=make('warrior',475);event(a,'basicRelease');tick(a.g,.1);assert.equal(a.e.hp,1e6);
 hold(a,.1);release(a);assert(a.e.hp<1e6);assert(!a.g.projectiles.some(q=>q.type==='warriorWave'));
 const b=make('mage');hold(b,2);release(b);assert(!b.p.basicCharge);assert(!b.g.projectiles.some(q=>q.type==='warriorWave'));
});
test('dodge, skill, cancel, disconnect and noncombat clear charge; full speed movement during charge',()=>{
 for(const action of ['dash','skill','basicCancel']){
  const d=make();hold(d,1.5);event(d,action);step(d.g,.025);assert.equal(d.p.basicCharge,null);event(d,'basicRelease');tick(d.g,.1);assert(!d.g.projectiles.some(q=>q.type==='warriorWave'));
 }
 const d=make();hold(d,1);clearPlayerInput(d.g,d.p.id);assert.equal(d.p.basicCharge,null);
 hold(d,1);d.g.phase='passage';step(d.g,.025);assert(!d.p.basicCharge);
 const m=make();event(m,'basicStart',{dx:1});step(m.g,.025);tick(m.g,.5);assert(m.p.x>490);
});
test('wave collision respects walls, target direction and maximum travel; only one enemy is hit',()=>{
 for(const [x,y,wall,expected] of [[600,320,false,true],[750,320,false,false],[600,402,false,false],[300,320,false,false],[600,320,true,false]]){
  const d=make('warrior',x,y);if(wall)d.g.walls=[{x:490,y:240,w:30,h:160}];hold(d,2);release(d);tick(d.g,.6);assert.equal(d.e.hp<1e6,expected);
 }
 const d=make('warrior',520);const second={...d.e,id:'second',x:590};d.g.enemies.push(second);hold(d,2);release(d);tick(d.g,.6);assert(d.e.hp<1e6);assert.equal(second.hp,1e6);
});
test('ordinary target gets second-tier recoil, never boss, ritual core, turret or training dummy',()=>{
 for(const kind of ['slime','boss','treantFlower','core']){
  const d=make('warrior',540);Object.assign(d.e,{kind,trainingDummy:false,ritualAnchor:kind==='core',frozen:999});hold(d,2);release(d);for(let i=0;i<25&&d.e.hp===1e6;i++)step(d.g,.025);
  if(kind==='slime'){assert(d.e.hp<1e6);assert(d.e.recoil&&d.e.recoil.left>3);}
  else assert(!d.e.recoil||d.e.recoil.left<=3,kind);
 }
 assert(!chargePushAllowed({hp:1,trainingDummy:true}));
});
test('calculated sustained damage budget remains under continuous basic attacks including maximum haste',()=>{
 for(const cd of [.43,.43/1.3,.5,.1])for(const tier of [1,2])assert(chargeDamageFactor(tier,cd)/(tier+cd)<1/cd);
});
test('charge start and release same engine tick remain a single normal tap; short cooldown taps buffer',()=>{
 const d=make('warrior',475);event(d,'basicStart');event(d,'basicRelease');step(d.g,.025);assert(d.e.hp<1e6);const h=d.e.hp;
 d.p.cooldowns.attack=.14;event(d,'basicStart');event(d,'basicRelease');step(d.g,.025);assert(d.p.basicCharge?.release);tick(d.g,.3);assert(d.e.hp<h);assert.equal(d.p.basicCharge,null);
});
test('party snapshots show remote charge progress but never buffered aim; disconnect input clears hold',async()=>{
 const {partyPublicState}=await import('./src/party-transport.mjs');const d=make();hold(d,1.05);
 const q=partyPublicState(d.g,'other').players[0];assert.equal(q.basicCharge.elapsed,d.p.basicCharge.elapsed);
 d.p.basicCharge.release={aimX:123,aimY:456};assert.equal(partyPublicState(d.g,'other').players[0].basicCharge,undefined);clearPlayerInput(d.g,d.p.id);assert.equal(d.p.basicCharge,null);
});
