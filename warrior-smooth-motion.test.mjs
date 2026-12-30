import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createGame,addPlayer,step,setInput,freshProfile} from './src/engine.mjs';
import {ActorMotionTracker,visualMotionScope} from './src/actor-motion.mjs';
import {PLAYER_GAIT_STEP,forestHeroFrame,FOREST_HERO_SIZE} from './src/forest-showcase.mjs';
import {worldActorArt} from './src/world-ink.mjs';
import {warriorSmoothPose,WARRIOR_WALK_CYCLE,WARRIOR_WALK_FRAMES,WARRIOR_STRIKE_FRAMES,WARRIOR_DODGE_FRAMES,WARRIOR_SMOOTH_KEY,WARRIOR_SMOOTH_CELL} from './src/warrior-smooth-motion.mjs';
const hero={job:'warrior',hp:200,facing:0};
const track=(distance=0,moving=true,flip=false)=>({distance,moving,flip});
test('eight distinct painted running poses preserve original three-frame gait cycle distance',()=>{
 assert.equal(WARRIOR_WALK_CYCLE,PLAYER_GAIT_STEP*3);
 const frames=Array.from({length:8},(_,i)=>warriorSmoothPose(hero,track(i*WARRIOR_WALK_CYCLE/8+.001)).frame);
 assert.deepEqual(frames,[0,1,2,3,4,5,6,7]);
 assert.equal(warriorSmoothPose(hero,track(WARRIOR_WALK_CYCLE)).frame,0);
 assert.equal(warriorSmoothPose(hero,track(999,false)),null);
 assert.equal(warriorSmoothPose(hero,track(10),true),null);
 assert.equal(warriorSmoothPose({...hero,job:'mage'},track(10)),null);
});
test('instant contact shows strike first without artificial windup; six frames and correct facing',()=>{
 const q={...hero,pose:{kind:'slash',left:.24,duration:.24,windup:0,facing:Math.PI}};
 for(let i=0;i<WARRIOR_STRIKE_FRAMES;i++){q.pose.left=.24-(i+.01)*.24/6;const a=warriorSmoothPose(q,track(0,false));assert.equal(a.frame,8+i);assert(a.flip);}
 q.pose.left=.13;assert.equal(warriorSmoothPose(q,track(10,true,false)).flip,true);
 q.pose.left=.02;assert.equal(warriorSmoothPose(q,track(20,true)).kind,'walk');
 const delayed={...hero,pose:{kind:'slash',left:.25,duration:.30,windup:.09},cast:{type:'melee',remaining:.04}};
 assert.equal(warriorSmoothPose(delayed,track(0,false)),null);
 for(const kind of ['spin','break','warriorRend','warriorRiposte'])assert.equal(warriorSmoothPose({...hero,pose:{kind,left:.32,duration:.32,windup:.05,facing:0}},track(0,false)).frame,8);
 assert.equal(warriorSmoothPose({...hero,pose:{kind:'guard',left:.42,duration:.42}},track(0,false)),null);
});
test('six dodge poses preserve exact dodge time and keep charge thrust separate',()=>{
 const p={...hero,dodge:{elapsed:0,duration:.32,dx:-1,dy:0}};
 for(let i=0;i<WARRIOR_DODGE_FRAMES;i++){p.dodge.elapsed=(i+.01)*.32/6;const a=warriorSmoothPose(p,track(10,true,false));assert.equal(a.frame,14+i);assert(a.flip);}
 assert.equal(warriorSmoothPose({...hero,chargeMotion:{elapsed:.1,duration:.2}},track(10,true)),null);
});
test('actual warrior moves at unchanged speed, paints eight frames, and render model does not mutate combat state',()=>{
 const g=createGame('forest',false,true,()=>.15,{advanced:true,difficulty:'normal'}),p=addPlayer(g,'solo','warrior',freshProfile());step(g,.05);
 Object.assign(p,{x:250,y:500,inv:100});g.enemies.forEach(e=>{e.cd=999;});
 const t=new ActorMotionTracker(),frames=new Set();
 for(let i=0;i<60;i++){
  setInput(g,'solo',{dx:1,dy:0});step(g,1/60);t.begin(visualMotionScope(g),i*1000/60);
  const state=JSON.stringify(g),art=worldActorArt(p,'forest',t.observe(p));
  if(art.key===WARRIOR_SMOOTH_KEY)frames.add(art.frame);
  assert.equal(art.size,FOREST_HERO_SIZE*.5);assert.equal(JSON.stringify(g),state);
 }
 assert.equal(frames.size,8);assert(Math.abs(p.x-450)<1e-6);
});
test('actual immediate basic attack hits on command and can still walk and dodge during the body animation',()=>{
 const g=createGame('forest',false,true,()=>.15,{advanced:true,difficulty:'normal'}),p=addPlayer(g,'solo','warrior',freshProfile());step(g,.05);
 const e=g.enemies[0];Object.assign(p,{x:480,y:400,inv:100,facing:0});Object.assign(e,{x:550,y:400,hp:1e5,maxHp:1e5,cd:999});g.enemies=[e];
 const hp=e.hp;setInput(g,'solo',{action:'attack',aimX:e.x,aimY:e.y});step(g,1/60);assert(e.hp<hp);
 assert.equal(p.cast,null);assert.equal(p.pose.windup,0);assert.equal(warriorSmoothPose(p,track(0,false)).frame,8);
 const x=p.x;setInput(g,'solo',{dx:1,dy:0});step(g,1/60);assert(p.x>x);
 setInput(g,'solo',{dx:-1,dy:0,action:'dash'});step(g,1/60);assert(p.dodge);assert.equal(warriorSmoothPose(p,track(0,true)).kind,'dodge');
});
test('the compact 20-cell WebP is a true atlas and fallback for reduced motion and idle is unchanged',()=>{
 const b=readFileSync(new URL('./public/art/battle/warrior-smooth-motion.webp',import.meta.url));assert.equal(b.subarray(0,4).toString(),'RIFF');assert.equal(b.subarray(8,12).toString(),'WEBP');assert(b.length<300000);
 assert.equal(b.subarray(12,16).toString(),'VP8X');
 assert.equal(b.readUIntLE(24,3)+1,5*WARRIOR_SMOOTH_CELL);assert.equal(b.readUIntLE(27,3)+1,4*WARRIOR_SMOOTH_CELL);
 assert.equal(worldActorArt(hero,'forest',track(0,false)).key,'forest-showcase-hero');
 assert.equal(worldActorArt(hero,'forest',track(0,true),true).key,'forest-showcase-hero');
 assert.equal(worldActorArt({...hero,job:'mage'},'forest',track(0,true)).key,'mage-smooth-motion');
 assert.equal(worldActorArt({...hero,job:'mage'},'forest',track(0,true),true).key,'world-hero-mage');
});
