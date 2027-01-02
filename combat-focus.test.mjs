import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame,addPlayer,step,setInput,stages,runeConsole,continueStory} from './src/engine.mjs';
import {linksFor,graphProgress} from './src/dungeon-graph.mjs';
import {difficultyInfo,DIFFICULTY_IDS} from './src/difficulty.mjs';
import {makeRunCheckpoint,parseRunCheckpoint,restoreRunCheckpoint} from './src/run-checkpoint.mjs';
import {worldActorArt,worldBossBaseSize,worldBossSize,worldMobBaseSize,WORLD_MOBS,WORLD_HEROES,worldActorHeight} from './src/world-ink.mjs';
import {FOREST_HERO_SIZE,FOREST_MOB_SIZE} from './src/forest-showcase.mjs';
import {actorVisualScale} from './src/actor-visual-size.mjs';
const profile=()=>({level:60,clears:Object.fromEntries(stages.flatMap(s=>DIFFICULTY_IDS.map(d=>[d==='normal'?s.id:s.id+':'+d,1])))});
const tick=(g,p,at)=>{if(at)Object.assign(p,{x:at.x,y:at.y});setInput(g,p.id,{});step(g,.05);};
function go(g,p,id){
 const gate=g.graph.gates.find(q=>q.to===id);assert(gate,id+' gate missing');
 tick(g,p,gate);assert.equal(g.graph.current,id);
}
function clear(g,p){
 assert.equal(g.phase,'playing');for(const e of g.enemies)e.hp=0;tick(g,p);
 if(g.enemies.some(e=>e.mushroomChild)){for(const e of g.enemies)e.hp=0;tick(g,p);}
 assert.equal(g.phase,'passage');
}
test('all 15 stages × 4 difficulty routes are linear, contain one chest and one pre-boss pool, no rune/trial/shop/rescue',()=>{
 for(const stage of stages)for(const difficulty of DIFFICULTY_IDS){
  const g=createGame(stage.id,false,true,()=>.25,{advanced:true,difficulty,graph:true,combatFocus:true}),p=addPlayer(g,'solo','warrior',profile());
  const waves=difficultyInfo(difficulty).waves,ids=['battle1','hall',...Array.from({length:waves-2},(_,i)=>'battle'+(i+2)),'bossRest','battle'+waves];
  assert.deepEqual(Object.keys(g.graph.nodes),ids);assert.equal(g.graph.edges.length,ids.length-1);
  assert.equal(g.discoveryPlan,null);assert(g.graph.edges.every(e=>!e.lock&&!e.secret&&!e.event&&!e.objective));
  assert.equal(linksFor(g.graph,'bossRest').find(q=>q.to==='battle'+waves).locked,false);
  let chests=0,pools=0;
  tick(g,p);clear(g,p);
  for(const id of ids.slice(1)){
   go(g,p,id);assert.equal(g.graph.runeObjects.length,0);assert.equal(g.graph.eventClue,null);assert.equal(g.discovery,null);assert.equal(g.rescue,null);
   assert.equal(runeConsole(g,p.id),null);
   if(id==='hall'){
    chests++;assert.equal(g.room.rest.reward,'chest');assert(g.chest&&!g.chest.opened);const stones=p.profile.materials;
    tick(g,p,g.chest);assert(g.chest.opened);assert(p.profile.materials>stones);const after=p.profile.materials;
    tick(g,p,g.chest);assert.equal(p.profile.materials,after);
   }else if(id==='bossRest'){
    pools++;assert.equal(g.room.rest.reward,'spring');assert.equal(g.room.rest.options[0].name,'回血池');assert.equal(g.chest,null);
    p.hp=Math.ceil(p.maxHp*.4);p.mp=0;const before=p.hp;const pool=g.room.rest.options[0];
    for(let i=0;i<17;i++)tick(g,p,pool);
    assert.equal(g.room.rest.choice,'spring');assert(p.hp>=before+Math.ceil(p.maxHp*.35));
    const healed=p.hp;for(let i=0;i<17;i++)tick(g,p,pool);assert.equal(p.hp,healed);
    const snapshot=restoreRunCheckpoint(parseRunCheckpoint(makeRunCheckpoint(g,p.profile,'focus')));
    assert.equal(snapshot.room.rest.choice,'spring');assert(snapshot.combatFocus);
   }else{assert.equal(g.chest,null);assert.equal(g.phase,'playing');assert.equal(g.rescue,null);clear(g,p);}
  }
  assert.equal(chests,1);assert.equal(pools,1);assert.equal(graphProgress(g.graph),waves);assert(g.portal?.kind==='victory');
  tick(g,p,g.portal);assert.equal(g.phase,'won');
  if(stage.id==='moonprison')assert(p.profile.catUnlocked);
  if(stage.id==='bloom')assert(p.profile.flowerUnlocked);
  if(stage.id==='forest'){const next=continueStory(g,p.id,()=>.25);assert(next.combatFocus&&next.graph.combatFocus);}
 }
});
test('all playable hero and mob atlases halve, all 15 story bosses shrink according to the chapter rule',()=>{
 for(const job of ['warrior',...WORLD_HEROES]){
  const hero={job,hp:100};assert.equal(worldActorArt(hero,'forest',null).size,FOREST_HERO_SIZE*.5);assert.equal(worldActorHeight(hero,'forest'),55);
 }
 for(const kind of ['wolf','slime',...WORLD_MOBS]){
  const mob=kind.startsWith('summon')?{summonKind:kind,hp:100}:{kind,hp:100};
  assert.equal(worldActorArt(mob,'forest',null).size,worldMobBaseSize(kind)*.5);
 }
 for(const [i,s] of stages.entries()){
  const boss={kind:'boss',hp:100,moonKnightEnhanced:s.id==='temple'};
  const ratio=[4,10,15,25,30,35].includes(s.number||i+1)?.7:.5;
  assert.equal(actorVisualScale(s.id,boss),ratio);
  assert.equal(worldActorArt(boss,s.id,null).size,worldBossBaseSize(s.id,boss)*ratio);
  assert.equal(worldBossSize(s.id,boss),worldBossBaseSize(s.id,boss)*ratio);
 }
});
test('opened chest and used healing pool remain consumed after backtracking and no old rune routes are reattached',()=>{
 const g=createGame('forest',false,true,()=>.25,{advanced:true,difficulty:'normal',graph:true,combatFocus:true}),p=addPlayer(g,'solo','warrior',profile());
 tick(g,p);clear(g,p);go(g,p,'hall');tick(g,p,g.chest);const stones=p.profile.materials;
 go(g,p,'battle1');go(g,p,'hall');assert(g.chest.opened);tick(g,p,g.chest);assert.equal(p.profile.materials,stones);
 go(g,p,'battle2');clear(g,p);go(g,p,'bossRest');p.hp=Math.ceil(p.maxHp*.2);
 for(let i=0;i<17;i++)tick(g,p,g.room.rest.options[0]);assert.equal(g.room.rest.choice,'spring');
 go(g,p,'battle2');go(g,p,'bossRest');assert.equal(g.room.rest.choice,'spring');
 p.hp=Math.ceil(p.maxHp*.2);const hp=p.hp;for(let i=0;i<17;i++)tick(g,p,g.room.rest.options[0]);assert.equal(p.hp,hp);
});
test('LAN focused route preserves shared chest and one group heal, old graphs stay restorable',()=>{
 const g=createGame('forest',false,true,()=>.25,{advanced:true,difficulty:'normal',graph:true,combatFocus:true,party:true,partyKit:true,partyLinks:true}),p=addPlayer(g,'p','warrior',profile()),q=addPlayer(g,'q','mage',profile());
 const goParty=id=>{const gate=g.graph.gates.find(o=>o.to===id);Object.assign(q,{x:gate.x,y:gate.y});setInput(g,q.id,{});go(g,p,id);};
 tick(g,p);clear(g,p);goParty('hall');const before=q.profile.materials;tick(g,p,g.chest);assert(q.profile.materials>before);
 goParty('battle2');clear(g,p);goParty('bossRest');p.hp=Math.ceil(p.maxHp*.2);q.hp=Math.ceil(q.maxHp*.2);const prev=q.hp;
 for(let i=0;i<17;i++)tick(g,p,g.room.rest.options[0]);assert(q.hp>=prev+Math.ceil(q.maxHp*.35));assert.equal(g.room.rest.choice,'spring');
 const old=createGame('forest',false,true,()=>.25,{advanced:true,difficulty:'normal',graph:true}),a=addPlayer(old,'solo','warrior',profile());tick(old,a);
 const restored=restoreRunCheckpoint(parseRunCheckpoint(makeRunCheckpoint(old,a.profile,'legacy')));assert(restored.graph.nodes.vault&&!restored.combatFocus);
});
