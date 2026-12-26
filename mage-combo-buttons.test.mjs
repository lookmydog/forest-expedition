import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame,addPlayer,step,setInput} from './src/engine.mjs';
import {kitSetTrial} from './src/class-kits.mjs';
import {mageComboHints} from './src/mage-combo-buttons.mjs';
import {combatHudStatus} from './src/combat-hud.mjs';
import {kitPreHit} from './src/class-kit-combat.mjs';
import {skillButtonState} from './src/skill-button.mjs';
import {readFileSync} from 'node:fs';

const dt=.05,make=(slots=['magmaMark','fire','ice','lightning'])=>{
 const g=createGame('forest',false,true,()=>.1),p=addPlayer(g,'m','mage',{level:1});
 kitSetTrial(p,slots);step(g,dt);g.walls=[];g.terrain=null;p.x=410;p.y=390;
 const e=g.enemies[0];Object.assign(e,{x:530,y:390,hp:1e5,maxHp:1e5,cd:999,frozen:0,trainingDummy:true,kitMarks:{}});
 g.enemies=[e];return {g,p,e};
};
const go=(g,p,e,action,ticks=3)=>{
 setInput(g,p.id,{action,aimX:e.x,aimY:e.y});step(g,dt);setInput(g,p.id,{});
 for(let i=0;i<ticks;i++)step(g,dt);
};
const flash=()=>{};
test('real magma hit changes the fire slot, countdown decreases, consumption restores original without mutating engine',()=>{
 const {g,p,e}=make();
 assert.deepEqual(mageComboHints(p,g),{});
 go(g,p,e,'skill',3);
 let h=mageComboHints(p,g).fire;assert.equal(h.key,'ignition');assert(h.seconds>3.5&&h.seconds<=4);assert.equal(h.targetId,e.id);
 const before=JSON.stringify(g),seconds=h.seconds;assert.equal(JSON.stringify(g),before);mageComboHints(p,g);assert.equal(JSON.stringify(g),before);
 step(g,.1);assert(mageComboHints(p,g).fire.seconds<seconds);
 go(g,p,e,'skill1',14);assert(g.fx.some(f=>f.kind==='mageMagmaIgnition'));assert(!mageComboHints(p,g).fire);assert.equal(e.maxHp-e.hp,88);
});
test('real ice hit independently lights frost-fire and ice-lightning; fire spends freeze and restores both',()=>{
 const {g,p,e}=make();go(g,p,e,'skill2',3);
 let h=mageComboHints(p,g);assert.equal(h.fire.key,'frostFlame');assert.equal(h.lightning.key,'iceLightning');assert(h.fire.seconds<=2.5);
 go(g,p,e,'skill1',13);
 assert(g.fx.some(f=>f.kind==='mageFrostFlame'));assert(!mageComboHints(p,g).fire);assert(!mageComboHints(p,g).lightning);
});
test('same target ignition wins; preferred other valid target can show frost-flame; no false readiness for foreign, dead, expired or ritual targets',()=>{
 const {g,p,e}=make();const peer={...e,id:'other',x:550,kitMarks:{m:{fusionIce:g.time+2}},frozen:2};g.enemies.push(peer);
 e.kitMarks={m:{magma:g.time+3,fusionIce:g.time+2}};e.frozen=2;
 assert.equal(mageComboHints(p,g,e.id).fire.key,'ignition');
 assert.equal(mageComboHints(p,g,peer.id).fire.key,'frostFlame');
 assert.equal(mageComboHints(p,g).fire.key,'ignition');
 e.hp=0;peer.kitMarks={someoneElse:{fusionIce:g.time+2,magma:g.time+3}};assert(!mageComboHints(p,g).fire);
 peer.kitMarks={m:{fusionIce:g.time-1,magma:g.time-1}};assert(!mageComboHints(p,g).fire);
 peer.kitMarks={m:{fusionIce:g.time+2,magma:g.time+3}};peer.ritualAnchor=true;assert.deepEqual(mageComboHints(p,g),{});
 peer.ritualAnchor=false;peer.ritual={};assert.deepEqual(mageComboHints(p,g),{});
});
test('boss, fusion cooldown, disabled fusion, unlearned talent and class kit are respected',()=>{
 const {g,p,e}=make();e.frozen=2;e.kitMarks={m:{fusionIce:g.time+2}};
 e.kind='boss';assert(!mageComboHints(p,g).fire);assert.equal(mageComboHints(p,g).lightning.key,'iceLightning');
 e.kind='slime';p.procs.frostFlame=7;assert(!mageComboHints(p,g).fire);p.procs.frostFlame=0;g.mageFusion=false;assert(!mageComboHints(p,g).fire);
 g.mageFusion=true;kitSetTrial(p,['fire','guard','lightning','magmaMark']);assert(!mageComboHints(p,g).fire);
 e.kitMarks.m.magma=g.time+3;assert.equal(mageComboHints(p,g).fire.key,'ignition');p.classKit=false;assert.deepEqual(mageComboHints(p,g),{});
});
test('capstones follow actual learned talent, frozen duration, and independent storm lockout',()=>{
 const {g,p,e}=make();p.profile.level=60;p.talentsEnabled=true;p.profile.talents={m_kit_phoenix:1};e.kitMarks={m:{magma:g.time+3}};
 assert.equal(mageComboHints(p,g).fire.key,'phoenix');
 p.profile.talents={m_kit_storm:1};kitSetTrial(p,['iceWall','ice','lightning','guard']);e.kitMarks.m={iceWall:g.time+.7};e.frozen=2;
 assert.equal(mageComboHints(p,g).lightning.key,'storm');assert(Math.abs(mageComboHints(p,g).lightning.seconds-.7)<.0001);
 p.procs.kitStorm=.5;assert.equal(mageComboHints(p,g).lightning.key,'iceLightning');
 e.frozen=0;assert(!mageComboHints(p,g).lightning);
});
test('star-gate is a cast window then a one-hit window, never highlights ordinary attack',()=>{
 const {g,p,e}=make(['guard','starShift','fire','ice']);p.profile.level=60;p.profile.talents={m_kit_gate:1};p.talentsEnabled=true;
 go(g,p,e,'skill',3);assert.equal(mageComboHints(p,g).starShift.stage,'shift');
 // successful star shift uses the guarded window, setting starGate.
 setInput(g,p.id,{action:'skill1',aimX:p.x+50,aimY:p.y});step(g,dt);setInput(g,p.id,{});for(let i=0;i<8;i++)step(g,dt);
 let h=mageComboHints(p,g);assert.equal(h.fire.key,'starGate');assert.equal(h.ice.key,'starGate');assert(!h.starShift);assert(!h.attack);
 kitPreHit(g,p,e,'fire',flash);assert(!mageComboHints(p,g).fire);
});
test('no readiness during pause/noncombat or death; original resource and cooldown labels remain authoritative',()=>{
 const {g,p,e}=make();e.kitMarks={m:{magma:g.time+3}};const skill={kind:'fire'};
 p.mp=0;assert.equal(mageComboHints(p,g).fire.key,'ignition');const blocked=skillButtonState({skill,player:p,index:1,cost:18});assert.equal(blocked.status,'缺魔');assert.equal(blocked.resource,'18 MP');
 const cool=skillButtonState({skill,player:p,index:1,cost:18,cooldown:1.3});assert.equal(cool.status,'1.3s');assert.equal(cool.resource,'18 MP');
 g.phase='passage';assert.deepEqual(mageComboHints(p,g),{});g.phase='playing';p.hp=0;assert.deepEqual(mageComboHints(p,g),{});
 const css=readFileSync(new URL('./src/style.css',import.meta.url),'utf8');assert.match(css,/skillButton\[data-combo\]::before/);assert.match(css,/comboTime\{[^}]*pointer-events:none/);
});

test('stationary dummy freeze sentinel is not a player combo or an enormous countdown',()=>{
 const {g,p,e}=make();e.frozen=999999;assert.deepEqual(mageComboHints(p,g),{});assert(!combatHudStatus(p,g).some(x=>x.short==='冰雷準備'));
 e.frozen=2.5;assert.equal(mageComboHints(p,g).lightning.seconds,2.5);
});
