import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame,addPlayer,step,setInput,stages} from './src/engine.mjs';
import {endgameRound} from './src/advanced-expedition.mjs';
import {endgameFactor} from './src/combat-balance.mjs';
import {MUSHROOM_POISON,MUSHROOM_JUMP,MUSHROOM_SPLIT,mushroomParentHp,allocateMushroomBudget,mushroomChildren} from './src/mushroom-boss.mjs';
import {CRYSTAL_PATTERNS,CRYSTAL_MINE_DELAY,CRYSTAL_BEAM_HOLD,CRYSTAL_SHARD_LIFE,CRYSTAL_SHARD_ANGULAR_SPEED,crystalBeamLength} from './src/crystal-boss.mjs';
const clears=Object.fromEntries(stages.map(s=>[s.id,1]));
function end(mode,wave){
 const g=createGame('forest',false,true,()=>.15,{advanced:true,mode}),p=addPlayer(g,'solo','warrior',{level:60,clears});step(g,.05);
 for(let i=1;i<wave;i++){
  for(const e of g.enemies)e.hp=0;step(g,.05);if(g.enemies.some(e=>e.mushroomChild)){for(const e of g.enemies)e.hp=0;step(g,.05);}
  assert.equal(g.phase,'passage');Object.assign(p,{x:g.portal.x,y:g.portal.y});setInput(g,p.id,{});step(g,.05);
 }
 return {g,p,boss:g.enemies.find(e=>e.kind==='boss')};
}
const budget=(mode,wave)=>Math.round(760*endgameFactor(endgameRound(mode,wave).factor,mode,wave)*1.4);
const ready=(g,p,b,pattern)=>{g.enemies=[b];g.hazards=[];g.terrain=null;g.walls=[];g.fx=[];Object.assign(b,{x:320,y:300,cd:.01,pattern,recovery:0,frozen:0,stagger:0,telegraph:undefined});Object.assign(p,{x:480,y:300,inv:0});step(g,.05);return b.telegraph;};
test('real ten-king round 2 and abyss floor 12: mushroom poison, jump, split before gate, exact challenge HP and single parent loot',()=>{
 for(const [mode,wave] of [['rush',2],['abyss',12]]){
  const {g,p,boss}=end(mode,wave);assert.equal(g.stage,'marsh');assert.equal(boss.mushroomHpBudget,budget(mode,wave));assert.equal(boss.maxHp,mushroomParentHp(budget(mode,wave)));
  let q=ready(g,p,boss,0);assert.equal(q.pattern,MUSHROOM_POISON);q.remaining=.01;const hp=p.hp;step(g,.05);assert(p.hp<hp);assert.equal(p.cleansePoison,3);assert(g.hazards.some(h=>h.mushroom&&h.kind==='poison'));
  q=ready(g,p,boss,1);assert.equal(q.pattern,MUSHROOM_JUMP);assert.equal(q.radius,202);Object.assign(p,{x:850,y:500,inv:0});q.remaining=.01;step(g,.05);assert.equal(boss.x,q.x);assert.equal(boss.y,q.y);
  const priorBest=p.profile.endgame[mode==='rush'?'rushBest':'abyssBest'],kills=p.profile.kills,original=boss.maxHp;boss.hp=0;step(g,.05);const children=g.enemies.filter(e=>e.mushroomChild);assert.equal(children.length,2);assert.equal(original+children.reduce((n,e)=>n+e.maxHp,0),budget(mode,wave));assert(g.fx.some(f=>f.pattern===MUSHROOM_SPLIT));assert.equal(g.phase,'playing');assert.equal(g.portal,null);assert.equal(p.profile.kills,kills+1);assert.equal(p.profile.endgame[mode==='rush'?'rushBest':'abyssBest'],priorBest);
  Object.assign(p,{x:480,y:415,inv:99});for(const e of children)Object.assign(e,{x:480,y:300,cd:.01,recovery:0,frozen:0,stagger:0});step(g,.05);assert.deepEqual(new Set(children.map(e=>e.telegraph?.pattern)),new Set([MUSHROOM_POISON,MUSHROOM_JUMP]));
  children[0].hp=0;step(g,.05);assert.equal(g.phase,'playing');assert.equal(g.enemies.length,1);children[1].hp=0;step(g,.05);assert.equal(g.phase,'passage');assert.equal(g.portal.kind,'endgame');assert.equal(p.profile.kills,kills+1);assert.equal(p.profile.endgame[mode==='rush'?'rushBest':'abyssBest'],wave);
 }
});
test('new mushroom split exact odd HP budgets, old unfinished challenge preserves remaining total and does not restore damage',()=>{
 for(const initial of [999,1000,1001])for(const hp of [1,2,3,17,300,750,initial]){
  const e={id:'old',kind:'boss',x:480,y:300,maxHp:initial,hp,telegraph:{pattern:'毒霧'},cd:0};allocateMushroomBudget(e,{preserveRemaining:true});const children=mushroomChildren(e,(x,y)=>({x,y}));assert.equal(e.maxHp+children.reduce((n,c)=>n+c.maxHp,0),initial);assert.equal(e.hp+children.reduce((n,c)=>n+c.hp,0),hp);assert(children.every(c=>c.hp>=0&&c.hp<=c.maxHp));assert(!e.telegraph);const prior=JSON.stringify(e);allocateMushroomBudget(e,{preserveRemaining:true});assert.equal(JSON.stringify(e),prior);
 }
});
test('real ten-king third round and abyss floor 3: crystal charge lays one-second mines, tracked beam locks, five expanding crystals',()=>{
 for(const [mode,wave] of [['rush',3],['abyss',3]]){
  const {g,p,boss}=end(mode,wave);assert.equal(g.stage,'ruins');assert.equal(boss.maxHp,budget(mode,wave));assert.equal(boss.hp,boss.maxHp);
  let q=ready(g,p,boss,0);assert.equal(q.pattern,CRYSTAL_PATTERNS[0]);assert.equal(q.halfWidth,60);q.remaining=.01;step(g,.05);assert(boss.crystalCharge);p.inv=99;while(boss.crystalCharge)step(g,.05);assert(g.hazards.some(h=>h.kind==='crystalMine'));assert(g.hazards.every(h=>h.kind!=='crystalMine'||h.detonateAt-g.time<=CRYSTAL_MINE_DELAY));
  q=ready(g,p,boss,1);assert.equal(q.pattern,CRYSTAL_PATTERNS[1]);p.y=350;step(g,.05);assert(q.angle>0);p.y=300;while(!q.beamLocked)step(g,.05);assert.equal(q.remaining,CRYSTAL_BEAM_HOLD);assert(Math.abs(q.radius-crystalBeamLength(boss,0))<.001);p.inv=99;for(let i=0;i<20;i++)step(g,.05);assert(g.fx.some(f=>f.pattern===CRYSTAL_PATTERNS[1]));
  q=ready(g,p,boss,2);assert.equal(q.pattern,CRYSTAL_PATTERNS[2]);q.remaining=.01;step(g,.05);const shards=g.hazards.filter(h=>h.kind==='crystalShard');assert.equal(shards.length,5);assert(shards.every(h=>h.ttl<=CRYSTAL_SHARD_LIFE));assert(Math.abs(CRYSTAL_SHARD_ANGULAR_SPEED-1.755)<1e-8);boss.hp=0;step(g,.05);assert(!g.hazards.some(h=>h.kind==='crystalShard'));assert.equal(g.phase,'passage');
 }
});
test('legacy crystal endgame warning cancels, existing HP and actual new warnings remain intact',()=>{
 const {g,p,boss}=end('rush',3);boss.hp=600;const max=boss.maxHp;boss.telegraph={x:boss.x,y:boss.y,radius:76,remaining:1,total:1,pattern:'連環冰爆'};step(g,.05);assert.equal(boss.hp,600);assert.equal(boss.maxHp,max);assert(!boss.telegraph);
 const q=ready(g,p,boss,1);assert.equal(q.pattern,CRYSTAL_PATTERNS[1]);step(g,.05);assert.equal(boss.telegraph,q);
});
