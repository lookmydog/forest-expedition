import test from 'node:test';
import assert from 'node:assert/strict';
import {skillCatalog,freshProfile,setInput,step} from './src/engine.mjs';
import {skillElement,SKILL_ELEMENTS,basicElement,applyNativeStatus,nativePulses,nativeWeakness,ELEMENT_LIMITS} from './src/native-elements.mjs';
import {guideEntry} from './src/skill-guide.mjs';
import {combatFloat} from './src/ink-feedback.mjs';
import {createTrainingGame} from './src/training-room.mjs';
const jobs=['warrior','mage','archer','fox','cat','flower','summoner','fenrir'];
test('64 active skills have explicit identities and share metadata with guide; basic and charged identities are explicit',()=>{
 let n=0;
 for(const job of jobs)for(const [i,s] of skillCatalog(job).entries()){
  n++;assert.ok(Object.hasOwn(SKILL_ELEMENTS,s.kind)||s.kind==='foxDouble',s.kind);
  assert.ok(guideEntry(job,i).element);assert.ok(guideEntry(job,i).elementEffect);
 }
 assert.equal(n,64);assert.equal(skillElement('mage','fire'),'fire');assert.equal(skillElement('mage','guard'),'utility');
 assert.equal(basicElement('fox'),'fire');assert.equal(basicElement('fox',1),'utility');assert.equal(basicElement('fenrir',1),'ice');assert.equal(basicElement('flower',2),'utility');
});
const fixture=()=>({g:{time:0,expedition:true},p:{id:'mage',job:'mage'},e:{hp:500,kind:'wolf'}});
test('fire pulses bounded, no refreshing, no duplicate old DOT or stacking owner',()=>{
 const {g,p,e}=fixture();assert.equal(applyNativeStatus(g,p,e,'fire',500),'燃燒');
 assert.equal(applyNativeStatus(g,{...p,id:'other'},e,'fire',500),null);
 assert.deepEqual(nativePulses(e,.99),[]);let total=0;for(let n=1;n<=3;n++)total+=nativePulses(e,n)[0].damage;
 assert.equal(total,ELEMENT_LIMITS.burnCap*3);assert.equal(nativePulses(e,4).length,0);
 g.time=4;assert.equal(applyNativeStatus(g,p,e,'fire',500),null);
 g.time=5;e.dotUntil=3;assert.equal(applyNativeStatus(g,p,e,'fire',500),null);
 e.dotUntil=0;assert.equal(applyNativeStatus(g,p,e,'fire',500,{}, {combo:true}),null);
 assert.equal(applyNativeStatus(g,p,e,'fire',500),'燃燒');e.dotUntil=2;assert.deepEqual(nativePulses(e,6),[]);assert.equal(e.elementBurn,undefined);
});
test('shock respects existing frost combo and chain; no extra crowd control on boss',()=>{
 const {g,p,e}=fixture();assert.equal(applyNativeStatus(g,p,e,'lightning',200,{}, {combo:true}),null);
 assert.equal(applyNativeStatus(g,p,e,'lightning',200,{}, {chain:true}),null);
 assert.equal(applyNativeStatus(g,p,e,'lightning',200),'感電');
 assert.equal(nativePulses(e,.35).length,1);assert.equal(nativePulses(e,2).length,0);
 for(const kind of ['fenrirClaw','bloomBurst','summonFeather','batChargeHit'])assert.equal(applyNativeStatus(g,p,{hp:500,kind:'boss'},kind,200),null);
});
test('existing dark/earth/ice statuses not extended and no duplicate derived/blocked hit',()=>{
 const {g,p,e}=fixture();
 for(const k of ['magmaMark','foxTail','ice','iceWall','fenrirSweep','thornVolley','foxBind','moonBurst','foxCharm','dreamBurst','blindMist'])
  assert.equal(applyNativeStatus(g,p,e,k,50),null,k);
 assert.equal(applyNativeStatus(g,p,e,'fire',0),null);
 assert.equal(applyNativeStatus(g,p,e,'fire',100,{derived:true}),null);
 assert.equal(applyNativeStatus(g,p,e,'fenrirClaw',20),'霜寒');
 assert.equal(e.slow,ELEMENT_LIMITS.iceSlow);assert.equal(applyNativeStatus(g,p,e,'summonFeather',200),null);
 g.time=5;e.slow=0;e.telegraph={};assert.equal(applyNativeStatus(g,p,e,'summonFeather',200),null);
 delete e.telegraph;assert.equal(applyNativeStatus(g,p,e,'summonFeather',200),'眩光');
 g.time=10;assert.equal(applyNativeStatus(g,p,e,'batChargeHit',200),'暗蝕');assert.equal(nativeWeakness(e,10),.92);assert.equal(nativeWeakness(e,12),1);
});
function fireTrial(enabled,ev=''){
 const profile=freshProfile();profile.level=60;profile.evolutions[0]=ev;
 const g=createTrainingGame('mage','dummy',profile,['fire','ice','lightning','guard']);g.nativeElements=enabled;g.enemies=g.enemies.slice(0,1);
 const p=g.players[0],e=g.enemies[0];e.frozen=0;
 setInput(g,p.id,{action:'skill',aimX:e.x,aimY:e.y});step(g,.05);setInput(g,p.id,{});
 for(let i=0;i<100;i++)step(g,.05);
 return {e,g,p,damage:e.maxHp-e.hp};
}
test('actual fire cast adds bounded burn damage and training accounting; existing inferno is unchanged',()=>{
 const old=fireTrial(false),next=fireTrial(true);
 assert.ok(next.damage>old.damage);assert.ok(next.damage-old.damage<=15);assert.equal(next.g.training.metrics.totalDamage,next.damage);
 const inferno=fireTrial(true,'inferno'),base=fireTrial(false,'inferno');assert.equal(inferno.damage,base.damage);
});

test('burn and shock render through ordinary compact damage-number pipeline',()=>{for(const label of ['燃燒','感電']){const f=combatFloat({kind:'damage',text:label+' 3',ttl:.6,dot:true});assert.equal(f.text,'3');assert.equal(f.style,'dot');}});

function singleCast(job,loadout,action='skill',offset=100,opts={}){
 const profile=freshProfile();profile.fenrirUnlocked=true;
 const g=createTrainingGame(job,'dummy',profile,loadout);g.enemies=g.enemies.slice(0,1);const p=g.players[0],e=g.enemies[0];
 Object.assign(e,{x:p.x,y:p.y-offset,kind:'wolf',trainingDummy:false,cd:999,frozen:0});Object.assign(e,opts);
 setInput(g,p.id,{action,aimX:e.x,aimY:e.y});step(g,.05);setInput(g,p.id,{});
 return {g,p,e};
}
test('actual standalone lightning produces one shock and never adds to ice-lightning bonus',()=>{
 for(const frozen of [0,2]){
  const {g,e}=singleCast('mage',['lightning','ice','fire','guard'],'skill',100,{frozen});
  assert.equal(!!e.elementShock,!frozen);
  const damage=g.training.metrics.totalDamage;for(let i=0;i<30;i++)step(g,.05);
  assert.equal(g.training.metrics.dotDamage>0,!frozen);
  assert.equal(g.training.metrics.totalDamage-damage,g.training.metrics.dotDamage);
 }
});
test('actual flame mark remains original; no new DOT from pet or existing native control',()=>{
 const {g,e}=singleCast('mage',['magmaMark','fire','ice','guard']);
 assert.equal(e.elementBurn,undefined);assert.equal(g.training.metrics.totalDamage,24);
 const frost=singleCast('fenrir',['fenrirFang','fenrirTornado','fenrirClaw','fenrirTransform'],'skill',65);
 assert.ok(frost.e.slow>0&&frost.e.frozen===0);
});
