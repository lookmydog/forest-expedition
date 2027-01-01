import test from 'node:test';
import assert from 'node:assert/strict';
import {createRiceAdventure,advanceRiceDialogue,retryRiceAdventure,step,setInput,freshProfile,withRosterUnlocks,createGame,addPlayer,combatBonuses,purchaseRiceMeal,createRiceShopPreview} from './src/engine.mjs';
import {RICE_QUEST_ID,riceAdventureReason,shouldRiceRest,riceUnlocked,RICE_WIDTH,RICE_FINISH,RICE_PACK_MARKS,riceRoadY,tickRiceVehicle,riceVehicleDamage,RICE_MENU,riceMenuAvailable,beginRiceWard,endRiceWard} from './src/rice-adventure.mjs';
import {newCorridorRest,tickCorridorRest} from './src/corridor-rest.mjs';
import {makeRunCheckpoint,parseRunCheckpoint,restoreRunCheckpoint} from './src/run-checkpoint.mjs';
import {makeBackup,parseBackup} from './src/save.mjs';
import {runRice} from './scripts/rice-adventure-balance.mjs';
const update=g=>step(g,.05);
function room3(){
 const g=createRiceAdventure('warrior',{...freshProfile(),clears:{forest:1}}),p=g.players[0];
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
test('10 percent only unlocked ordinary solo healing rooms; walking past the cart never buys automatically',()=>{
 const profile={...freshProfile(),adventureClears:{[RICE_QUEST_ID]:true}},g={expedition:true},p={profile,hp:20,maxHp:100,mp:10,maxMp:100,x:470,y:365,boons:{}};
 assert(shouldRiceRest(g,p,'spring',()=>.09999));assert(!shouldRiceRest(g,p,'spring',()=>.1));assert(!shouldRiceRest(g,p,'chest',()=>0));assert(!shouldRiceRest({...g,party:true},p,'spring',()=>0));assert(!shouldRiceRest(g,{profile:freshProfile()},'spring',()=>0));
 const room={rest:newCorridorRest('rice')};assert.equal(tickCorridorRest(room,p,5),null);assert.equal(p.hp,20);assert.equal(p.mp,10);assert.equal(room.rest.choice,'');
});
function mealFixture(balance=100){
 const p={id:'solo',profile:{...freshProfile(),materials:balance},hp:20,maxHp:100,mp:10,maxMp:100,x:470,y:365,boons:{}};
 const g={phase:'explore',players:[p],room:{riceRest:true,rest:newCorridorRest('rice')}};
 return {g,p,r:g.room.rest};
}
test('all four prices under 200; exact HP/MP and total charge, no second sale',()=>{
 const expected={riceRoll:[80,10],riceTea:[20,70],riceSet:[65,55],riceDeluxe:[50,10]};
 assert.equal(RICE_MENU.length,4);
 for(const meal of RICE_MENU){
  assert(Number.isInteger(meal.price)&&meal.price>0&&meal.price<=200);
  const {g,p,r}=mealFixture(100);assert(riceMenuAvailable(g,p));const result=purchaseRiceMeal(g,'solo',meal.id);assert(result);assert.equal(result.paid,meal.price);assert.equal(p.profile.materials,100-meal.price);assert.deepEqual([p.hp,p.mp],expected[meal.id]);assert.equal(r.choice,meal.id);assert.equal(r.notice,'今日售完');
  assert.equal(purchaseRiceMeal(g,'solo','riceSet'),null);assert.equal(p.profile.materials,100-meal.price);assert(!riceMenuAvailable(g,p));
  assert.equal(!!p.riceWardPending,meal.id==='riceDeluxe');
 }
});
test('insufficient money is full complimentary treatment, no partial deduction or negative; exact price pays',()=>{
 for(const meal of RICE_MENU)for(const balance of [0,meal.price-1,meal.price]){
  const {g,p,r}=mealFixture(balance);const result=purchaseRiceMeal(g,'solo',meal.id);assert(result);
  assert.equal(result.free,balance<meal.price);assert.equal(result.paid,balance<meal.price?0:meal.price);assert.equal(p.profile.materials,balance<meal.price?balance:0);
  assert.equal(r.complimentary,balance<meal.price);assert.equal(purchaseRiceMeal(g,'solo',meal.id),null);
 }
});
test('menu rejects remote, wrong ID, invalid meal, party, dead and old already claimed rooms',()=>{
 const {g,p,r}=mealFixture();assert.equal(purchaseRiceMeal(g,'other','riceRoll'),null);assert.equal(purchaseRiceMeal(g,'solo','fake'),null);
 p.x=900;assert.equal(purchaseRiceMeal(g,'solo','riceRoll'),null);p.x=470;g.party=true;assert.equal(purchaseRiceMeal(g,'solo','riceRoll'),null);g.party=false;
 p.hp=0;assert.equal(purchaseRiceMeal(g,'solo','riceRoll'),null);p.hp=20;r.choice='rice';assert.equal(purchaseRiceMeal(g,'solo','riceTea'),null);assert.equal(p.profile.materials,100);
});
test('new adventures use one normal difficulty regardless of old selector argument; story untouched',()=>{
 for(const tier of ['normal','hard','nightmare','abyss']){const g=createRiceAdventure('warrior',{level:60,clears:{forest:1}},tier);assert.equal(g.difficulty,'normal');assert.equal(g.specialQuest.difficulty,'normal');}
 const g=createGame('forest',true,true,()=>.25,{advanced:true,difficulty:'abyss',graph:true,combatFocus:true});assert.equal(g.difficulty,'abyss');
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
 assert.equal(g.room.rest.reward,'rice');assert.equal(g.arenaWidth,undefined);assert(g.graph.gates.some(q=>q.x===850));p.hp=Math.ceil(p.maxHp*.2);p.mp=0;
 tick(g.room.rest.options[0]);const materials=p.profile.materials;const meal=purchaseRiceMeal(g,'solo','riceDeluxe');assert(meal);assert.equal(g.room.rest.choice,'riceDeluxe');assert(p.riceWardPending&&!p.riceWardActive);const hp=p.hp;const remaining=p.profile.materials;assert.equal(remaining,materials-meal.paid);
 const snapshot=restoreRunCheckpoint(parseRunCheckpoint(makeRunCheckpoint(g,p.profile,'rice-rest')));assert.equal(snapshot.room.rest.choice,'riceDeluxe');assert.equal(snapshot.arenaWidth,undefined);assert(snapshot.players[0].riceWardPending);assert.equal(purchaseRiceMeal(snapshot,'solo','riceTea'),null);
 const legacy=structuredClone(snapshot);legacy.room.arenaWidth=1728;legacy.arenaWidth=legacy.players[0].arenaWidth=1728;for(const gate of legacy.graph.gates)if(gate.x===850)gate.x=1618;const old=restoreRunCheckpoint(parseRunCheckpoint(makeRunCheckpoint(legacy,legacy.players[0].profile,'legacy-rice')));assert.equal(old.arenaWidth,1728);assert.equal(old.room.rest.choice,'riceDeluxe');assert.equal(purchaseRiceMeal(old,'solo','riceTea'),null);
 go('battle2');assert.equal(g.arenaWidth,undefined);assert(p.riceWardPending&&!p.riceWardActive);go('bossRest');assert.equal(g.room.rest.choice,'riceDeluxe');assert.equal(p.hp,hp);assert.equal(p.profile.materials,remaining);
 const before=combatBonuses(p).defense;go('battle3');assert.equal(g.arenaWidth,undefined);assert(p.riceWardActive&&!p.riceWardPending);assert(Math.abs(combatBonuses(p).defense-before*.9)<.0001);clear();assert(!p.riceWardActive);/* Boss drops may auto-equip armor; compare the same post-clear loadout. */assert(Math.abs(combatBonuses({...p,riceWardActive:true}).defense-combatBonuses(p).defense*.9)<.0001);
});

test('isolated shop demo can test both payment and free meal without a checkpoint or modifying supplied profile',()=>{
 const profile={...freshProfile(),materials:321};for(const balance of [100,0]){const g=createRiceShopPreview('warrior',profile,balance),p=g.players[0];assert.equal(g.arenaWidth,undefined);assert(riceMenuAvailable(g,p));assert.equal(makeRunCheckpoint(g,p.profile,'test'),null);const r=purchaseRiceMeal(g,'solo','riceSet');assert(r);assert.equal(r.free,!balance);assert.equal(p.profile.materials,balance?82:0);assert.equal(profile.materials,321);assert.equal(g.phase,'explore');assert.equal(g.room.rest.notice,'今日售完');}
});

import {riceFamilyIdle,riceEscortProgress,riceTask,RICE_REST_WIDTH} from "./src/rice-adventure.mjs";
test("compact rest, family idle and clear escort completion",()=>{assert.equal(RICE_REST_WIDTH,960);for(const role of ["mother","child"]){const f=new Set(Array.from({length:56},(_,i)=>riceFamilyIdle(role,i*100).frame));assert.equal(f.size,3);}assert.equal(riceEscortProgress({x:RICE_FINISH-1}),99);assert.equal(riceEscortProgress({x:RICE_FINISH}),100);assert.match(riceTask({specialQuest:{room:3,status:"thanks"}}),/護送成功/);assert.match(riceTask({specialQuest:{room:3,status:"escort",vehicle:{x:RICE_FINISH}},enemies:[]}),/靠近胖卡/);});

test('escort follows a smooth real road meander, pauses without drifting, and reaches the same finish',()=>{
 const g=room3(),p=g.players[0],q=g.specialQuest,v=q.vehicle;
 g.enemies=[];let minY=320,maxY=320;const packs=[];
 for(let i=0;i<1100&&v.x<RICE_FINISH;i++){
  p.x=v.x;p.y=v.y;const before={x:v.x,y:v.y};
  tickRiceVehicle(g,p,.05,(pack,x)=>packs.push([pack,x]));
  assert(v.x>=before.x);assert(Math.abs(v.y-before.y)<=1.4+1e-8);
  assert(v.y>=277&&v.y<=363);minY=Math.min(minY,v.y);maxY=Math.max(maxY,v.y);
  if(i===250){const x=v.x,y=v.y;p.x+=1000;tickRiceVehicle(g,p,.05,()=>{});assert.equal(v.x,x);assert.equal(v.y,y);assert(v.waiting);}
  if(i===500){const x=v.x,y=v.y;g.enemies=[{x:v.x+40,y:v.y,hp:1}];tickRiceVehicle(g,p,.05,()=>{});assert.equal(v.x,x);assert.equal(v.y,y);assert(v.blocked);g.enemies=[];}
 }
 assert(minY<291&&maxY>349);assert.equal(v.x,RICE_FINISH);assert(Math.abs(v.y-320)<.5);
 assert.deepEqual(packs.map(a=>a[0]),[0,1,2,3]);assert(packs.every(([i,x])=>x>=RICE_PACK_MARKS[i]&&x-RICE_PACK_MARKS[i]<=4.6+1e-6));assert.equal(q.status,'thanks');
 assert.equal(riceRoadY(165),320);assert.equal(riceRoadY(RICE_FINISH),320);
});
test('a legacy or resumed mid-route escort converges gently instead of teleporting sideways',()=>{
 const g=room3(),p=g.players[0],v=g.specialQuest.vehicle;
 v.x=2100;v.y=320;g.specialQuest.pack=2;p.x=v.x;p.y=v.y;g.enemies=[];
 const snapshot=restoreRunCheckpoint(parseRunCheckpoint(makeRunCheckpoint(g,p.profile,'curved-rice')));
 const restored=snapshot.specialQuest.vehicle;assert.equal(restored.y,320);
 for(let i=0;i<60;i++){const actor=snapshot.players[0];actor.x=restored.x;actor.y=restored.y;const y=restored.y;tickRiceVehicle(snapshot,actor,.05,()=>{});assert(Math.abs(restored.y-y)<=1.4+1e-8);}
 assert(Math.abs(restored.y-riceRoadY(restored.x))<1);
});

test('first stage clear unlocks adventure across the roster, not the meal reward or shared story clears',()=>{
 const fresh=freshProfile();
 assert.match(riceAdventureReason({warrior:fresh}),/第 1 關/);
 assert.throws(()=>createRiceAdventure('warrior',fresh),/第 1 關/);
 assert.throws(()=>createRiceAdventure('warrior',{...fresh,wins:5,clears:{marsh:1}}),/第 1 關/);
 assert.throws(()=>createRiceAdventure('mage',fresh,'normal',Math.random,{roster:{warrior:{...fresh,level:60}}}),/第 1 關/);
 const g=createGame('forest',false,true,()=>.01,{advanced:true,difficulty:'normal'}),p=addPlayer(g,'solo','warrior',fresh);
 step(g,.05);assert(riceAdventureReason({warrior:p.profile}));g.wave=g.totalWaves;g.enemies.forEach(e=>e.hp=0);step(g,.05);
 assert.equal(g.portal.kind,'victory');Object.assign(p,{x:g.portal.x,y:g.portal.y});step(g,.05);assert.equal(g.phase,'won');assert.equal(p.profile.clears.forest,1);
 const restored=parseBackup(makeBackup({warrior:p.profile,mage:fresh})).profiles;
 assert.equal(riceAdventureReason(restored),'');assert(!riceUnlocked(restored.warrior));
 const shared=createRiceAdventure('mage',restored.mage,'normal',Math.random,{roster:restored});
 assert.equal(shared.specialQuest.status,'fight');assert.equal(shared.players[0].profile.clears.forest,undefined);
 assert(!riceUnlocked(shared.players[0].profile));
 // A permitted attempt can retry even if the selected character has no own forest clear.
 shared.phase='lost';assert(retryRiceAdventure(shared));
 for(const key of ['forest','forest:hard','forest:nightmare','forest:abyss'])assert.equal(riceAdventureReason({mage:{clears:{[key]:1}}}),'');
 assert.equal(riceAdventureReason({warrior:fresh},true),'');
 assert(createRiceAdventure('warrior',fresh,'normal',Math.random,{trial:true}).specialQuest);
});

import {RICE_REST_PITY,rollRiceRest,ricePityFromRoster,sanitizeRicePity} from './src/rice-adventure.mjs';
import {sanitizeProfile} from './src/engine.mjs';
import {writeRunCheckpoint,readRunCheckpoint} from './src/run-checkpoint.mjs';
import {profileKey} from './src/save.mjs';

test('10% early encounter resets pity; ninth miss guarantees the next eligible room without needing a random roll',()=>{
 const g={expedition:true},p={profile:{...freshProfile(),adventureClears:{[RICE_QUEST_ID]:true}}};
 for(let i=1;i<RICE_REST_PITY;i++){assert(!rollRiceRest(g,p,'spring',()=>.99));assert.deepEqual(p.profile.riceRestPity,{rolls:i,misses:i});}
 for(const flags of [{party:true},{training:true},{endgameMode:'rush'},{specialQuest:{}},{fenrirBossPreview:true},{chapter4DevPreview:16},{iceMobPreview:16},{riceShopPreview:true},{expedition:false}]){
  assert(!rollRiceRest({...g,...flags},p,'spring',()=>{throw Error('ineligible cannot roll');}));
 }
 for(const reward of ['chest','ward','rice'])assert(!rollRiceRest(g,p,reward,()=>{throw Error('ineligible cannot roll');}));
 assert.deepEqual(p.profile.riceRestPity,{rolls:9,misses:9});
 assert(rollRiceRest(g,p,'spring',()=>{throw Error('guarantee should bypass randomness');}));
 assert.deepEqual(p.profile.riceRestPity,{rolls:10,misses:0});
 assert(!rollRiceRest(g,p,'spring',()=>.1));assert(rollRiceRest(g,p,'spring',()=>.099999));
 assert.deepEqual(p.profile.riceRestPity,{rolls:12,misses:0});
 const locked={profile:freshProfile()};assert(!rollRiceRest(g,locked,'spring',()=>0));assert(!('riceRestPity' in locked.profile));
});

function reachPityRest(job,profile,random=.99){
 const g=createGame('forest',false,true,()=>.25,{advanced:true,difficulty:'normal',graph:true,combatFocus:true}),p=addPlayer(g,'solo',job,profile);
 const tick=at=>{if(at)Object.assign(p,{x:at.x,y:at.y});setInput(g,p.id,{});update(g);};
 const clear=()=>{g.enemies.forEach(e=>e.hp=0);tick();assert.equal(g.phase,'passage');};
 const go=id=>{const gate=g.graph.gates.find(q=>q.to===id);assert(gate);tick(gate);assert.equal(g.graph.current,id);};
 tick();clear();go('hall');assert.equal(g.room.rest.reward,'chest');go('battle2');clear();
 const orig=Math.random;try{Math.random=()=>random;go('bossRest');}finally{Math.random=orig;}
 return {g,p,go,clear};
}
test('first-visit pity counts across actual graph entries, different roles, saved reloads and old backup profiles',()=>{
 let roster={warrior:{...freshProfile(),adventureClears:{[RICE_QUEST_ID]:true},clears:{forest:1}},mage:freshProfile(),archer:freshProfile()};
 for(let n=1;n<=11;n++){
  const job=['warrior','mage','archer'][n%3],input=withRosterUnlocks(roster[job],roster),{g,p,go}=reachPityRest(job,input);
  assert.equal(g.room.rest.reward,n===10?'rice':'spring');
  assert.deepEqual(p.profile.riceRestPity,{rolls:n,misses:n===10?0:n===11?1:n});
  const saved=new Map([[profileKey(job),JSON.stringify(roster[job])]]);
  const storage={getItem:k=>saved.get(k)??null,setItem:(k,v)=>saved.set(k,v),removeItem:k=>saved.delete(k)};
  assert(writeRunCheckpoint(storage,g,'pity-run').ok);
  const checkpoint=readRunCheckpoint(storage);assert.equal(checkpoint.status,'ready');
  const restored=restoreRunCheckpoint(checkpoint.record);
  assert.deepEqual(restored.players[0].profile.riceRestPity,p.profile.riceRestPity);
  assert.equal(restored.room.rest.reward,g.room.rest.reward);
  go('battle2');go('bossRest');assert.equal(g.room.rest.reward,n===10?'rice':'spring');assert.equal(p.profile.riceRestPity.rolls,n);
  roster[job]=p.profile;
  roster=parseBackup(makeBackup(roster)).profiles;
  assert.equal(ricePityFromRoster(roster).rolls,n);
 }
 assert.deepEqual(ricePityFromRoster(roster),{rolls:11,misses:1});
 assert.deepEqual(withRosterUnlocks(roster.warrior,roster).riceRestPity,{rolls:11,misses:1});
});
test('older backups and checkpoints remain sparse; malformed counters are ignored and a newer reset wins',()=>{
 assert(!Object.hasOwn(sanitizeProfile(freshProfile(),'mage'),'riceRestPity'));
 for(const bad of [null,{}, {rolls:0,misses:0},{rolls:1,misses:9},{rolls:100,misses:10},{rolls:NaN,misses:2},{rolls:1.4,misses:1},{rolls:'9',misses:9}]){
  assert.equal(sanitizeRicePity(bad),null);assert(!Object.hasOwn(sanitizeProfile({...freshProfile(),riceRestPity:bad},'mage'),'riceRestPity'));
 }
 const old={...freshProfile(),riceRestPity:{rolls:9,misses:9}},newer={...freshProfile(),riceRestPity:{rolls:10,misses:0}};
 assert.deepEqual(ricePityFromRoster({old,newer}),{rolls:10,misses:0});
 const {g,p}=reachPityRest('warrior',freshProfile());
 assert(!Object.hasOwn(p.profile,'riceRestPity'));const snapshot=restoreRunCheckpoint(parseRunCheckpoint(makeRunCheckpoint(g,p.profile,'old-no-pity')));
 assert(!Object.hasOwn(snapshot.players[0].profile,'riceRestPity'));
});

import {riceFamilyChase,RICE_CHASE_SPEED} from './src/rice-adventure.mjs';
test('after sale playground uses a smooth closed route, animated alternating directions and non-overlapping sprites',()=>{
 const {g,p}=mealFixture(100);assert(!g.room.rest.choice);
 assert(purchaseRiceMeal(g,p.id,'riceSet'));assert(g.room.rest.choice);
 const first=riceFamilyChase(0);assert.deepEqual([first.mother.x,first.mother.y,Math.round(first.child.x),Math.round(first.child.y)],[267,377,359,391]);
 const frames={mother:new Set(),child:new Set()},directions={mother:new Set(),child:new Set()};
 const box=(v,h)=>({l:v.x-h*.4,r:v.x+h*.4,t:v.y-v.bob-h*.92,b:v.y-v.bob+h*.08});
 const overlaps=(a,b)=>a.l<b.r&&b.l<a.r&&a.t<b.b&&b.t<a.b;
 const obstacles=[{l:205,r:405,t:164,b:326},{l:385,r:447,t:299,b:362},{l:405,r:535,t:393,b:409}];
 for(let t=0;t<60000;t+=16){
  const a=riceFamilyChase(t),b=riceFamilyChase(t+16);
  for(const role of ['mother','child']){const v=a[role],next=b[role];assert(v.x>215&&v.x<800&&v.y>=377&&v.y<600);assert(Math.hypot(v.x-next.x,v.y-next.y)<=RICE_CHASE_SPEED*.016+1e-6);frames[role].add(v.frame);directions[role].add(v.flip);}
  const mother=box(a.mother,62),child=box(a.child,44);assert(!overlaps(mother,child));
  if(t>=480)for(const o of obstacles){assert(!overlaps(mother,o));assert(!overlaps(child,o));}
 }
 assert.deepEqual([...frames.mother].sort(),[0,1,2,3]);assert.deepEqual([...frames.child].sort(),[4,5,6,7]);assert.equal(directions.mother.size,2);assert.equal(directions.child.size,2);
 const snapshot=structuredClone(g.room.rest);riceFamilyChase(1e7);assert.deepEqual(g.room.rest,snapshot);assert.equal(purchaseRiceMeal(g,p.id,'riceRoll'),null);
});
