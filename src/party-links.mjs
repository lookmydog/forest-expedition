// Team links are server-owned, finite and keyed by source actor, target and run.
// No party damage/event can become a new trigger recursively.
import {refundMp} from './combat-balance.mjs';
import {kitAction} from './class-kits.mjs';
import {sight} from './dungeon.mjs';
export const PARTY_LINKS=Object.freeze({
 waterFreeze:{name:'霜潮凝結',from:'water',to:'mage',strike:['waterWave','waterVortex','waterRain','waterBlade'],finish:['ice','iceWall'],extra:8,cd:10,water:true},
 waterConduct:{name:'導電潮汐',from:'water',to:'mage',strike:['waterWave','waterVortex','waterRain','waterBlade'],finish:['lightning'],extra:8,cd:10,water:true},
 waterSpring:{name:'靈泉滋養',from:'water',to:'flower',strike:['waterWave','waterVortex','waterRain','waterBlade'],finish:['vineBolt','bloomField','bloomBurst','thornSeed'],extra:8,cd:10,water:true},

 breakStar:{name:'破陣穿星',from:'warrior',to:'archer',strike:['break'],finish:['snipe','triple'],extra:10,cd:8},
 frostMoon:{name:'霜月碎印',from:'mage',to:'cat',strike:['ice'],finish:['moonBurst','moonReap'],extra:8,cd:8},
 foxStar:{name:'狐焰引星',from:'fox',to:'mage',strike:['foxTail','foxCharm'],finish:['fire'],extra:10,cd:8},
 flowerOath:{name:'花庭守誓',from:'flower',to:'warrior',cd:12},
 huntDream:{name:'獵陣逐夢',from:'archer',to:'summoner',strike:['trap','thornVolley'],finish:['summonCommandWolf','summonCommandBird'],extra:8,cd:8},
 forestSpring:{name:'古森春息',from:'summoner',to:'flower',cd:12},
 moonFox:{name:'月影狐契',from:'cat',to:'fox',strike:['moonStep'],finish:['foxTail','foxSoul'],cd:10},
 crystalArrow:{name:'霜晶導矢',from:'mage',to:'archer',strike:['iceWall'],finish:['windPierce'],cd:8},
 frostWolf:{name:'霜狼碎晶',from:'mage',to:'fenrir',strike:['ice'],finish:['fenrirClaw'],extra:8,cd:10,fenrir:true},
 huntArrow:{name:'獵印穿星',from:'fenrir',to:'archer',strike:['fenrirMark'],finish:['snipe'],extra:8,cd:10,fenrir:true},
 shieldMoon:{name:'盾月護步',from:'warrior',to:'cat',finish:['moonTwin'],cd:10}
});
const on=g=>g?.party&&g.partyLinks===true;
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const visible=(g,a,b)=>sight(a.x,a.y,b.x,b.y,g.walls||[]);
const ready=(g,k)=>!g.linkCooldowns?.[k]||g.linkCooldowns[k]<=g.time;
const validActor=(g,p)=>p?.hp>0&&!p.disconnected&&g.players.some(q=>q.id===p.id);
function record(g,k,p,q,e,flash){const def=PARTY_LINKS[k];(g.linkCooldowns??={})[k]=g.time+def.cd;const stats=(g.linkCounts??={});stats[k]=(stats[k]||0)+1;
 const individual=(p.linkCounts??={});individual[k]=(individual[k]||0)+1;if(g.fenrirBossPreview){const assists=q.trialLinkAssists??={};assists[k]=(assists[k]||0)+1;}flash('combo',e.x,e.y-24,32,p.id,{ttl:.9,text:def.name,linkSource:q.id,linkRecipient:p.id});if(def.fenrir)flash(k==='frostWolf'?'fenrirFrostLink':'fenrirArrowLink',e.x,e.y,0,p.id,{ttl:.72,facing:p.facing,linkSource:q.id,linkRecipient:p.id,target:e.id});}
export function markPartyLink(g,p,e,k){if(!on(g)||!validActor(g,p)||!e||e.hp<=0||e.ritualAnchor||e.ritual||PARTY_LINKS[k]?.from!==p.job)return false;(e.partyMarks??={})[k]={owner:p.id,until:g.time+4};return true;}
export function evaluatePartyLink(g,p,e,kind,source=p){
 if(!on(g)||!validActor(g,p)||!e||e.ritualAnchor||e.ritual||kind==='talent'||kind==='foxDoubleHit')return null;
 for(const [key,d] of Object.entries(PARTY_LINKS)){
  if(d.water||d.to!==p.job||!d.finish?.includes(kind)||!ready(g,key))continue;
  const m=e.partyMarks?.[key],other=m&&g.players.find(a=>a.id===m.owner);
  if(!m||m.until<=g.time||!validActor(g,other)||other.id===p.id||other.job!==d.from)continue;
  if(d.extra&&(e.partyDamageUntil||0)>g.time)continue;
  if(key==='frostMoon'&&!(p.partyMoonUsed>0))continue;
  const extra=key==='frostMoon'?Math.max(0,Math.min(d.extra,75-(p.partyMoonBonus||0))):d.extra||0;
  if(d.extra&&!extra)continue;
  return {key,other,extra};
 }
 return null;
}
export function commitPartyHit(g,p,e,kind,source,plan,flash){
 if(!on(g)||!validActor(g,p)||e.ritualAnchor)return;
 if(plan){const {key,other,extra}=plan;if(ready(g,key)&&e.partyMarks?.[key]?.owner===other.id){delete e.partyMarks[key];if(extra)e.partyDamageUntil=g.time+2;
   if(key==='moonFox')p.foxPower=Math.min(100,(p.foxPower||0)+4);
   if(key==='crystalArrow'){const a=kitAction(p,'triple');if(a)p.cooldowns[a]=Math.max(0,p.cooldowns[a]-.3);}
   if(key==='shieldMoon'&&!p.shieldRecovery){p.shield=Math.max(p.shield,.4);}
   record(g,key,p,other,e,flash);}}
 for(const [key,d] of Object.entries(PARTY_LINKS)){if(d.water||d.from!==p.job||!d.strike?.includes(kind))continue;
  if(kind==='foxCharm'&&source?.id&&source.id!==p.id)continue;
  markPartyLink(g,p,e,key);
 }
}
export function partyFieldLink(g,flash){
 if(!on(g)||!ready(g,'flowerOath'))return;
 for(const f of g.players.filter(p=>p.job==='flower'&&validActor(g,p)&&p.bloomField?.ttl>0))for(const w of g.players.filter(p=>p.job==='warrior'&&validActor(g,p)&&p.warriorRally?.ttl>0)){
  const a=f.bloomField,b=w.warriorRally;if(dist(a,b)>a.r+b.r||dist(f,a)>a.r||dist(f,b)>b.r||dist(w,a)>a.r||dist(w,b)>b.r)continue;
  const q=g.players.filter(p=>validActor(g,p)&&dist(p,a)<=a.r&&dist(p,b)<=b.r&&visible(g,p,a)&&visible(g,p,b)&&!p.shieldRecovery).sort((x,y)=>x.hp/x.maxHp-y.hp/y.maxHp)[0];if(!q)continue;
  q.shield=Math.max(q.shield,.6);record(g,'flowerOath',w,f,q,flash);return;
 }
}
export function partyHealLink(g,p,q,amount,flash){
 if(!on(g)||p.job!=='flower'||!validActor(g,p)||amount<=0||!ready(g,'forestSpring'))return;
 for(const s of g.players.filter(a=>a.job==='summoner'&&validActor(g,a)&&a.kitDeployedUntil>g.time)){
  const pet=s.summons?.find(x=>x.summonKind==='summonGolem'&&x.hp>0&&x.hp<x.maxHp&&x.classDeploy?.until>g.time&&dist(x,q)<=165&&visible(g,x,q));
  if(!pet)continue;pet.hp=Math.min(pet.maxHp,pet.hp+Math.max(1,Math.round(pet.maxHp*.08)));record(g,'forestSpring',p,s,pet,flash);return;
 }
}
