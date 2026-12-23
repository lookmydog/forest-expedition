// Every item has an actual skill-changing effect. Two weapons per role compete for
// the same slot; no blanket raw-stat increase over existing rarity-3 equipment.
export const RELICS={
 thorn_sweep:{job:'warrior',name:'荊光迴刃',title:'旋斬迴響',desc:'旋風斬在原地延遲 0.35 秒再掃一圈，造成 40% 技能傷害。',frame:0},
 oath_charge:{job:'warrior',name:'守誓長劍',title:'衝鋒護壁',desc:'突進到達終點時形成至少 1.8 秒護盾，可與原本進化搭配。',frame:1},
 ember_echo:{job:'mage',name:'燼星法杖',title:'餘燼爆裂',desc:'火球命中後延遲 0.4 秒再次爆裂，造成 40% 技能傷害。',frame:2},
 frost_domain:{job:'mage',name:'霜晶法杖',title:'冰霜領域',desc:'冰凍施放後留下 3 秒霜域，每秒造成 25% 技能傷害並減速。',frame:3},
 five_wind:{job:'archer',name:'五風長弓',title:'五連矢',desc:'三連矢改為五支箭，總基礎傷害增加 20%，可命中不同敵人。',frame:4},
 hunter_echo:{job:'archer',name:'回獵之弓',title:'陷阱迴響',desc:'陷阱觸發後延遲 0.45 秒二次爆裂，造成 45% 技能傷害。',frame:5},
 fox_split:{job:'fox',name:'雙焰靈珠',title:'狐火分靈',desc:'狐火追魂命中後，額外一枚 50% 傷害的靈火追蹤附近另一名敵人，不再分裂。',frame:6},
 fox_echo:{job:'fox',name:'鏡魂狐珠',title:'幻影餘響',desc:'幻影爆裂後延遲 0.45 秒再次爆裂，造成 45% 技能傷害。',frame:7},
 cat_shadow:{job:'cat',name:'殘月雙影刃',title:'月影殘像',desc:'閃避留下殘像，0.35 秒後突襲原地敵人，造成基礎 36 傷害並施加月印。',frame:8},
 cat_ward:{job:'cat',name:'月守儀刃',title:'月華庇護',desc:'月華結界每次脈衝時，若自己位於圈內，回復 2% 最大生命（至少 1）。',frame:9},
 flower_mercy:{job:'flower',name:'晨露聖枝',title:'春息庇護',desc:'森羅治癒的實際回復量提高 15%。',frame:2},
 flower_seed:{job:'flower',name:'生命花杖',title:'森羅生息',desc:'百花結界每次脈衝額外回復圈內盟友 1.5% 最大生命。',frame:3},
 dream_guard:{job:'summoner',name:'琥珀夢燈',title:'魂靈護佑',desc:'召喚獸最大 HP 提高 18%。',frame:2,art:'dream_guard'},
 dream_command:{job:'summoner',name:'星夜御靈燈',title:'百靈號令',desc:'百靈共鳴傷害增益額外 +12%。',frame:3,art:'dream_command'}
};
export const RELIC_COST=220;
export const relicKeys=job=>Object.keys(RELICS).filter(k=>RELICS[k].job===job);
export function itemRelic(item,job){
 const key=item?.relic;
 return item?.slot==='weapon'&&item?.rarity===3&&Object.hasOwn(RELICS,key)&&(!job||RELICS[key].job===job)?key:'';
}
export function activeRelic(p){if(!p?.talentsEnabled)return '';return itemRelic(p.profile.inventory.find(i=>i.id===p.profile.equipped.weapon),p.job)}
export function relicBossEligible(stage,hard){return hard?['ruins','temple','shrine','volcano','castle','moonprison','frost','astral','bloom','toxin','pollen','roots','rose'].includes(stage):['shrine','volcano','castle','moonprison','frost','astral','bloom','toxin','pollen','roots','rose'].includes(stage)}
export function chooseRelic(profile,job,random=Math.random){
 const available=relicKeys(job),missing=available.filter(k=>!profile.inventory.some(i=>itemRelic(i,job)===k)),pool=missing.length?missing:available;
 const roll=random();return pool[Math.max(0,Math.min(pool.length-1,Math.floor((Number.isFinite(roll)?roll:0)*pool.length)))]||'';
}
export function rollRelic(profile,job,{stage,hard=false,guardian=false,difficulty}={},random=Math.random){
 if(!guardian&&!relicBossEligible(stage,hard))return '';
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
 if(p.profile.inventory.length>=60&&!p.profile.inventory.some(i=>!i.relic&&!Object.values(p.profile.equipped).includes(i.id)))return '背包已滿，請先整理';
 return '';
}
export const safeRelicEquip=g=>g.camp===true||g.wave===0||['won','lost','retreated'].includes(g.phase);
// Per-player finite-lived effects (max 4), cleared at every room transition.
export function queueRelicEffect(p,effect){p.relicEffects??=[];if(p.relicEffects.length>=4)return false;p.relicEffects.push(effect);return true;}
