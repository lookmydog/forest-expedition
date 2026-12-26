import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame,addPlayer,step,setInput,freshProfile} from './src/engine.mjs';
import {graphProgress,linksFor, mapModel} from './src/dungeon-graph.mjs';
import {OBJECTIVE_HOLD,OBJECTIVES,objectiveTarget,objectiveText,BOSS_WEAKEN_FACTOR} from './src/dungeon-objectives.mjs';
const tick=(g,n=1)=>{for(let i=0;i<n;i++)step(g,.05)};
const at=(g,p,o,n=1)=>{Object.assign(p,{x:o.x,y:o.y});setInput(g,p.id,{});tick(g,n)};
const clear=g=>{g.enemies.forEach(e=>e.hp=0);tick(g);if(g.enemies.some(e=>e.mushroomChild)){g.enemies.forEach(e=>e.hp=0);tick(g);}};
const enter=(g,p,to)=>{const q=g.graph.gates.find(a=>a.to===to);assert(q,'missing gate '+to);at(g,p,q);assert.equal(g.graph.current,to);};
const hold=(g,p,o)=>at(g,p,o,Math.ceil(OBJECTIVE_HOLD/.05)+2);
function make(kind){
 const roll=(Object.keys(OBJECTIVES).indexOf(kind)+.1)/3;
 const g=createGame('marsh',false,true,()=>roll,{difficulty:'normal',graph:true,advanced:true});
 const p=addPlayer(g,'p','warrior',{...freshProfile(),clears:{forest:1},level:12,materials:0});
 g.discoveryPlan=null;
 tick(g);clear(g);assert.equal(graphProgress(g.graph),1);
 assert.equal(g.graph.nodes.objective1.route,kind);
 enter(g,p,'objective1');assert.equal(g.phase,'explore');assert.equal(g.room.objective.status,'ready');
 return {g,p};
}
test('stage 1 stays introductory, later maps get exactly one optional additional distinct room; route not required',()=>{
 for(const d of ['normal','hard','nightmare','abyss']){
  const a=createGame('forest',false,true,()=>.4,{difficulty:d,graph:true});assert(!a.graph.nodes.objective1);
  for(const k of Object.keys(OBJECTIVES)){
   const b=createGame('marsh',false,true,()=>(Object.keys(OBJECTIVES).indexOf(k)+.1)/3,{difficulty:d,graph:true});
   assert.equal(b.graph.nodes.objective1.route,k);
   assert.equal(linksFor(b.graph,'objective1').length,1);
   assert.equal(linksFor(b.graph,'battle1').filter(e=>e.to==='objective1').length,1);
   assert(mapModel(b.graph).rooms.some(n=>n.id==='objective1'));
  }
 }
 const {g,p}=make('ritualGuard');enter(g,p,'battle1');enter(g,p,'hall');enter(g,p,'battle2');clear(g);enter(g,p,'battle3');clear(g);
 assert.equal(p.profile.wins,1);assert(!g.graph.nodes.objective1.cleared);
});
test('protect the altar through two separate waves; actual enemy strike damages altar and standing nearby diverts target',()=>{
 const {g,p}=make('ritualGuard'),r=g.room,q=r.objective,before=p.profile.materials,items=p.profile.inventory.length,kills=p.profile.kills;
 at(g,p,q.trigger,1);assert.equal(q.status,'ready');hold(g,p,q.trigger);assert.equal(q.status,'active');assert.equal(g.enemies.length,2);assert.equal(g.graph.gates.length,0);
 for(const e of g.enemies)assert(Math.hypot(p.x-e.x,p.y-e.y)>=190);
 const enemy=g.enemies[0];p.x=850;p.y=530;p.inv=20;assert.equal(objectiveTarget(g,enemy,[p]),q);
 p.x=enemy.x+20;p.y=enemy.y;assert.equal(objectiveTarget(g,enemy,[p]),null);
 p.x=850;p.y=530;enemy.telegraph={x:q.x,y:q.y,radius:90,remaining:.01,pattern:'石像重擊'};tick(g);assert.equal(q.hp,93);
 assert.match(objectiveText(g),/祭壇 93\/100/);
 clear(g);assert.equal(q.wave,2);assert.equal(g.enemies.length,3);assert.equal(g.phase,'playing');assert.equal(p.profile.materials,before);
 clear(g);assert.equal(g.phase,'explore');assert.equal(q.status,'success');assert.equal(r.claimed,true);assert.equal(p.profile.materials,before+22);assert.equal(p.profile.inventory.length,items+1);assert.equal(p.profile.kills,kills);assert.equal(graphProgress(g.graph),1);
 enter(g,p,'battle1');enter(g,p,'objective1');hold(g,p,q.trigger);assert.equal(p.profile.materials,before+22);assert.equal(g.enemies.length,0);
});
test('altar failure ends only the optional room, pays no rewards, and cannot restart when returning',()=>{
 const {g,p}=make('ritualGuard'),q=g.room.objective,before=p.profile.materials;hold(g,p,q.trigger);
 q.hp=1;p.inv=20;p.x=850;p.y=530;g.enemies[0].telegraph={x:q.x,y:q.y,radius:100,remaining:.01,pattern:'石像重擊'};tick(g);
 assert.equal(q.status,'failed');assert.equal(g.phase,'explore');assert(g.graph.nodes.objective1.failed);assert(!g.graph.nodes.objective1.cleared);assert.equal(p.profile.materials,before);
 enter(g,p,'battle1');enter(g,p,'objective1');hold(g,p,q.trigger);assert.equal(q.status,'failed');assert(!g.enemies.length);assert(!g.graph.nodes.objective1.cleared);
});
test('summoning nest really accepts attack damage, cap three reinforcements, no reward until remaining guards cleared',()=>{
 const {g,p}=make('summoningNest'),q=g.room.objective,before=p.profile.materials;hold(g,p,q.trigger);
 const nest=g.enemies.find(e=>e.objectiveKind==='summoningNest');assert(nest);p.inv=999;
 p.x=nest.x;p.y=nest.y+50;setInput(g,p.id,{action:'attack',aimX:nest.x,aimY:nest.y});tick(g);assert(nest.hp<nest.maxHp&&nest.hp>0);
 g.enemies.filter(e=>!e.ritualAnchor).forEach(e=>e.frozen=999);p.x=850;p.y=530;
 tick(g,420);assert.equal(q.summoned,3);assert.equal(g.enemies.length,6);assert.equal(p.profile.materials,before);
 nest.hp=0;tick(g);assert.equal(g.phase,'playing');assert.equal(g.enemies.length,5);tick(g,150);assert.equal(q.summoned,3);
 clear(g);assert.equal(g.phase,'explore');assert.equal(q.status,'success');assert.equal(p.profile.materials,before+22);
});
test('defeating a weakening seal and its guards reduces only the unspawned main boss by 15%',()=>{
 const a=make('weakeningSeal'),q=a.g.room.objective;hold(a.g,a.p,q.trigger);
 const seal=a.g.enemies.find(e=>e.objectiveKind==='weakeningSeal');seal.hp=0;tick(a.g);
 assert(!a.g.bossWeakened);clear(a.g);assert(a.g.bossWeakened);
 const b=make('weakeningSeal');
 for(const {g,p} of [a,b]){
  enter(g,p,'battle1');enter(g,p,'hall');enter(g,p,'battle2');clear(g);enter(g,p,'battle3');
 }
 const bossA=a.g.enemies.find(e=>e.kind==='boss'),bossB=b.g.enemies.find(e=>e.kind==='boss');
 assert.equal(bossA.maxHp,Math.round(bossB.maxHp*BOSS_WEAKEN_FACTOR));
 assert.deepEqual(a.g.enemies.filter(e=>e.kind!=='boss').map(e=>e.maxHp),b.g.enemies.filter(e=>e.kind!=='boss').map(e=>e.maxHp));
 // A resolved room never creates a duplicate objective reward and after boss
 // completion the unstarted seal in the second game cannot activate.
 clear(b.g);enter(b.g,b.p,'battle2');enter(b.g,b.p,'hall');enter(b.g,b.p,'battle1');enter(b.g,b.p,'objective1');
 hold(b.g,b.p,b.g.room.objective.trigger);assert.equal(b.g.phase,'explore');assert.match(b.g.room.notice,/首領已擊敗/);assert(!b.g.bossWeakened);
});
