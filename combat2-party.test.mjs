import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame,addPlayer,configurePartyCombat,step,setInput,stages,removePlayer} from './src/engine.mjs';
import {linksFor} from './src/dungeon-graph.mjs';
import {partyPublicState,acceptInputSequence} from './src/party-transport.mjs';
import {addMoonMarks,moonCount,consumeMoonMarks} from './src/moon-marks.mjs';
import {DIFFICULTY_IDS,difficultyKey} from './src/difficulty.mjs';
const base={level:60,points:59,clears:Object.fromEntries(stages.flatMap(s=>DIFFICULTY_IDS.map(d=>[difficultyKey(s.id,d),1])))};
const dt=.05;
function nextDoor(g){
 const m=g.graph;let q=[{id:m.current,first:null}],seen=new Set([m.current]);
 for(let i=0;i<q.length;i++){const c=q[i];if(m.nodes[c.id].type==='boss')return g.graph.gates.find(x=>x.to===c.first&&!x.locked);
  for(const l of linksFor(m,c.id)){if(l.locked||seen.has(l.to))continue;const node=m.nodes[l.to];if(!['battle','boss','corridor'].includes(node.type))continue;seen.add(l.to);q.push({id:l.to,first:c.first||l.to});}}
 return null;
}
test('public snapshots redact all inventories and deduplicate inputs; solo-level sync does not touch saved data',()=>{
 const g=createGame('forest',false,true,()=>.1,{party:true,partyKit:true,partyLinks:true});const p=addPlayer(g,'p','mage',{...base,inventory:[{id:'private-secret-item',rarity:3,slot:'weapon'}]}),q=addPlayer(g,'q','cat',base);configurePartyCombat(g,6);assert.equal(g.partySize,2);assert.equal(p.profile.level,60);assert.equal(p.syncCap,6);
 const state=partyPublicState(g);assert(!JSON.stringify(state).includes('private-secret-item'));assert.deepEqual(Object.keys(state.players[0].profile).sort(),['level','specialty']);const u={};assert(acceptInputSequence(u,1));assert(!acceptInputSequence(u,1));assert(!acceptInputSequence(u,-1));assert(acceptInputSequence(u,2));
 addMoonMarks(q,p,3,3);const second={id:'other',classKit:true};addMoonMarks(q,second,2,3);assert.equal(moonCount(q,p),3);assert.equal(moonCount(q,second),2);assert.equal(consumeMoonMarks(q,p),3);assert.equal(moonCount(q,second),2);
});
for(const s of stages)test('team graph route: '+s.name+' both players move as one, cannot leave partner or duplicate clear',()=>{
 const g=createGame(s.id,false,true,()=>.1,{party:true,partyKit:true,partyLinks:true,difficulty:'normal',advanced:true,graph:true});const p=addPlayer(g,'p','warrior',base),q=addPlayer(g,'q','flower',base);configurePartyCombat(g,60);step(g,dt);
 let previousWins=p.profile.wins,loops=0,blockedChecked=false;
 while(g.phase!=='won'&&loops++<60){
  if(g.phase==='playing'){g.enemies.forEach(e=>e.hp=0);step(g,dt);continue;}
  if(g.portal?.kind==='victory'){const door=g.portal;Object.assign(p,{x:door.x,y:door.y});Object.assign(q,{x:door.x+10,y:door.y});step(g,dt);break;}
  const door=nextDoor(g);assert(door,JSON.stringify({s:s.id,room:g.graph.current,phase:g.phase,gates:g.graph.gates}));const current=g.graph.current;
  if(!blockedChecked){Object.assign(p,{x:door.x,y:door.y});Object.assign(q,{x:480,y:570});step(g,dt);assert.equal(g.graph.current,current);blockedChecked=true;}
  Object.assign(p,{x:door.x,y:door.y});Object.assign(q,{x:door.x+10,y:door.y});setInput(g,p.id,{});setInput(g,q.id,{});step(g,dt);
  // safe entry guard rearms when the group is neutral after arrival.
  if(g.graph.current!==current){setInput(g,p.id,{});setInput(g,q.id,{});if(g.phase!=='playing')step(g,dt);}
 }
 assert.equal(g.phase,'won',JSON.stringify({s:s.id,room:g.graph.current,phase:g.phase,loops}));assert.equal(p.profile.wins,previousWins+1);assert.equal(q.profile.wins,previousWins+1);step(g,dt);assert.equal(p.profile.wins,previousWins+1);assert.equal(q.profile.wins,previousWins+1);
});
test('network visual interpolation does not mutate authoritative actors, reset on room transition',async()=>{
 const {createPartyInterpolation}=await import('./src/party-interpolation.mjs'),a={id:'x',x:100,y:100,hp:100,walk:1},g={runId:'r',wave:1,phase:'playing',players:[a],enemies:[]},v=createPartyInterpolation();v.receive(g,0);a.x=110;v.receive(g,50);assert(v.sample(a,50).x<110);assert.equal(v.sample(a,150).x,110);assert(v.sample(a,75,true).x>110);assert.equal(a.x,110);g.wave=2;a.x=500;v.receive(g,160);assert.equal(v.sample(a,160).x,500);
});
test('two-player rune lexicon, shared puzzle ownership, solution and gate do not duplicate rewards',async()=>{
 const {runeConsole,applyRuneMechanism}=await import('./src/engine.mjs');const {solveRune}=await import('./test-support/rune-solve.mjs');
 const g=createGame('forest',false,true,()=>.1,{party:true,partyKit:true,partyLinks:true,difficulty:'normal',advanced:true,graph:true}),p=addPlayer(g,'p','mage',base),q=addPlayer(g,'q','cat',base);
 const tick=(n=1)=>{for(let i=0;i<n;i++)step(g,.05)},at=(o,n=1)=>{Object.assign(p,{x:o.x,y:o.y});Object.assign(q,{x:o.x+8,y:o.y});setInput(g,p.id,{});setInput(g,q.id,{});tick(n);},enter=id=>{const o=g.graph.gates.find(o=>o.to===id);assert(o);at(o);assert.equal(g.graph.current,id);tick();},clear=()=>{g.enemies.forEach(e=>e.hp=0);tick();};tick();g.discoveryPlan=null;clear();
 assert(!runeConsole(g,p.id)?.ready);enter('hall');at(g.graph.runeObjects.find(o=>o.id==='lexicon'),20);assert(p.profile.runeLetters.length>0);assert.equal(p.profile.runeLetters,q.profile.runeLetters);enter('battle2');clear();at(g.graph.runeObjects.find(o=>o.id==='vaultClue'),20);enter('hall');enter('battle1');const c=runeConsole(g,p.id);at(c.o);assert(runeConsole(g,p.id).ready);assert(applyRuneMechanism(g,p.id,'vault',{type:'slot',index:0,value:c.q.mechanism.solution[0]}));assert(!applyRuneMechanism(g,q.id,'vault',{type:'slot',index:0,value:c.q.mechanism.solution[0]}));solveRune(g,p);assert(g.graph.vaultUnlocked);assert(!applyRuneMechanism(g,q.id,'vault',{type:'confirm'}));
});
