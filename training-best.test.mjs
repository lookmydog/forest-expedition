import test from 'node:test';
import assert from 'node:assert/strict';
import {createTrainingGame} from './src/training-room.mjs';
import {setInput,step,freshProfile,createGame,addPlayer} from './src/engine.mjs';
import {createTrainingBestRecorder,readTrainingBest,trainingBestCandidate,trainingBestKey} from './src/training-best.mjs';
const memory=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)}};
const sample=(job,scenario,seconds,damage,level=1,phase='playing')=>{const g=createTrainingGame(job,scenario,{...freshProfile(),level});g.time=seconds;g.training.metrics.totalDamage=damage;g.phase=phase;return g};
test('opening spike under ten seconds cannot count, genuine full combat clear may qualify sooner',()=>{
 const s=memory(),rec=createTrainingBestRecorder(s);
 assert.equal(rec.sample(sample('mage','dummy',1,300)).best,null);
 assert.equal(rec.sample(sample('mage','moving',5,200,1,'lost')).best,null);
 assert.equal(rec.sample(sample('mage','boss',5,200,1,'won')).best.dps,40);
 assert.equal(rec.sample(sample('mage','dummy',10,300)).best.dps,30);
 assert.equal(readTrainingBest(s,'mage','dummy').dps,30);
});
test('best is retained across weaker attempts, reset, and new recorder; roles and scenarios are independent',()=>{
 const s=memory(),a=createTrainingBestRecorder(s);
 a.sample(sample('archer','dummy',10,1000,12),true);
 a.sample(sample('archer','dummy',15,750,12),true);
 a.sample(sample('archer','moving',20,3000,12),true);
 a.sample(sample('lancer','dummy',10,440,5),true);
 const b=createTrainingBestRecorder(s);
 assert.equal(b.view('archer','dummy').best.dps,100);
 assert.equal(b.view('archer','dummy').best.level,12);
 assert.equal(b.view('archer','moving').best.dps,150);
 assert.equal(b.view('lancer','dummy').best.dps,44);
 assert.equal(b.view('archer','boss').best,null);
 assert.equal(b.sample(createTrainingGame('archer','dummy')).best.dps,100);
});
test('pending higher sample is retained and forced flush persists it; other tab higher record never overwritten',()=>{
 const s=memory();let now=1000;
 const a=createTrainingBestRecorder(s,()=>now);
 a.sample(sample('mage','dummy',10,500));
 now+=100;a.sample(sample('mage','dummy',11,660));
 assert.equal(readTrainingBest(s,'mage','dummy').dps,50);
 a.sample(sample('mage','dummy',12,600),true);
 assert.equal(readTrainingBest(s,'mage','dummy').dps,60);
 const b=createTrainingBestRecorder(s,()=>now);
 b.sample(sample('mage','dummy',10,1000),true);
 now+=200;
 a.sample(sample('mage','dummy',10,800),true);
 assert.equal(readTrainingBest(s,'mage','dummy').dps,100);
});
test('malformed records ignored, unavailable storage is surfaced, and real story runs never write record',()=>{
 const s=memory();s.setItem(trainingBestKey('fox','dummy'),'{"version":1,"dps":999}');
 assert.equal(readTrainingBest(s,'fox','dummy'),null);
 const a=createTrainingBestRecorder({getItem:()=>null,setItem:()=>{throw Error('quota')}});
 const v=a.sample(sample('fox','dummy',20,1000),true);
 assert.equal(v.best.dps,50);assert.equal(v.failed,true);
 const g=createGame('forest',false,true);addPlayer(g,'solo','fox',freshProfile());g.time=20;
 assert.equal(trainingBestCandidate(g),null);
});
test('actual engine damage creates durable record with no character save or reward',()=>{
 const s=memory(),rec=createTrainingBestRecorder(s),g=createTrainingGame('archer','dummy'),p=g.players[0],before=JSON.stringify(p.profile);
 for(let i=0;i<240;i++){setInput(g,'solo',{action:i%15===0?'attack':undefined,aimX:480,aimY:338});step(g,.05);rec.sample(g);}
 const v=rec.sample(g,true);assert(v.best.dps>0);assert(v.best.seconds>=10);assert.equal(v.best.damage/v.best.seconds,v.best.dps);
 assert.equal(JSON.stringify(p.profile),before);assert.equal(s.getItem('forest-mvp2-profile-archer'),null);
 assert.equal(createTrainingBestRecorder(s).view('archer','dummy').best.dps,v.best.dps);
});
