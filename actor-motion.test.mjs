import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {stages,createGame,addPlayer,step,setInput,freshProfile} from './src/engine.mjs';
import {MOTION_SHEETS,motionCell,PLAYER_MOTION,NORMAL_MOTION,BOSS_MOTION,visualMotionScope,ActorMotionTracker,paintedActorMotion,observeActorMotion,nonBossFacingFlip} from './src/actor-motion.mjs';
import {MOTION_BOUNDS} from './src/motion-bounds.mjs';
const tracked=(o,dx)=>observeActorMotion({x:o.x-dx,y:o.y,distance:0,flip:false},o);
const jobs=['warrior','mage','archer','lancer','fox','cat','flower','summoner'];
test('all eight playable actors and all twenty-six ordinary enemy types have painted movement assets',()=>{
 assert.deepEqual(Object.keys(PLAYER_MOTION).sort(),jobs.slice().sort());
 const monsters=[...new Set(stages.slice(0,15).flatMap(s=>s.waves.flat()).filter(x=>x!=='boss'))];assert.equal(monsters.length,26);
 for(const kind of monsters){assert(NORMAL_MOTION[kind],kind);assert(paintedActorMotion({kind,hp:10,walk:1,x:200,y:200},'forest',{x:200,y:200,distance:10,moving:true,flip:false}),kind);}
 assert.equal(Object.keys(BOSS_MOTION).length,3);
});
test('distance-based movement animates four distinct frames and idle does not animate through collision or teleports',()=>{
 for(const job of jobs){
  const o={id:job,job,x:100,y:100,hp:1,walk:1,facing:0};let t=observeActorMotion(null,o),frames=new Set();
  for(let j=0;j<Math.ceil(PLAYER_MOTION[job].stride/2)+2;j++){o.x+=2;t=observeActorMotion(t,o);const p=paintedActorMotion(o,'forest',t);assert.equal(p.kind,'walk');assert.equal(p.bob,0);frames.add(p.frame);}
  assert.equal(frames.size,4);const still=observeActorMotion(t,o);assert.equal(still.distance,t.distance);assert(!still.moving);assert.equal(paintedActorMotion(o,'forest',still),null);
  o.x-=2;let back=observeActorMotion(still,o);assert(back.flip);assert(paintedActorMotion(o,'forest',back).flip);
  o.x+=400;const teleport=observeActorMotion(back,o);assert(!teleport.moving);assert.equal(teleport.distance,0);
 }
});
test('actual engine position advances animation; enabling rendering never changes combat state',()=>{
 const g=createGame('forest',false,true,()=>.1,{difficulty:'normal',graph:true}),p=addPlayer(g,'solo','warrior',freshProfile());step(g,.05);
 const t=new ActorMotionTracker(),frames=new Set();for(let j=0;j<30;j++){setInput(g,'solo',{dx:1,dy:0});step(g,1/60);const before=JSON.stringify(g);t.begin(visualMotionScope(g),j*16.7);const pose=paintedActorMotion(p,g.stage,t.observe(p));if(pose)frames.add(pose.frame);assert.equal(JSON.stringify(g),before);}
 assert(frames.size>=3);
});
test('player windup, strike, hurt and fallen use distinct actual frames; reduce-motion falls back',()=>{
 for(const job of jobs){const p={job,id:job,x:100,y:100,hp:10,walk:0,facing:0,cast:{kind:'attack'}},track=tracked(p,0);
  const wind=paintedActorMotion(p,'forest',track);assert.equal(wind.kind,'windup');p.cast=null;p.pose={kind:'slash',duration:.3,left:.24,windup:0,facing:0};
  const strike=paintedActorMotion(p,'forest',track);assert.equal(strike.kind,'strike');p.hurtTime=.12;const hurt=paintedActorMotion(p,'forest',track);assert.equal(hurt.kind,'hurt');p.hp=0;const fallen=paintedActorMotion(p,'forest',track);assert.equal(fallen.kind,'fallen');assert.equal(new Set([wind.frame,strike.frame,hurt.frame,fallen.frame]).size,4);assert.equal(paintedActorMotion(p,'forest',track,true),null);
 }
 const q={job:'lancer',hp:5,pose:{kind:'lanceSweep',left:.2,duration:.3,windup:0}};assert.equal(paintedActorMotion(q,'forest',{moving:false,flip:false}),null);
});
test('three iconic boss attack poses follow actual windup and impact states',()=>{
 for(const stage of ['forest','frost','rose']){const b={kind:'boss',hp:100,x:300,y:300,telegraph:{x:400,y:300,remaining:.5}},track=tracked(b,0);
 const w=paintedActorMotion(b,stage,track);assert.equal(w.kind,'windup');delete b.telegraph;b.attackPose=.2;const a=paintedActorMotion(b,stage,track);assert.equal(a.kind,'strike');b.attackPose=0;b.hit=.12;const h=paintedActorMotion(b,stage,track);assert.equal(h.kind,'hurt');assert.equal(new Set([w.frame,a.frame,h.frame]).size,3);}
});
test('grounded monsters do not bob; left-facing art flips correctly; wing/spirits still move naturally',()=>{
 for(const kind of ['wolf','spore','lava_lizard','frost_wolf','thornling','poisoncap','amber_beetle','root_wolf','rose_knight','sentry','star_knight']){const o={kind,hp:10,walk:1,x:50,y:50};let tr={moving:true,flip:false,distance:12};const a=paintedActorMotion(o,'forest',tr);assert.equal(a.bob,0);if(['wolf','amber_beetle','root_wolf','rose_knight'].includes(kind)){assert(a.flip);assert(nonBossFacingFlip(o,tr));}}
 const o={kind:'shadowbat',hp:10,walk:1};const a=paintedActorMotion(o,'forest',{moving:true,flip:false,distance:9});assert(a.bob!==0);
});
test('removed monsters fade only in their own room, not after switching, and no state is modified',()=>{
 const tracker=new ActorMotionTracker(),e={id:'wolf',kind:'wolf',hp:1,maxHp:10,x:10,y:20};tracker.begin('a',0);tracker.observe(e);assert.deepEqual(tracker.departures(),[]);
 tracker.begin('a',16);const d=tracker.departures();assert.equal(d.length,1);assert.equal(d[0].id,'wolf');assert.equal(e.hp,1);
 tracker.begin('a',400);assert.equal(tracker.departures().length,0);
 tracker.begin('a',401);tracker.observe(e);tracker.departures();tracker.begin('b',420);assert.equal(tracker.departures().length,0);
});
function dimensions(b){for(let i=12;i+8<=b.length;){const kind=b.subarray(i,i+4).toString(),n=b.readUInt32LE(i+4),off=i+8;if(kind==='VP8X')return [1+b.readUIntLE(off+4,3),1+b.readUIntLE(off+7,3)];i=off+n+(n%2);}throw Error('missing transparent WebP VP8X');}
test('all eight paint sheets contain 16 square transparent cells and valid common actor bounds',()=>{
 for(let i=0;i<MOTION_SHEETS.length;i++){const key='actor-motion-'+i,b=fs.readFileSync(new URL('./public/art/battle/'+key+'.webp',import.meta.url));assert.equal(b.subarray(8,12).toString(),'WEBP');assert.deepEqual(dimensions(b),[motionCell(i)*4,motionCell(i)*4]);assert(b.length<350000);assert.equal(MOTION_BOUNDS[key].length,16);for(const [w,h] of MOTION_BOUNDS[key])assert(w>.2&&w<=1&&h>.2&&h<=1);}
});
test('network snapshot gaps hold the gait without advancing it; stop and pause reset movement',()=>{
 const o={id:'x',job:'warrior',x:100,y:100,hp:10,walk:1},a=observeActorMotion(null,o,0);o.x+=3;
 const b=observeActorMotion(a,o,16),hold=observeActorMotion(b,o,33);assert(hold.moving);assert.equal(hold.distance,b.distance);
 const idle=observeActorMotion(hold,o,120);assert(!idle.moving);o.walk=0;assert(!observeActorMotion(b,o,34).moving);
});
