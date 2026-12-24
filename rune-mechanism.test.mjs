import test from 'node:test';
import assert from 'node:assert/strict';
import {runeQuest,RUNE_WORDS,mechanismWords} from './src/rune-quest.mjs';
import {traceRuneBeam,manipulateRune,mechanismComplete} from './src/rune-mechanism.mjs';
import {createGame,addPlayer,step,setInput,applyRuneMechanism,runeConsole} from './src/engine.mjs';
import {solveRune} from './test-support/rune-solve.mjs';
test('each seeded mechanism is solvable and clues use the original lexicon; not just 3 cyclic orders',()=>{
 const unique=new Set(),kinds=new Set();
 for(let index=0;index<15;index++)for(let i=0;i<80;i++){
  const q=runeQuest(index,i/80),m=q.mechanism;unique.add(JSON.stringify(m.clues));kinds.add(m.kind);
  for(const w of mechanismWords(m))assert(RUNE_WORDS[w],w);
  if(m.kind==='beam'){assert.notEqual(traceRuneBeam(m.orient,m.gates).hit,m.target);const solutions=Array.from({length:32},(_,j)=>Array.from({length:5},(_,k)=>(j>>k)&1)).filter(a=>traceRuneBeam(a,m.gates).hit===m.target);assert(solutions.length>0);}
  if(m.kind==='mural'){assert(m.solution.every(w=>m.options.includes(w)));assert.equal(new Set(m.options).size,m.options.length);}
  if(m.kind==='resonance'){assert.equal(m.solution.length,2);assert(m.solution.includes(m.anchor));}
  if(m.fragment)assert(m.fragment.choices.includes(m.fragment.word[m.fragment.at]));
 }
 assert.equal(kinds.size,3);assert(unique.size>30);
});
test('mural must explicitly confirm correct socket placement; invalid input and duplicate reward rejected',()=>{
 const q=runeQuest(0,.6),m=q.mechanism;assert(!manipulateRune(q,{type:'confirm'}));q.seen=true;assert(!manipulateRune(q,{type:'slot',index:0,value:m.solution[0]},false));assert(!manipulateRune(q,{type:'slot',index:9,value:m.solution[0]}));assert(manipulateRune(q,{type:'confirm'}));assert(!q.solved);
 for(const [index,value] of m.solution.entries())assert(manipulateRune(q,{type:'slot',index,value}));
 assert(!q.solved);assert(mechanismComplete(m));assert(manipulateRune(q,{type:'confirm'}));assert(q.solved);assert(!manipulateRune(q,{type:'confirm'}));
});
test('beam follows actual cells to every destination; reversing a mirror changes path and reset preserves initial state',()=>{
 const gates=['SUN','MOON','STAR'];const hits=new Set(Array.from({length:32},(_,j)=>traceRuneBeam(Array.from({length:5},(_,k)=>(j>>k)&1),gates).hit));assert(gates.every(w=>hits.has(w)));
 let q;for(let i=0;i<100;i++){q=runeQuest(5,i/100);if(q.mechanism.kind==='beam')break;}
 q.seen=true;const m=q.mechanism,original=[...m.orient];assert(manipulateRune(q,{type:'rotate',index:0}));assert.notDeepEqual(m.orient,original);assert(manipulateRune(q,{type:'reset'}));assert.deepEqual(m.orient,original);
});
test('resonance has unique final switch state, wrong choices do not drain HP or reset other choices',()=>{
 let q;for(let i=0;i<100;i++){q=runeQuest(6,i/100);if(q.mechanism.kind==='resonance')break;}
 q.seen=true;const m=q.mechanism;for(const value of m.options)assert(manipulateRune(q,{type:'toggle',value}));assert(manipulateRune(q,{type:'confirm'}));assert(!q.solved);assert.equal(m.active.length,4);
 for(const value of m.options)if(!m.solution.includes(value))assert(manipulateRune(q,{type:'toggle',value}));assert(manipulateRune(q,{type:'confirm'}));assert(q.solved);
});
test('third-chapter fragment cannot solve board or restore before both clues; correct restoration still not victory',()=>{
 const q=runeQuest(11,.3),m=q.mechanism,f=m.fragment;assert(f);assert(!manipulateRune(q,{type:'fragment',value:f.word[f.at]}));q.seen=true;
 assert(!manipulateRune(q,{type:'toggle',value:'SUN'}));assert(manipulateRune(q,{type:'fragment',value:f.choices.find(c=>c!==f.word[f.at])}));assert(manipulateRune(q,{type:'confirm'}));assert(!f.restored);
 assert(manipulateRune(q,{type:'fragment',value:f.word[f.at]}));assert(manipulateRune(q,{type:'confirm'}));assert(f.restored);assert(!q.solved);
});
test('console is inaccessible in combat, far away or prior to clues; walking and room re-entry retain partial board',()=>{
 const g=createGame('forest',false,true,()=>.1,{difficulty:'normal',advanced:true,graph:true}),p=addPlayer(g,'p','warrior');const tick=(n=1)=>{for(let i=0;i<n;i++)step(g,.05)};
 const at=(o,n=1)=>{p.x=o.x;p.y=o.y;setInput(g,p.id,{});tick(n);};
 const enter=id=>{at(g.graph.gates.find(o=>o.to===id));assert.equal(g.graph.current,id);};
 const clear=()=>{g.enemies.forEach(e=>e.hp=0);tick();};
 tick();assert.equal(runeConsole(g,p.id),null);g.discoveryPlan=null;clear();
 const con=g.graph.runeObjects.find(o=>o.kind==='mechanism');assert(con);at(con,30);assert(!g.graph.vaultUnlocked);assert(!applyRuneMechanism(g,p.id,'vault',{type:'confirm'}));
 enter('hall');at(g.graph.runeObjects.find(o=>o.id==='lexicon'),17);enter('battle2');clear();at(g.graph.runeObjects.find(o=>o.id==='vaultClue'),17);enter('hall');enter('battle1');
 assert(!applyRuneMechanism(g,p.id,'vault',{type:'confirm'}));
 const c=runeConsole(g,p.id);at(c.o);const hp=p.hp,mp=p.mp;assert(applyRuneMechanism(g,p.id,'vault',{type:'slot',index:0,value:c.q.mechanism.solution[0]}));assert(!g.graph.vaultUnlocked);
 enter('hall');enter('battle1');assert.equal(g.graph.runeVault.mechanism.slots[0],c.q.mechanism.solution[0]);assert.equal(p.hp,hp);assert.equal(p.mp,mp);solveRune(g,p);assert(g.graph.vaultUnlocked);
});
