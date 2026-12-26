import {growth} from './src/combat-balance.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame, addPlayer, setInput, step, removePlayer } from './src/engine.mjs';
test('class ranges, movement, cooldowns, and dodge',()=>{
 const g=createGame(), w=addPlayer(g,'w','warrior'),m=addPlayer(g,'m','mage');step(g,.05);
 g.enemies.length=1;const e=g.enemies[0];e.x=435;e.y=250;
 setInput(g,'w',{aimX:e.x,aimY:e.y,action:'attack'});
 setInput(g,'m',{aimX:e.x,aimY:e.y,action:'attack'});step(g,.05);
 assert.equal(e.hp,e.maxHp-16);assert.ok(w.cooldowns.attack>0);
 const before=w.x;setInput(g,'w',{dx:1,dy:0,action:'dash'});step(g,.05);assert.ok(w.x-before>0&&w.x-before<45);assert.ok(w.inv>0);setInput(g,'w',{});for(let i=0;i<6;i++)step(g,.05);assert.ok(Math.abs(w.x-before-118)<.001);assert.equal(w.dodge,null);
 assert.doesNotThrow(()=>JSON.stringify(g));removePlayer(g,'w');assert.equal(g.players.length,1);
});
test('waves escalate and produce distinct win/loss states',()=>{
 const g=createGame();const p=addPlayer(g,'p','archer');step(g,.05);
 for(let i=1;i<=3;i++){assert.equal(g.wave,i);for(const e of g.enemies)e.hp=0;step(g,.05);}
 assert.equal(g.phase,'won');
 const lose=createGame();addPlayer(lose,'p','warrior').hp=0;step(lose,.05);
 assert.equal(lose.phase,'lost');assert.equal(p.job,'archer');
});
test('enemy telegraph hits stationary player but not invulnerable one',()=>{
 const g=createGame();const p=addPlayer(g,'p','warrior');step(g,.05);
 const e=g.enemies[0];e.telegraph={x:p.x,y:p.y,radius:55,remaining:.03};
 step(g,.05);assert.equal(p.hp,p.maxHp-13);
 e.telegraph={x:p.x,y:p.y,radius:300,remaining:.03};
 setInput(g,'p',{dx:1,action:'dash'});step(g,.05);assert.equal(p.hp,p.maxHp-13);
});

import {skills,changeLoadout,sanitizeProfile} from './src/engine.mjs';
test('each class has four distinct skills, each activates with cooldown and MP',()=>{
 for(const job of ['warrior','mage','archer'])for(let n=0;n<4;n++){
  const g=createGame(),p=addPlayer(g,'p',job);step(g,.05);const e=g.enemies[0];e.x=p.x;e.y=p.y-65;
  const action=n===0?'skill':'skill'+n;setInput(g,'p',{aimX:e.x,aimY:e.y,action});step(g,.05);
  assert.equal(p.cooldowns[action],skills[job][n].cd);assert.ok(p.mp<p.maxMp);if(job==='warrior'&&n===1){assert.ok(g.chargeMotion||p.chargeMotion||g.fx.some(f=>f.kind==='charge'));setInput(g,'p',{});for(let i=0;i<4;i++)step(g,.05);}assert.ok(g.fx.some(f=>f.kind===skills[job][n].kind));
 }
});
test('ice and lightning combo, MP and cooldown prevent repeat cast',()=>{
 const g=createGame(),p=addPlayer(g,'p','mage');step(g,.05);const e=g.enemies[0];e.x=p.x;e.y=p.y-100;e.hp=e.maxHp=200;
 setInput(g,'p',{aimX:e.x,aimY:e.y,action:'skill1'});step(g,.05);assert.ok(e.frozen>0);
 const hp=e.hp;setInput(g,'p',{aimX:e.x,aimY:e.y,action:'skill2'});step(g,.05);assert.ok(hp-e.hp>=72);assert.ok(g.fx.some(f=>f.kind==='combo'));
 const before=e.hp;setInput(g,'p',{aimX:e.x,aimY:e.y,action:'skill2'});step(g,.05);assert.equal(e.hp,before);
});
test('kills award XP and gear, boss guarantees loot, save roundtrip and skill upgrade',()=>{
 const g=createGame(),p=addPlayer(g,'p','warrior');step(g,.05);
 for(let i=1;i<=3;i++){for(const e of g.enemies)e.hp=0;step(g,.05)}
 assert.equal(g.phase,'won');assert.equal(p.profile.wins,1);assert.ok(p.profile.level>1);assert.ok(p.profile.inventory.length>0);
 assert.ok(p.profile.inventory.some(i=>i.rarity>=2));assert.ok(p.profile.points>0);
 assert.ok(changeLoadout(g,'p',{type:'upgrade',index:0}));assert.equal(p.profile.upgrades[0],1);
 const saved=sanitizeProfile(JSON.parse(JSON.stringify(p.profile)));assert.deepEqual(saved,p.profile);const next=addPlayer(createGame(),'p','warrior',saved);assert.equal(next.maxHp,p.maxHp);assert.equal(next.profile.level,p.profile.level);
 assert.equal(changeLoadout(g,'p',{type:'equip',item:'not-owned'}),false);
});
import {stageAvailable,upgradeCost,stages} from './src/engine.mjs';
test('MVP2 saves migrate and sequential stages unlock with distinct enemies and deep challenge',()=>{
 const old=sanitizeProfile({level:6,wins:3,kills:20,inventory:[{id:'old',slot:'weapon',rarity:2}],equipped:{weapon:'old'}});
 assert.equal(old.level,6);assert.equal(old.inventory[0].power,16);assert.ok(stageAvailable(old,'marsh'));assert.ok(stageAvailable(old,'forest',true));assert.ok(!stageAvailable(old,'ruins'));
 const g=createGame('marsh'),p=addPlayer(g,'p','warrior',old);step(g,.05);assert.ok(g.enemies.some(e=>e.kind==='spore'));
 for(let i=0;i<3;i++){for(const e of g.enemies)e.hp=0;step(g,.05)}
 if(g.enemies.some(e=>e.mushroomChild)){for(const e of g.enemies)e.hp=0;step(g,.05);}
 assert.equal(g.phase,'won');assert.ok(stageAvailable(p.profile,'ruins'));assert.ok(stageAvailable(p.profile,'marsh',true));assert.ok(p.profile.best.marsh>0);
 const normal=createGame('ruins'),hard=createGame('ruins',true);addPlayer(normal,'p');addPlayer(hard,'p');step(normal,.05);step(hard,.05);assert.ok(hard.enemies[0].hp>normal.enemies[0].hp);assert.ok(normal.enemies.some(e=>e.kind==='wisp'));
});
test('treasure, finite potion count, salvage and forge persist safely',()=>{
 const g=createGame(),p=addPlayer(g,'p','warrior');step(g,.05);for(const e of g.enemies)e.hp=0;step(g,.05);
 assert.ok(g.chest&&!g.chest.opened);p.x=g.chest.x;p.y=g.chest.y;setInput(g,'p',{});step(g,.05);assert.ok(g.chest.opened);assert.equal(p.potions,3);
 const materials=p.profile.materials;step(g,.05);assert.equal(p.profile.materials,materials);
 p.hp=20;setInput(g,'p',{action:'potion'});step(g,.05);assert.ok(p.hp>20);assert.equal(p.potions,2);
 p.profile.inventory.push({id:'forge-test',slot:'weapon',rarity:1,name:'暮林武裝',rank:0,power:10},{id:'salvage-test',slot:'weapon',rarity:0,name:'木柄短刃',rank:0,power:4});p.profile.materials=100;assert.ok(changeLoadout(g,'p',{type:'equip',item:'forge-test'}));assert.equal(changeLoadout(g,'p',{type:'salvage',item:'forge-test'}),false);
 assert.ok(changeLoadout(g,'p',{type:'salvage',item:'salvage-test'}));const item=p.profile.inventory.find(i=>i.id==='forge-test'),cost=upgradeCost(item),before=p.profile.materials;assert.ok(changeLoadout(g,'p',{type:'forge',item:'forge-test'}));assert.equal(p.profile.materials,before-cost);assert.equal(item.power,13);assert.equal(item.rank,1);
 assert.equal(sanitizeProfile(p.profile).inventory.find(i=>i.id==='forge-test').power,13);
});
test('distinct boss hazard patterns: poisonous lingering fog and locked crystal beam',()=>{
 for(const stage of ['marsh','ruins']){const g=createGame(stage),p=addPlayer(g,'p');step(g,.05);for(let wave=0;wave<2;wave++){for(const e of g.enemies)e.hp=0;step(g,.05);}
 const e=g.enemies.find(e=>e.kind==='boss');g.enemies=[e];p.x=e.x;p.y=e.y+100;e.pattern=stage==='marsh'?0:1;e.cd=0;step(g,.05);
 if(stage==='marsh'){assert.equal(e.telegraph.pattern,'腐蕈毒霧');e.telegraph.remaining=.01;step(g,.05);assert.equal(g.hazards.length,1)}
 else{assert.equal(e.telegraph.pattern,'星晶光束');assert.equal(e.telegraph.shape,'strip');assert(!e.telegraph.extra?.length)}
 }
});
import {specialties,routeOptions,selectRoute,combatBonuses,affixLabel} from './src/engine.mjs';
function walkInto(g,p,gate){p.x=gate.x;p.y=gate.y;setInput(g,p.id,{});step(g,.05);}
function clearRoom(g){for(const e of g.enemies)e.hp=0;step(g,.05);}
test('physical branches lead to elite combat and cursed boss with distinct rewards',()=>{
 const g=createGame('forest',false,true,()=>.99),p=addPlayer(g,'p','warrior');step(g,.05);clearRoom(g);
 assert.equal(g.phase,'passage');assert.equal(g.wave,1);assert.equal(g.enemies.length,0);assert.equal(g.portals.length,3);assert.equal(routeOptions(g).length,3);
 const before=g.time;step(g,.1);assert.equal(g.time,before);assert.equal(selectRoute(g,'p','elite'),false);
 const elite=g.portals.find(o=>o.route==='elite');walkInto(g,p,elite);assert.equal(g.phase,'playing');assert.equal(g.wave,2);
 assert.equal(g.room.type,'elite');assert.equal(g.enemies.length,5);assert.ok(g.enemies.every(e=>e.elite));
 clearRoom(g);assert.equal(g.phase,'passage');assert.ok(p.profile.inventory.some(i=>i.rarity===2));
 const curse=g.portals.find(o=>o.route==='curse');walkInto(g,p,curse);assert.equal(g.wave,3);
 const boss=g.enemies.find(e=>e.kind==='boss');assert.ok(boss.maxHp>=Math.round(515*1.3));const mat=p.profile.materials,gear=p.profile.inventory.length;
 clearRoom(g);assert.equal(g.phase,'passage');assert.ok(p.profile.materials>=mat+32);const wins=p.profile.wins;walkInto(g,p,g.portal);assert.equal(g.phase,'won');assert.equal(p.profile.wins,wins);assert.ok(p.profile.inventory.length>=gear+2);
 assert.deepEqual(g.route,['菁英守衛廳','詛咒首領殿']);
});
test('specializations unlock at level 4, enforce class and camp selection, preserve in saves',()=>{
 for(const job of Object.keys(specialties)){const g=createGame(),p=addPlayer(g,'p',job);assert.equal(changeLoadout(g,'p',{type:'specialty',specialty:specialties[job][0].id}),false);p.profile.level=4;
 for(const spec of specialties[job])assert.ok(changeLoadout(g,'p',{type:'specialty',specialty:spec.id}));
 assert.equal(sanitizeProfile(p.profile).specialty,specialties[job][1].id);step(g,.05);assert.equal(changeLoadout(g,'p',{type:'specialty',specialty:'none'}),false)}
});
test('specialization changes actual combat power, cooldown affix applies, old gear migrates',()=>{
 const g=createGame(),p=addPlayer(g,'p','mage',{level:4,specialty:'pyromancer',inventory:[{id:'a',slot:'weapon',rarity:2,rank:0,affix:'swift'},{id:'b',slot:'armor',rarity:2,rank:0}],equipped:{weapon:'a',armor:'b'}});
 assert.equal(p.profile.inventory.find(i=>i.id==='b').affix,'');assert.equal(combatBonuses(p).cooldown,.91);assert.ok(affixLabel(p.profile.inventory[0]).includes('9'));
 step(g,.05);const e=g.enemies[0];e.x=p.x;e.y=p.y-80;e.hp=e.maxHp=300;
 setInput(g,'p',{action:'skill',aimX:e.x,aimY:e.y});step(g,.05);assert.equal(300-e.hp,Math.round(48*growth(4)*(1+Math.round(16*growth(4)*.17)/(16*growth(4)))*1.4));assert.equal(p.cooldowns.skill,2.8*.91);
 const invalid=addPlayer(createGame(),'p','warrior',{level:10,specialty:'pyromancer'});assert.equal(invalid.profile.specialty,'none');
});
import {monsterCards,cardCost,cardLabel,classSets,setCount,freshProfile} from './src/engine.mjs';
test('monster card pity, equipment-slot validation, duplicate upgrades and save migration',()=>{
 const g=createGame(),p=addPlayer(g,'p','warrior',{cardPity:{slime:4},inventory:[{id:'armor',slot:'armor',rarity:1}],equipped:{armor:'armor'}});
 step(g,.05);g.enemies[0].hp=0;step(g,.05);assert.equal(p.profile.cards.slime.rank,1);assert.equal(p.profile.cardPity.slime,undefined);
 assert.ok(changeLoadout(g,'p',{type:'cardEquip',card:'slime'}));assert.equal(p.profile.cardSlots.armor,'slime');assert.equal(combatBonuses(p).defense,.97);assert.equal(changeLoadout(g,'p',{type:'cardEquip',card:'wolf'}),false);
 assert.equal(changeLoadout(g,'p',{type:'cardUpgrade',card:'__proto__'}),false);
 assert.equal(changeLoadout(g,'p',{type:'cardUpgrade',card:'slime'}),false);p.profile.cards.slime.copies=2;
 assert.ok(changeLoadout(g,'p',{type:'cardUpgrade',card:'slime'}));assert.equal(p.profile.cards.slime.rank,2);assert.equal(p.profile.cards.slime.copies,0);assert.equal(combatBonuses(p).defense,.94);
 p.profile.cards.slime.copies=4;assert.ok(changeLoadout(g,'p',{type:'cardUpgrade',card:'slime'}));assert.equal(cardCost(3),0);assert.ok(cardLabel('slime',3).includes('9'));
 assert.deepEqual(sanitizeProfile(p.profile),p.profile);assert.ok(changeLoadout(g,'p',{type:'cardRemove',slot:'armor'}));assert.equal(combatBonuses(p).defense,1);
});
test('boss card guaranteed at pity and boss loot yields missing class set piece, set bonuses actually apply',()=>{
 const g=createGame(),p=addPlayer(g,'p','mage',{cardPity:{forest_boss:2},inventory:[{id:'w',slot:'weapon',rarity:2,set:'mage'},{id:'a',slot:'armor',rarity:2,set:'mage'}],equipped:{weapon:'w',armor:'a'}});
 assert.equal(setCount(p),2);assert.equal(combatBonuses(p).cooldown,.92);step(g,.05);
 // Spawn boss without side rewards so missing set slot is deterministic.
 g.wave=3;g.enemies=[{id:'boss',kind:'boss',x:480,y:180,hp:0,maxHp:515}];step(g,.05);
 assert.equal(g.phase,'won');assert.equal(p.profile.cards.forest_boss.rank,1);const item=p.profile.inventory.at(-1);assert.equal(item.set,p.job);assert.equal(item.slot,'accessory');assert.equal(item.name,classSets.mage.pieces.accessory);
 assert.equal(setCount(p),3);assert.equal(combatBonuses(p).regen>=3,true);assert.ok(combatBonuses(p).damage>=1.1);
});
test('new temple unlock gate, two new monsters and moon ring safe inner circle',()=>{
 const old=sanitizeProfile({level:12,clears:{forest:2,marsh:2,ruins:1}});assert.ok(stageAvailable(old,'temple'));assert.ok(!stageAvailable(freshProfile(),'temple'));
 const g=createGame('temple'),p=addPlayer(g,'p','warrior',old);step(g,.05);assert.ok(g.enemies.some(e=>e.kind==='sentry'));assert.ok(g.enemies.some(e=>e.kind==='phantom'));
 for(let n=0;n<2;n++){for(const e of g.enemies)e.hp=0;step(g,.05)}const boss=g.enemies.find(e=>e.kind==='boss');g.enemies=[boss];p.x=boss.x;p.y=boss.y+20;boss.pattern=1;boss.cd=0;step(g,.05);
 assert.equal(boss.telegraph.pattern,'月蝕環刃');assert.equal(boss.telegraph.inner,75);const hp=p.hp;boss.telegraph.remaining=.01;step(g,.05);assert.equal(p.hp,hp);
 boss.telegraph={x:boss.x,y:boss.y,radius:185,inner:75,remaining:.01,pattern:'月蝕環刃'};p.x=boss.x+120;p.y=boss.y;p.inv=0;step(g,.05);assert.ok(p.hp<hp);
});
test('physical gate is not a countdown; sanctuary requires approaching its object, then exit',()=>{
 const g=createGame('forest',false,true,()=>.99),p=addPlayer(g,'p','warrior');step(g,.05);clearRoom(g);
 assert.equal(g.phase,'passage');const portal=g.portals.find(o=>['spring','altar','hunter'].includes(o.route)),hp=p.hp;
 for(let n=0;n<100;n++)step(g,.1);assert.equal(g.phase,'passage');assert.equal(p.hp,hp);
 for(let n=0;n<120&&g.phase==='passage';n++){const dx=portal.x-p.x,dy=portal.y-p.y,l=Math.hypot(dx,dy);setInput(g,'p',{dx:dx/l,dy:dy/l});step(g,.05)}
 assert.equal(g.phase,'explore');assert.equal(g.wave,1);assert.equal(g.portal,null);assert.equal(g.room.claimed,false);
 walkInto(g,p,g.room.object);assert.ok(g.room.claimed);assert.ok(g.portal);assert.equal(g.wave,1);
 assert.ok(g.fx.some(f=>f.kind==='blessing'&&f.route===g.room.route));
 const boon={...p.boons};const potions=p.potions;for(let i=0;i<20;i++)step(g,.05);assert.deepEqual(p.boons,boon);assert.equal(p.potions,potions);
 walkInto(g,p,g.portal);assert.equal(g.phase,'playing');assert.equal(g.wave,2);
});
test('treasure and trap rooms are separate, award once, and traps damage but dodge protects',()=>{
 for(const route of ['treasure','trap']){
 const g=createGame('forest',false,true,()=>.99),p=addPlayer(g,'p','warrior');step(g,.05);clearRoom(g);
 const gate=g.portals.find(o=>['treasure','trap'].includes(o.route));gate.route=route;walkInto(g,p,gate);
 assert.equal(g.phase,'explore');assert.equal(g.room.type,route);assert.equal(g.portal,null);assert.equal(g.enemies.length,0);
 if(route==='trap'){const tr=g.room.traps[0];g.room.clock=.85;p.x=tr.x;p.y=tr.y;p.inv=0;const hp=p.hp;step(g,.05);assert.ok(p.hp<hp);const after=p.hp;p.inv=1;step(g,.05);assert.equal(p.hp,after);}
 const gear=p.profile.inventory.length,mat=p.profile.materials;p.inv=1;if(route==='trap'){walkInto(g,p,g.room.object);assert.equal(g.room.claimed,false);for(const seal of g.room.seals){p.inv=1;walkInto(g,p,seal);assert.equal(seal.lit,true);}}p.inv=1;walkInto(g,p,g.room.object);assert.ok(g.room.claimed);assert.ok(g.portal);assert.ok(p.profile.materials>=mat+14);assert.equal(p.profile.inventory.length,gear+1);assert.equal(p.profile.inventory.at(-1).rarity,route==='trap'?2:1);
 step(g,.05);assert.equal(p.profile.inventory.length,gear+1);walkInto(g,p,g.portal);assert.equal(g.wave,2);assert.equal(g.phase,'playing');
 }
});
test('different dungeon runs generate variants with three choices and preserve old profiles',()=>{
 const signatures=new Set();for(let i=0;i<25;i++){const g=createGame('forest',false,true,()=>.99);addPlayer(g,'p');step(g,.05);clearRoom(g);signatures.add(g.portals.map(o=>o.route).join(','));assert.equal(new Set(g.portals.map(o=>o.route)).size,3);}
 assert.ok(signatures.size>1);
});

import {doorCount} from './src/engine.mjs';
test('ordinary rooms have one exit, two or three doors are occasional and never auto-advance',()=>{
 assert.deepEqual([0,.59,.60,.84,.85,.99].map(doorCount),[1,1,2,2,3,3]);
 for(const [roll,count] of [[.1,1],[.7,2],[.99,3]]){
  const g=createGame('forest',false,true,()=>roll),p=addPlayer(g,'p');step(g,.05);clearRoom(g);
  assert.equal(g.phase,'passage');assert.equal(g.portals.length+(g.portal?1:0),count);
  const time=g.time;step(g,.1);assert.equal(g.time,time);assert.equal(g.wave,1);
  if(count===1){assert.equal(g.portal.kind,'corridor');assert.equal(routeOptions(g).length,0);walkInto(g,p,g.portal);assert.equal(g.phase,'explore');assert.equal(g.room.type,'corridor');walkInto(g,p,g.portal);assert.equal(g.phase,'playing');assert.equal(g.wave,2);clearRoom(g);assert.ok(g.portal);walkInto(g,p,g.portal);assert.equal(g.wave,3);clearRoom(g);assert.equal(g.portal.kind,'victory');walkInto(g,p,g.portal);assert.equal(g.phase,'won');}
  else{assert.equal(g.portals.length,count);assert.ok(g.portals.some(o=>['spring','altar','hunter'].includes(o.route)));}
 }
});

import {skillUpgradeStats} from './src/engine.mjs';
test('skill upgrade labels use exact cumulative bonus from actual damage and guard duration, including max level',()=>{
 const damage=[0,6,12,18],guard=[0,.15,.30,.45];
 for(let rank=0;rank<4;rank++){
  const s=skillUpgradeStats(rank);assert.equal(s.level,rank+1);assert.equal(s.max,rank===3);assert.equal(s.damagePercent,damage[rank]);assert.ok(Math.abs(s.guardBonus-guard[rank])<1e-8);
  const g=createGame('forest',false,true),p=addPlayer(g,'p','warrior',{level:4,points:3});
  for(let i=0;i<rank;i++)assert.ok(changeLoadout(g,'p',{type:'upgrade',index:0}));
  step(g,.05);g.walls=[];const e=g.enemies[0];g.enemies=[e];Object.assign(e,{x:p.x,y:p.y-50,hp:500,maxHp:500,frozen:999});
  setInput(g,p.id,{action:'skill',aimX:e.x,aimY:e.y});step(g,.05);
  assert.equal(500-e.hp,Math.round(50*s.damageMultiplier*1.075));
  const h=createGame('forest',false,true),q=addPlayer(h,'q','mage',{level:4,points:3});
  for(let i=0;i<rank;i++)assert.ok(changeLoadout(h,'q',{type:'upgrade',index:3}));
  step(h,.05);setInput(h,q.id,{action:'skill3'});step(h,.05);assert.ok(Math.abs(q.shield-(2.6+s.guardBonus))<.0001);
 }
 assert.equal(skillUpgradeStats(4).damagePercent,18);
});
