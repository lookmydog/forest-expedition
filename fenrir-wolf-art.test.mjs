import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {wolfBiteArtPose,wolfHowlArtSegments,wolfCollapseArtTiles,WOLF_BITE_ART_ASPECT} from './src/fenrir-wolf-art.mjs';
test('all three high resolution transparent wolf textures are shipped',()=>{
 for(const name of ['bite-full','howl-wave','collapse-fissure'])assert(existsSync(new URL('public/art/fenrir-boss/'+name+'.webp',import.meta.url)));
});
test('full body pounce keeps original artwork proportions and jaws anchored at authoritative head point',()=>{
 for(const x of [115,480,845])for(const y of [110,420,550]){
  const e={x,y,fenrirBiteAnchor:{x:480,y:155}},before=JSON.stringify(e),p=wolfBiteArtPose(e);
  if(!p)continue;
  assert(Math.abs(p.w/p.h-WOLF_BITE_ART_ASPECT)<1e-8);
  assert(Math.abs(p.x-Math.sin(p.angle)*p.h*.36-x)<1e-8);
  assert(Math.abs(p.y+Math.cos(p.angle)*p.h*.36-y)<1e-8);
  assert(p.alpha>=0&&p.alpha<=1);assert.equal(JSON.stringify(e),before);
 }
 assert.equal(wolfBiteArtPose({x:480,y:155}),null);
});
test('new moving frost crest stays centered on swept ring and under sprite budget',()=>{
 for(let r=85;r<=1200;r+=5){
  const z={x:480,y:155,radius:r,inner:r-56},ps=wolfHowlArtSegments(z);
  for(const p of ps){assert(Math.abs(Math.hypot(p.x-z.x,p.y-z.y)-(r-28))<1e-6);assert(p.h<=56);}
  assert(ps.length<=42,'sprite budget at '+r);
 }
});
test('ice fracture texture fills only authoritative rectangle lane in both orientations',()=>{
 for(const f of [{x:0,y:80,angle:0,radius:960,halfWidth:80},{x:120,y:0,angle:Math.PI/2,radius:640,halfWidth:120}]){
  const ps=wolfCollapseArtTiles(f),c=Math.cos(f.angle),s=Math.sin(f.angle);
  for(const p of ps){const dx=p.x-f.x,dy=p.y-f.y,along=dx*c+dy*s,across=dx*s-dy*c;
   assert(Math.abs(across)<1e-6);assert(along-p.w/2>=-1e-6);assert(along+p.w/2<=f.radius+1e-6);assert(p.h<=f.halfWidth*2);
  }
 }
});
