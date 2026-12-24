import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame,addPlayer,freshProfile,setInput,step,combatBonuses} from './src/engine.mjs';
import {CORRIDOR_DOORS,CORRIDOR_CHEST,CORRIDOR_OPTIONS,CORRIDOR_HOLD,tickCorridorRest,newCorridorRest,corridorReward} from './src/corridor-rest.mjs';
import {blocked,routeAround,sight,roomGeometry} from './src/dungeon.mjs';
const tick=(g,n=1)=>{for(let i=0;i<n;i++)step(g,.05)};
const at=(g,p,q,n=1)=>{p.x=q.x;p.y=q.y;setInput(g,p.id,{});tick(g,n)};
const enter=(g,p,to)=>{const q=g.graph.gates.find(x=>x.to===to);assert(q);at(g,p,q);assert.equal(g.graph.current,to);};
const clear=g=>{g.enemies.forEach(e=>e.hp=0);tick(g);};
const make=(roll=.01)=>{const g=createGame('marsh',false,true,()=>roll,{difficulty:'normal',advanced:true,graph:true}),p=addPlayer(g,'p','warrior',{...freshProfile(),level:10,clears:{forest:1}});g.discoveryPlan=null;tick(g);clear(g);enter(g,p,'hall');return {g,p};};
test('all 15 corridor layouts have a 280-unit direct path and no obstacle overlapping rewards, gates or player entry',()=>{
 for(const stage of ['forest','marsh','ruins','temple','shrine','volcano','castle','moonprison','frost','astral','bloom','toxin','pollen','roots','rose']){
  const walls=roomGeometry(stage,0,'corridor');const a=CORRIDOR_DOORS.west,b=CORRIDOR_DOORS.east;
  assert.equal(Math.hypot(a.x-b.x,a.y-b.y),280);
  for(const o of [a,b,CORRIDOR_CHEST,...CORRIDOR_OPTIONS,{x:440,y:320},{x:520,y:320}]){assert(!blocked(o.x,o.y,walls,25),stage);assert(routeAround(a.x,a.y,o.x,o.y,walls,14),stage);}
  assert(sight(a.x,a.y,b.x,b.y,walls));for(let x=a.x;x<=b.x;x+=4)assert(!blocked(x,320,walls,14));
 }
});
test('reward lottery covers exactly one of chest, spring and ward',()=>{
 const roll=[.01,.34,.67,.99];assert.deepEqual(roll.map(corridorReward),['chest','spring','ward','ward']);
 for(const x of roll){const {g}=make(x),r=g.room.rest;assert.equal(Number(!!g.chest)+r.options.length,1);assert.equal(r.reward,corridorReward(x));assert.equal(g.graph.runeObjects.find(o=>o.id==='lexicon')?.art,'book');}
});
test('real marsh corridor chest grants its original reward once and no rest shrines exist',()=>{
 const {g,p}=make(),r=g.room;assert.equal(r.type,'corridor');assert(!g.chest.opened);assert.equal(r.rest.options.length,0);
 const gate=g.graph.gates.find(q=>q.to==='battle2');assert(Math.hypot(p.x-gate.x,p.y-gate.y)<200);
 const before=p.profile.materials;at(g,p,g.chest);assert(g.chest.opened);assert.equal(r.rest.choice,'chest');assert.equal(p.profile.materials,before+12);
 enter(g,p,'battle1');enter(g,p,'hall');at(g,p,g.chest,25);assert(g.chest.opened);assert.equal(g.room.rest.reward,'chest');assert.equal(p.profile.materials,before+12);
});
test('spring heals actual HP/MP once, no chest, no repeat on return',()=>{
 const {g,p}=make(.4),r=g.room;assert.equal(g.chest,null);assert.equal(r.rest.options.length,1);
 p.hp=Math.floor(p.maxHp*.3);p.mp=Math.floor(p.maxMp*.2);const hp=p.hp,mp=p.mp;
 const spring=r.rest.options[0];at(g,p,spring,4);assert(!r.rest.choice);at(g,p,{x:480,y:320},2);assert(!r.rest.choice);assert.equal(r.rest.hold,0);
 at(g,p,spring,Math.ceil(CORRIDOR_HOLD/.05)+2);assert.equal(r.rest.choice,'spring');assert.equal(p.hp,Math.min(p.maxHp,hp+Math.ceil(p.maxHp*.35)));assert.equal(p.mp,Math.min(p.maxMp,mp+Math.ceil(p.maxMp*.30)));
 enter(g,p,'battle1');p.hp=30;p.mp=5;enter(g,p,'hall');assert.equal(g.room.rest.choice,'spring');at(g,p,spring,25);assert.equal(p.hp,30);assert.equal(p.mp,5);assert.equal(g.chest,null);
});
test('full resources preserve spring for later; ward grants real expedition defense once',()=>{
 const {g,p}=make(.4),r=g.room;p.hp=p.maxHp;p.mp=p.maxMp;at(g,p,r.rest.options[0],25);assert(!r.rest.choice);assert.match(r.rest.notice,/已滿/);
 enter(g,p,'battle1');enter(g,p,'hall');p.hp=10;at(g,p,r.rest.options[0],25);assert.equal(r.rest.choice,'spring');
 const w=make(.8),old=w.p.boons.defense,base=combatBonuses(w.p).defense,ward=w.g.room.rest.options[0];
 assert.equal(w.g.chest,null);assert.equal(w.g.room.rest.options.length,1);at(w.g,w.p,ward,25);assert.equal(w.g.room.rest.choice,'ward');assert.equal(w.p.boons.defense,old+.10);assert(Math.abs(combatBonuses(w.p).defense-(base-.10))<1e-7);
 enter(w.g,w.p,'battle1');enter(w.g,w.p,'hall');at(w.g,w.p,ward,25);assert.equal(w.p.boons.defense,old+.10);
});
test('each reward can be skipped, book read independently, no auto-rewarding on entry',()=>{
 for(const roll of [.01,.4,.8]){
  const {g,p}=make(roll),r=g.room,chest=g.chest,before=p.profile.materials,b=p.boons.defense;
  tick(g,20);assert(!r.rest.choice);assert(!chest?.opened);
  at(g,p,g.graph.runeObjects.find(o=>o.id==='lexicon'),20);assert(g.graph.runeLexicon);assert(!r.rest.choice);assert(!chest?.opened);
  at(g,p,{x:440,y:320});for(let i=0;i<40&&g.graph.current==='hall';i++){setInput(g,p.id,{dx:1});tick(g);}
  assert.equal(g.graph.current,'battle2');assert(!r.rest.choice);assert(!chest?.opened);assert.equal(p.profile.materials,before);assert.equal(p.boons.defense,b);
 }
});
