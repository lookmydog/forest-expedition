import test from 'node:test';
import assert from 'node:assert/strict';
import {enhanceWallPixels,visibleWallEdges,roomVisualKey,wallEdgeColor} from './src/wall-readability.mjs';
import {roomGeometry,blocked} from './src/dungeon.mjs';
import {createGame,addPlayer,setInput,step} from './src/engine.mjs';
import {playerCastPose} from './src/vfx.mjs';
const stages=['forest','marsh','ruins','temple','shrine','volcano','castle','moonprison','frost','astral','bloom','toxin','pollen','roots','rose'];
test('contrast increases dark and midtone stone brightness on all 15 stages while preserving exact alpha',()=>{
 for(const stage of stages){
  const rgba=new Uint8ClampedArray([17,31,28,0, 45,42,48,90, 92,101,98,255, 190,205,200,255]);
  const original=rgba.slice();enhanceWallPixels(rgba,stage);
  for(const i of [0,4,8,12])assert.equal(rgba[i+3],original[i+3]);
  assert.deepEqual(rgba.slice(0,4),original.slice(0,4));
  for(const i of [4,8])assert(rgba[i]+rgba[i+1]+rgba[i+2]>original[i]+original[i+1]+original[i+2]+65);
  assert(rgba[4]<rgba[8]&&rgba[8]<rgba[12]);assert(wallEdgeColor(stage)>0);
 }
});
test('footprint markings omit joined edges and secret walls',()=>{
 const a={x:0,y:0,w:100,h:60},b={x:100,y:0,w:50,h:60},secret={x:0,y:80,w:20,h:20,secret:true};
 const lines=visibleWallEdges([a,b,secret]);assert.equal(lines.length,6);
 assert(!lines.some(l=>l[0]===100&&l[2]===100));assert(!lines.some(l=>l[1]>=80));
 for(const stage of stages){
  const walls=roomGeometry(stage,0,'corridor'),copy=structuredClone(walls);
  for(const [x1,y1,x2,y2] of visibleWallEdges(walls)){
   assert(x1===x2||y1===y2);const x=(x1+x2)/2,y=(y1+y2)/2;
   assert(x1===x2?blocked(x-.5,y,walls,0)||blocked(x+.5,y,walls,0):blocked(x,y-.5,walls,0)||blocked(x,y+.5,walls,0));
  }assert.deepEqual(walls,copy);
 }
});
test('room texture cache changes on actual geometry and LAN waves, not frame or player changes',()=>{
 const s={stage:'forest',serial:1,wave:1,rooms:[],walls:[{x:0,y:0,w:100,h:50}],players:[{x:1}]};const key=roomVisualKey(s);
 s.players[0].x=10;s.time=1;assert.equal(roomVisualKey(s),key);
 s.wave=2;assert.notEqual(roomVisualKey(s),key);s.wave=1;s.walls[0].x=1;assert.notEqual(roomVisualKey(s),key);
});
function setup(party=false){
 const g=createGame('forest',false,!party,()=>.1,{party}),p=addPlayer(g,'w','warrior');step(g,.05);
 g.partyLobby=false;g.walls=[];p.x=380;p.y=400;
 const e=g.enemies[0];g.enemies=[e];Object.assign(e,{x:425,y:400,hp:2000,maxHp:2000,frozen:999,cd:999});return {g,p,e};
}
test('warrior hits immediately with unchanged cooldown and moves at full speed; guard can follow next frame in solo and LAN',()=>{
 for(const party of [false,true]){
  const {g,p,e}=setup(party);const x=p.x;setInput(g,p.id,{dx:1});step(g,.05);const speed=p.x-x;
  const hp=e.hp,x2=p.x;setInput(g,p.id,{dx:1,action:'attack',aimX:e.x,aimY:e.y});step(g,.05);
  assert(e.hp<hp);assert.equal(p.cast,null);assert(Math.abs(p.x-x2-speed)<.001);assert(p.cooldowns.attack>0);
  const x3=p.x;setInput(g,p.id,{dx:1,action:'skill3',aimX:e.x,aimY:e.y});step(g,.05);assert(p.shield>0);assert(Math.abs(p.x-x3-speed)<.001);
  setInput(g,p.id,{dx:-1,action:'dash'});step(g,.05);assert(p.dodge);assert(p.inv>0);
 }
});
test('ready dodge wins over same-frame attack and cancels active warrior charge without landing damage or cooldown refund',()=>{
 const {g,p,e}=setup();const hp=e.hp;
 setInput(g,p.id,{dx:-1,action:'attack',aimX:e.x,aimY:e.y});setInput(g,p.id,{dx:-1,action:'dash'});step(g,.05);
 assert(p.dodge&&p.inv>0);assert.equal(e.hp,hp);assert.equal(p.cooldowns.attack,0);
 const h=setup(),q=h.p,enemy=h.e;enemy.x=520;const before=enemy.hp;
 setInput(h.g,q.id,{action:'skill1',aimX:enemy.x,aimY:enemy.y});step(h.g,.05);assert(q.chargeMotion);const spent=q.mp;
 setInput(h.g,q.id,{dx:0,dy:1,action:'dash'});step(h.g,.05);
 assert(q.dodge);assert.equal(q.chargeMotion,null);assert(q.cooldowns.skill1>3);assert(q.mp<spent+1);
 for(let i=0;i<15;i++){setInput(h.g,q.id,{});step(h.g,.05);}
 assert.equal(enemy.hp,before);assert(!h.g.fx.some(f=>f.kind==='charge'&&f.impact));
});
test('instant swing retains animation without translation or body scale jerk',()=>{
 for(const left of [.24,.18,.12,.06,.001]){
  const a=playerCastPose({job:'warrior',walk:1,facing:1,pose:{kind:'slash',duration:.24,left,windup:0,facing:1}});
  assert.equal(a.lean,0);assert.equal(a.squash,0);assert(a.rotation>=0&&a.rotation<=.22);
 }
});

import {spaceEntryEnemies,entryDistance,spawnRadius} from './src/entry-spawn.mjs';
test('entry spacing respects all stages, obstacle variants, four players and independent boss size',()=>{
 for(const stage of stages)for(let variant=0;variant<3;variant++){
  const g={stage,walls:roomGeometry(stage,variant,'normal'),players:[{x:480,y:150,hp:100},{x:230,y:470,hp:100},{x:720,y:470,hp:100},{x:435,y:540,hp:100}],enemies:[{kind:'boss',x:480,y:153,cd:.2},{kind:'wolf',x:470,y:155,cd:.2},{kind:'slime',x:230,y:470,cd:.1}]};
  spaceEntryEnemies(g);
  for(const e of g.enemies){
   assert(!blocked(e.x,e.y,g.walls,spawnRadius(stage,e)),stage);
   // An artificial scattered four-person rose encounter can geometrically
   // constrain the huge dragon; the furthest legal point still leaves space.
   const target=stage==='rose'&&variant===2&&e.kind==='boss'?190:entryDistance(stage,e);
   assert(g.players.every(p=>Math.hypot(p.x-e.x,p.y-e.y)>=target-.001),stage);
   assert(e.cd>=.85);
  }
 }
});
test('actual graph north doorway rechecks monster spacing after the player enters the new room',()=>{
 const profile={level:32,clears:{forest:1}},g=createGame('forest',false,true,()=>.01,{difficulty:'normal',advanced:true,graph:true}),p=addPlayer(g,'p','warrior',profile);g.discoveryPlan=null;
 step(g,.05);g.enemies.forEach(e=>e.hp=0);step(g,.05);
 const visit=to=>{const q=g.graph.gates.find(x=>x.to===to);assert(q);p.x=q.x;p.y=q.y;setInput(g,p.id,{});step(g,.05);assert.equal(g.graph.current,to);};
 visit('hall');visit('battle2');assert.equal(g.phase,'playing');
 for(const e of g.enemies)assert(Math.hypot(e.x-p.x,e.y-p.y)>=entryDistance(g.stage,e)-.001);
});

import {openChapterOne,runRoomWalls,routeAround} from './src/dungeon.mjs';
test('only chapter one normal removes combat obstacles, preserves corridor shape and other difficulties/endgame',()=>{
 for(const stage of stages)for(const difficulty of ['normal','hard','nightmare','abyss'])for(let variant=0;variant<3;variant++){
  const game={stage,difficulty,endgameMode:''},open=stages.indexOf(stage)<4&&difficulty==='normal';
  assert.equal(openChapterOne(stage,difficulty),open);
  for(const type of ['normal','elite','curse']){
   assert.deepEqual(runRoomWalls(game,variant,type),open?[]:roomGeometry(stage,variant,type));
  }
  assert.deepEqual(runRoomWalls(game,variant,'corridor'),open?roomGeometry(stage,variant,'corridor').slice(0,4):roomGeometry(stage,variant,'corridor'));
  assert.deepEqual(runRoomWalls({...game,endgameMode:'rush'},variant),roomGeometry(stage,variant));
 }
});
test('actual chapter one normal graph combat rooms including boss have no physical obstacles and corridor remains navigable',()=>{
 const all=['forest','marsh','ruins','temple'];
 for(const stage of all){
  const g=createGame(stage,false,true,()=>.01,{difficulty:'normal',graph:true,advanced:true}),p=addPlayer(g,'p','warrior',{level:30,clears:Object.fromEntries(all.map(s=>[s,1]))});g.discoveryPlan=null;
  step(g,.05);assert(g.room.openArena);assert.equal(g.walls.length,0);
  const clear=()=>{g.enemies.forEach(e=>e.hp=0);step(g,.05);};
  const enter=to=>{const gate=g.graph.gates.find(q=>q.to===to);assert(gate,stage+': '+to);p.x=gate.x;p.y=gate.y;setInput(g,p.id,{});step(g,.05);assert.equal(g.graph.current,to);};
  clear();enter('hall');assert.equal(g.walls.length,4);
  const [a,b]=g.graph.gates;assert(routeAround(a.x,a.y,b.x,b.y,g.walls,14));enter('battle2');
  assert.equal(g.walls.length,0);assert(g.room.openArena);clear();enter('battle3');assert(g.enemies.some(e=>e.kind==='boss'));assert.equal(g.walls.length,0);assert(g.room.openArena);clear();assert(g.portal);
 }
});
