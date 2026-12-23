import test from 'node:test';
import assert from 'node:assert/strict';
import {idlePose} from './src/idle-motion.mjs';
import {chapterOpenFor,stageChapters} from './src/stage-chapters.mjs';
import {stages,stageAvailable,freshProfile} from './src/engine.mjs';
test('all seven classes breathe and naturally sway within a subtle grounded range',()=>{
 for(const job of ['warrior','mage','archer','fox','cat','flower','summoner']){
  const actor={job,hp:10,x:123,y:456,walk:0};
  const poses=Array.from({length:100},(_,i)=>idlePose(actor,i*35));
  assert(poses.some(p=>p.height>1.01));assert(poses.some(p=>p.tilt>0.5));assert(poses.some(p=>p.tilt<-.5));
  assert(poses.every(p=>p.height<=1.024&&p.width>=.99&&Math.abs(p.tilt)<=1.6));assert.equal(actor.y,456);assert.equal(actor.x,123);
 }
});
test('idle poses take a back seat to action, walking, hurt, death and accessibility',()=>{
 const base={job:'fox',hp:10};const neutral={width:1,height:1,tilt:0};
 for(const state of [{walk:1},{cast:{}},{pose:{}},{dodge:{}},{chargeMotion:{}},{hurtTime:.2},{hp:0},{decoy:true},{job:undefined}])assert.deepEqual(idlePose({...base,...state},500),neutral);
 assert.deepEqual(idlePose(base,500,true),neutral);
});
test('chapter list preserves order, progress, lock state, selected map and future expansion',()=>{
 const p={...freshProfile(),clears:{forest:1,marsh:1}};
 const groups=stageChapters(stages,p,'ruins',stageAvailable);
 assert.equal(groups.length,3);assert.equal(groups[0].last,4);assert.equal(groups[1].first,5);assert.equal(groups[1].last,10);assert.equal(groups[0].cleared,2);assert.equal(groups[0].available,3);assert.equal(groups[0].selected.id,'ruins');assert.equal(groups[1].available,0);
 assert.deepEqual(groups.flatMap(g=>g.entries),stages);
 const future=[...stages,...Array.from({length:5},(_,i)=>({id:'next'+i}))];
 const more=stageChapters(future,p,'next4',()=>true);assert.equal(more.length,4);assert.equal(more[3].selected.id,'next4');
 assert.equal(chapterOpenFor(groups,undefined,'','warrior:ruins'),'chapter-1');
 assert.equal(chapterOpenFor(groups,null,'warrior:ruins','warrior:ruins'),null);
 assert.equal(chapterOpenFor(more,'chapter-1','warrior:ruins','warrior:next4'),'chapter-4');
});
