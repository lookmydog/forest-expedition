import test from 'node:test';
import assert from 'node:assert/strict';
import {createRiceAdventure,advanceRiceDialogue,retryRiceAdventure,step,setInput,freshProfile,withRosterUnlocks,createGame,addPlayer} from './src/engine.mjs';
import {RICE_QUEST_ID,shouldRiceRest,riceUnlocked,RICE_WIDTH,RICE_FINISH,RICE_PACK_MARKS,riceVehicleDamage} from './src/rice-adventure.mjs';
import {newCorridorRest,tickCorridorRest} from './src/corridor-rest.mjs';
import {makeRunCheckpoint,parseRunCheckpoint,restoreRunCheckpoint} from './src/run-checkpoint.mjs';
import {makeBackup,parseBackup} from './src/save.mjs';
import {runRice} from './scripts/rice-adventure-balance.mjs';
const update=g=>step(g,.05);
function room3(){
 const g=createRiceAdventure('warrior',freshProfile()),p=g.players[0];
 g.enemies.forEach(e=>e.hp=0);update(g);assert.equal(g.phase,'passage');
 p.x=g.portal.x;p.y=g.portal.y;update(g);assert.equal(g.specialQuest.room,2);assert.equal(g.enemies.length,0);
 p.x=480;p.y=355;update(g);assert(g.specialQuest.dialogue);for(let i=0;i<4;i++)assert(advanceRiceDialogue(g,p.id));
 assert.equal(g.specialQuest.wave,1);assert.equal(g.enemies.length,3);
 for(let i=1;i<=3;i++){assert.equal(g.specialQuest.wave,i);assert.equal(g.enemies.length,3);g.enemies.forEach(e=>e.hp=0);update(g);}
 assert.equal(g.phase,'passage');p.x=g.portal.x;p.y=g.portal.y;update(g);assert.equal(g.specialQuest.room,3);assert.equal(g.arenaWidth,RICE_WIDTH);return g;
}
test('three rooms, exactly three waves, real wide escort, failure and retry',()=>{
 const g=room3(),p=g.players[0],q=g.specialQuest,v=q.vehicle;
 const initial=v.x;p.x=1000;update(g);assert.equal(v.x,initial);assert(v.waiting);
 p.x=600;p.y=320;setInput(g,p.id,{dx:1,dy:0});for(let i=0;i<50;i++)update(g);assert(p.x>922);
 const hit=riceVehicleDamage(g,{kind:'wolf'},[{x:v.x,y:v.y,radius:55}],()=>{});assert(hit>0);assert(v.hp<v.maxHp);assert.equal(riceVehicleDamage(g,{kind:'wolf'},[{x:v.x,y:v.y,radius:55}],()=>{}),0);
 v.hp=0;update(g);assert.equal(g.phase,'lost');assert(!riceUnlocked(p.profile));const retry=retryRiceAdventure(g);assert.equal(retry.specialQuest.room,3);assert.equal(retry.specialQuest.vehicle.hp,retry.specialQuest.vehicle.maxHp);
});
test('escort checkpoint retains vehicle, wide coordinates and pack count; no reward before final dialogue',()=>{
 const g=room3(),p=g.players[0],q=g.specialQuest;const base={xp:p.profile.xp,wins:p.profile.wins,materials:p.profile.materials};
 q.vehicle.x=1900;q.pack=2;p.x=1900;p.y=355;
 const raw=makeRunCheckpoint(g,p.profile,'test',100);assert(raw);const restored=restoreRunCheckpoint(parseRunCheckpoint(raw));assert.equal(restored.arenaWidth,4800);assert.equal(restored.specialQuest.vehicle.x,1900);assert.equal(restored.specialQuest.pack,2);
 q.vehicle.x=RICE_FINISH;q.pack=RICE_PACK_MARKS.length;p.x=RICE_FINISH;p.y=350;update(g);assert.equal(q.status,'thanks');assert(!riceUnlocked(p.profile));
 for(let i=0;i<4;i++)assert(advanceRiceDialogue(g,p.id));assert.equal(g.phase,'won');assert(riceUnlocked(p.profile));
 for(const k of Object.keys(base))assert.equal(p.profile[k],base[k]);
 const roster={warrior:p.profile};assert(riceUnlocked(withRosterUnlocks(freshProfile(),roster)));
 assert(riceUnlocked(parseBackup(makeBackup(roster)).profiles.warrior));
});
test('10 percent only unlocked ordinary solo healing rooms; meal restores exactly 60% HP/50% MP once',()=>{
 const profile={...freshProfile(),adventureClears:{[RICE_QUEST_ID]:true}},g={expedition:true},p={profile,hp:20,maxHp:100,mp:10,maxMp:100,x:470,y:365,boons:{}};
 assert(shouldRiceRest(g,p,'spring',()=>.09999));assert(!shouldRiceRest(g,p,'spring',()=>.1));assert(!shouldRiceRest(g,p,'chest',()=>0));assert(!shouldRiceRest({...g,party:true},p,'spring',()=>0));assert(!shouldRiceRest(g,{profile:freshProfile()},'spring',()=>0));
 const room={rest:newCorridorRest('rice')};assert.equal(tickCorridorRest(room,p,.7),null);assert(tickCorridorRest(room,p,.03));assert.equal(p.hp,80);assert.equal(p.mp,60);assert.equal(tickCorridorRest(room,p,2),null);assert.equal(p.hp,80);
});
test('actual engine input clears complete adventure and unlocks reward, without simulated HP edits',()=>{
 const r=runRice('warrior','normal',1,'naked');assert.equal(r.phase,'won');assert(r.unlocked);assert.equal(r.pack,4);assert.equal(r.x,4650);assert(r.truck>0);
});
test('normal story room chooses unlocked rest once; backtracking and checkpoint preserve it and exit restores width',()=>{
 const g=createGame('forest',false,true,()=>.25,{advanced:true,difficulty:'normal',graph:true,combatFocus:true}),p=addPlayer(g,'solo','warrior',{...freshProfile(),level:60,adventureClears:{[RICE_QUEST_ID]:true}});
 const tick=at=>{if(at){p.x=at.x;p.y=at.y;}setInput(g,p.id,{});update(g);};
 const clear=()=>{g.enemies.forEach(e=>e.hp=0);tick();assert.equal(g.phase,'passage');};
 const go=id=>{const gate=g.graph.gates.find(q=>q.to===id);assert(gate);tick(gate);assert.equal(g.graph.current,id);};
 tick();clear();go('hall');assert.equal(g.room.rest.reward,'chest');go('battle2');clear();
 const rand=Math.random;try{Math.random=()=>.05;go('bossRest');}finally{Math.random=rand;}
 assert.equal(g.room.rest.reward,'rice');assert.equal(g.arenaWidth,1728);assert(g.graph.gates.some(q=>q.x===1618));p.hp=Math.ceil(p.maxHp*.2);p.mp=0;
 for(let i=0;i<17;i++)tick(g.room.rest.options[0]);assert.equal(g.room.rest.choice,'rice');const hp=p.hp;
 const snapshot=restoreRunCheckpoint(parseRunCheckpoint(makeRunCheckpoint(g,p.profile,'rice-rest')));assert.equal(snapshot.room.rest.choice,'rice');assert.equal(snapshot.arenaWidth,1728);
 go('battle2');assert.equal(g.arenaWidth,undefined);go('bossRest');assert.equal(g.room.rest.choice,'rice');assert.equal(p.hp,hp);
 go('battle3');assert.equal(g.arenaWidth,undefined);
});
