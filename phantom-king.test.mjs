import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame,addPlayer,step,setInput,stages} from './src/engine.mjs';
import {KING_PATTERNS,KING_CHARGE,KING_OPENING,kingTelegraph,kingCross,kingWaves,kingWaveZone,kingWavePosition,kingHidden,kingGhost} from './src/phantom-king.mjs';
import {attackZones,attackContains} from './src/attack-geometry.mjs';
import {openingMultiplier} from './src/combat-depth.mjs';
import {chooseCombatTarget} from './src/dungeon.mjs';
const tick=(g,n=1)=>{for(let i=0;i<n;i++)step(g,.05)};
function setup(n,adds=false){
 const g=createGame('castle',false,true,()=>.2,{advanced:true,difficulty:'normal'});g.totalWaves=1;
 const p=addPlayer(g,'solo','warrior',{level:35,clears:Object.fromEntries(stages.map(s=>[s.id,1]))});tick(g);
 const b=g.enemies.find(e=>e.kind==='boss');assert(b);g.enemies=adds?g.enemies:[b];g.walls=[];g.terrain=null;
 Object.assign(b,{x:480,y:240,pattern:n-1,cd:.01,recovery:0,phase2:false,hp:b.maxHp});delete b.telegraph;
 Object.assign(p,{x:480,y:390,hp:p.maxHp,inv:0});setInput(g,p.id,{});tick(g);return {g,p,b};
}
test('three actual wave trajectories match strip warnings, leave safe gaps and hit once with recoil',()=>{
 const {g,p,b}=setup(1);const q=b.telegraph,zones=attackZones(q);assert.equal(q.pattern,KING_PATTERNS[0]);assert.equal(zones.length,3);
 const gap={x:b.x+Math.cos(q.angle+.24)*300,y:b.y+Math.sin(q.angle+.24)*300};assert(!zones.some(z=>attackContains(gap,z)));
 const waves=kingWaves(b,zones);for(const [i,h] of waves.entries())for(let t=0;t<h.life;t+=.04){
  const z=kingWaveZone(h,t,Math.min(h.life,t+.04)),pos=kingWavePosition(h,t);assert(attackContains(pos,z,.01));assert(attackContains(pos,zones[i],.01));
 }
 const hp=p.hp,y=p.y;tick(g,26);assert(g.hazards.filter(h=>h.kind==='kingWave').length===3);tick(g,6);
 assert(p.hp<hp);assert(p.y>y);assert(p.terrainSlow>0);
 const hpAfter=p.hp;tick(g,10);assert.equal(p.hp,hpAfter);
});
test('command reuses live ghosts with synchronized locked charge lanes; no extra summons',()=>{
 const {g,p,b}=setup(2,true);assert.equal(b.telegraph.pattern,KING_PATTERNS[1]);const ghosts=g.enemies.filter(kingGhost);assert(ghosts.length>=1);assert(ghosts.every(e=>!e.summoned&&e.kingOrder&&e.telegraph.pattern===KING_CHARGE));
 const before=ghosts.map(e=>({x:e.x,y:e.y}));tick(g,26);assert(ghosts.some(e=>e.kingCharge));tick(g,12);assert(ghosts.some((e,i)=>Math.hypot(e.x-before[i].x,e.y-before[i].y)>35));assert(g.hazards.some(h=>h.kind==='kingFog'));
});
test('if cleared, exactly two killable temporary ghosts are summoned; death cancels charges and removes both without unlock or loot',()=>{
 const {g,p,b}=setup(2);const ghosts=g.enemies.filter(e=>e.kingOwner===b.id);assert.equal(ghosts.length,2);assert(ghosts.every(e=>e.summoned&&e.hp>0&&e.telegraph?.pattern===KING_CHARGE));
 ghosts[0].hp=0;tick(g);assert.equal(g.enemies.filter(e=>e.kingOwner===b.id).length,1);
 b.hp=0;tick(g);assert(!g.enemies.some(e=>e.kingOwner===b.id));
});
test('two successive locked X strikes and central landing; invisible boss cannot be targeted; two-second real vulnerability',()=>{
 const {g,p,b}=setup(3);const q=b.telegraph;assert(kingHidden(b));assert.equal(q.strike,1);assert.equal(attackZones(q).length,2);assert.equal(chooseCombatTarget([b],p,[]),null);
 const hp=b.hp;p.x=b.x;p.y=b.y+30;setInput(g,p.id,{action:'attack',aimX:b.x,aimY:b.y});tick(g,5);assert.equal(b.hp,hp);setInput(g,p.id,{});
 p.x=820;p.y=530;tick(g,23);assert.equal(b.telegraph.strike,2);const second=b.telegraph;assert.equal(second.centerX,820);assert.equal(attackZones(second).length,3);assert.equal(attackZones(second).at(-1).radius,100);assert(kingHidden(b));
 p.x=380;p.y=200;const ph=p.hp;for(let i=0;i<30&&kingHidden(b);i++)tick(g);assert.equal(p.hp,ph);assert(!kingHidden(b));assert.deepEqual([b.x,b.y],[second.centerX,second.centerY]);assert(b.kingOpening);assert(b.recovery>1.85&&b.recovery<=KING_OPENING);assert.equal(openingMultiplier(b),1.15);
});
test('real Ten Kings seventh and Abyss floor 27 both summon and execute the current command',()=>{
 for(const [mode,wave] of [['rush',7],['abyss',27]]){
  const clears=Object.fromEntries(stages.map(s=>[s.id,1])),g=createGame('forest',false,true,()=>.15,{advanced:true,mode}),p=addPlayer(g,'solo','warrior',{level:60,clears});tick(g);
  for(let i=1;i<wave;i++){for(const e of g.enemies)e.hp=0;tick(g);if(g.enemies.some(e=>e.mushroomChild)){for(const e of g.enemies)e.hp=0;tick(g);}assert.equal(g.phase,'passage');Object.assign(p,{x:g.portal.x,y:g.portal.y});setInput(g,p.id,{});tick(g);assert.equal(g.wave,i+1);}
  assert.equal(g.stage,'castle');const b=g.enemies.find(e=>e.kind==='boss');assert(b);const initial=b.maxHp;g.enemies=[b];g.walls=[];g.terrain=null;
  Object.assign(b,{x:480,y:240,pattern:1,cd:.01,recovery:0,stagger:0,frozen:0});Object.assign(p,{x:480,y:390,inv:99});tick(g);
  assert.equal(b.telegraph.pattern,KING_PATTERNS[1]);assert.equal(g.enemies.filter(e=>e.kingOwner===b.id).length,2);tick(g,27);assert(g.enemies.some(e=>e.kingCharge));assert.equal(b.maxHp,initial);
 }
});
