// Compare actual engine trial outputs with a checkout of the prior version.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import {trial} from './class-kit-benchmark.mjs';
import {CLASS_PRESETS} from '../src/class-kits.mjs';
const base=process.argv[2];if(!base)throw Error('Pass baseline repository directory');
const {trial:previous}=await import(pathToFileURL(resolve(base,'scripts/class-kit-benchmark.mjs')));
let count=0;
const perJob={};
for(const job of ['archer','fox','cat','flower','summoner']){
 for(const [route,preset] of CLASS_PRESETS[job].entries())for(const scenario of ['single','boss','rose-abyss'])for(const seed of [123,456]){
  const args=[job,preset.ids,60,'regular',scenario,seed,route];
  const a=previous(...args),b=trial(...args);
  assert.deepEqual(b,a,JSON.stringify(args));assert.equal(b.violations.length,0);
  count++;perJob[job]=(perJob[job]||0)+1;
 }
 console.log(job,perJob[job],'paired cases identical');
}
console.log(JSON.stringify({pairs:count,runs:count*2,perJob,identical:true}));
