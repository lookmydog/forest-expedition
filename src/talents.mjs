import {CLASS_TALENTS,kitExtraSpent,kitEnabled} from './class-kits.mjs';
import {warriorExtraSpent,warriorKitEnabled} from './warrior-kit.mjs';
import {WATER_TALENTS} from './water-spirit.mjs';
import {FENRIR_TALENT_TREES} from './fenrir.mjs';
// Three linked branches. One point per rank, 57 possible talent ranks per class.
import {extendTalentTrees} from "./advanced-talents.mjs";
export const TALENT_UNLOCK=5;
export const MAX_LEVEL=60;
const n=(id,name,description,max,perRank,unit,requires=null,sign='+')=>({id,name,description,max,perRank,unit,requires,sign});
const branch=(id,name,icon,description,nodes)=>({id,name,icon,description,nodes});
export const talentTrees={
 warrior:[
  branch('blade','劍鋒之道','⚔','普攻、旋斬、破陣傷害。',[
   n('w_edge','鋒刃精進','普攻基礎傷害提高',3,6,'%'),
   n('w_whirl','旋風熟練','旋風斬基礎傷害提高',2,8,'%','w_edge'),
   n('w_breaker','破陣威勢','突進與破甲基礎傷害提高',2,10,'%','w_whirl')]),
  branch('shield','守護之道','🛡','承傷、格擋與反擊。',[
   n('w_armor','堅韌護甲','承受傷害降低',3,3,'%',null,'−'),
   n('w_guard','盾牆持續','格擋維持時間延長',2,.35,' 秒','w_armor'),
   n('w_counter','格擋反擊','格擋中受敵人直接攻擊，反擊 145 距離內的攻擊者（2 秒冷卻）',2,16,' 基礎傷害','w_guard')]),
  branch('charge','疾行之道','✦','閃避、速度、突進。',[
   n('w_dodge','輕捷步伐','閃避冷卻縮短',3,6,'%',null,'−'),
   n('w_speed','追擊步法','移動速度提高',2,4,'%','w_dodge'),
   n('w_charge','勢如破竹','突進最大與額外距離延長',2,18,' 距離','w_speed')])],
 mage:[
  branch('fire','星火之道','🔥','火球傷害與爆炸範圍。',[
   n('m_fire','火焰精通','火球基礎傷害提高',3,7,'%'),
   n('m_blast','爆炎擴散','火球爆炸半徑提高',2,12,' 距離','m_fire'),
   n('m_inferno','焰心聚能','火球冷卻縮短',2,8,'%','m_blast','−')]),
  branch('frost','霜雷之道','❄','冰凍與元素連攜。',[
   n('m_ice','凝霜','冰凍持續時間延長',3,.25,' 秒'),
   n('m_storm','雷霆共鳴','雷擊命中冰凍敵人時額外基礎傷害',2,10,' 傷害','m_ice'),
   n('m_chain','雷光迴響','雷擊向附近敵人額外連鎖（最多額外 5 名）',2,1,' 名','m_storm')]),
  branch('mana','秘法之道','◈','魔力續航、施法與護盾。',[
   n('m_regen','魔力循環','每秒 MP 回復提高',3,1,' MP/秒'),
   n('m_cooldown','迅捷施法','主動技能冷卻縮短（不含普攻與閃避）',2,5,'%','m_regen','−'),
   n('m_guard','星光結界','魔法護盾持續時間延長',2,.4,' 秒','m_cooldown')])],
 archer:[
  branch('mark','神射之道','➶','普攻傷害、暴擊與貫穿。',[
   n('a_aim','精準射擊','普攻基礎傷害提高',3,6,'%'),
   n('a_crit','銳眼','暴擊機率提高',2,3,'%','a_aim'),
   n('a_pierce','貫穿訓練','普通箭矢額外貫穿敵人（最多三敵，依序 100%、85%、65%）',2,1,' 名','a_crit')]),
  branch('wind','疾風之道','↶','閃避、移動、後跳。',[
   n('a_dodge','踏風','閃避冷卻縮短',3,6,'%',null,'−'),
   n('a_speed','疾行術','移動速度提高',2,4,'%','a_dodge'),
   n('a_back','迴風射擊','後跳射擊退後距離延長',2,20,' 距離','a_speed')]),
  branch('trap','狩獵之道','✥','陷阱、箭雨與凍結。',[
   n('a_trap','陷阱佈置','陷阱半徑提高',3,8,' 距離'),
   n('a_rain','箭雨猛攻','箭雨基礎傷害提高',2,10,'%','a_trap'),
   n('a_bind','定身羅網','陷阱凍結時間延長（首領免疫額外凍結）',2,.35,' 秒','a_rain')])],
 fox:[
  branch('foxfire','狐火之道','🔥','靈火普攻、狐火傷害與範圍。',[
   n('f_bolt','靈火精通','普攻基礎傷害提高',3,6,'%'),
   n('f_fire','灼魂之焰','狐火追魂基礎傷害提高',2,9,'%','f_bolt'),
   n('f_blast','九尾炎華','狐火爆炸半徑提高',2,12,' 距離','f_fire')]),
  branch('moon','月華之道','☾','魔力續航、承傷與九尾解放。',[
   n('f_regen','月露凝神','每秒 MP 回復提高',3,1,' MP/秒'),
   n('f_ward','月之庇佑','承受傷害降低',2,4,'%','f_regen','−'),
   n('f_guard','月華流轉','九尾解放持續時間延長',2,.45,' 秒','f_ward')]),
  branch('maple','楓影之道','🍁','閃避、移速、退步。',[
   n('f_dodge','楓葉輕步','閃避冷卻縮短',3,6,'%',null,'−'),
   n('f_speed','流風狐影','移動速度提高',2,4,'%','f_dodge'),
   n('f_back','九尾飛躍','狐影折返第一段位移距離延長',2,20,' 距離','f_speed')])],
 cat:[
  branch('crescent','月刃之道','☾','普攻、月刃與破印傷害。',[
   n('c_edge','銀刃熟練','普攻基礎傷害提高',3,6,'%'),
   n('c_blade','弦月利刃','月刃傷害提高',2,10,'%','c_edge'),
   n('c_burst','月蝕共鳴','破印傷害提高',2,12,'%','c_blade')]),
  branch('sanctuary','月華之道','◉','魔力、護佑與結界。',[
   n('c_regen','月露','每秒 MP 回復提高',3,1,' MP/秒'),
   n('c_ward','月紗','承受傷害降低',2,4,'%','c_regen','−'),
   n('c_field','銀華擴散','結界半徑提高',2,14,' 距離','c_ward')]),
  branch('shadow','月影之道','✦','閃避、移速及疾步。',[
   n('c_dodge','無聲貓步','閃避冷卻縮短',3,6,'%',null,'−'),
   n('c_speed','踏月','移動速度提高',2,4,'%','c_dodge'),
   n('c_step','影舞','疾步最大距離延長',2,20,' 距離','c_speed')])],
 flower:[
  branch('healing','花神治癒','✚','團隊治癒、急救和復原。',[
   n('b_heal','春芽滋養','森羅治癒額外回復最大 HP 百分點',3,2,'% HP'),
   n('b_reach','暖風花雨','森羅治癒回復範圍提高',2,15,' 距離','b_heal'),
   n('b_recover','花息回環','森羅治癒冷卻縮短',2,.45,' 秒','b_reach','−')]),
  branch('thorn','荊棘守護','❀','藤刺、攻擊和束縛。',[
   n('b_edge','花露靈彈','普攻基礎傷害提高',3,6,'%'),
   n('b_thorn','藤刺生長','花藤飛刺基礎傷害提高',2,10,'%','b_edge'),
   n('b_root','藤根束縛','花藤飛刺減速延長',2,.5,' 秒','b_thorn')]),
  branch('bloom','森羅結界','❁','結界、魔力與團隊守護。',[
   n('b_regen','花靈凝神','每秒 MP 回復提高',3,1,' MP/秒'),
   n('b_fieldsize','繁花擴散','百花結界半徑提高',2,12,' 距離','b_regen'),
   n('b_fieldlife','花期延續','百花結界持續時間延長',2,.5,' 秒','b_fieldsize')])],
 summoner:[
  branch('dreambeast','夢獸之道','狼','幻夢狼傷害、耐久、追擊。',[
   n('s_wolfdamage','夢牙精進','幻夢狼基礎傷害提高',3,7,'%'),n('s_wolfhp','夢獸強韌','幻夢狼最大 HP 提高',2,8,'%','s_wolfdamage'),n('s_wolfspeed','幻影追獵','幻夢狼速度提高',2,5,'%','s_wolfhp')]),
  branch('dreamstar','星羽之道','✦','本體夢火與星羽射擊。',[
   n('s_lantern','夢燈精通','本體普攻基礎傷害提高',3,6,'%'),n('s_birddmg','星羽銳化','星羽靈鳥基礎傷害提高',2,8,'%','s_lantern'),n('s_regen','夢息回流','每秒 MP 回復提高',2,1,' MP/秒','s_birddmg')]),
  branch('dreamguard','古森之道','♜','樹靈防禦與召喚共鳴。',[
   n('s_golemhp','古根茁壯','古森樹靈最大 HP 提高',3,8,'%'),n('s_golemguard','樹皮護甲','樹靈承受傷害降低',2,5,'%','s_golemhp','−'),n('s_resonance','百靈延續','百靈共鳴持續時間延長',2,.5,' 秒','s_golemguard')])],
 lancer:[
 branch('lancetip','槍尖之道','➤','穿刺、槍尖距離與輸出。',[n('l_edge','青鋒','普攻基礎傷害提高',3,6,'%'),n('l_thrust','破風刺','穿刺傷害提高',2,10,'%','l_edge'),n('l_reach','槍勢延伸','穿刺距離延長',2,15,' 距離','l_thrust')]),
 branch('lanceguard','架槍之道','⛨','守勢、反擊與護盾。',[n('l_armor','鎏銀甲','承傷降低',3,3,'%',null,'−'),n('l_guard','持槍守勢','架槍護盾時間延長',2,.3,' 秒','l_armor'),n('l_counter','回鋒','精準反擊傷害提高',2,12,'%','l_guard')]),
 branch('lancefoot','步法之道','↶','閃避、橫掃與後撤。',[n('l_dodge','輕步','閃避冷卻縮短',3,6,'%',null,'−'),n('l_speed','疾風步','移速提高',2,4,'%','l_dodge'),n('l_back','退槍','回馬槍後撤距離延長',2,16,' 距離','l_speed')])]
};
extendTalentTrees(talentTrees);
talentTrees.fenrir=FENRIR_TALENT_TREES;talentTrees.water=WATER_TALENTS;
// Three additional nodes per path; a player may select only ONE keystone.
// 30 nodes, 72 possible ranks, but 59 total shared points at level cap.
const kitNodes=[
 [{id:'w_kit_bleed',name:'裂刃精通',description:'裂刃標記有效時間延長',max:2,perRank:.5,unit:' 秒',requires:'w_rend',level:15},
  {id:'w_kit_wound',name:'乘隙追擊',description:'旋風斬消耗已破甲裂傷標記時增加附傷（一次）',max:2,perRank:3,unit:' 傷害',requires:'w_kit_bleed',level:30},
  {id:'w_kit_blade',name:'裂風斬',description:'裂刃 → 破甲 → 旋風斬，衍生裂風斬額外附傷 +6（總附傷至多 18）',max:1,perRank:1,unit:' 次',requires:'w_kit_wound',requiresAlso:'w_swordstorm',level:45,choiceGroup:'warrior-keystone'}],
 [{id:'w_kit_bash',name:'盾擊精通',description:'精準格擋／盾擊中斷提供的反擊機會延長',max:2,perRank:.25,unit:' 秒',requires:'w_bulwark',level:15},
  {id:'w_kit_riposte',name:'反擊準備',description:'成功強化反擊命中後縮短盾擊冷卻',max:2,perRank:.3,unit:' 秒',requires:'w_kit_bash',level:30},
  {id:'w_kit_guardian',name:'守護反震',description:'強化反擊斬變為周圍反震，半徑增加 22，最多四名敵人',max:1,perRank:1,unit:' 次',requires:'w_kit_riposte',requiresAlso:'w_guardnova',level:45,choiceGroup:'warrior-keystone'}],
 [{id:'w_kit_rallytime',name:'戰地掌控',description:'戰意領域半徑增加',max:2,perRank:12,unit:' 距離',requires:'w_dodgecut',level:15},
  {id:'w_kit_rallyward',name:'戰意迴流',description:'領域內突進命中縮短旋風斬冷卻',max:2,perRank:.3,unit:' 秒',requires:'w_kit_rallytime',level:30},
  {id:'w_kit_vanguard',name:'戰意連攜',description:'領域內突進命中後 3 秒內施放旋風斬，額外縮短其冷卻 0.6 秒（一次）',max:1,perRank:.6,unit:' 秒',requires:'w_kit_rallyward',requiresAlso:'w_windrush',level:45,choiceGroup:'warrior-keystone'}]
];
for(const [i,nodes] of kitNodes.entries())talentTrees.warrior[i].nodes.push(...nodes.map(n=>({...n,sign:'+',advanced:true,kit:true})));

for(const [job,rows] of Object.entries(CLASS_TALENTS))for(const [i,nodes] of rows.entries())talentTrees[job][i].nodes.push(...nodes);
const nodesByJob=Object.fromEntries(Object.entries({...talentTrees,fenrir:FENRIR_TALENT_TREES}).map(([job,branches])=>[job,branches.flatMap(b=>b.nodes).sort((a,b)=>Number(!!a.kit)-Number(!!b.kit))]));
const lookup=Object.fromEntries(Object.entries(nodesByJob).flatMap(([job,nodes])=>nodes.map(node=>[node.id,{...node,job}])));
const rank=(profile,id)=>Math.max(0,Math.min(lookup[id]?.max||0,Math.floor(Number.isFinite(profile?.talents?.[id])?profile.talents[id]:0)));
const fmt=v=>String(Math.round(v*100)/100);
const effect=(node,r)=>node.sign+fmt(node.perRank*r)+node.unit;
export const talentNode=id=>lookup[id]||null;
export const talentSpent=(profile,job)=> (Object.hasOwn(nodesByJob,job)?nodesByJob[job]:[]).reduce((sum,node)=>sum+rank(profile,node.id),0);
export function talentState(profile,job,id){
 const node=typeof id==='string'&&Object.hasOwn(lookup,id)?lookup[id]:null;if(!node||node.job!==job)return {rank:0,max:0,canBuy:false,reason:'未知天賦',current:'',next:null};
 const r=rank(profile,id),req=[node.requires,node.requiresAlso].filter(Boolean).map(k=>lookup[k]).find(n=>rank(profile,n.id)<n.max);
 const total=(profile?.upgrades||[]).reduce((sum,v)=>sum+(Number.isFinite(v)?Math.max(0,Math.min(3,Math.floor(v))):0),0)+talentSpent(profile,job)+kitExtraSpent(profile);
 const reason=r>=node.max?'已滿級':(profile?.level||1)<(node.level||TALENT_UNLOCK)?'角色 Lv.'+(node.level||TALENT_UNLOCK)+' 解鎖':req?'先將 '+req.name+' 升至 Lv.'+req.max:node.choiceGroup&&nodesByJob[job].some(n=>n.id!==id&&n.choiceGroup===node.choiceGroup&&rank(profile,n.id)>0)?'三種終階流派擇一':(profile?.points||0)<1||total>=Math.max(0,(profile?.level||1)-1)?'需要 1 技能點':'';
 return {rank:r,max:node.max,canBuy:!reason,reason,current:effect(node,r),next:r>=node.max?null:effect(node,r+1)};
}
// Preserve valid saves without reallocating previously spent points. Reject unknown,
// cross-job and orphan ranks, and cap valid allocations to earned unspent budget.
export function sanitizeTalents(raw,job,level,points,upgrades,extraRanks=[]){
 const out={};if(level<TALENT_UNLOCK||!raw||typeof raw!=='object')return out;
 if(!Object.hasOwn(nodesByJob,job)){const owners=new Set(Object.keys(raw).filter(id=>Object.hasOwn(lookup,id)).map(id=>lookup[id].job));if(owners.size!==1)return out;job=[...owners][0];}
 let budget=Math.max(0,level-1-points-upgrades.reduce((a,b)=>a+b,0)-warriorExtraSpent({warriorExtraRanks:extraRanks}));
 for(const node of nodesByJob[job]){
  if(level<(node.level||TALENT_UNLOCK)||[node.requires,node.requiresAlso].filter(Boolean).some(k=>out[k]!==lookup[k].max)||node.choiceGroup&&nodesByJob[job].some(n=>n.id!==node.id&&n.choiceGroup===node.choiceGroup&&out[n.id]>0))continue;
  const value=Math.min(budget,rank({talents:raw},node.id));if(value>0){out[node.id]=value;budget-=value;}
 }
 return out;
}
// Only a solo expedition participant has talent effects enabled. The LAN
// mode intentionally remains the existing ruleset, without passive bonuses.
export function talentValue(p,id){
 const node=lookup[id];if(!p?.talentsEnabled||!node||node.job!==p.job||node.kit&&!kitEnabled(p)||p.profile.level<(node.level||TALENT_UNLOCK))return 0;return rank(p.profile,id)*node.perRank;
}
