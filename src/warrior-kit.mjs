// Stable skill identities; battle buttons are slots, not skills. Keep original
// four definitions/indices for old profiles, talents, evolutions and LAN.
export const WARRIOR_DEFAULT=Object.freeze(['spin','charge','break','guard']);
export const WARRIOR_EXTRA=Object.freeze([
 {name:'裂刃',icon:'🩸',cost:12,cd:4.2,damage:28,r:112,kind:'warriorRend',stage:'forest',unlock:'通關暮色森林',description:'近身裂斬，附加 3 秒流血及裂傷標記；接破甲與旋風斬連攜。'},
 {name:'盾擊',icon:'🛡️',cost:12,cd:5.3,damage:24,r:105,kind:'warriorBash',stage:'marsh',unlock:'通關幽光沼澤',description:'盾牌撞擊前方普通敵人；中斷預警成功可取得反擊機會。首領不受強制暈眩。'},
 {name:'反擊斬',icon:'⚔️',cost:16,cd:6.0,damage:32,r:115,kind:'warriorRiposte',stage:'ruins',unlock:'通關星霜遺跡',description:'精準格擋或盾擊成功中斷後，在 4 秒內強化反擊斬；習得終極天賦時轉化為守護反震。消耗一次機會。'},
 {name:'戰意領域',icon:'✦',cost:18,cd:10,damage:0,r:128,kind:'warriorRally',stage:'temple',unlock:'通關月蝕神殿',description:'在腳下建立 4 秒戰意領域，身處其中提供 10% 額外減傷，仍遵守全域上限。'}
]);
export const WARRIOR_IDS=Object.freeze([...WARRIOR_DEFAULT,...WARRIOR_EXTRA.map(s=>s.kind)]);
export const SLOT_ACTIONS=Object.freeze(['skill','skill1','skill2','skill3']);
export const warriorKitEnabled=p=>p?.job==='warrior'&&p.warriorKit===true;
export const warriorSkillLearned=(profile,kind)=>WARRIOR_DEFAULT.includes(kind)||WARRIOR_EXTRA.some(s=>s.kind===kind&&Object.entries(profile?.clears||{}).some(([key,c])=>c>0&&(key===s.stage||key.startsWith(s.stage+':'))));
export const warriorSkillUnlock=kind=>WARRIOR_EXTRA.find(s=>s.kind===kind)?.unlock||'初始技能';
export function validWarriorLoadout(list,profile,trial=false){
 return Array.isArray(list)&&list.length===4&&new Set(list).size===4&&list.every(k=>WARRIOR_IDS.includes(k)&&(trial||warriorSkillLearned(profile,k)));
}
export function sanitizeWarriorLoadout(list,profile,trial=false){return validWarriorLoadout(list,profile,trial)?[...list]:[...WARRIOR_DEFAULT];}
const loadoutCache=new WeakMap();
export function warriorLoadout(p){
 if(!warriorKitEnabled(p))return WARRIOR_DEFAULT;
 const raw=p.warriorTrialLoadout||p.profile?.warriorLoadout;
 const cached=loadoutCache.get(p);if(cached?.raw===raw&&cached?.profile===p.profile)return cached.list;
 const list=raw?Object.freeze(sanitizeWarriorLoadout(raw,p.profile,!!p.warriorTrialLoadout)):WARRIOR_DEFAULT;
 loadoutCache.set(p,{raw,profile:p.profile,list});return list;
}
export function warriorSlotIndex(p,slot){return warriorKitEnabled(p)?WARRIOR_IDS.indexOf(warriorLoadout(p)[slot]):slot;}
export function warriorAction(p,kind){const i=warriorLoadout(p).indexOf(kind);return i<0?null:SLOT_ACTIONS[i];}
export function slotSwap(list,slot,kind){if(!Number.isInteger(slot)||slot<0||slot>3||!WARRIOR_IDS.includes(kind))return null;const next=[...list],old=next[slot],existing=next.indexOf(kind);next[slot]=kind;if(existing>=0&&existing!==slot)next[existing]=old;return next;}
export const warriorRank=(profile,index)=>Math.max(0,Math.min(3,Math.floor(Number(index<4?profile?.upgrades?.[index]:profile?.warriorExtraRanks?.[index-4])||0)));
export const warriorExtraSpent=p=>(p?.warriorExtraRanks||[]).reduce((a,b)=>a+Math.max(0,Math.min(3,Math.floor(Number(b)||0))),0);
export const warriorCounterReady=(p,time)=>warriorKitEnabled(p)&&(p.warriorCounterUntil||0)>time;
export const warriorRallyDefense=p=>warriorKitEnabled(p)&&p.warriorRally?.ttl>0&&Math.hypot(p.x-p.warriorRally.x,p.y-p.warriorRally.y)<p.warriorRally.r?p.warriorRally.ward:0;
