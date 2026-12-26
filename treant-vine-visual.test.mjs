import assert from 'node:assert/strict';
import test from 'node:test';
import {treantVineGrowth,treantVinePath} from './src/treant-vine-visual.mjs';
test('painted vines originate from hands, extend progressively, end exactly on the real lane axis',()=>{
 const origin={x:480,y:280},z={x:480-137,y:280,angle:Math.PI/2,halfWidth:77,radius:355};
 const side=1,base=Math.PI/2,full=treantVinePath(z,origin,side,base,1,2),partial=treantVinePath(z,origin,side,base,treantVineGrowth(.25),2);
 assert.deepEqual(full[0],partial[0]);assert(Math.hypot(full[0].x-origin.x,full[0].y-origin.y)<60);
 assert(Math.abs(full.at(-1).x-z.x)<1e-6);assert(Math.abs(full.at(-1).y-z.y-z.radius)<1e-6);
 assert(partial.at(-1).y<full.at(-1).y);assert.equal(treantVineGrowth(0),0);assert.equal(treantVineGrowth(.76),1);
});
