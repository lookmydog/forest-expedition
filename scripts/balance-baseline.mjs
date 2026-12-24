// npm run balance -- --out /tmp/balance.json --seeds 123,456
import {writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {runBaseline} from './balance-harness.mjs';
const args=process.argv.slice(2),value=key=>{const i=args.indexOf(key);return i<0?null:args[i+1];};
const seeds=(value('--seeds')||'123').split(',').map(Number);
if(!seeds.length||seeds.some(n=>!Number.isInteger(n)||n<0||n>0xffffffff))throw Error('Use comma-separated uint32 seeds.');
const out=value('--out')||'balance-results.json';
const report=runBaseline(seeds);
let revision='unknown';try{revision=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();}catch{}
report.reference=value('--label')||revision;
if([...report.training,...report.bossRooms,...report.parties].some(r=>!r.profileUnchanged))throw Error('Benchmark changed profile');
writeFileSync(out,JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({output:out,seeds,training:report.training.length,bossRooms:report.bossRooms.length,parties:report.parties.length}));
