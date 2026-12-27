import test from 'node:test';
import assert from 'node:assert/strict';
import {collapseMoon,collapseReturn,moonContains} from './src/moon-knight.mjs';
import {moonCollapseMesh,moonCollapseRim,moonMeteorPose,moonCollapseBladePath} from './src/moon-collapse-art.mjs';
test('collapse visual stone plates, crack paths and shards stay within their own attack area',()=>{
 for(const pos of [{x:480,y:320},{x:40,y:40},{x:920,y:600}])for(const q of [collapseMoon(pos),collapseReturn(collapseMoon(pos))])for(const cheap of [false,true]){
  const m=moonCollapseMesh(q,cheap);assert(m.plates.length>10);assert(m.plates.length<300);assert(m.shards.length<100);
  assert(m.plates.every(v=>v.pts.every(p=>moonContains(p,q))));
  assert(m.cracks.every(v=>v.every(p=>moonContains(p,q))));
  assert(m.shards.every(s=>moonContains(s.p,q)));assert.equal(m,moonCollapseMesh(q,cheap));
 }
});
test('falling meteor moves toward impact, crescent blade follows only its real arc',()=>{
 const q=collapseMoon({x:480,y:320}),r=collapseReturn(q);
 assert(moonMeteorPose(q,0).y<moonMeteorPose(q,1).y);
 const full=moonCollapseRim(r,1),short=moonCollapseRim(r,.4);assert(full.length>short.length);
 for(const v of moonCollapseBladePath(r,1)){assert(moonContains(v,r),JSON.stringify(v));}
});
