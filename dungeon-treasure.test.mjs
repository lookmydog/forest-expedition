import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame,addPlayer,step,setInput,changeLoadout,freshProfile,sanitizeProfile,combatBonuses,stages} from './src/engine.mjs';
import {DUNGEON_TREASURES,DUNGEON_SETS,treasureForItem,treasureMarks,treasureOwned,treasureCount,treasureDamage,treasureDefense,treasureHazard,treasureHealing,treasureOnHit,treasureTick,awardDungeonTreasure,treasureClaimReason} from './src/dungeon-treasure.mjs';
import {makeBackup,parseBackup,jobs} from './src/save.mjs';
const tick=(g,n=1)=>{for(let i=0;i<n;i++)step(g,.05)};
const piece=(stage,id=stage)=>{const t=DUNGEON_TREASURES[stage];return {id,slot:t.slot,set:t.set,rarity:3,affix:'',rank:0}};
const equipped=(keys,job='warrior')=>{const inventory=keys.map(k=>piece(k));return addPlayer(createGame('forest',false,true),'p',job,{...freshProfile(),inventory,equipped:Object.fromEntries(inventory.map(i=>[i.slot,i.id]))})};
const bossWin=(key,pr={},random=()=>.99,opts={})=>{const old=Math.random;try{Math.random=random;const g=createGame(key,false,true,()=>.9,opts),p=addPlayer(g,'p','warrior',{...freshProfile(),...pr});tick(g);g.wave=g.totalWaves;g.enemies.forEach(e=>e.hp=0);tick(g);return {g,p};}finally{Math.random=old;}};
test('18 stages each have one different named unique, six complete mixed stage sets and all 3 slots',()=>{assert.deepEqual(Object.keys(DUNGEON_TREASURES),[...stages.slice(0,15).map(s=>s.id),'clocktower','skytemple','skythrone']);assert.equal(new Set(Object.values(DUNGEON_TREASURES).map(t=>t.name)).size,18);for(const [key,set] of Object.entries(DUNGEON_SETS)){assert.deepEqual(Object.keys(set.pieces).sort(),['accessory','armor','weapon']);assert.equal(Object.values(DUNGEON_TREASURES).filter(t=>t.set===key).length,3);}});
test('actual final-room victory drops only that dungeon prize; normal four wins guarantee, difficulty grants more marks',()=>{
 let profile=freshProfile();for(let n=1;n<=4;n++){const {p}=bossWin('forest',profile);profile=p.profile;if(n<4){assert.equal(treasureMarks(profile,'forest'),n);assert(!treasureOwned(profile,'forest'));}else{assert(treasureOwned(profile,'forest'));assert.equal(treasureMarks(profile,'forest'),0);assert(profile.dungeonBook.forest);}}
 assert(!treasureOwned(profile,'marsh'));const next=bossWin('forest',profile).p.profile;assert.equal(next.inventory.filter(i=>treasureForItem(i)?.stage==='forest').length,1);
 const g=createGame('forest',false,true,()=>.9,{advanced:true,difficulty:'hard'});const p=addPlayer(g,'p','mage',freshProfile());g.phase='won';awardDungeonTreasure(g,p,()=>.99);assert.equal(treasureMarks(p.profile,'forest'),2);
 const g2=createGame('forest',false,true,()=>.9,{advanced:true,difficulty:'abyss'});const q=addPlayer(g2,'q','mage',freshProfile());g2.phase='won';assert(awardDungeonTreasure(g2,q,()=>.99).guaranteed);assert(treasureOwned(q.profile,'forest'));
});
test('every real story stage direct reward is unique to that stage; no reward for rush, LAN or failure',()=>{
 for(const key of Object.keys(DUNGEON_TREASURES)){const {p}=bossWin(key,{},()=>0);assert(treasureOwned(p.profile,key),key);assert.equal(Object.keys(p.profile.dungeonBook).length,1);}
 for(const mode of ['rush','abyss','party','lost']){const g=createGame('forest',false,mode!=='party',()=>.9),p=addPlayer(g,'p','mage',freshProfile());g.phase=mode==='lost'?'lost':'won';if(mode==='party')g.party=true;else if(mode!=='lost')g.endgameMode=mode;assert.equal(awardDungeonTreasure(g,p,()=>0),null);}
});
test('full bag reserves guarantee, camp claims after space freed, no duplicate or midbattle claim',()=>{
 const inventory=Array.from({length:60},(_,i)=>({id:'i'+i,slot:'weapon',rarity:3,rank:0}));const g=createGame('forest',false,true),p=addPlayer(g,'p','mage',{...freshProfile(),inventory,dungeonMarks:{forest:3}});g.phase='won';assert(awardDungeonTreasure(g,p,()=>.99).reserved);assert.equal(treasureMarks(p.profile,'forest'),4);
 const camp=createGame('forest',false,true),q=addPlayer(camp,'q','mage',p.profile);camp.camp=true;assert.equal(treasureClaimReason(camp,q,'forest'),'背包已滿');assert(!changeLoadout(camp,'q',{type:'claimDungeonTreasure',stage:'forest'}));assert(changeLoadout(camp,'q',{type:'salvage',item:'i0'}));assert(changeLoadout(camp,'q',{type:'claimDungeonTreasure',stage:'forest'}));assert(treasureOwned(q.profile,'forest'));assert(!changeLoadout(camp,'q',{type:'claimDungeonTreasure',stage:'forest'}));camp.wave=1;camp.camp=false;assert(!changeLoadout(camp,'q',{type:'equip',item:treasureOwned(q.profile,'forest').id}));
});
test('v5 backup and old profiles preserve marks, names, ranks, inventory and equipped identifiers',()=>{
 const profiles=Object.fromEntries(jobs.map(job=>[job,{...freshProfile(),inventory:[{...piece('rose'),rank:3}],equipped:{weapon:'rose'},dungeonMarks:{forest:3,roots:99,fake:7},dungeonBook:{forest:true}}]));
 const r=parseBackup(makeBackup(profiles));assert.equal(r.version,8);for(const p of Object.values(r.profiles)){assert.equal(treasureMarks(p,'forest'),3);assert.equal(treasureMarks(p,'roots'),4);assert(!p.dungeonMarks.fake);assert.equal(p.inventory[0].name,'黑薔薇龍刺');assert.equal(p.inventory[0].power,31);assert(p.dungeonBook.rose);assert.equal(p.equipped.weapon,'rose');}
 assert.deepEqual(sanitizeProfile({level:10},'mage').dungeonMarks,{});
});
test('actual basic, controlled, skill and boss damage, ward, healing and mixed 2/3 pieces alter calculations',()=>{
 const a=equipped(['forest','marsh','ruins']),b=equipped(['temple','shrine','volcano']),c=equipped(['castle','moonprison','frost']),d=equipped(['astral','bloom','toxin'],'flower'),e=equipped(['pollen','roots','rose']);
 const enemy={hp:100,maxHp:100,kind:'slime'};assert.equal(treasureDamage(a,enemy,'attack'),1.12);assert.equal(treasureDamage(a,enemy,'spin'),1);assert.equal(treasureHazard(a),.75);assert.equal(combatBonuses(a).speed,.06);assert.equal(combatBonuses(a).regen,2);assert.equal(combatBonuses(a).damage,1.08);
 assert.equal(treasureDamage(b,enemy,'spin'),1.28);assert.equal(combatBonuses(b).cooldown,.94);assert.equal(treasureDamage(c,{...enemy,frozen:1},'attack'),1.2);c.hp=1;assert.equal(treasureDefense(c),.88);assert(combatBonuses(c).crit>=.13);assert.equal(treasureHealing(d),1.15*1.15);assert.equal(treasureDamage(e,{...enemy,kind:'boss'},'spin'),1.2);assert.equal(treasureCount(e,'rose_covenant'),3);
 for(const p of [a,b,c,d,e]){p.talentsEnabled=false;assert.equal(treasureDamage(p,enemy,'spin'),1);assert.equal(treasureDefense(p),1);}
});
test('poison, mana recovery, low-health shield really trigger with cooldown; no unearned reward in ordinary room',()=>{
 const d=equipped(['toxin']),e=equipped(['pollen','roots']);const enemy={hp:100,maxHp:100};const flash=()=>{};
 treasureOnHit(d,enemy,'spin',flash);assert.equal(enemy.dot,8);assert.equal(enemy.dotUntil,3);assert.equal(d.procs.treasureToxin,4);e.mp=50;treasureOnHit(e,enemy,'spin',flash);assert.equal(e.mp,54);treasureOnHit(e,enemy,'spin',flash);assert.equal(e.mp,54);e.hp=1;treasureTick(e,flash);assert.equal(e.shield,1.2);e.shield=0;treasureTick(e,flash);assert.equal(e.shield,0);
 const g=createGame('forest',false,true),p=addPlayer(g,'p','mage',freshProfile());tick(g);g.enemies.forEach(e=>e.hp=0);tick(g);assert(!p.profile.dungeonBook.forest);
});
test('the weapon and complete moonfire set alter real engine skill damage, not only summary values',()=>{
 const trial=items=>{const g=createGame('forest',false,true),p=addPlayer(g,'p','warrior',{...freshProfile(),inventory:items,equipped:Object.fromEntries(items.map(i=>[i.slot,i.id]))});tick(g);g.walls=[];g.terrain=null;p.x=400;p.y=320;const e=g.enemies[0];g.enemies=[e];Object.assign(e,{hp:9000,maxHp:10000,x:455,y:320,cd:999,frozen:0,armor:0});setInput(g,p.id,{action:'skill',aimX:e.x,aimY:e.y});tick(g);return 9000-e.hp;};
 const plain=[{...piece('volcano'),set:''},{...piece('temple'),set:''},{...piece('shrine'),set:''}];
 assert(trial([piece('volcano'),piece('temple'),piece('shrine')])>trial(plain));
});
