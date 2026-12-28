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

import {meteorImpactMotion,moonLensReveal,moonCrescentReveal,moonLightning,moonDust} from './src/moon-collapse-art.mjs';
test('animated fracture sweeps never enter the complementary safe region',()=>{
 for(let k=0;k<8;k++){
  const q=collapseMoon({x:480,y:320});q.angle=k*Math.PI/4;const r=collapseReturn(q);
  for(let i=1;i<=20;i++){
   for(const v of moonLensReveal(q,i/20))assert(moonContains(v,q,.0001));
   for(const v of moonCrescentReveal(r,i/20))assert(moonContains(v,r,.0001));
   for(const v of moonDust(q,i/20))assert(moonContains(v,q));
  }
 }
 assert(meteorImpactMotion(0).firstWave.size<meteorImpactMotion(.4).firstWave.size);
 assert(meteorImpactMotion(.62).moonAlpha>meteorImpactMotion(1).moonAlpha);
 const q=collapseMoon({x:480,y:320});
 assert.deepEqual(moonLightning(q,.5),moonLightning(q,.5));
 assert.notDeepEqual(moonLightning(q,.5),moonLightning(q,.6));
});

import {moonCollapseWindup} from './src/moon-collapse-art.mjs';
import {readFileSync} from 'node:fs';
test('painted moon begins with the original telegraph and reaches the exact impact position without a late artwork swap',()=>{
 const q=collapseMoon({x:480,y:320});
 const early=moonCollapseWindup(0),middle=moonCollapseWindup(.5),end=moonCollapseWindup(1);
 assert(early.alpha>0);assert(middle.alpha>early.alpha);assert.equal(end.progress,1);
 assert(moonMeteorPose(q,early.progress).y<moonMeteorPose(q,end.progress).y);
 assert.deepEqual(moonMeteorPose(q,end.progress),moonMeteorPose(q,1));
});
test('both warning preview blades and live waves use one bounded watercolor pool, not the old vector fallback',()=>{
 const main=readFileSync('src/main.ts','utf8'),view=readFileSync('src/moon-knight-view.ts','utf8'),pool=readFileSync('src/moon-collapse-view.ts','utf8');
 for(const call of ['moonWarning(g,this.over,e,a,progress,quality.cheap,this.moonCollapse,this.moonCollapse.crescent)','moonHazardView(g,h,quality.cheap,this.moonCollapse.crescent)','moonImpact(g,f,quality.cheap,this.g,this.moonCollapse,this.moonCollapse.crescent)'])assert(main.includes(call));
 assert(view.includes('cheap,1,paint)'));assert(view.includes('if(collapse)collapseWarningArt(over,q,p,art)'));
 assert(pool.includes('this.crescentUsed>=12'));assert(pool.includes('WORLD_BRUSH_ATTACK'));assert(pool.includes('setDepth(preview?1.16:3.65)'));assert(!pool.includes('p<.53'));
});
