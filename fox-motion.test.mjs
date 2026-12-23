import test from 'node:test';import assert from 'node:assert/strict';
import {tailWeight,tailOffset,foxFrame,FOX_FRAMES,FOX_PERIOD} from './src/fox-motion.mjs';
test('fox tail sway does not distort the face, torso or shoes',()=>{
 for(const boss of [false,true])for(const x of [.45,.5,.6])for(const y of [.22,.4,.65,.95])assert.equal(tailWeight(x,y,boss),0);
});
test('outer tails sway out of phase and the animation loops seamlessly',()=>{
 for(const boss of [false,true]){
  const left=tailOffset(.05,.43,0,boss),right=tailOffset(.95,.43,0,boss);
  assert.notDeepEqual(left,right);assert.ok(Math.hypot(...left)>.005);
  const end=tailOffset(.05,.43,2*Math.PI,boss);
  assert.ok(Math.hypot(left[0]-end[0],left[1]-end[1])<1e-8);
 }
 assert.equal(foxFrame(FOX_PERIOD),0);assert.equal(foxFrame(FOX_PERIOD-1),FOX_FRAMES-1);
 assert.equal(foxFrame(2000,{reduced:true,release:true}),0);
});
