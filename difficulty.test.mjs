import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame,addPlayer,step,setInput,freshProfile,sanitizeProfile,stageAvailable,stages,nextStoryStage,continueStory} from './src/engine.mjs';
import {DIFFICULTY_IDS,difficultyKey,difficultyReason,difficultyTitle,difficultyInfo,AFFIXES} from './src/difficulty.mjs';
import {makeBackup,parseBackup} from './src/save.mjs';
import {rollRelic} from './src/relics.mjs';
import {endgameAvailable} from './src/advanced-expedition.mjs';
const tick=(g,n=1)=>{for(let i=0;i<n;i++)step(g,.05)};
const completion=(stage,tiers=DIFFICULTY_IDS)=>Object.fromEntries(tiers.map(d=>[difficultyKey(stage,d),1]));
const readyProfile=()=>({...freshProfile(),level:60,clears:{...completion('forest'),...completion('marsh'),...completion('ruins')}});
const entry=(difficulty='normal',stage='forest',profile=readyProfile(),job='warrior')=>{
 const g=createGame(stage,false,true,()=>.01,{advanced:true,difficulty}),p=addPlayer(g,'p',job,profile);tick(g);return {g,p};
};
const clearFinal=(g,p)=>{g.wave=g.totalWaves;g.enemies.forEach(e=>e.hp=0);tick(g);assert.equal(g.portal.kind,'victory');Object.assign(p,{x:g.portal.x,y:g.portal.y});tick(g);assert.equal(g.phase,'won');};
test('all tiers independently gate current lower tier and previous map same tier; legacy hard remains playable',()=>{
 const p=freshProfile();assert(stageAvailable(p,'forest','normal'));assert(!stageAvailable(p,'forest','hard'));
 p.clears.forest=1;assert(stageAvailable(p,'forest','hard'));assert(stageAvailable(p,'marsh','normal'));assert(!stageAvailable(p,'marsh','hard'));
 p.clears.marsh=1;assert(!stageAvailable(p,'marsh','hard'));assert.match(difficultyReason(p,'marsh','hard',stages),/暮色森林/);
 p.clears['forest:hard']=1;assert(stageAvailable(p,'marsh','hard'));assert(stageAvailable(p,'forest','nightmare'));assert(!stageAvailable(p,'marsh','nightmare'));
 const legacy=sanitizeProfile({level:30,clears:{forest:1,marsh:1,'marsh:hard':2}},'mage');assert.equal(legacy.clears['marsh:hard'],2);assert(stageAvailable(legacy,'marsh','hard'));
 const blocked=entry('abyss','forest',freshProfile());assert.equal(blocked.g.phase,'lost');assert.equal(blocked.g.wave,0);
});
test('higher difficulty changes actual monster HP, elite and affix composition, room count, and retains portal topology',()=>{
 let hp=0;
 for(const d of DIFFICULTY_IDS){
  const {g}=entry(d);assert.equal(g.difficulty,d);assert.equal(g.totalWaves,d==='normal'?3:5);assert.equal(g.doorCounts.length,g.totalWaves-1);
  // Compare non-elite enemy so random Strong affix does not affect monotonicity.
  const e=g.enemies.find(e=>!e.elite)||g.enemies[0];assert(e.maxHp>hp);hp=e.maxHp;
  assert.equal(g.enemies.some(e=>e.elite),d!=='normal');
  assert.equal(g.enemies.some(e=>!!AFFIXES[e.difficultyAffix]),['nightmare','abyss'].includes(d));
 }
});
test('actual completion records only the current difficulty; next-stage continuation retains same difficulty and HP MP potions gear',()=>{
 for(const d of DIFFICULTY_IDS){
  const profile=readyProfile();const initial={...profile.clears};
  const {g,p}=entry(d,'forest',profile,'fox');clearFinal(g,p);
  const key=difficultyKey('forest',d);assert.equal(p.profile.clears[key],initial[key]+1);
  for(const other of DIFFICULTY_IDS.filter(x=>x!==d))assert.equal(p.profile.clears[difficultyKey('forest',other)],initial[difficultyKey('forest',other)]);
  p.hp=123;p.mp=29;p.potions=1;p.foxPower=37;p.cooldowns.skill2=2;
  const equipped={...p.profile.equipped};assert.equal(nextStoryStage(g,p).difficulty,d);
  const next=continueStory(g,'p',()=>.01);assert(next);assert.equal(next.stage,'marsh');assert.equal(next.difficulty,d);assert.equal(next.totalWaves,difficultyInfo(d).waves);
  const q=next.players[0];assert.equal(q.hp,123);assert.equal(q.mp,29);assert.equal(q.potions,1);assert.equal(q.foxPower,37);assert.equal(q.cooldowns.skill2,2);assert.deepEqual(q.profile.equipped,equipped);
  tick(next);assert.equal(next.phase,'playing');clearFinal(next,q);const third=continueStory(next,'p',()=>.01);assert.equal(third?.stage,'ruins');assert.equal(third?.difficulty,d);
 }
});
test('locked next map cannot silently switch to normal; final stage and victory gate validated',()=>{
 const {g,p}=entry('hard','forest',{...freshProfile(),level:20,clears:{forest:1}});
 assert.equal(continueStory(g,'p'),null);clearFinal(g,p);
 assert.match(nextStoryStage(g,p).reason,/先通關本關普通/);assert.equal(continueStory(g,'p'),null);
 p.profile.clears.marsh=1;assert.equal(continueStory(g,'p').difficulty,'hard');
 const tenth=entry('normal','astral',{...readyProfile(),clears:{frost:1}});clearFinal(tenth.g,tenth.p);assert.equal(nextStoryStage(tenth.g,tenth.p).stage.id,'bloom');const bloom=entry('normal','bloom',{...readyProfile(),clears:{astral:1}});clearFinal(bloom.g,bloom.p);assert.equal(nextStoryStage(bloom.g,bloom.p).stage.id,'toxin');const last=entry('normal','rose',{...readyProfile(),clears:{roots:1}});clearFinal(last.g,last.p);assert.equal(nextStoryStage(last.g,last.p).stage.id,'frostwood');const fourth=entry('normal','permafrost',{...readyProfile(),clears:{blizzard:1}});clearFinal(fourth.g,fourth.p);assert.equal(nextStoryStage(fourth.g,fourth.p).stage.id,'fenrir20');
});
function bossRoom(d){
 const {g,p}=entry(d,'forest',readyProfile(),'mage');g.walls=[];g.terrain=null;g.wave=g.totalWaves;
 const b={id:'b',kind:'boss',x:480,y:250,hp:390,maxHp:1000,phase2:false,phase3:false,cd:999,frozen:0,pattern:0};g.enemies=[b];p.x=480;p.y=350;tick(g);return {g,p,b};
}
test('normal and hard summon reinforcements, nightmare ritual, abyss actual third phase with opposite ritual and unskippable HP floor',()=>{
 for(const d of ['normal','hard']){const {g,b}=bossRoom(d);assert(b.phase2);assert(!b.ritual);assert.equal(g.enemies.filter(e=>e.id.includes('reinforce')).length,d==='hard'?2:1);}
 const n=bossRoom('nightmare');assert.equal(n.b.ritual.type,'shield');assert.equal(n.g.enemies.filter(e=>e.ritualAnchor).length,2);
 const {g,p,b}=bossRoom('abyss');assert.equal(b.ritual.type,'shield');g.enemies.filter(e=>e.ritualAnchor).forEach(e=>e.hp=0);tick(g,30);assert(!b.ritual);
 b.hp=225;p.x=b.x;p.y=b.y+55;setInput(g,p.id,{action:'skill2',aimX:b.x,aimY:b.y});tick(g);
 assert(b.phase3);assert.equal(b.hp,210);assert.equal(b.ritual.type,'channel');assert.equal(g.enemies.filter(e=>e.ritualAnchor).length,2);
 const before=b.hp;p.skillFloorUntil={};p.cooldowns.skill2=0;setInput(g,p.id,{action:'skill2',aimX:b.x,aimY:b.y});tick(g);assert.equal(b.hp,before);
 g.enemies.filter(e=>e.ritualAnchor).forEach(e=>e.hp=0);tick(g,30);assert(!b.ritual);p.skillFloorUntil={};p.cooldowns.skill2=0;setInput(g,p.id,{action:'skill2',aimX:b.x,aimY:b.y});tick(g);assert(b.hp<before);
});
test('new and old difficulty records survive backup; higher tiers grant titles, improve relic guarantees, keep endless mode separate',()=>{
 const p={...readyProfile(),clears:{...completion('forest'),...completion('astral')}};
 p.bestRC={'forest:hard':40,'forest:nightmare':55,'forest:abyss':65};
 const saved=parseBackup(makeBackup({warrior:p})).profiles.warrior;
 assert.deepEqual(saved.clears,p.clears);assert.deepEqual(saved.bestRC,p.bestRC);assert.equal(difficultyTitle(saved),'深淵征服者');assert(endgameAvailable(saved));
 for(const [d,guarantee] of [['hard',4],['nightmare',3],['abyss',2]]){
  const pr=freshProfile();for(let i=1;i<guarantee;i++)assert.equal(rollRelic(pr,'warrior',{stage:'ruins',hard:true,difficulty:d},()=>.99),'');
  assert(rollRelic(pr,'warrior',{stage:'ruins',hard:true,difficulty:d},()=>.99));
 }
 const g=createGame('forest',false,true,()=>.01,{mode:'abyss',difficulty:'abyss'});assert(!g.tiered);assert.equal(g.endgameMode,'abyss');assert.equal(g.totalWaves,0);
});
