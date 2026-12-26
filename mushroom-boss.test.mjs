import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createGame,addPlayer,step,setInput,stages} from './src/engine.mjs';
import {mushroomTelegraph,mushroomProgress,mushroomAirborne,mushroomChildren,mushroomParentHp,allocateMushroomBudget,applyMushroomPoison,tickMushroomPoison,MUSHROOM_JUMP,MUSHROOM_POISON,MUSHROOM_SPLIT} from './src/mushroom-boss.mjs';
import {chooseCombatTarget} from './src/dungeon.mjs';
const free=(x,y)=>({x,y});
const clears=Object.fromEntries(stages.map(s=>[s.id,1]));
function arena(next=0,party=false){
 const g=createGame('marsh',false,true,()=>.15,{advanced:true,difficulty:'normal',party,partyKit:party});
 g.totalWaves=1;const p=addPlayer(g,'solo','warrior',{level:5,clears});g.partyLobby=false;step(g,.05);
 const boss=g.enemies.find(e=>e.kind==='boss');assert(boss);g.enemies=[boss];g.terrain=null;g.hazards=[];g.walls=[];
 Object.assign(boss,{x:480,y:300,cd:.01,pattern:next,recovery:0,frozen:0,stagger:0});
 Object.assign(p,{x:620,y:300,inv:0});step(g,.05);assert(boss.telegraph);return {g,p,boss};
}
test('alternating mushroom poison and fixed jump warnings; child range is smaller',()=>{
 const e={x:480,y:300,hp:300,maxHp:300,pattern:1},t={x:640,y:300};
 const q=mushroomTelegraph(e,t,free),j=mushroomTelegraph({...e,pattern:2},t,free),c=mushroomTelegraph({...e,pattern:2,mushroomChild:true},t,free);
 assert.equal(q.pattern,MUSHROOM_POISON);assert.equal(q.radius,77);assert.equal(j.pattern,MUSHROOM_JUMP);assert.equal(j.radius,202);assert.equal(j.remaining,1.2);assert.equal(c.remaining,1.05);assert.equal(c.radius,78);assert(c.radius<j.radius);assert.equal(mushroomTelegraph({...e,pattern:2,hp:100},t,free).radius,220);
 assert.equal(mushroomProgress({...j,total:j.remaining}),0);assert.equal(mushroomProgress({...j,total:j.remaining,remaining:0}),1);
 assert.equal(mushroomAirborne({telegraph:j}),true);
});
test('poison ticks exactly three times after leaving cloud; repeated exposure refreshes, never stacks',()=>{
 const p={hp:100};applyMushroomPoison(p,3);let damage=0;
 for(let i=0;i<60;i++)damage+=tickMushroomPoison(p,.05);
 assert.equal(damage,9);assert.equal(p.hp,91);assert.equal(p.cleansePoison,0);
 applyMushroomPoison(p,2);for(let i=0;i<10;i++)tickMushroomPoison(p,.05);
 applyMushroomPoison(p,2);assert(Math.abs(p.poisonTick-.5)<1e-8);
 for(let i=0;i<10;i++)tickMushroomPoison(p,.05);assert.equal(p.hp,89);
 p.cleansePoison=0;assert.equal(tickMushroomPoison(p,.05),0);assert.equal(p.mushroomPoisonDamage,0);
});
test('real marsh boss poison impact creates cloud and 3-second poison on hit, including legacy profile',()=>{
 const {g,p,boss}=arena();const q=boss.telegraph;assert.equal(q.pattern,MUSHROOM_POISON);
 q.remaining=.01;const hp=p.hp;step(g,.05);
 assert(p.hp<hp);assert.equal(p.cleansePoison,3);assert(g.hazards.some(h=>h.mushroom&&h.kind==='poison'));
 const after=p.hp,damage=p.mushroomPoisonDamage;Object.assign(p,{x:250,y:500});boss.frozen=100;
 for(let i=0;i<60;i++)step(g,.05);
 assert.equal(p.hp,after-3*damage);assert.equal(p.cleansePoison,0);
});
test('real boss jump is not a target in midair, lands once at locked circle and hits only inside',()=>{
 for(const hit of [true,false]){
  const {g,p,boss}=arena(1);const q=boss.telegraph,xy={x:q.x,y:q.y};assert.equal(q.pattern,MUSHROOM_JUMP);
  assert.equal(chooseCombatTarget(g.enemies,p,g.walls),null);
  const hp=boss.hp;Object.assign(p,{x:boss.x+22,y:boss.y,inv:0});setInput(g,p.id,{action:'attack',aimX:boss.x,aimY:boss.y});step(g,.05);assert.equal(boss.hp,hp);
  Object.assign(p,hit?xy:{x:xy.x,y:xy.y+q.radius+18});p.inv=0;const ph=p.hp;q.remaining=.01;
  step(g,.05);assert.equal(p.hp<ph,hit);assert.deepEqual({x:boss.x,y:boss.y},xy);
  assert.equal(boss.telegraph,undefined);assert.equal(g.fx.filter(f=>f.pattern===MUSHROOM_JUMP).length,1);
 }
});
test('real death splits into two smaller boss actors before victory, exact budget and one parent reward',()=>{
 const {g,p,boss}=arena(),budget=boss.mushroomHpBudget,oldMax=boss.maxHp,kills=p.profile.kills;
 assert.equal(oldMax,mushroomParentHp(budget));boss.hp=0;step(g,.05);
 assert.equal(g.enemies.length,2);assert.equal(g.phase,'playing');assert(g.enemies.every(e=>e.kind==='boss'&&e.mushroomChild&&e.summoned));assert(Math.abs(g.enemies.reduce((n,e)=>n+e.hp,oldMax)-budget)<=1);
 assert(Math.hypot(g.enemies[0].x-g.enemies[1].x,g.enemies[0].y-g.enemies[1].y)>100);assert.equal(p.profile.kills,kills+1);
 assert(g.fx.some(f=>f.pattern===MUSHROOM_SPLIT));assert.equal(mushroomChildren(g.enemies[0],free).length,0);
 const two=[...g.enemies];for(const e of two){Object.assign(e,{x:480,y:300,cd:.01,recovery:0,frozen:0,stagger:0});}Object.assign(p,{x:620,y:300,inv:0});step(g,.05);
 assert.deepEqual(new Set(two.map(e=>e.telegraph?.pattern)),new Set([MUSHROOM_JUMP,MUSHROOM_POISON]));
 two[0].hp=0;step(g,.05);assert.equal(g.enemies.length,1);assert.equal(g.phase,'playing');assert.equal(p.profile.kills,kills+1);
 two[1].hp=0;step(g,.05);assert.equal(g.enemies.length,0);assert.notEqual(g.phase,'playing');assert.equal(p.profile.kills,kills+1);
});

test('old checkpoint boss keeps its previous HP percentage while reserving split HP once',()=>{const e={hp:350,maxHp:1000};allocateMushroomBudget(e);assert.deepEqual(e,{hp:252,maxHp:720,mushroomHpBudget:1000});allocateMushroomBudget(e);assert.equal(e.hp,252);assert.equal(mushroomChildren({...e,x:480,y:300,id:'old'},free).reduce((n,c)=>n+c.hp,0),280);});
