import test from 'node:test';
import assert from 'node:assert/strict';
import {PATROL_MOTION,PATROL_ATLASES,patrolPose} from './src/patrol-motion.mjs';
import {stages} from './src/engine.mjs';
import {graphEventRoom,advanceGraphPatrol} from './src/exploration.mjs';
import fs from 'node:fs';
test('all 15 stage patrol choices have the correct motion type, use four unique frame IDs and retain original speed/radius',()=>{
 for(const stage of stages.slice(0,15)){
  const kind=stage.waves[1][0],def=PATROL_MOTION[kind];assert(def,stage.id);
  const q=graphEventRoom('patrol').patrol;q.kind=kind;const initial=q.x,frames=new Set();
  for(let i=0;i<20;i++){advanceGraphPatrol(q,.05);const pose=patrolPose(q);frames.add(pose.frame);assert(pose.animated);if(def.mode==='walk')assert.equal(pose.bob,0);}
  assert.equal(frames.size,4,kind);assert(Math.abs(q.x-initial-74)<1e-7);assert.equal(q.radius,100);
  const paused=patrolPose(q);assert.deepEqual(patrolPose(q),paused);
  assert.equal(patrolPose(q,true).key,'actor-'+kind);assert.equal(patrolPose(q,true).animated,false);
 }
});
test('patrol atlas files are compressed WebP with complete four-frame rows',()=>{
 assert.equal(PATROL_ATLASES.flat().length,13);
 for(let i=0;i<PATROL_ATLASES.length;i++){const b=fs.readFileSync(new URL('./public/art/battle/patrol-'+i+'.webp',import.meta.url));assert.equal(b.subarray(8,12).toString(),'WEBP');assert(b.length<350000);}
});
