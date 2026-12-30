import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {rangedHeroPose,RANGED_WALK_CYCLE,RANGED_HERO_CELL} from './src/ranged-smooth-motion.mjs';
import {RANGED_MAGE_ART,RANGED_ARCHER_ART,rangedFxKey,rangedFxLoop} from './src/ranged-smooth-vfx.mjs';
import {worldActorArt} from './src/world-ink.mjs';
import {effectPose,fxFrame,archerFlashPose,rainPose,sustainPose,projectilePose} from './src/vfx.mjs';
import {ActorMotionTracker,visualMotionScope} from './src/actor-motion.mjs';
import {skillPreviewArena,tickSkillPreview} from './src/skill-guide.mjs';
import {createGame,addPlayer,step,setInput,freshProfile,skillCatalog} from './src/engine.mjs';
const jobs=['mage','archer'],track=(distance=0,moving=false,flip=false)=>({distance,moving,flip});
test('both ranged heroes walk through eight new cels on the identical 84-world-unit cadence and reduced motion keeps original atlas',()=>{
 for(const job of jobs){
  const hero={job,hp:100,facing:0};const seen=new Set();
  for(let i=0;i<8;i++){const a=rangedHeroPose(hero,track(RANGED_WALK_CYCLE*(i+.1)/8,true,i%2===0));seen.add(a.frame);assert.equal(a.flip,i%2===0);}
  assert.equal(seen.size,8);assert.equal(rangedHeroPose(hero,track(84.1,true)).frame,0);
  assert.equal(worldActorArt(hero,'forest',track(0,true),true).key,'world-hero-'+job);
  assert.equal(worldActorArt(hero,'forest',track(0,false)).key,'world-hero-'+job);
  const buf=readFileSync(new URL('./public/art/battle/'+job+'-smooth-motion.webp',import.meta.url));
  assert.equal(buf.toString('ascii',8,12),'WEBP');assert.equal(buf.readUIntLE(24,3)+1,RANGED_HERO_CELL*8);assert.equal(buf.readUIntLE(27,3)+1,RANGED_HERO_CELL*4);assert(buf.length<650000);
 }
});
test('all 16 actual skill previews select multiple painted actor frames without mutating the battle model',()=>{
 for(const job of jobs)for(let i=0;i<8;i++){
  const d=skillPreviewArena(job,i),seen=new Set();const t=new ActorMotionTracker();
  for(let k=0;k<100;k++){
   tickSkillPreview(d,1/60);t.begin(job,k*1000/60);const before=JSON.stringify(d.g),a=worldActorArt(d.p,'forest',t.observe(d.p));
   if(a.key===job+'-smooth-motion'&&a.kind!=='walk')seen.add(a.frame);
   assert.equal(JSON.stringify(d.g),before);
  }
  assert(seen.size>=3,job+' '+i+' '+[...seen]);
 }
});
test('actual movement preserves original mage and archer speeds, eight frames and no render-only mutation',()=>{
 for(const [job,speed] of [['mage',200],['archer',230]]){
  const g=createGame('forest',false,true,()=>.15,{advanced:true,difficulty:'normal'}),p=addPlayer(g,'solo',job,freshProfile());step(g,.05);Object.assign(p,{x:250,y:500,inv:100});g.enemies.forEach(e=>e.cd=999);
  const t=new ActorMotionTracker(),seen=new Set();
  for(let i=0;i<60;i++){setInput(g,'solo',{dx:1,dy:0});step(g,1/60);t.begin(visualMotionScope(g),i*1000/60);const before=JSON.stringify(g),a=worldActorArt(p,'forest',t.observe(p));if(a.kind==='walk')seen.add(a.frame);assert.equal(JSON.stringify(g),before);}
  assert.equal(seen.size,8);assert(Math.abs(p.x-250-speed)<1e-6,job+' '+p.x);
 }
});
test('charged pose never releases before actual engine input; four dodge cels use real elapsed time and facing',()=>{
 for(const job of jobs){
  const hero={job,hp:100,facing:0},hold=new Set();
  for(const elapsed of [.1,.5,1.1,2]){const a=rangedHeroPose({...hero,basicCharge:{elapsed}},track());assert.equal(a.kind,'charge-hold');hold.add(a.frame);}
  assert(hold.size>=2);
  const p={...hero,dodge:{dx:-1,dy:0,elapsed:0,duration:.32}};
  assert.deepEqual(Array.from({length:4},(_,i)=>{p.dodge.elapsed=(i+.01)*.08;const a=rangedHeroPose(p,track());assert(a.flip);return a.frame;}),[12,13,14,15]);
 }
});
test('all thirty-five eight-cel sequences are addressable as fixed atlas frames; reduced motion and other jobs unchanged',()=>{
 for(const [job,arts,atlas] of [['mage',RANGED_MAGE_ART,40],['archer',RANGED_ARCHER_ART,41]]){
  for(const art of arts){
   const keys=Array.from({length:8},(_,i)=>rangedFxKey(job,art,(i+.1)/8));
   assert.equal(new Set(keys).size,8);assert(keys.every(k=>fxFrame(k)?.atlas===atlas));assert.equal(rangedFxKey(job,art,.5,true),null);
   assert.equal(rangedFxLoop(job,art,0),rangedFxLoop(job,art,560));
  }
  const b=readFileSync(new URL('./public/art/battle/vfx-'+atlas+'.webp',import.meta.url));assert(b.length<1_100_000);assert.equal(b.readUIntLE(24,3)+1,896);assert.equal(b.readUIntLE(27,3)+1,arts.length*112);
 }
 assert.equal(effectPose('ice',.4).frame.atlas,6);assert.equal(effectPose('ice',.4,false,'mage').frame.atlas,40);
 assert.equal(effectPose('ice',.4,true,'mage').frame.atlas,6);assert.equal(projectilePose('arrow',100,false,'archer').frame.atlas,41);
 assert.equal(archerFlashPose({kind:'trap',impact:false,ttl:.2},'archerTrapA').key,'archerTrapA');
 assert.equal(sustainPose('archerTrapA',100,4,false,true).key,'archerTrapA');
 assert.equal(rainPose({left:.28}).frame.atlas,41);assert.equal(rainPose({left:.01}).frame.atlas,41);
});
