import test from 'node:test';
import assert from 'node:assert/strict';
import {clientWorldPoint,skillDragPoint,dragAim,combatDirection} from './src/control-preferences.mjs';
import {createCombatContacts,createActionBuffer} from './src/combat-input.mjs';

test('absolute cursor maps through actual canvas rectangle and camera; letterbox, CSS scale and portrait scroll',()=>{
 for(const [left,top,width,height,logicalWidth,scroll] of [[100,180,900,600,960,0],[230,270,570,380,960,0],[23,148,300,400,480,240],[8,44,720,480,960,0]]){
  const rect={left,top,width,height},size={width:logicalWidth,height:640};
  const point={x:left+.375*width,y:top+.625*height};
  const world=clientWorldPoint(point,rect,size,(x,y)=>({x:x+scroll,y}));
  assert.deepEqual(world,{x:.375*logicalWidth+scroll,y:400,absolute:true});
  assert.equal(clientWorldPoint({x:left-1,y:point.y},rect,size,(x,y)=>({x,y})),null);
  assert.equal(clientWorldPoint({x:point.x,y:top+height+1},rect,size,(x,y)=>({x,y})),null);
 }
});
test('mouse tap keeps auto behavior; valid drag stores absolute target in queue, both direction modes; outside cancels',()=>{
 const p={x:400,y:350},delta={x:-230,y:-140},mouse={x:350,y:220},world={x:360,y:224,absolute:true};
 assert.equal(skillDragPoint(p,{x:2,y:1},mouse,()=>world),undefined);
 assert.equal(skillDragPoint(p,delta,mouse,()=>null),null);
 const q=skillDragPoint(p,delta,mouse,()=>world);
 assert.deepEqual(q,world);
 for(const directional of [true,false])assert.equal(combatDirection(p,{x:1,y:0},'iceWall','skill',directional,q),null);
 const buffer=createActionBuffer(()=>0);buffer.add('skill',q);p.x=450;assert.deepEqual(buffer.take(()=>true).point,world);
 const touch=skillDragPoint(p,delta,undefined,()=>{throw Error('touch must not use canvas')});
 assert.deepEqual(touch,dragAim(p,delta));assert(combatDirection(p,{x:1,y:0},'iceWall','skill',true,touch));
});
test('mouse capture exposes CSS client position on preview and final pointer-up, while cancel never casts',()=>{
 const win=new EventTarget(),doc=new EventTarget(),b=Object.assign(new EventTarget(),{dataset:{action:'skill'},classList:new Set()});
 b.classList.remove=b.classList.delete.bind(b.classList);
 const casts=[];const c=createCombatContacts([b],win,doc,{onAction:(...args)=>casts.push(args)});
 const emit=(target,type,x,y,id=1)=>target.dispatchEvent(Object.assign(new Event(type,{cancelable:true}),{pointerId:id,pointerType:'mouse',clientX:x,clientY:y,button:0,buttons:type==='pointerup'?0:1}));
 emit(b,'pointerdown',900,700);emit(win,'pointermove',480,330);
 assert.deepEqual(c.aim,{action:'skill',delta:{x:-420,y:-370},mouse:{x:480,y:330}});
 emit(win,'pointerup',500,350);
 assert.deepEqual(casts,[['skill',{x:-400,y:-350},{x:500,y:350}]]);assert.equal(c.aim,null);
 emit(b,'pointerdown',900,700);emit(win,'pointercancel',300,300);assert.equal(casts.length,1);
});
