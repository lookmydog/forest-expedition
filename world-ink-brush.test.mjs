import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {stages} from './src/engine.mjs';
import {GROUND,BRUSH,WORLD_BRUSH_CELL,brushBudget,terrainBrush,fireRingBrush,crescentBrush,RING_INNER,persistentBrush,enemyImpactBrush,enemyFallbackBrush} from './src/world-ink-brush.mjs';
import {lateGround} from './src/late-dungeons.mjs';
import {FX_ATLASES,fxFrame,sustainPose} from './src/vfx.mjs';
test('all fifteen story stages and every active safe centre select valid painted terrain frames',()=>{
 for(const s of stages){const k=terrainBrush(s.id);assert(k>=0&&k<16);assert.equal(terrainBrush(s.id,37),k+16);
  for(const z of lateGround(s.id,{x:480,y:320},true)||[])if(z.inner)assert(z.inner/z.radius<.42);
 }
 assert.equal(terrainBrush('marsh'),GROUND.poison);assert.equal(terrainBrush('volcano'),GROUND.lava);assert.equal(terrainBrush('frost'),GROUND.frost);
});
test('fire ring artwork never enters authoritative safe hole; crescent reveal never gets ahead of sweep',()=>{
 for(const [outer,inner] of [[455,300],[300,145],[145,0]]){const i=fireRingBrush(inner,outer)-BRUSH.fireRing;assert(RING_INNER[i]>=inner/outer);}
 for(let i=0;i<=100;i++){const r=fireRingBrush(i,100);if(r!==null)assert(RING_INNER[r-BRUSH.fireRing]>=i/100-1e-8);}
 for(let n=0;n<=100;n++){const p=n/100,f=crescentBrush(p);if(f!==null)assert((f-BRUSH.crescentReveal+1)/4<=p+1e-8);}
});
test('all seven repainted legacy fields preserve four animation IDs and have an independent painted fallback',()=>{
 for(const k of ['warriorRally','mageMagmaSigil','thornVolley','foxBind','foxDouble','thornSeed','spiritBloom']){
  for(const c of 'ABCD')assert(fxFrame(k+c));
  assert(persistentBrush(k+'A')!==null);
 }
 assert.equal(FX_ATLASES.length,30);
});
test('common impact and low-budget paths select appropriate painted families; no false ring centre',()=>{
 assert.equal(enemyImpactBrush({owner:'terrain',inner:37,radius:100},'temple').frame,GROUND.moon+16);
 assert.equal(enemyImpactBrush({pattern:'荊棘刺擊'},'bloom').frame,GROUND.roots);
 assert.equal(enemyImpactBrush({pattern:'彈跳撞擊'},'forest').frame,BRUSH.slam);
 assert.equal(enemyFallbackBrush({pattern:'連環冰爆'},'ruins').frame,GROUND.frost);
 assert.equal(enemyFallbackBrush({pattern:'餘燼落火'},'volcano').frame,GROUND.lava);
 assert.equal(enemyFallbackBrush({pattern:'鎖月印記',inner:38,radius:100},'moonprison').frame,GROUND.moon+16);assert.equal(enemyFallbackBrush({pattern:'鎖月印記',inner:70,radius:100},'moonprison'),null);
});
test('new bounded raster pools and alpha-capable atlas sizes, no change to legacy skill data',()=>{
 assert.equal(WORLD_BRUSH_CELL,192);assert(brushBudget(true)<brushBudget(false));assert(brushBudget(true)<=18);
 for(const name of ['world-ink-ground-v2.webp','world-ink-attack-v2.webp']){
  const b=readFileSync('public/art/battle/'+name);assert.equal(b.toString('ascii',8,12),'WEBP');assert(b.length<500000);
 }
 const src=readFileSync('src/painted-vfx.ts','utf8');assert.match(src,/worldInkUsed>=this.worldInkLimit/);assert.match(src,/setDepth\(1\.13\)/);assert.match(src,/worldInkUsed=0/);
});
