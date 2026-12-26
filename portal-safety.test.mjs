import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame,addPlayer,step,stages} from './src/engine.mjs';
import {placeNewGate,gateCanEnter,PORTAL_CLEARANCE} from './src/portal-safety.mjs';
import {blocked} from './src/dungeon.mjs';
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const player=(id,x,y)=>({id,x,y,hp:100});
test('dynamic gates avoid all living players, collision walls and reserved gates; safe canonical position stays',()=>{
 const p=[player('a',480,90),player('b',600,90)],gate={x:480,y:90,radius:43,kind:'victory'},walls=[{x:310,y:40,w:60,h:120}],reserved=[{x:720,y:90,radius:41}];
 const moved=placeNewGate(gate,p,walls,{reserved});assert(p.every(k=>distance(k,moved)>=43+PORTAL_CLEARANCE));assert(!blocked(moved.x,moved.y,walls,43));assert(distance(moved,reserved[0])>=96);
 assert.equal(moved.radius,gate.radius);assert.equal(moved.kind,'victory');assert.deepEqual(placeNewGate(gate,[player('a',480,470)],[]),gate);
});
test('fixed occupied portals cannot trigger until every originally overlapping member walks off',()=>{
 const a=player('a',340,320),b=player('b',350,320),g=placeNewGate({x:340,y:320,radius:43,kind:'graph'},[a,b],[],{axis:'fixed'});
 assert.deepEqual(g.waitForExit,['a','b']);assert(!gateCanEnter(g,[a,b]));
 a.x=440;assert(!gateCanEnter(g,[a,b]));b.x=455;assert(gateCanEnter(g,[a,b]));assert(!g.waitForExit);a.x=340;assert(gateCanEnter(g,[a,b]));
});
function fixture(){const g=createGame('forest',false,true,()=>.15,{advanced:true,difficulty:'normal',graph:true});const p=addPlayer(g,'solo','warrior',{level:30,clears:Object.fromEntries(stages.map(s=>[s.id,1]))});step(g,.05);return {g,p};}
test('actual graph wave completion while standing on east portal opens a gate elsewhere and waits for deliberate approach',()=>{
 const {g,p}=fixture();Object.assign(p,{x:870,y:320,inv:2});g.enemies.forEach(e=>e.hp=0);step(g,.05);assert.equal(g.phase,'passage');
 const gate=g.graph.gates.find(q=>q.to==='hall');assert(gate);assert(distance(p,gate)>=gate.radius+PORTAL_CLEARANCE);assert.equal(gate.x,870);
 step(g,.1);assert.equal(g.graph.current,'battle1');assert.equal(g.phase,'passage');
 Object.assign(p,{x:gate.x,y:gate.y});step(g,.05);assert.equal(g.graph.current,'hall');
});
test('actual victory exit is not created on the player standing at its usual spawn, and does not settle until entry',()=>{
 const {g,p}=fixture();const boss=g.graph.nodes['battle'+g.totalWaves];boss.visited=true;g.graph.current=boss.id;g.graph.gates=[];g.wave=g.totalWaves;g.enemies=[];g.phase='playing';Object.assign(p,{x:480,y:90,inv:2});
 step(g,.05);assert.equal(g.phase,'passage');assert.equal(g.portal.kind,'victory');assert(distance(p,g.portal)>=g.portal.radius+PORTAL_CLEARANCE);
 step(g,.05);assert.equal(g.phase,'passage');Object.assign(p,{x:g.portal.x,y:g.portal.y});step(g,.05);assert.equal(g.phase,'won');
});
