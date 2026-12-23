import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame,addPlayer,step,setInput,freshProfile,withRosterUnlocks} from './src/engine.mjs';
const tick=g=>step(g,.05);
const clear=g=>{g.enemies.forEach(e=>e.hp=0);tick(g)};
const enter=(g,p)=>{Object.assign(p,{x:g.portal.x,y:g.portal.y});setInput(g,p.id,{});tick(g)};
function fixture(stage,job,profile){
 const g=createGame(stage,false,true,()=>.1),p=addPlayer(g,'p',job,profile);tick(g);
 for(let wave=1;wave<3;wave++){clear(g);enter(g,p);if(g.room.type==='corridor')enter(g,p)}
 assert.equal(g.wave,3);return {g,p};
}
test('existing roster flags and legacy clears apply across jobs without copying progress',()=>{
 const warrior={...freshProfile(),level:19,clears:{temple:1},materials:20};
 const profiles={warrior,mage:{...freshProfile(),clears:{'shrine:hard':1,moonprison:1}}};
 const merged=withRosterUnlocks(warrior,profiles);
 assert(merged.foxUnlocked&&merged.catUnlocked);assert(!warrior.foxUnlocked&&!warrior.catUnlocked);
 assert.deepEqual(merged.clears,{temple:1});assert.equal(merged.level,19);assert.equal(merged.materials,20);
 assert.deepEqual(withRosterUnlocks(warrior,{warrior}),warrior);
});
for(const [stage,field,flag,notice] of [['shrine','fox','foxUnlocked','九尾狐已解鎖！'],['moonprison','cat','catUnlocked','月影貓靈已救出！']]){
 test(stage+' repeat clear from another job has normal rewards, no repeat announcement or captive',()=>{
  const mage={...freshProfile(),level:30,clears:{temple:1,castle:1}};
  const roster={mage,[field]:{...freshProfile(),[flag]:true}};
  const {g,p}=fixture(stage,'mage',withRosterUnlocks(mage,roster));
  assert(!g.rescue);const before=p.profile.materials;
  clear(g);assert(p.profile[flag]);assert(!p.newUnlocks[field]);assert(!g.fx.some(f=>f.text===notice));assert.equal(p.profile.clears[stage],1);assert(p.profile.materials>before);assert.equal(g.portal.kind,'victory');
  enter(g,p);assert.equal(g.phase,'won');assert(!p.newUnlocks[field]);
 });
 test(stage+' first unlock still grants one announcement after victory',()=>{
  const {g,p}=fixture(stage,'warrior',freshProfile());
  assert(!p.newUnlocks[field]);assert(!p.profile[flag]);
  if(stage==='moonprison')assert(g.rescue&&!g.rescue.freed);
  clear(g);assert(p.newUnlocks[field]);assert(p.profile[flag]);assert(g.fx.some(f=>f.text===notice));
  enter(g,p);assert.equal(g.phase,'won');assert(p.newUnlocks[field]);
 });
}
