// Story difficulty is distinct from the post-chapter endless abyss mode.
export const DIFFICULTIES=Object.freeze({
 normal:{name:'普通',hp:1,damage:1,waves:3,xp:1,loot:0,card:0,stones:0,offset:0,minimum:1,desc:'3 戰鬥房・基礎戰鬥與首領援軍'},
 hard:{name:'困難',hp:1.4,damage:1.25,waves:5,xp:1.6,loot:.16,card:.05,stones:26,offset:5,minimum:8,desc:'5 戰鬥房・菁英怪、雙重地形陷阱'},
 nightmare:{name:'噩夢',hp:2,damage:1.48,waves:5,xp:1.9,loot:.21,card:.12,stones:48,offset:12,minimum:25,desc:'5 戰鬥房・怪物詞綴、封印核心與連環攻擊'},
 abyss:{name:'深淵',hp:3,damage:1.8,waves:5,xp:2.2,loot:.27,card:.20,stones:80,offset:20,minimum:40,desc:'5 戰鬥房・強化詞綴、首領三階段與高階戰利品'}
});
export const DIFFICULTY_IDS=Object.keys(DIFFICULTIES);
export const difficultyId=v=>Object.hasOwn(DIFFICULTIES,v)?v:v===true?'hard':'normal';
export const difficultyInfo=v=>DIFFICULTIES[difficultyId(v)];
export const difficultyKey=(stage,difficulty='normal')=>stage+(difficultyId(difficulty)==='normal'?'':':'+difficultyId(difficulty));
export const hasDifficultyClear=(p,stage,difficulty='normal')=>!!p?.clears?.[difficultyKey(stage,difficulty)];
export const hasAnyClear=(p,stage)=>DIFFICULTY_IDS.some(d=>hasDifficultyClear(p,stage,d));
// Roster exploration is opt-in, normal-only and never marks a clear.
export function rosterNormalAccess(roster,currentJob,stages){
 return stages.filter(s=>Object.entries(roster||{}).some(([job,p])=>job!==currentJob&&hasDifficultyClear(p,s.id,'normal'))).map(s=>s.id);
}
export function sharedNormalAccess(profile,stage,rosterAccess){
 return Array.isArray(rosterAccess)&&rosterAccess.includes(stage.id)&&Number.isFinite(profile?.level)&&profile.level>=recommendedLevel(stage,'normal');
}
export function difficultyReason(profile,stage,difficulty,stages,rosterAccess=[]){
 const d=difficultyId(difficulty),i=stages.findIndex(s=>s.id===stage),rank=DIFFICULTY_IDS.indexOf(d);
 if(i<0)return '無此關卡';
 // Previously recorded clears stay replayable, even legacy deep clears whose
 // old unlock rules did not require clearing the preceding map on Hard.
 if(hasDifficultyClear(profile,stage,d))return '';
 if(rank>0&&!hasDifficultyClear(profile,stage,DIFFICULTY_IDS[rank-1]))return '先通關本關'+DIFFICULTIES[DIFFICULTY_IDS[rank-1]].name;
 if(stages[i].chapter>=5&&!hasDifficultyClear(profile,'fenrir20',d))return '先通關孤狼雪境（'+DIFFICULTIES[d].name+'）';
 const required=stages[i].requires;
 if(required&&!hasDifficultyClear(profile,required,d))return '先通關'+(stages[i].requiresName||required)+'（'+DIFFICULTIES[d].name+'）';
 if(i>0&&!required&&!hasDifficultyClear(profile,stages[i-1].id,d)){
  if(d==='normal'&&!(stages[i].chapter>=5)&&sharedNormalAccess(profile,stages[i],rosterAccess))return '';
  if(d==='normal'&&!(stages[i].chapter>=5)&&Array.isArray(rosterAccess)&&rosterAccess.includes(stage))return '共享探索需 Lv.'+recommendedLevel(stages[i],'normal');
  return '先通關'+stages[i-1].name+'（'+DIFFICULTIES[d].name+'）';
 }
 return '';
}
export const recommendedLevel=(stage,d)=>Math.min(60,Math.max(difficultyInfo(d).minimum,stage.level+difficultyInfo(d).offset));
export function difficultyTitle(profile){
 if(Object.keys(profile?.clears||{}).some(k=>k.endsWith(':abyss')&&profile.clears[k]>0))return '深淵征服者';
 if(Object.keys(profile?.clears||{}).some(k=>k.endsWith(':nightmare')&&profile.clears[k]>0))return '噩夢破印者';
 if(Object.keys(profile?.clears||{}).some(k=>k.endsWith(':hard')&&profile.clears[k]>0))return '勇毅行者';
 return '';
}
export const AFFIXES=Object.freeze({
 stout:{name:'強韌',hp:1.25,color:0x91c6ed},
 swift:{name:'迅捷',speed:1.26,cooldown:.78,color:0xb2e18e},
 savage:{name:'狂暴',damage:1.25,color:0xf2ad85}
});
export function affixFor(random=Math.random){const keys=Object.keys(AFFIXES);return keys[Math.min(keys.length-1,Math.max(0,Math.floor(random()*keys.length)))];}
