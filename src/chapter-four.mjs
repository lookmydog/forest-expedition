// Chapter 4 story encounters. Stage 20 remains a separate no-reward trial.
import {ICE_MOB_GROUPS,ICE_MOBS} from './chapter-four-mobs.mjs';
const ids=['frostwood','glacier','blizzard','permafrost'];
const names=['白霜巨鹿','玄冰巨蠍','蒼翼雪鴞','寒霜巨像'];
const descriptions=['鹿角衝鋒與冰刺，留心白霜奔襲。','雙鉗與尾刺，躲到落下的巨冰後方。','雪翼俯衝、冰羽與追蹤雪旋。','重拳、霜岩護甲與崩界安全通道。'];
export const CHAPTER_FOUR_STAGES=ICE_MOB_GROUPS.map((g,i)=>({id:ids[i],theme:ids[i],name:g.name,boss:names[i],level:[52,54,57,60][i],description:descriptions[i],waves:[[...g.kinds],[g.kinds[0],g.kinds[1],g.kinds[2],g.kinds[0]],['boss',g.kinds[1],g.kinds[2]]]}));
export const CHAPTER_FOUR_IDS=ids;
export const chapterFourStage=id=>ids.includes(id);
export const CHAPTER_FOUR_HP=Object.fromEntries(Object.entries(ICE_MOBS).map(([id,m])=>[id,m.hp]));
export const CHAPTER_FOUR_XP=Object.fromEntries(ICE_MOB_GROUPS.flatMap((g,i)=>g.kinds.map((id,j)=>[id,150+i*8+j*3])));
export const CHAPTER_FOUR_BOSS_HP=Object.fromEntries(ids.map((id,i)=>[id,[570,600,625,660][i]]));
export const CHAPTER_FOUR_REWARDS=Object.fromEntries(ids.map((id,i)=>[id,200+i*8]));
// Existing affix values, not a new escalating power tier. No new relic or
// set proc until those builds are separately designed and balanced.
export const CHAPTER_FOUR_CARDS=Object.fromEntries(CHAPTER_FOUR_STAGES.flatMap((stage,i)=>[
 ...ICE_MOB_GROUPS[i].kinds.map((id,j)=>[id,{name:ICE_MOBS[id].name+'卡',icon:'❄',slot:['weapon','armor','accessory'][j],effect:['fierce','ward','focus'][j],value:[6,6,3][j],location:stage.name,boss:false}]),
 [stage.id+'_boss',{name:stage.boss+'卡',icon:'♛',slot:i%2?'armor':'weapon',effect:i%2?'ward':'critical',value:8,location:stage.name+'首領',boss:true}]
]));
