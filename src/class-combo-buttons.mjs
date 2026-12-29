import {extraEvolutionMods} from './builds.mjs';
// Read-only HUD for the five remaining class kits. Read the authoritative
// marks/windows, never synthesize a hit, grant damage, or bypass cooldowns.
import {kitEnabled,kitLoadout} from './class-kits.mjs';
import {talentValue} from './talents.mjs';
import {skillRuntime} from './engine.mjs';
import {sight} from './dungeon.mjs';
import {moonCount} from './moon-marks.mjs';
import {summonActors} from './summoner.mjs';
import {roseHitAssist} from './rose-dragon.mjs';

const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const info={
 archerStar:['星墜狙擊','gold',30],archerChase:['追風連矢','wind',24],archerBriar:['荊棘箭雨','leaf',25],
 foxIgnite:['狐焰引爆','fox',25],foxNine:['九曜狐焰','fox',30],foxDuet:['雙身狐舞','spirit',30],foxAwaken:['解放連攜','spirit',10],
 catChase:['幻月三斬','moon',25],catReap:['弦月破印','moon',20],catWard:['雙月庇護','ice',30],catBurst:['月印破裂','moon',20],
 flowerSeed:['種子綻放','leaf',15],flowerThorn:['森羅花爆','petal',30],flowerLife:['生命盛放','petal',30],flowerGarden:['四季花庭','petal',25],
 dreamMark:['夢印引爆','dream',20],dreamPack:['雙影圍獵','dream',30],dreamStar:['星羽流光','dream',25],dreamForest:['古森守陣','leaf',30],
};
export const classComboInfo=info;
export function classComboHints(p,g,preferredId=null){
 const out={};if(!kitEnabled(p)||!['archer','fox','cat','flower','summoner'].includes(p.job)||p.hp<=0||g?.phase!=='playing'||g.partyLobby||p.disconnected||p.downed)return out;
 const now=g.time||0,skills=kitLoadout(p),has=k=>skills.includes(k),v=id=>talentValue(p,id),t=key=>(p.kitTimes?.[key]||0)-now,mark=(e,key)=>(e.kitMarks?.[p.id]?.[key]||0)-now;
 const walls=g.walls||[],visible=(a,b)=>sight(a.x,a.y,b.x,b.y,walls),inside=(z,actor=p)=>z?.ttl>0&&distance(z,actor)<=z.r;
 const foes=(g.enemies||[]).filter(e=>e.hp>0&&!e.ritual&&!e.ritualAnchor&&!e.awakenTime&&visible(p,e));
 const radii=new Map(),mods=kind=>extraEvolutionMods(p,kind);
 const near=(e,r)=>distance(p,e)<=r+roseHitAssist(g.stage,e),radius=k=>{if(!has(k))return 0;if(!radii.has(k))radii.set(k,skillRuntime(g,p,skills.indexOf(k))?.r||0);return radii.get(k);};
 const candidates={};
 const add=(kind,key,seconds,duration=4,targetId=null,stage='hit',name=null)=>{
  if(!has(kind)||!(seconds>0)||!Number.isFinite(seconds))return;
  const [label,color,priority]=info[key];(candidates[kind]??=[]).push({key,name:name||label,color,priority,seconds,fraction:Math.min(1,seconds/Math.max(seconds,duration)),targetId,stage});
 };
 const liveDouble=p.foxDouble?.hp>0&&p.foxDouble.ttl>0,pet=kind=>summonActors(p).find(s=>s.summonKind===kind);
 if(p.job==='archer'){
  for(const e of foes){
   if(v('a_kit_star')&&near(e,radius('snipe'))&&distance(p,e)>=250-10*v('a_kit_eye'))add('snipe','archerStar',t('focus'),6,e.id);
   if(v('a_kit_chase')&&near(e,425+15*v('a_kit_wind')+42+(mods('windPierce').reach||0)+(mods('windPierce').width||0))&&has('triple'))add('windPierce','archerChase',t('backshot'),4,e.id,'hit','追風準備');
   if(v('a_kit_chase')&&near(e,460))add('triple','archerChase',t('windCombo'),4,e.id);
   if(v('a_kit_rain')&&has('rain')&&near(e,360+radius('thornVolley')+8*v('a_kit_briar')))add('thornVolley','archerBriar',mark(e,'trap'),4,e.id,'ground','荊棘準備');
   if(v('a_kit_rain')&&near(e,430+radius('rain')))add('rain','archerBriar',mark(e,'thornRain'),4,e.id,'ground');
  }
 }else if(p.job==='fox'){
  for(const e of foes){
   const nine=p.foxRelease>0&&v('f_kit_flame');
   if(near(e,430+(mods('foxSoul').reach||0)))add('foxSoul',nine?'foxNine':'foxIgnite',nine?Math.min(p.foxRelease,mark(e,'foxTail')):mark(e,'foxTail'),4+.5*v('f_kit_mark')+(mods('foxTail').markTime||0),e.id);
   if(liveDouble&&v('f_kit_dance')&&p.foxFold?.until>now&&!p.foxFold.tailTarget&&near(e,186+(mods('foxTail').width||0)))add('foxTail','foxDuet',Math.min(p.foxDouble.ttl,p.foxFold.until-now),p.foxFold.window,e.id,'hit','狐尾準備');
   if(p.foxRelease>0&&near(e,430+(mods('foxSoul').reach||0)))add('foxSoul','foxAwaken',Math.min(p.foxRelease,t('releaseNew')),9,e.id);
   if(p.foxRelease>0&&near(e,186+(mods('foxTail').width||0)))add('foxTail','foxAwaken',Math.min(p.foxRelease,t('releaseNew')),9,e.id);
  }
  if(liveDouble&&has('foxTail')&&v('f_kit_dance')){if(!p.foxFold)add('foxClone','foxDuet',p.foxDouble.ttl,6,null,'decoy','雙身準備');else if(p.foxFold.tailTarget&&p.foxFold.until>now)add('foxClone','foxDuet',Math.min(p.foxDouble.ttl,p.foxFold.until-now),p.foxFold.window,p.foxFold.tailTarget,'decoy','折返連攜');}
  if(liveDouble&&p.foxPower>=100&&!(p.foxRelease>0)&&v('f_kit_moon'))add('foxRelease','foxAwaken',p.foxDouble.ttl,6,null,'cast','九尾映月');
 }else if(p.job==='cat'){
  for(const e of foes){
   if(v('c_kit_slash')&&has('moonReturn')&&near(e,126+(mods('moonTwin').r||0)+(mods('moonTwin').width||0)))add('moonTwin','catChase',t('moonStep'),4,e.id,'hit','幻月準備');
   if(v('c_kit_slash')&&near(e,138))add('moonReturn','catChase',t('moonChase'),4,e.id);
   const count=moonCount(e,p),ttl=e.moonByOwner?.[p.id]?.ttl??(e.moonOwner===p.id?e.moonMarkTime:0);
   if(count>0&&ttl>0){
    if(near(e,164+(mods('moonReap').r||0)))add('moonReap','catReap',ttl,9+.5*v('c_kit_mark'),e.id,'hit',count>=2&&v('c_kit_soul')?'殘月斷魂 ×'+count:'弦月破印 ×'+count);
    if(near(e,radius('moonBurst'))){
     add('moonBurst','catBurst',ttl,9,e.id,'hit','月印破裂 ×'+count);
     if(v('c_kit_moon')&&inside(p.moonField))add('moonBurst','catWard',Math.min(ttl,p.moonField.ttl,t('veil')),4,e.id);
    }
   }
  }
  if(v('c_kit_moon')&&has('moonBurst')&&t('veil')>0&&!inside(p.moonField))add('moonField','catWard',t('veil'),4,null,'ground','雙月準備');
 }else if(p.job==='flower'){
  if(has('spiritBloom')&&(v('b_kit_boom')||v('b_kit_thorn')))for(const e of foes)if(near(e,360+radius('thornSeed')))add('thornSeed','flowerThorn',mark(e,'vine'),5,e.id,'ground','棘花準備');
  const seed=p.kitZones?.find(z=>z.kind==='thornSeed'&&z.ttl>0);
  if(seed&&distance(p,seed)<360+seed.r+radius('spiritBloom')&&visible(p,seed)){
   add('spiritBloom','flowerSeed',seed.ttl,5+.3*v('b_kit_seed'),null,'ground');
   for(const e of foes)if(near(e,360+radius('spiritBloom'))&&(v('b_kit_boom')||v('b_kit_thorn'))&&distance(e,seed)<seed.r+radius('spiritBloom')*2)
    add('spiritBloom','flowerThorn',Math.min(seed.ttl,mark(e,'vine'),mark(e,'seed')),5,e.id,'ground',v('b_kit_boom')?'森羅花爆':'棘刺共鳴');
  }
  if(v('b_kit_life')&&(g.players||[]).some(q=>q.hp>0&&q.hp<q.maxHp&&distance(p,q)<=280&&visible(p,q)))add('healBloom','flowerLife',t('dewClean'),4,null,'heal');
  if(has('spiritBloom')&&inside(p.bloomField)&&(v('b_kit_field')||v('b_kit_garden')))add('springWard','flowerGarden',p.bloomField.ttl,6,null,'cast','花圃準備');
  if(v('b_kit_garden')||v('b_kit_field'))add('spiritBloom','flowerGarden',t('springField'),4,null,'ground',v('b_kit_garden')?'四季花庭':'花圃共振');
 }else if(p.job==='summoner'){
  const wolf=pet('summonWolf'),bird=pet('summonBird'),tree=pet('summonGolem');
  for(const e of foes){
   const marked=p.summonTarget===e.id&&p.summonMark>0;
   if(marked&&near(e,430)){
    if(wolf&&v('s_kit_pack')&&has('dreamBurst')&&near(e,500)&&distance(wolf,e)<=450)add('summonWolf','dreamPack',p.summonMark,5+v('s_marktime'),e.id,'command','圍獵準備');
    if(mark(e,'petHit')>0)add('dreamBurst','dreamMark',Math.min(p.summonMark,mark(e,'petHit')),3,e.id);
    if(wolf&&v('s_kit_pack'))add('dreamBurst','dreamPack',Math.min(p.summonMark,t('wolfCommand')),4,e.id,'ground');
   }
   if(v('s_kit_star')&&bird&&has('dreamBurst')&&near(e,500)&&distance(bird,e)<=450)add('summonBird','dreamStar',t('dreamSwap'),4,e.id,'command','星羽準備');
   if(v('s_kit_star')&&near(e,430+radius('dreamBurst')))add('dreamBurst','dreamStar',t('birdCommand'),4,e.id,'ground');
   if(v('s_kit_forest')&&tree&&has('dreamProtect')&&near(e,500)&&distance(tree,e)<=450)
    add('summonGolem','dreamForest',(p.kitDeployedUntil||0)-now,4,e.id,'command','守陣準備');
  }
  if(v('s_kit_forest')&&(p.summons||[]).some(s=>s.hp>0&&s.inv<=0&&distance(p,s)<=420&&visible(p,s)))add('dreamProtect','dreamForest',t('golemCommand'),4,null,'protect');
 }
 for(const [kind,list] of Object.entries(candidates)){
  list.sort((a,b)=>Number(preferredId!=null&&b.targetId===preferredId)-Number(preferredId!=null&&a.targetId===preferredId)||b.priority-a.priority||b.seconds-a.seconds);
  const best=list[0];out[kind]={...best,also:[...new Set(list.filter(x=>x.key!==best.key).map(x=>x.name))]};
 }
 return out;
}
