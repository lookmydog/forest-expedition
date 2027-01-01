import {activeVariant} from './gear-variants.mjs';
import {BAG_LIMIT} from './inventory-management.mjs';
// Every item has an actual skill-changing effect. Two weapons per role compete for
// the same slot; no blanket raw-stat increase over existing rarity-3 equipment.
export const RELICS={
 water_heart:{job:"water",name:"滄海之心",title:"怒濤擴張",desc:"滄溟怒濤半徑+15。",frame:2,art:"water_heart"},
 water_tide:{job:"water",name:"潮汐靈珠",title:"深渦牽引",desc:"靈泉漩渦半徑+10，MP−2。",frame:3,art:"water_tide"},
 water_pearl:{job:"water",name:"淨泉明珠",title:"清蓮庇護",desc:"清蓮癒露範圍+15、MP−2。",frame:2,art:"water_pearl"},
 thorn_sweep:{job:'warrior',name:'荊光迴刃',title:'旋斬迴響',desc:'旋風斬在原地延遲 0.35 秒再掃一圈，造成 40% 技能傷害。',frame:0},
 oath_charge:{job:'warrior',name:'守誓長劍',title:'衝鋒護壁',desc:'突進到達終點時形成至少 1.8 秒護盾，可與原本進化搭配。',frame:1},
 ember_echo:{job:'mage',name:'燼星法杖',title:'餘燼爆裂',desc:'火球命中後延遲 0.4 秒再次爆裂，造成 40% 技能傷害。',frame:2},
 frost_domain:{job:'mage',name:'霜晶法杖',title:'冰霜領域',desc:'冰凍施放後留下 3 秒霜域，每秒造成 25% 技能傷害並減速。',frame:3},
 five_wind:{job:'archer',name:'五風長弓',title:'五連矢',desc:'三連矢改為五支箭，總基礎傷害增加 20%，可命中不同敵人。',frame:4},
 hunter_echo:{job:'archer',name:'回獵之弓',title:'陷阱迴響',desc:'陷阱觸發後延遲 0.45 秒二次爆裂，造成 45% 技能傷害。',frame:5},
 fox_split:{job:'fox',name:'雙焰靈珠',title:'狐火分靈',desc:'狐火追魂命中後，額外一枚 50% 傷害的靈火追蹤附近另一名敵人，不再分裂。',frame:6},
 fox_echo:{job:'fox',name:'鏡魂狐珠',title:'楓影回息',desc:'狐影折返確實回到楓印時回復 3 MP，一次，受回魔上限。',frame:7},
 cat_shadow:{job:'cat',name:'殘月雙影刃',title:'月影殘像',desc:'閃避留下殘像，0.35 秒後突襲原地敵人，造成基礎 36 傷害並施加月印。',frame:8},
 cat_ward:{job:'cat',name:'月守儀刃',title:'月華庇護',desc:'月華結界每次脈衝時，若自己位於圈內，回復 2% 最大生命（至少 1）。',frame:9},
 flower_mercy:{job:'flower',name:'晨露聖枝',title:'春息庇護',desc:'森羅治癒的實際回復量提高 15%。',frame:2},
 flower_seed:{job:'flower',name:'生命花杖',title:'森羅生息',desc:'百花結界每次脈衝額外回復圈內盟友 1.5% 最大生命。',frame:3},
 dream_guard:{job:'summoner',name:'琥珀夢燈',title:'魂靈護佑',desc:'召喚獸最大 HP 提高 18%。',frame:2,art:'dream_guard'},
 dream_command:{job:'summoner',name:'星夜御靈燈',title:'百靈號令',desc:'百靈共鳴傷害增益額外 +12%。',frame:3,art:'dream_command'},
 iron_bastion:{job:'warrior',name:'蒼森壁壘劍',title:'守勢震波',desc:'格擋護盾延長 1.5 秒，並對身邊敵人造成基礎 30 傷害的震波；可與進化疊加。',frame:1},
 thunder_relay:{job:'mage',name:'雷鳴連星杖',title:'霆光連鎖',desc:'雷擊額外連鎖最多 2 名附近敵人；每段連鎖為 65% 技能傷害，與天賦及進化疊加，上限 5 名。',frame:2},
 rain_bind:{job:'archer',name:'織雨星弓',title:'雨縛狩界',desc:'箭雨半徑 +35，命中一般敵人停滯 1.2 秒；可與進化疊加。',frame:4},
 fox_siren:{job:'fox',name:'夢惑月狐珠',title:'幻惑領域',desc:'魅惑持續時間 +1.6 秒，額外魅惑一隻普通敵人（仍至少保留一個敵對目標）。',frame:7},
 cat_eclipse:{job:'cat',name:'銀蝕雙月刃',title:'月印回流',desc:'月蝕破印每消耗一層月印追加傷害（新版每層 +4，額外最多 18），並額外回復 2 MP／層，受共同回魔預算限制。',frame:8},
 flower_haven:{job:'flower',name:'春庭守心杖',title:'甦醒護佑',desc:'森之甦醒治癒比例提高 30%，並替範圍內存活盟友施加 1.0 秒護盾。',frame:3},
 dream_vigil:{job:'summoner',name:'星羽巡夢燈',title:'疾羽穿星',desc:'新召喚的星羽靈鳥攻擊間隔縮短 20%，額外貫穿一名敵人（最多三名）。',frame:3,art:'dream_command'},
 fenrir_rend:{job:'fenrir',name:'霜裂獠爪',title:'凍裂獵痕',desc:'霜牙裂爪流血持續 +0.8 秒、每跳傷害 +2；同一流血不重複疊加。',frame:8,art:'fenrir_rend'},
 fenrir_hunt:{job:'fenrir',name:'銀月獵爪',title:'踏雪追獵',desc:'雪狼撲擊最大距離 +30，落地獲得 0.6 秒護盾；可與技能進化搭配。',frame:8,art:'fenrir_hunt'},
 fenrir_vortex:{job:'fenrir',name:'寒渦晶爪',title:'凜風聚霜',desc:'冰龍捲半徑 +8、MP −2；不增加脈衝、傷害上限或冰凍。',frame:8,art:'fenrir_vortex'},
 jade_point:{job:'lancer',name:'碧風裂空槍',title:'貫風槍勢',desc:'疾風穿刺距離 +35。',frame:1},
 jade_arc:{job:'lancer',name:'翠影迴旋槍',title:'迴風槍陣',desc:'迴旋橫掃半徑 +30，傷害 +15%。',frame:1},
 jade_aegis:{job:'lancer',name:'守林青玉槍',title:'青玉守勢',desc:'架槍時間窗 +0.1 秒、護盾延長 0.8 秒。',frame:1}
};
export const RELIC_COST=220;
export const relicKeys=job=>Object.keys(RELICS).filter(k=>RELICS[k].job===job);
export function itemRelic(item,job){
 const key=item?.relic;
 return item?.slot==='weapon'&&item?.rarity===3&&Object.hasOwn(RELICS,key)&&(!job||RELICS[key].job===job)?key:'';
}
export function activeRelic(p){if(!p?.talentsEnabled||activeVariant(p))return '';return itemRelic(p.profile.inventory.find(i=>i.id===p.profile.equipped.weapon),p.job)}
export function relicBossEligible(stage,hard){return hard?['ruins','temple','shrine','volcano','castle','moonprison','frost','astral','bloom','toxin','pollen','roots','rose'].includes(stage):['shrine','volcano','castle','moonprison','frost','astral','bloom','toxin','pollen','roots','rose'].includes(stage)}
export function chooseRelic(profile,job,random=Math.random){
 const available=relicKeys(job),missing=available.filter(k=>!profile.inventory.some(i=>itemRelic(i,job)===k)&&!profile.pendingRelics?.[k]),pool=missing.length?missing:available;
 const roll=random();return pool[Math.max(0,Math.min(pool.length-1,Math.floor((Number.isFinite(roll)?roll:0)*pool.length)))]||'';
}
export function rollRelic(profile,job,{stage,hard=false,guardian=false,difficulty}={},random=Math.random){
 if(!guardian&&!relicBossEligible(stage,hard)&&!(job==='water'&&['tidecoast','shipgrave','thundertrench','abysscity','seathrone'].includes(stage))&&!(job==='fenrir'&&['frostwood','glacier','blizzard','permafrost','redsand','quicksand','suntemple','goldentomb','suncrown'].includes(stage)))return '';
 if(guardian){profile.relicPity=0;return chooseRelic(profile,job,random)}
 const pity=(profile.relicPity||0)+1;
 if(pity>=(difficulty==='abyss'?2:difficulty==='nightmare'?3:hard?4:6)||random()<(difficulty==='abyss'?.50:difficulty==='nightmare'?.40:hard?.30:.15)){profile.relicPity=0;return chooseRelic(profile,job,random);}
 profile.relicPity=pity;return '';
}
export function craftRelicReason(g,p,key){
 if(!p||!Object.hasOwn(RELICS,key)||RELICS[key].job!==p.job)return '不適用此職業';
 if(!g?.expedition||g.camp!==true||g.wave!==0)return '僅在出發前工坊鍛造';
 if(!p.profile.clears.temple&&!p.profile.clears['temple:hard'])return '需完成月蝕神殿';
 if(p.profile.inventory.some(i=>itemRelic(i,p.job)===key))return '已持有';
 if(p.profile.materials<RELIC_COST)return '鍛造石不足';
 if(p.profile.pendingRelics?.[key])return '已有待領取獎勵';
 if(p.profile.inventory.length>=BAG_LIMIT)return '背包已滿，請先整理';
 return '';
}
export function claimRelicReason(g,p,key){
 if(!p||!Object.hasOwn(RELICS,key)||RELICS[key].job!==p.job||!p.profile.pendingRelics?.[key])return '沒有待領取獎勵';
 if(!g?.expedition||g.camp!==true||g.wave!==0)return '營地免費領取';
 if(p.profile.inventory.length>=BAG_LIMIT)return '背包已滿，請先整理';
 if(p.profile.inventory.some(i=>itemRelic(i,p.job)===key))return '已持有';
 return '';
}
export const safeRelicEquip=g=>g.camp===true||g.wave===0||['won','lost','retreated'].includes(g.phase);
// Per-player finite-lived effects (max 4), cleared at every room transition.
export function queueRelicEffect(p,effect){p.relicEffects??=[];if(p.relicEffects.length>=4)return false;p.relicEffects.push(effect);return true;}

// Additive duration/radius/chain and multiplicative intervals combine with skill evolutions.
const SKILL_MODS={water_heart:{waterDragon:{r:15}},water_tide:{waterVortex:{r:10,cost:-2}},water_pearl:{waterLotus:{r:15,cost:-2}},fenrir_rend:{fenrirClaw:{bleedTime:.8,bleed:2}},fenrir_hunt:{fenrirPounce:{charge:30,guard:.6}},fenrir_vortex:{fenrirTornado:{r:8,cost:-2}},jade_point:{lanceThrust:{r:35}},jade_arc:{lanceSweep:{r:30,damage:1.15}},jade_aegis:{lanceParry:{window:.1,guard:.8}},iron_bastion:{guard:{guard:1.5,burst:30,r:48}},thunder_relay:{lightning:{chain:2}},rain_bind:{rain:{r:35,stun:1.2}},fox_siren:{foxCharm:{freeze:1.6,charmTargets:1}},cat_eclipse:{moonBurst:{mark:14,markMp:2,markMpCap:12}},flower_haven:{bloomBurst:{heal:1.30}},dream_vigil:{summonBird:{interval:.8,pierce:1}}};
const FENRIR_VARIANT_MODS={fenrir_rend:{fenrirClaw:{r:18}},fenrir_hunt:{fenrirBite:{heal:.02}},fenrir_vortex:{fenrirSweep:{r:18,slow:.3}}};
export function relicSkillMods(p,kind,evolution={}){const extra=SKILL_MODS[activeRelic(p)]?.[kind]||FENRIR_VARIANT_MODS[activeVariant(p)]?.[kind];if(!extra)return evolution;const m={...evolution};for(const [key,value] of Object.entries(extra))m[key]=['interval','heal','damage'].includes(key)?(m[key]||1)*value:(m[key]||0)+value;return m;}
