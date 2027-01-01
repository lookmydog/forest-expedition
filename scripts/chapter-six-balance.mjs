import {trial} from './chapter-five-balance.mjs';
import {CHAPTER_SIX_STAGES} from '../src/chapter-six.mjs';
import {JOBS} from './balance-harness.mjs';
import fs from 'node:fs';
const rows=[],out=process.argv[2]||'/tmp/ch6-balance.json';
for(const d of ['normal','hard','nightmare','abyss']){
 for(const s of CHAPTER_SIX_STAGES)for(const j of JOBS)for(const b of d==='normal'?['low','regular']:['regular'])for(const r of d==='normal'?['none','ice','lightning']:['none']){
  const x=trial(s.id,j,b,r,128,'evade',d);rows.push(x);
 }
 fs.writeFileSync(out,JSON.stringify(rows,null,2));const a=rows.filter(r=>r.difficulty===d);console.log(d,a.filter(x=>x.outcome==='won').length+'/'+a.length);for(const s of CHAPTER_SIX_STAGES){const r=a.filter(x=>x.stage===s.id),t=r.map(x=>x.seconds).sort((a,b)=>a-b);console.log(s.id,t[Math.floor(t.length/2)],r.filter(x=>x.outcome!=='won').map(x=>x.job+':'+x.build+':'+x.rune+':'+x.outcome).join(','));}
}
