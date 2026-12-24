import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame,addPlayer,freshProfile,changeLoadout,characterEngineStats,skillRuntime,combatBonuses} from './src/engine.mjs';
import {compareEquipment} from './src/equipment-compare.mjs';
const gear=(id,slot,props={})=>({id,slot,rarity:3,rank:0,...props});
function setup(job,inventory,equipped,options={}){
 const g=createGame('forest',false,true,()=>.2);g.camp=true;
 const p=addPlayer(g,'p',job,{...freshProfile(),level:30,inventory,equipped,...options});
 return {g,p};
}
test('comparison uses effective DPS not raw power, includes actual stats and is read-only',()=>{
 const {g,p}=setup('warrior',[gear('fine','weapon',{rarity:2,affix:'fierce'}),gear('rare','weapon')],{weapon:'fine'});
 const original=JSON.stringify(g),c=compareEquipment(g,p,'rare');
 assert(c.item.power>c.current.power);assert(c.after.dps<c.before.dps);assert.equal(JSON.stringify(g),original);
 assert(changeLoadout(g,p.id,{type:'equip',item:'rare'}));assert.equal(c.after.dps,characterEngineStats(g,p).dps);
});
test('all eight classes and three slots project matching real equip transactions',()=>{
 for(const job of ['warrior','lancer','mage','archer','fox','cat','flower','summoner']){
  for(const slot of ['weapon','armor','accessory']){
   const {g,p}=setup(job,[gear('old',slot,{rarity:1,affix:'swift'}),gear('new',slot,{affix:'ward',rank:2})],{[slot]:'old'});
   p.hp=Math.ceil(p.maxHp*.3);p.mp=9;p.boons.defense=.1;p.boons.cooldown=.15;
   const prior=JSON.stringify(g),c=compareEquipment(g,p,'new');assert.equal(JSON.stringify(g),prior);assert(!c.blocked);
   assert(changeLoadout(g,p.id,{type:'equip',item:'new'}));const actual=characterEngineStats(g,p);
   assert.equal(c.after.hp,p.maxHp);assert.equal(c.after.mp,p.maxMp);assert.equal(c.after.dps,actual.dps);assert.equal(c.after.regen,actual.regen);assert.equal(c.after.dashCd,actual.dashCd);
   assert.equal(c.after.lowDefense,100*(1-combatBonuses({...p,hp:p.maxHp*.3}).defense));
   for(let i=0;i<4;i++){const q=skillRuntime(g,p,i);assert.equal(c.after.skills[i].cd,q.cd);assert.equal(c.after.skills[i].power,q.damage);assert.equal(c.after.skills[i].cost,q.base.kind==='foxRelease'?100:q.cost);}
  }
 }
});
test('mixed/class/treasure set thresholds are explicit and card slots persist',()=>{
 const {g,p}=setup('flower',[gear('w','weapon',{set:'flower'}),gear('a','armor',{set:'flower'}),gear('x','accessory',{set:'moon_spring'}),gear('b','armor',{set:'moon_spring'}),gear('t','weapon',{set:'forest_vow'})],{weapon:'w',armor:'a',accessory:'x'},{cards:{wolf:{rank:1,copies:0}},cardSlots:{weapon:'wolf'}});
 const c=compareEquipment(g,p,'b');assert(c.sets.find(s=>s.key==='flower').lost.length);assert(c.sets.find(s=>s.key==='moon_spring').gained.length);assert(c.after.healing>c.before.healing);
 const t=compareEquipment(g,p,'t');assert.equal(t.card,'wolf');assert(t.afterEffects.some(x=>x.includes('普攻傷害 +12%')));
});
test('relics and conditional effects are previewable even when battle locks equip, without changing live state',()=>{
 const {g,p}=setup('warrior',[gear('old','weapon',{affix:'execution'}),gear('relic','weapon',{relic:'iron_bastion',affix:'opening'})],{weapon:'old'});
 g.camp=false;g.wave=1;const before=JSON.stringify(g),c=compareEquipment(g,p,'relic');
 assert(c.blocked);assert(c.after.opening>c.before.opening);assert(c.after.execution<c.before.execution);assert(c.afterEffects.some(x=>x.includes('守勢震波')));
 assert(!changeLoadout(g,p.id,{type:'equip',item:'relic'}));assert.equal(JSON.stringify(g),before);
 assert.equal(compareEquipment(g,p,'missing'),null);
});
test('empty slot and existing equipped item can be compared without changing cards or resources',()=>{
 const {g,p}=setup('fox',[gear('a','armor',{affix:'ward'})],{});const c=compareEquipment(g,p,'a');assert(!c.current);assert(c.after.hp>c.before.hp);assert.equal(c.after.skills[3].resource,'妖力');assert.equal(c.after.skills[3].cost,100);
 assert(changeLoadout(g,p.id,{type:'equip',item:'a'}));const same=compareEquipment(g,p,'a');assert(same.equipped);assert.deepEqual(same.before,same.after);
});
