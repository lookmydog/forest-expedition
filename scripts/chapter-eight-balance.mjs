import {trial} from './chapter-five-balance.mjs';
import {CHAPTER_EIGHT_STAGES} from '../src/chapter-eight.mjs';
import {JOBS} from './balance-harness.mjs';
import fs from 'node:fs';
const rows=[],out=process.argv[2]||'/tmp/ch8-balance.json';
for(const difficulty of ['normal','hard','nightmare','abyss']){
 for(const s of CHAPTER_EIGHT_STAGES)for(const j of JOBS){
  const r=trial(s.id,j,'regular','none',128,'evade',difficulty);rows.push(r);
 }
 fs.writeFileSync(out,JSON.stringify(rows,null,2));
 console.log(difficulty,rows.filter(r=>r.difficulty===difficulty&&r.outcome==='won').length+'/'+rows.filter(r=>r.difficulty===difficulty).length);
}
for(const s of CHAPTER_EIGHT_STAGES){const r=rows.filter(r=>r.stage===s.id&&r.difficulty==='normal');console.log(s.id,r.map(x=>x.seconds).sort((a,b)=>a-b)[Math.floor(r.length/2)],r.filter(x=>x.outcome!=='won').map(x=>x.job+':'+x.outcome));}
