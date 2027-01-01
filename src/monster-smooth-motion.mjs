// Visual-only in-between cels. Never alter simulation damage, pose clocks,
// facing, collision, speed or the original art used at contact.
import {MOB_SMOOTH_ASSETS,MOB_SMOOTH_SHEETS} from './mob-smooth-assets.mjs';
import {BOSS_SMOOTH_A_ASSETS,BOSS_SMOOTH_A_SHEETS} from './boss-smooth-a-assets.mjs';
import {BOSS_SMOOTH_B_ASSETS,BOSS_SMOOTH_B_SHEETS} from './boss-smooth-b-assets.mjs';
import {BOSS_SMOOTH_C_ASSETS,BOSS_SMOOTH_C_SHEETS} from './boss-smooth-c-assets.mjs';
export {MOB_SMOOTH_ASSETS,MOB_SMOOTH_SHEETS};
export const BOSS_SMOOTH_ASSETS=Object.freeze({...BOSS_SMOOTH_A_ASSETS,...BOSS_SMOOTH_B_ASSETS,...BOSS_SMOOTH_C_ASSETS});
export const BOSS_SMOOTH_SHEETS=Object.freeze([...BOSS_SMOOTH_A_SHEETS,...BOSS_SMOOTH_B_SHEETS,...BOSS_SMOOTH_C_SHEETS]);
export const monsterSmoothCell=key=>MOB_SMOOTH_SHEETS.includes(key)?96:BOSS_SMOOTH_SHEETS.includes(key)?192:null;
const cap=p=>Math.min(1,Math.max(0,p||0));
const phase=(p,n)=>Math.min(n-1,Math.floor(cap(p)*n));
export const attackProgress=(o,track)=>1-cap((o.attackPose||0)/Math.max(.001,track?.attackSpan||o.attackPose||0));
export function mobSmoothPose(o,track,reduced=false){
 const kind=o.chargeBatVisual?'shadowbat':o.summonKind||o.kind,a=MOB_SMOOTH_ASSETS[kind];
 if(!a||reduced||o.hp<=0||o.leap||o.frozen>0||o.objectiveKind||o.secretGuardian||o.ritualAnchor||!track)return null;
 const at=(n)=>({key:a.key,frame:a.offset+n});
 if(kind==='treantFlower'&&o.hit>0)return null;
 if(o.attackPose>0)return at(12+phase(attackProgress(o,track),4));
 if(o.telegraph)return at(8+phase(1-(o.telegraph.remaining||0)/Math.max(.001,o.telegraph.total||o.telegraph.remaining||1),4));
 if(kind==='treantFlower')return null;
 if(o.chargeBatVisual)return at(phase(((o.age||0)*3.5)%1,8));
 if(track.moving){const stride=['slime','wolf'].includes(kind)?24:34;return at(phase(((track.distance||0)%stride)/stride,8));}
 return null;
}
const pairs=[[0,1],[0,2],[0,3],[1,2],[1,3],[2,3]];
export function bossIntermediate(key,from,to,progress){
 const a=BOSS_SMOOTH_ASSETS[key],i=pairs.findIndex(([x,y])=>x===Math.min(from,to)&&y===Math.max(from,to));
 if(!a||i<0||progress>=1)return null;
 const n=(a.count||12)/6,step=phase(progress,n);
 return {key:a.key,frame:a.offset+i*n+(from<to?step:n-1-step)};
}
// Traverse the original windup poses over the actual warning clock, not
// a 100ms change followed by a long frozen pose. Do not delay the strike.
export function legacyBossWindup(o,key,reduced=false){
 const q=o.telegraph;if(reduced||!q||!BOSS_SMOOTH_ASSETS[key]||key.endsWith('-special'))return null;
 const p=cap(1-q.remaining/Math.max(.001,q.total||q.remaining));
 if(p<.12)return {key,frame:0};
 if(p<.46)return bossIntermediate(key,0,1,(p-.12)/.34)||{key,frame:1};
 if(p<.58)return {key,frame:1};
 if(p<.9)return bossIntermediate(key,1,2,(p-.58)/.32)||{key,frame:2};
 return {key,frame:2};
}
export function bossContact(o,frame){
 return !o.telegraph&&(frame===2||(!o.recovery&&o.attackPose>0)||o.roseActive||o.rootActive||o.amberCharge||o.amberCocoon||o.kingCharge||o.starActive||o.venomRush);
}
// Render-clock transitions are limited to the current pose; new attacks,
// teleports and damage use the exact authoritative cel immediately.
export class BossSmoothTracker{
 constructor(){this.scope='';this.time=0;this.poses=new Map();}
 begin(scope,time){if(this.scope!==scope||time<this.time){this.poses.clear();this.scope=scope;}this.time=time;}
 pose(o,key,frame,{reduced=false,instant=false}={}){
  if(!o.id||!BOSS_SMOOTH_ASSETS[key])return null;
  const old=this.poses.get(o.id),q=o.telegraph,pattern=q?.pattern||'';
  const direct=reduced||instant||bossContact(o,frame);
  let next={key,frame,pattern,x:o.x,y:o.y,at:this.time,from:null};
  const stable=old&&old.key===key&&Math.hypot((o.x||0)-(old.x||0),(o.y||0)-(old.y||0))<120;
  if(!direct&&stable){
   const complete=old.from===null||this.time-old.at>=100;
   if(old.frame!==frame&&complete&&(!old.pattern||!pattern||old.pattern===pattern))next.from=old.frame;
   else if(old.frame===frame&&old.from!==null)next={...next,from:old.from,at:old.at};
  }
  this.poses.set(o.id,next);
  if(next.from===null)return null;
  const dur=q?Math.min(100,Math.max(16,(q.remaining||.1)*1000)):100;
  return bossIntermediate(key,next.from,frame,(this.time-next.at)/dur);
 }
}
