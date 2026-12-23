import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame,addPlayer,freshProfile,setInput,step,combatBonuses} from './src/engine.mjs';
import {CORRIDOR_DOORS,CORRIDOR_CHEST,CORRIDOR_OPTIONS,CORRIDOR_HOLD,tickCorridorRest,newCorridorRest} from './src/corridor-rest.mjs';
import {blocked,routeAround,sight,roomGeometry} from './src/dungeon.mjs';
const tick=(g,n=1)=>{for(let i=0;i<n;i++)step(g,.05)};
const at=(g,p,q,n=1)=>{p.x=q.x;p.y=q.y;setInput(g,p.id,{});tick(g,n)};
const enter=(g,p,to)=>{const q=g.graph.gates.find(x=>x.to===to);assert(q);at(g,p,q);assert.equal(g.graph.current,to);};
const clear=g=>{g.enemies.forEach(e=>e.hp=0);tick(g);};
const make=()=>{const g=createGame('marsh',false,true,()=>.01,{difficulty:'normal',advanced:true,graph:true}),p=addPlayer(g,'p','warrior',{...freshProfile(),level:10,clears:{forest:1}});g.discoveryPlan=null;tick(g);clear(g);enter(g,p,'hall');return {g,p};};
test('all 15 corridor layouts have a 280-unit direct path and no obstacle overlapping rewards, gates or player entry',()=>{
 for(const stage of ['forest','marsh','ruins','temple','shrine','volcano','castle','moonprison','frost','astral','bloom','toxin','pollen','roots','rose']){
  const walls=roomGeometry(stage,0,'corridor');const a=CORRIDOR_DOORS.west,b=CORRIDOR_DOORS.east;
  assert.equal(Math.hypot(a.x-b.x,a.y-b.y),280);
  for(const o of [a,b,CORRIDOR_CHEST,...CORRIDOR_OPTIONS,{x:440,y:320},{x:520,y:320}]){assert(!blocked(o.x,o.y,walls,25),stage);assert(routeAround(a.x,a.y,o.x,o.y,walls,14),stage);}
  assert(sight(a.x,a.y,b.x,b.y,walls));for(let x=a.x;x<=b.x;x+=4)assert(!blocked(x,320,walls,14));
 }
});
test('real marsh corridor chest is close, choosing spring heals actual HP/MP once, no repeat on return',()=>{
 const {g,p}=make(),r=g.room;assert.equal(r.type,'corridor');assert(!g.chest.opened);assert(!r.rest.choice);
 const gate=g.graph.gates.find(q=>q.to==='battle2');assert(Math.hypot(p.x-gate.x,p.y-gate.y)<200);
 p.hp=Math.floor(p.maxHp*.3);p.mp=Math.floor(p.maxMp*.2);const hp=p.hp,mp=p.mp;
 at(g,p,g.chest);assert(g.chest.opened);assert.equal(p.hp,hp);assert.equal(p.mp,mp);
 const spring=r.rest.options[0],ward=r.rest.options[1];at(g,p,spring,4);assert(!r.rest.choice);at(g,p,{x:480,y:320},2);assert(!r.rest.choice);assert.equal(r.rest.hold,0);
 at(g,p,spring,Math.ceil(CORRIDOR_HOLD/.05)+2);assert.equal(r.rest.choice,'spring');assert.equal(p.hp,Math.min(p.maxHp,hp+Math.ceil(p.maxHp*.35)));assert.equal(p.mp,Math.min(p.maxMp,mp+Math.ceil(p.maxMp*.30)));
 const defense=p.boons.defense;at(g,p,ward,25);assert.equal(p.boons.defense,defense);
 enter(g,p,'battle1');p.hp=30;p.mp=5;enter(g,p,'hall');assert.equal(g.room.rest.choice,'spring');at(g,p,spring,25);assert.equal(p.hp,30);assert.equal(p.mp,5);assert(g.chest.opened);
});
test('full resources do not waste choice; ward is real expedition defense and never stacks on reentry',()=>{
 const {g,p}=make(),r=g.room,old=p.boons.defense,base=combatBonuses(p).defense;
 p.hp=p.maxHp;p.mp=p.maxMp;at(g,p,r.rest.options[0],25);assert(!r.rest.choice);assert.match(r.rest.notice,/已滿/);
 at(g,p,r.rest.options[1],25);assert.equal(r.rest.choice,'ward');assert.equal(p.boons.defense,old+.10);assert(Math.abs(combatBonuses(p).defense-(base-.10))<1e-7);
 enter(g,p,'battle1');enter(g,p,'hall');at(g,p,r.rest.options[1],25);assert.equal(p.boons.defense,old+.10);
});
test('both rewards can be skipped without blocking the short path or auto-rewarding on entry',()=>{
 const {g,p}=make(),r=g.room,chest=g.chest,before=p.profile.materials,b=p.boons.defense;
 tick(g,20);assert(!r.rest.choice);assert(!chest.opened);
 for(let i=0;i<40&&g.graph.current==='hall';i++){setInput(g,p.id,{dx:1});tick(g);}
 assert.equal(g.graph.current,'battle2');assert(!r.rest.choice);assert(!chest.opened);assert.equal(p.profile.materials,before);assert.equal(p.boons.defense,b);
});
