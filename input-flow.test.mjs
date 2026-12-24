import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame,addPlayer,step,setInput,actionWait,skillRuntime,freshProfile,DODGE_DURATION} from './src/engine.mjs';
import {createActionBuffer,bufferable} from './src/combat-input.mjs';
const jobs=['warrior','lancer','mage','archer','fox','cat','flower','summoner'];
function setup(job){
 const g=createGame('forest',false,true,()=>.9),p=addPlayer(g,'p',job);
 step(g,.05);g.walls=[];g.terrain=null;p.x=400;p.y=320;p.inv=100;
 g.enemies=[{id:'dummy',kind:'slime',hp:99999,maxHp:99999,x:490,y:320,cd:999,frozen:999,slow:0,armor:0,pattern:0,trainingDummy:true}];return {g,p};
}
function one(g,p,action,dx=0,dy=0){setInput(g,p.id,{action,dx,dy,aimX:490,aimY:320,dirX:1,dirY:0,dirDistance:100});step(g,1/60);}
test('bounded pre-input rejects long cooldowns and stops held attacks stealing a buffered skill',()=>{
 let now=0;const buffer=createActionBuffer(()=>now);
 assert(!buffer.add('skill',null,1.3));assert(!buffer.add('attack',null,Infinity));
 assert(buffer.add('attack',null,0));assert(buffer.add('skill',{x:5,y:5},.27));
 assert.equal(buffer.take(a=>a==='attack'),undefined);assert(buffer.hasPriority());
 now=280;assert.equal(buffer.take(a=>a==='skill').action,'skill');assert(!buffer.hasPriority());assert(!buffer.has('attack'));
 buffer.add('dash',null,.28);buffer.add('skill',null,0);
 assert.equal(buffer.take(a=>a==='skill'),undefined);assert.equal(buffer.take(()=>true).action,'dash');
 assert.equal(buffer.take(()=>true).action,'skill');
 buffer.add('skill');now+=390;assert(!buffer.hasPriority());
});
test('all eight jobs accept a skill during dodge recovery and execute once at first ready step',()=>{
 for(const job of jobs){
  const {g,p}=setup(job),buffer=createActionBuffer(()=>g.time*1000);
  one(g,p,'dash');assert(p.dodge);assert(bufferable('skill',actionWait(g,p,'skill')));
  const before=p.mp;assert(buffer.add('skill',{x:490,y:320},actionWait(g,p,'skill')));
  let count=0,executedAt=Infinity,start=g.time;
  for(let i=0;i<30;i++){const q=buffer.take(a=>actionWait(g,p,a)===0);if(q){count++;executedAt=g.time;}one(g,p,q?.action,0,-1);}
  assert.equal(count,1,job);assert(p.cooldowns.skill>0,job);assert(executedAt-start<=DODGE_DURATION+1/60,job);assert(p.mp<before+4,job);
 }
});
test('Lancer and swordsman may instantly cancel a charge into a dodge, without a new primary hit',()=>{
 for(const job of ['warrior','lancer']){
  const {g,p}=setup(job);p.chargeMotion={dx:1,dy:0,duration:.4,elapsed:.04,distance:150,radius:80,damage:1000,hitIds:[],trailAt:-1};
  const hp=g.enemies[0].hp;assert.equal(actionWait(g,p,'dash'),0);
  one(g,p,'dash',0,1);assert(p.dodge);assert.equal(p.dodge.dy,1);assert.equal(p.chargeMotion,null);assert.equal(g.enemies[0].hp,hp);
 }
});
test('buffer eligibility uses actual skill runtime, fox resource and summon limits',()=>{
 const {g,p}=setup('mage');p.cooldowns.skill=.34;assert(bufferable('skill',actionWait(g,p,'skill')));p.cooldowns.skill=.45;assert(!bufferable('skill',actionWait(g,p,'skill')));p.cooldowns.skill=0;p.mp=skillRuntime(g,p,0).cost-.01;assert.equal(actionWait(g,p,'skill'),Infinity);
 const f=setup('fox');f.p.foxPower=99;assert.equal(actionWait(f.g,f.p,'skill3'),Infinity);f.p.foxPower=100;assert.equal(actionWait(f.g,f.p,'skill3'),0);
 f.p.foxRelease=3;assert.equal(actionWait(f.g,f.p,'skill3'),Infinity);
});
test('ordinary cast movement retains 90% speed, and dodge still cancels without changing paid cooldown',()=>{
 const {g,p}=setup('mage');one(g,p,'skill',0,1);assert(p.cast);
 const y=p.y,cd=p.cooldowns.skill;one(g,p,undefined,0,1);assert(p.y>y);
 const expected=200*.90/60;assert(p.y-y>=expected-.1,'movement remains responsive');
 one(g,p,'dash',0,-1);assert(p.dodge);assert.equal(p.cast,null);assert(p.cooldowns.skill>cd-.1);
});
test('pause and room boundaries drop buffered actions; current passage allows only dodge or potion',()=>{
 const {g,p}=setup('archer'),buffer=createActionBuffer(()=>0);
 buffer.add('skill');buffer.reset();assert.equal(buffer.take(()=>true),undefined);
 g.phase='passage';assert.equal(actionWait(g,p,'attack'),Infinity);assert.equal(actionWait(g,p,'skill'),Infinity);assert.equal(actionWait(g,p,'dash'),0);
 g.phase='lost';assert.equal(actionWait(g,p,'dash'),Infinity);
});

test('30 FPS near-boundary pre-input survives the next render without firing twice',()=>{
 let now=0;const b=createActionBuffer(()=>now);assert(b.add('skill',null,.38));
 now=400;assert.equal(b.take(()=>true).action,'skill');assert.equal(b.take(()=>true),undefined);
 const {g,p}=setup('mage');const buffer=createActionBuffer(()=>g.time*1000);
 p.cooldowns.skill=.35;assert(buffer.add('skill',null,actionWait(g,p,'skill')));
 let n=0;
 for(let i=0;i<30;i++){const q=buffer.take(a=>actionWait(g,p,a)===0);if(q)n++;one(g,p,q?.action,1,0);step(g,1/60);}
 assert.equal(n,1);assert(p.cooldowns.skill>0);assert(p.x>400);
});
