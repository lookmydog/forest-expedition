import test from 'node:test';
import assert from 'node:assert/strict';
import {createCombatContacts,createActionBuffer} from './src/combat-input.mjs';
import {createJoystick} from './src/joystick.mjs';
function fixture(){
 const win=new EventTarget(),doc=new EventTarget(),pad=new EventTarget();doc.hidden=false;
 pad.getBoundingClientRect=()=>({left:0,top:0,width:120,height:120});
 const buttons=['attack','dash','skill','skill1'].map(action=>Object.assign(new EventTarget(),{dataset:{action},classList:new Set()}));
 for(const b of buttons){b.classList.remove=b.classList.delete.bind(b.classList);b.setPointerCapture=()=>{throw Error('capture unavailable')}}
 let holding=false;const actions=[];
 const c=createCombatContacts(buttons,win,doc,{touchCapable:true,onAttack:h=>holding=h,onAction:(a,d)=>actions.push([a,d])});
 const joy=createJoystick(pad,win,doc,()=>{},{touchCapable:true});
 const t=(identifier,clientX=100,clientY=60)=>({identifier,clientX,clientY});
 const emit=(target,type,props)=>target.dispatchEvent(Object.assign(new Event(type,{cancelable:true}),props));
 const touch=(target,type,changed,touches)=>{let props={changedTouches:changed,touches};emit(win,type,props);if(target!==win)emit(target,type,props);};
 return {win,doc,pad,buttons,c,joy,t,emit,touch,actions,get holding(){return holding}};
}
test('three fingers: moving, held attack, and dodge; releases independent even without capture',()=>{
 const f=fixture(),[attack,dash]=f.buttons,a=f.t(1),b=f.t(2),c=f.t(3);
 f.touch(f.pad,'touchstart',[a],[a]);f.touch(attack,'touchstart',[b],[a,b]);f.touch(dash,'touchstart',[c],[a,b,c]);
 assert.equal(f.joy.value.x,1);assert.equal(f.holding,true);assert.deepEqual(f.actions.map(a=>a[0]),['attack','dash']);
 f.touch(winOf(f),'touchend',[c],[a,b]);assert.equal(f.holding,true);assert.equal(f.joy.value.x,1);
 f.touch(f.win,'touchend',[b],[a]);assert.equal(f.holding,false);assert.equal(f.joy.value.x,1);
 f.touch(f.win,'touchend',[a],[]);assert.equal(f.joy.value.x,0);
});
function winOf(f){return f.win}
test('native touch and pointer duplicate does not double attack; lost touch cancels only that contact',()=>{
 const f=fixture(),a=f.t(1),b=f.t(2),[attack]=f.buttons;
 f.emit(attack,'pointerdown',{pointerId:9,pointerType:'touch',clientX:100,clientY:60});f.touch(f.pad,'touchstart',[a],[a]);f.touch(attack,'touchstart',[b],[a,b]);assert.equal(f.actions.length,1);
 f.touch(f.win,'touchmove',[a],[a]);assert.equal(f.holding,false);assert.equal(f.joy.value.x,1);
});
test('skill drag survives other finger release, cancellation does not cast, global release uses final aim',()=>{
 const f=fixture(),[,dash,skill]=f.buttons,a=f.t(4),b=f.t(5,140,160),d=f.t(5,190,220);
 f.touch(skill,'touchstart',[b],[b]);f.touch(dash,'touchstart',[a],[a,b]);f.touch(f.win,'touchend',[a],[b]);
 f.touch(f.win,'touchmove',[d],[d]);assert.deepEqual(f.c.aim,{action:'skill',delta:{x:50,y:60}});
 f.touch(f.win,'touchend',[d],[]);assert.deepEqual(f.actions,[['dash',undefined],['skill',{x:50,y:60}]]);assert.equal(f.c.aim,null);
 f.touch(skill,'touchstart',[b],[b]);f.touch(f.win,'touchcancel',[b],[]);assert.equal(f.actions.length,2);
});
test('mouse capture failure and unrelated releases, then blur clears hold',()=>{
 const f=fixture(),[b]=f.buttons;
 f.emit(b,'pointerdown',{pointerId:9,pointerType:'mouse',button:0,clientX:0,clientY:0});assert.equal(f.holding,true);
 f.emit(f.win,'pointerup',{pointerId:10});assert.equal(f.holding,true);
 f.emit(f.win,'pointerup',{pointerId:9});assert.equal(f.holding,false);
 f.emit(b,'pointerdown',{pointerId:11,pointerType:'mouse',button:0,clientX:0,clientY:0});f.emit(f.win,'blur',{});assert.equal(f.holding,false);
});
test('dash interrupts queued attack, near-ready inputs survive briefly, obsolete inputs expire',()=>{
 let n=0;const b=createActionBuffer(()=>n);b.add('attack');b.add('skill',{x:3,y:5});b.add('dash');
 assert.equal(b.take(()=>true).action,'dash');assert.equal(b.take(()=>false),undefined);
 n=100;assert.deepEqual(b.take(a=>a==='skill').point,{x:3,y:5});assert.equal(b.take(()=>true).action,'attack');
 b.add('dash');n=430;assert.equal(b.take(()=>true),undefined);
 b.add('attack');b.reset();assert.equal(b.take(()=>true),undefined);
});
