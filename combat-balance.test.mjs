import test from 'node:test';import assert from 'node:assert/strict';
import {createGame,addPlayer,freshProfile,characterEngineStats,equipmentContribution,combatBonuses,
 skillRuntime,step,setInput,actionWait,stages,sanitizeProfile} from './src/engine.mjs';
import {growth,manaGrowth,LIMITS,gearFraction,refundMp,refillRefund,tickShieldBudget,balanced,STORY_HP} from './src/combat-balance.mjs';
import {fixture,JOBS,STRESS,bossRoom,trainingTrial} from './scripts/balance-harness.mjs';
import {makeBackup,parseBackup,profileKey} from './src/save.mjs';
import {makeRunCheckpoint,parseRunCheckpoint,restoreRunCheckpoint} from './src/run-checkpoint.mjs';
import {createTrainingBestRecorder,trainingBestKey} from './src/training-best.mjs';
test('v2 growth is linear within tiers, diminishing and clamped at 60, not compounding',()=>{
 assert.equal(growth(1),1);assert.equal(growth(20),1.475);assert.equal(growth(40),1.725);
 assert(Math.abs(growth(60)-1.825)<1e-9);assert.equal(growth(100),growth(60));
 assert(Math.abs(manaGrowth(60)-1.33)<1e-9);
 for(const j of JOBS){const g=createGame(),p=addPlayer(g,'p',j,fixture(j,60,'naked')),n=characterEngineStats(g,p);
  assert.equal(p.maxHp,Math.round(n.baseHp*growth(60)));assert.equal(p.maxMp,Math.round(n.baseMp*manaGrowth(60)));assert.equal(n.attack,Math.round(n.baseAttack*growth(60)));
 }
});
test('same legal rarity/rank/affix/points stay in old backup, battle contribution is bounded',()=>{
 for(const j of JOBS){const f=fixture(j,60,'fierce'),old=JSON.stringify(f),restored=parseBackup(makeBackup({[j]:f},1)).profiles[j];assert.deepEqual(restored,f);
  const g=createGame(),p=addPlayer(g,'p',j,restored),s=characterEngineStats(g,p);
  assert.equal(JSON.stringify(f),old);assert.equal(gearFraction(p.profile.inventory[0]),.25);
  assert.equal(p.profile.inventory[0].power,37);assert.equal(s.weapon,equipmentContribution(p,p.profile.inventory[0]));
  assert(s.weapon<=Math.ceil(s.baseAttack*growth(60)*.25));assert(s.armorHp<=Math.ceil(s.baseHp*growth(60)*.20));assert(s.accessoryMp<=Math.ceil(s.baseMp*manaGrowth(60)*.20));
 }
});
test('all sampled stacking profiles obey unified caps, including skill cooldown after talents and temporary buffs',()=>{
 for(const j of JOBS)for(const build of STRESS)for(const variant of [0,1]){
  const g=createGame('forest',false,true,()=>.1,{variation:true}),p=addPlayer(g,'p',j,fixture(j,60,build,variant));
  p.boons={damage:.8,defense:.8,cooldown:.8,crit:.8,regen:50};g.variation={contract:'arcane',perk:'quick'};
  const b=combatBonuses(p),s=characterEngineStats(g,p);assert(b.damage<=1.4);assert(b.defense>=.5);assert(b.cooldown>=.65);assert(b.crit<=.5);assert(s.regen<=12);assert(s.cd>=s.baseCd/1.3-1e-9);
  for(let i=0;i<4;i++){const q=skillRuntime(g,p,i);assert(q.cd>=q.base.cd*.65-1e-9);assert(q.cost>=Math.ceil(q.base.cost*.7));}
 }
});
test('resource refund allowance is shared and recovers gradually, not multiplied by sources',()=>{
 const p=addPlayer(createGame(),'p','mage',{level:60});p.mp=0;refundMp(p,12);refundMp(p,15);assert.equal(p.mp,8);
 refillRefund(p,1);refundMp(p,99);assert.equal(p.mp,11);refillRefund(p,99);refundMp(p,99);assert.equal(p.mp,19);
});
test('continuous shield refresh cannot maintain permanent shield coverage',()=>{
 const p=addPlayer(createGame(),'p','cat');let active=0,gaps=0;
 for(let i=0;i<1200;i++){p.shield=10;tickShieldBudget(p,.05);if(p.shield>0)active++;else gaps++;}
 assert(gaps>400);assert(active/1200<.61);
 const legacy=addPlayer(createGame('forest',false,true,Math.random,{balanceVersion:1}),'p','cat');legacy.shield=10;tickShieldBudget(legacy,.05);assert.equal(legacy.shield,10);
});
test('explicit cooldown refund cannot immediately recast v2 skill; legitimate ready state follows floor',()=>{
 const g=createGame('forest',false,true),p=addPlayer(g,'p','warrior',{level:20});step(g,.05);g.walls=[];g.terrain=null;g.enemies.forEach(e=>{e.hp=e.maxHp=9999;e.frozen=999;e.cd=999;});
 setInput(g,p.id,{action:'skill'});step(g,.05);p.cooldowns.skill=0;const mp=p.mp;assert(actionWait(g,p,'skill')>1.5);
 setInput(g,p.id,{action:'skill'});step(g,.05);assert(p.mp>=mp);
 for(let i=0;i<80;i++)step(g,.05);assert.equal(actionWait(g,p,'skill'),0);
});
test('normal boss HP follows stage, is not tied to player level; four tiers increase monotonically',()=>{
 const stage=stages[0],a=bossRoom('warrior',stage,'normal',1,'naked'),b=bossRoom('warrior',stage,'normal',60,'naked'),c=bossRoom('warrior',stages[14],'normal',60,'naked');
 assert.equal(a.initialBossHp,b.initialBossHp);assert(c.initialBossHp>a.initialBossHp);
 const hp=['normal','hard','nightmare','abyss'].map(d=>bossRoom('warrior',stage,d,60,'naked').initialBossHp);
 assert(hp.every((v,i)=>i===0||v>hp[i-1]));assert.equal(hp[0],Math.round(515*.85*1.8*STORY_HP.normal));
});
test('old active checkpoint remains v1 and all profile data survives; new run uses v2',()=>{
 const f=fixture('warrior',60,'fierce'),g=createGame('forest',false,true,()=>.1,{balanceVersion:1}),p=addPlayer(g,'solo','warrior',f);step(g,.05);
 // Simulate a genuine pre-version-flag checkpoint, same serialization as PR44.
 delete g.balanceVersion;delete p.balanceVersion;
 const saved=makeRunCheckpoint(g,f,'legacy',1),restored=restoreRunCheckpoint(parseRunCheckpoint(saved)),q=restored.players[0];
 assert(!balanced(restored));assert(!balanced(q));assert.equal(q.maxHp,145+59*8+37*3);assert.deepEqual(q.profile,sanitizeProfile(f,'warrior'));
 assert.equal(characterEngineStats(restored,q).baseAttack,30);assert.equal(skillRuntime(restored,q,0).up.damagePercent,48);
 const fresh=addPlayer(createGame(),'p','warrior',q.profile);assert(balanced(fresh));assert(fresh.maxHp<q.maxHp);assert.deepEqual(fresh.profile,q.profile);
});
test('training old record preserved and separate from the new personal-best key',()=>{
 const data=new Map(),storage={getItem:k=>data.get(k)||null,setItem:(k,v)=>data.set(k,v)};
 const oldKey='forest-training-best-v1-warrior-dummy',old={version:1,dps:500,damage:5000,seconds:10,level:60,at:1,complete:false};data.set(oldKey,JSON.stringify(old));
 const recorder=createTrainingBestRecorder(storage,()=>2);const v=recorder.view('warrior','dummy');
 assert.equal(v.best,null);assert.deepEqual(v.legacy,old);assert.notEqual(trainingBestKey('warrior','dummy'),oldKey);assert.equal(data.get(oldKey),JSON.stringify(old));
});
