import test from 'node:test';
import assert from 'node:assert/strict';
import {createJoystick} from './src/joystick.mjs';
function fixture(touchCapable=true){
 const pad=new EventTarget(),win=new EventTarget(),doc=new EventTarget();
 pad.getBoundingClientRect=()=>({left:0,top:0,width:120,height:120});pad.setPointerCapture=()=>{throw Error('capture unavailable')};doc.hidden=false;
 const joy=createJoystick(pad,win,doc,()=>{},{touchCapable});
 const emit=(target,type,props)=>target.dispatchEvent(Object.assign(new Event(type),props));
 const touch=(identifier,clientX=100,clientY=60)=>({identifier,clientX,clientY});
 const contact=(id)=>{const t=touch(id);emit(pad,'touchstart',{changedTouches:[t],touches:[t]});return t;};
 return {pad,win,doc,joy,emit,touch,contact};
}
test('touch release anywhere resets direction and next touch works',()=>{
 const {win,joy,emit,contact}=fixture();const a=contact(1);assert.equal(joy.value.x,1);
 emit(win,'touchend',{changedTouches:[a],touches:[]});assert.deepEqual(joy.value,{x:0,y:0});assert.ok(!joy.active);
 contact(2);assert.ok(joy.active);assert.equal(joy.value.x,1);
});
test('skill finger release must NOT reset movement finger; release movement finger while skill held DOES',()=>{
 const {win,joy,emit,touch,contact}=fixture();const a=contact(1),b=touch(2,300,450);
 emit(win,'touchend',{changedTouches:[b],touches:[a]});assert.equal(joy.value.x,1);assert.ok(joy.active);
 emit(win,'touchend',{changedTouches:[a],touches:[b]});assert.equal(joy.value.x,0);assert.ok(!joy.active);
});
test('lost touch repaired on next event; cancel, blur and orientation reset',()=>{
 const {win,doc,joy,emit,touch,contact}=fixture();contact(1);emit(win,'touchmove',{touches:[touch(2)],changedTouches:[touch(2)]});assert.ok(!joy.active);
 const a=contact(3);emit(win,'touchcancel',{touches:[a],changedTouches:[a]});assert.ok(!joy.active);
 contact(4);emit(win,'orientationchange',{});assert.equal(joy.value.x,0);
 contact(5);doc.hidden=true;emit(doc,'visibilitychange',{});assert.equal(joy.value.x,0);
 contact(6);emit(win,'pagehide',{});assert.equal(joy.value.x,0);
});
test('mouse/pen release globally regardless of failed capture; another pointer cannot clear',()=>{
 const {pad,win,joy,emit}=fixture(false);emit(pad,'pointerdown',{pointerId:10,pointerType:'mouse',button:0,clientX:100,clientY:60});assert.equal(joy.value.x,1);
 emit(win,'pointerup',{pointerId:11});assert.ok(joy.active);
 emit(win,'pointerup',{pointerId:10});assert.equal(joy.value.x,0);
 emit(pad,'pointerdown',{pointerId:12,pointerType:'mouse',button:0,clientX:100,clientY:60});
 emit(win,'pointermove',{pointerId:12,pointerType:'mouse',buttons:0,clientX:100,clientY:60});assert.ok(!joy.active);
});
test('touch pointer duplicate ignored, touch begins normally and dead zone is stable',()=>{
 const {pad,win,joy,emit,touch}=fixture();emit(pad,'pointerdown',{pointerId:1,pointerType:'touch',clientX:100,clientY:60});assert.ok(!joy.active);
 const center=touch(22,61,60);emit(pad,'touchstart',{changedTouches:[center],touches:[center]});assert.ok(joy.active);assert.equal(joy.value.x,0);
 const movement=touch(22,78,60);emit(win,'touchmove',{touches:[movement],changedTouches:[movement]});assert.ok(joy.value.x>.3&&joy.value.x<.6);
});
