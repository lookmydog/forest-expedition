import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {chapter5AttackEffect,CH5_EFFECT_CELL} from './src/chapter-five-attack-motion.mjs';
const spec=JSON.parse(fs.readFileSync(new URL('./src/chapter-five-mob-attacks.json',import.meta.url),'utf8'));
test('five distinct mob groups with individual attack shape and timing',()=>{
 const ids=new Set(),effects=new Set();
 for(const g of spec.stages){
  assert.equal(g.attacks.length,3);
  for(const a of g.attacks){
   assert(!ids.has(a.id));ids.add(a.id);assert(!effects.has(a.effect));effects.add(a.effect);
   assert(a.windup>=.5&&a.travel>0&&a.range>=0);
   assert(['strip','sector','circle'].includes(a.shape));
   assert(a.shape==='strip'?a.halfWidth>0:a.shape==='sector'?a.halfAngle>0:a.radius>0);
  }
 }assert.equal(ids.size,15);assert.equal(spec.stages.length,5);
});
test('each of the fifteen effect animations has 18 isolated cells and correct anchor',()=>{
 for(let stage=21;stage<=25;stage++){
  const seen=new Set();
  for(let i=0;i<3;i++)for(let k=0;k<18;k++){
   const a=chapter5AttackEffect(stage,i,(k+.5)/18);
   assert.equal(a.frame,i*18+k);assert(!seen.has(a.frame));seen.add(a.frame);
   assert.deepEqual(a.origin,stage===23&&i===2?[96,100]:CH5_EFFECT_CELL.origin);
  }
  assert.equal(seen.size,54);assert(fs.existsSync('public/art/battle/chapter5-mob-attack-'+stage+'.webp'));
 }
 assert.equal(chapter5AttackEffect(20,0,0),null);
});
