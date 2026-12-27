import {readFileSync} from 'node:fs';
import test from 'node:test';import assert from 'node:assert/strict';
import {createGame,addPlayer,step,stages} from './src/engine.mjs';
import {difficultyKey,DIFFICULTY_IDS} from './src/difficulty.mjs';
import {attackZones,attackContains} from './src/attack-geometry.mjs';
import {TREANT_PATTERNS,TREANT_BITE,TREANT_PELLET,TREANT_SPIKES,TREANT_RETRACT,TREANT_SEED_TIME,TREANT_FLOWER_CD,treantTelegraph,plantingPositions,treantVineSweep} from './src/treant-boss.mjs';
function arena(pattern=0,{difficulty='normal',party=false}={}){
 const g=createGame('forest',false,true,()=>.1,{advanced:true,difficulty,party,partyKit:party});g.totalWaves=1;
 const p=addPlayer(g,'solo','warrior',{level:28,clears:Object.fromEntries(stages.flatMap(s=>DIFFICULTY_IDS.map(d=>[difficultyKey(s.id,d),1])))});g.partyLobby=false;step(g,.05);
 const e=g.enemies.find(e=>e.kind==='boss');assert(e);g.enemies=[e];g.walls=[];g.terrain=null;g.hazards=[];
 Object.assign(e,{x:480,y:240,cd:.01,pattern,recovery:0,frozen:0,stagger:0});Object.assign(p,{x:480,y:420,inv:0});step(g,.05);assert(e.telegraph);return {g,p,e};
}
test('planting positions keep 2–3 stationary flowers away from actors and off boundaries',()=>{
 for(const hard of [false,true])for(let x=38;x<=922;x+=80)for(let y=38;y<=602;y+=80){
 const target={x,y,hp:100},e={x:480,y:320},g={hard,players:[target],enemies:[e],walls:[]};
 const zones=plantingPositions(e,target,g);assert.equal(zones.length,hard?3:2);for(const [i,z] of zones.entries()){assert(Math.hypot(z.x-x,z.y-y)>=82);assert(Math.hypot(z.x-e.x,z.y-e.y)>=82);assert(zones.slice(0,i).every(p=>Math.hypot(p.x-z.x,p.y-z.y)>=112));}
 }
});
test('actual planting spawns no damage, rooted flowers shoot, cannot recoil or pay loot, and vanish on boss defeat',()=>{
 for(const difficulty of ['normal','hard']){
 const {g,p,e}=arena(0,{difficulty}),q=e.telegraph;assert.equal(q.pattern,TREANT_PATTERNS[0]);const hp=p.hp;q.remaining=.01;step(g,.05);assert.equal(p.hp,hp);
 const flowers=g.enemies.filter(a=>a.kind==='treantFlower');assert.equal(flowers.length,difficulty==='hard'?3:2);
 const f=flowers[0],loc={x:f.x,y:f.y};Object.assign(p,{x:f.x+95,y:f.y,inv:0});f.cd=.01;e.cd=100;e.recovery=100;const h=p.hp;step(g,.05);
 const shot=g.hazards.find(h=>h.kind==='treantPellet'&&h.owner===f.id);assert(shot);assert.equal(f.cd,TREANT_FLOWER_CD);assert.equal(p.hp,h);
 for(let i=0;i<8;i++)step(g,.05);assert(p.hp<h);assert(!g.hazards.includes(shot));assert(f.cd>0);
 step(g,.05);step(g,.05);assert(g.hazards.some(h=>h.kind==='treantPellet'&&h.owner===f.id));f.recoil={dx:1,dy:0,left:40,time:.12};step(g,.05);assert.deepEqual({x:f.x,y:f.y},loc);
 const kills=p.profile.kills;f.hp=0;step(g,.05);assert.equal(p.profile.kills,kills);
 e.hp=0;step(g,.05);assert(!g.enemies.some(a=>a.plantOwner===e.id));assert.equal(p.profile.kills,kills+1);
 }
});
test('four individual lobbed seed attacks land separately, retarget at launch and do not follow after launch',()=>{
 const {g,p,e}=arena(1);let strikes=0;
 for(let i=1;i<=4;i++){const q=e.telegraph;assert.equal(q.pattern,TREANT_PATTERNS[1]);assert.equal(q.shot,i);assert.equal(q.radius,96);assert.equal(q.total,TREANT_SEED_TIME);assert.equal(attackZones(q).length,1);const hp=p.hp,prevX=q.x;
 if(i===2)p.x=q.x+130;else Object.assign(p,{x:q.x,y:q.y,inv:0});
 assert.equal(q.x,prevX);q.remaining=.01;p.inv=0;step(g,.05);assert.equal(p.hp<hp,i!==2);
 const latest=g.fx.filter(f=>f.kind==='enemy'&&f.pattern===TREANT_PATTERNS[1]);assert.equal(latest.length,++strikes);
 if(i<4)assert.equal(e.telegraph.x,p.x);
 }
 assert(!e.telegraph);assert(e.recovery>0);
});
test('two vine strips share geometry with actual damage; central passage is safe first then reverses to a spike row',()=>{
 for(const difficulty of ['normal','hard','nightmare','abyss']){
 for(const spot of [-140,0,140]){const {g,p,e}=arena(2,{difficulty}),q=e.telegraph,zones=attackZones(q);
 assert.equal(q.pattern,TREANT_PATTERNS[2]);assert.equal(zones.length,2);assert(zones.every(z=>z.shape==='strip'));
 p.x=e.x+spot;p.y=e.y+130;assert.equal(zones.some(z=>attackContains(p,z)),spot!==0);const hp=p.hp;
 q.remaining=.01;step(g,.05);assert.equal(p.hp<hp,spot!==0);assert.equal(g.fx.filter(f=>f.pattern===q.pattern).length,2);
 const z=e.telegraph;assert.equal(z.pattern,TREANT_SPIKES);assert.equal(z.remaining,TREANT_RETRACT);assert.equal(z.halfWidth,60);assert.equal(z.x,e.x);assert.equal(z.y,e.y);assert.equal(attackContains(p,z),spot===0);
 const hp2=p.hp;p.inv=0;z.remaining=.01;step(g,.05);assert.equal(p.hp<hp2,spot===0);assert(!e.telegraph);assert(e.recovery>0);
 }
 }
});
test('phase transition keeps established reinforcement rules and increases plant count',()=>{
 const {g,e}=arena();e.hp=e.maxHp*.46;delete e.telegraph;step(g,.05);
 assert(e.phase2);assert.equal(g.enemies.filter(a=>a.kind==='wolf').length,1);
 const q=treantTelegraph({...e,pattern:1},g.players[0],g);assert.equal(q.plantCount,3);
});

test('painted vine bundle is a compact alpha WebP suitable for both rotated lanes',()=>{const b=readFileSync('public/art/battle/treant-vine-bundle.webp');assert.equal(b.toString('ascii',8,12),'WEBP');assert.equal(b.toString('ascii',12,16),'VP8X');assert(b[20]&0x10);const w=1+b.readUIntLE(24,3),h=1+b.readUIntLE(27,3);assert(h>w*3&&h<=1100&&b.length<160000);});

test('parallel bundles remain on the exact safe-gap strips',()=>{
 const {e,p,g}=arena(2),q=e.telegraph;assert.equal(q.remaining,.86);
 for(const [i,z] of attackZones(q).entries()){
  const side=i===0?-1:1;assert.deepEqual(treantVineSweep(z,side,0),z);assert.deepEqual(treantVineSweep(z,side,1),z);
 }
});
test('summoned flowers persist until killed, remain bounded, and expose independently damageable HP',()=>{
 const {g,e}=arena(0);e.telegraph.remaining=.01;step(g,.05);const flowers=g.enemies.filter(a=>a.kind==='treantFlower');
 assert.equal(flowers.length,2);assert(flowers.every(f=>f.summoned&&f.hp===f.maxHp&&f.hp>0));
 e.cd=100;e.recovery=100;for(let i=0;i<170;i++)step(g,.05);
 assert(flowers.every(f=>g.enemies.includes(f)));assert.equal(plantingPositions(e,g.players[0],g).length,0);
 flowers[0].hp=0;step(g,.05);assert.equal(plantingPositions(e,g.players[0],g).length,1);
});

test('treant spike and ranged flowers keep independent art sizes and real attack timing',()=>{
 const {g,e,p}=arena(2),q=e.telegraph;assert.equal(q.total,.86);
 Object.assign(p,{x:e.x,y:e.y+135});q.remaining=.01;step(g,.05);assert.equal(e.telegraph.pattern,TREANT_SPIKES);
 // With walking alone, leave the marked center before spikes erupt.
 const hp=p.hp;for(let i=0;i<13;i++){p.x+=8;step(g,.05);}assert.equal(p.hp,hp);
 assert(g.fx.some(f=>f.pattern===TREANT_SPIKES));
});
