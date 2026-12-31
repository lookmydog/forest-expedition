// Single local solo-run slot, separate from v6 character backup. The checkpoint
// is written before its matching profile so an interrupted two-key write can
// be recovered without replaying rewards. A newer or unrelated profile refuses
// resume rather than rolling back progress.
import {sanitizeProfile,stages} from './engine.mjs';
import {jobs,profileKey} from './save.mjs';
import {isFenrirOfficial} from './fenrir-stage20.mjs';
import {DIFFICULTY_IDS} from './difficulty.mjs';
import {RICE_QUEST_ID,RICE_WIDTH,RICE_REST_WIDTH,RICE_LEGACY_REST_WIDTH} from './rice-adventure.mjs';
export const RUN_CHECKPOINT_KEY='forest-expedition-active-run-v1';
const VERSION=1,MAX_BYTES=900000,activePhases=new Set(['playing','passage','explore','choice']);
const hash=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return (h>>>0).toString(16).padStart(8,'0')};
const profileStamp=(profile,job)=>hash(JSON.stringify(sanitizeProfile(profile,job)));
const legacyStamp=(profile,job)=>hash(JSON.stringify(sanitizeProfile(profile,job,{legacyPointLedger:true})));
const preFenrirStamp=(profile,job,legacy=false)=>{const p=sanitizeProfile(profile,job,{legacyPointLedger:legacy});delete p.fenrirUnlocked;delete p.fenrirPactSeen;delete p.fenrirPactPending;return hash(JSON.stringify(p));};
const matchesTarget=(p)=>[profileStamp(p.state.players[0].profile,p.job),legacyStamp(p.state.players[0].profile,p.job),preFenrirStamp(p.state.players[0].profile,p.job),preFenrirStamp(p.state.players[0].profile,p.job,true)].includes(p.target);
const validNum=(n,min,max)=>Number.isFinite(n)&&n>=min&&n<=max;
const obj=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
export const isActiveRun=g=>!!(g?.expedition&&!g.camp&&!g.training&&!g.party&&!g.fenrirLab&&(!g.fenrirBossPreview||isFenrirOfficial(g))&&!g.iceMobPreview&&!g.chapter4DevPreview&&!g.riceShopPreview&&g.players?.length===1&&g.players[0].id==='solo'&&g.players[0].hp>0&&activePhases.has(g.phase));
function storageProfile(storage,job){let raw=storage.getItem(profileKey(job));return raw===null?null:JSON.parse(raw);}
function validate(g){
 if(!isActiveRun(g)||!stages.some(s=>s.id===g.stage)||!DIFFICULTY_IDS.includes(g.difficulty)||!validNum(g.wave,0,100000)||!validNum(g.time,0,1e8))return false;
 const p=g.players[0];
 if(!jobs.includes(p.job)||!obj(p.profile)||!Number.isInteger(p.profile.level)||!validNum(p.hp,Number.MIN_VALUE,p.maxHp)||!validNum(p.mp,0,p.maxMp)||!validNum(p.maxHp,1,1e8)||!validNum(p.maxMp,1,1e8)||!validNum(p.potions,0,3)||!validNum(p.x,-10000,10000)||!validNum(p.y,-10000,10000)||!obj(p.cooldowns)||!obj(p.boons))return false;
 for(const key of ['enemies','projectiles','fx','hazards','walls','portals','route','rooms'])if(!Array.isArray(g[key])||g[key].length>20000)return false;
 if(g.specialQuest){
  const q=g.specialQuest,v=q.vehicle;
  if(q.id!==RICE_QUEST_ID||g.graph||!Number.isInteger(q.room)||q.room<1||q.room>3||!['fight','gate','request','defend','escort','thanks'].includes(q.status)||!Number.isInteger(q.pack)||q.pack<0||q.pack>4||!Number.isInteger(q.wave)||q.wave<0||q.wave>3)return false;
  if(q.room===3&&(g.arenaWidth!==RICE_WIDTH||p.arenaWidth!==RICE_WIDTH||!obj(v)||!validNum(v.x,165,4650)||!validNum(v.hp,1,v.maxHp)||!validNum(v.maxHp,1,1e8)))return false;
  if(q.room!==3&&(g.arenaWidth||v))return false;
  if(q.dialogue&&(!['request','thanks'].includes(q.dialogue.kind)||!Number.isInteger(q.dialogue.index)||q.dialogue.index<0||q.dialogue.index>3))return false;
 }else if(g.room?.riceRest&&(![RICE_REST_WIDTH,RICE_LEGACY_REST_WIDTH].includes(g.arenaWidth??960)||(p.arenaWidth??960)!==(g.arenaWidth??960)||g.room.rest?.reward!=='rice'))return false;
 if(g.graph){const m=g.graph;if(!obj(m.nodes)||!Object.hasOwn(m.nodes,m.current)||!obj(m.states)||!Array.isArray(m.edges)||!Array.isArray(m.gates)||!Array.isArray(m.runeObjects)||!obj(m.runeVault)||!m.nodes[m.current].visited)return false;}
 return true;
}
export function makeRunCheckpoint(g,previousProfile,owner,now=Date.now()){
 if(!validate(g)||typeof owner!=='string'||!owner)return null;
 const p=g.players[0];
 // Snapshot the current graph and active room, not merely a room seed. Preserve
 // in-flight damage/timers, rune selections, escort and already-claimed rewards.
 const payload={version:VERSION,at:now,owner,job:p.job,base:profileStamp(previousProfile,p.job),target:profileStamp(p.profile,p.job),state:g};
 const raw=JSON.stringify(payload);
 if(raw.length>MAX_BYTES)throw Error('遠征暫存過大');
 return JSON.stringify({checksum:hash(raw),payload:raw});
}
export function parseRunCheckpoint(raw){
 if(typeof raw!=='string'||raw.length>MAX_BYTES*2)throw Error('遠征暫存格式不符');
 const outer=JSON.parse(raw);
 if(typeof outer?.payload!=='string'||outer.payload.length>MAX_BYTES||outer.checksum!==hash(outer.payload))throw Error('遠征暫存校驗失敗');
 const p=JSON.parse(outer.payload);
 if(p?.version!==VERSION||!validNum(p.at,0,1e15)||typeof p.owner!=='string'||!p.owner||!validate(p.state)||p.state.players[0].job!==p.job||!/^\w{8}$/.test(p.base)||!matchesTarget(p))throw Error('遠征暫存不相容');
 return p;
}
export function readRunCheckpoint(storage){
 let raw;try{raw=storage.getItem(RUN_CHECKPOINT_KEY)}catch{return {status:'unavailable'}}
 try{
  if(raw===null)return {status:'empty'};
  const record=parseRunCheckpoint(raw),stored=storageProfile(storage,record.job);
  const stamp=profileStamp(stored,record.job),old=legacyStamp(stored,record.job),target=profileStamp(record.state.players[0].profile,record.job);
  return {status:[record.base,record.target,target].includes(stamp)||[old,preFenrirStamp(stored,record.job),preFenrirStamp(stored,record.job,true)].some(x=>[record.base,record.target].includes(x))?'ready':'stale',record};
 }catch{return {status:'invalid'};}
}
export function writeRunCheckpoint(storage,g,owner,{claim=false,requireOwned=false,now=Date.now()}={}){
 const previous=readRunCheckpoint(storage);
 // A second tab that explicitly resumed the same record now owns it; the old
 // tab may no longer overwrite either the checkpoint or its character rewards.
 if(requireOwned&&(!previous.record||previous.record.owner!==owner))return {ok:false,reason:'owner'};
 if(previous.status==='ready'&&previous.record.owner!==owner&&!claim)return {ok:false,reason:'owner'};
 if(previous.status==='stale'&&!claim)return {ok:false,reason:'stale'};
 try{
  const raw=makeRunCheckpoint(g,storageProfile(storage,g.players[0].job),owner,now);
  if(!raw)return {ok:false,reason:'invalid'};
  storage.setItem(RUN_CHECKPOINT_KEY,raw);return {ok:true};
 }catch{return {ok:false,reason:'storage'};}
}
export function discardRunCheckpoint(storage,owner=null){
 try{
  if(owner){const old=readRunCheckpoint(storage);if(old.record&&old.record.owner!==owner)return false;}
  storage.removeItem(RUN_CHECKPOINT_KEY);return true;
 }catch{return false;}
}
export function restoreRunCheckpoint(record){
 // JSON serialization loses aliases between the shared puzzle and its room.
 // Re-associate all copies with the canonical graph rune event. The engine's
 // weak-map input queue is fresh on the restored game; held touch/keys aren't saved.
 const g=structuredClone(record.state),m=g.graph;if(isFenrirOfficial(g))g.fenrirIntro=false;
 const p=g.players[0];p.profile=sanitizeProfile(p.profile,p.job);if(p.basicCharge)p.basicCharge=null;if(p.flowerChargeOrb)p.flowerChargeOrb=null;
 if(m?.runeEvent){
  for(const room of [g.room,g.detour?.room,...Object.values(m.states).map(s=>s.room)]){
   if(room?.graphEvent&&room.event==='puzzle')room.puzzle=m.runeEvent;
  }
 }
 // A canceled drag/menu isn't a pending skill input. Existing dodge, cast,
 // shield, poison ticks and enemy telegraphs are preserved exactly.
 return g;
}
