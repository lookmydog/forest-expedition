import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame,addPlayer,step,setInput,stages} from './src/engine.mjs';
import {VENOM_PATTERNS,VENOM_OPENING,venomHidden,venomTelegraph,venomHazard,venomRing,applyVenomPoison,isVenomSerpent} from './src/venom-serpent.mjs';
import {chooseCombatTarget} from './src/dungeon.mjs';
import {openingMultiplier} from './src/combat-depth.mjs';
import {attackContains} from './src/attack-geometry.mjs';
const tick=(g,n=1)=>{for(let i=0;i<n;i++)step(g,.05)};
function setup(n,withAdd=false){const g=createGame('toxin',false,true,()=>.2,{advanced:true,difficulty:'normal'});g.totalWaves=1;
 const p=addPlayer(g,'solo','warrior',{level:45,clears:Object.fromEntries(stages.map(s=>[s.id,1]))});tick(g);
 const b=g.enemies.find(e=>e.kind==='boss');assert(b);const add=g.enemies.find(e=>e.kind==='poisoncap');g.enemies=withAdd?[b,add]:[b];g.walls=[];g.terrain=null;
 Object.assign(b,{x:480,y:240,pattern:n-1,cd:.01,recovery:0,phase2:false,hp:b.maxHp});delete b.telegraph;
 if(withAdd)Object.assign(add,{x:335,y:350,cd:999,recovery:0});
 Object.assign(p,{x:480,y:390,hp:p.maxHp,inv:0});setInput(g,p.id,{});tick(g);assert.equal(b.telegraph.pattern,VENOM_PATTERNS[n-1]);return {g,p,b,add};
}
test('three to five real lanes, visible endpoints, projectile damage, four second pools and capped poison',()=>{
 const {g,p,b}=setup(1);assert.equal(b.telegraph.lanes.length,3);assert.equal(venomTelegraph({...b,phase2:true},p).lanes.length,5);assert(attackContains(p,b.telegraph.lanes[1]));const hp=p.hp;tick(g,44);assert(p.hp<hp);
 const pool=g.hazards.find(h=>h.kind==='venomPool');assert(pool&&pool.ttl>3&&pool.ttl<=4);Object.assign(p,{x:pool.x,y:pool.y,inv:0});tick(g,40);assert(p.cleansePoison>0);assert(p.venomStacks>=1&&p.venomStacks<=3);
 const a={hp:100};for(let i=0;i<12;i++)applyVenomPoison(a,i);assert.equal(a.venomStacks,3);assert.equal(a.mushroomPoisonDamage,3);a.cleansePoison=0;applyVenomPoison(a,20);assert.equal(a.venomStacks,1);
});
test('burrow hidden and untargetable, tracks for 1.5 sec then locks, actual relocation and hit only inside locked circle',()=>{
 const {g,p,b}=setup(2);assert(venomHidden(b));assert.equal(chooseCombatTarget(g.enemies,p,g.walls),null);
 const hp=b.hp;setInput(g,p.id,{attack:true});tick(g,7);setInput(g,p.id,{});assert.equal(b.hp,hp);
 p.x=530;p.y=420;tick(g,20);assert.equal(b.telegraph.x,530);tick(g,4);assert(b.telegraph.locked);
 const locked={x:b.telegraph.x,y:b.telegraph.y};p.x=780;p.y=530;const before=p.hp;tick(g,10);assert(!venomHidden(b));assert.deepEqual({x:b.x,y:b.y},locked);assert.equal(p.hp,before);assert(b.recovery>1.2);
 const a=setup(2);const before2=a.p.hp;tick(a.g,41);assert(a.p.hp<before2);assert(a.p.terrainSlow>0);
});
test('six non-overlapping marked geysers plus expanding real wave and live poisoncap charge',()=>{
 const {g,p,b,add}=setup(3,true),q=b.telegraph;assert.equal(q.spots.length,6);assert.equal(q.charges.length,1);assert(q.spots.every((s,i)=>q.spots.every((t,j)=>i===j||Math.hypot(s.x-t.x,s.y-t.y)>105)));
 assert.equal(add.venomOrder,b.id);tick(g,37);const h=g.hazards.find(h=>h.kind==='venomWave');assert(h);assert(add.venomRush);assert(venomRing(h,.2,.3).radius>venomRing(h,0,.1).radius);const old={x:add.x,y:add.y};tick(g,5);assert(Math.hypot(add.x-old.x,add.y-old.y)>0);
 for(let i=0;i<45&&!b.venomOpening;i++)tick(g);assert(b.venomOpening);assert(b.recovery>1.8&&b.recovery<=VENOM_OPENING);assert.equal(openingMultiplier(b),1.15);
});
test('boss death removes all owned hazards; guardian excluded; bloom rush round two uses shared boss',()=>{
 const {g,b}=setup(1);tick(g,40);b.hp=0;tick(g,2);assert(!g.hazards.some(venomHazard));assert(!isVenomSerpent('toxin',{kind:'boss',secretGuardian:true}));
 const rush=createGame('forest',false,true,()=>.15,{advanced:true,mode:'bloomRush'}),p=addPlayer(rush,'solo','warrior',{level:60,clears:Object.fromEntries(stages.map(s=>[s.id,1]))});tick(rush);for(const e of rush.enemies)e.hp=0;tick(rush);assert.equal(rush.phase,'passage');Object.assign(p,{x:rush.portal.x,y:rush.portal.y});tick(rush);assert.equal(rush.stage,'toxin');
 const boss=rush.enemies.find(e=>e.kind==='boss');Object.assign(boss,{x:480,y:240,pattern:0,cd:.01,recovery:0,stagger:0,frozen:0});Object.assign(p,{x:480,y:390,inv:99});rush.enemies=[boss];rush.terrain=null;rush.walls=[];tick(rush);assert.equal(boss.telegraph.pattern,VENOM_PATTERNS[0]);
});
