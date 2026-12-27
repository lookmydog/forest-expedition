import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame,addPlayer,step,setInput,stages} from './src/engine.mjs';
import {FOX_BOSS_PATTERNS,FOX_PILLAR,FOX_GHOST,FOX_RING_RADII,FOX_RING_TIMES,FOX_OPENING,foxShotPoint,foxShotPlans,steerFoxShot,isShrineFox} from './src/shrine-fox.mjs';
import {attackZones,attackContains} from './src/attack-geometry.mjs';
import {openingMultiplier} from './src/combat-depth.mjs';
const tick=(g,n=1)=>{for(let i=0;i<n;i++)step(g,.05)};
function setup(n){
 const g=createGame('shrine',false,true,()=>.2,{advanced:true,difficulty:'normal'});g.totalWaves=1;
 const p=addPlayer(g,'solo','warrior',{level:35,clears:Object.fromEntries(stages.map(s=>[s.id,1]))});tick(g);
 const b=g.enemies.find(e=>e.kind==='boss');assert(b);g.enemies=[b];g.walls=[];g.terrain=null;
 Object.assign(b,{x:480,y:240,pattern:n-1,cd:.01,recovery:0,phase2:false,hp:b.maxHp});delete b.telegraph;
 Object.assign(p,{x:480,y:390,hp:p.maxHp,inv:0});setInput(g,p.id,{});tick(g);return {g,p,b};
}
test('eight alternating spiral comets, ten while angry; genuinely curve, bounded tracking, ground fire and no duplicate bonus rewards',()=>{
 const {g,p,b}=setup(1);const q=b.telegraph;assert.equal(q.pattern,FOX_BOSS_PATTERNS[0]);assert.equal(q.shots.length,8);assert.deepEqual(q.shots.map(h=>h.color),[0,1,0,1,0,1,0,1]);
 assert.equal(foxShotPlans({...b,hp:1},p).length,10);
 const h=q.shots[0],a=foxShotPoint(h,0),z=foxShotPoint(h,h.life);assert(Math.hypot(z.x-b.x,z.y-b.y)>250);assert(Math.abs(z.x-a.x)>80);
 for(let i=0;i<80;i++)steerFoxShot(h,{x:899,y:241,hp:1},.05);assert(Math.abs(h.steer)<=.16);h.steer=0;
 tick(g,24);assert.equal(g.hazards.filter(h=>h.kind==='foxBossShot').length,8);
 const shot=g.hazards.find(h=>h.kind==='foxBossShot'&&h.color===0);
 Object.assign(p,foxShotPoint(shot,.5),{inv:0});const hp=p.hp;tick(g,10);assert(p.hp<hp);
 tick(g,30);assert(g.hazards.some(h=>h.kind==='foxBossFire'));assert.equal(g.enemies.filter(e=>e.kind==='boss').length,1);
});
test('two illusions swap and all three projected bodies fire three sequential homing ghost shots; no sector damage',()=>{
 const {g,p,b}=setup(2),q=b.telegraph;assert.equal(q.pattern,FOX_BOSS_PATTERNS[1]);assert.equal(q.points.length,3);assert.equal(q.orbs.length,9);assert(q.ghostVolley);assert(!q.extra);
 const origin={x:b.x,y:b.y};tick(g,10);assert(q.swapped);assert.notDeepEqual({x:b.x,y:b.y},origin);
 assert.equal(g.enemies.length,1);const hp=p.hp;tick(g,8);assert.equal(p.hp,hp);
 const volley=g.hazards.find(h=>h.kind==='foxGhostVolley');assert(volley);assert.equal(volley.orbs.filter(o=>o.fired).length,3);
 const shot=g.hazards.find(h=>h.kind==='foxGhostShot');assert(shot);const angle=shot.angle;
 Object.assign(p,{x:shot.x+150,y:shot.y+90,inv:0});tick(g,6);assert.equal(volley.orbs.filter(o=>o.fired).length,6);assert.notEqual(shot.angle,angle);
 tick(g,6);assert.equal(volley.orbs.filter(o=>o.fired).length,9);
 assert(g.enemies.every(e=>e.kind==='boss'));
});
test('three concentric bands burn from outside inward with exact geometry and 2s final opening',()=>{
 const {g,p,b}=setup(3),q=b.telegraph;assert.equal(q.pattern,FOX_BOSS_PATTERNS[2]);assert.equal(q.stage,'concentric');assert.deepEqual([q.x,q.y],[b.x,b.y]);assert.equal(q.radius,455);assert.equal(q.inner,300);
 // Stay in middle while outer burns, then move into already extinguished outer band.
 Object.assign(p,{x:b.x+220,y:b.y,inv:0});let hp=p.hp;tick(g,18);assert.equal(p.hp,hp);assert.equal(b.telegraph.ringIndex,1);assert.equal(b.telegraph.radius,300);assert.equal(b.telegraph.inner,145);
 Object.assign(p,{x:b.x+360,y:b.y,inv:0});tick(g,12);assert.equal(p.hp,hp);assert.equal(b.telegraph.ringIndex,2);assert.equal(b.telegraph.radius,145);assert.equal(b.telegraph.inner,0);
 tick(g,11);assert(b.foxBossOpening);assert(b.recovery>1.9&&b.recovery<=FOX_OPENING);assert.equal(openingMultiplier(b),1.15);assert.equal(p.hp,hp);
 for(let i=0;i<3;i++){const s=setup(3);for(let j=0;j<i;j++)tick(s.g,Math.ceil(FOX_RING_TIMES[j]/.05));const z=s.b.telegraph;Object.assign(s.p,{x:z.x+(z.radius+z.inner)/2,y:z.y,inv:0});const before=s.p.hp;tick(s.g,Math.ceil(z.remaining/.05));assert(s.p.hp<before);}
});
test('no hidden guardian or core shares shrine boss attacks; projectiles disappear when boss dies',()=>{
 const {g,b}=setup(1);assert(!isShrineFox('shrine',{kind:'boss',secretGuardian:true}));assert(!isShrineFox('shrine',{kind:'boss',ritualAnchor:true}));tick(g,24);b.hp=0;tick(g);assert(!g.hazards.some(h=>h.owner===b.id));
});
test('Ten Kings round five and Abyss floor fifteen use the same shrine boss',()=>{
 for(const [mode,wave] of [['rush',5],['abyss',15]]){
  const g=createGame('forest',false,true,()=>.15,{advanced:true,mode}),p=addPlayer(g,'solo','warrior',{level:60,clears:Object.fromEntries(stages.map(s=>[s.id,1]))});tick(g);
  for(let i=1;i<wave;i++){for(const e of g.enemies)e.hp=0;tick(g);if(g.enemies.some(e=>e.mushroomChild)){for(const e of g.enemies)e.hp=0;tick(g);}assert.equal(g.phase,'passage');Object.assign(p,{x:g.portal.x,y:g.portal.y});setInput(g,p.id,{});tick(g);}
  assert.equal(g.stage,'shrine');const b=g.enemies.find(e=>e.kind==='boss');g.enemies=[b];g.walls=[];g.terrain=null;Object.assign(b,{x:480,y:220,pattern:2,cd:.01,recovery:0,stagger:0,frozen:0});Object.assign(p,{x:480,y:390,inv:99});tick(g);assert.equal(b.telegraph.pattern,FOX_BOSS_PATTERNS[2]);tick(g,18);assert.equal(b.telegraph.ringIndex,1);tick(g,23);assert(b.foxBossOpening);
 }
});
