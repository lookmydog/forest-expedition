import test from 'node:test';
import assert from 'node:assert/strict';
import {autoBasicTarget,createGame,addPlayer,setInput,step,freshProfile,stages} from './src/engine.mjs';
import {runRoomWalls,moveOnFloor} from './src/dungeon.mjs';
import {manualAim,readControls,saveControls,CONTROL_KEY} from './src/control-preferences.mjs';
const mob=(id,x,y,extra={})=>({id,kind:'wolf',x,y,hp:10000,maxHp:10000,cd:999,slow:0,armor:0,frozen:999,pattern:0,...extra});
function setup(job='warrior',party=false){
 const g=createGame('forest',false,!party,()=>.01,{party}),p=addPlayer(g,'p',job);step(g,.05);g.partyLobby=false;g.walls=[];g.terrain=null;p.x=480;p.y=320;g.enemies=[];return {g,p};
}
test('manual default and settings persisted independently of direction and joystick',()=>{
 const data=new Map(),storage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};
 assert.equal(readControls(storage).autoAttack,false);
 saveControls(storage,{attackMode:'direction',joystick:'fixed',autoAttack:true,warriorHold:'charge',showBasicRange:false,showSkillRange:false,showDangerWarning:true});
 assert.deepEqual(readControls(storage),{attackMode:'direction',joystick:'fixed',autoAttack:true,warriorHold:'charge',showBasicRange:false,showSkillRange:false,showDangerWarning:true});
 data.set(CONTROL_KEY,JSON.stringify({autoAttack:'yes'}));assert.equal(readControls(storage).autoAttack,false);
});
test('auto basic attacks select within actual class range, respect direction, bosses and hidden walls',()=>{
 for(const job of ['warrior','cat','lancer','mage','archer','fox','flower','summoner']){
  const {g,p}=setup(job);const near=mob('near',440,320),front=mob('front',560,320),far=mob('far',920,320);
  g.enemies=[far,near,front];assert.equal(autoBasicTarget(g,p).id,'near',job);
  assert.equal(autoBasicTarget(g,p,{x:1,y:0}).id,'front',job);
  g.enemies=[near];assert.equal(autoBasicTarget(g,p,{x:1,y:0}),null,job);
  g.enemies=[near];g.walls=[{x:450,y:300,w:12,h:50}];assert.equal(autoBasicTarget(g,p),null,job);
  g.walls=[];g.enemies=[far];if(!['archer'].includes(job))assert.equal(autoBasicTarget(g,p),null,job);
 }
 const {g,p}=setup('warrior'),near=mob('near',520,320),immune=mob('boss',500,320,{kind:'boss',ritual:{}}),core=mob('core',570,320,{ritualAnchor:true});
 g.enemies=[near,immune,core];assert.equal(autoBasicTarget(g,p),core);
});
test('auto target absent during cooldown, dodge, cast, charge, rescue, party lobby, death or exploration',()=>{
 for(const key of ['dodge','cast','chargeMotion','rescueCast']){
  const {g,p}=setup();g.enemies=[mob('enemy',540,320)];p[key]={};assert.equal(autoBasicTarget(g,p),null,key);
 }
 const {g,p}=setup();g.enemies=[mob('enemy',540,320)];p.cooldowns.attack=.1;assert.equal(autoBasicTarget(g,p),null);p.cooldowns.attack=0;
 for(const phase of ['explore','passage','won','lost','retreated']){g.phase=phase;assert.equal(autoBasicTarget(g,p),null);}
 g.phase='playing';g.partyLobby=true;assert.equal(autoBasicTarget(g,p),null);g.partyLobby=false;p.hp=0;assert.equal(autoBasicTarget(g,p),null);
});
test('auto requests normal attack for every class and uses the same cooldown and resources',()=>{
 for(const party of [false,true])for(const job of ['warrior','cat','lancer','mage','archer','fox','flower','summoner']){
  const {g,p}=setup(job,party),enemy=mob('target',555,320);g.enemies=[enemy];
  const t=autoBasicTarget(g,p);assert(t,job);const mp=p.mp;
  setInput(g,p.id,{action:'attack',aimX:t.x,aimY:t.y});step(g,.05);assert(p.cooldowns.attack>0);assert.equal(autoBasicTarget(g,p),null);
  setInput(g,p.id,{});for(let i=0;i<8;i++)step(g,.05);
  assert(enemy.hp<10000,job);assert(p.mp>=mp,job);
 }
});
test('directed auto attack never turns toward another enemy and movement continues',()=>{
 const {g,p}=setup('lancer'),near=mob('near',440,320),front=mob('front',560,320);g.enemies=[near,front];const head={x:1,y:0},t=autoBasicTarget(g,p,head);assert.equal(t,front);
 const aim=manualAim(p,head);setInput(g,p.id,{action:'attack',dx:0,dy:-1,aimX:aim.x,aimY:aim.y,dirX:aim.dirX,dirY:aim.dirY,dirDistance:aim.dirDistance});step(g,.05);assert(near.hp===10000&&front.hp<10000);assert(p.y<320);
});
test('all 15 real stages and 4 difficulties spawn no interior walls, preserve boundaries and enemies',()=>{
 const clears=Object.fromEntries(stages.flatMap(s=>['normal','hard','nightmare','abyss'].map(d=>[d==='normal'?s.id:s.id+':'+d,1])));
 for(const s of stages)for(const difficulty of ['normal','hard','nightmare','abyss']){
  const g=createGame(s.id,false,true,()=>.01,{difficulty,advanced:true,graph:true}),p=addPlayer(g,'p','warrior',{...freshProfile(),level:60,clears});
  g.discoveryPlan=null;step(g,.05);assert.equal(g.phase,'playing',s.id+' '+difficulty);assert(g.enemies.length);assert.deepEqual(g.walls,[]);
  g.enemies.forEach(e=>e.hp=0);step(g,.05);const gate=g.graph.gates.find(q=>q.to==='hall');assert(gate);
  p.x=gate.x;p.y=gate.y;setInput(g,p.id,{});step(g,.05);assert.equal(g.graph.current,'hall');assert.deepEqual(g.walls,[]);assert(g.room.rest);if(stages.indexOf(s)<15)assert(g.graph.runeObjects.length);else assert.equal(g.graph.runeObjects.length,0);
 }
 const p={x:435,y:320};moveOnFloor(p,2000,0,[]);assert.equal(p.x,922);moveOnFloor(p,-2000,0,[]);assert.equal(p.x,38);
});
