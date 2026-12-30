import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {rangedHeroPose,RANGED_WALK_CYCLE,RANGED_HERO_CELL} from './src/ranged-smooth-motion.mjs';
import {HERO_SMOOTH_ART,rangedFxKey,rangedFxLoop,OTHER_SMOOTH_VFX_CELL} from './src/ranged-smooth-vfx.mjs';
import {worldActorArt} from './src/world-ink.mjs';
import {effectPose,fxFrame,projectilePose,sustainPose} from './src/vfx.mjs';
import {ActorMotionTracker,visualMotionScope} from './src/actor-motion.mjs';
import {skillPreviewArena,tickSkillPreview} from './src/skill-guide.mjs';
import {createGame,addPlayer,step,setInput,freshProfile} from './src/engine.mjs';
import {catSlashVisual,catSlashSmoothArt} from './src/cat-slash-visual.mjs';
import {summonVisual} from './src/summoner-visual.mjs';
const jobs=['fox','cat','flower','summoner'],track=(distance=0,moving=false,flip=false)=>({distance,moving,flip});
test('four additional heroes use eight gait cels on original 84 unit cycle, four dodge cels, same 192px atlas baseline and reduced motion fallback',()=>{
 for(const job of jobs){
  const hero={job,hp:100,facing:0};const seen=new Set();
  for(let i=0;i<8;i++){const a=rangedHeroPose(hero,track(RANGED_WALK_CYCLE*(i+.1)/8,true,!!(i%2)));seen.add(a.frame);assert.equal(a.flip,!!(i%2));}
  assert.equal(seen.size,8);assert.equal(rangedHeroPose(hero,track(84.1,true)).frame,0);
  assert.equal(worldActorArt(hero,'forest',track(0,true),true).key,'world-hero-'+job);
  assert.equal(worldActorArt(hero,'forest',track()).key,'world-hero-'+job);
  const d={...hero,dodge:{dx:-1,dy:0,elapsed:0,duration:.32}};
  assert.deepEqual(Array.from({length:4},(_,i)=>{d.dodge.elapsed=(i+.1)*.08;const a=rangedHeroPose(d,track());assert(a.flip);return a.frame;}),[12,13,14,15]);
  const buf=readFileSync(new URL('./public/art/battle/'+job+'-smooth-motion.webp',import.meta.url));
  assert.equal(buf.toString('ascii',8,12),'WEBP');assert.equal(buf.readUIntLE(24,3)+1,RANGED_HERO_CELL*8);assert.equal(buf.readUIntLE(27,3)+1,RANGED_HERO_CELL*4);assert(buf.length<650000);
 }
});
test('all 32 actual active skill previews advance through multiple painted actor frames without mutating combat',()=>{
 for(const job of jobs)for(let i=0;i<8;i++){
  const d=skillPreviewArena(job,i),seen=new Set();const t=new ActorMotionTracker();
  for(let k=0;k<150;k++){
   tickSkillPreview(d,1/60);t.begin(job,k*1000/60);const before=JSON.stringify(d.g),a=worldActorArt(d.p,'forest',t.observe(d.p));
   if(a.key===job+'-smooth-motion'&&a.kind!=='walk')seen.add(a.frame);
   assert.equal(JSON.stringify(d.g),before);
  }
  assert(seen.size>=3,job+' '+i+' '+[...seen]);
 }
});
test('all four actual hero speeds stay identical, with eight movement frames and no gameplay mutation',()=>{
 for(const [job,speed] of [['fox',220],['cat',246],['flower',215],['summoner',214]]){
  const g=createGame('forest',false,true,()=>.15,{advanced:true,difficulty:'normal'}),p=addPlayer(g,'solo',job,freshProfile());step(g,.05);Object.assign(p,{x:250,y:500,inv:100});g.enemies.forEach(e=>e.cd=999);
  const t=new ActorMotionTracker(),seen=new Set();
  for(let i=0;i<60;i++){setInput(g,'solo',{dx:1,dy:0});step(g,1/60);t.begin(visualMotionScope(g),i*1000/60);const before=JSON.stringify(g),a=worldActorArt(p,'forest',t.observe(p));if(a.kind==='walk')seen.add(a.frame);assert.equal(JSON.stringify(g),before);}
  assert.equal(seen.size,8);assert(Math.abs(p.x-250-speed)<1e-6,job+' '+p.x);
 }
});
test('hold and release remain separate; actual fox clone strikes animate and cat dash follows real elapsed distance',()=>{
 for(const job of jobs){
  const hero={job,hp:100,facing:0},hold=new Set();
  for(const elapsed of [.1,.5,1.1,2]){const a=rangedHeroPose({...hero,basicCharge:{elapsed}},track());assert.equal(a.kind,'charge-hold');hold.add(a.frame);}
  assert(hold.size>=2);
  const k=job==='cat'?'slash':'cast';const release={...hero,pose:{kind:k,duration:.30,left:.30,windup:0}};
  assert.equal(rangedHeroPose(release,track()).kind,'release-'+k);
 }
 const clone={job:'fox',shadowDouble:true,hp:20,pose:{kind:'foxDoubleStrike',duration:.38,left:.38,windup:0,facing:0}};
 assert.equal(rangedHeroPose(clone,track()).kind,'release-foxDoubleStrike');
 const cat={job:'cat',hp:50,chargeMotion:{kind:'moonStep',elapsed:.15,duration:.3,dx:1,dy:0}};
 assert.equal(rangedHeroPose(cat,track()).kind,'moon-step');
});
test('all extra eight-frame VFX sequences are valid and static idle traps and original reduced-motion assets are preserved',()=>{
 for(let j=0;j<jobs.length;j++){
  const job=jobs[j],arts=HERO_SMOOTH_ART[job],atlas=42+j;
  for(const art of arts){
   const ks=Array.from({length:8},(_,i)=>rangedFxKey(job,art,(i+.1)/8));
   assert.equal(new Set(ks).size,8);assert(ks.every(k=>fxFrame(k)?.atlas===atlas));assert.equal(rangedFxKey(job,art,.5,true),null);
   assert.equal(rangedFxLoop(job,art,0),rangedFxLoop(job,art,560));
  }
  const b=readFileSync(new URL('./public/art/battle/vfx-'+atlas+'.webp',import.meta.url));assert(b.length<1_100_000);assert.equal(b.readUIntLE(24,3)+1,8*OTHER_SMOOTH_VFX_CELL);assert.equal(b.readUIntLE(27,3)+1,arts.length*OTHER_SMOOTH_VFX_CELL);
 }
 const twin={kind:'moonTwin',x:400,y:300,radius:110,halfWidth:60,facing:0,visualDuration:.64,moonContacts:[]};
 const before=catSlashVisual(twin,'cat',.17)[0],after=catSlashVisual(twin,'cat',.19)[0];
 assert.equal(fxFrame(catSlashSmoothArt(before,twin,.17)).atlas,43);
 assert.equal(fxFrame(catSlashSmoothArt(before,twin,.17)).frame%8,1);assert.equal(fxFrame(catSlashSmoothArt(after,twin,.19)).frame%8,2);
 assert.equal(sustainPose('foxCloneBurstA',600,3,false,true).key,'foxCloneBurstA');
 const bat=summonVisual({kind:'batChargeBeam',x:0,y:0,length:240,facing:0})[0];assert.equal(bat.width,240);assert.equal(fxFrame(rangedFxKey('summoner',bat.smoothArt,.4)).atlas,45);
 assert.equal(projectilePose('dreamSpiritShotA',120,false,'summoner').frame.atlas,45);assert.equal(effectPose('enemyWing',.4).frame.atlas,3);
});
