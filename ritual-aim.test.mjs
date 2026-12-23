import test from 'node:test';
import assert from 'node:assert/strict';
import {roomGeometry,ritualCorePositions,blocked,sight,chooseCombatTarget,snapRitualAim} from './src/dungeon.mjs';
import {createGame,addPlayer,step,setInput,freshProfile} from './src/engine.mjs';
import {jobs} from './src/save.mjs';
const tick=(g,n=1)=>{for(let i=0;i<n;i++)step(g,.05)};
function setup(job='mage',stage='forest'){
 const g=createGame(stage,false,true,()=>.99,{advanced:true}),p=addPlayer(g,'p',job,{...freshProfile(),level:10});tick(g);
 g.walls=roomGeometry(stage,0);g.terrain=null;
 const b={...g.enemies[0],id:'boss',kind:'boss',x:480,y:260,hp:390,maxHp:1000,phase2:false,cd:999,frozen:0};
 g.enemies=[b];p.x=480;p.y=350;tick(g,2);
 const cores=g.enemies.filter(e=>e.ritualAnchor);assert.equal(cores.length,2);
 return {g,p,b,cores};
}
test('every chapter layout gives equally accessible left and right ritual cores with wall clearance',()=>{
 for(const stage of ['forest','marsh','ruins','temple','shrine','volcano','castle','moonprison','frost','astral','bloom'])for(let v=0;v<3;v++)for(const boss of [{x:480,y:260},{x:340,y:300},{x:620,y:195},{x:620,y:410}]){
  const walls=roomGeometry(stage,v),[l,r]=ritualCorePositions(boss,walls);
  assert.equal(l.x,960-r.x);assert.equal(l.y,r.y);
  for(const c of [l,r]){
   assert(!blocked(c.x,c.y,walls,45));assert(sight(480,520,c.x,c.y,walls));assert(Math.hypot(c.x-boss.x,c.y-boss.y)>=100);
  }
 }
});
test('auto aim prioritizes live accessible cores over immune boss and stale tap; taps on art and skill drags snap',()=>{
 const {g,p,b,cores:[l,r]}=setup();
 p.x=l.x+50;p.y=l.y+65;
 assert.equal(chooseCombatTarget(g.enemies,p,g.walls,b),l);
 assert.equal(chooseCombatTarget(g.enemies,p,g.walls,{x:r.x,y:r.y-35}),r);
 assert.equal(snapRitualAim(g.enemies,p,g.walls,{x:l.x-12,y:l.y-32}),l);
 l.hp=0;assert.equal(chooseCombatTarget(g.enemies,p,g.walls,l),r);
 assert.notEqual(snapRitualAim(g.enemies,p,g.walls,{x:l.x,y:l.y-10}),l);
});
test('all seven jobs can hit both cores equally using the ordinary attack input without precise aim',()=>{
 for(const job of jobs)for(const side of [0,1]){
  const {g,p,b,cores}=setup(job),c=cores[side],hp=c.hp,bhp=b.hp;
  p.x=c.x;p.y=c.y+95;
  setInput(g,p.id,{action:'attack'});tick(g,16);
  assert(c.hp<hp,job+' '+side+' core was not hit');assert.equal(b.hp,bhp);
 }
});
test('ranged attack may pass through the immune boss to hit a visible core, but never through a wall',()=>{
 for(const wall of [false,true]){
  const {g,p,b,cores:[l,r]}=setup('archer');p.x=r.x+90;p.y=r.y;b.x=r.x+42;b.y=r.y;
  if(wall)g.walls=[{x:r.x+15,y:r.y-50,w:8,h:100}];else g.walls=[];
  const hp=r.hp,bhp=b.hp;setInput(g,p.id,{action:'attack',aimX:r.x,aimY:r.y-10});tick(g,16);
  assert.equal(b.hp,bhp);assert.equal(r.hp<hp,!wall);
 }
});
