import {solveRune} from './test-support/rune-solve.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame,addPlayer,step,setInput,freshProfile,continueStory} from './src/engine.mjs';
import {createDungeonGraph,mapModel,linksFor,graphProgress} from './src/dungeon-graph.mjs';
import {blocked,routeAround} from './src/dungeon.mjs';
const tick=(g,n=1)=>{for(let i=0;i<n;i++)step(g,.05)};
const at=(g,p,pos)=>{p.x=pos.x;p.y=pos.y;setInput(g,p.id,{});tick(g);};
const read=(g,p,id)=>{const o=g.graph.runeObjects.find(o=>o.id===id);assert(o,'missing rune '+id);p.x=o.x;p.y=o.y;setInput(g,p.id,{});tick(g,17);};
const unlock=(g,p)=>{solveRune(g,p);assert(g.graph.vaultUnlocked);};
const gate=(g,to)=>{const q=g.graph.gates.find(a=>a.to===to);assert(q,'missing gate to '+to+' in '+g.graph.current);return q};
const enter=(g,p,to)=>{const q=gate(g,to);at(g,p,q);assert.equal(g.graph.current,to);};
const clear=(g)=>{g.enemies.forEach(e=>e.hp=0);tick(g);assert.equal(g.phase,'passage')};
const make=(difficulty='normal',random=()=>.01,stage='forest')=>{
 const profile={...freshProfile(),level:32,clears:{forest:1,marsh:1,'forest:hard':1,'forest:nightmare':1}};
 const g=createGame(stage,false,true,random,{difficulty,advanced:true,graph:true}),p=addPlayer(g,'p','warrior',profile);g.discoveryPlan=null;tick(g);return {g,p};
};
test('fog of war exposes only visited nodes and adjacent silhouettes; secret edge is absent',()=>{
 const m=createDungeonGraph(5,[1,2,3,1],()=>.2),first=mapModel(m);
 assert.deepEqual(first.rooms.map(n=>n.id).sort(),['battle1','hall','vault']);
 assert(!first.links.some(e=>e.secret));assert.equal(first.rooms.find(r=>r.id==='vault').name,'未探索');
 m.nodes.hall.visited=true;const second=mapModel(m);assert(second.rooms.some(n=>n.id==='battle2'&&n.type==='unknown'));assert(!second.rooms.some(n=>n.id==='battle3'));
 for(const n of Object.keys(m.nodes))for(const link of linksFor(m,n))assert(linksFor(m,link.to).some(x=>x.to===n));
});
test('actual room transitions go both ways, preserve room loot and do not heal or respawn on re-entry',()=>{
 const {g,p}=make();assert.equal(g.graph.current,'battle1');assert.equal(g.graph.gates.length,0);clear(g);
 assert.equal(graphProgress(g.graph),1);const lock=gate(g,'vault');assert(lock.locked&&lock.sealGate);at(g,p,lock);assert.equal(g.graph.current,'battle1');assert.match(g.graph.notice,/古文封印/);
 enter(g,p,'hall');assert.equal(g.room.type,'corridor');read(g,p,'lexicon');const chest=g.chest;at(g,p,chest);assert(chest.opened);const stones=p.profile.materials;
 enter(g,p,'battle2');assert.equal(g.phase,'playing');assert.equal(g.graph.gates.length,0);clear(g);assert.equal(graphProgress(g.graph),2);const kills=p.profile.kills;
 read(g,p,'vaultClue');assert(g.graph.runeVault.seen);assert(!g.graph.vaultUnlocked);
 p.hp=80;p.mp=18;enter(g,p,'hall');assert.equal(g.chest.opened,true);at(g,p,g.chest);assert.equal(p.profile.kills,kills);assert(p.profile.materials>=stones);const after=p.profile.materials;
 enter(g,p,'battle1');assert.equal(g.phase,'passage');assert.equal(p.hp,80);assert.equal(p.mp,18);assert.equal(g.enemies.length,0);assert.equal(p.profile.materials,after);assert(gate(g,'vault').locked);unlock(g,p);assert(!gate(g,'vault').locked&&gate(g,'vault').sealGate);
});
test('vault reward and secret shortcut require deciphered runes and actual inspection, and remain permanently opened for this expedition',()=>{
 const {g,p}=make();clear(g);enter(g,p,'hall');read(g,p,'lexicon');enter(g,p,'battle2');clear(g);read(g,p,'vaultClue');
 assert(!linksFor(g.graph,'battle2').some(l=>l.to==='vault'));
 enter(g,p,'hall');enter(g,p,'battle1');unlock(g,p);enter(g,p,'vault');assert(g.graph.vaultUnlocked);assert(gate(g,'battle1').sealGate&&!gate(g,'battle1').locked);assert(!g.room.claimed);
 const before=p.profile.materials;at(g,p,g.room.object);assert(g.room.claimed);assert(p.profile.materials>before);assert(g.graph.crack);
 const reward=p.profile.materials;assert(!mapModel(g.graph).links.some(e=>e.secret));p.x=g.graph.crack.x;p.y=g.graph.crack.y;tick(g,25);
 assert(g.graph.edges.find(e=>e.secret).revealed);if(g.graph.current==='vault')enter(g,p,'battle2');assert.equal(g.graph.current,'battle2');assert.equal(g.phase,'passage');assert(mapModel(g.graph).links.some(e=>e.secret));
 enter(g,p,'vault');assert(g.room.claimed);at(g,p,g.room.object);assert.equal(p.profile.materials,reward);assert(!g.graph.crack);assert.equal(graphProgress(g.graph),2);
});
test('optional rooms preserve claim state; an elite side branch cannot award story victory or advance wave',()=>{
 const {g,p}=make('normal',()=>.99);clear(g);enter(g,p,'branch1a');assert.equal(g.room.type,'trap');const room=g.room;
 enter(g,p,'battle1');enter(g,p,'branch1a');assert.equal(g.room,room);assert(!g.room.claimed);
 enter(g,p,'battle1');enter(g,p,'hall');enter(g,p,'battle2');clear(g);enter(g,p,'branch2b');assert.equal(g.graph.nodes[g.graph.current].type,'elite');
 clear(g);assert.equal(g.wave,2);assert.equal(p.profile.wins,0);assert.equal(graphProgress(g.graph),2);const mat=p.profile.materials;enter(g,p,'battle2');enter(g,p,'branch2b');assert.equal(g.phase,'passage');assert.equal(g.enemies.length,0);assert.equal(p.profile.materials,mat);assert(g.challenge);
});
test('all eleven stage corridor gates on floor with a real path; main boss awards once even when revisited, continuation retains graph & difficulty',()=>{
 for(const stage of ['forest','marsh','ruins','temple','shrine','volcano','castle','moonprison','frost','astral','bloom']){
  const all=['forest','marsh','ruins','temple','shrine','volcano','castle','moonprison','frost','astral','bloom'],clears=Object.fromEntries(all.flatMap(n=>[[n,1],[n+':hard',1]]));const g=createGame(stage,false,true,()=>.01,{difficulty:'hard',advanced:true,graph:true}),p=addPlayer(g,'p','warrior',{...freshProfile(),level:32,clears});tick(g);g.discoveryPlan=null;assert.equal(g.phase,'playing');clear(g);enter(g,p,'hall');
  const [a,b]=g.graph.gates;for(const q of [a,b])assert(!blocked(q.x,q.y,g.walls,14));assert(routeAround(a.x,a.y,b.x,b.y,g.walls,14),'corridor blocked '+stage);
 }
 const {g,p}=make('hard');clear(g);enter(g,p,'hall');enter(g,p,'battle2');clear(g);
 for(let n=3;n<=5;n++){enter(g,p,'battle'+n);clear(g);}
 assert.equal(graphProgress(g.graph),5);assert.equal(p.profile.clears['forest:hard'],2);const wins=p.profile.wins,mat=p.profile.materials;
 enter(g,p,'battle4');enter(g,p,'battle5');assert.equal(p.profile.wins,wins);assert.equal(p.profile.materials,mat);assert.equal(g.portal.kind,'victory');
 at(g,p,g.portal);assert.equal(g.phase,'won');const next=continueStory(g,'p',()=>.01);assert.equal(next.difficulty,'hard');assert(next.graph);assert.equal(next.graph.current,'battle1');assert.equal(graphProgress(next.graph),0);
});
test('walking with live input can traverse the corridor in either direction without teleporting',()=>{
 const {g,p}=make();clear(g);enter(g,p,'hall');
 const walkTo=target=>{
  for(let i=0;i<700&&g.graph.current==='hall';i++){
   const next=routeAround(p.x,p.y,target.x,target.y,g.walls,14)||target,dx=next.x-p.x,dy=next.y-p.y,mag=Math.hypot(dx,dy);
   setInput(g,p.id,{dx:dx/(mag||1),dy:dy/(mag||1)});tick(g);
  }
 };
 walkTo(gate(g,'battle2'));assert.equal(g.graph.current,'battle2');clear(g);setInput(g,p.id,{});tick(g);enter(g,p,'hall');
 walkTo(gate(g,'battle1'));assert.equal(g.graph.current,'battle1');
});
test('treasure room entrance does not silently open chest; walking to it awards exactly once and keeps the receipt visible state',()=>{
 for(const [difficulty,stones] of [['normal',14],['hard',24]]){
  const {g,p}=make(difficulty,()=>.75);clear(g);
  const first=g.graph.nodes.branch1a;assert.equal(first.route,'treasure');
  const initialMaterials=p.profile.materials,initialItems=p.profile.inventory.length;p.potions=1;
  enter(g,p,'branch1a');assert.equal(g.room.type,'treasure');
  assert(Math.hypot(p.x-g.room.object.x,p.y-g.room.object.y)>42);
  tick(g,25);assert(!g.room.claimed);assert.equal(p.profile.materials,initialMaterials);assert.equal(p.profile.inventory.length,initialItems);assert.equal(p.potions,1);
  setInput(g,p.id,{dx:0,dy:1});for(let i=0;i<50&&!g.room.claimed;i++)tick(g);
  assert(g.room.claimed);setInput(g,p.id,{});assert.equal(p.profile.materials,initialMaterials+stones);assert.equal(p.profile.inventory.length,initialItems+1);assert.equal(p.potions,2);
  assert.match(g.room.rewardText,new RegExp('鍛造石 \\+'+stones));assert.match(g.room.rewardText,/稀有裝備.*藥水 \+1/);
  const receipt=g.room.rewardText;enter(g,p,'battle1');enter(g,p,'branch1a');
  assert(g.room.claimed);assert.equal(g.room.rewardText,receipt);at(g,p,g.room.object);assert.equal(p.profile.materials,initialMaterials+stones);assert.equal(p.profile.inventory.length,initialItems+1);assert.equal(p.potions,2);
 }
});
test('sanctuary on same north-entry route does not apply blessing upon entry or twice on return',()=>{
 const {g,p}=make('normal',()=>.65);clear(g);
 const first=g.graph.nodes.branch1a;assert.equal(first.route,'flame');
 enter(g,p,'branch1a');assert.equal(g.room.type,'sanctuary');tick(g,25);assert(!g.room.claimed);assert.equal(p.boons.cooldown,0);
 at(g,p,g.room.object);assert(g.room.claimed);assert.equal(p.boons.cooldown,.20);
 enter(g,p,'battle1');enter(g,p,'branch1a');assert(g.room.claimed);at(g,p,g.room.object);assert.equal(p.boons.cooldown,.20);
});
