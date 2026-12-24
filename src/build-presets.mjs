import {sanitizeProfile,specialtyAllowed,monsterCards} from './engine.mjs';
import {talentSpent,sanitizeTalents} from './talents.mjs';
import {evolutions,evolutionLevel} from './builds.mjs';
const slots=['weapon','armor','accessory'];
export const PRESET_SLOTS=3;
export const presetKey=job=>'forest-build-presets-v1-'+job;
export function capturePreset(profile){
 return {equipped:{...profile.equipped},cardSlots:{...profile.cardSlots},talents:{...profile.talents},evolutions:[...profile.evolutions],specialty:profile.specialty};
}
export function readPresets(storage,job){
 try{const raw=JSON.parse(storage.getItem(presetKey(job))||'null');return Array.from({length:PRESET_SLOTS},(_,i)=>raw?.[i]&&typeof raw[i]==='object'?raw[i]:null)}catch{return Array(PRESET_SLOTS).fill(null)}
}
export function writePreset(storage,job,index,preset){
 if(!Number.isInteger(index)||index<0||index>=PRESET_SLOTS)return false;
 try{const rows=readPresets(storage,job);rows[index]=preset;storage.setItem(presetKey(job),JSON.stringify(rows));return true}catch{return false}
}
// Transactional: reconstruct ONLY equipped, card slots, specialization, skill
// evolutions and talent allocation. Current inventory, upgrades/currency/XP
// and unlock flags are retained; a missing item/rank invalidates the whole preset.
export function applyPreset(profile,job,preset){
 const fail=reason=>({ok:false,reason});
 if(!preset||!evolutions[job]||!preset.equipped||!preset.cardSlots||!preset.talents||!Array.isArray(preset.evolutions)||preset.evolutions.length!==4)return fail('配置格式不正確');
 const equipped={},cardSlots={};
 for(const slot of slots){
  const id=preset.equipped[slot];if(id){if(!profile.inventory.some(i=>i.id===id&&i.slot===slot))return fail('配置中的裝備已不存在');equipped[slot]=id;}
  const card=preset.cardSlots[slot];if(card){if(!equipped[slot]||!profile.cards?.[card]||monsterCards[card]?.slot!==slot)return fail('配置中的卡片或裝備已不存在');cardSlots[slot]=card;}
 }
 if(!specialtyAllowed(profile,job,preset.specialty))return fail('尚未解鎖配置中的專精');
 for(let i=0;i<4;i++)if(preset.evolutions[i]&&!(profile.level>=evolutionLevel(i)&&evolutions[job][i].some(e=>e.id===preset.evolutions[i])))return fail('尚未解鎖配置中的技能進化');
 const budget=Math.min(profile.level-1-profile.upgrades.reduce((a,b)=>a+b,0),profile.points+talentSpent(profile,job));
 const requested=Object.values(preset.talents);
 if(requested.some(n=>!Number.isInteger(n)||n<=0))return fail('天賦配置不正確');
 const spent=requested.reduce((a,b)=>a+b,0);
 if(spent>budget||budget<0)return fail('目前可分配技能點不足');
 const points=budget-spent,validated=sanitizeTalents(preset.talents,job,profile.level,points,profile.upgrades);
 if(Object.keys(validated).length!==Object.keys(preset.talents).length||Object.entries(preset.talents).some(([k,v])=>validated[k]!==v))return fail('天賦前置或等級條件不足');
 return {ok:true,profile:sanitizeProfile({...profile,equipped,cardSlots,talents:validated,points,specialty:preset.specialty,evolutions:preset.evolutions},job)};
}
