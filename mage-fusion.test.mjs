import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame,addPlayer,step,setInput} from './src/engine.mjs';
import {kitSetTrial} from './src/class-kits.mjs';
import {kitPreHit,kitAfterHit} from './src/class-kit-combat.mjs';
import {MAGE_FUSION,MAGE_COMBO_ART} from './src/mage-fusion.mjs';
import {effectArt,effectPose,fxFrame,persistentFx,playerFxLayout} from './src/vfx.mjs';
import {MAGE_COMBO_PREVIEWS,mageComboPreviewArena,tickSkillPreview} from './src/skill-guide.mjs';
const dt=.05,make=()=>{const g=createGame('forest',false,true,()=>.1),p=addPlayer(g,'m','mage',{level:1});kitSetTrial(p,['magmaMark','fire','ice','lightning']);step(g,dt);g.walls=[];g.terrain=null;p.x=410;p.y=390;const e=g.enemies[0];Object.assign(e,{x:530,y:390,hp:1e5,maxHp:1e5,cd:999,frozen:0,trainingDummy:true});g.enemies=[e];return {g,p,e};};
const go=(g,p,e,action,ticks=18)=>{setInput(g,p.id,{action,aimX:e.x,aimY:e.y});step(g,dt);setInput(g,p.id,{});for(let i=0;i<ticks;i++)step(g,dt);};
const fakeFlash=(...args)=>{};
const fakeHit=(...args)=>{};
test('magma mark is visible while live and consumes on fire, 24 + 48 + 16 unchanged',()=>{
 const {g,p,e}=make();go(g,p,e,'skill',3);assert.equal(e.maxHp-e.hp,24);
 const before=g.time*1000,frames=persistentFx([p],[e],before,p.id);assert(frames.some(x=>x.art==='mageMagmaSigilA'));
 assert(!persistentFx([p],[e],(g.time+5)*1000,p.id).some(x=>x.art==='mageMagmaSigilA'));
 go(g,p,e,'skill1',14);assert.equal(e.maxHp-e.hp,88);assert(g.fx.some(f=>f.kind==='mageMagmaIgnition'));
 assert(!persistentFx([p],[e],g.time*1000,p.id).some(x=>x.art==='mageMagmaSigilA'));
});
test('true frost then fire ignition consumes freeze, single bounded contribution and cooldown, without additional mana or hit',()=>{
 const {g,p,e}=make();go(g,p,e,'skill2',3);assert(e.frozen>0);assert.equal(e.maxHp-e.hp,30);
 const before=e.hp;go(g,p,e,'skill1',13);
 assert(e.frozen===0);assert.equal(before-e.hp,48);assert(e.blindUntil>g.time);assert(p.procs.frostFlame>7);
 assert(g.fx.some(f=>f.kind==='mageFrostFlame'));assert(!g.fx.some(f=>f.kind==='mageMagmaIgnition'));
 assert(!e.kitMarks[p.id].fusionIce);
 // No longer qualifies for the ice-lightning extra. The next thunder deals ordinary base damage.
 const now=e.hp;go(g,p,e,'skill3',3);assert.equal(now-e.hp,48);
});
test('magma ignition wins when both marks exist; later ice-lightning still valid',()=>{
 const {g,p,e}=make();go(g,p,e,'skill',2);go(g,p,e,'skill2',3);go(g,p,e,'skill1',13);
 assert(e.frozen>0);assert(g.fx.some(f=>f.kind==='mageMagmaIgnition'));assert(!p.procs.frostFlame);
 const now=e.hp;go(g,p,e,'skill3',3);assert.equal(now-e.hp,72);
});
test('fusion belongs to caster, needs both equipped skills/actual frost, expires, and cannot repeat inside 8s',()=>{
 const {g,p,e}=make(),other=addPlayer(g,'peer','mage',{level:1});
 const mark=()=>{e.frozen=2.5;kitAfterHit(g,p,e,'ice',fakeFlash,fakeHit);};mark();
 assert.equal(kitPreHit(g,other,e,'fire',fakeFlash),0,'foreign marker');
 assert.equal(kitPreHit(g,p,e,'fire',fakeFlash),0);assert(p.procs.frostFlame>0);assert.equal(e.frozen,0);mark();assert.equal(kitPreHit(g,p,e,'fire',fakeFlash),0,'cooldown');
 assert(e.frozen>0);p.procs.frostFlame=0;g.time+=3;assert.equal(kitPreHit(g,p,e,'fire',fakeFlash),0,'expired');
 mark();kitSetTrial(p,['magmaMark','fire','guard','lightning']);assert.equal(kitPreHit(g,p,e,'fire',fakeFlash),0,'not equipped');
});
test('steam blinds at most three nearby visible normals, no boss or ritual core, no new damage packet',()=>{
 const {g,p,e}=make();e.frozen=2.5;kitAfterHit(g,p,e,'ice',fakeFlash,fakeHit);
 const extras=Array.from({length:7},(_,i)=>({...e,id:'s'+i,x:e.x+8*(i+1),kitMarks:{},kind:i===4?'boss':'slime',ritualAnchor:i===5}));g.enemies.push(...extras);
 const hits=[];assert.equal(kitPreHit(g,p,e,'fire',(...f)=>hits.push(f)),MAGE_FUSION.frostFlame.extra);
 assert.equal(g.enemies.filter(a=>a.blindUntil>g.time).length,3);assert.equal(extras[4].blindUntil,undefined);assert.equal(extras[5].blindUntil,undefined);
 assert(hits.some(f=>f[0]==='mageFrostFlame'));assert.equal(kitPreHit(g,p,e,'fire',fakeFlash),0);
 // Boss fusion does not trigger, consume freeze, blind or produce a damage packet.
 p.procs.frostFlame=0;const boss=extras[4];boss.frozen=2.5;kitAfterHit(g,p,boss,'ice',fakeFlash,fakeHit);kitPreHit(g,p,boss,'fire',fakeFlash);assert.equal(boss.blindUntil,undefined);assert.equal(boss.frozen,2.5);assert.equal(p.procs.frostFlame,0);
});
test('legacy/classKit-off and disabled reference never trigger new fusion',()=>{
 const {g,p,e}=make();g.mageFusion=false;kitAfterHit(g,p,e,'ice',fakeFlash,fakeHit);e.frozen=2.5;assert.equal(kitPreHit(g,p,e,'fire',fakeFlash),0);g.mageFusion=true;p.classKit=false;assert.equal(kitPreHit(g,p,e,'fire',fakeFlash),0);
});
test('all 6 independent in-game combo previews produce real named effects and four unique frames',()=>{
 assert.equal(MAGE_COMBO_PREVIEWS.length,MAGE_COMBO_ART.length);
 for(const c of MAGE_COMBO_PREVIEWS){
  const d=mageComboPreviewArena(c.id);let found=null;
  while(tickSkillPreview(d,dt)){found??=d.g.fx.find(f=>f.kind===c.effect);}
  assert(found,c.id);assert(d.e.hp<d.e.maxHp);assert.equal(d.nextCast,c.steps.length);
  const art=effectArt(found,'mage');assert(fxFrame(art));assert.equal(new Set([0,.26,.52,.78].map(x=>effectPose(art,x).key)).size,4);
  assert(playerFxLayout(found,'mage').size>0);
 }
});
