import {solveRune} from './test-support/rune-solve.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame,addPlayer,step,setInput,freshProfile,applyRuneMechanism,runeConsole} from './src/engine.mjs';
import {attachGraphEvent,mapModel,graphProgress,linksFor} from './src/dungeon-graph.mjs';
import {graphEventPlan,graphEvents,HOLD_SECONDS} from './src/exploration.mjs';
const tick=(g,n=1)=>{for(let i=0;i<n;i++)step(g,.05)};
const at=(g,p,pos,n=1)=>{p.x=pos.x;p.y=pos.y;setInput(g,p.id,{});tick(g,n)};
const clear=g=>{g.enemies.forEach(e=>e.hp=0);tick(g);};
const enter=(g,p,to)=>{const q=g.graph.gates.find(a=>a.to===to);assert(q,'missing gate to '+to);at(g,p,q);assert.equal(g.graph.current,to);};
const hold=(g,p,o)=>at(g,p,o,Math.ceil(HOLD_SECONDS/.05)+2);
const option=(g,p,id)=>hold(g,p,g.room.options.find(o=>o.id===id));
function make(kind){
 const g=createGame('forest',false,true,()=>.01,{difficulty:'normal',advanced:true,graph:true}),p=addPlayer(g,'p','warrior',{...freshProfile(),level:15,materials:100});
 for(const n of Object.values(g.graph.nodes))if(n.type==='event')delete g.graph.nodes[n.id];g.graph.edges=g.graph.edges.filter(e=>!e.event);
 attachGraphEvent(g.graph,{kind,at:2},graphEvents[kind]);g.discoveryPlan=null;tick(g);clear(g);enter(g,p,'hall');if(kind==='puzzle')hold(g,p,g.graph.runeObjects.find(o=>o.id==='lexicon'));enter(g,p,'battle2');clear(g);
 assert.equal(graphProgress(g.graph),2);return {g,p};
}
test('one optional connected event per normal expedition; existing graph fog hides merchant before discovery',()=>{
 for(let i=0;i<5;i++){const plan=graphEventPlan(()=>i/5+.01,5);assert.equal(plan.kind,Object.keys(graphEvents)[i]);assert(plan.at>=2&&plan.at<5);}
 const {g,p}=make('shop'),m=g.graph;assert(!linksFor(m).some(e=>e.to==='event2'));assert(!mapModel(m).rooms.some(n=>n.id==='event2'));assert(m.eventClue);
 const clue=m.eventClue;at(g,p,{x:clue.x-50,y:clue.y},2);assert(!linksFor(m).some(e=>e.to==='event2'));hold(g,p,{x:clue.x-50,y:clue.y});
 assert(linksFor(m).some(e=>e.to==='event2'));assert(mapModel(m).rooms.some(n=>n.id==='event2'));assert(!m.eventClue);
 enter(g,p,'event2');assert(g.room.graphEvent);assert.equal(g.room.event,'shop');
 const stones=p.profile.materials,before=p.profile.inventory.length;option(g,p,'merchantGear');assert(g.room.claimed);assert.equal(p.profile.materials,stones-18);assert.equal(p.profile.inventory.length,before+1);
 enter(g,p,'battle2');enter(g,p,'event2');option(g,p,'merchantGear');assert.equal(p.profile.materials,stones-18);assert.equal(p.profile.inventory.length,before+1);
});
test('rescue requires following across connected rooms, clearing the destination and both reaching its safe point',()=>{
 const {g,p}=make('rescue');enter(g,p,'event2');const r=g.room,before=p.profile.materials;
 assert(!g.escort);at(g,p,{x:240,y:290},20);assert(!r.rescue.started);hold(g,p,r.npc);assert(r.rescue.started);assert.equal(g.escort.target,'battle3');
 const e=g.escort;assert.equal(e.room,'event2');assert(!e.safe);assert(!r.claimed);
 // Walking alone into the gate doesn't teleport the traveler across the map.
 const gate=g.graph.gates.find(q=>q.to==='battle2');at(g,p,gate);assert.equal(g.graph.current,'event2');assert(e.waiting);assert.equal(p.profile.materials,before);
 for(let i=0;i<160&&g.graph.current==='event2';i++)tick(g);
 assert.equal(g.graph.current,'battle2');assert.equal(e.room,'battle2');assert(Math.hypot(p.x-e.npc.x,p.y-e.npc.y)<100);assert(!e.safe);assert(!r.claimed);
 const next=g.graph.gates.find(q=>q.to==='battle3');at(g,p,next);for(let i=0;i<160&&g.graph.current==='battle2';i++)tick(g);
 assert.equal(g.graph.current,'battle3');assert.equal(e.room,'battle3');assert.equal(g.phase,'playing');assert(g.enemies.some(q=>q.kind==='boss'));assert(!e.safe);
 const rewardBefore=p.profile.materials;assert.equal(rewardBefore,before);p.inv=30;for(const q of g.enemies)q.frozen=30;
 at(g,p,{x:720,y:455},60);assert(!r.claimed);assert(!e.safe);assert.equal(p.profile.materials,before);
 clear(g);assert.equal(g.phase,'passage');assert(e.safe);assert(!r.claimed);const clearStones=p.profile.materials,items=p.profile.inventory.length;
 // Player reaches the safe point first; NPC must walk there too.
 e.npc.x=90;e.npc.y=100;at(g,p,e.safe);assert(!r.claimed);assert(!e.completed);
 for(let i=0;i<160&&!e.completed;i++)tick(g);
 assert(e.completed);assert(r.claimed);assert(g.graph.nodes.event2.cleared);assert.equal(p.profile.materials,clearStones+24);assert.equal(p.profile.inventory.length,items+1);
 enter(g,p,'battle2');enter(g,p,'event2');hold(g,p,r.npc);assert(r.claimed);assert.equal(p.profile.materials,clearStones+24);assert.equal(p.profile.inventory.length,items+1);
});
test('puzzle requires cross-room inscription, explicit nearby mechanism manipulation and no duplicate reward',()=>{
 const {g,p}=make('puzzle');const q=g.graph.runeEvent;
 enter(g,p,'event2');const r=g.room,before=p.profile.materials;
 at(g,p,r.chest);assert(!r.claimed);hold(g,p,r.console);assert(!q.solved);assert(!applyRuneMechanism(g,p.id,'room',{type:'confirm'}));assert(!runeConsole(g,p.id).ready);
 enter(g,p,'battle2');hold(g,p,g.graph.runeObjects.find(o=>o.id==='eventClueRune'));assert(q.seen);
 enter(g,p,'event2');hold(g,p,r.console);assert(runeConsole(g,p.id).ready);assert(applyRuneMechanism(g,p.id,'room',{type:'confirm'}));assert(!q.solved);
 solveRune(g,p,'room');at(g,p,r.chest);assert(r.claimed);assert.equal(p.profile.materials,before+18);
 enter(g,p,'battle2');enter(g,p,'event2');at(g,p,r.chest);assert.equal(p.profile.materials,before+18);
});
test('curse requires survivable explicit HP sacrifice, raises power, and is not repeatable',()=>{
 const {g,p}=make('curse');enter(g,p,'event2');const r=g.room;p.hp=Math.ceil(p.maxHp*.2);option(g,p,'curseTrial');assert(!r.claimed);assert(!g.eventCurse);
 p.hp=p.maxHp;const hp=p.hp,b=p.boons.damage;option(g,p,'curseTrial');assert(r.claimed);assert(g.eventCurse);assert.equal(p.hp,hp-Math.ceil(p.maxHp*.20));assert.equal(p.boons.damage,b+.15);
 enter(g,p,'battle2');enter(g,p,'event2');option(g,p,'curseTrial');assert.equal(p.hp,hp-Math.ceil(p.maxHp*.20));assert.equal(p.boons.damage,b+.15);
 enter(g,p,'battle2');enter(g,p,'battle3');const boss=g.enemies.find(e=>e.kind==='boss');assert(boss);
 const a=make('curse');enter(a.g,a.p,'battle3');const normal=a.g.enemies.find(e=>e.kind==='boss');assert(Math.abs(boss.maxHp-normal.maxHp*1.30)<=1.5);clear(g);assert.equal(p.profile.wins,1);
});
test('patrol actually moves, can leave before engagement, cannot re-award loot or advance story',()=>{
 const {g,p}=make('patrol');enter(g,p,'event2');const r=g.room,q=r.patrol,x=q.x;tick(g,10);assert(q.x>x);assert.equal(g.phase,'explore');assert(!q.engaged);
 enter(g,p,'battle2');enter(g,p,'event2');assert.equal(g.room,r);assert(!q.engaged);
 at(g,p,q);assert(q.engaged);assert.equal(g.phase,'playing');assert(g.enemies.some(e=>e.elite));const guard=g.enemies[0];assert(guard.patrolGuard);assert.equal(guard.patrolDistance,q.patrolDistance);p.x=850;p.y=530;p.inv=30;tick(g,15);assert(guard.patrolDistance>q.patrolDistance);assert.equal(g.graph.gates.length,0);assert.equal(p.profile.wins,0);
 clear(g);assert.equal(g.phase,'explore');assert(r.claimed);assert.equal(graphProgress(g.graph),2);assert.equal(p.profile.wins,0);
 const stones=p.profile.materials,items=p.profile.inventory.length;
 enter(g,p,'battle2');enter(g,p,'event2');tick(g,100);assert.equal(g.enemies.length,0);assert.equal(p.profile.materials,stones);assert.equal(p.profile.inventory.length,items);
 enter(g,p,'battle2');enter(g,p,'battle3');clear(g);assert.equal(p.profile.wins,1);
});
test('optional event can be ignored and story clear proceeds normally for all five types',()=>{
 for(const kind of Object.keys(graphEvents)){const {g,p}=make(kind);enter(g,p,'battle3');clear(g);assert.equal(p.profile.wins,1);assert.equal(g.graph.nodes.event2.visited,false);assert(!g.graph.eventClue);assert.equal(graphProgress(g.graph),3);}
});

test('curse cannot collect HP or buff retroactively after story boss has fallen',()=>{
 const {g,p}=make('curse');enter(g,p,'battle3');clear(g);const hp=p.hp,b=p.boons.damage;
 enter(g,p,'battle2');enter(g,p,'event2');option(g,p,'curseTrial');assert(!g.room.claimed);assert.match(g.room.notice,/首領已擊敗/);assert.equal(p.hp,hp);assert.equal(p.boons.damage,b);assert(!g.eventCurse);
});
test('existing secret detour and guardian altar remain available alongside graph events',()=>{
 for(const [roll,kind] of [[.1,'secret'],[.7,'altar']]){const g=createGame('forest',false,true,()=>roll,{difficulty:'normal',advanced:true,graph:true});assert.equal(g.discoveryPlan.kind,kind);assert(Object.values(g.graph.nodes).some(n=>n.type==='event'));}
 const g=createGame('forest',false,true,()=>.7,{difficulty:'normal',advanced:true,graph:true}),p=addPlayer(g,'p','warrior',{...freshProfile(),level:15});
 g.discoveryPlan={kind:'altar',at:1};tick(g);clear(g);assert(g.discovery);at(g,p,g.discovery);assert(g.detour);assert.equal(g.room.event,'altar');option(g,p,'altarBoss');assert.equal(g.room.type,'hiddenGuardian');assert(g.enemies[0].secretGuardian);
});

import {activeEscort,followEscort,prepareEscortSafe,escortNextRoom,escortCanFinish} from './src/escort.mjs';
import {roomGeometry,blocked,routeAround} from './src/dungeon.mjs';
test('escort destination is reachable and outside portals/obstacles in every combat arena',()=>{
 const stages=['forest','marsh','ruins','temple','shrine','volcano','castle','moonprison','frost','astral','bloom','toxin','pollen','roots','rose'];
 for(const stage of stages)for(let variant=0;variant<3;variant++){
  const walls=roomGeometry(stage,variant),p={x:390,y:520,hp:1},g={walls,graph:{current:'battle3',nodes:{battle3:{cleared:true}},gates:[{x:90,y:320},{x:870,y:320}]},portal:{x:480,y:90},enemies:[],escort:{room:'battle3',target:'battle3',npc:{x:390,y:520}}};
  prepareEscortSafe(g,p);const o=g.escort.safe;assert(o,stage);assert(!blocked(o.x,o.y,walls,38),stage);assert(routeAround(p.x,p.y,o.x,o.y,walls,14),stage);assert([...g.graph.gates,g.portal].every(q=>Math.hypot(q.x-o.x,q.y-o.y)>105));
  p.x=o.x;p.y=o.y;for(let k=0;k<300;k++){followEscort(g,p,.05);assert(!blocked(g.escort.npc.x,g.escort.npc.y,walls,12));if(escortCanFinish(g,p))break;}
  assert(escortCanFinish(g,p),stage+' '+variant);
 }
});
test('escort path points to real next gate, can return to source, and traveler waits in a detour',()=>{
 const {g,p}=make('rescue');enter(g,p,'event2');hold(g,p,g.room.npc);
 assert.equal(escortNextRoom(g),'battle2');const e=g.escort;
 g.detour={};const before={...e.npc};p.x=850;p.y=570;followEscort(g,p,.1);assert.deepEqual(e.npc,before);assert.equal(activeEscort(g),null);
 g.detour=null;const gate=g.graph.gates.find(q=>q.to==='battle2');at(g,p,gate);for(let i=0;i<160&&g.graph.current==='event2';i++)tick(g);
 assert.equal(escortNextRoom(g),'battle3');assert.equal(e.room,'battle2');assert(!e.completed);
 const back=g.graph.gates.find(q=>q.to==='event2');at(g,p,back);for(let i=0;i<160&&g.graph.current==='battle2';i++)tick(g);
 assert.equal(g.graph.current,'event2');assert.equal(e.room,'event2');assert.equal(escortNextRoom(g),'battle2');assert(g.room.rescue.started);
});
