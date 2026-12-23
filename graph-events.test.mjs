import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame,addPlayer,step,setInput,freshProfile} from './src/engine.mjs';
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
 attachGraphEvent(g.graph,{kind,at:2},graphEvents[kind]);g.discoveryPlan=null;tick(g);clear(g);enter(g,p,'hall');enter(g,p,'battle2');clear(g);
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
test('rescue is a physical two-point escort with reward only when both traveler and player arrive',()=>{
 const {g,p}=make('rescue');enter(g,p,'event2');const r=g.room,before=p.profile.materials;
 at(g,p,r.rescue.points[0],10);assert.equal(r.rescue.progress,0);assert(!r.rescue.started);hold(g,p,r.npc);assert(r.rescue.started);
 for(const target of r.rescue.points){at(g,p,target,1);assert(!r.claimed);tick(g,100);}
 assert.equal(r.rescue.progress,2);assert(r.claimed);assert.equal(p.profile.materials,before+16);const items=p.profile.inventory.length;
 enter(g,p,'battle2');enter(g,p,'event2');tick(g,100);assert(g.room.claimed);assert.equal(p.profile.materials,before+16);assert.equal(p.profile.inventory.length,items);
});
test('puzzle requires physical order, resets on mistakes and locks chest until correct',()=>{
 const {g,p}=make('puzzle');enter(g,p,'event2');const r=g.room,q=r.puzzle,before=p.profile.materials,stone=id=>q.stones.find(s=>s.id===id);
 at(g,p,r.chest);assert(!r.claimed);at(g,p,stone('leaf'));assert.equal(q.progress,0);at(g,p,stone('sun'));assert.equal(q.progress,1);at(g,p,stone('moon'));assert.equal(q.progress,0);
 at(g,p,stone('sun'));at(g,p,stone('leaf'));at(g,p,stone('moon'));assert.equal(q.progress,3);at(g,p,r.chest);assert(r.claimed);assert.equal(p.profile.materials,before+18);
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
 at(g,p,q);assert(q.engaged);assert.equal(g.phase,'playing');assert(g.enemies.some(e=>e.elite));assert.equal(g.graph.gates.length,0);assert.equal(p.profile.wins,0);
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
