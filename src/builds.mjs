import {C8_CARDS} from './chapter-eight.mjs';
import {C7_CARDS} from './chapter-seven.mjs';
import {WATER_EVOLUTIONS} from './water-spirit.mjs';
import {C6_CARDS} from './chapter-six.mjs';
import {C5_CARDS} from './chapter-five.mjs';
import {CHAPTER_FOUR_CARDS} from './chapter-four.mjs';
import {EXTRA_EVOLUTIONS} from './extra-evolutions.mjs';
import {kitLearned,kitIds} from './class-kits.mjs';
import {FENRIR_EVOLUTIONS} from './fenrir.mjs';
import {CHAPTER_THREE_POWERS} from './chapter-three.mjs';
// Two freely swappable evolutions for each active skill.
const option=(id,name,desc,mods)=>({id,name,desc,mods});
export const evolutions={
 water:WATER_EVOLUTIONS,
 warrior:[
 [option('sweep','裂風旋斬','範圍大幅擴大，可清理群怪。',{r:60,damage:.9}),option('rend','裂傷旋斬','命中後造成持續流血。',{dot:11,duration:3})],
 [option('rush','長槍衝鋒','更遠的突進，撞擊路線上的敵人。',{charge:80,pierce:true}),option('bulwark','盾擊衝鋒','突進後獲得短時間護盾。',{guard:1.8})],
 [option('shatter','碎甲震波','更久破甲並擴大範圍。',{armor:4,r:35}),option('quake','截斷重擊','命中使敵人凍結般停滯 1 秒，可中斷一般攻擊。',{stun:1.1})],
 [option('aegis','鐵壁守護','格擋時間延長。',{guard:1.5}),option('counter','反擊號令','格擋同時重創周圍敵人。',{burst:35,r:45})]
 ],
 mage:[
 [option('inferno','燎原火球','留下燃燒效果，持續傷害。',{dot:13,duration:3}),option('nova','星爆火球','擴大爆炸，攻擊更多魔物。',{r:65,damage:1.12,cost:5})],
 [option('frost','極寒領域','冰凍範圍與持續時間增加。',{r:42,freeze:1.3}),option('shard','冰晶裂片','冰凍後額外造成冰霜傷害。',{dot:10,duration:3,damage:1.15})],
 [option('chain','連鎖雷霆','雷擊向附近敵人連鎖。',{chain:3}),option('thunder','雷神轟擊','傷害增加但耗魔較高。',{damage:1.65,cost:8})],
 [option('mana','星紋護盾','施盾回復 12 MP。',{mp:12}),option('pulse','魔力震盪','施盾時向外爆發魔法。',{burst:40,r:55})]
 ],
 archer:[
 [option('pierce','貫穿矢','每支三連矢可貫穿最多 3 名敵人，依序 100%、90%、80%。',{pierce:true}),option('venom','毒羽三連','命中附加持續毒傷。',{dot:12,duration:3})],
 [option('stormrain','箭矢風暴','箭雨範圍更廣。',{r:64,damage:1.1}),option('pin','釘地箭雨','箭雨使敵人短暫停滯。',{stun:1.6})],
 [option('snare','藤蔓陷阱','陷阱加大，命中凍結 1.5 秒。',{r:35,freeze:1.5}),option('bomb','爆裂陷阱','陷阱高傷並施加灼傷。',{damage:1.5,dot:10,duration:3})],
 [option('escape','疾風後跳','後跳距離更遠，免傷延長。',{back:65,inv:.45}),option('scatter','散射後跳','後跳射擊貫穿更多敵人。',{pierce:true,r:25})]
 ],
 fox:[
 [option('fox_embers','焚魂狐火','追魂狐火命中後追加燃燒。',{dot:14,duration:3}),option('fox_burst','九尾燎原','每團狐火爆炸範圍增大、傷害增加。',{r:45,damage:1.15,cost:4})],
 [option('fox_leap','楓月幻步','穿行距離 +55、第一段短暫免傷 +0.15 秒。',{back:55,inv:.15}),option('fox_pierce','回影長留','返回窗口 +0.6 秒、返回距離 +40。',{returnWindow:.6,returnRange:40})],
 [option('fox_bond','惑心結界','魅惑範圍增加，持續時間延長 1.2 秒。',{r:30,freeze:1.2}),option('fox_ring','惑魂共鳴','魅惑造成的初始與互攻傷害提高 50%。',{damage:1.5})],
 [option('fox_veil','月下真身','九尾解放延長 1.4 秒。',{guard:1.4}),option('fox_bless','月華回響','解放時回復 12 MP。',{mp:12})]
 ],
 cat:[
 [option('cat_double','雙月刃','月刃命中疊加 2 層月印。',{}),option('cat_far','遠月銀刃','月刃延長射程、提高傷害。',{reach:85,damage:1.25})],
 [option('cat_swift','影步流光','疾步最大距離增加 60。',{charge:60}),option('cat_shield','月影護行','疾步結束獲得 1.6 秒護盾。',{guard:1.6})],
 [option('cat_circle','長夜月華','月華結界延長 2 秒、半徑增加 25。',{duration:2,r:25}),option('cat_frost','凝月之境','結界每次脈衝凍結普通敵人。',{freeze:true,damage:1.12})],
 [option('cat_eclipse','緋月破印','破印每層額外增加 18 傷害。',{mark:18}),option('cat_ring','銀月鎖陣','範圍 +45，破印凍結一般魔物。',{r:45,stun:1.2})]
 ],
 flower:[
  [option('flower_pierce','荊藤貫穿','藤刺最多貫穿 3 名敵人。',{pierce:true}),option('flower_far','遠林花刺','射程 +80、傷害 +25%。',{reach:80,damage:1.25})],
  [option('flower_wideheal','花雨普照','治癒範圍 +45。',{r:45}),option('flower_deepheal','春息回生','治癒量 +30%、耗魔 +5。',{heal:1.30,cost:5})],
  [option('flower_longfield','四季花庭','結界維持時間 +2 秒、半徑 +15。',{duration:2,r:15}),option('flower_fertile','豐饒花田','每次脈衝治癒量 +35%。',{heal:1.35})],
  [option('flower_resurge','森羅復甦','脈衝治癒量 +35%。',{heal:1.35}),option('flower_bind','群花束縛','脈衝範圍 +35、一般敵人定身 1.2 秒。',{r:35,stun:1.2})]
 ],
 summoner:[
  [option('dream_feral','月影獵狼','幻夢狼傷害 +25%。',{damage:1.25}),option('dream_sturdy','夢狼堅韌','幻夢狼最大 HP +35%。',{hp:1.35})],
  [option('dream_swiftwing','星羽疾射','靈鳥攻擊間隔縮短 22%。',{interval:.78}),option('dream_pierce','穿星之羽','羽刃可額外貫穿 2 名敵人。',{pierce:2})],
  [option('dream_bark','古木堅壁','樹靈承傷 −25%。',{defense:.75}),option('dream_taunt','森之挑戰','樹靈嘲諷距離 +100、傷害 +15%。',{taunt:100,damage:1.15})],
  [option('dream_long','長夢共鳴','共鳴持續時間 +2 秒。',{duration:2}),option('dream_restore','夢境復甦','共鳴時回復存活召喚獸 30% 最大 HP。',{heal:.30})]
  ],
 lancer:[
 [option('lance_long','翠風長刺','穿刺距離 +45。',{r:45}),option('lance_bleed','裂甲槍尖','命中附加 3 秒流血，每 0.8 秒 10 傷害。',{dot:10})],
 [option('lance_wide','旋槍風暴','橫掃半徑 +38。',{r:38}),option('lance_bind','斷步橫掃','減速延長 1 秒，普通敵人停滯 1 秒。',{slow:1,stun:1})],
 [option('lance_farback','疾風退步','後撤距離 +45、免傷 +0.12 秒。',{back:45,inv:.12}),option('lance_cover','槍影護身','後撤同時獲得 1.2 秒護盾。',{guard:1.2})],
 [option('lance_watch','守勢架槍','精準反擊時間窗 +0.16 秒。',{window:.16}),option('lance_riposte','碎星反擊','精準反擊傷害 +35%。',{damage:1.35})]
 ]
};
for(const [job,rows] of Object.entries(EXTRA_EVOLUTIONS))evolutions[job].push(...rows);
export const evolutionLevel=i=>[5,7,9,11,14,18,22,26][i];
export const evolutionOptions=job=>job==='fenrir'?FENRIR_EVOLUTIONS:evolutions[job]||[];
export const evolutionUnlocked=(profile,job,i)=>Number.isInteger(i)&&!!evolutionOptions(job)[i]&&profile.level>=evolutionLevel(i)&&(i<4||kitLearned(profile,job,kitIds(job)[i]));
// Resolve by stable identity; unlearned, out-of-class or locked options never apply.
export function extraEvolutionMods(p,kind){const i=kitIds(p.job).indexOf(kind);return i>=4&&evolutionUnlocked(p.profile,p.job,i)?evolutionFor(p,i)?.mods||{}:{};}
export function evolutionFor(p,i){return (p.job==='fenrir'?FENRIR_EVOLUTIONS:evolutions[p.job])?.[i]?.find(o=>o.id===p.profile?.evolutions?.[i])||null;}
export const cardPowers={
 ...Object.fromEntries(Object.keys({...CHAPTER_FOUR_CARDS,...C5_CARDS,...C6_CARDS,...C7_CARDS,...C8_CARDS}).map(k=>[k,'滿星：提高卡片原屬性，無額外傷害觸發。'])),
 slime:'滿星：受重傷時自動獲得短暫護盾，每 16 秒一次。',
 wolf:'滿星：普攻附帶流血，每 5 秒一次。',
 spore:'滿星：擊殺魔物回復 8 MP。',
 wisp:'滿星：每次施放技能額外回復 3 MP。',
 sentry:'滿星：受重傷時自動獲得較長護盾，每 16 秒一次。',
 phantom:'滿星：暴擊時附加幻影傷害，每 4 秒一次。',
 forest_boss:'滿星：受重傷時自動獲得較長護盾，每 12 秒一次。',
 marsh_boss:'滿星：擊殺魔物回復 15 MP。',
 ruins_boss:'滿星：暴擊附加星晶爆發，每 4 秒一次。',
 temple_boss:'滿星：普攻附帶強化流血，每 5 秒一次。',
 shrine_boss:'滿星：受重傷時獲得狐火護盾，每 12 秒一次。',
 lava_lizard:'滿星：普攻附帶灼傷，每 5 秒一次。',
 ember:'滿星：擊殺魔物回復 12 MP。',
 volcano_boss:'滿星：普攻附帶強化灼傷，每 5 秒一次。',
 haunted:'滿星：受重傷時獲得護盾，每 16 秒一次。',
 mirror:'滿星：每次施放技能額外回復 5 MP。',
 castle_boss:'滿星：暴擊附帶幻鏡爆發，每 4 秒一次。',
 shadowbat:'滿星：暴擊附帶影翼傷害，每 4 秒一次。',
 locksentinel:'滿星：每次施放技能額外回復 6 MP。',
 moonprison_boss:'滿星：受重傷時獲得月鎖護盾，每 12 秒一次。',
 frost_wolf:'滿星：普攻附帶寒傷及 1.5 秒減速，每 5 秒一次。',
 ice_sprite:'滿星：每次施放技能額外回復 7 MP。',
 frost_boss:'滿星：受重傷時獲得 3.2 秒冰魄護盾，每 12 秒一次。',
 astrolabe:'滿星：擊殺魔物回復 18 MP。',
 star_knight:'滿星：受重傷時獲得護盾，每 16 秒一次。',
 astral_boss:'滿星：暴擊附帶星冕爆發，每 4 秒一次。',
 thornling:'滿星：普攻附帶荊棘流血，每 5 秒一次。',
 blight_sprite:'滿星：擊殺魔物回復 20 MP。',
 bloom_boss:'滿星：受重傷時獲得 3.2 秒花神護盾，每 12 秒一次。',
 ...CHAPTER_THREE_POWERS
};
export function activeCard(p,slot){const key=p.profile.cardSlots?.[slot];return p.profile.cards?.[key]?.rank===3&&p.profile.inventory.some(i=>i.id===p.profile.equipped[slot])?key:'';}
