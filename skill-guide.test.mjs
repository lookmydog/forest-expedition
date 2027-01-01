import test from 'node:test';
import assert from 'node:assert/strict';
import {GUIDE_JOBS,guideJobEntries,guideEntry,skillPreviewArena,archerEvolutionPreview,tickSkillPreview} from './src/skill-guide.mjs';
import {skills,basicAttackInfo,freshProfile} from './src/engine.mjs';
import {evolutionOptions,evolutions} from './src/builds.mjs';
test('all seven jobs and 35 actions use actual shared basic stats and all 56 evolution options',()=>{
 assert.deepEqual(Object.keys(GUIDE_JOBS),Object.keys(skills));
 for(const job of Object.keys(skills)){
  const p=freshProfile();const basic=guideEntry(job,-1,p);assert.equal(basic.cost,'0 MP');assert.equal(basic.cd,basicAttackInfo(job).cd+' 秒');
  for(let i=0;i<4;i++){
   const s=skills[job][i],entry=guideEntry(job,i,p);assert.equal(entry.name,s.name);assert.equal(entry.cd,s.cd+' 秒');assert.equal(entry.cost,s.kind==='fenrirTransform'?'100 獵意':s.kind==='foxRelease'?'100 妖力':s.cost+' MP');assert(entry.description&&entry.duration);assert.deepEqual(entry.evolutions.map(o=>o.id),evolutionOptions(job)[i].map(o=>o.id));
   const trained={...p,level:20,upgrades:[3,3,3,3],evolutions:evolutionOptions(job).map(o=>o[0].id)};const current=guideEntry(job,i,trained);assert.equal(current.level,'Lv.4/4');assert(current.evolutions[0].active);assert.equal(p.upgrades[i],0);
  }
 }
});
test('all 35 preview actions run the real engine with an independent disposable profile',()=>{
 for(const job of Object.keys(skills))for(let i=-1;i<4;i++){
  const d=skillPreviewArena(job,i),separate=skillPreviewArena(job,i);
  assert.notEqual(d.p.profile,separate.p.profile);
  const startHp=d.p.hp,enemyHp=d.e.hp,kind=d.kind;
  let triggered=false;for(let n=0;n<150;n++){tickSkillPreview(d,.05);triggered ||= d.p.cooldowns[d.action]>0||d.p.foxRelease>0;}
  assert(triggered,job+' '+kind+' cast');assert.equal(separate.p.profile.level,1);assert.equal(separate.e.hp,enemyHp);
  if(['guard','foxRelease','foxClone','fenrirTransform','waterShield'].includes(kind))continue;
  if(kind==='healBloom')assert(d.p.hp>startHp);
  else if(kind==='bloomField')assert(d.p.hp>startHp&&d.e.hp<enemyHp);
  else assert(d.e.hp<enemyHp,job+' '+kind+' damage');
 }
});
test('summoner resonance demo actually contains wolf and bird, and guide opening is read-only',()=>{
 const d=skillPreviewArena('summoner',3);assert.equal(d.p.summons.length,2);for(let i=0;i<10;i++)tickSkillPreview(d,.05);assert(d.p.summons.every(s=>s.boost>0));const p=freshProfile(),before=JSON.stringify(p);guideEntry('summoner',3,p);assert.equal(JSON.stringify(p),before);
});

test('archer guide can preview each evolution in isolation even if the real character is locked',()=>{
 for(let i=0;i<8;i++)for(const opt of evolutions.archer[i]){
  const d=archerEvolutionPreview(i,opt.id);assert(d);assert.equal(d.p.profile.evolutions[i],opt.id);assert.equal(d.evolution,opt.name);
  for(let n=0;n<170;n++)tickSkillPreview(d,.05);
  assert(d.started,opt.id);assert.equal(d.p.profile.evolutions[i],opt.id);
 }
 assert.equal(archerEvolutionPreview(0,'invalid'),null);
});

test('guide tabs keep Fenrir last and preserve previous class order',()=>{
 assert.deepEqual(guideJobEntries().map(([job])=>job).filter(job=>job!=='lancer'),['warrior','mage','archer','fox','cat','flower','summoner','fenrir','water']);
 assert.deepEqual(guideJobEntries().map(([job])=>job).sort(),Object.keys(GUIDE_JOBS).sort());
});
