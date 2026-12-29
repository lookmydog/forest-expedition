import test from 'node:test';
import assert from 'node:assert/strict';
import {MAGE_CHARGE,mageChargeReady,mageWardFactor,releaseMageCharge} from './src/mage-basic-charge.mjs';
import {createTrainingGame} from './src/training-room.mjs';
import {freshProfile,step,setInput,combatBonuses} from './src/engine.mjs';
const dt=.05,advance=(g,n)=>{for(let i=0;i<n;i++)step(g,dt)};
function fixture(){
 const g=createTrainingGame('mage','dummy',{...freshProfile(),level:60},['fire','ice','lightning','guard']),p=g.players[0],e=g.enemies[0];
 Object.assign(p,{x:400,y:350,facing:0,inv:0,mp:0});g.walls=[];g.terrain=null;Object.assign(e,{x:520,y:350,hp:1e6,maxHp:1e6,cd:999,frozen:999,trainingDummy:true});return {g,p,e};
}
const input=(g,p,action)=>{setInput(g,p.id,{action,aimX:520,aimY:350});step(g,dt);setInput(g,p.id,{})};
test('tier 1 and tier 2 return bounded MP; the second adds exactly two seconds of ward with 4s cooldown',()=>{
 const {g,p}=fixture();p.refundBudget=8;const a=releaseMageCharge(p,1,0);assert.deepEqual(a,{mp:6,ward:false});assert.equal(p.mp,6);assert.equal(p.refundBudget,2);assert(!mageChargeReady(p,3.99));assert.equal(releaseMageCharge(p,2,3.99),null);
 p.refundBudget=8;assert.deepEqual(releaseMageCharge(p,2,4),{mp:8,ward:true});assert.equal(p.mageWardUntil,6);assert.equal(p.mageChargeReadyAt,8);
 assert.equal(mageWardFactor(p,5,1),.85);assert.equal(mageWardFactor(p,6,1),1);assert.equal(mageWardFactor(p,5,.5),1);
 p.shield=1;assert.equal(mageWardFactor(p,5,1),1);assert.equal(p.shield,1);p.shield=0;assert.equal(p.inv,0);
});
test('hold thresholds and releases fire exactly the ordinary single spirit bullet with unchanged damage; no early refund',()=>{
 for(const tier of [1,2]){
  const {g,p,e}=fixture(),normal=fixture();input(normal.g,normal.p,'attack');advance(normal.g,18);const damage=1e6-normal.e.hp;assert(damage>0);
  input(g,p,'basicStart');advance(g,tier*20);assert.equal(e.hp,1e6);assert(!p.mageChargeReadyAt);
  input(g,p,'basicRelease');const f=g.fx.find(f=>f.kind==='mageChargeRelease');assert.equal(f.tier,tier);assert.equal(Math.round(f.mp),tier===1?6:8);assert.equal(!!p.mageWardUntil,tier===2);advance(g,18);assert.equal(1e6-e.hp,damage);
 }
});
test('cancel, cooldown, and ordinary auto-attacks do not award ward or refund',()=>{
 const {g,p}=fixture();input(g,p,'basicStart');advance(g,42);input(g,p,'basicCancel');assert(!p.mageWardUntil);assert(!p.mageChargeReadyAt);
 input(g,p,'attack');advance(g,20);assert(!p.mageChargeReadyAt);
 input(g,p,'basicStart');advance(g,42);input(g,p,'basicRelease');const until=p.mageWardUntil,ready=p.mageChargeReadyAt;assert(until>g.time);advance(g,15);
 input(g,p,'basicStart');advance(g,42);input(g,p,'basicRelease');assert.equal(p.mageWardUntil,until);assert.equal(p.mageChargeReadyAt,ready);
 p.hp=0;advance(g,1);assert.equal(p.mageWardUntil,0);
});
test('refund uses actual room and shared budget; no MP overflow or stacking',()=>{
 const {p}=fixture();p.mp=p.maxMp-1;p.refundBudget=.5;assert.equal(releaseMageCharge(p,2,0).mp,.5);assert.equal(p.refundBudget,0);assert.equal(releaseMageCharge(p,2,4).mp,0);
 assert.equal(mageWardFactor(p,5,combatBonuses(p).defense),.85);
});
test('real enemy strike is reduced without changing poison pool or active magic shield',()=>{
 function damage({ward=false,shield=false,pool=false}={}){
  const {g,p,e}=fixture();p.hp=p.maxHp;p.inv=0;if(ward)p.mageWardUntil=g.time+2;if(shield)p.shield=1;
  Object.assign(e,{trainingDummy:false,frozen:0,x:420,y:350,cd:999});
  if(pool)g.hazards=[{x:p.x,y:p.y,radius:70,ttl:2,tick:0,kind:'poison'}];
  else e.telegraph={x:p.x,y:p.y,radius:80,remaining:.01,total:.5,pattern:'撞擊'};
  const before=p.hp;step(g,dt);return before-p.hp;
 }
 const normal=damage(),warded=damage({ward:true});assert(normal>0);assert(warded<normal);assert(Math.abs(warded-normal*.85)<=1);
 const shield=damage({shield:true});assert(shield>0);assert.equal(damage({ward:true,shield:true}),shield);
 assert.equal(damage({ward:true,pool:true}),damage({pool:true}));
});
