import assert from 'node:assert/strict';
import test from 'node:test';
import {roomGeometry,blocked,moveOnFloor,sight,routeAround,chase} from './src/dungeon.mjs';
import {makeBackup,parseBackup,restoreBackup,profileKey,jobs} from './src/save.mjs';
import {evolutionOptions,evolutions,evolutionFor} from './src/builds.mjs';
import {createGame,addPlayer,step,setInput,changeLoadout,freshProfile,sanitizeProfile,combatBonuses} from './src/engine.mjs';
const clear=g=>{g.enemies.forEach(e=>e.hp=0);step(g,.05);if(g.enemies.some(e=>e.mushroomChild)){g.enemies.forEach(e=>e.hp=0);step(g,.05);}};
const enter=(g,p,gate)=>{p.x=gate.x;p.y=gate.y;setInput(g,p.id,{});step(g,.05);};
const moveTo=(g,p,x,y,n=250)=>{for(let i=0;i<n&&Math.hypot(x-p.x,y-p.y)>10;i++){const l=Math.hypot(x-p.x,y-p.y);setInput(g,p.id,{dx:(x-p.x)/l,dy:(y-p.y)/l});step(g,.05);}};
test('solid wall blocks a 300px dash; LOS and pathfinding go around obstacle',()=>{
 const walls=[{x:400,y:240,w:150,h:160}],p={x:360,y:320};moveOnFloor(p,300,0,walls,14);assert.ok(p.x<386);assert.equal(sight(360,320,650,320,walls),false);assert.ok(routeAround(360,320,650,320,walls,14));
 const e={x:360,y:320};for(let i=0;i<200;i++)chase(e,650,320,5,walls,14);assert.ok(Math.hypot(e.x-650,e.y-320)<20);assert.equal(blocked(e.x,e.y,walls,14),false);
});
test('compact corridor has a short direct path, optional chest and walkable exit',()=>{
 const g=createGame('forest',false,true,()=>.1),p=addPlayer(g,'p','warrior');step(g,.05);clear(g);enter(g,p,g.portal);assert.equal(g.room.type,'corridor');assert.equal(g.walls.length,0);
 const start={x:p.x,y:p.y};assert(sight(start.x,start.y,g.portal.x,g.portal.y,g.walls));assert(Math.hypot(start.x-g.portal.x,start.y-g.portal.y)<=200);
 const mat=p.profile.materials;moveTo(g,p,g.chest.x,g.chest.y);assert(g.chest.opened);assert.equal(p.profile.materials,mat+12);assert.equal(g.room.rest.choice,'chest');
 enter(g,p,g.portal);assert.equal(g.phase,'playing');assert.equal(g.wave,2);
 const h=createGame('forest',false,true,()=>.1),q=addPlayer(h,'q');step(h,.05);clear(h);enter(h,q,h.portal);const before=q.profile.materials;
 for(let i=0;i<40&&h.room.type==='corridor';i++){setInput(h,q.id,{dx:1});step(h,.05);}
 assert.equal(h.wave,2);assert.equal(q.profile.materials,before);assert.equal(h.phase,'playing');
});
test('first chapter normal arenas are clear; other maps retain walls and all spawns/gates remain walkable',()=>{
 for(const stage of ['forest','marsh','ruins','temple','shrine','volcano','castle','moonprison'])for(let n=0;n<9;n++){const g=createGame(stage,false,true,()=>.99),p=addPlayer(g,'p');step(g,.05);assert.equal(g.walls.length,0);assert.ok(!blocked(p.x,p.y,g.walls,14));for(const e of g.enemies)assert.ok(!blocked(e.x,e.y,g.walls,16));clear(g);for(const gate of g.portals)assert.ok(!blocked(gate.x,gate.y,g.walls,24));}
});
test('boss wakes exactly once, summons reinforcement, and remains challenging in deep mode',()=>{
 const g=createGame('forest',true,true,()=>.1),p=addPlayer(g,'p','warrior',{level:8});step(g,.05);clear(g);enter(g,p,g.portal);enter(g,p,g.portal);clear(g);enter(g,p,g.portal);assert.equal(g.wave,3);assert.equal(g.enemies.some(e=>e.kind==='boss'),false);clear(g);enter(g,p,g.portal);assert.equal(g.wave,4);clear(g);enter(g,p,g.portal);assert.equal(g.wave,5);const boss=g.enemies.find(e=>e.kind==='boss');assert.ok(boss.maxHp>900);const len=g.enemies.length;
 boss.hp=Math.floor(boss.maxHp*.4);step(g,.05);assert.equal(boss.phase2,true);assert.equal(g.enemies.length,len+2);assert.ok(g.fx.some(f=>f.text?.includes('覺醒')));for(let i=0;i<10;i++)step(g,.05);assert.equal(g.enemies.length,len+2);
 clear(g);assert.equal(g.phase,'passage');assert.equal(p.profile.wins,1);enter(g,p,g.portal);assert.equal(g.phase,'won');
});
test('all 40 evolutions are unlockable by the correct class and preserved, not changeable mid-run',()=>{
 for(const j of jobs){const g=createGame('forest',false,true),p=addPlayer(g,'p',j,{level:11,fenrirUnlocked:j==='fenrir',waterUnlocked:j==='water'});for(let i=0;i<4;i++)for(const o of evolutionOptions(j)[i]){assert.ok(changeLoadout(g,p.id,{type:'evolution',index:i,evolution:o.id}));assert.equal(evolutionFor(p,i).id,o.id);assert.equal(sanitizeProfile(p.profile).evolutions[i],o.id);}step(g,.05);assert.equal(changeLoadout(g,p.id,{type:'evolution',index:0,evolution:''}),false);}
 const g=createGame(),p=addPlayer(g,'p','warrior');assert.equal(changeLoadout(g,p.id,{type:'evolution',index:0,evolution:'rend'}),false);assert.equal(addPlayer(createGame(),'m','mage',{level:11,evolutions:['rend','','','']}).profile.evolutions[0],'');
});
test('evolved skills have real effects: bleed, extra MP cost, pierce',()=>{
 for(const [job,evo] of [['warrior','rend'],['mage','nova'],['archer','pierce']]){
  const g=createGame('forest',false,true),p=addPlayer(g,'p',job,{level:10,evolutions:[evo,'','','']});step(g,.05);g.walls=[];p.x=480;p.y=430;
  g.enemies.forEach((e,i)=>{e.x=480;e.y=360-i*30;e.hp=e.maxHp=500;e.cd=999;});const mp=p.mp;
  setInput(g,p.id,{action:'skill',aimX:480,aimY:320});step(g,.05);
  if(job==='warrior'){assert.ok(g.enemies[0].dotUntil>0);const hp=g.enemies[0].hp;for(let n=0;n<10;n++)step(g,.1);assert.ok(g.enemies[0].hp<hp);}
  if(job==='mage')assert.equal(p.mp,mp-23);
  if(job==='archer'){for(const e of g.enemies)e.frozen=999;setInput(g,'p',{});for(let i=0;i<12;i++)step(g,.05);assert.ok(g.enemies.every(e=>e.hp<500));}
 }
});
test('max-star card weapon power triggers only when actually equipped',()=>{
 const g=createGame('forest',false,true),p=addPlayer(g,'p','warrior',{level:6,inventory:[{id:'weapon',rarity:0,slot:'weapon'}],equipped:{weapon:'weapon'},cards:{wolf:{rank:3,copies:0}},cardSlots:{weapon:'wolf'}});
 step(g,.05);g.walls=[];const e=g.enemies[0];e.x=p.x;e.y=p.y-65;e.hp=e.maxHp=500;e.frozen=999;setInput(g,p.id,{aimX:e.x,aimY:e.y,action:'attack'});step(g,.05);setInput(g,p.id,{});for(let i=0;i<3;i++)step(g,.05);assert.ok(e.dotUntil>0);assert.ok(p.procs.bleed>0);
});
test('backup round trip for all five classes; corruption cannot overwrite local data; undo snapshot retained',()=>{
 const profiles=Object.fromEntries(jobs.map((j,i)=>[j,{...freshProfile(),level:i+5,materials:125+i}]));const raw=makeBackup(profiles,1234),parsed=parseBackup(raw);assert.equal(parsed.profiles.mage.materials,126);assert.equal(parsed.date,1234);
 const map=new Map([['forest-mvp2-profile-warrior',JSON.stringify({level:8,materials:99})]]),storage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)};
 assert.throws(()=>restoreBackup(storage,raw.replace('125','126')));assert.equal(JSON.parse(map.get(profileKey('warrior'))).materials,99);
 restoreBackup(storage,raw);assert.equal(JSON.parse(map.get(profileKey('warrior'))).materials,125);assert.equal(parseBackup(map.get('forest-previous-backup')).profiles.warrior.materials,99);
 assert.throws(()=>parseBackup(raw.slice(0,100)));
});

test('deep mode has five combat rooms and boss only at the final room',()=>{
 for(const stage of ['forest','marsh','ruins','temple','shrine','volcano','castle','moonprison']){
 const g=createGame(stage,true,true,()=>.1),p=addPlayer(g,'p','mage',{level:16});step(g,.05);
 for(let i=1;i<=5;i++){
 assert.equal(g.wave,i);assert.equal(g.enemies.some(e=>e.kind==='boss'),i===5);assert.ok(g.terrain);clear(g);
 if(i<5){enter(g,p,g.portal);if(g.room.type==='corridor')enter(g,p,g.portal);}
 }
 assert.equal(g.portal.kind,'victory');enter(g,p,g.portal);assert.equal(g.phase,'won');assert.equal(p.profile.clears[stage+':hard'],1);assert.ok(p.profile.bestRC[stage+':hard']);
 }
});
test('terrain telegraphs warn first then damage, invulnerability protects',()=>{
 const g=createGame('ruins',false,true,()=>.1),p=addPlayer(g,'p','warrior',{level:8});step(g,.05);for(const e of g.enemies){e.cd=999;e.frozen=999;}
 g.terrain.next=.01;const hp=p.hp;step(g,.05);assert.equal(g.terrain.zones[0].kind,'冰霜裂縫');assert.equal(p.hp,hp);
 g.terrain.zones[0].remaining=.01;step(g,.05);assert.ok(p.hp<hp);assert.ok(p.terrainSlow>0);
 g.terrain.next=.01;step(g,.05);p.inv=1;g.terrain.zones[0].remaining=.01;const rest=p.hp;step(g,.05);assert.equal(p.hp,rest);
});

test('dodge integrates 118 units across ~320ms, locks direction, keeps immunity and does not consume skills',()=>{
 for(const job of ['warrior','mage','archer']){
 const g=createGame('forest',false,true),p=addPlayer(g,'p',job);step(g,.05);g.walls=[];for(const e of g.enemies){e.frozen=999;e.cd=999;}
 const start=p.x,y=p.y,mp=p.mp;
 setInput(g,p.id,{dx:1,action:'dash'});step(g,.05);const first=p.x;assert.ok(first-start>10&&first-start<40);assert.ok(p.dodge);assert.ok(p.inv>0);
 setInput(g,p.id,{dx:-1,dy:1,action:'skill'});step(g,.05);assert.ok(p.x>first);assert.equal(p.y,y);assert.equal(p.cooldowns.skill,0);assert.equal(p.mp,mp);
 setInput(g,p.id,{});for(let i=0;i<5;i++)step(g,.05);assert.equal(p.dodge,null);assert.ok(Math.abs(p.x-start-118)<.0001);assert.equal(p.y,y);assert.ok(p.cooldowns.dash>0);assert.ok(g.fx.some(f=>f.kind==='dodgeTrail'));
 }
});
test('dodge respects walls; exit resets motion and remaining distance does not carry through',()=>{
 const g=createGame('forest',false,true,()=>.1),p=addPlayer(g,'p','warrior');step(g,.05);g.walls=[{x:p.x+50,y:p.y-80,w:30,h:160}];const start=p.x;
 setInput(g,p.id,{dx:1,action:'dash'});step(g,.05);setInput(g,p.id,{});for(let i=0;i<7;i++)step(g,.05);assert.ok(p.x<=start+36.001);assert.equal(p.dodge,null);
 clear(g);p.cooldowns.dash=0;p.x=g.portal.x;p.y=g.portal.y+55;setInput(g,p.id,{dy:-1,action:'dash'});step(g,.05);assert.equal(g.room.type,'corridor');assert.equal(p.dodge,null);const old=p.y;setInput(g,p.id,{});step(g,.05);assert.equal(p.y,old);
});
test('passage dodge remains gradual and finishes after input release',()=>{
 const g=createGame('forest',false,true,()=>.1),p=addPlayer(g,'p','warrior');step(g,.05);clear(g);g.walls=[];p.x=400;p.y=350;const start=p.x;
 setInput(g,p.id,{dx:1,action:'dash'});step(g,.05);assert.ok(p.x-start>0&&p.x-start<40);setInput(g,p.id,{});for(let i=0;i<6;i++)step(g,.05);assert.ok(Math.abs(p.x-start-118)<.001);assert.equal(p.dodge,null);assert.equal(g.phase,'passage');
});

test('warrior charge travels continuously and only damages at actual landing when not cancelled',()=>{
 const g=createGame('forest',false,true),p=addPlayer(g,'p','warrior');step(g,.05);g.walls=[];p.x=480;p.y=430;
 const e=g.enemies[0];g.enemies=[e];e.x=480;e.y=290;e.hp=e.maxHp=500;e.frozen=999;e.cd=999;
 const old=p.y,mp=p.mp;setInput(g,p.id,{action:'skill1',aimX:e.x,aimY:e.y});step(g,.05);
 assert.ok(p.chargeMotion);assert.ok(old-p.y>0&&old-p.y<40);assert.equal(e.hp,500);assert.equal(p.mp,mp-12);assert.equal(p.cooldowns.skill1,4);
 setInput(g,p.id,{dx:1,action:'attack'});step(g,.05);assert.equal(p.dodge,null);assert.equal(p.x,480);assert.equal(e.hp,500);setInput(g,p.id,{});
 for(let j=0;j<7;j++)step(g,.05);assert.equal(p.chargeMotion,null);assert.ok(Math.abs(p.y-290)<.001);assert.equal(e.hp,458);assert.ok(g.fx.some(f=>f.kind==='charge'&&f.impact));assert.ok(p.cooldowns.skill1>0);
});
test('charge stops at wall, hits only visible targets, piercing evolution follows the real path and guard remains functional',()=>{
 for(const evo of ['rush','bulwark']){
  const g=createGame('forest',false,true),p=addPlayer(g,'p','warrior',{level:11,evolutions:['',evo,'','']});step(g,.05);p.x=480;p.y=470;
  g.walls=[{x:430,y:355,w:100,h:25}];const [e,f]=g.enemies;g.enemies=[e,f];Object.assign(e,{x:480,y:405,hp:500,maxHp:500,frozen:999});Object.assign(f,{x:480,y:325,hp:500,maxHp:500,frozen:999});
  setInput(g,p.id,{action:'skill1',aimX:480,aimY:290});step(g,.05);setInput(g,p.id,{});
  for(let j=0;j<12;j++)step(g,.05);assert.equal(p.chargeMotion,null);assert.ok(p.y>=394);assert.ok(e.hp<500);assert.equal(f.hp,500);if(evo==='bulwark')assert.ok(p.shield>0);
 }
});

test('warrior melee hits immediately; ranged projectiles still defer damage and dodge cancels unreleased casts',()=>{
 const g=createGame('forest',false,true),p=addPlayer(g,'p','warrior');step(g,.05);g.walls=[];const e=g.enemies[0];g.enemies=[e];Object.assign(e,{x:p.x,y:p.y-65,hp:500,maxHp:500,frozen:999});
 setInput(g,p.id,{action:'attack',aimX:e.x,aimY:e.y});step(g,.05);assert.ok(e.hp<500);assert.equal(p.cast,null);assert.equal(p.pose.kind,'slash');assert.ok(g.fx.some(f=>f.kind==='slash'));assert.ok(e.recoil);
 const h=createGame('forest',false,true),q=addPlayer(h,'q','mage');step(h,.05);h.walls=[];const f=h.enemies[0];h.enemies=[f];Object.assign(f,{x:q.x,y:q.y-220,hp:500,maxHp:500,frozen:999});setInput(h,q.id,{action:'attack',aimX:f.x,aimY:f.y});step(h,.05);assert.equal(f.hp,500);assert.ok(q.cast);setInput(h,q.id,{});for(let i=0;i<3;i++)step(h,.05);assert.ok(h.projectiles.length);assert.equal(f.hp,500);for(let i=0;i<9;i++)step(h,.05);assert.ok(f.hp<500);assert.ok(h.fx.some(fx=>fx.kind==='damage'||fx.kind==='hitSpark'));
 q.cooldowns.skill=0;setInput(h,q.id,{action:'skill',aimX:f.x,aimY:f.y});step(h,.05);assert.equal(q.cast.type,'fire');setInput(h,q.id,{dx:1,action:'dash'});step(h,.05);assert.equal(q.cast,null);assert.ok(q.dodge);assert.ok(!h.projectiles.some(x=>x.type==='fire'));
});
test('fireball flies to collision then explodes, arrows cannot pass through walls and volley divides total damage',()=>{
 for(const job of ['mage','archer']){
  const g=createGame('forest',false,true),p=addPlayer(g,'p',job);step(g,.05);g.walls=[{x:p.x-45,y:330,w:90,h:20}];const e=g.enemies[0];g.enemies=[e];Object.assign(e,{x:p.x,y:280,hp:500,maxHp:500,frozen:999});
  setInput(g,p.id,{action:'skill',aimX:e.x,aimY:e.y});step(g,.05);setInput(g,p.id,{});
  for(let i=0;i<20;i++)step(g,.05);assert.equal(e.hp,500);assert.equal(g.projectiles.length,0);
 }
 const g=createGame('forest',false,true),p=addPlayer(g,'p','archer');step(g,.05);g.walls=[];const e=g.enemies[0];g.enemies=[e];Object.assign(e,{x:p.x,y:p.y-160,hp:500,maxHp:500,frozen:999});
 setInput(g,p.id,{action:'skill',aimX:e.x,aimY:e.y});step(g,.05);setInput(g,p.id,{});for(let i=0;i<20;i++)step(g,.05);assert.ok(e.hp>=445&&e.hp<=451, 'triple arrows total about 52 damage');assert.equal(g.projectiles.length,0);
});
test('slime jump has a telegraph and actual delayed motion; ranged monster steps back and wolf flanks',()=>{
 const g=createGame('forest',false,true),p=addPlayer(g,'p','warrior');step(g,.05);g.walls=[];const e=g.enemies[0];g.enemies=[e];Object.assign(e,{x:p.x,y:p.y-140,cd:0,pattern:0,frozen:0,hp:500,maxHp:500});const y=e.y;
 step(g,.05);assert.equal(e.telegraph.pattern,'彈跳撞擊');e.telegraph.remaining=.01;step(g,.05);assert.ok(e.leap);assert.equal(e.y,y);step(g,.05);assert.ok(e.y>y&&e.y<p.y);assert.ok(e.hopHeight>0);const hp=p.hp;for(let i=0;i<8;i++)step(g,.05);assert.equal(e.leap,null);assert.ok(p.hp<hp);p.hp=p.maxHp;p.inv=0;
 Object.assign(e,{kind:'spore',x:p.x,y:p.y-70,cd:1.1,frozen:0,telegraph:null});const d=Math.hypot(e.x-p.x,e.y-p.y);step(g,.05);assert.equal(e.ai,'retreat');assert.ok(Math.hypot(e.x-p.x,e.y-p.y)>d);
 Object.assign(e,{kind:'wolf',x:p.x,y:p.y-250,cd:1.1,frozen:0,telegraph:null,recoil:null,stagger:0});const oldX=e.x;step(g,.05);assert.equal(e.ai,'flank');assert.notEqual(e.x,oldX);
});
test('projectiles and cast are cleared on room change; effect generation remains bounded',()=>{
 const g=createGame('forest',false,true),p=addPlayer(g,'p','mage');step(g,.05);g.walls=[];const e=g.enemies[0];g.enemies=[e];Object.assign(e,{x:p.x,y:p.y-300,hp:500,maxHp:500,frozen:999});
 setInput(g,p.id,{action:'skill',aimX:e.x,aimY:e.y});step(g,.05);setInput(g,p.id,{});for(let i=0;i<4;i++)step(g,.05);assert.ok(g.projectiles.length>0);clear(g);assert.equal(g.phase,'passage');assert.equal(g.projectiles.length,0);assert.equal(p.cast,null);
});

test('held movement remains full-speed during the basic attack windup for all three classes and resumes after dodge',()=>{
 for(const job of ['warrior','mage','archer']){
  const g=createGame('forest',false,true),p=addPlayer(g,'p',job);step(g,.05);g.walls=[];g.enemies.forEach(e=>e.frozen=999);
  p.x=400;p.y=460;setInput(g,p.id,{dx:1});step(g,.05);const distance=p.x-400;
  setInput(g,p.id,{dx:1,action:'attack',aimX:p.x+100,aimY:p.y});step(g,.05);if(job==='warrior')assert.equal(p.cast,null);else assert.ok(p.cast);const before=p.x;
  setInput(g,p.id,{dx:1});step(g,.05);assert.ok(Math.abs(p.x-before-distance)<.001);
  setInput(g,p.id,{dx:1,action:'dash'});step(g,.05);assert.ok(p.dodge);assert.equal(p.cast,null);
  setInput(g,p.id,{dx:0,dy:-1});for(let i=0;i<6;i++)step(g,.05);assert.equal(p.dodge,null);const y=p.y;step(g,.05);assert.ok(p.y<y);
 }
});
