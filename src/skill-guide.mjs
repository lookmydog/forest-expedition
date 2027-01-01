import {ELEMENTS,skillElement,basicElement,nativeStatusText,effectiveHitElement} from './native-elements.mjs';
import {fenrirChargeName} from './fenrir-wolf-form.mjs';
import {SUMMON_COMMAND_COST} from './summoner-command.mjs';
import {OTHER_COMBO_PREVIEWS,otherComboPreviewArena,tickOtherCombo,matchesComboEffect} from './combo-guide.mjs';
import {FOX_DOUBLE_POWER_COST} from './extra-evolutions.mjs';
import {classHasKit,kitRank,kitLearned,kitUnlock,defaultKit,kitSetTrial,kitUpgradeLabel} from './class-kits.mjs';
import {warriorRank,warriorSkillLearned,warriorSkillUnlock,WARRIOR_DEFAULT} from './warrior-kit.mjs';
// Read-only guide. Values come from the combat definitions, not a second skill table.
import {skills,skillCatalog,skillUpgradeStats,basicAttackInfo,createGame,addPlayer,freshProfile,step,setInput} from './engine.mjs';
import {evolutions,evolutionOptions,evolutionLevel,evolutionFor,evolutionUnlocked} from './builds.mjs';
import {SUMMONS} from './summoner.mjs';
import {talentTrees,talentState} from './talents.mjs';
export const GUIDE_JOBS={water:"水精靈",fenrir:'芬里爾',warrior:'劍士',mage:'法師',archer:'弓箭手',fox:'九尾狐',cat:'月影貓靈',flower:'森羅花神',summoner:'御靈召喚師',lancer:'長槍手'};
// Keep the public class tabs in progression order; the engine's key order is independent.
export const guideJobEntries=()=>Object.entries(GUIDE_JOBS).sort(([a],[b])=>(a==='water'?2:a==='fenrir'?1:0)-(b==='water'?2:b==='fenrir'?1:0));
export const JOB_GUIDES={
 water:"水紋控場、輔助與輸出；命中技能疊水紋，使用水龍引爆。",
 fenrir:"近戰追獵：裂爪造成流血，狼牙命中流血敵人可回血。命中與完美閃避累積獵意，滿100獸化。",
 warrior:'近戰破陣：先破甲再輸出，善用突進與格擋。',
 mage:'遠程法術：先熔印再火球、冰凍再雷擊；冰凍後改用火球可觸發霜炎裂變。',
 archer:'遠程走位：用陷阱控場，再以箭雨與三連矢攻擊。',
 fox:'命中與成功閃避累積妖力；滿 100 才能九尾解放。',
 cat:'普攻與前三招命中累積月印，基礎最多 3 層、維持 9 秒；破印消耗月印。',
 flower:'治癒自己及存活隊友；無法復活倒下的隊友。',
 lancer:'保持槍尖距離：普攻可穿刺最多三敵，100 距離外傷害 +20%。橫掃控場，退步回馬槍拉開距離，精準架槍反擊。',
 summoner:'最多同時兩隻夢靈；首次召喚，存活時同鍵施放專屬指令（消耗 MP）；召第三種替換最早的夢靈。無持續耗魔，存活者可跨房同行。'
};
const desc={
 fenrirClaw:['前方雙爪撕裂，最多四敵。','命中附加流血4秒。'],
 fenrirPounce:['向前撲擊，獸化可貫穿。','可被地形阻擋。'],
 fenrirBite:['單體咬擊，命中流血敵人回血。','基礎回血8%最大HP。'],
 fenrirTransform:['消耗100獵意，化身銀狼。','基礎7秒，移速+10%、攻速+20%、承傷降低。'],
 fenrirFang:['短程冰爪直線攻擊最多兩敵。','第二敵70%傷害。'],
 fenrirTornado:['緩慢追蹤230距離內最近可視敵人，目標死亡才換敵；無目標沿指定方向前進，不穿牆。半徑44，最多影響3個不同敵人；四次脈衝，每0.6秒造成傷害。普通怪緩速0.65秒，首領免疫緩速。不產生獵意、吸血或聯攜觸發。','2.4秒／最多四次命中'],
 fenrirMark:['單體刻痕，下一次裂爪或狼牙消耗。','4秒，附加12基礎傷害。'],
 fenrirSweep:['環身橫掃最多四敵。','普通怪緩速1秒。'],

 warriorRend:['前方最多三敵，附加流血及裂傷標記。先裂刃再破甲、旋風斬。','3 秒流血；裂傷基礎維持 4 秒，需實際命中。'],
 warriorBash:['前方最多三敵；成功中斷普通敵人的攻擊預警可取得反擊機會。首領不會被強行中斷。','反擊窗口基礎 4 秒。'],
 warriorRiposte:['基礎前方斬擊；精準格擋或盾擊中斷後增加 22 基礎傷害並消耗反擊機會。守護反震天賦改為範圍斬擊。','有條件的強化；不消耗額外 MP。'],
 warriorRally:['腳下建立戰意領域，站在範圍內承傷降低 10%（受全域減傷上限限制）；離開即不生效。','基礎持續 4 秒，技能強化延長時間。'],
 lanceThrust:['直線穿刺，命中最多四敵，牆壁阻擋。','射程 205。'],
 lanceSweep:['環身橫掃，減速敵人並中斷普通敵人攻擊。','減速 2 秒；普通敵人短暫停滯。'],
 lanceRetreat:['向前刺擊最多三敵，接著向後撤步，可被牆擋住。','後撤 100，免傷 0.33 秒。'],
 lanceParry:['架槍後首個命中可精準格擋並反擊 175 距離內的可視攻擊者。','反擊時間窗 0.32 秒；護盾基礎 1.6 秒。'],
 spin:['自身周圍旋斬，適合清怪。裂刃標記後再破甲，可觸發裂傷連攜；習得終極天賦裂風斬時衍生強化技能。','施放時短暫免傷 0.35 秒。'],
 charge:['朝目標連續衝鋒，撞牆會停止，落點造成傷害。','移動期間短暫免傷；基礎最大距離 150。'],
 break:['向前方範圍斬擊，使敵人承受傷害增加 15%（與狐魅同類不疊加）。','破甲基礎 5 秒。'],
 guard:['施加減傷護盾；普通敵方攻擊傷害減至 25%。','護盾基礎 2.6 秒，共用 3.5 秒預算（部分地形另計）。'],
 fire:['朝目標發射火球，命中或飛至終點後範圍爆炸。優先引爆本人熔印；若無熔印，則可引爆本人最近 2.5 秒的冰印觸發霜炎裂變：消耗普通敵人的凍結、蒸氣致盲至多三敵 1.2 秒，獨立冷卻 8 秒；不追加傷害，首領不觸發、不消耗其凍結。不與同一熔印或冰雷連攜疊加。','單次爆炸，可衍生融合技。'],
 ice:['在目標範圍內造成冰霜傷害與凍結。','基礎凍結 2.5 秒。'],
 lightning:['目標範圍落雷；若敵人已凍結，額外增加 24 基礎傷害並解除凍結。','冰雷連攜。'],
 triple:['連續射出三支箭，每支分配總基礎傷害；貫穿矢進化每支可命中最多三敵，依序 100%、90%、80%。','基礎射程 460。'],
 rain:['向指定地點落下箭雨，延遲後造成範圍傷害。','不是持續傷害；約 0.28 秒後落下。'],
 trap:['在腳下布置陷阱，敵人靠近時引爆。','最多存在 9 秒，命中減速 3 秒。'],
 backshot:['射箭同時向後跳躍，拉開距離。','基礎後跳 100、免傷 0.3 秒。'],
 foxOrbit:['召出三團追敵狐火，逐次追蹤爆炸。','狐火最多存在 7 秒。'],
 foxClone:['向指定方向穿行 115 單位，原地留下楓印；同鍵在窗口內返回，最遠 230 單位。不攻擊、不誘敵、不跨牆；第一段保留短暫免傷，第二段不新增免傷且不耗 MP、不重置冷卻。','抵達後 2 秒折返窗口，九尾解放延長 0.5 秒。'],
 foxCharm:['魅惑最多兩隻普通敵人互攻（至少留一個目標）；對首領改為易傷 15%（與破甲同類不疊加）。','魅惑 3.5 秒；首領易傷 5 秒。初次傷害為基礎值 ×0.6。'],
 foxRelease:['消耗 100 妖力，縮短前三招冷卻至最低再施放時間，並強化狐火、幻影與魅惑。混搭未裝齊前三招時，狐火強化較小；原四招配置維持原強化。','基礎解放 9 秒。'],
 moonBlade:['發射貫穿月刃，命中累積月印。','基礎射程 325。'],
 moonStep:['向前疾步，沿路斬擊敵人並疊兩層月印。','最大距離 170，疾步免傷。'],
 moonField:['指定區域脈衝傷害並減速敵人，自己站在圈內獲得護盾。','基礎 4.5 秒，每秒脈衝一次。'],
 moonBurst:['引爆自己周圍的月印，前 3 層每層追加 18 基礎傷害，其後收益遞減；回復 2 MP／層。','月印基礎附傷上限 75；回魔受共同返還預算限制。'],
 vineBolt:['射出藤刺，命中造成傷害並減速。','基礎射程 370，減速 1.5 秒。'],
 healBloom:['優先找附近生命比例最低的存活隊友，在其周圍治癒隊友；單人自補。','單次治癒。'],
 bloomField:['花陣持續治癒圈內存活隊友，同時傷害並減速敵人。','基礎 5 秒，每秒脈衝一次。'],
 bloomBurst:['以自身為中心釋放花神脈衝，傷害敵人並治癒隊友。','單次脈衝。'],
 summonWolf:['幻夢狼獨立追擊及近戰撕咬；存活時同鍵消耗 8 MP 指令突襲指定敵人。','存活直到死亡或被替換。'],
 summonBird:['星羽靈鳥遠程發射羽刃，會被牆阻擋；存活時同鍵消耗 10 MP 指令貫穿最多三敵，依序 100%／70%／50%。','存活直到死亡或被替換。'],
 summonGolem:['高血量樹靈嘲諷附近普通魔物；存活時同鍵消耗 12 MP 指令震地，半徑 85、至多三個額外目標、可打斷普通敵人。首領不受打斷。','存活直到死亡或被替換；基礎嘲諷半徑 170。'],
 summonResonance:['至少一隻存活夢靈才可施放，集火目標並加速攻擊。','基礎 5 秒、加速受攻速預算限制。']
};
const basics={water:"普攻水靈彈，0 MP。長按1秒凝露彈（150%傷害＋水紋）；2秒流泉彈（180%＋水紋，留下2秒加速水流），共用5秒冷卻。",lancer:'立即直線刺擊最多三敵，不阻礙走路。距離 100 以上傷害 +20%。',warrior:'近戰斬擊，命中前方最多四個敵人。設定啟用兩段蓄力時，長按滿 1 秒放開發射銀色劍氣，滿 2 秒發射金色劍氣並擊退普通可移動敵人，首領免疫。',mage:'發射藍紫色靈力彈，基礎射程 335，命中單一敵人，不消耗 MP。',archer:'遠程射箭，不消耗 MP；貫穿訓練每級多一敵，最多三敵，依序 100%、85%、65%，後續命中不重複觸發普攻附加效果。長按 1 秒破風重矢：單體，普通可移動怪減速 0.6 秒，首領免疫。長按 2 秒貫星箭：最多四敵，100%、60%、35%、20%，總傷害有蓄力預算上限。均不觸發精準狙擊或風矢穿行的專屬聯攜。',fox:'遠程狐火命中累積妖力。啟用兩段蓄力：1 秒幻影誘敵、2 秒幻影爆裂，最多一個，持續 3 秒，僅誘引普通怪；二段到期爆炸最多三敵，不觸發額外妖力、天賦、裝備或連攜。幻影有獨立 4.5 秒間隔；未就緒則放開時為普通狐火。',cat:'近戰斬擊，命中疊 1 層月印。啟用兩段蓄力：1 秒凝月刃（前方 175 距離、單體 150% 普攻傷害）；2 秒月痕散華（前方 90 度、160 距離、最多三敵各 100% 普攻傷害）。實際命中每敵只疊 1 層本人月印，不消耗 MP、不額外觸發裝備卡片、暴擊疊印或技能連攜。可移動，閃避及技能取消蓄力。',flower:'遠程魔彈，不消耗 MP。啟用蓄力：1 秒花露追靈，追蹤 280 距離內生命比例最低的受傷存活角色，恢復 2% 最大 HP；2 秒花露綻放，抵達後 85 半徑最多三名存活受傷角色各恢復 3%。單人自補。共用 6 秒冷卻，戰鬥中限定，同時最多一顆；不傷害敵人、不消耗 MP，不附帶護盾、淨化、回魔、復活、額外治療倍率及聯攜。冷卻中或沒有有效目標時放開為原普攻。',summoner:'紫金夢靈彈命中留下 5 秒夢印。啟用兩段蓄力後，1 秒夢靈砲擊召喚獨眼蝙蝠 3 秒，最多三發單體靈彈；2 秒夢靈貫星改為兩次直線貫穿光束，最多三敵（100%、40%、20%）。不占原兩隻夢靈名額，蝙蝠最多一隻，新召喚取代舊的；無 MP 或聯攜、共鳴加成。'};
const round=n=>Math.round(n*100)/100;
export function guideEntry(job,index,profile=freshProfile()){
 if(!skills[job]||!Number.isInteger(index)||index< -1||index>=skillCatalog(job).length)return null;
 if(index===-1){const a=basicAttackInfo(job);return {element:ELEMENTS[basicElement(job)],effectiveElement:ELEMENTS[effectiveHitElement({job,profile},'attack')],elementEffect:nativeStatusText(job,'attack'),chargeElements:[1,2].map(t=>({element:ELEMENTS[basicElement(job,t)],effectiveElement:ELEMENTS[effectiveHitElement({job,profile},'attack',{elementChargeTier:t})],effect:nativeStatusText(job,'attack',t)})),name:job==='summoner'?'夢靈彈':job==='mage'?'靈力彈':'普攻',kind:'attack',icon:'✦',cost:'0 MP',cd:a.cd+' 秒',damage:a.damage+'（每次命中基礎值）',duration:'單次攻擊',description:basics[job],upgrade:'普通攻擊不使用技能強化點數。',range:a.range,level:'—',evolutions:[]};}
 const s=skillCatalog(job)[index],rank=skillUpgradeStats(kitRank(profile,job,index)),evo=evolutionUnlocked(profile,job,index)?evolutionFor({job,profile},index):null,pet=SUMMONS[s.kind];
 let [description,duration]=desc[s.kind]||[s.description,'單次命中或有條件的持續效果'];
 if(s.kind==='dreamDeploy'){description+=' 基礎部署距離 380，守陣半徑 '+(72+8*(rank.level-1)+(evo?.mods?.r||0))+'。';duration='到場後 3 秒（可由天賦延長）';}
 if(s.kind==='dreamProtect'){description+=' 可選擇距本人 420 以內且視線可達的夢靈。';duration='基礎 3 秒／一次；超時失效';}
 if(s.kind==='dreamBurst')description+=' 基礎半徑 115；由實際命中消耗夢印。';
if(classHasKit(job)&&index>=4)description+=' 習得條件：'+kitUnlock(job,s.kind)+(kitLearned(profile,job,s.kind)?'（已習得）':'（未習得，可試看）');if(job==='warrior'&&s.kind==='guard'){description+=' 區網合作中同時嘲諷 260 距離內可視敵人（含首領）4 秒。';}let damage=s.damage?String(s.damage):'無基礎傷害';
 if(s.kind==='triple')damage+='（三箭合計，皆命中時）';
 else if(s.kind==='summonResonance')damage=s.damage+'%（召喚獸傷害增益）';
 else if(pet)damage=pet.damage+'（每次攻擊基礎值）';
 else if(['moonField','bloomField'].includes(s.kind))damage+='（每次脈衝）'+(s.heal?'；治癒 '+round(s.heal*100)+'% 最大 HP／秒':'');
 else if(s.kind==='fenrirTornado')damage+='（每次脈衝，最多4次；每敵合計48）';
 else if(s.kind==='foxOrbit')damage+='（每團狐火）';
 else if(s.kind==='foxCharm')damage+='（魅惑基礎係數；初傷 ×0.6）';
 else if(s.heal)damage=(s.damage?damage+'；':'')+'治癒 '+round(s.heal*100)+'% 最大 HP'+(s.kind==='bloomField'?'／秒':'');
 if(index>=4&&evo)description+=' 目前進化：'+evo.name+'（'+evo.desc+'）'+(s.kind==='foxDouble'?'；實際消耗 '+(FOX_DOUBLE_POWER_COST+(evo.mods.powerCost||0))+' 妖力。':'');
 let upgrade='目前 Lv.'+rank.level+'：'+(kitUpgradeLabel(s.kind,rank.level-1)||'傷害 +'+rank.damagePercent+'%');
 if(s.kind==='warriorRally')upgrade='目前 Lv.'+rank.level+'：戰意領域延長 '+round(rank.guardBonus)+' 秒';else if(s.kind==='guard')upgrade='目前 Lv.'+rank.level+'：護盾時間 '+round(2.6+rank.guardBonus)+' 秒（基礎＋強化）';
 else if(s.kind==='lanceParry')upgrade='目前 Lv.'+rank.level+'：反擊傷害 +'+rank.damagePercent+'%、護盾 '+round(1.6+rank.guardBonus)+' 秒';
 else if(s.kind==='foxRelease')upgrade='目前 Lv.'+rank.level+'：解放時間 '+round(9+rank.damagePercent/32)+' 秒（基礎＋強化）';
 else if(pet)upgrade='目前 Lv.'+rank.level+'：新召喚傷害 +'+rank.damagePercent+'%、HP +'+round(rank.damagePercent/2)+'%';
 else if(s.kind==='summonResonance')upgrade='目前 Lv.'+rank.level+'：增傷 '+round(s.damage*rank.damageMultiplier)+'%（基礎＋強化）';
 else if(s.heal)upgrade='目前 Lv.'+rank.level+'：'+(s.damage?'傷害與':'')+'治癒量 +'+rank.damagePercent+'%';
 return {element:ELEMENTS[skillElement(job,s.kind)],effectiveElement:ELEMENTS[effectiveHitElement({job,profile},s.kind)],elementEffect:nativeStatusText(job,s.kind),name:s.name,kind:s.kind,icon:s.icon,cost:s.kind==='fenrirTransform'?'100 獵意':s.kind==='foxRelease'?'100 妖力':s.kind==='foxDouble'?FOX_DOUBLE_POWER_COST+' 妖力':s.cost+' MP',cd:s.cd+' 秒',damage,duration,description,upgrade,range:s.r,level:'Lv.'+rank.level+'/4',pet:pet?{hp:pet.hp,range:pet.range,interval:pet.interval,commandCost:SUMMON_COMMAND_COST[s.kind]}:null,evolutions:(evolutionOptions(job)[index]||[]).map(o=>({...o,active:o.id===evo?.id,unlocks:evolutionLevel(index),available:evolutionUnlocked(profile,job,index)}))};
}
// Actual engine, separate in-memory Lv.1 sandbox. No calls to storage, server or reward UI.
export function skillPreviewArena(job,index,profile=freshProfile()){
 const entry=guideEntry(job,index);if(!entry)return null;
 const g=createGame('forest',false,true,()=>.1),p=addPlayer(g,'guide',job,job==='water'?{...profile,waterUnlocked:true}:job==='fenrir'?{...profile,fenrirUnlocked:true}:profile);step(g,.05);g.walls=[];g.terrain=null;g.discoveryPlan=null;
 p.x=390;p.y=320;p.facing=0;p.mp=p.maxMp;p.hp=Math.round(p.maxHp*.55);
 const kind=entry.kind,near=['warriorRend','warriorBash','warriorRiposte','warriorRally','spin','break','guard','moonBurst','bloomBurst','bloomField','trap','foxClone'].includes(kind)||job==='fenrir'||kind==='attack'&&['warrior','cat','lancer'].includes(job);
 const e=g.enemies[0];Object.assign(e,{x:kind==='fenrirTornado'?478:kind==='trap'?540:kind==='lanceSweep'||kind==='lanceRetreat'||kind==='lanceParry'?500:near?455:580,y:320,hp:100000,maxHp:100000,cd:999,frozen:999});g.enemies=[e];
 if(kind==='foxCharm'){const other={...e,id:'guide-other',x:620,y:370};g.enemies.push(other);}
 if(kind==='warriorBash'){e.frozen=0;e.telegraph={remaining:1,x:p.x,y:p.y,radius:90,pattern:'突襲'};}
 if(kind==='warriorRiposte')p.warriorCounterUntil=g.time+4;
 if(classHasKit(job)&&index>=4)kitSetTrial(p,[kind,...defaultKit(job).slice(0,3)]);
 if(kind==='lanceParry'){e.frozen=0;e.cd=999;e.telegraph={remaining:.36,x:p.x,y:p.y,radius:90,pattern:'突襲'};}
 if(kind==='moonBurst'){e.moonMarks=3;e.moonOwner=p.id;e.moonMarkTime=9;}
 if(kind==='foxRelease'||kind==='foxDouble')p.foxPower=100;if(kind==='fenrirTransform')p.fenrirPower=100;if(kind==='fenrirBite')e.fenrirBleed={owner:p.id,damage:1,remaining:4,tick:.8};
 if(['moonTwin','moonReturn','moonReap','foxTail','snipe'].includes(kind)){e.x=kind==='snipe'?680:455;if(kind==='moonReap'){e.moonOwner=p.id;e.moonMarks=3;e.moonMarkTime=9;}}
 if(['dreamDeploy','dreamSwap','dreamProtect'].includes(kind)){kitSetTrial(p,[kind,'summonWolf','summonBird','summonGolem']);setInput(g,p.id,{action:'skill1',aimX:e.x,aimY:e.y});step(g,.05);p.mp=p.maxMp;g.fx=[];}
 if(kind==='waterLotus')p.terrainSlow=3;if(kind==='waterShield'){e.frozen=0;e.x=p.x+45;e.telegraph={remaining:.55,total:.55,x:p.x,y:p.y,radius:80,pattern:'突襲'};}if(kind==='pureDew')p.terrainSlow=3;
 if(kind==='summonResonance'){for(const a of ['skill','skill1']){setInput(g,p.id,{action:a,aimX:e.x,aimY:e.y});step(g,.05);}p.mp=p.maxMp;g.fx=[];}
 const action=index<0?'attack':index===0||classHasKit(job)&&index>=4?'skill':'skill'+index;
 return {g,p,e,action,kind,started:false,elapsed:0,duration:job==='water'?6:SUMMONS[kind]?10.6:kind==='eagleFocus'?7.2:kind==='foxRelease'?9.6:kind==='foxOrbit'?7.5:['foxClone','moonField','bloomField','summonWolf','summonBird','summonGolem','summonResonance'].includes(kind)?6:kind==='fenrirTornado'?3.2:kind==='warriorRally'?4.8:['foxDouble','iceWall','thornSeed','thornVolley','spiritBloom','dreamDeploy','dreamProtect'].includes(kind)?6.3:kind==='trap'?3:2.7};
}
export function waterChargePreview(index,tier=0){const d=skillPreviewArena('water',index);if(d&&tier&&index===-1){d.chargeTier=tier;d.duration=tier===2?4.8:3.8;d.chargeName=tier===1?'凝露彈':'流泉彈';}return d;}
export function fenrirWolfPreview(index,wolf=false,tier=0){
 const d=skillPreviewArena('fenrir',index,{...freshProfile(),level:60,fenrirUnlocked:true});
 if(!d)return null;
 if(wolf&&index!==3){d.p.fenrirForm=7;d.p.fenrirFormMax=7;}
 if(tier&&index===-1){d.chargeTier=tier;d.duration=tier===2?4.35:3.35;d.chargeName=fenrirChargeName(tier,wolf);d.e.x=d.p.x+(tier===2?106:65);}
 return d;
}
// Read-only archer evolution demos. Use the unlock level and a disposable
// profile; never equip or apply points to the player's real character.
export function archerEvolutionPreview(index,id){
 const option=evolutions.archer[index]?.find(o=>o.id===id);if(!option)return null;
 const profile=freshProfile();profile.level=evolutionLevel(index);profile.points=profile.level-1;
 profile.clears={forest:1,marsh:1,ruins:1,temple:1};profile.evolutions=Array(8).fill('');profile.evolutions[index]=option.id;
 const demo=skillPreviewArena('archer',index,profile);demo.evolution=option.name;
 if(index===0||index===2)demo.duration=Math.max(demo.duration,4.4);
 return demo;
}
// Each guide combo executes actual active skills, using a disposable profile.
// A maxed branch is supplied only for named Lv45 capstones (never player saves).
export const MAGE_COMBO_PREVIEWS=Object.freeze([
 {id:'ignition',name:'熔印引爆',steps:['magmaMark','fire'],effect:'mageMagmaIgnition',condition:'熔火印記實際命中，印記有效期間火球命中同一敵人。',result:'消耗印記，追加 16 基礎傷害。'},
 {id:'phoenix',name:'鳳凰爆炎',steps:['magmaMark','fire'],effect:'magePhoenixFlare',branch:0,talent:'m_kit_phoenix',condition:'熔火印記命中後火球命中同一敵人。',result:'鳳凰爆炎額外附傷，熔印總附傷至多 28。'},
 {id:'frostFlame',name:'霜炎裂變',steps:['ice','fire'],effect:'mageFrostFlame',fusion:true,condition:'冰凍命中普通敵人後 2.5 秒內火球命中，無熔印。',result:'消耗凍結；最多三敵致盲 1.2 秒，獨立冷卻 8 秒，不追加傷害、不對首領生效。'},
 {id:'iceLightning',name:'冰雷連攜',steps:['ice','lightning'],effect:'mageIceLightning',condition:'雷擊命中仍處於冰凍狀態的敵人。',result:'消耗冰凍，追加 24 基礎傷害（天賦可改變）。'},
 {id:'storm',name:'霜雷風暴',steps:['iceWall','ice','lightning'],effect:'mageFrostStorm',branch:1,talent:'m_kit_storm',condition:'冰牆命中後冰凍、雷擊命中同一敵人。',result:'額外冰爆最多三敵，每敵 8 基礎傷害，一次。'},
 {id:'starGate',name:'星門',steps:['guard','starShift','fire'],effect:'mageStarGate',branch:2,talent:'m_kit_gate',condition:'護盾後星移成功，4 秒內主動法術實際命中。',result:'返還 4 MP 一次，受共同回魔預算限制。'}
]);
export function mageComboPreviewArena(id){
 const combo=MAGE_COMBO_PREVIEWS.find(x=>x.id===id);if(!combo)return null;
 const profile=freshProfile();
 if(combo.branch!==undefined){
  profile.level=60;profile.points=59;
  for(const node of talentTrees.mage[combo.branch].nodes)while(talentState(profile,'mage',node.id).canBuy){profile.talents[node.id]=(profile.talents[node.id]||0)+1;profile.points--;}
 }
 const d=skillPreviewArena('mage',0,profile),loadout=[...new Set([...combo.steps,...defaultKit('mage')])].slice(0,4);
 kitSetTrial(d.p,loadout);d.e.frozen=0;d.e.trainingDummy=true;d.e.x=565;
 d.combo=combo;d.duration=4.25;d.sequence=combo.steps.map((kind,i)=>({at:.2+i*.75,kind,action:loadout.indexOf(kind)?'skill'+loadout.indexOf(kind):'skill'}));d.nextCast=0;return d;
}
export function comboPreviews(job){return job==='mage'?MAGE_COMBO_PREVIEWS:OTHER_COMBO_PREVIEWS[job]||[];}
export function comboPreviewArena(job,id){return job==='mage'?mageComboPreviewArena(id):otherComboPreviewArena(job,id);}
export function tickSkillPreview(d,dt){
 if(!d||d.elapsed>=d.duration)return false;
 const delta=Math.min(.05,Math.max(0,dt));d.elapsed+=delta;
 if(d.chargeTier){let input={};if(!d.started&&d.elapsed>=.20){d.started=true;input={action:'basicStart'};}else if(d.started&&!d.released&&d.elapsed>=.25+d.chargeTier){d.released=true;input={action:'basicRelease',aimX:d.e.x,aimY:d.e.y};}setInput(d.g,d.p.id,input);step(d.g,delta);setInput(d.g,d.p.id,{});return d.elapsed<d.duration;}
 if(d.sequence&&d.p.job!=='mage'){tickOtherCombo(d,delta);return d.elapsed<d.duration;}
 if(d.sequence){const action=d.sequence[d.nextCast];if(action&&d.elapsed>=action.at){d.started=true;d.nextCast++;setInput(d.g,d.p.id,{action:action.action,aimX:action.kind==='starShift'?d.p.x+80:d.e.x,aimY:action.kind==='starShift'?d.p.y-55:d.e.y});}step(d.g,delta);setInput(d.g,d.p.id,{});if(d.combo&&d.g.fx.some(f=>matchesComboEffect(d.combo,f)))d.triggered=true;return d.elapsed<d.duration;}
 if(!d.started&&d.elapsed>=.2){d.started=true;setInput(d.g,d.p.id,{action:d.action,aimX:['healBloom','bloomField'].includes(d.kind)?d.p.x:d.e.x,aimY:d.e.y});}
 if(d.kind==='foxClone'&&d.started&&!d.foldShown&&d.elapsed>1.2&&d.p.foxFold?.until>d.g.time){d.foldShown=true;setInput(d.g,d.p.id,{action:d.action});}
 if(SUMMONS[d.kind]&&d.started&&!d.commandShown&&d.elapsed>1&&d.p.summons?.some(s=>s.summonKind===d.kind&&s.hp>0)&&d.p.cooldowns[d.action]<=0&&!(d.p.skillFloorUntil?.[d.action]>d.g.time)){
  d.commandShown=true;setInput(d.g,d.p.id,{action:d.action,aimX:d.e.x,aimY:d.e.y});
 }
 if(d.kind==='dreamProtect'&&d.p.kitProtect&&!d.protectShown&&d.elapsed>=1){
  d.protectShown=true;Object.assign(d.e,{trainingDummy:false,frozen:0,cd:999,telegraph:{remaining:.5,total:.5,x:d.p.x,y:d.p.y,radius:55,pattern:'突襲'}});
 }
 if(d.kind==='trap'&&d.elapsed>=1.2&&d.p.traps.length)d.e.x=d.p.x+52;
 step(d.g,delta);setInput(d.g,d.p.id,{});
 return d.elapsed<d.duration;
}
