import test from 'node:test';
import assert from 'node:assert/strict';
import {runeQuest,readingLetters,cleanLetters,learnLetters,activateRune,holdRune,transcript,ALPHABET} from './src/rune-quest.mjs';
import {freshProfile,sanitizeProfile,withRosterUnlocks,createGame,addPlayer,step,setInput,stages} from './src/engine.mjs';
import {makeBackup,parseBackup} from './src/save.mjs';
import {blocked,routeAround} from './src/dungeon.mjs';
import fs from 'node:fs';

test('all 26 original alphabet glyphs unique, same lookup as designed',()=>{
 const d=JSON.parse(fs.readFileSync(new URL('./src/rune-glyphs.json',import.meta.url)));
 assert.equal(Object.keys(d.glyphs).join(''),ALPHABET);assert.equal(new Set(Object.values(d.glyphs).map(g=>g.d)).size,26);
});
test('chapter 1 one word, chapter 2 two, chapter 3 three; complete letters attainable without randomness',()=>{
 let letters='';for(let i=0;i<15;i++){const q=runeQuest(i,.67);assert.equal(q.order.length,i<4?1:i<10?2:3);assert.equal(new Set(q.order).size,q.order.length);assert(q.order.every(w=>q.choices.includes(w)));letters=cleanLetters(letters+readingLetters(i,[q]));}
 assert.equal(letters,ALPHABET);assert(readingLetters(0,[runeQuest()]).length<=4);
});
test('reading required, wrong order resets without penalty, successful sequence cannot repeat',()=>{
 const q=runeQuest(10,.7);assert(!activateRune(q,q.order[0]));q.seen=true;assert(!activateRune(q,q.order[0],false));assert.equal(q.progress,0);
 activateRune(q,q.order[0]);assert.equal(q.progress,1);activateRune(q,q.order[0]);assert.equal(q.progress,0);
 for(const w of q.order)activateRune(q,w);assert(q.solved);assert.equal(q.progress,3);assert(!activateRune(q,q.order[0]));
});
test('hold must be deliberate, one activation per stationary visit',()=>{
 const q={},o={id:'SUN',x:10,y:10},p={x:10,y:10};
 assert.equal(holdRune(q,p,[o],.4),null);assert.equal(holdRune(q,p,[o],.4,false),null);assert.equal(holdRune(q,p,[o],.4),null);assert.equal(holdRune(q,p,[o],.4),o);assert.equal(holdRune(q,p,[o],1),null);
});
test('letters survive normal save, backup/restore and can be inherited by another class',()=>{
 const p=freshProfile();learnLetters(p,'MOON');learnLetters(p,'SUN');assert.equal(p.runeLetters,'MNOSU');assert.equal(sanitizeProfile({runeLetters:'ZZ1A漢A'},'warrior').runeLetters,'AZ');
 const b=parseBackup(makeBackup({warrior:p}));assert.equal(b.profiles.warrior.runeLetters,p.runeLetters);assert.equal(withRosterUnlocks(freshProfile(),b.profiles).runeLetters,p.runeLetters);
 assert.equal(transcript('MOON','MON'),'MOON');assert.equal(transcript('MOON','ON'),'？OON');
});
test('every stage has safe reachable quest props and main boss route remains unlocked',()=>{
 const clears=Object.fromEntries(stages.flatMap(s=>[[s.id,1],[s.id+':hard',1]]));
 for(const stage of stages)for(const difficulty of ['normal','hard']){
  const g=createGame(stage.id,false,true,()=>.65,{difficulty,advanced:true,graph:true}),p=addPlayer(g,'p','warrior',{...freshProfile(),level:60,clears});
  g.discoveryPlan=null;const tick=(n=1)=>{for(let i=0;i<n;i++)step(g,.05);};const at=(o,n=1)=>{p.x=o.x;p.y=o.y;setInput(g,p.id,{});tick(n);};
  const clear=()=>{g.enemies.forEach(e=>e.hp=0);tick();};const enter=id=>{const gate=g.graph.gates.find(o=>o.to===id);assert(gate&&!gate.locked);at(gate);assert.equal(g.graph.current,id);};
  const check=()=>{for(const o of g.graph.runeObjects){assert(!blocked(o.x,o.y,g.walls,18),stage.id);assert(g.graph.gates.every(gate=>Math.hypot(o.x-gate.x,o.y-gate.y)>83),stage.id);assert(routeAround(p.x,p.y,o.x,o.y,g.walls,14),stage.id);}};
  tick();clear();check();if(g.graph.runeVault.order.length===3)at(g.graph.runeObjects.find(o=>o.id==='vaultPart'),17);enter('hall');check();const book=g.graph.runeObjects.find(o=>o.id==='lexicon');assert(Math.hypot(p.x-book.x,p.y-book.y)>58);tick(20);assert(!g.graph.runeLexicon);at(book,17);enter('battle2');clear();check();at(g.graph.runeObjects.find(o=>o.id==='vaultClue'),17);enter('hall');enter('battle1');check();
  for(const word of g.graph.runeVault.order)at(g.graph.runeObjects.find(o=>o.id===word),17);
  assert(g.graph.vaultUnlocked,stage.id);enter('vault');assert(!g.room.claimed);
 }
});
