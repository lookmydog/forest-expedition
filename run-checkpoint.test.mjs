import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame,addPlayer,step,setInput,freshProfile,applyRuneMechanism,runeConsole} from './src/engine.mjs';
import {profileKey} from './src/save.mjs';
import {attachGraphEvent} from './src/dungeon-graph.mjs';
import {graphEvents} from './src/exploration.mjs';
import {RUN_CHECKPOINT_KEY,isActiveRun,makeRunCheckpoint,parseRunCheckpoint,readRunCheckpoint,writeRunCheckpoint,discardRunCheckpoint,restoreRunCheckpoint} from './src/run-checkpoint.mjs';
const storage=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)}};
const tick=(g,n=1)=>{for(let i=0;i<n;i++)step(g,.05)};
const make=(random=()=>.01,job='warrior')=>{const g=createGame('forest',false,true,random,{difficulty:'normal',advanced:true,variation:true,graph:true}),p=addPlayer(g,'solo',job,freshProfile());g.discoveryPlan=null;tick(g);return {g,p}};
const clear=g=>{g.enemies.forEach(e=>e.hp=0);tick(g);assert.equal(g.phase,'passage')};
const at=(g,p,o,n=1)=>{p.x=o.x;p.y=o.y;setInput(g,'solo',{});tick(g,n)};
const enter=(g,p,node)=>{const q=g.graph.gates.find(q=>q.to===node);assert(q);at(g,p,q);assert.equal(g.graph.current,node)};
const save=(st,g,owner='a')=>{assert(writeRunCheckpoint(st,g,owner).ok);st.setItem(profileKey(g.players[0].job),JSON.stringify(g.players[0].profile));const r=readRunCheckpoint(st);assert.equal(r.status,'ready');return restoreRunCheckpoint(r.record)};
test('actual graph checkpoint preserves cleared rooms, claimed corridor chest, run boon, health and MP on reload',()=>{
 const {g,p}=make(),st=storage();clear(g);enter(g,p,'hall');
 at(g,p,g.chest);assert(g.chest.opened);const mat=p.profile.materials;enter(g,p,'battle2');clear(g);p.hp=50;p.mp=11;p.potions=1;p.boons.defense=.1;
 const restored=save(st,g),q=restored.players[0];assert.equal(restored.graph.current,'battle2');assert.equal(q.hp,50);assert.equal(q.mp,11);assert.equal(q.potions,1);assert.equal(q.boons.defense,.1);assert.deepEqual(restored.variation,g.variation);
 enter(restored,q,'hall');assert(restored.chest.opened);at(restored,q,restored.chest);assert.equal(q.profile.materials,mat);
 enter(restored,q,'battle1');assert.equal(restored.enemies.length,0);assert.equal(restored.phase,'passage');assert.equal(q.hp,50);
});
test('combat checkpoint keeps enemy HP, cooldown, telegraph, projectile and player location without replaying queued input',()=>{
 const {g,p}=make();const st=storage(),e=g.enemies[0];e.hp=31;e.telegraph={x:e.x,y:e.y,radius:60,remaining:.9,pattern:'震地'};p.cooldowns.skill=2.3;p.x=400;p.y=510;p.hp=60;p.mp=30;g.projectiles=[{x:300,y:200,vx:1,vy:2,type:'arrow',owner:p.id,ttl:.4}];
 setInput(g,'solo',{dx:1,dy:0,action:'attack'});const restored=save(st,g),q=restored.players[0];assert.equal(restored.enemies[0].hp,31);assert.equal(restored.enemies[0].telegraph.remaining,.9);assert.equal(q.cooldowns.skill,2.3);assert.deepEqual(restored.projectiles,g.projectiles);assert.equal(q.x,p.x);assert.equal(q.hp,p.hp);
 // Input is held outside the serialized game, so resume starts neutral.
 restored.projectiles=[];tick(restored);assert.equal(q.x,400);assert.equal(q.cooldowns.attack,0);
});
test('interrupted two-key write resumes new rewards; a different profile must not replace newer progress',()=>{
 const {g,p}=make(),st=storage();st.setItem(profileKey('warrior'),JSON.stringify(freshProfile()));p.profile.materials=12;
 assert(writeRunCheckpoint(st,g,'a').ok);let r=readRunCheckpoint(st);assert.equal(r.status,'ready');assert.equal(r.record.state.players[0].profile.materials,12);
 st.setItem(profileKey('warrior'),JSON.stringify({...freshProfile(),materials:99}));assert.equal(readRunCheckpoint(st).status,'stale');assert.equal(writeRunCheckpoint(st,g,'a').reason,'stale');
});
test('explicit other tab claim prevents older run writer or stale terminal clearing',()=>{
 const {g}=make(),st=storage();assert(writeRunCheckpoint(st,g,'first').ok);
 assert.equal(writeRunCheckpoint(st,g,'second').reason,'owner');assert(writeRunCheckpoint(st,g,'second',{claim:true}).ok);assert.equal(writeRunCheckpoint(st,g,'first').reason,'owner');assert(!discardRunCheckpoint(st,'first'));
 assert(discardRunCheckpoint(st,'second'));assert.equal(readRunCheckpoint(st).status,'empty');
});
test('corruption, incompatible data, LAN, training and finished state cannot be restored or saved',()=>{
 const {g}=make(),st=storage(),raw=makeRunCheckpoint(g,null,'a');assert(parseRunCheckpoint(raw));st.setItem(RUN_CHECKPOINT_KEY,raw.slice(0,-2));assert.equal(readRunCheckpoint(st).status,'invalid');
 for(const patch of [{training:true},{party:true},{camp:true},{phase:'won'},{phase:'lost'},{phase:'retreated'},{fenrirLab:true},{fenrirBossPreview:true}])assert(!isActiveRun({...g,...patch}));
 assert.equal(makeRunCheckpoint({...g,phase:'lost'},null,'a'),null);assert(discardRunCheckpoint(st));assert.equal(readRunCheckpoint(st).status,'empty');
});
test('reloaded rune event uses canonical shared puzzle; visiting prior room does not reset progress',()=>{
 const {g,p}=make();clear(g);enter(g,p,'hall');enter(g,p,'battle2');clear(g);
 // Test actual event graph with deterministic fixture and engine traversal.
 g.graph.edges=g.graph.edges.filter(e=>!e.event);delete g.graph.nodes.event2;attachGraphEvent(g.graph,{kind:'puzzle',at:2},graphEvents.puzzle);
 enter(g,p,'hall');enter(g,p,'battle2');g.graph.runeLexicon=true;g.graph.runeEvent.seen=true;
 enter(g,p,'event2');const st=storage(),restored=save(st,g),q=restored.players[0];assert.equal(restored.room.puzzle,restored.graph.runeEvent);assert(restored.room.puzzle.seen);
 at(restored,q,restored.room.console);assert(runeConsole(restored,'solo').ready);applyRuneMechanism(restored,'solo','room',{type:'confirm'});
 enter(restored,q,'battle2');enter(restored,q,'event2');assert.equal(restored.room.puzzle,restored.graph.runeEvent);
});
test('a former owner cannot recreate a deliberately discarded checkpoint',()=>{
 const {g}=make(),st=storage();assert(writeRunCheckpoint(st,g,'a').ok);assert(discardRunCheckpoint(st));
 assert.equal(writeRunCheckpoint(st,g,'a',{requireOwned:true}).reason,'owner');assert.equal(readRunCheckpoint(st).status,'empty');
});
test('optional new dungeon objective can be checkpointed mid-wave and resumes with identical objective state',()=>{
 const profile={...freshProfile(),level:12,clears:{forest:1}};
 const g=createGame('marsh',false,true,()=>.01,{advanced:true,variation:true,difficulty:'normal',graph:true}),p=addPlayer(g,'solo','warrior',profile);g.discoveryPlan=null;tick(g);clear(g);enter(g,p,'objective1');
 at(g,p,g.room.objective.trigger,20);assert.equal(g.phase,'playing');assert.equal(g.room.objective.status,'active');g.room.objective.hp=73;
 const restored=save(storage(),g);assert.deepEqual(restored.room.objective,g.room.objective);assert.deepEqual(restored.enemies,g.enemies);assert.equal(restored.graph.current,'objective1');
});
