// Water spirit: ninth role. Combat-only tags are separate from elemental runes.
import {attackContains} from './attack-geometry.mjs';
import {sight,blocked,moveOnFloor} from './dungeon.mjs';
import {refundMp} from './combat-balance.mjs';
export const WATER_JOB='water';
export const WATER_SETTINGS=[102,108,210,325,20,.54];
export const WATER_SKILLS=[
 {name:'浪湧衝擊',icon:'🌊',cost:14,cd:5,damage:27,r:300,kind:'waterWave',description:'直線長300、寬110；135%基礎攻擊，擊退普通敵人。'},
 {name:'靈泉漩渦',icon:'🌀',cost:20,cd:10,damage:9,r:95,kind:'waterVortex',description:'指定區域4秒，45%×5次，普通敵人被牽引、緩速30%。'},
 {name:'驟雨落星',icon:'💧',cost:18,cd:8,damage:7.6,r:120,kind:'waterRain',description:'2.5秒6波。每波38%；水紋每層增傷6%，最多18%。'},
 {name:'水鏡護盾',icon:'◉',cost:12,cd:12,damage:0,r:48,kind:'waterShield',description:'3.5秒內吸收22%最大HP；受擊反擊60%基礎攻擊，每秒一次、最多三次。'},
 {name:'寒霜水刃',icon:'❄',cost:12,cd:4,damage:24,r:200,kind:'waterBlade',stage:'forest',unlock:'Lv.14',description:'前方90度水刃120%，水紋目標暴擊率+25%；普通敵人緩速1.5秒。'},
 {name:'清蓮癒露',icon:'✿',cost:18,cd:14,damage:0,r:140,kind:'waterLotus',stage:'marsh',unlock:'Lv.18',description:'立即治療10%，每秒2%共四次；淨化一次、逐次回MP共4。'},
 {name:'水縛牢籠',icon:'♧',cost:16,cd:11,damage:0,r:80,kind:'waterCage',stage:'ruins',unlock:'Lv.22',description:'普通敵人定身2秒，易傷10%五秒；既有破綻期間15%。首領免疫定身。'},
 {name:'滄溟怒濤',icon:'龍',cost:28,cd:22,damage:56,r:145,kind:'waterDragon',stage:'temple',unlock:'Lv.26',description:'前方水龍280%基礎攻擊，消耗自身水紋每層+25百分點，滿層355%。'}
];
export const WATER_DEFAULT=WATER_SKILLS.slice(0,4).map(s=>s.kind);
export const WATER_EXTRA=WATER_SKILLS.slice(4);
const opt=(id,name,desc,mods)=>({id,name,desc,mods});
export const WATER_EVOLUTIONS=[
 [opt('water_wave_wide','巨浪','海浪半寬+10。',{width:10}),opt('water_wave_long','碎浪','射程+35。',{r:35})],
 [opt('water_vortex_deep','深渦','牽引速度+15，普通怪限定。',{pull:15}),opt('water_vortex_wide','緩流','半徑+15。',{r:15})],
 [opt('water_rain_wide','密雨','範圍+15，不增加命中次數。',{r:15}),opt('water_rain_cheap','餘雨','MP−3。',{cost:-3})],
 [opt('water_shield_thick','厚鏡','吸收HP上限比例+3%。',{capacity:.03}),opt('water_shield_reflect','反潮','反傷係數+10百分點。',{reflect:.1})],
 [opt('water_blade_long','銳刃','距離+25。',{r:25}),opt('water_blade_slow','霜痕','普通敵人緩速+0.5秒。',{slow:.5})],
 [opt('water_lotus_wide','清泉','治療半徑+25。',{r:25}),opt('water_lotus_mp','靈露','每次施法MP−3。',{cost:-3})],
 [opt('water_cage_wide','緊縛','半徑+15。',{r:15}),opt('water_cage_time','潮印','易傷時間+0.5秒。',{duration:.5})],
 [opt('water_dragon_wide','巨龍','半徑+20。',{r:20}),opt('water_dragon_cheap','雙潮','MP−4，維持單次命中。',{cost:-4})]
];
const node=(id,name,description,max,perRank,unit,requires=null,level=5,choiceGroup)=>({id:'ws_'+id,name,description,max,perRank,unit,requires:requires?'ws_'+requires:null,level,advanced:level>5,sign:'+',...(choiceGroup?{choiceGroup}: {})});
const tree=(id,name,desc,rows)=>({id,name,description:desc,icon:'💧',nodes:rows.map((r,i)=>node(...r,...(i===6?['water-keystone']:[])))});
export const WATER_TALENTS=[
 tree('waterSurge','怒濤輸出','水彈、浪刃與水龍',[
 ['basic','水彈增幅','普攻基礎傷害',3,3,'%'],['wave','浪湧寬度','半寬',2,5,' 距離','basic'],['blade','霜刃銳化','暴擊加成',2,3,'%','wave'],['rain','驟雨水紋','每層額外增傷',3,1,'%','blade',15],['dragon','水龍爆發','每層額外百分點',3,2,'%','rain',30],['refund','回魔節制','大招命中返還MP',3,1,' MP','rain',30],['surge','怒海終極','水龍半徑增加',1,12,' 距離','dragon',45]
 ]),
 tree('waterTide','潮汐控場','聚怪與聯攜',[
 ['mark','水紋維持','標記時間',3,.25,' 秒'],['pull','漩渦牽引','牽引速度增加',2,7,' 距離/秒','mark'],['slow','緩速時間','漩渦與霜刃緩速延長',2,.2,' 秒','pull'],['cage','水牢範圍','範圍',3,4,' 距離','slow',15],['link','連攜效率','自身標記反應附傷',3,1,' 傷害','cage',30],['current','蓄力水域','範圍',3,4,' 距離','cage',30],['tide','潮汐終極','水牢易傷延長',1,.5,' 秒','link',45]
 ]),
 tree('waterSpring','清泉輔助','護盾、治療與水流',[
 ['capacity','護盾容量','吸收HP上限比例',3,1,'%'],['reflect','護盾反擊','反擊基礎倍率百分點',2,3,'%','capacity'],['cleanse','淨化效率','淨化後移速效果延長',2,.25,' 秒','reflect'],['heal','清蓮即補','立即補血百分點',3,1,'% HP','cleanse',15],['speed','水流加速','水流區移速百分點',3,1,'%','heal',30],['mp','協同回魔','清蓮施放者返還MP',3,1,' MP','heal',30],['spring','泉靈終極','清蓮半徑',1,15,' 距離','speed',45]
 ])
];
export const WATER_SET={name:'潮汐之約',pieces:{weapon:'潮汐法珠',armor:'靈泉羽衣',accessory:'海心墜飾'},two:'MP/秒 +1',three:'承傷 −6%',effects2:{focus:1},effects3:{ward:6}};
export const waterUnlocked=roster=>Object.values(roster||{}).some(p=>p?.waterUnlocked===true);
export const WATER_KINDS=WATER_SKILLS.map(s=>s.kind);
const bounded=(x,a,b)=>Math.max(a,Math.min(b,x));
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const normal=e=>e.kind!=='boss'&&!e.ritual&&!e.ritualAnchor&&!e.trainingDummy;
export function waterMark(e,p,now,tv,serial){const old=e.waterMarks?.[p.id],active=old?.until>now,casts=active?(old.casts||[old.cast]):[],already=casts.includes(serial);const n=already?old.layers:Math.min(3,(active?old.layers:0)+1);(e.waterMarks??={})[p.id]={layers:n,until:now+6+tv(p,'ws_mark'),cast:serial,casts:already?casts:[...casts,serial].slice(-24)};return n;}
export const waterLayers=(e,p,now)=>e.waterMarks?.[p.id]?.until>now?e.waterMarks[p.id].layers:0;
export const waterCrit=(p,e,kind,now,tv)=>p.job==='water'&&kind==='waterBlade'&&waterLayers(e,p,now)>0?.25+tv(p,'ws_blade')/100:0;
export const waterVulnerability=(e,now)=>e.waterVulnerableUntil>now?1+(e.recovery>0?.15:.10):1;
export const waterSlow=(e,now)=>e.kind!=='boss'&&e.waterSlowUntil>now?.70:1;
export const waterSpeed=(p,now)=>p.waterFlowUntil>now?1+(p.waterFlowBonus||.08):1;
function clearOne(p){
 const fields=[['fenrirFrozen'],['amberFrozen','wardenBind'],['wardenBind'],['terrainSlow'],['wardenChill'],['cleansePoison','mushroomPoisonDamage','poisonTick','venomStacks'],['dragonBurn','dragonBurnDamage','dragonBurnTick']];
 for(const group of fields)if(p[group[0]]>0){for(const k of group)p[k]=0;return true;}return false;
}
const visual=(flash,p,kind,loc,r,ttl,extra={})=>flash(kind,loc.x,loc.y,r,p.id,{ttl,water:true,...extra});
function fieldPoint(g,p,q){const d=distance(p,q)||1,scale=Math.min(1,300/d),pt={x:bounded(p.x+(q.x-p.x)*scale,38,(g.arenaWidth||960)-38),y:bounded(p.y+(q.y-p.y)*scale,38,602)};return sight(p.x,p.y,pt.x,pt.y,g.walls)&&!blocked(pt.x,pt.y,g.walls,4)?pt:null;}
export function waterAim(g,p,kind,q){return ['waterVortex','waterRain','waterCage','waterDragon'].includes(kind)?{valid:!!fieldPoint(g,p,q),loc:fieldPoint(g,p,q)}:{valid:true};}
export function waterCast(g,p,runtime,aim,ctx){
 if(p.job!=='water')return false;
 const {hit,flash,livingTargets,tv,ax,ay,heal}=ctx,{base,damage,m}=runtime,k=base.kind;
 if(!WATER_KINDS.includes(k))return false;
 const serial=p.waterSerial=(p.waterSerial||0)+1,r=runtime.r+(k==='waterCage'?tv(p,'ws_cage'):k==='waterDragon'?tv(p,'ws_surge'):k==='waterLotus'?tv(p,'ws_spring'):0),at=aim.loc||p;
 const angle=Math.atan2(ay,ax),shape=k==='waterWave'?{shape:'strip',x:p.x,y:p.y,angle,radius:r,halfWidth:55+(m.width||0)+tv(p,'ws_wave')}:k==='waterBlade'?{shape:'sector',x:p.x,y:p.y,angle,radius:r,halfAngle:Math.PI/4}:null;
 if(shape){
  for(const e of livingTargets(p.x,p.y,r+2).filter(e=>attackContains(e,shape)).slice(0,6)){
   const pre=e.hp;hit(e,p,damage,k,1,{x:p.x,y:p.y,waterCast:serial,existingControl:true});if(e.hp<pre&&normal(e)){if(k==='waterWave')e.recoil={dx:ax,dy:ay,left:38,time:.18};else e.waterSlowUntil=Math.max(e.waterSlowUntil||0,g.time+1.5+(m.slow||0)+tv(p,'ws_slow'));}
  }visual(flash,p,k,p,r,.55,{...shape,facing:angle});return true;
 }
 if(k==='waterVortex'||k==='waterRain'){const f={kind:k,x:at.x,y:at.y,r,damage,serial,n:k==='waterVortex'?5:6,next:g.time+(k==='waterVortex'?.8:.4),interval:k==='waterVortex'?.8:.42,pull:65+(m.pull||0)+tv(p,'ws_pull'),until:g.time+(k==='waterVortex'?4:2.5)};(p.waterFields??=[]).push(f);visual(flash,p,k,at,r,k==='waterVortex'?4:2.5,{field:true});return true;}
 if(k==='waterShield'){if(!p.shieldRecovery){p.waterShield={until:g.time+Math.min(3.5,p.shieldBudget??3.5),hp:Math.max(1,Math.round(p.maxHp*Math.min(.30,.22+(runtime.up.level-1)*.01+(m.capacity||0)+tv(p,'ws_capacity')/100))),reflect:12+20*(m.reflect||0)+20*tv(p,'ws_reflect')/100,serial,left:3,next:0};visual(flash,p,k,p,48,3.5,{shield:true});}return true;}
 if(k==='waterLotus'){const f={kind:k,x:p.x,y:p.y,r,serial,n:4,next:g.time+1,interval:1,until:g.time+4};(p.waterFields??=[]).push(f);for(const q of g.players)if(q.hp>0&&distance(q,f)<=r&&sight(q.x,q.y,f.x,f.y,g.walls)){heal(q,.10+(runtime.up.level-1)*.005+tv(p,'ws_heal')/100);if(clearOne(q)){q.waterFlowUntil=Math.max(q.waterFlowUntil||0,g.time+1+tv(p,'ws_cleanse'));q.waterFlowBonus=.08;}}refundMp(p,tv(p,'ws_mp'));visual(flash,p,k,f,r,4,{field:true});return true;}
 if(k==='waterCage'){for(const e of livingTargets(at.x,at.y,r).slice(0,6)){if(e.ritualAnchor||e.ritual)continue;e.waterVulnerableUntil=Math.max(e.waterVulnerableUntil||0,g.time+5+(runtime.up.level-1)*.1+(m.duration||0)+tv(p,'ws_tide'));if(normal(e)){e.frozen=Math.max(e.frozen||0,2);waterMark(e,p,g.time,tv,serial);}}visual(flash,p,k,at,r,.85);return true;}
 if(k==='waterDragon'){let landed=false;for(const e of livingTargets(at.x,at.y,r).slice(0,6)){const layers=waterLayers(e,p,g.time),pre=e.hp;hit(e,p,damage+layers*(5+20*tv(p,'ws_dragon')/100),k,1,{x:at.x,y:at.y,waterCast:serial,noWaterMark:true});if(e.hp<pre){landed=true;if(e.waterMarks?.[p.id])e.waterMarks[p.id].layers=0;}}if(landed)refundMp(p,tv(p,'ws_refund'));visual(flash,p,k,at,r,.9,{facing:angle});return true;}
 return false;
}
export function waterTick(g,p,dt,{hit,flash,livingTargets,tv,heal}){
 if(p.job!=='water')return;if(p.disconnected){p.waterFields=[];p.waterShield=null;return;}
 if(p.waterShield){const s=p.waterShield;if(s.until<=g.time||s.hp<=0||p.shieldRecovery>0)p.waterShield=null;}
 for(const f of p.waterFields||[]){
  if(f.kind==='waterVortex'&&f.until>=g.time)for(const e of livingTargets(f.x,f.y,f.r).filter(normal).slice(0,6)){const d=distance(e,f);if(d>15)moveOnFloor(e,(f.x-e.x)/d*Math.min(d-15,f.pull*dt),(f.y-e.y)/d*Math.min(d-15,f.pull*dt),g.walls,17);e.waterSlowUntil=Math.max(e.waterSlowUntil||0,g.time+.35+tv(p,'ws_slow'));}
  if(f.kind==='waterCurrent'){if(f.until>=g.time)for(const q of g.players)if(q.hp>0&&!f.seen.includes(q.id)&&distance(q,f)<=f.r&&sight(q.x,q.y,f.x,f.y,g.walls)){f.seen.push(q.id);q.waterFlowUntil=Math.max(q.waterFlowUntil||0,g.time+2);q.waterFlowBonus=Math.min(.12,.08+tv(p,'ws_speed')/100);}continue;}
  while(f.n>0&&g.time+1e-6>=f.next){
   f.n--;f.next+=f.interval;
   if(f.kind==='waterLotus'){for(const q of g.players)if(q.hp>0&&distance(q,f)<=f.r&&sight(q.x,q.y,f.x,f.y,g.walls)){heal(q,.02);refundMp(q,1);}continue;}
   for(const e of livingTargets(f.x,f.y,f.r).slice(0,6)){const factor=f.kind==='waterRain'?1+waterLayers(e,p,g.time)*Math.min(.09,.06+tv(p,'ws_rain')/100):1;hit(e,p,f.damage*factor,f.kind,1,{x:f.x,y:f.y,waterCast:f.serial,existingControl:true});}
   visual(flash,p,f.kind,f,f.r,.45,{pulse:true});
  }
 }
 p.waterFields=(p.waterFields||[]).filter(f=>f.kind==='waterCurrent'?f.until>g.time:f.n>0);
}
export function waterChargeContact(g,p,e,q,tv,flash){waterMark(e,p,g.time,tv,q.waterCast);if(q.chargeTier===2){const f={kind:'waterCurrent',x:e.x,y:e.y,r:70+tv(p,'ws_current'),until:g.time+2,seen:[]};p.waterFields=(p.waterFields||[]).filter(a=>a.kind!=='waterCurrent');p.waterFields.push(f);visual(flash,p,'waterCurrent',f,f.r,2,{field:true});}visual(flash,p,'waterChargeImpact',e,24,.4,{tier:q.chargeTier});}
export function waterAbsorb(g,p,e,dmg,hit,flash,tv){
 const s=p.waterShield;if(!s||s.until<=g.time||s.hp<=0||p.shieldRecovery>0)return dmg;const used=Math.min(s.hp,Math.max(0,dmg));s.hp-=used;if(used>0){visual(flash,p,'waterShieldHit',p,48,.35);if(e?.hp>0&&s.left>0&&g.time>=s.next&&distance(p,e)<=325&&sight(p.x,p.y,e.x,e.y,g.walls)){s.left--;s.next=g.time+1;hit(e,p,s.reflect,'waterReflect',0,{x:p.x,y:p.y,waterCast:s.serial});}}if(s.hp<=0)p.waterShield=null;return dmg-used;
}
export function waterOnHit(g,p,e,kind,source,tv){if(p.job==='water'&&!source?.noWaterMark&&source?.waterCast!=null&&kind!=='attack'&&e.hp>0&&!e.ritualAnchor)waterMark(e,p,g.time,tv,source.waterCast);}
export function waterLink(g,p,e,kind,tv,hit,flash){if(!g.party||!g.partyLinks||e.hp<=0||e.waterLinkUntil>g.time||e.ritual||e.ritualAnchor)return;const def=p.job==='mage'&&['ice','iceWall','lightning'].includes(kind)?(kind==='lightning'?['waterConduct','導電潮汐']:['waterFreeze','霜潮凝結']):p.job==='flower'&&['vineBolt','bloomField','bloomBurst','thornSeed'].includes(kind)||p.job==='summoner'&&['summonGolem','summonCommandGolem','summonSmash'].includes(kind)?['waterSpring','靈泉滋養']:null;if(!def||g.linkCooldowns?.[def[0]]>g.time)return;const w=g.players.find(a=>a.job==='water'&&a.id!==p.id&&a.hp>0&&!a.disconnected&&waterLayers(e,a,g.time)>0);if(!w)return;const mark=e.waterMarks[w.id];mark.layers--;mark.layers=Math.max(0,mark.layers);e.waterLinkUntil=g.time+2;(g.linkCooldowns??={})[def[0]]=g.time+10;(g.linkCounts??={})[def[0]]=((g.linkCounts||{})[def[0]]||0)+1;if(e.kind==='boss'&&e.recovery>0&&!e.waterOpeningExtended){e.recovery+=.35;e.waterOpeningExtended=true;}hit(e,w,8+tv(w,'ws_link'),'talent',0,{derived:true,x:p.x,y:p.y});(p.linkCounts??={})[def[0]]=(p.linkCounts[def[0]]||0)+1;(w.trialLinkAssists??={})[def[0]]=(w.trialLinkAssists[def[0]]||0)+1;visual(flash,w,def[0],e,50,.7,{text:def[1]});}
