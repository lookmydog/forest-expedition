import test from 'node:test';
import assert from 'node:assert/strict';
import {BOSS_SILHOUETTE_SCALE as measured} from './src/boss-silhouette-data.mjs';
import {bossSilhouetteScale} from './src/boss-visual-scale.mjs';
import {BOSS_SMOOTH_ASSETS,legacyBossWindup} from './src/monster-smooth-motion.mjs';
import {C6_FX,C6_PATTERNS,c6BossCel} from './src/chapter-six.mjs';
import {c6ImpactInk} from './src/chapter-six-fx.mjs';
import {attackContains} from './src/attack-geometry.mjs';
test('all boss body atlas normalization keeps measured visible linear scale within 4% of original idle',()=>{
 let n=0;
 for(const [key,frames] of Object.entries(measured))for(let i=0;i<frames.length;i++){
  if(frames[i]===1)continue;
  const projected=bossSilhouetteScale(key,i)/frames[i];assert(projected>=.96&&projected<=1.04,key+' '+i+' '+projected);n++;
 }
 assert(n>2000);assert(Object.values(measured).reduce((n,v)=>n+v.length,0)>=2900);
 for(const k of Object.keys(measured).filter(k=>/^chapter[456]-boss-/.test(k)))assert.equal(bossSilhouetteScale(k,0),1);
 assert.equal(bossSilhouetteScale('missing',1),1);
});
test('legacy telegraph traverses 11 distinct poses, not two static poses',()=>{
 for(const k of Object.keys(BOSS_SMOOTH_ASSETS).filter(k=>!k.endsWith('-special'))){
  const seen=new Set();
  for(let i=0;i<=100;i++){const s=legacyBossWindup({telegraph:{total:1,remaining:1-i/100}},k);seen.add(s.key+':'+s.frame);}
  assert.equal(seen.size,11,k);assert.equal(legacyBossWindup({telegraph:{total:1,remaining:.3}},k,true),null);
 }
});
test('all thirty C6 attacks have 28 distinct pose cells, independent contact key',()=>{
 for(let stage=26;stage<=30;stage++)for(const form of stage===30?[1,2]:[1]){
  const seen=new Set();for(let i=0;i<5;i++)for(const [phase,n] of [['windup',10],['contact',8],['recovery',10]])for(let j=0;j<n;j++)seen.add(c6BossCel(stage,form,phase,(j+.5)/n,i).frame);
  assert.equal(seen.size,140);
 }
});
test('C6 large-area ink rectangles stay inside real danger geometry and follow heading',()=>{
 for(const pattern of Object.values(C6_PATTERNS).flat())for(const angle of [-2.1,0,Math.PI/2,2.7])for(const z of [
 {x:480,y:320,radius:1200,shape:'strip',halfWidth:180,angle},
 {x:480,y:320,radius:510,shape:'sector',halfAngle:.7,angle},
 {x:480,y:320,radius:250,inner:90},
 {x:480,y:320,radius:200}
 ])for(const a of c6ImpactInk({...z,pattern,active:true},.45)){
  if(a.elevated){assert.equal(pattern,'雷霆落海');assert(attackContains({x:a.groundX,y:a.groundY},z));assert(a.w<z.radius*2);continue;}
  if(a.disk){assert.equal(pattern,'終末沉潮');assert(!z.shape&&!z.inner);assert(a.w===a.h&&a.w<=z.radius*2);assert(attackContains(a,z));continue;}
  for(const [dx,dy] of [[-.499,-.499],[.499,-.499],[.499,.499],[-.499,.499]]){
   const x=a.x+dx*a.w*Math.cos(a.angle)-dy*a.h*Math.sin(a.angle),y=a.y+dx*a.w*Math.sin(a.angle)+dy*a.h*Math.cos(a.angle);
   assert(attackContains({x,y},z),pattern+' '+JSON.stringify(z));
  }
  if(z.shape==='strip')assert(['深淵祭儀','海域裁決','海嘯','終末沉潮'].includes(pattern)?Math.abs(Math.sin(a.angle-angle))<1e-8:Math.abs(a.angle-angle)<1e-8,pattern);
 }
 const z={x:10,y:15,radius:800,shape:'strip',halfWidth:75,angle:0,visualDirection:-1,pattern:'潮流逆轉',active:true};assert(c6ImpactInk(z,.5).every(a=>a.angle===Math.PI));
});
test('expanded legacy animation loads one chosen stage atlas, not the entire set',async()=>{
 const {deferredBossMotionAsset,bossMotionAssetWanted}=await import('./src/trial-asset-plan.mjs');
 for(const stage of ['forest','marsh','ruins','temple','shrine','volcano','castle','moonprison','frost','astral','bloom','toxin','pollen','roots','rose']){
  const keys=[...new Set(Object.values(BOSS_SMOOTH_ASSETS).map(x=>x.key))];assert.equal(keys.filter(k=>bossMotionAssetWanted(k,stage)).length,1);assert(keys.every(deferredBossMotionAsset));
 }
 assert(!deferredBossMotionAsset('chapter6-boss-30b'));assert(!bossMotionAssetWanted('boss-smooth-a0','seathrone'));
});
