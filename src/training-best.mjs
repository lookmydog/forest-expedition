// Personal bests are separate from all character rewards, checkpoints and v6
// profile backups. Store the highest observed cumulative average DPS, not an
// instantaneous hit or theoretical damage. Each role/scenario is independent.
import {TRAINING_JOBS,TRAINING_SCENARIOS} from './training-room.mjs';
import {trainingSummary} from './training-telemetry.mjs';
export const TRAINING_BEST_MIN_SECONDS=10;
export const trainingBestKey=(job,scenario,rules='v2')=>'forest-training-best-'+rules+'-'+job+'-'+scenario;
const legacyKey=(job,scenario)=>'forest-training-best-v1-'+job+'-'+scenario;
const validCategory=(job,scenario)=>TRAINING_JOBS.includes(job)&&Object.hasOwn(TRAINING_SCENARIOS,scenario);
const finite=(x,min,max)=>Number.isFinite(x)&&x>=min&&x<=max;
function validRecord(v,scenario){
 return !!(v?.version===1&&finite(v.damage,1,1e12)&&finite(v.seconds,.001,1e7)&&finite(v.dps,.000001,1e12)&&Math.abs(v.dps-v.damage/v.seconds)<.00001&&Number.isInteger(v.level)&&v.level>=1&&v.level<=60&&finite(v.at,0,1e15)&&(v.seconds>=TRAINING_BEST_MIN_SECONDS||(v.complete===true&&scenario!=='dummy')));
}
export function readTrainingBest(storage,job,scenario,rules='v2'){
 if(!validCategory(job,scenario))return null;
 try{const value=JSON.parse(storage.getItem(trainingBestKey(job,scenario,rules))||'null');return validRecord(value,scenario)?value:null;}catch{return null;}
}
export function readLegacyTrainingBest(storage,job,scenario){
 if(!validCategory(job,scenario))return null;
 try{const value=JSON.parse(storage.getItem(legacyKey(job,scenario))||'null');return validRecord(value,scenario)?value:null;}catch{return null;}
}
export function trainingBestCandidate(g,at=Date.now()){
 const p=g?.players?.[0],scenario=g?.training?.scenario;
 if(!p||g.training?.runeTrial||g.players.length!==1||g.party||!validCategory(p.job,scenario))return null;
 const tr=trainingSummary(g);if(!tr||!finite(tr.seconds,.001,1e7)||!finite(tr.totalDamage,1,1e12))return null;
 // A whole moving-enemy or boss encounter is comparable even when cleared in
 // under ten seconds. Stopping early or an opening burst on a dummy is not.
 const candidate={version:1,dps:tr.dps,damage:tr.totalDamage,seconds:tr.seconds,level:p.profile.level,at,complete:g.phase==='won'};
 return validRecord(candidate,scenario)?candidate:null;
}
export function createTrainingBestRecorder(storage,clock=Date.now,rules='v2'){
 const states=new Map();
 function entry(job,scenario){
  const key=trainingBestKey(job,scenario,rules);
  if(!states.has(key))states.set(key,{record:readTrainingBest(storage,job,scenario,rules),pending:false,failed:false,lastWrite:-Infinity});
  return states.get(key);
 }
 function view(job,scenario){
  if(!validCategory(job,scenario))return {best:null,failed:false};
  const e=entry(job,scenario),disk=readTrainingBest(storage,job,scenario,rules);
  if(disk&&(!e.record||disk.dps>=e.record.dps)){e.record=disk;e.pending=false;e.failed=false;}
  return {best:e.record,failed:e.failed,legacy:readLegacyTrainingBest(storage,job,scenario),...(rules!=='v2'?{previous:readTrainingBest(storage,job,scenario,'v2')}:{})};
 }
 function sample(g,force=false){
  const job=g?.players?.[0]?.job,scenario=g?.training?.scenario;
  if(!validCategory(job,scenario))return {best:null,failed:false,eligible:false};
  const e=entry(job,scenario),now=clock(),c=trainingBestCandidate(g,now);
  if(c&&(!e.record||c.dps>e.record.dps)){e.record=c;e.pending=true;}
  // Keep the exact best sample in memory. Flush at most once a second during
  // play, immediately on exit/reset/background/finish. Re-read disk before
  // committing so another tab's larger record is never overwritten.
  if(e.pending&&(force||now-e.lastWrite>=1000)){
   e.lastWrite=now;
   const disk=readTrainingBest(storage,job,scenario,rules);
   if(disk&&disk.dps>=e.record.dps){e.record=disk;e.pending=false;e.failed=false;}
   else try{storage.setItem(trainingBestKey(job,scenario,rules),JSON.stringify(e.record));e.pending=false;e.failed=false;}catch{e.failed=true;}
  }
  return {best:e.record,failed:e.failed,eligible:!!c,legacy:readLegacyTrainingBest(storage,job,scenario),...(rules!=='v2'?{previous:readTrainingBest(storage,job,scenario,'v2')}:{})};
 }
 return {view,sample};
}
