import test from 'node:test';
import assert from 'node:assert/strict';
import {bossSequenceBusy,advanceBossCadence,bossCadenceIndex} from './src/boss-rhythm.mjs';
import {createGame,addPlayer,freshProfile,step,stages} from './src/engine.mjs';
import {fixture} from './scripts/balance-harness.mjs';
import {DIFFICULTY_IDS,difficultyKey} from './src/difficulty.mjs';
test('awakening waits for actual committed sequences, not already-expired effects',()=>{
 for(const field of ['telegraph','crystalCharge','kingCharge','amberCharge','amberCocoon','leap'])assert(bossSequenceBusy({[field]:{}}));
 assert(!bossSequenceBusy({recovery:1,poison:3}));
 for(const stage of ['forest','marsh','ruins','temple','shrine','volcano','castle','moonprison','frost','astral','bloom','toxin','pollen','roots','rose']){
  const g=createGame(stage,false,true,()=>.1,{advanced:true,difficulty:'normal'});g.totalWaves=1;
  const profile=fixture('warrior',60,'regular');for(const s of stages)for(const d of DIFFICULTY_IDS)profile.clears[difficultyKey(s.id,d)]=1;const p=addPlayer(g,'p','warrior',profile);step(g,.05);
  const e=g.enemies.find(e=>e.kind==='boss');assert(e,stage);
  e.hp=Math.round(e.maxHp*.47);e.telegraph={x:200,y:200,radius:40,remaining:.5,total:.5,pattern:'測試序列'};
  p.inv=5;step(g,.05);
  assert(!e.phase2,stage);assert(e.telegraph,stage);
  delete e.telegraph;e.recovery=0;e.cd=5;step(g,.05);
  assert(e.phase2,stage);
 }
});
test('phase two reorders fixed skill rotations but still uses each attack exactly once',()=>{
 for(const [stage,order] of [['temple',[0,2,1,3]],['castle',[0,2,1]],['astral',[0,2,1,3]]]){
  const e={kind:'boss',phase2:true,phaseCast:0,pattern:7};
  const actual=order.map(()=>{advanceBossCadence(stage,e);return bossCadenceIndex(stage,e,order.length)});
  assert.deepEqual(actual,order);assert.equal(new Set(actual).size,order.length);
  e.phase2=false;e.pattern=2;assert.equal(bossCadenceIndex(stage,e,order.length),1);
 }
});
