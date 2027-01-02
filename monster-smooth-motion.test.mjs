import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {WORLD_STAGES,WORLD_MOBS,worldActorArt} from './src/world-ink.mjs';
import {observeActorMotion} from './src/actor-motion.mjs';
import {MOB_SMOOTH_ASSETS,MOB_SMOOTH_SHEETS,BOSS_SMOOTH_ASSETS,BOSS_SMOOTH_SHEETS,monsterSmoothCell,mobSmoothPose,BossSmoothTracker,bossIntermediate} from './src/monster-smooth-motion.mjs';
import {FENRIR_HUMAN,fenrirHumanPose} from './src/fenrir-boss.mjs';
import {fenrirHumanSmoothPose} from './src/fenrir-human-smooth.mjs';
import {FENRIR_HUMAN_SMOOTH_PAIRS} from './src/fenrir-human-smooth-assets.mjs';
function webpDims(path){const b=readFileSync(path);assert.equal(b.toString('ascii',12,16),'VP8X');return [1+b.readUIntLE(24,3),1+b.readUIntLE(27,3)];}
test('30 small mob and summon kinds have 16 cells; all 19 boss source groups have 24 intermediates',()=>{
 assert.equal(Object.keys(MOB_SMOOTH_ASSETS).length,30);assert.equal(Object.keys(BOSS_SMOOTH_ASSETS).length,19);
 for(const kind of [...WORLD_MOBS,'slime','wolf','treantFlower'])assert(MOB_SMOOTH_ASSETS[kind],kind);
 for(const stage of WORLD_STAGES.filter(k=>!['training','frostwood','glacier','blizzard','permafrost','redsand','quicksand','suntemple','goldentomb','suncrown','tidecoast','shipgrave','thundertrench','abysscity','seathrone','cloudroad','mirrorhall','clocktower','skytemple','skythrone','lavavein','magnetcave','deepchasm','silknest'].includes(k)))assert(BOSS_SMOOTH_ASSETS[stage==='forest'?'forest-showcase-boss':'world-boss-'+stage],stage);
 for(const [groups,sheets,n,cols,count] of [[MOB_SMOOTH_ASSETS,MOB_SMOOTH_SHEETS,96,8,16],[BOSS_SMOOTH_ASSETS,BOSS_SMOOTH_SHEETS,192,6,24]]){
  for(const key of sheets){const [w,h]=webpDims('public/art/battle/'+key+'.webp');assert.equal(monsterSmoothCell(key),n);assert.equal(w,n*cols);assert.equal(h%n,0);for(const a of Object.values(groups).filter(a=>a.key===key))assert(a.offset+count<=w/n*h/n);}
 }
});
test('every ordinary mob uses eight distance-based gait cels without changing size or world state',()=>{
 for(const kind of [...WORLD_MOBS,'slime','wolf']){
  const o={id:kind,kind,hp:100,x:400,y:200,walk:1};const before=JSON.stringify(o),size=worldActorArt(o,'forest',null).size,frames=new Set(),stride=['slime','wolf'].includes(kind)?24:34;
  for(let i=0;i<8;i++){const a=worldActorArt(o,'forest',{moving:true,distance:stride*(i+.1)/8});assert.equal(a.size,size);assert.equal(a.key,MOB_SMOOTH_ASSETS[kind].key);frames.add(a.frame);}
  assert.equal(frames.size,8,kind);assert.equal(JSON.stringify(o),before);assert.equal(mobSmoothPose(o,{moving:false}),null);assert.equal(mobSmoothPose(o,{moving:true},true),null);
 }
});
test('mob telegraph and recovery have four cels each; contact is exact and leap, freeze and hit art are preserved',()=>{
 const o={id:'e',kind:'wolf',hp:100,x:0,y:0};
 const a=MOB_SMOOTH_ASSETS.wolf;
 for(let i=0;i<4;i++){o.telegraph={total:1,remaining:1-(i+.1)/4};assert.equal(mobSmoothPose(o,{}).frame,a.offset+8+i);}
 delete o.telegraph;o.attackPose=.4;let t=observeActorMotion(null,o);assert.equal(mobSmoothPose(o,t).frame,a.offset+12);
 for(let i=1;i<4;i++){o.attackPose=.4*(1-(i+.1)/4);t=observeActorMotion(t,o);assert.equal(mobSmoothPose(o,t).frame,a.offset+12+i);}
 o.leap={};assert.equal(mobSmoothPose(o,t),null);delete o.leap;o.frozen=1;assert.equal(mobSmoothPose(o,t),null);
 assert.equal(mobSmoothPose({kind:'treantFlower',hp:10,hit:.2,attackPose:.2},t),null);
 assert.equal(mobSmoothPose({chargeBatVisual:true,hp:1,age:.23},t).key,MOB_SMOOTH_ASSETS.shadowbat.key);
});
test('boss transitions are short, reversible, scoped, and never insert a cel on actual contact',()=>{
 for(const key of Object.keys(BOSS_SMOOTH_ASSETS)){
  const tr=new BossSmoothTracker(),o={id:'boss',x:480,y:180,hp:100};tr.begin('a',0);assert.equal(tr.pose(o,key,0),null);
  o.telegraph={pattern:'skill',remaining:.5,total:.6};tr.begin('a',20);assert.deepEqual(tr.pose(o,key,1),bossIntermediate(key,0,1,0));
  tr.begin('a',80);assert.deepEqual(tr.pose(o,key,1),bossIntermediate(key,0,1,.6));
  tr.begin('a',125);assert.equal(tr.pose(o,key,1),null);delete o.telegraph;o.attackPose=.3;
  tr.begin('a',135);assert.equal(tr.pose(o,key,2),null);o.attackPose=0;o.recovery=.2;
  tr.begin('a',150);assert.deepEqual(tr.pose(o,key,3),bossIntermediate(key,2,3,0));tr.begin('a',260);assert.equal(tr.pose(o,key,3),null);
  tr.begin('b',270);assert.equal(tr.pose(o,key,0),null);assert.equal(tr.pose(o,key,1,{reduced:true}),null);
  assert.notEqual(bossIntermediate(key,0,1,.1).frame,bossIntermediate(key,1,0,.1).frame);
 }
});
test('Fenrir human warning and recovery get in-betweens; contacts and giant wolf remain authoritative',()=>{
 assert.equal(Object.keys(FENRIR_HUMAN_SMOOTH_PAIRS).length,31);
 const [w,h]=webpDims('public/art/fenrir-boss/human-smooth.webp');assert(w/192*h/192>=31);
 for(const pattern of FENRIR_HUMAN){let between=0;for(let k=0;k<100;k++){const e={telegraph:{pattern,total:1,remaining:1-k/100}},s=fenrirHumanSmoothPose(e);if(s.key.endsWith('-smooth'))between++;else assert.equal(s.frame,fenrirHumanPose(e));assert.equal(fenrirHumanSmoothPose(e,true).frame,fenrirHumanPose(e));}assert(between>0,pattern);const e={fenrirCast:{pattern,total:1,left:1}};assert.equal(fenrirHumanSmoothPose(e).frame,fenrirHumanPose(e));}
});
