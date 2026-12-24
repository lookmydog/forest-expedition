import {characterEngineStats,skillRuntime,skills,xpNeed,allSpecialties,slots,slotNames,affixLabel,affixAmount,monsterCards,cardLabel,classSets,setCount,DODGE_DISTANCE,DODGE_DURATION} from './engine.mjs';
import {talentTrees,talentState,talentSpent,MAX_LEVEL} from './talents.mjs';
import {MIXED_SETS,mixedSetCount,SPECIAL_AFFIXES} from './gear-depth.mjs';
import {DUNGEON_SETS,treasureForItem,treasureStats,treasureCount} from './dungeon-treasure.mjs';
import {RELICS,itemRelic,activeRelic} from './relics.mjs';
import {activeCard,cardPowers} from './builds.mjs';
import {rule,perk,skillDamageFactor,skillCooldownFactor,CONTRACTS,RUN_PERKS} from './advanced-expedition.mjs';
import {summonActors} from './summoner.mjs';
const f=(n,d=1)=>String(Math.round((Number(n)||0)*10**d)/10**d),pct=n=>f(n*100)+'%',sec=n=>f(n,2)+' 秒',plus=n=>'+'+f(n,2);
const cats={fierce:'全域傷害',swift:'冷卻縮短',ward:'承傷降低',critical:'暴擊率',focus:'額外 MP／秒',speed:'移速'};
const label={lancer:'長槍手',warrior:'劍士',mage:'法師',archer:'弓箭手',fox:'九尾狐',cat:'月影貓靈',flower:'森羅花神',summoner:'御靈召喚師'};
export function characterStats(g,p){
 if(!p?.profile)return null;
 const pr=p.profile,c=characterEngineStats(g,p),b=c.b,sp=allSpecialties(p.job).find(q=>q.id===pr.specialty),groups=[];
 const add=(title,rows,note='')=>groups.push({title,rows,note});
 const hp=Math.ceil(p.hp),mp=Math.floor(p.mp);
 const summary=[['生命 HP',hp+' / '+p.maxHp],['魔力 MP',mp+' / '+p.maxMp],['普攻估算',f(c.attack,0)],['承傷降低',pct(1-b.defense)],['暴擊率',pct(b.crit)],['正常移速',f(c.currentMove,0)]];
 add('角色成長',[['角色等級','Lv. '+pr.level+' / '+MAX_LEVEL],['經驗',pr.level>=MAX_LEVEL?'已達上限':pr.xp+' / '+xpNeed(pr.level)],['職業專精',sp?.name||'未選擇',sp?.desc||'Lv.4 開放'],['未分配技能點',pr.points],['已投入技能點',pr.upgrades.reduce((n,r)=>n+r,0)],['已投入天賦點',talentSpent(pr,p.job),p.talentsEnabled?'本模式生效':'區網模式不套用天賦效果'],['擊殺／通關',pr.kills+' / '+pr.wins],['鍛造石',pr.materials]]);
 add('生命・魔力',[['最大生命',p.maxHp,'職業 '+c.baseHp+' ＋ 等級 '+c.levelHp+' ＋ 防具 '+c.armor*3],['目前生命',hp+' / '+p.maxHp,pct(hp/p.maxHp)],['最大魔力',p.maxMp,'職業 '+c.baseMp+' ＋ 等級 '+c.levelMp+' ＋ 飾品 '+c.accessory*2],['目前魔力',mp+' / '+p.maxMp,pct(mp/p.maxMp)],['戰鬥魔力回復',f(c.regen,2)+' / 秒','基礎 8 ＋ 飾品 '+f(c.accessory*.05,2)+' ＋ 其他 '+f(b.regen,2)],['藥水數量',p.potions+' / 3'],['藥水基準回復',c.potionHeal+' HP','依契約調整；不超過最大生命']]);
 add('攻擊・爆發',[['普攻基礎威力',c.baseAttack],['等級攻擊加成',plus(c.levelAttack)],['武器攻擊加成',plus(c.weapon)],['普攻專精倍率',f(c.specialAttack,2)+'×'],['普攻天賦加成',plus(c.talentAttack)+'%'],['全域傷害倍率',f(b.damage,2)+'×'],['契約傷害倍率',f(rule(g).damage||1,2)+'×'],['中性目標裝備倍率',f(c.targetNeutral,2)+'×'],['單次普攻估算',c.attack],['單次暴擊估算',c.critical],['暴擊率／倍率',pct(b.crit)+' / 1.5×','暴擊率上限 60%'],['普攻理論 DPS',f(c.dps,1),'按出手冷卻與暴擊機率估算'],['技能基礎威力倍率',f(skillDamageFactor(g,p),2)+'×'],['普攻射程',c.reach+' 單位','職業基礎 '+c.baseReach]],'中性目標無護甲、控制、滿／低血與首領條件；估算不含額外卡片觸發、連擊、投射物落空、破綻與實戰走位。');
 add('防禦・生存',[['一般受傷倍率',f(b.defense,3)+'×','目前條件：承傷降低 '+pct(1-b.defense)],['護盾中受傷倍率',f(b.defense*.25,3)+'×','直接怪物攻擊；普通格擋為原傷害 25%'],...(['warrior','lancer'].includes(p.job)?[['精準格擋倍率',f(b.defense*.10,3)+'×','施放後 0.32 秒首擊']]:[]),['低血量條件倍率',f(c.lowHpConditional,3)+'×','依已裝備條件詞綴／地牢秘寶及目前 HP'],['地形傷害倍率',f(c.hazard,2)+'×','額外地形抗性'],['護盾剩餘',sec(p.shield||0)],['無敵剩餘',sec(p.inv||0)]],'承傷倍率不含敵人實際攻擊力、難度及特定地形效果。');
 add('冷卻・移動',[['普攻冷卻',sec(c.cd),'基礎 '+sec(c.baseCd)],['普攻出手頻率',f(1/c.cd,2)+' 次／秒'],['普攻剩餘 CD',sec(p.cooldowns.attack||0)],['全域冷卻縮短',pct(1-b.cooldown),'全域冷卻下限 50% 原始值'],['技能刻印 CD 倍率',f(skillCooldownFactor(g),2)+'×'],['職業基礎移速',c.baseMove+' 單位／秒'],['移速加成',pct(b.speed),pr.specialty==='ranger'?'另有游俠 1.12×':''],['正常走路移速',f(c.move,1)+' 單位／秒'],['目前地形修正移速',f(c.currentMove,1)+' 單位／秒',p.terrainSlow>0?'減速 '+sec(p.terrainSlow):'無減速'],['閃避冷卻',sec(c.dashCd)],['閃避剩餘 CD',sec(p.cooldowns.dash||0)],['閃避距離／動作',DODGE_DISTANCE+' 單位 / '+sec(DODGE_DURATION)],['閃避無敵',sec(DODGE_DURATION+.04)],['完美閃避', 'CD −0.25 秒']],'移速不包含蓄力、突進、閃避的瞬時速度；技能可有額外個別 CD 修正。');
 const res=p.job==='fox'?'妖力 '+Math.round(p.foxPower||0)+'/100 · 解放 '+sec(p.foxRelease||0):p.job==='cat'?'月印上限 '+c.moonCap:p.job==='summoner'?'召喚獸 '+summonActors(p).length+'/2':p.job==='lancer'?'槍尖 100 以上距離額外 +20% 普攻傷害':p.job==='flower'?'治癒倍率 '+f(c.healing,2)+'×':'';
 add('流派技能',[...(res?[['職業特色',res]]:[]),...skills[p.job].map((_,i)=>{const q=skillRuntime(g,p,i,b),k=i===0?'skill':'skill'+i;
  const resource=q.base.kind==='foxRelease'?'妖力 100（目前 '+Math.floor(p.foxPower||0)+'/100）':'MP '+q.cost;
  return [q.base.name+' Lv.'+q.up.level,resource+' · CD '+sec(q.cd),(q.base.kind==='foxRelease'?'原始妖力 100':'原始 MP '+q.base.cost)+'／CD '+sec(q.base.cd)+'｜剩餘 '+sec(p.cooldowns[k]||0)+'｜施法威力 '+f(q.damage,1)+'（基礎 '+q.base.damage+'，強化 +'+q.up.damagePercent+'%）｜基礎作用半徑 '+f(q.r,0)+(q.base.heal?'｜基礎治癒 '+pct(q.base.heal):'')+(q.evo?'｜'+q.evo.name+'：'+q.evo.desc:'')];
 })],'施法威力是引擎投入技能的基準值，不等於單次最終傷害；多段、專精、天賦、目標防禦、額外治癒各由技能實際結算。');
 const sources=Object.fromEntries(['affix','card','set','treasure'].map(k=>[k,Object.fromEntries(Object.keys(cats).map(x=>[x,0]))]));
 const merge=(dst,src)=>{for(const [k,v] of Object.entries(src||{}))if(Object.hasOwn(dst,k))dst[k]+=v;};
 const eq=slots.map(slot=>{const i=pr.inventory.find(q=>q.id===pr.equipped[slot]),key=pr.cardSlots?.[slot],card=monsterCards[key],entry=pr.cards?.[key],valid=i&&card&&entry&&card.slot===slot;
  if(i?.affix&&Object.hasOwn(sources.affix,i.affix))sources.affix[i.affix]+=affixAmount(i);
  if(valid&&Object.hasOwn(sources.card,card.effect))sources.card[card.effect]+=card.value*entry.rank;
  const treasure=i&&treasureForItem(i),relic=i&&RELICS[itemRelic(i,p.job)];
  return [slotNames[slot],i?i.name+' +'+i.rank:'未裝備',i?('強度 '+i.power+'｜'+affixLabel(i)+(SPECIAL_AFFIXES[i.affix]?'｜'+SPECIAL_AFFIXES[i.affix].desc:'')+(valid?'｜'+card.name+' ★'+entry.rank+' '+cardLabel(key,entry.rank)+(activeCard(p,slot)===key&&cardPowers[key]?'｜'+cardPowers[key]:''):'｜無鑲嵌卡')+(treasure?'｜'+treasure.effect:'')+(relic?'｜'+relic.title+'：'+relic.desc:'') ):''];
 });
 const set=classSets[p.job],count=setCount(p),sets=[];
 if(count)sets.push([set.name,count+'/3',count>=2?[set.two,count>=3?set.three:''].filter(Boolean).join('；'):'尚未啟用']);
 if(count>=2)merge(sources.set,set.effects2);if(count>=3)merge(sources.set,set.effects3);
 for(const [key,v] of Object.entries(MIXED_SETS)){const n=mixedSetCount(p,key);if(n)sets.push([v.name,n+'/3',n>=2?v.two:'尚未啟用']);if(n>=2)merge(sources.set,v.effects2);}
 merge(sources.treasure,treasureStats(p));
 for(const [key,v] of Object.entries(DUNGEON_SETS)){const n=treasureCount(p,key);if(n)sets.push([v.name,n+'/3',n>=2?[v.two,n>=3?v.three:''].filter(Boolean).join('；'):'尚未啟用']);}
 add('裝備・卡片・套裝',[...eq,...sets,['主動專屬傳說',RELICS[activeRelic(p)]?.title||'無']]);
 add('數值來源拆解',Object.entries(cats).map(([k,v])=>[v,f(c.gear[k]||0,2)+(k==='focus'?'':'%'),'詞綴 '+f(sources.affix[k],2)+' · 卡片 '+f(sources.card[k],2)+' · 套裝 '+f(sources.set[k],2)+' · 秘寶 '+f(sources.treasure[k],2)]),'以上是裝備端原始加成，最終能力還會套用職業、天賦、契約、祝福與上限。');
 const boons=p.boons||{};
 add('本次遠征加成',[['契約',CONTRACTS[g.variation?.contract]?.name||'無',CONTRACTS[g.variation?.contract]?.desc||''],['刻印',RUN_PERKS[g.variation?.perk]?.name||'無',RUN_PERKS[g.variation?.perk]?.desc||''],['祝福傷害',pct(boons.damage||0)],['祝福冷卻',pct(boons.cooldown||0)],['祝福承傷降低',pct(boons.defense||0)],['祝福暴擊率',pct(boons.crit||0)],['祝福魔力回復',f(boons.regen||0)+' / 秒'],['技能 MP 消耗倍率',f((rule(g).cost||1)*(perk(g).cost||1)*(pr.specialty==='astral_archmage'?.88:1),2)+'×']]);
 const talents=(talentTrees[p.job]||[]).flatMap(branch=>branch.nodes.map(n=>{const t=talentState(pr,p.job,n.id);return t.rank?[n.name,'Lv. '+t.rank+' / '+n.max,t.current+'｜'+n.description+(!p.talentsEnabled?'（本模式未啟用）':'')]:null;})).filter(Boolean);
 add('已學天賦',talents.length?talents:[['天賦','尚未投入']]);
 return {title:(sp?.name||label[p.job]||'冒險者')+' · Lv.'+pr.level,subtitle:g.camp?'出發前基準值（不含未取得的遠征加成）':g.party?'區網即時狀態 · 遊戲不暫停':'目前遠征即時狀態 · 單人暫停',summary,groups};
}
