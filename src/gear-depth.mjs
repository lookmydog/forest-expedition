import {FUNCTION_AFFIXES,affixFits,setVariant} from './gear-variants.mjs';
import {refundMp} from './combat-balance.mjs';
// Build-changing gear properties. Identifiers persist in the existing affix/set fields.
export const SPECIAL_AFFIXES=Object.freeze({...FUNCTION_AFFIXES,
 execution:{name:'斬決',base:4,unit:'% 對生命 ≤35% 敵人傷害',desc:'敵人生命低於或等於 35% 時提升傷害。'},
 opening:{name:'先鋒',base:3,unit:'% 對生命 ≥80% 敵人傷害',desc:'對接近滿血的敵人提升傷害，適合爆發開場。'},
 control:{name:'獵隙',base:3,unit:'% 對受控敵人傷害',desc:'敵人凍結、減速、破甲或魅惑時提升傷害。'},
 soulwell:{name:'回靈',base:1,unit:' MP／次技能命中',desc:'主動技能實際造成傷害時回復 MP，每 3 秒一次。'},
 bloodroot:{name:'生息',base:0.5,unit:'% 最大 HP／次技能命中',desc:'主動技能實際造成傷害時回復生命，每 4 秒一次（至少 1）。'},
 resolve:{name:'堅志',base:3,unit:'% 低生命額外減傷',desc:'自身生命低於或等於 35% 時額外降低承受傷害。'}
});
export const MIXED_SETS=Object.freeze({
 briar_hunter:{name:'逐星獵團',pieces:{weapon:'逐星獵刃',armor:'逐星戰衣',accessory:'逐星徽記'},two:'非普攻傷害 +12%、移速 +6%',desc:'高機動輸出；保留傳說武器並搭配防具、飾品，強化主動技能與召喚獸攻擊。',effects2:{speed:6},theme:'output'},
 moon_spring:{name:'月泉祈願',pieces:{weapon:'月泉靈器',armor:'月泉護袍',accessory:'月泉靈墜'},two:'MP 回復 +2／秒、花神治癒 +12%',desc:'重視魔力循環與團隊支援，各職業均適用；花神額外強化治癒。',effects2:{focus:2},theme:'support'},
 iron_roots:{name:'蒼根守衛',pieces:{weapon:'蒼根武器',armor:'蒼根護甲',accessory:'蒼根戒指'},two:'承傷 −10%、低血量自動護盾 1.5 秒',desc:'自身生命低於 35% 時觸發護盾，冷卻 16 秒；適合前排或保命。',effects2:{ward:10},theme:'tank'}
});
const slots=['weapon','armor','accessory'];
export const SET_CRAFT_COST=100;
export const REFORGE_COST=55;
export function isMixedSet(key){return typeof key==='string'&&Object.hasOwn(MIXED_SETS,key)}
export function isSpecialAffix(key){return typeof key==='string'&&Object.hasOwn(SPECIAL_AFFIXES,key)}
export function mixedSetCount(p,key){return slots.filter(slot=>p.profile.inventory.some(i=>i.id===p.profile.equipped[slot]&&i.set===key)).length}
export function mixedSetActive(p,key){return mixedSetCount(p,key)>=2&&!setVariant(p,key)}
export function specialAffixAmount(p,key){return slots.reduce((n,slot)=>{const i=p.profile.inventory.find(i=>i.id===p.profile.equipped[slot]);return n+(isSpecialAffix(key)&&i?.affix===key&&i.rarity>=2?SPECIAL_AFFIXES[key].base*(SPECIAL_AFFIXES[key].fixed?1:i.rarity+1):0)},0)}
export function conditionalGearDamage(p,e,kind){if(!p.talentsEnabled)return 1;let bonus=0;if(e.hp/e.maxHp<=.35)bonus+=specialAffixAmount(p,'execution');if(e.hp/e.maxHp>=.80)bonus+=specialAffixAmount(p,'opening');if(e.frozen>0||e.slow>0||e.armor>0||e.foxCharm>0)bonus+=specialAffixAmount(p,'control');if(kind!=='attack'&&mixedSetActive(p,'briar_hunter'))bonus+=12;return 1+bonus/100;}
export function conditionalDefense(p){return p.talentsEnabled&&p.hp/p.maxHp<=.35?1-Math.min(.40,specialAffixAmount(p,'resolve')/100):1;}
export function healingGearFactor(p){return p.talentsEnabled&&mixedSetActive(p,'moon_spring')?1.12:1;}
export function triggerGearHit(p,kind,flash){if(!p.talentsEnabled||kind==='attack'||kind==='talent')return;const mp=specialAffixAmount(p,'soulwell'),hp=specialAffixAmount(p,'bloodroot');
 if(mp&&p.mp<p.maxMp&&!p.procs.gearSoul){const before=p.mp;refundMp(p,mp);p.procs.gearSoul=3;flash('combo',p.x,p.y,24,p.id,{ttl:.55,text:'回靈 +'+Math.round(p.mp-before)+' MP'});}
 if(hp&&p.hp>0&&p.hp<p.maxHp&&!p.procs.gearLife){const before=p.hp;p.hp=Math.min(p.maxHp,p.hp+Math.max(1,Math.round(p.maxHp*hp/100)));p.procs.gearLife=4;flash('heal',p.x,p.y,24,p.id,{ttl:.55,text:'生息 +'+Math.round(p.hp-before)});}
}
export function triggerGearWard(p,flash){if(p.talentsEnabled&&p.hp>0&&p.hp/p.maxHp<.35&&mixedSetActive(p,'iron_roots')&&!p.procs.gearWard){p.shield=Math.max(p.shield||0,1.5);p.procs.gearWard=16;flash('guard',p.x,p.y,35,p.id,{ttl:.65,text:'蒼根庇護'});}}
function campReason(g,p){if(!g?.expedition||g.camp!==true||g.wave!==0)return '僅在出發前工坊使用';if(!p)return '找不到角色';if(!Object.keys(p.profile.clears||{}).some(k=>k==='temple'||k.startsWith('temple:')))return '需完成月蝕神殿';return '';}
export function mixedSetCraftReason(g,p,key,slot){if(!isMixedSet(key)||!slots.includes(slot))return '無此套裝部位';const reason=campReason(g,p);if(reason)return reason;if(p.profile.inventory.some(i=>i.set===key&&i.slot===slot))return '已持有該部位';if(p.profile.inventory.length>=60)return '背包已滿，請先整理';if(p.profile.materials<SET_CRAFT_COST)return '鍛造石不足';return '';}
export function reforgeReason(g,p,item,key){if(!isSpecialAffix(key)||!item||item.rarity<2||!affixFits(key,item.slot)||Object.hasOwn(FUNCTION_AFFIXES,key)&&!p?.gearKit)return '需史詩或傳說裝備';const reason=campReason(g,p);if(reason)return reason;if(item.affix===key)return '已有此詞綴';if(p.profile.materials<REFORGE_COST)return '鍛造石不足';return '';}
export function chooseDropAffix(ordinary,rarity,random=Math.random,allowSpecial=true,slot,variants=false){const pool=rarity>=2&&allowSpecial?[...ordinary,...Object.keys(SPECIAL_AFFIXES).filter(k=>!Object.hasOwn(FUNCTION_AFFIXES,k)||(variants&&affixFits(k,slot)))]:ordinary;return rarity>0?pool[Math.min(pool.length-1,Math.floor(random()*pool.length))]:'';}
export function chooseMixedSet(random=Math.random){const keys=Object.keys(MIXED_SETS);return keys[Math.min(keys.length-1,Math.floor(random()*keys.length))];}
