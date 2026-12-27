import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame,addPlayer,step,setInput,stages} from './src/engine.mjs';
import {STAR_PATTERNS,STAR_OPENING,starRays,starSatellites,starLinks,starTelegraph,isStarCrown,starHazard} from './src/star-crown.mjs';
import {attackZones,attackContains} from './src/attack-geometry.mjs';
import {openingMultiplier} from './src/combat-depth.mjs';
const tick=(g,n=1)=>{for(let i=0;i<n;i++)step(g,.05)};
function setup(n){const g=createGame('astral',false,true,()=>.2,{advanced:true,difficulty:'normal'});g.totalWaves=1;
 const p=addPlayer(g,'solo','warrior',{level:40,clears:Object.fromEntries(stages.map(s=>[s.id,1]))});tick(g);
 const b=g.enemies.find(e=>e.kind==='boss');assert(b);g.enemies=[b];g.walls=[];g.terrain=null;
 Object.assign(b,{x:480,y:240,pattern:n-1,cd:.01,recovery:0,phase2:false,hp:b.maxHp});delete b.telegraph;
 Object.assign(p,{x:480,y:390,hp:p.maxHp,inv:0});setInput(g,p.id,{});tick(g);return {g,p,b};}
test('four independent ray lanes rotate clockwise, use actual strip hits and leave safe quadrants',()=>{
 const {g,p,b}=setup(1),q=b.telegraph,z=attackZones(q);assert.equal(q.pattern,STAR_PATTERNS[0]);assert.equal(z.length,4);
 const v={x:b.x+Math.cos(q.baseAngle+Math.PI/4)*130,y:b.y+Math.sin(q.baseAngle+Math.PI/4)*130};assert(!z.some(a=>attackContains(v,a)));
 Object.assign(p,{x:b.x+Math.cos(q.baseAngle)*100,y:b.y+Math.sin(q.baseAngle)*100,inv:0});const hp=p.hp;tick(g,25);
 const h=g.hazards.find(h=>h.kind==='starRay');assert(h);assert(p.hp<hp);assert(starRays(h,1)[0].angle>starRays(h,0)[0].angle);
 const before=p.hp;tick(g,3);assert.equal(p.hp,before);
});
test('gravity pulls and slows, satellites actually register hits, dash can escape',()=>{
 const {g,p,b}=setup(2);assert.equal(b.telegraph.pattern,STAR_PATTERNS[1]);const before=Math.hypot(p.x-b.x,p.y-b.y);tick(g,28);
 const h=g.hazards.find(h=>h.kind==='starGravity');assert(h);assert(Math.hypot(p.x-b.x,p.y-b.y)<before);assert(p.terrainSlow>0);
 assert.notDeepEqual(starSatellites(h,0),starSatellites(h,1));const z=starSatellites(h)[0];Object.assign(p,{x:z.x,y:z.y,inv:0});h.hitIds=[];const hp=p.hp;tick(g,1);assert(p.hp<hp);
});
test('two killable stars are summoned if cleared, real links break immediately when stars die',()=>{
 const {g,b}=setup(3);assert.equal(b.telegraph.pattern,STAR_PATTERNS[2]);const stars=g.enemies.filter(e=>e.kind==='astrolabe');assert.equal(stars.length,2);assert(stars.every(s=>s.hp>0&&s.summoned));
 tick(g,24);const h=g.hazards.find(h=>h.kind==='starLinks');assert(h);const x=stars[0].x;tick(g,6);assert.notEqual(stars[0].x,x);assert.equal(starLinks(b,stars).length,3);
 stars[0].hp=0;tick(g);assert.equal(starLinks(b,g.enemies.filter(s=>s.kind==='astrolabe'&&s.hp>0)).length,1);stars[1].hp=0;tick(g);assert(!g.hazards.some(h=>h.kind==='starLinks'));
});
test('meteor rain then real large central strike and two second vulnerability, dodge remains possible',()=>{
 const {g,p,b}=setup(4);assert.equal(b.telegraph.stage,'rain');assert.equal(b.telegraph.spots.length,8);tick(g,23);assert.equal(b.telegraph.stage,'final');assert.equal(b.telegraph.radius,248);assert(g.hazards.some(h=>h.kind==='starMeteor'));
 Object.assign(p,{x:910,y:595,inv:0});const hp=p.hp;tick(g,48);assert(b.starOpening);assert.equal(p.hp,hp);assert(b.recovery>1.8&&b.recovery<=STAR_OPENING);assert.equal(openingMultiplier(b),1.15);assert(!g.hazards.some(starHazard));
 const a=setup(4);tick(a.g,23);Object.assign(a.p,{x:a.b.telegraph.x,y:a.b.telegraph.y,inv:0});const hp2=a.p.hp;tick(a.g,49);assert(a.p.hp<hp2);
});
test('boss death clears owned star hazards and summoned actors, guardian excluded',()=>{
 const {g,b}=setup(3);tick(g,25);b.hp=0;tick(g);assert(!g.enemies.some(e=>e.starOwner===b.id));assert(!g.hazards.some(starHazard));assert(!isStarCrown('astral',{kind:'boss',secretGuardian:true}));
});
test('Ten Kings round ten and Abyss floor thirty use the current boss and retain HP budget',()=>{
 for(const [mode,wave] of [['rush',10],['abyss',30]]){
  const g=createGame('forest',false,true,()=>.15,{advanced:true,mode}),p=addPlayer(g,'solo','warrior',{level:60,clears:Object.fromEntries(stages.map(s=>[s.id,1]))});tick(g);
  for(let i=1;i<wave;i++){for(const e of g.enemies)e.hp=0;tick(g);if(g.enemies.some(e=>e.mushroomChild)){for(const e of g.enemies)e.hp=0;tick(g);}assert.equal(g.phase,'passage');Object.assign(p,{x:g.portal.x,y:g.portal.y});setInput(g,p.id,{});tick(g);}
  assert.equal(g.stage,'astral');const b=g.enemies.find(e=>e.kind==='boss');g.enemies=[b];g.walls=[];g.terrain=null;const hp=b.maxHp;
  Object.assign(b,{x:480,y:240,pattern:3,cd:.01,recovery:0,stagger:0,frozen:0});Object.assign(p,{x:480,y:390,inv:99});tick(g);assert.equal(b.telegraph.pattern,STAR_PATTERNS[3]);tick(g,72);assert(b.starOpening);assert.equal(b.maxHp,hp);
 }
});
