import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';import {resolve} from 'node:path';
import {bossRoom,JOBS} from './balance-harness.mjs';
import {stages} from '../src/engine.mjs';
const base=process.argv[2];if(!base)throw Error('baseline directory required');
const old=await import(pathToFileURL(resolve(base,'scripts/balance-harness.mjs')));
const stage=stages.find(s=>s.id===(process.argv[3]||'forest')),result={};
for(const difficulty of ['normal','hard','nightmare','abyss']){
 let rows=[];
 for(const job of JOBS)for(const seed of [123,456]){
  const args=[job,stage,difficulty,stage.level,'regular',seed,'evade'];
  const a=old.bossRoom(...args),b=bossRoom(...args);
  assert(a.profileUnchanged&&b.profileUnchanged);assert.equal(b.initialBossHp,stage.id==='marsh'?Math.round(a.initialBossHp*.72):a.initialBossHp);
  const x=a.windows.at(-1),y=b.windows.at(-1);
  rows.push({job,seed,before:x.outcome,after:y.outcome,beforeSeconds:x.elapsed,afterSeconds:y.elapsed,beforeHp:x.minHpRatio,afterHp:y.minHpRatio});
 }
 result[difficulty]={pairs:rows.length,before:rows.filter(x=>x.before==='won').length,after:rows.filter(x=>x.after==='won').length,beforeLost:rows.filter(x=>x.before==='lost').length,afterLost:rows.filter(x=>x.after==='lost').length,rows};console.log(JSON.stringify({difficulty,...result[difficulty]}));
}
