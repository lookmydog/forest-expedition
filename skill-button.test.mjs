import test from 'node:test';
import assert from 'node:assert/strict';
import {skills,createGame,addPlayer} from './src/engine.mjs';
import {effectiveSkillCost} from './src/advanced-expedition.mjs';
import {skillButtonState} from './src/skill-button.mjs';
import {readFileSync} from 'node:fs';
test('all 28 skills present a persistent resource label using actual effective cost',()=>{
 for(const [job,entries] of Object.entries(skills)){
  const g=createGame('forest',false,true,()=>.01),p=addPlayer(g,'player',job,job==='fenrir'?{fenrirUnlocked:true}:undefined);
  for(const [index,skill] of entries.entries()){
   p.mp=999;
   const cost=effectiveSkillCost(g,p,skill.cost),expected=skill.kind==='fenrirTransform'?'100 獵意':skill.kind==='foxRelease'?'100 妖力':cost+' MP';
   const ready=skillButtonState({skill,player:p,index,cost});
   const cooling=skillButtonState({skill,player:p,index,cost,cooldown:2.35});
   assert.equal(ready.resource,expected);assert.equal(cooling.resource,expected);
   if(!['foxRelease','fenrirTransform'].includes(skill.kind))assert.equal(cooling.kind,'cooldown');
  }
 }
});
test('summoner states keep separate cost and current summon requirement',()=>{
 const player={job:'summoner',mp:99};
 for(let index=0;index<4;index++){
  const skill=skills.summoner[index],r=skillButtonState({skill,player,index,cost:skill.cost,summonAvailable:false});
  assert.equal(r.resource,skill.cost+' MP');assert.equal(r.status,index===3?'需召喚':'已召喚');
 }
});
test('fox release always shows required resource and tracks charge, ready and release time',()=>{
 const skill=skills.fox[3],player={job:'fox',foxPower:40};
 const state=()=>skillButtonState({skill,player,index:3,cost:0});
 assert.deepEqual(state(),{resource:'100 妖力',kind:'charge',status:'40/100',detail:'目前妖力 40/100'});
 player.foxPower=100;assert.equal(state().kind,'ready');assert.equal(state().resource,'100 妖力');
 player.foxRelease=4.2;assert.equal(state().status,'4.2s');assert.equal(state().resource,'100 妖力');
});
test('insufficient mana, casting and charging do not replace mana label',()=>{
 const skill=skills.warrior[1],player={job:'warrior',mp:0};
 const state=(cooldown=0)=>skillButtonState({skill,player,index:1,cost:11,cooldown});
 assert.equal(state().status,'缺魔');assert.equal(state().detail,'魔力不足');assert.equal(state().resource,'11 MP');
 player.cast=true;assert.equal(state(2).status,'施放中');assert.equal(state(2).resource,'11 MP');
 player.chargeMotion={};assert.equal(state(2).status,'衝刺中');assert.equal(state(2).resource,'11 MP');
});
test('skill icon, cost and status use independent layout without altering arc geometry or pointer ownership',()=>{
 const css=readFileSync(new URL('./src/style.css',import.meta.url),'utf8');
 assert.match(css,/\.skillButton\{overflow:visible;isolation:isolate/);
 assert.match(css,/\.skillButton \.skillIcon\{position:absolute;inset:2px 1px auto;height:calc\(100% - 14px\)/);
 assert.match(css,/\.skillButton \.skillResource\{position:absolute;bottom:2px;left:50%[^}]*font-size:clamp\(10px,calc\(var\(--arc-s\)\*\.23\),13px\)[^}]*pointer-events:none/);
 assert.match(css,/\.skillButton \.skillStatus\{position:absolute;left:50%;top:39%[^}]*pointer-events:none/);
 assert.match(css,/\[data-action=dash\]\{--dx:1;--dy:0/);
 assert.match(css,/--control-arc-s:43px/);
});
