import {solveRune} from './test-support/rune-solve.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {safeGraphArrival,startEntryGuard,updateEntryGuard,entryGuardBlocks} from './src/graph-arrival.mjs';
import {blocked,roomGeometry,routeAround,freePosition} from './src/dungeon.mjs';
import {GRAPH_GATE_POINTS} from './src/dungeon-graph.mjs';
import {createGame,addPlayer,step,setInput,freshProfile} from './src/engine.mjs';
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
test('old maple corridor wall beside the door no longer chooses the trigger as spawn',()=>{
 const walls=[{x:38,y:205,w:627,h:397},{x:665,y:205,w:95,h:155},{x:38,y:38,w:40,h:167},{x:885,y:205,w:37,h:397},{x:388,y:150,w:105,h:55}];
 for(const entry of [{x:830,y:535},{x:130,y:105}]){
  const p=safeGraphArrival(entry,walls,[{x:830,y:535},{x:130,y:105}]);
  assert(!blocked(p.x,p.y,walls,18));assert(dist(entry,p)>79);assert(routeAround(entry.x,entry.y,p.x,p.y,walls,14));
 }
});
test('arrival remains outside all triggers for every stage variant with every graph door',()=>{
 const stages=['forest','marsh','ruins','temple','shrine','volcano','castle','moonprison','frost','astral','bloom','toxin','pollen','roots','rose'];
 for(const stage of stages)for(let v=0;v<3;v++){
  const walls=roomGeometry(stage,v),gates=Object.values(GRAPH_GATE_POINTS).map(o=>({...freePosition(o.x,o.y,walls,44),radius:41}));
  for(const entry of gates){const p=safeGraphArrival(entry,walls,gates);assert(!blocked(p.x,p.y,walls,18),stage);assert(gates.every(q=>dist(p,q)>79),stage+': '+v);assert(routeAround(entry.x,entry.y,p.x,p.y,walls,14));}
 }
});
test('held-stick guard blocks only incoming door: release outside or travel away to rearm',()=>{
 const graph={},gate={edgeId:'a>b',x:340,y:320};
 startEntryGuard(graph,gate.edgeId,gate,{x:440,y:320},true);
 updateEntryGuard(graph,{x:410,y:320},{dx:-1,dy:0});assert(entryGuardBlocks(graph,gate));assert(!entryGuardBlocks(graph,{edgeId:'b>c'}));
 updateEntryGuard(graph,{x:340,y:320},{dx:0,dy:0});assert(entryGuardBlocks(graph,gate)); // must leave circle
 updateEntryGuard(graph,{x:430,y:320},{dx:0,dy:0});assert(!entryGuardBlocks(graph,gate));
 startEntryGuard(graph,gate.edgeId,gate,{x:440,y:320},true);updateEntryGuard(graph,{x:510,y:320},{dx:1,dy:0});assert(!entryGuardBlocks(graph,gate));
});
test('actual shrine rune backtracking with held joystick cannot bounce from corridor to battle2',()=>{
 const g=createGame('shrine',false,true,()=>.01,{difficulty:'normal',advanced:true,graph:true}),p=addPlayer(g,'p','warrior',{...freshProfile(),level:25,clears:{forest:1,marsh:1,ruins:1,temple:1}});
 g.discoveryPlan=null;const tick=(n=1)=>{for(let i=0;i<n;i++)step(g,.05)};
 const clear=()=>{g.enemies.forEach(q=>q.hp=0);tick();};
 const gate=to=>g.graph.gates.find(q=>q.to===to);
 const enter=to=>{const q=gate(to);p.x=q.x;p.y=q.y;setInput(g,p.id,{});tick();assert.equal(g.graph.current,to);};
 const read=word=>{const o=g.graph.runeObjects.find(q=>q.id===word);assert(o);p.x=o.x;p.y=o.y;setInput(g,p.id,{});tick(17);};
 tick();clear();enter('hall');read('lexicon');enter('battle2');clear();
 read('vaultClue');assert(g.graph.runeVault.seen);
 const back=gate('hall');p.x=back.x+48;p.y=back.y;setInput(g,p.id,{dx:-1});tick(3);assert.equal(g.graph.current,'hall');assert(g.graph.entryGuard);
 const old=gate('battle2');assert(dist(p,old)>79);assert(!blocked(p.x,p.y,g.walls,18));
 // Deliberately keep the joystick pressed toward the incoming gate.
 setInput(g,p.id,{dx:1});tick(12);assert.equal(g.graph.current,'hall');assert(g.graph.entryGuard?.blocked);
 setInput(g,p.id,{dx:-1});tick(9);setInput(g,p.id,{});tick();assert.equal(g.graph.current,'hall');assert.equal(g.graph.entryGuard,null);
 enter('battle1');assert(g.graph.runeVault.seen);solveRune(g,p);enter('vault');assert(g.graph.vaultUnlocked);assert.equal(g.graph.current,'vault');
});
