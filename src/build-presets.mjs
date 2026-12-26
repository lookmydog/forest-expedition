import {classHasKit,kitIds,kitRank,kitLearned,kitExtraSpent,validKitLoadout,sanitizeKitLoadout,kitStoredLoadout} from './class-kits.mjs';
import {warriorExtraSpent,warriorRank,warriorSkillLearned,WARRIOR_IDS,validWarriorLoadout,sanitizeWarriorLoadout} from './warrior-kit.mjs';
import {sanitizeProfile,specialtyAllowed,monsterCards} from './engine.mjs';
import {talentSpent,sanitizeTalents} from './talents.mjs';
import {evolutions,evolutionUnlocked} from './builds.mjs';
const slots=['weapon','armor','accessory'];
export const PRESET_SLOTS=3;
export const presetKey=job=>'forest-build-presets-v1-'+job;
export function capturePreset(profile,job){
 return {...(classHasKit(job)&&job!=='warrior'?{classRanks:kitIds(job).map((_,i)=>kitRank(profile,job,i)),classLoadout:sanitizeKitLoadout(kitStoredLoadout(profile,job),profile,job)}:{}),...(job==='warrior'?{warriorRanks:WARRIOR_IDS.map((_,i)=>warriorRank(profile,i))}:{}),...(job==='warrior'||profile.warriorLoadout?{warriorLoadout:sanitizeWarriorLoadout(profile.warriorLoadout,profile)}:{}),equipped:{...profile.equipped},cardSlots:{...profile.cardSlots},talents:{...profile.talents},evolutions:[...profile.evolutions],specialty:profile.specialty};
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
 if(!preset||!evolutions[job]||!preset.equipped||!preset.cardSlots||!preset.talents||!Array.isArray(preset.evolutions)||![4,evolutions[job].length].includes(preset.evolutions.length))return fail('配置格式不正確');
 const equipped={},cardSlots={};
 for(const slot of slots){
  const id=preset.equipped[slot];if(id){if(!profile.inventory.some(i=>i.id===id&&i.slot===slot))return fail('配置中的裝備已不存在');equipped[slot]=id;}
  const card=preset.cardSlots[slot];if(card){if(!equipped[slot]||!profile.cards?.[card]||monsterCards[card]?.slot!==slot)return fail('配置中的卡片或裝備已不存在');cardSlots[slot]=card;}
 }
 if(!specialtyAllowed(profile,job,preset.specialty))return fail('尚未解鎖配置中的專精');
 for(let i=0;i<preset.evolutions.length;i++)if(preset.evolutions[i]&&!(evolutionUnlocked(profile,job,i)&&evolutions[job][i].some(e=>e.id===preset.evolutions[i])))return fail('尚未解鎖配置中的技能進化');
 if(job==='warrior'&&preset.warriorLoadout&&!validWarriorLoadout(preset.warriorLoadout,profile))return fail('配置包含尚未習得或重複技能');
 if(job!=='warrior'&&preset.classLoadout&&!validKitLoadout(preset.classLoadout,profile,job))return fail('配置包含尚未習得或重複技能');
 let upgrades=profile.upgrades,extraRanks=job==='warrior'?profile.warriorExtraRanks:profile.classExtraRanks;
 if(classHasKit(job)&&job!=='warrior'&&preset.classRanks!==undefined){if(!Array.isArray(preset.classRanks)||preset.classRanks.length!==8||preset.classRanks.some((n,i)=>!Number.isInteger(n)||n<0||n>3||n>0&&!kitLearned(profile,job,kitIds(job)[i])))return fail('配置中的技能強化無效或尚未習得');upgrades=preset.classRanks.slice(0,4);extraRanks=preset.classRanks.slice(4);}
 if(job==='warrior'&&preset.warriorRanks!==undefined){
  if(!Array.isArray(preset.warriorRanks)||preset.warriorRanks.length!==8||preset.warriorRanks.some((n,i)=>!Number.isInteger(n)||n<0||n>3||n>0&&!warriorSkillLearned(profile,WARRIOR_IDS[i])))return fail('配置中的技能強化無效或尚未習得');
  upgrades=preset.warriorRanks.slice(0,4);extraRanks=preset.warriorRanks.slice(4);
 }
 const totalBudget=Math.min(profile.level-1,profile.points+talentSpent(profile,job)+profile.upgrades.reduce((a,b)=>a+b,0)+kitExtraSpent(profile));
 const budget=totalBudget-upgrades.reduce((a,b)=>a+b,0)-warriorExtraSpent({warriorExtraRanks:extraRanks});
 const requested=Object.values(preset.talents);
 if(requested.some(n=>!Number.isInteger(n)||n<=0))return fail('天賦配置不正確');
 const spent=requested.reduce((a,b)=>a+b,0);
 if(spent>budget||budget<0)return fail('目前可分配技能點不足');
 const points=budget-spent,validated=sanitizeTalents(preset.talents,job,profile.level,points,upgrades,extraRanks);
 if(Object.keys(validated).length!==Object.keys(preset.talents).length||Object.entries(preset.talents).some(([k,v])=>validated[k]!==v))return fail('天賦前置或等級條件不足');
 return {ok:true,profile:sanitizeProfile({...profile,upgrades,...(extraRanks?(job==='warrior'?{warriorExtraRanks:extraRanks}:{classKitJob:job,classExtraRanks:extraRanks}):{}),equipped,cardSlots,talents:validated,points,specialty:preset.specialty,evolutions:preset.evolutions,...(job==='warrior'&&preset.warriorLoadout?{warriorLoadout:preset.warriorLoadout}:job!=='warrior'&&preset.classLoadout?{classKitJob:job,classLoadout:preset.classLoadout}:{})},job)};
}
