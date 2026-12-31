import test from 'node:test';
import assert from 'node:assert/strict';
import {freshProfile,createFenrirBossPreview,step,stageAvailable,sanitizeProfile,nextStoryStage,continueStory,createGame,addPlayer,xpNeed} from './src/engine.mjs';
import {DIFFICULTY_IDS,difficultyKey} from './src/difficulty.mjs';
import {FENRIR_STAGE,fenrirStageReason,fenrirStageXP,fenrirStageDamage,isFenrirOfficial} from './src/fenrir-stage20.mjs';
import {FENRIR_BOSS_HP,FENRIR_THRESHOLD,FENRIR_HUMAN_ORDER} from './src/fenrir-boss.mjs';
import {makeBackup,parseBackup} from './src/save.mjs';
import {isActiveRun,makeRunCheckpoint,parseRunCheckpoint,restoreRunCheckpoint} from './src/run-checkpoint.mjs';
import {resultReport} from './src/ui-flow.mjs';
const profile={...freshProfile(),level:55,xp:0,clears:Object.fromEntries(DIFFICULTY_IDS.flatMap(d=>[[difficultyKey('permafrost',d),1],[difficultyKey('fenrir20',d),1]]))};
const finish=g=>{g.fenrirIntro=false;g.enemies[0].hp=0;step(g,.05);};
for(const [i,d] of DIFFICULTY_IDS.entries())test('stage20 solo '+d+' pays once; actual difficulty and backup records',()=>{
 const g=createFenrirBossPreview('warrior',profile,()=>.1,{official:true,difficulty:d}),p=g.players[0];
 assert(isFenrirOfficial(g));assert(isActiveRun(g));assert.equal(g.enemies.length,1);assert.equal(g.totalWaves,1);assert.equal(g.enemies[0].maxHp,[12000,15000,18600,22800][i]);assert.equal(fenrirStageDamage(d),[1,1.18,1.35,1.6][i]);assert.equal(g.difficulty,d);assert.equal(g.enemies[0].maxHp*FENRIR_THRESHOLD,g.enemies[0].maxHp*.4);
 const before=structuredClone(p.profile);finish(g);assert.equal(g.phase,'won');assert.equal(g.fenrirEarnedXP,fenrirStageXP(d));assert.equal(p.profile.xp,before.xp+fenrirStageXP(d));assert.equal(p.profile.wins,before.wins+1);assert.equal(p.profile.kills,before.kills+1);assert.equal(p.profile.clears[difficultyKey('fenrir20',d)],2);assert(p.profile.fenrirPactPending);assert.equal(p.profile.inventory.length,before.inventory.length);assert.equal(p.profile.materials,before.materials);
 const saved=JSON.stringify(p.profile);step(g,.05);assert.equal(JSON.stringify(p.profile),saved);assert.equal(nextStoryStage(g,p)?.stage.id,'redsand');assert.equal(parseBackup(makeBackup({warrior:p.profile})).profiles.warrior.clears[difficultyKey('fenrir20',d)],2);
});
test('official progression matches other stories; AI practice and scaled challenge never grant XP, clear or unlock even on abyss',()=>{
 const pr={...profile,clears:{permafrost:1}};
 assert(stageAvailable(pr,'fenrir20','normal'));assert(!stageAvailable(pr,'fenrir20','hard'));assert(!stageAvailable({...pr,clears:{}},'fenrir20','normal'));
 assert.throws(()=>createFenrirBossPreview('warrior',pr,()=>.1,{official:true,difficulty:'hard'}));
 for(const d of DIFFICULTY_IDS)for(const mode of ['practice','challenge']){
  for(const companions of [[],[{job:'mage',profile:pr}],[{job:'mage',profile:pr},{job:'archer',profile:pr},{job:'flower',profile:{...pr,flowerUnlocked:true}}]]){
   const g=createFenrirBossPreview('warrior',pr,()=>.1,{official:companions.length>0,difficulty:d,mode,companions});
   assert(!isFenrirOfficial(g));assert(!isActiveRun(g));const before=JSON.stringify(g.players.map(p=>p.profile));finish(g);assert.equal(g.phase,'won');assert.equal(JSON.stringify(g.players.map(p=>p.profile)),before);assert(!g.fenrirPactPending);assert(!g.fenrirEarnedXP);
  }
 }
});
test('official loss, dev fixture and max level preserve progression rules',()=>{
 const g=createFenrirBossPreview('warrior',profile,()=>.1,{official:true});const p=g.players[0],before=JSON.stringify(p.profile);g.fenrirIntro=false;p.hp=0;g.enemies[0].hp=0;step(g,.05);assert.equal(g.phase,'lost');assert.equal(JSON.stringify(p.profile),before);
 const dev=createFenrirBossPreview('warrior',profile,()=>.1,{official:true,devFixture:true});finish(dev);assert(!dev.fenrirEarnedXP&&!dev.fenrirPactPending);
 const max=createFenrirBossPreview('warrior',{...profile,level:60,xp:xpNeed(60)-1},()=>.1,{official:true});finish(max);assert.equal(max.fenrirEarnedXP,0);assert.equal(max.players[0].profile.level,60);assert.equal(max.players[0].profile.xp,xpNeed(60)-1);
});
test('stage19 continues directly to official solo arena, checkpoint resume works without dialogue deadlock',()=>{
 const g=createGame('permafrost',false,true,()=>.1,{difficulty:'normal'}),p=addPlayer(g,'solo','warrior',profile);g.phase='won';const next=nextStoryStage(g,p);assert.equal(next.stage.id,FENRIR_STAGE.id);const nextG=continueStory(g,p.id);assert(isFenrirOfficial(nextG));assert(nextG.fenrirIntro);
 const raw=makeRunCheckpoint(nextG,p.profile,'owner',1),record=parseRunCheckpoint(raw),resumed=restoreRunCheckpoint(record);assert(isFenrirOfficial(resumed));assert.equal(resumed.fenrirIntro,false);assert.deepEqual(resumed.players[0].profile,nextG.players[0].profile);
});
test('normal to abyss damage increases through actual enemy strike',()=>{
 const damage=[];
 for(const d of DIFFICULTY_IDS){const g=createFenrirBossPreview('warrior',profile,()=>.1,{official:true,difficulty:d}),p=g.players[0],e=g.enemies[0];g.fenrirIntro=false;
  Object.assign(e,{hp:Math.round(e.maxHp*.75),x:480,y:220,fenrirCycle:FENRIR_HUMAN_ORDER.indexOf(2),cd:0});Object.assign(p,{x:480,y:350,inv:0,shield:0,hp:p.maxHp});
  const hp=p.hp;step(g,.05);for(let i=0;i<100&&e.telegraph;i++)step(g,.05);damage.push(hp-p.hp);
 }
 assert(damage.every((x,i)=>x>0&&(i===0||x>damage[i-1])),JSON.stringify(damage));
});
test('result reports distinguish formal XP and AI trial, all four clear keys survive sanitation',()=>{
 const official=resultReport({phase:'won',profile,stageName:FENRIR_STAGE.name,difficultyName:'困難',bossTrial:true,officialBoss:true,earnedXP:960});assert(official.metrics.some(([k,v])=>k==='本次經驗'&&v==='960'));
 const trial=resultReport({phase:'won',profile,stageName:FENRIR_STAGE.name,difficultyName:'困難',bossTrial:true});assert(trial.notes.includes('不發放'));assert(trial.metrics.some(([k,v])=>k==='本次經驗'&&v==='0'));
 assert(DIFFICULTY_IDS.every(d=>sanitizeProfile(profile,'warrior').clears[difficultyKey('fenrir20',d)]));
});

test('stage20 public entry requires the controlled profile to clear stage19 and unlock the difficulty, even with AI',()=>{
 const blank={...freshProfile(),level:60,clears:{}},pr={...blank,clears:{permafrost:1}},ally={job:'mage',profile};
 for(const options of [{official:true},{companions:[ally],mode:'practice'},{companions:[ally],mode:'challenge'}]){
  assert.throws(()=>createFenrirBossPreview('warrior',blank,()=>.1,{...options,publicEntry:true}),/永凍遺城/);
  assert.throws(()=>createFenrirBossPreview('warrior',pr,()=>.1,{...options,publicEntry:true,difficulty:'hard'}),/孤狼雪境/);
  const g=createFenrirBossPreview('warrior',pr,()=>.1,{...options,publicEntry:true});
  assert.equal(isFenrirOfficial(g),!!options.official);
  for(const d of DIFFICULTY_IDS){
   const game=createFenrirBossPreview('warrior',profile,()=>.1,{...options,publicEntry:true,difficulty:d});
   assert.equal(game.difficulty,d);
   if(options.companions){const before=JSON.stringify(game.players.map(p=>p.profile));finish(game);assert.equal(JSON.stringify(game.players.map(p=>p.profile)),before);}
  }
 }
});
