import test from 'node:test';
import assert from 'node:assert/strict';
import {comboPreviews,comboPreviewArena,tickSkillPreview} from './src/skill-guide.mjs';
import {CLASS_COMBO_ART} from './src/class-combo-art.mjs';
import {kitLoadout} from './src/class-kits.mjs';
import {talentState,sanitizeTalents} from './src/talents.mjs';
import {skillCatalog} from './src/engine.mjs';
const jobs=['warrior','mage','archer','fox','cat','flower','summoner'];
test('all public classes expose independent genuine combo recipes, including all 19 dedicated non-mage class effects',()=>{
 const all=jobs.flatMap(job=>comboPreviews(job));
 assert.equal(all.length,33);assert.equal(all.filter(c=>c.fusion).length,1);
 for(const effect of CLASS_COMBO_ART.flat())assert(all.some(c=>c.effect===effect),effect);
 for(const job of jobs){
  assert(comboPreviews(job).length>=3);
  for(const c of comboPreviews(job)){assert(c.condition&&c.result&&c.steps.length>=2);assert(c.steps.every(k=>k==='attack'||skillCatalog(job).some(s=>s.kind===k)),job+' '+c.id);}
 }
 assert.deepEqual(comboPreviews('lancer'),[]);assert.equal(comboPreviews('fenrir').length,5);
});
for(const job of jobs)for(const c of comboPreviews(job))test('guide actual engine event: '+job+' / '+c.name,()=>{
 const d=comboPreviewArena(job,c.id),other=comboPreviewArena(job,c.id),original=JSON.stringify(other.p.profile);
 assert.notEqual(d.p.profile,other.p.profile);
 assert.equal(kitLoadout(d.p).length,4);
 if(c.talent){assert.equal(d.p.profile.level,60);assert(talentState(d.p.profile,job,c.talent).rank>0);assert.deepEqual(sanitizeTalents(d.p.profile.talents,job,60,d.p.profile.points,d.p.profile.upgrades),d.p.profile.talents);}
 else assert.equal(d.p.profile.level,1);
 let found,foundText;
 do{tickSkillPreview(d,.05);found??=d.g.fx.find(f=>f.kind===c.effect&&(!c.text||f.text===c.text));if(found)foundText??=found.text;}while(d.elapsed+1e-6<d.duration);
 assert(d.triggered&&found,job+' '+c.name+' not triggered');
 assert.equal(d.nextCast,d.sequence.length);assert.equal(JSON.stringify(other.p.profile),original);
 assert.equal(other.e.hp,other.e.maxHp);assert.equal(other.elapsed,0);
 if(c.id==='soul'&&job==='cat')assert.match(foundText,/殘月斷魂/);
 if(c.id==='reap'&&job==='cat')assert.match(foundText,/弦月破印/);
 if(c.id==='moon'&&job==='fox')assert.equal(d.p.foxPower,0);
 if(c.id==='life'&&job==='flower')assert(d.p.hp>Math.round(d.p.maxHp*.2));
});
