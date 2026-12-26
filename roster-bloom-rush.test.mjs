import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame,addPlayer,step,setInput,stages,stageAvailable,freshProfile,nextStoryStage,continueStory,sanitizeProfile} from './src/engine.mjs';
import {rosterNormalAccess,difficultyReason} from './src/difficulty.mjs';
import {endgameAvailable,endgameRound,endgameRounds,emptyEndgame,hiddenSpecialtyUnlocked} from './src/advanced-expedition.mjs';
import {makeBackup,parseBackup} from './src/save.mjs';
const tick=g=>step(g,.05);
const clear=g=>{g.enemies.forEach(e=>e.hp=0);tick(g)};
const at=(g,p,point)=>{p.x=point.x;p.y=point.y;setInput(g,p.id,{});tick(g)};
const progression={...freshProfile(),level:60,clears:Object.fromEntries(stages.map(s=>[s.id,1]))};
test('opt-in roster normal exploration needs actual other-character normal clear and recommended level',()=>{
 const p={...freshProfile(),level:22};
 const roster={warrior:progression,mage:p,archer:{...freshProfile(),clears:{castle:1,'rose:hard':2}}};
 const access=rosterNormalAccess(roster,'mage',stages);
 assert.equal(access.length,15);
 assert.deepEqual(rosterNormalAccess({mage:progression,archer:roster.archer},'mage',stages),['castle']);
 assert(!stageAvailable(p,'castle','normal'));
 assert(stageAvailable(p,'castle','normal',access));
 assert(!stageAvailable(p,'moonprison','normal',access));
 assert.equal(difficultyReason(p,'moonprison','normal',stages,access),'共享探索需 Lv.25');
 assert(!stageAvailable(p,'castle','hard',access));
 assert(!stageAvailable(p,'castle','nightmare',access));
 assert.deepEqual(p.clears,{});
 assert(!p.catUnlocked);assert(!p.summonerUnlocked);
});
test('engine itself validates opt-in access, preserves own progress and supports continued own story',()=>{
 const p={...freshProfile(),level:22};
 const enter=opts=>{const g=createGame('castle',false,true,()=>.1,{difficulty:'normal',...opts}),q=addPlayer(g,'p','mage',p);tick(g);return {g,q};};
 assert.equal(enter({}).g.phase,'lost');
 const allowed=enter({rosterAccess:['castle','rose','invented']});
 assert.equal(allowed.g.phase,'playing');
 assert.deepEqual(allowed.g.rosterAccess,['castle','rose']);
 assert.deepEqual(allowed.q.profile.clears,{});
 assert.equal(allowed.q.profile.level,22);assert.equal(allowed.q.profile.inventory.length,0);
 assert(!allowed.q.profile.catUnlocked);
 const hard=enter({difficulty:'hard',rosterAccess:['castle']});assert.equal(hard.g.phase,'lost');assert.deepEqual(hard.g.rosterAccess,[]);
 const low=createGame('castle',false,true,()=>.1,{difficulty:'normal',rosterAccess:['castle']});addPlayer(low,'p','mage',freshProfile());tick(low);assert.equal(low.phase,'lost');
 const {g,q}=allowed;
 // Clear every room via actual engine, walk each passage including recovery corridor.
 clear(g);assert.equal(g.portal.kind,'corridor');at(g,q,g.portal);
 assert.equal(g.portal.kind,'battle');at(g,q,g.portal);clear(g);assert.equal(g.portal.kind,'battle');at(g,q,g.portal);
 assert.equal(g.wave,3);clear(g);assert.equal(g.portal.kind,'victory');at(g,q,g.portal);
 assert.equal(g.phase,'won');assert.deepEqual(q.profile.clears,{castle:1});assert.equal(q.profile.wins,1);assert(!q.profile.catUnlocked);
 const next=nextStoryStage(g,q);assert.equal(next.stage.id,'moonprison');assert.equal(next.reason,'');
 const continued=continueStory(g,'p',()=>.1);assert.equal(continued.stage,'moonprison');assert.deepEqual(continued.rosterAccess,['castle','rose']);assert.deepEqual(continued.players[0].profile.clears,{castle:1});
});
test('flower rush requires own rose clear and Lv50, cannot borrow access or trigger hidden specialty',()=>{
 assert(!endgameAvailable({...freshProfile(),level:60,clears:{astral:1}},'bloomRush'));
 assert(!endgameAvailable({...freshProfile(),level:49,clears:{rose:1}},'bloomRush'));
 assert(endgameAvailable({...freshProfile(),level:50,clears:{rose:1}},'bloomRush'));
 const g=createGame('forest',false,true,()=>.1,{mode:'bloomRush',difficulty:'normal',rosterAccess:['rose']});addPlayer(g,'p','mage',{...freshProfile(),level:60});tick(g);assert.equal(g.phase,'lost');assert.deepEqual(g.rosterAccess,[]);
 assert.equal(endgameRounds('rush'),10);assert.equal(endgameRounds('bloomRush'),5);assert.equal(endgameRounds('abyss'),0);
 assert.equal(stages[endgameRound('bloomRush',1).index].id,'bloom');assert.equal(stages[endgameRound('bloomRush',5).index].id,'rose');
});
test('flower rush five real bosses, elite affixes, terrain, ritual and separate victory record',()=>{
 const original={...freshProfile(),level:50,clears:{rose:1},endgame:{...emptyEndgame(),rushBest:7,rushClears:0,rushTime:0,abyssBest:3}};
 const g=createGame('forest',false,true,()=>0,{advanced:true,variation:true,mode:'bloomRush'}),p=addPlayer(g,'p','mage',original);tick(g);
 for(let i=1;i<=5;i++){
  assert.equal(g.wave,i);assert.equal(g.stage,stages[i+9].id);
  assert(g.enemies.some(e=>e.kind==='boss'));assert(g.enemies.some(e=>e.difficultyAffix));
  assert(g.terrain);
  const b=g.enemies.find(e=>e.kind==='boss');assert(b.maxHp>2500&&b.maxHp<6500);
  if(i===3){
   b.hp=Math.ceil(b.maxHp*.45);tick(g);assert(b.ritual?.heal);assert.equal(b.ritual.type,'channel');
  }
  if(i===5){
   b.hp=Math.ceil(b.maxHp*.45);tick(g);assert(b.ritual);assert.equal(b.ritual.type,'shield');
   g.enemies.filter(e=>e.ritualAnchor).forEach(e=>e.hp=0);for(let j=0;j<24;j++)tick(g);
   b.hp=Math.ceil(b.maxHp*.20);tick(g);assert(b.phase3);assert.equal(b.ritual.type,'channel');
  }
  clear(g);assert.equal(p.profile.endgame.bloomBest,i);assert.equal(p.profile.endgame.bloomClears,i===5?1:0);
  assert.equal(g.portal.kind,i===5?'victory':'endgame');at(g,p,g.portal);
 }
 assert.equal(g.phase,'won');assert.deepEqual(p.profile.clears,{rose:1});assert.equal(p.profile.wins,0);assert.equal(p.profile.endgame.rushBest,7);assert.equal(p.profile.endgame.abyssBest,3);assert.equal(p.profile.endgame.rushClears,0);assert.equal(p.profile.endgame.rushTime,0);assert(!hiddenSpecialtyUnlocked(p.profile));assert(p.profile.endgame.bloomTime>0);assert(!p.newUnlocks.summoner);
 const backup=parseBackup(makeBackup({mage:p.profile}));assert.deepEqual(backup.profiles.mage.endgame,p.profile.endgame);
 const old=sanitizeProfile({...original,endgame:{rushBest:7,abyssBest:3}},'mage');assert.equal(old.endgame.bloomBest,0);assert.equal(old.endgame.bloomClears,0);
});
