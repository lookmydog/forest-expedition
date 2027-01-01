import {hasAnyClear} from './difficulty.mjs';
// Optional, per-run variations. Names and descriptions match the actual modifiers.
export const CONTRACTS={
 calm:{name:'平穩遠征',desc:'無額外祝福或詛咒。'},
 arcane:{name:'星潮',desc:'技能消耗 MP −15%；敵人攻擊傷害＋12%。',cost:.85,enemyDamage:1.12},
 wind:{name:'疾風',desc:'閃避冷卻 −25%；藥水回復量由 42% 降至 30%。',dash:.75,potion:.30},
 fury:{name:'赤誓',desc:'我方傷害＋12%；敵人攻擊傷害＋15%。',damage:1.12,enemyDamage:1.15},
 horde:{name:'魔潮藏寶',desc:'非首領房（首領連戰每房）多一隻魔物；一般通關／連戰＋20 鍛造石，深淵每層＋3。',extra:true,reward:20},
 vitality:{name:'生息',desc:'轉場回復 30% 最大生命；敵人 HP＋10%。',heal:.30,hp:1.10}
};
export const RUN_PERKS={
 amp:{name:'術式強化',desc:'本次主動技能基礎傷害＋18%',skillDamage:1.18},
 flow:{name:'靈力回流',desc:'本次技能消耗 MP −12%',cost:.88},
 quick:{name:'疾術刻印',desc:'本次主動技能冷卻 −15%',skillCd:.85},
 dodge:{name:'幻步刻印',desc:'本次閃避冷卻 −20%',dash:.80}
};
const pick=(keys,r)=>keys[Math.max(0,Math.min(keys.length-1,Math.floor((Number.isFinite(r)?r:0)*keys.length)))];
export function runVariation(random=Math.random){return {contract:pick(Object.keys(CONTRACTS),random()),offer:pick(Object.keys(RUN_PERKS),random()),perk:''}}
export function rule(g){return CONTRACTS[g?.variation?.contract]||CONTRACTS.calm}
export function perk(g){return RUN_PERKS[g?.variation?.perk]||{}}
export function effectiveSkillCost(g,p,base){
 const factor=(rule(g).cost||1)*(perk(g).cost||1)*(p?.profile?.specialty==='astral_archmage'?.88:1);
 return Math.max(0,Math.ceil(base*factor-1e-9));
}
export const skillDamageFactor=(g,p)=>(perk(g).skillDamage||1)*(p?.profile?.specialty==='astral_archmage'?1.10:1);
export const skillCooldownFactor=g=>perk(g).skillCd||1;
export const dodgeCooldownFactor=(g,p)=>(rule(g).dash||1)*(perk(g).dash||1)*(p?.profile?.specialty==='windstalker'?.85:1);
export const enemyDamageFactor=g=>(rule(g).enemyDamage||1)*(g?.endgameDamageScale||1);
export const RUSH_ROUNDS=10,BLOOM_RUSH_ROUNDS=5;
export const ENDGAME_MODES={story:'一般遠征',rush:'十王連戰',abyss:'無盡深淵',bloomRush:'花境五王連戰'};
export const endgameRounds=mode=>mode==='rush'?RUSH_ROUNDS:mode==='bloomRush'?BLOOM_RUSH_ROUNDS:0;
export const emptyEndgame=()=>({abyssBest:0,rushBest:0,rushClears:0,rushTime:0,bloomBest:0,bloomClears:0,bloomTime:0});
export function sanitizeEndgame(v){
 const n=x=>Number.isFinite(x)?Math.max(0,Math.min(999999,Math.floor(x))):0;
 return {abyssBest:n(v?.abyssBest),rushBest:Math.min(RUSH_ROUNDS,n(v?.rushBest)),rushClears:n(v?.rushClears),rushTime:n(v?.rushTime),bloomBest:Math.min(BLOOM_RUSH_ROUNDS,n(v?.bloomBest)),bloomClears:n(v?.bloomClears),bloomTime:n(v?.bloomTime)};
}
export function endgameAvailable(p,mode='rush'){
 return mode==='bloomRush'?!!(p?.level>=50&&hasAnyClear(p,'rose')):!!(p?.level>=25&&hasAnyClear(p,'astral'));
}
export function endgameLockHint(mode){return mode==='bloomRush'?'本職業 Lv.50 且通關第十五關黑薔薇王座後開放':'本職業 Lv.25 且通關第十關星墜王庭後開放';}
export function hiddenSpecialtyUnlocked(p){return !!(p?.level>=25&&(p.endgame?.abyssBest>=8||p.endgame?.rushClears>0))}
export const HIDDEN_SPECIALTIES={
 water:{id:"water_saint",name:"滄溟聖靈",icon:"💧",desc:"靈泉漩渦半徑+10。",hidden:true},
 warrior:{id:'seal_saint',name:'守印劍聖',icon:'✦',desc:'突進傷害＋15%，到達時形成至少 1.2 秒護盾。',hidden:true},
 mage:{id:'astral_archmage',name:'星界大法師',icon:'✦',desc:'主動技能傷害＋10%，消耗 MP −12%。',hidden:true},
 archer:{id:'windstalker',name:'流風獵王',icon:'✦',desc:'移速＋10%，閃避冷卻 −15%。',hidden:true},
 fox:{id:'nine_seer',name:'九曜狐仙',icon:'✦',desc:'妖力獲取＋25%，九尾解放延長 1.5 秒。',hidden:true},
 cat:{id:'eclipse_dancer',name:'月蝕舞姬',icon:'✦',desc:'月蝕破印強化月印附傷（新版前三層每層額外 +7），受傷害與回魔預算限制。',hidden:true},
 flower:{id:'verdant_saint',name:'森羅聖女',icon:'✿',desc:'治癒量＋15%、百花結界延長 1 秒。',hidden:true},
 summoner:{id:'dream_sovereign',name:'夢境主宰',icon:'☾',desc:'百靈共鳴傷害增益額外 +15%。',hidden:true},
 lancer:{id:'jade_master',name:'青鋒槍聖',icon:'➤',desc:'精準架槍時間窗 +0.10 秒。',hidden:true}
};
export function endgameRound(mode,wave){
 if(mode==='bloomRush'){const i=(wave-1)%BLOOM_RUSH_ROUNDS,index=10+i;return {index,boss:true,factor:(1+index*.75)*(1.05+i*.06),damageScale:1.08+i*.09};}
 const i=(wave-1)%RUSH_ROUNDS,boss=mode==='rush'||wave%3===0;
 return {index:i,boss,factor:mode==='rush'?1.42+i*.19:Math.min(500,1.15+(wave-1)*.20),damageScale:Math.min(3,1+(wave-1)*.065)};
}
// Advanced boss puzzle: all damage prevention is tied to real destructible
// cores. The countdown ring and its actual hit region share coordinates.
export function bossRitual(stage,secret=false){return secret||['forest','ruins','shrine','moonprison','frost','bloom','roots','rose'].includes(stage)?'shield':'channel'}
export function ritualZones(boss,stage){const dragon=stage==='rose'&&!boss.secretGuardian;return [{x:boss.x,y:boss.y,radius:dragon?300:235,inner:dragon?105:64}]}
