import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame,addPlayer,step,setInput,stages} from './src/engine.mjs';
import {BLOOM_PATTERNS,BLOOM_OPENING,bloomChildren,bloomHazard,bloomSweepZone,bloomWaveZone,isBloomBoss} from './src/bloom-boss.mjs';
import {attackContains} from './src/attack-geometry.mjs';
import {openingMultiplier} from './src/combat-depth.mjs';
const tick=(g,n=1)=>{for(let i=0;i<n;i++)step(g,.05)};
function setup(n){const g=createGame('bloom',false,true,()=>.2,{advanced:true,difficulty:'normal'});g.totalWaves=1;
 const p=addPlayer(g,'solo','warrior',{level:40,clears:Object.fromEntries(stages.map(s=>[s.id,1]))});tick(g);
 const b=g.enemies.find(e=>e.kind==='boss');assert(b);g.enemies=[b];g.walls=[];g.terrain=null;
 Object.assign(b,{x:480,y:240,pattern:n-1,cd:.01,recovery:0,phase2:false,hp:b.maxHp});delete b.telegraph;
 Object.assign(p,{x:480,y:390,hp:p.maxHp,inv:0});setInput(g,p.id,{});tick(g);assert.equal(b.telegraph.pattern,BLOOM_PATTERNS[n-1]);return {g,p,b};
}
test('150 degree true sweeping cone, rear safe, knockback and no repeated hit',()=>{
 const {g,p,b}=setup(1),q=b.telegraph;assert.equal(q.halfAngle,Math.PI*5/12);assert(attackContains(p,q));assert(!attackContains({x:480,y:120},q));
 const hp=p.hp;tick(g,35);assert(p.hp<hp);assert(p.y>390);
 const a=setup(1);Object.assign(a.p,{x:480,y:120});const h=a.p.hp;tick(a.g,35);assert.equal(a.p.hp,h);
 const wave={...q,life:.48};assert(bloomSweepZone(wave,0,.1).angle<bloomSweepZone(wave,.3,.4).angle);
});
test('pollen rain creates six four second real damage pools and slows basic cooldown only',()=>{
 const {g,p,b}=setup(2);assert.equal(b.telegraph.spots.length,6);tick(g,43);
 const pool=g.hazards.find(h=>h.kind==='bloomPool');assert(pool&&pool.ttl>3&&pool.ttl<=4);
 Object.assign(p,{x:pool.x,y:pool.y,inv:0});p.cooldowns.attack=2;p.cooldowns.skill1=2;const hp=p.hp;
 tick(g,15);assert(p.hp<hp);assert(p.bloomPollen>0);assert(p.cooldowns.attack>p.cooldowns.skill1);
 p.x=910;p.y=600;tick(g,10);assert.equal(p.bloomPollen,0);
 b.cd=99;tick(g,90);assert(!g.hazards.some(h=>h.kind==='bloomPool'));
});
test('expanding ring has actual swept radius and then capped fixed killable nonreward turrets and two second opening',()=>{
 const {g,p,b}=setup(3);const hp=b.maxHp;const q=b.telegraph;assert.equal(q.radius,260);const wave={...q,life:.7};assert(bloomWaveZone(wave,.3,.4).inner>0);
 p.x=910;p.y=590;const before=p.hp;tick(g,51);assert.equal(p.hp,before);assert(b.bloomOpening);assert(b.recovery>1.8&&b.recovery<=BLOOM_OPENING);assert.equal(openingMultiplier(b),1.15);assert.equal(b.maxHp,hp);
 const adds=g.enemies.filter(e=>e.bloomOwner===b.id);assert.equal(adds.length,2);assert(adds.every(e=>e.summoned&&e.hp>0));
 assert.equal(bloomChildren(b,g.enemies,false,(x,y)=>({x,y})).length,0);
 const positions=adds.map(e=>[e.x,e.y]);Object.assign(p,{x:480,y:390,inv:99});let sawSeed=false;for(let i=0;i<36;i++){tick(g);sawSeed||=g.hazards.some(h=>h.kind==='bloomSeed');}assert.deepEqual(adds.map(e=>[e.x,e.y]),positions);assert(sawSeed);
 b.hp=0;tick(g,2);assert(!g.enemies.some(e=>e.bloomOwner===b.id));assert(!g.hazards.some(bloomHazard));assert(!isBloomBoss('bloom',{kind:'boss',secretGuardian:true}));
});
test('bloom rush uses new attack in shared engine',()=>{
 const g=createGame('forest',false,true,()=>.15,{advanced:true,mode:'bloomRush'}),p=addPlayer(g,'solo','warrior',{level:60,clears:Object.fromEntries(stages.map(s=>[s.id,1]))});tick(g);
 assert.equal(g.stage,'bloom');const b=g.enemies.find(e=>e.kind==='boss');assert(b);g.enemies=[b];g.terrain=null;g.walls=[];
 Object.assign(b,{x:480,y:240,pattern:2,cd:.01,recovery:0,stagger:0,frozen:0});Object.assign(p,{x:480,y:390,inv:99});tick(g);assert.equal(b.telegraph.pattern,BLOOM_PATTERNS[2]);tick(g,52);assert(b.bloomOpening);
});
