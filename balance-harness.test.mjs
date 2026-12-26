import test from 'node:test';
import assert from 'node:assert/strict';
import {JOBS,LEVELS,STRESS,fixture,seeded,trainingTrial,bossRoom,partyTrial} from './scripts/balance-harness.mjs';
import {stages,sanitizeProfile} from './src/engine.mjs';
import {talentSpent} from './src/talents.mjs';
test('benchmark roster is public only; every synthetic build uses sanitized legal point allocation',()=>{
 assert.equal(JOBS.length,7);assert(!JOBS.includes('lancer'));assert(!JOBS.includes('fenrir'));
 for(const j of JOBS)for(const level of LEVELS)for(const b of ['naked','regular',...STRESS])for(const v of [0,1]){
  const p=fixture(j,level,b,v);
  assert.deepEqual(sanitizeProfile(p,j),p);
  assert.equal(p.points+p.upgrades.reduce((a,b)=>a+b,0)+talentSpent(p,j),level-1);
  if(b==='naked')assert.equal(p.inventory.length,0);
  else assert.equal(p.inventory.length,3);
 }
});
test('seeded synchronous trials restore global random even on exception',()=>{
 const before=Math.random;
 assert.deepEqual(seeded(8,()=>[Math.random(),Math.random()]),seeded(8,()=>[Math.random(),Math.random()]));
 assert.throws(()=>seeded(1,()=>{throw Error('failure')}));
 assert.equal(Math.random,before);
});
test('single-target rotation is repeatable, real telemetry, and does not mutate profile',()=>{
 const a=trainingTrial('mage',20,'regular','single','rotation',123),b=trainingTrial('mage',20,'regular','single','rotation',123);
 assert.deepEqual(a,b);assert(a.profileUnchanged);
 const [x,y]=a.windows;assert.equal(x.elapsed,30);assert.equal(y.elapsed,60);
 assert(y.damage>x.damage);assert(y.skillDamage>0&&y.basicDamage>0);
 assert.equal(y.damage,y.basicDamage+y.skillDamage+y.dotDamage);
 assert.equal(y.windowDps,Number((y.damage/60).toFixed(3)));
 assert(y.minMpRatio>=0&&y.minMpRatio<=1);assert(y.shieldDuty>=0&&y.shieldDuty<=1);
 const basic=trainingTrial('mage',20,'regular','single','basic',123).windows.at(-1);
 assert.equal(basic.skillDamage,0);assert(basic.basicDamage>0);
});
test('boss-room benchmark uses actual difficulty/scaling; snapshots stop at win/loss',()=>{
 const stage=stages[0],a=bossRoom('warrior',stage,'normal',1,'naked'),b=bossRoom('warrior',stage,'abyss',1,'naked');
 assert.equal(a.initialBossHp,788);assert(b.initialBossHp>a.initialBossHp);
 for(const r of [a,b]){assert(r.profileUnchanged);assert(r.windows[1].elapsed<=60);assert(r.windows[1].damage>=r.windows[0].damage);}
});
test('LAN isolated boss uses actual party HP scaling and does not enable solo talents',()=>{
 const a=partyTrial(['warrior'],123,1),b=partyTrial(['warrior','flower','mage','archer'],123,1);
 assert.equal(a.initialBossHp,515);assert.equal(b.initialBossHp,1596);
 assert(!a.talentsEnabled&&!b.talentsEnabled);assert(a.profileUnchanged&&b.profileUnchanged);
 assert.equal(b.windows[1].hp.length,4);
});
test('comparison detects like-for-like changes and does not report unchanged data',async()=>{
 const {mkdtempSync,writeFileSync,rmSync}=await import('node:fs');
 const {tmpdir}=await import('node:os');const {join}=await import('node:path');
 const {execFileSync}=await import('node:child_process');
 const root=mkdtempSync(join(tmpdir(),'forest-balance-'));
 try{
  const sample=trainingTrial('warrior',1,'naked','single','rotation',123);
  const a={schema:1,training:[sample],bossRooms:[],parties:[]},b=structuredClone(a);
  const old=join(root,'old.json'),next=join(root,'next.json');
  writeFileSync(old,JSON.stringify(a));writeFileSync(next,JSON.stringify(b));
  const compare=()=>JSON.parse(execFileSync(process.execPath,['scripts/balance-compare.mjs',old,next],{encoding:'utf8'}));
  assert.equal(compare().groups.training.flagged.length,0);
  b.training[0].windows[1].windowDps*=1.3;writeFileSync(next,JSON.stringify(b));
  assert.equal(compare().groups.training.flagged.length,1);
  assert.equal(compare().groups.training.flagged[0].dpsPercent,30);
 }finally{rmSync(root,{recursive:true,force:true});}
});
