// Compare like-for-like trials using fixed seed, controller, scenarios and build.
import {readFileSync} from 'node:fs';
const [oldPath,newPath]=process.argv.slice(2);
if(!oldPath||!newPath)throw Error('Usage: node scripts/balance-compare.mjs BEFORE.json AFTER.json');
const read=p=>JSON.parse(readFileSync(p,'utf8'));
const a=read(oldPath),b=read(newPath);
if(a.schema!==1||b.schema!==1)throw Error('Unsupported schema');
const keys={
 training:r=>[r.job,r.level,r.build,r.variant,r.scenario,r.policy,r.seed].join('/'),
 bossRooms:r=>[r.job,r.stage,r.difficulty,r.level,r.build,r.seed].join('/'),
 parties:r=>[r.jobs.join('+'),r.level,r.seed].join('/')
};
const pct=(x,y)=>x>0?(y-x)/x:null;
const result={before:a.reference,after:b.reference,groups:{}};
for(const [k,key] of Object.entries(keys)){
 const old=new Map(a[k].map(r=>[key(r),r])),next=new Map(b[k].map(r=>[key(r),r]));
 if(old.size!==a[k].length||next.size!==b[k].length)throw Error('Duplicate trial key '+k);
 const changed=[],newOnly=[],oldOnly=[];
 for(const [id,r] of old){
  const s=next.get(id);if(!s){oldOnly.push(id);continue;}
  const x=r.windows.at(-1),y=s.windows.at(-1);
  const dps=pct(x.windowDps,y.windowDps),winChanged=x.outcome!==y.outcome,
   time=pct(x.elapsed,y.elapsed),shield=y.shieldDuty-x.shieldDuty,mp=y.minMpRatio-x.minMpRatio;
  if(winChanged||dps!==null&&Math.abs(dps)>.15||x.outcome==='won'&&y.outcome==='won'&&Math.abs(time)>.15||shield>.15||mp<-.20)
   changed.push({id,before:x.outcome,after:y.outcome,dpsPercent:dps===null?null:Math.round(dps*1000)/10,timePercent:time===null?null:Math.round(time*1000)/10,shieldDelta:Math.round(shield*1000)/10,minMpDelta:Math.round(mp*1000)/10});
 }
 for(const id of next.keys())if(!old.has(id))newOnly.push(id);
 result.groups[k]={matched:old.size-oldOnly.length,oldOnly,newOnly,flagged:changed};
}
console.log(JSON.stringify(result,null,2));
