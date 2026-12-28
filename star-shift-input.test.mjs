import test from 'node:test';
import assert from 'node:assert/strict';
import {combatDirection,dragAim,headingVector} from './src/control-preferences.mjs';
import {createTrainingGame} from './src/training-room.mjs';
import {freshProfile,setInput,step,skillRuntime} from './src/engine.mjs';
import {kitAim} from './src/class-kit-combat.mjs';
const load=['starShift','fire','ice','lightning'];
const make=()=>{const g=createTrainingGame('mage','dummy',{...freshProfile(),level:60,points:59,clears:{forest:1,marsh:1,ruins:1,temple:1}},load),p=g.players[0],e=g.enemies[0];Object.assign(p,{x:480,y:320,facing:Math.PI,mp:p.maxMp});Object.assign(e,{x:400,y:320});g.walls=[];return {g,p,e}};
function cast(g,p,e,heading,directional,explicit){
 const direct=combatDirection(p,heading,'starShift','skill',directional,explicit),q=direct||explicit||e;
 setInput(g,p.id,{action:'skill',aimX:q.x,aimY:q.y,...(direct?{dirX:direct.dirX,dirY:direct.dirY,dirDistance:direct.dirDistance}:{})});
 step(g,.025);
}
test('undragged Star Shift follows last movement like dodge, never automatic enemy or stale click aim',()=>{
 for(const directional of [false,true])for(const heading of [{x:1,y:0},{x:0,y:1},{x:0,y:-1},{x:-1,y:0}]){
  const {g,p,e}=make(),start={x:p.x,y:p.y},before=p.mp,hp=e.hp;
  const saved=headingVector(0,0,heading);cast(g,p,e,saved,directional);
  assert(Math.hypot(p.x-start.x-heading.x*155,p.y-start.y-heading.y*155)<1e-6);
  assert(p.mp<before);assert.equal(e.hp,hp);assert(g.fx.some(f=>f.kind==='starShift'));
 }
});
test('explicit mouse and touch drags remain targeted in both attack modes; same actual range clamp',()=>{
 for(const directional of [false,true])for(const pointType of ['mouse','touch','far']){
  const {g,p,e}=make(),q=pointType==='mouse'?{x:510,y:260,absolute:true}:pointType==='touch'?dragAim(p,{x:0,y:-18}):{x:900,y:320,absolute:true};
  const rt=skillRuntime(g,p,0),expected=kitAim(g,p,'starShift',q,rt.up.level-1,rt.m).loc;
  assert.equal(combatDirection(p,{x:-1,y:0},'starShift','skill',directional,q),null);
  cast(g,p,e,{x:-1,y:0},directional,q);assert(Math.hypot(p.x-expected.x,p.y-expected.y)<1e-6);
 }
});
test('no change to blocked landing checks or other auto locked spells',()=>{
 const {g,p,e}=make();g.walls=[{x:520,y:270,w:60,h:100}];const mp=p.mp;
 cast(g,p,e,{x:1,y:0},false);assert.equal(p.x,480);assert.equal(p.y,320);assert.equal(p.mp,mp);assert.equal(p.cooldowns.skill||0,0);
 assert.equal(combatDirection(p,{x:1,y:0},'fire','skill',false),null);
 assert(combatDirection(p,{x:1,y:0},'fire','skill',true));
});
