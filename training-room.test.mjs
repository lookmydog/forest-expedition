import test from 'node:test';import assert from 'node:assert/strict';
import {createTrainingGame,TRAINING_JOBS} from './src/training-room.mjs';
import {trainingSummary} from './src/training-telemetry.mjs';
import {freshProfile,setInput,step,nextStoryStage} from './src/engine.mjs';
import {capturePreset,applyPreset,writePreset,readPresets} from './src/build-presets.mjs';
const run=(g,n=25)=>{for(let i=0;i<n;i++)step(g,.05)};
test('all eight jobs can enter each training mode without roster unlock or mutable source profile',()=>{
 for(const job of TRAINING_JOBS)for(const scenario of ['dummy','moving','boss']){
  const profile={...freshProfile(),fenrirUnlocked:job==='fenrir',waterUnlocked:job==='water'},before=structuredClone(profile),g=createTrainingGame(job,scenario,profile),p=g.players[0];
  assert.equal(p.job,job);assert.equal(g.training.scenario,scenario);assert(g.enemies.length>0);
  p.profile.materials=50;assert.deepEqual(profile,before);assert(!p.profile.foxUnlocked&&!p.profile.catUnlocked&&!p.profile.flowerUnlocked&&!p.profile.summonerUnlocked);
 }
 assert.throws(()=>createTrainingGame('fenrir','dummy'));assert.throws(()=>createTrainingGame('warrior','bad'));
});
test('actual damage and DPS measured against fixed dummies; direct skill contribution',()=>{
 const g=createTrainingGame('warrior','dummy'),p=g.players[0],e=g.enemies[0];p.x=e.x;p.y=e.y+50;const before=g.enemies.reduce((n,e)=>n+e.hp,0);
 setInput(g,p.id,{action:'attack',aimX:e.x,aimY:e.y});step(g,.05);
 setInput(g,p.id,{action:'skill',aimX:e.x,aimY:e.y});run(g,25);
 const stats=trainingSummary(g),after=g.enemies.reduce((n,e)=>n+e.hp,0);
 assert.equal(stats.totalDamage,before-after);assert(stats.basicDamage>0);assert(stats.skillDamage>0);assert(stats.hits>0);assert.equal(stats.dps,stats.totalDamage/g.time);assert(stats.skillShare>0&&stats.skillShare<100);
 assert.equal(e.x,480);assert.equal(e.y,338);
});
test('effective healing and potion are measured separately, no overheal',()=>{
 const g=createTrainingGame('flower','dummy'),p=g.players[0];const hp=p.hp;
 setInput(g,p.id,{action:'skill1',aimX:p.x,aimY:p.y});step(g,.05);
 assert.equal(trainingSummary(g).skillHealing,p.hp-hp);assert(p.hp>hp);
 const before=p.hp;setInput(g,p.id,{action:'potion'});step(g,.05);
 assert.equal(trainingSummary(g).potionHealing,p.hp-before);assert(p.hp<=p.maxHp);
});
test('training wins grant no XP, equipment, cards, materials, records or unlock and cannot continue story',()=>{
 for(const scenario of ['moving','boss']){
  const profile=freshProfile(),g=createTrainingGame('lancer',scenario,profile),p=g.players[0],e=g.enemies[0],pr=structuredClone(p.profile);
  g.enemies=[e];e.hp=e.maxHp=1;if(e.kind==='boss')e.phase2=true;
  p.x=e.x;p.y=e.y+45;setInput(g,p.id,{action:'attack',aimX:e.x,aimY:e.y});run(g,4);
  assert.equal(g.phase,'won');assert.equal(nextStoryStage(g,p),null);assert.equal(g.portal,null);assert.deepEqual(p.profile,pr);assert.equal(trainingSummary(g).totalDamage,1);
 }
});
test('moving targets chase, boss uses same engine telegraphs',()=>{
 const moving=createTrainingGame('archer','moving'),e=moving.enemies[0];const y=e.y;run(moving,30);assert.notEqual(e.y,y);
 const boss=createTrainingGame('warrior','boss'),b=boss.enemies[0];boss.players[0].x=b.x;boss.players[0].y=b.y+130;run(boss,30);assert(b.telegraph||b.pattern>0);
});
test('build presets retain current inventory/resources/current skills and never grant points',()=>{
 const p=freshProfile();p.level=10;p.points=6;p.upgrades=[0,0,0,0];p.talents={w_edge:3};p.specialty='vanguard';p.inventory=[{id:'one',slot:'weapon',rarity:1,rank:2},{id:'two',slot:'armor',rarity:1,rank:1}];p.equipped={weapon:'one'};p.cards={wolf:{rank:1,copies:1}};p.cardSlots={weapon:'wolf'};
 const preset=capturePreset(p),current=structuredClone(p);current.talents={};current.points=8;current.upgrades=[1,0,0,0];current.materials=77;current.cards.wolf.rank=2;current.equipped={armor:'two'};
 const res=applyPreset(current,'warrior',preset);assert(res.ok,res.reason);assert.deepEqual(res.profile.equipped,{weapon:'one'});assert.equal(res.profile.points,5);assert.deepEqual(res.profile.talents,{w_edge:3});assert.equal(res.profile.materials,77);assert.equal(res.profile.cards.wolf.rank,2);assert.deepEqual(res.profile.upgrades,[1,0,0,0]);assert.equal(res.profile.inventory.length,2);
 const stale=structuredClone(current);stale.inventory=stale.inventory.filter(i=>i.id!=='one');assert(!applyPreset(stale,'warrior',preset).ok);assert.deepEqual(stale.equipped,{armor:'two'});
 assert(!applyPreset(current,'warrior',{...preset,talents:{w_breaker:2}}).ok);assert(!applyPreset(current,'warrior',{...preset,talents:{w_edge:999}}).ok);
});
test('three preset slots per job isolated; write failure preserves existing data',()=>{
 const data=new Map(),s={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};const p=capturePreset(freshProfile());assert(writePreset(s,'warrior',2,p));assert.deepEqual(readPresets(s,'warrior'),[null,null,p]);assert.deepEqual(readPresets(s,'mage'),[null,null,null]);assert(!writePreset(s,'warrior',3,p));assert(!writePreset({getItem:s.getItem,setItem:()=>{throw Error('full')}},'warrior',2,p));assert.deepEqual(readPresets(s,'warrior'),[null,null,p]);
});
