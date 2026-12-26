// Optional normal-mode probe with reactive movement/dash/potions.
// Separate from phase 1 no-dodge baseline; no actual device or player input.
import {JOBS,bossRoom} from './balance-harness.mjs';
import {stages} from '../src/engine.mjs';
import {writeFileSync} from 'node:fs';
const out=process.argv[2]||'balance-playability.json',seed=123;
const results=JOBS.flatMap(j=>stages.map(s=>bossRoom(j,s,'normal',s.level,'regular',seed,'evade')));
if(results.some(r=>!r.profileUnchanged))throw Error('Profile changed');
writeFileSync(out,JSON.stringify({seed,results},null,2)+'\n');
console.log(JSON.stringify({count:results.length,won:results.filter(r=>r.windows.at(-1).outcome==='won').length}));
