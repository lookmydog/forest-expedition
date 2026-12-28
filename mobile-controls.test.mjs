import test from 'node:test';
import assert from 'node:assert/strict';
import {createJoystick} from './src/joystick.mjs';
import {createCombatContacts} from './src/combat-input.mjs';
import {normalizeControls,readControls,saveControls,CONTROL_KEY,manualAim,headingVector,dragAim,movementStartAllowed,combatDirection} from './src/control-preferences.mjs';
import {createGame,addPlayer,setInput,step} from './src/engine.mjs';
import {chooseCombatTarget} from './src/dungeon.mjs';
const emit=(target,type,props)=>target.dispatchEvent(Object.assign(new Event(type,{cancelable:true}),props));
test('floating joystick starts at arbitrary free touch, does not claim action buttons, and retains exact touch owner',()=>{
 const stage=new EventTarget(),pad=new EventTarget(),win=new EventTarget(),doc=new EventTarget(),button=new EventTarget();doc.hidden=false;
 pad.getBoundingClientRect=()=>({left:0,top:0,width:120,height:120});pad.contains=o=>o===pad;
 const origins=[];let float=true;
 const joy=createJoystick(pad,win,doc,()=>{},{touchCapable:true,surface:stage,floating:()=>float,accept:t=>t!==button,onOrigin:o=>origins.push(o)});
 const t=(identifier,x,y,target=stage)=>({identifier,clientX:x,clientY:y,target});
 const skill=t(7,330,500,button);emit(stage,'touchstart',{changedTouches:[skill],touches:[skill]});assert(!joy.active);
 const move=t(8,238,143);emit(stage,'touchstart',{changedTouches:[move],touches:[skill,move]});assert(joy.active&&joy.floating);assert.deepEqual(origins.at(-1),{x:238,y:143});assert.deepEqual(joy.value,{x:0,y:0});
 const drag=t(8,238,95);emit(win,'touchmove',{changedTouches:[drag],touches:[skill,drag]});assert.equal(joy.value.y,-1);
 emit(win,'touchend',{changedTouches:[skill],touches:[drag]});assert.equal(joy.value.y,-1);assert(joy.active);
 emit(win,'touchend',{changedTouches:[drag],touches:[]});assert(!joy.active);assert.deepEqual(joy.value,{x:0,y:0});assert.equal(origins.at(-1),null);
 const newFinger=t(9,72,565);emit(stage,'touchstart',{changedTouches:[newFinger],touches:[newFinger]});assert.deepEqual(origins.at(-1),{x:72,y:565});emit(win,'orientationchange',{});assert(!joy.active);
 float=false;emit(stage,'touchstart',{changedTouches:[move],touches:[move]});assert(!joy.active);
 const fixed=t(1,100,60,pad);emit(stage,'touchstart',{changedTouches:[fixed],touches:[fixed]});assert.equal(joy.value.x,1);
});
test('floating movement and separate skill finger have independent native touch IDs',()=>{
 const stage=new EventTarget(),pad=new EventTarget(),win=new EventTarget(),doc=new EventTarget(),button=new EventTarget();doc.hidden=false;pad.getBoundingClientRect=()=>({width:100,left:0,top:0});button.dataset={action:'skill'};button.classList={add(){},remove(){}};
 let casts=0;const joy=createJoystick(pad,win,doc,()=>{},{touchCapable:true,surface:stage,floating:()=>true,accept:t=>t!==button});
 const contacts=createCombatContacts([button],win,doc,{touchCapable:true,onAction:()=>casts++});
 const a={identifier:1,clientX:140,clientY:360,target:stage},b={identifier:2,clientX:300,clientY:450,target:button};
 emit(stage,'touchstart',{touches:[a],changedTouches:[a]});const moved={...a,clientX:185};
 emit(win,'touchmove',{touches:[moved],changedTouches:[moved]});assert(joy.value.x>.95);
 emit(button,'touchstart',{touches:[moved,b],changedTouches:[b]});assert(contacts.aim);assert(joy.active);
 emit(win,'touchend',{touches:[moved],changedTouches:[b]});assert.equal(casts,1);assert.equal(joy.value.x,1);assert(!contacts.aim);
 emit(win,'touchend',{touches:[],changedTouches:[moved]});assert(!joy.active);
});
test('attack and joystick settings persist, defaults preserve automatic lock and floating movement',()=>{
 const m=new Map(),store={getItem:k=>m.get(k)||null,setItem:(k,v)=>m.set(k,v)};
 assert.deepEqual(readControls(store),{attackMode:'auto',joystick:'floating',autoAttack:false,warriorHold:'charge',showBasicRange:false,showSkillRange:false,showDangerWarning:true});
 saveControls(store,{attackMode:'direction',joystick:'fixed',autoAttack:true,warriorHold:'charge',showBasicRange:false,showSkillRange:false,showDangerWarning:true});assert.deepEqual(readControls(store),{attackMode:'direction',joystick:'fixed',autoAttack:true,warriorHold:'charge',showBasicRange:false,showSkillRange:false,showDangerWarning:true});
 m.set(CONTROL_KEY,JSON.stringify({attackMode:'direction',joystick:'fixed'}));assert.equal(readControls(store).autoAttack,false);
 m.set(CONTROL_KEY,'bad');assert.deepEqual(readControls(store),normalizeControls(null));
 const dir=headingVector(0,1);assert.deepEqual(headingVector(0,0,dir),dir);
 const p={x:400,y:300},aim=manualAim(p,dir,'rain');assert.equal(aim.x,400);assert.equal(aim.y,540);assert.equal(aim.dirY,1);
 const drag=dragAim(p,{x:30,y:0});assert.equal(manualAim(p,dir,'rain',drag).dirX,1);assert.equal(manualAim(p,dir,'rain',drag).dirY,0);
});
const mob=(id,x,y)=>({id,kind:'wolf',x,y,hp:1000,maxHp:1000,cd:999,slow:0,armor:0,frozen:999,pattern:0});
function setup(job='warrior',party=false){const g=createGame('forest',false,!party,()=>.01,{party}),p=addPlayer(g,'p',job);step(g,.05);g.partyLobby=false;g.walls=[];g.terrain=null;p.x=400;p.y=320;const near=mob('near',365,315),forward=mob('forward',470,310);g.enemies=[near,forward];return{g,p,near,forward};}
test('directed melee attack hits arrow direction not nearest target, even moving across the attack in solo and LAN',()=>{
 for(const party of [false,true]){
  const {g,p,near,forward}=setup('warrior',party);
  const a=manualAim(p,{x:1,y:0});setInput(g,p.id,{action:'attack',dx:0,dy:-1,aimX:near.x,aimY:near.y,dirX:a.dirX,dirY:a.dirY,dirDistance:a.dirDistance});step(g,.05);
  assert.equal(near.hp,1000);assert(forward.hp<1000);assert(p.y<320);assert(Math.abs(p.pose.facing)<1e-9);
  const b=setup('warrior',party),target=chooseCombatTarget(b.g.enemies,b.p,b.g.walls);assert.equal(target.id,'near');
  setInput(b.g,b.p.id,{action:'attack',aimX:target.x,aimY:target.y});step(b.g,.05);assert(b.near.hp<1000);assert.equal(b.forward.hp,1000);
 }
});
test('direction is passed to actual ranged projectiles and ground-target skill without auto lock',()=>{
 const {g,p,near,forward}=setup('mage');const aim=manualAim(p,{x:1,y:0},'');setInput(g,p.id,{action:'attack',dx:0,dy:-1,aimX:near.x,aimY:near.y,dirX:aim.dirX,dirY:aim.dirY,dirDistance:aim.dirDistance});step(g,.05);assert.equal(p.cast.ax,1);assert.equal(p.cast.ay,0);
 setInput(g,p.id,{});for(let i=0;i<12;i++)step(g,.05);assert.equal(near.hp,1000);assert(forward.hp<1000);
 const a=setup('mage');a.near.x=380;a.near.y=320;a.forward.x=555;a.forward.y=320;
 const d=manualAim(a.p,{x:1,y:0},'ice');setInput(a.g,a.p.id,{action:'skill1',aimX:a.near.x,aimY:a.near.y,dirX:d.dirX,dirY:d.dirY,dirDistance:d.dirDistance});step(a.g,.05);assert.equal(a.near.hp,1000);assert(a.forward.hp<1000);
});
test('four skills and right-edge dodge have clearance from adjacent buttons and large attack',()=>{
 for(const s of [43,44,48,54,58]){const r=s*1.92,positions=[[-.766,-.643],[-.259,-.966],[.342,-.940],[.819,-.574],[1,0]];assert(r>(s+s*1.44)/2);for(let i=1;i<positions.length;i++)assert(Math.hypot(positions[i][0]-positions[i-1][0],positions[i][1]-positions[i-1][1])*r>s+3);
 const width=r*1.8+s,x=r*.8+s/2;for(const [dx] of positions){assert(x+r*dx-s/2>=-1e-9);assert(x+r*dx+s/2<=width+1e-9);}}
 for(const [stageWidth,s,right,stickLeft,stickWidth] of [[302,43,5,13,105],[374,48.75,8,16,109.2],[414,52,8,16,116]]){const dashLeft=stageWidth-right-s;assert(dashLeft-(stickLeft+stickWidth)>90);}
});
test('right-side misses cannot anchor the floating stick; an existing movement owner can cross into dash area',()=>{
 const stage=new EventTarget(),pad=new EventTarget(),win=new EventTarget(),doc=new EventTarget(),dash=new EventTarget();
 doc.hidden=false;pad.getBoundingClientRect=()=>({left:20,top:520,width:100,height:100});dash.dataset={action:'dash'};
 const j=createJoystick(pad,win,doc,()=>{},{touchCapable:true,surface:stage,floating:()=>true,accept:(target,point,_,type)=>target!==dash&&movementStartAllowed({left:10,width:360},point,type)});
 let count=0;createCombatContacts([dash],win,doc,{touchCapable:true,onAction:()=>count++});
 const t=(identifier,x,y,target=stage)=>({identifier,clientX:x,clientY:y,target});
 const miss=t(1,304,585);emit(stage,'touchstart',{changedTouches:[miss],touches:[miss]});assert(!j.active);
 const left=t(2,140,550);emit(stage,'touchstart',{changedTouches:[left],touches:[miss,left]});assert(j.active);
 const crossing=t(2,330,550);emit(win,'touchmove',{changedTouches:[crossing],touches:[miss,crossing]});assert.equal(j.value.x,1);
 const tap=t(3,340,600,dash);
 // Some browsers include multiple changed contacts; only the dash-targeted ID may trigger dash.
 emit(dash,'touchstart',{changedTouches:[crossing,tap],touches:[miss,crossing,tap]});assert.equal(count,1);
 emit(stage,'touchstart',{changedTouches:[tap],touches:[miss,crossing,tap]});assert(j.active);
 emit(win,'touchend',{changedTouches:[tap],touches:[miss,crossing]});assert.equal(j.value.x,1);
 const tap2=t(4,340,600,dash);emit(dash,'touchstart',{changedTouches:[tap2],touches:[crossing,tap2]});assert.equal(count,2);
 emit(win,'touchend',{changedTouches:[crossing],touches:[tap2]});assert(!j.active);
 emit(stage,'touchstart',{changedTouches:[tap2],touches:[tap2]});assert(!j.active);
 assert(movementStartAllowed({left:10,width:360},{clientX:320},'mouse'));
});
test('dash uses movement arrow in both attack modes even with no stick input and auto-facing enemy',()=>{
 for(const party of [false,true])for(const directional of [false,true]){
 const {g,p,near}=setup('mage',party);p.facing=Math.PI;
 const d=combatDirection(p,{x:1,y:0},'','dash',directional,{direction:{x:-1,y:0},distance:100});
 assert.equal(d.dirX,1);setInput(g,p.id,{action:'dash',dx:0,dy:0,aimX:near.x,aimY:near.y,dirX:d.dirX,dirY:d.dirY,dirDistance:d.dirDistance});
 step(g,.05);assert(p.dodge);assert.equal(p.dodge.dx,1);assert(p.x>400);
 }
 assert.equal(combatDirection({x:1,y:1},{x:1,y:0},'','attack',false),null);
});
