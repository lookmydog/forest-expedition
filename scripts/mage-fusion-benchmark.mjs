// Compare exact old Combat 2.0 checkout with the fusion implementation. Both
// use the same deterministic seeds/gear, true training and isolated boss engine.
import fs from 'node:fs';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import {trial,combinations} from './class-kit-benchmark.mjs';
import {kitIds,CLASS_PRESETS} from '../src/class-kits.mjs';
import {STRESS} from './balance-harness.mjs';
const baseline=process.argv[2];if(!baseline)throw Error('Usage: node scripts/mage-fusion-benchmark.mjs <old-checkout> [output]');
const {trial:oldTrial}=await import(pathToFileURL(resolve(baseline,'scripts/class-kit-benchmark.mjs')));
const lists=combinations(kitIds('mage'),4).filter(s=>s.includes('ice')&&s.includes('fire')),cases=[];
const route=l=>CLASS_PRESETS.mage.map((r,i)=>({i,n:r.ids.filter(k=>l.includes(k)).length})).sort((a,b)=>b.n-a.n)[0].i;
for(const l of lists)for(const seed of [123,456])for(const s of ['single','moving','boss','rose-normal','rose-hard','rose-nightmare','rose-abyss'])cases.push([l,60,'regular',s,seed,route(l)]);
const main=['fire','ice','lightning','magmaMark'],base=['fire','ice','lightning','guard'];
for(const l of [main,base])for(const level of [1,20,40])for(const seed of [123,456])for(const s of ['single','moving'])cases.push([l,level,'regular',s,seed,route(l)]);
for(const l of [main,base])for(const gear of STRESS)for(const seed of [123,456])for(const s of ['single','rose-normal'])cases.push([l,60,gear,s,seed,route(l)]);
const rows=[];for(const [i,args] of cases.entries()){const a=oldTrial('mage',...args),b=trial('mage',...args);rows.push({a,b,ratio:a.dps?(b.dps/a.dps-1)*100:0});if(i%25===0)console.error('case',i+1,'/',cases.length);}
fs.writeFileSync(process.argv[3]||'/tmp/mage-fusion-benchmark.json',JSON.stringify(rows));
const max=rs=>Math.max(...rs.map(r=>r.ratio)),min=rs=>Math.min(...rs.map(r=>r.ratio));
console.log(JSON.stringify({paired:rows.length,simulations:rows.length*2,violations:rows.filter(r=>r.a.violations.length||r.b.violations.length).length,
 perScenario:[...new Set(rows.map(r=>r.b.scenario))].map(s=>{const rs=rows.filter(r=>r.b.scenario===s);return {s,count:rs.length,max:max(rs),min:min(rs),mean:rs.reduce((a,r)=>a+r.ratio,0)/rs.length,oldWins:rs.filter(r=>r.a.outcome==='won').length,newWins:rs.filter(r=>r.b.outcome==='won').length}})},null,2));
