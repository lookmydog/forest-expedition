import test from 'node:test';import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createCombatContacts} from './src/combat-input.mjs';
import {createJoystick} from './src/joystick.mjs';
import {createTrainingGame} from './src/training-room.mjs';
import {step,setInput} from './src/engine.mjs';

test('HP potion is a semantic button with red bottle art and a separate live quantity, not a text overwrite',()=>{
 const html=readFileSync('index.html','utf8'),js=readFileSync('src/main.ts','utf8'),css=readFileSync('src/style.css','utf8'),art=readFileSync('public/art/battle/hp-potion.svg','utf8');
 assert.match(html,/<button id="potion" data-action="potion"[^>]*aria-label="補血藥水[^>]*>\s*<img[^>]+hp-potion\.svg[^>]*><small id="potionCount"[^>]*>×2<\/small>/);
 assert.match(js,/setText\('potionCount'/);assert.doesNotMatch(js,/setText\('potion',/);
 assert.match(art,/#ea414a/);assert.match(css,/right:calc\(var\(--control-arc-right\) \+ var\(--control-arc-s\)\*3\.14 \+ var\(--potion-gap\)\)/);assert.match(css,/min-width:44px;min-height:44px/);
 assert.match(js,/KeyH:'potion'/);
});
test('left-side potion contact cannot seize movement; moving finger crossing the potion is not a new potion input',()=>{
 const stage=new EventTarget(),pad=new EventTarget(),win=new EventTarget(),doc=new EventTarget(),potion=new EventTarget();doc.hidden=false;
 pad.getBoundingClientRect=()=>({left:20,top:520,width:96,height:96});pad.contains=t=>t===pad;
 const joy=createJoystick(pad,win,doc,()=>{},{touchCapable:true,surface:stage,floating:()=>true,accept:t=>t!==potion});
 potion.dataset={action:'potion'};const actions=[];createCombatContacts([potion],win,doc,{touchCapable:true,onAction:a=>actions.push(a)});
 const t=(identifier,clientX,clientY,target)=>({identifier,clientX,clientY,target}),emit=(target,type,props)=>target.dispatchEvent(Object.assign(new Event(type,{cancelable:true}),props));
 const a=t(1,72,564,pad),b=t(2,150,584,potion);
 emit(stage,'touchstart',{changedTouches:[b],touches:[b]});assert(!joy.active);emit(potion,'touchstart',{changedTouches:[b],touches:[b]});assert.deepEqual(actions,['potion']);
 emit(win,'touchend',{changedTouches:[b],touches:[]});
 emit(stage,'touchstart',{changedTouches:[a],touches:[a]});assert(joy.active);
 const shifted=t(1,150,584,pad);emit(win,'touchmove',{changedTouches:[shifted],touches:[shifted]});assert(joy.value.x>.9);assert.deepEqual(actions,['potion']);
 const c=t(3,150,584,potion);emit(potion,'touchstart',{changedTouches:[shifted,c],touches:[shifted,c]});assert.deepEqual(actions,['potion','potion']);assert(joy.active);
 emit(win,'touchend',{changedTouches:[c],touches:[shifted]});assert(joy.active&&joy.value.x>.9);emit(win,'touchend',{changedTouches:[shifted],touches:[]});assert(!joy.active);
});
test('real engine healing still consumes one bottle only when HP is missing; empty or full cannot consume',()=>{
 const g=createTrainingGame('warrior','dummy'),p=g.players[0],initial=p.hp;assert.equal(p.potions,2);
 setInput(g,p.id,{action:'potion'});step(g,.05);assert(p.hp>initial);assert.equal(p.potions,1);
 p.hp=p.maxHp;setInput(g,p.id,{action:'potion'});step(g,.05);assert.equal(p.potions,1);
 p.hp=1;p.potions=0;setInput(g,p.id,{action:'potion'});step(g,.05);assert.equal(p.hp,1);assert.equal(p.potions,0);
});
