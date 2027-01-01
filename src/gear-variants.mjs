// Phase 5 gear sidegrades: one active effect, no new gear tier.
import {refundMp} from './combat-balance.mjs';
export const RELIC_VARIANTS=Object.freeze({
  fenrir_rend:{name:'裂霜展爪',description:'霜牙裂爪距離 +18，取代武器原本的額外流血。'},
  fenrir_hunt:{name:'獵血回息',description:'噬血狼牙命中已流血目標時，額外回復2%最大HP，取代撲擊距離及護盾增益。'},
  fenrir_vortex:{name:'霜環散風',description:'雪痕迴旋半徑 +18、普通敵人緩速延長0.3秒，取代冰龍捲增益。'},
  "thorn_sweep": {
    "name": "裂刃引鋒",
    "description": "裂刃命中後下一次旋風斬半徑+22，取消原二次掃擊，範圍型交換；與裂風斬仍只各結算一次。"
  },
  "oath_charge": {
    "name": "戰地踏陣",
    "description": "突進落點留2.5秒小戰意場，場內自身承傷−8%；取代突進護盾，與戰意領域取高不疊加。"
  },
  "iron_bastion": {
    "name": "盾勢擴擊",
    "description": "盾擊有效中斷普通敵人後，反擊斬前方半徑+18且不提高傷害；取代原格擋增益。"
  },
  "ember_echo": {
    "name": "熔紋聚火",
    "description": "熔火印記被火球消耗時爆炸範圍+20，不再二次爆裂；不增加附傷。"
  },
  "frost_domain": {
    "name": "冰棘屏障",
    "description": "冰晶之牆半徑+18、普通怪首次緩速延長0.5秒，取代舊霜域，無額外傷害脈衝。"
  },
  "thunder_relay": {
    "name": "靜雷穿霧",
    "description": "暗霧致盲施放後4秒內第一個雷擊命中目標，返還2 MP一次，取代額外連鎖；共同預算。"
  },
  "five_wind": {
    "name": "鷹眼遠弦",
    "description": "鷹眼專注期間精準狙擊射程+40、完整傷害距離門檻−15；不再變五箭或增傷。"
  },
  "hunter_echo": {
    "name": "織棘陣弓",
    "description": "陷阱命中後下一次荊棘箭陣半徑+16，取代二次陷阱爆裂；不增加脈衝次數。"
  },
  "rain_bind": {
    "name": "分幕落箭",
    "description": "箭雨落下分兩波，間隔0.45秒，每波50%原基礎傷害；原半徑及停滯詞綴不保留，不重複觸發附傷。"
  },
  "fox_split": {
    "name": "狐尾導焰",
    "description": "靈焰狐尾扇形角度增加15度，最多3個印記上限不變，取代額外狐火。"
  },
  "fox_echo": {
    "name": "影契導引",
    "description": "影分身在場時優先攻擊靈珠選定目標，跟隨距離+25；取代楓影回息，50%數值、6秒壽命不變。"
  },
  "fox_siren": {
    "name": "楓縛夢境",
    "description": "楓葉妖縛普通敵人緩速持續+0.5秒、半徑+12；取代魅惑額外控制，首領只受原基礎傷害。"
  },
  "cat_shadow": {
    "name": "返月輕步",
    "description": "月影回身後退距離+20，取消原殘像傷害，保持近戰退出效率。"
  },
  "cat_ward": {
    "name": "月紗疊影",
    "description": "月紗潛影移速加成離開自身結界後維持1秒，總效果不超過4.5秒，取代舊自療。"
  },
  "cat_eclipse": {
    "name": "孤月凝印",
    "description": "弦月收割消耗至少兩層月印返還3 MP一次，取代原範圍破印附傷與回魔；不增加月印上限。"
  },
  "flower_mercy": {
    "name": "淨露雙花",
    "description": "淨華花露可解除兩種不同的合法負面狀態，取代原治療倍率；成功回魔仍每次施放一次。"
  },
  "flower_seed": {
    "name": "花種展庭",
    "description": "消耗荊棘種的綻放半徑+20，不增加治療量、脈衝次數；取代原結界回血。"
  },
  "flower_haven": {
    "name": "春風引路",
    "description": "春芽護佑的移速持續+0.6秒、護盾時長不增加，取代原甦醒強化。"
  },
  "dream_guard": {
    "name": "同契防護",
    "description": "靈契護主成功轉移直接攻擊時，該事件的夢靈承傷減少10%，取代最大HP加成；不得再轉移或免疫範圍攻擊。"
  },
  "dream_command": {
    "name": "夢陣長守",
    "description": "夢陣部署守位時間+1秒，取代共鳴額外增傷；攻擊間隔原封不動。"
  },
  "dream_vigil": {
    "name": "巡夢遠羽",
    "description": "靈鳥的主動羽刃指令射程+35、後續貫穿傷害與攻速不變，取代原普攻攻速/貫穿增益。"
  }
});
export const FUNCTION_AFFIXES=Object.freeze({
 flow:{name:'導流',slot:'weapon',base:1,unit:' 功能',fixed:true,desc:'本人非追蹤投射物飛行速度 +20%；不增加攻速、傷害或射程。'},
 arc:{name:'展弧',slot:'weapon',base:1,unit:' 功能',fixed:true,desc:'一次直接指定範圍技能半徑 +12，每 6 秒一次。'},
 escape:{name:'脫險',slot:'armor',base:1,unit:' 功能',fixed:true,desc:'成功閃避實際攻擊後移速 +10% 2 秒，每 8 秒一次。'},
 resistSlow:{name:'抗咒',slot:'armor',base:1,unit:' 功能',fixed:true,desc:'普通可解除緩速持續時間 -20%，每 12 秒一次。'},
 breath:{name:'回息',slot:'accessory',base:1,unit:' 功能',fixed:true,desc:'成功閃避實際攻擊返還 3 MP，每 6 秒一次；共用回魔預算。'},
 focusZone:{name:'凝境',slot:'accessory',base:1,unit:' 功能',fixed:true,desc:'一次地面控場非傷害效果延長 0.5 秒，每 10 秒一次；無新增脈衝。'}
});
export const SET_VARIANTS=Object.freeze({
 briar_hunter:{name:'疾行戰法',description:'直接技能實際命中後移速 +8% 2 秒，每 6 秒一次；取代原兩件套效果。'},
 moon_spring:{name:'泉心調息',description:'消耗 MP 後 4 秒內成功閃避或精準格擋返還 3 MP，每 8 秒一次；取代原兩件套效果。'},
 iron_roots:{name:'根脈固守',description:'普通減速縮短 25%（每 12 秒）；低於 35% HP 獲得 1.2 秒護盾（16 秒冷卻）；取代原兩件套效果。'}
});
export const VARIANT_COST=55;
export const variantActive=(p,key)=>!!p?.gearKit&&p?.talentsEnabled&&p.profile.inventory.some(i=>i.id===p.profile.equipped.weapon&&i.relic===key&&i.variantUnlocked===true&&i.variantMode===true);
export const activeVariant=p=>Object.keys(RELIC_VARIANTS).find(k=>variantActive(p,k))||'';
export const affixActive=(p,key)=>!!p?.gearKit&&p.talentsEnabled&&Object.hasOwn(FUNCTION_AFFIXES,key)&&p.profile.inventory.some(i=>i.id===p.profile.equipped[FUNCTION_AFFIXES[key].slot]&&i.affix===key&&i.rarity>=2);
export const affixFits=(key,slot)=>!Object.hasOwn(FUNCTION_AFFIXES,key)||FUNCTION_AFFIXES[key].slot===slot;
export const setVariant=(p,key)=>!!p?.gearKit&&p.talentsEnabled&&p.profile?.mixedModes?.[key]===true&&Object.hasOwn(SET_VARIANTS,key)&&['weapon','armor','accessory'].filter(slot=>p.profile.inventory.some(i=>i.id===p.profile.equipped[slot]&&i.set===key)).length>=2;
const camp=(g,p)=>!!p&&p.gearKit&&g.expedition&&g.camp===true&&g.wave===0;
const cleared=p=>Object.entries(p.profile.clears||{}).some(([k,v])=>v>0&&(k==='temple'||k.startsWith('temple:')));
export function variantReason(g,p,item){if(!camp(g,p))return '僅出發前整備';if(!item||!Object.hasOwn(RELIC_VARIANTS,item.relic)||item.slot!=='weapon'||item.rarity!==3)return '需要專屬傳說武器';if(!cleared(p))return '需通關月蝕神殿';if(!item.variantUnlocked&&p.profile.materials<VARIANT_COST)return '鍛造石不足';return '';}
export function variantTransaction(g,p,cmd){if(cmd.type==='setVariant'){if(!camp(g,p)||!cleared(p)||!Object.hasOwn(SET_VARIANTS,cmd.set)||typeof cmd.value!=='boolean')return false;const count=['weapon','armor','accessory'].filter(slot=>p.profile.inventory.some(i=>i.id===p.profile.equipped[slot]&&i.set===cmd.set)).length;if(count<2)return false;p.profile.mixedModes??={};if(cmd.value)p.profile.mixedModes[cmd.set]=true;else delete p.profile.mixedModes[cmd.set];return true;}const w=p.profile.inventory.find(i=>i.id===cmd.item);if(variantReason(g,p,w))return false;if(cmd.type==='unlockVariant'){if(w.variantUnlocked)return false;p.profile.materials-=VARIANT_COST;w.variantUnlocked=true;w.variantMode=true;return true;}if(cmd.type==='switchVariant'&&w.variantUnlocked&&typeof cmd.value==='boolean'){w.variantMode=cmd.value;return true;}return false;}
export const variantSpeed=p=>Math.max(p?.procs?.gearEscape>0?.10:0,p?.procs?.gearMove>0?.08:0);
export const variantDefense=p=>p?.gearRally?.ttl>0&&Math.hypot(p.x-p.gearRally.x,p.y-p.gearRally.y)<p.gearRally.r?.08:0;
export function variantSkillRadius(p,kind){return (variantActive(p,'thorn_sweep')&&kind==='spin'&&p.procs.variantRend>0?22:0)+(variantActive(p,'iron_bastion')&&kind==='warriorRiposte'&&p.warriorCounterUntil>0?18:0)+(variantActive(p,'ember_echo')&&kind==='fire'&&p.procs.variantMagma>0?20:0)+(variantActive(p,'frost_domain')&&kind==='iceWall'?18:0)+(variantActive(p,'five_wind')&&kind==='snipe'&&p.procs.eagleFocus>0?40:0)+(variantActive(p,'hunter_echo')&&kind==='thornVolley'&&p.procs.variantTrap>0?16:0)+(variantActive(p,'fox_siren')&&kind==='foxBind'?12:0)+(affixActive(p,'arc')&&!p.procs.affixArc&&['spin','ice','fire','rain','warriorRend','bloomBurst','moonBurst','foxCharm','iceWall','blindMist','thornVolley','foxBind','thornSeed','spiritBloom','dreamBurst'].includes(kind)?12:0);}
export function variantOnCast(p,kind,cost){if(!p.gearKit)return;if(cost>0&&setVariant(p,'moon_spring'))p.procs.gearCast=4;
 if(variantActive(p,'thorn_sweep')&&kind==='spin')p.procs.variantRend=0;
 if(variantActive(p,'ember_echo')&&kind==='fire')p.procs.variantMagma=0;
 if(variantActive(p,'hunter_echo')&&kind==='thornVolley')p.procs.variantTrap=0;
 if(affixActive(p,'arc')&&!p.procs.affixArc&&['spin','ice','fire','rain','warriorRend','bloomBurst','moonBurst','foxCharm','iceWall','blindMist','thornVolley','foxBind','thornSeed','spiritBloom','dreamBurst'].includes(kind))p.procs.affixArc=6;
}
export function variantOnHit(p,kind){if(!p.gearKit||kind==='attack'||kind==='talent'||kind==='foxDoubleHit')return;
 if(kind==='warriorRend')p.procs.variantRend=4;if(kind==='magmaMark')p.procs.variantMagma=4;if(kind==='trap')p.procs.variantTrap=4;
 if(kind==='blindMist')p.procs.variantBlind=4;
 if(kind==='lightning'&&variantActive(p,'thunder_relay')&&p.procs.variantBlind>0){p.procs.variantBlind=0;refundMp(p,2);}
 if(setVariant(p,'briar_hunter')&&!p.procs.gearMoveLock){p.procs.gearMove=2;p.procs.gearMoveLock=6;}
}
export function variantDodge(p,perfectGuard=false){if(!p.gearKit)return;
 if(!perfectGuard&&affixActive(p,'escape')&&!p.procs.gearEscapeLock){p.procs.gearEscape=2;p.procs.gearEscapeLock=8;}
 if(!perfectGuard&&affixActive(p,'breath')&&!p.procs.gearBreathLock){refundMp(p,3);p.procs.gearBreathLock=6;}
 if(setVariant(p,'moon_spring')&&p.procs.gearCast>0&&!p.procs.gearCastLock){refundMp(p,3);p.procs.gearCast=0;p.procs.gearCastLock=8;}
}
export function variantSlow(p,seconds){const reduction=Math.max(affixActive(p,'resistSlow')&&!p.procs.gearResistLock?.20:0,setVariant(p,'iron_roots')&&!p.procs.gearRootSlowLock?.25:0);if(reduction){if(reduction===.25)p.procs.gearRootSlowLock=12;else p.procs.gearResistLock=12;}return seconds*(1-reduction);}
export function variantZone(p){if(affixActive(p,'focusZone')&&!p.procs.gearZoneLock){p.procs.gearZoneLock=10;return .5;}return 0;}
export function variantTick(p,dt){if(p.gearRally){p.gearRally.ttl-=dt;if(p.gearRally.ttl<=0)p.gearRally=null;}if(setVariant(p,'iron_roots')&&p.hp>0&&p.hp/p.maxHp<.35&&!p.procs.gearWard){p.shield=Math.max(p.shield,1.2);p.procs.gearWard=16;}}
