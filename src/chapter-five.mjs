import {CHAPTER_EIGHT_IDS,chapterEightStage,C8_MOBS,C8_ELEMENTS} from './chapter-eight.mjs';
import {CHAPTER_SEVEN_IDS,chapterSevenStage,C7_MOBS,C7_ELEMENTS} from './chapter-seven.mjs';
import {CHAPTER_SIX_IDS,chapterSixStage,C6_MOBS,C6_ELEMENTS} from './chapter-six.mjs';
import mobSpecs from './chapter-five-mob-attacks.json' with {type:'json'};
export const CHAPTER_FIVE_IDS=['redsand','quicksand','suntemple','goldentomb','suncrown'];
const bosses=['赤鬃獅王','沙蝕巨蛇','日曜神官','不朽法老','太陽神拉'];
const descriptions=['赤砂追獵・炎與岩元素入門','流沙毒潭與假身・取得另一枚元素符文','光影交替與日蝕','守衛與黃金封棺破盾','日曜神王與永晝神翼・雙型態'];
export const C5_MOBS=Object.freeze(Object.fromEntries(mobSpecs.stages.flatMap((s,i)=>s.attacks.map((a,j)=>[a.id,{...a,stage:s.stage,index:j,hp:[235,260,220][j],speed:[112,89,84][j],damage:[18,21,17][j],rest:.65,retreat:a.range>=180?105:0,dash:['claw','ram','dive','pounce'].includes(a.effect),fly:['dive','feather','ghost','sand','pulse','fireball'].includes(a.effect)}]))));
export const c5Mob=k=>C5_MOBS[k]||C6_MOBS[k]||C7_MOBS[k]||C8_MOBS[k]||null;
export const CHAPTER_FIVE_STAGES=mobSpecs.stages.map((s,i)=>{const k=s.attacks.map(a=>a.id);return {id:CHAPTER_FIVE_IDS[i],theme:CHAPTER_FIVE_IDS[i],name:s.name,boss:bosses[i],level:60,number:21+i,chapter:5,description:descriptions[i],...(i===0?{requires:'fenrir20',requiresName:'孤狼雪境',elementRuneStage:21}:i===1?{elementRuneStage:22}:{}),waves:[k,[...k,k[0]],i===4?['boss']:['boss',k[1],k[2]]]};});
export const chapterFiveStage=id=>CHAPTER_FIVE_IDS.includes(id);
export const CHAPTER_ELEMENT_IDS=[...CHAPTER_FIVE_IDS,...CHAPTER_SIX_IDS,...CHAPTER_SEVEN_IDS,...CHAPTER_EIGHT_IDS];
export const chapterElementStage=id=>chapterFiveStage(id)||chapterSixStage(id)||chapterSevenStage(id)||chapterEightStage(id);
export const C5_BOSS_HP=Object.fromEntries(CHAPTER_FIVE_IDS.map((id,i)=>[id,[10500,10000,11000,10000,12000][i]]));
export const C5_REWARDS=Object.fromEntries(CHAPTER_FIVE_IDS.map(id=>[id,232]));
export const C5_HP=Object.fromEntries(Object.entries(C5_MOBS).map(([k,v])=>[k,v.hp]));
export const C5_XP=Object.fromEntries(Object.keys(C5_MOBS).map(k=>[k,180]));
export const C5_CARDS=Object.fromEntries(CHAPTER_FIVE_STAGES.flatMap((s,i)=>[
 ...s.waves[0].map((k,j)=>[k,{name:C5_MOBS[k].name+'卡',icon:'☀',slot:['weapon','armor','accessory'][j],effect:['fierce','ward','focus'][j],value:[6,6,3][j],location:s.name,boss:false}]),
 [s.id+'_boss',{name:s.boss+'卡',icon:'♛',slot:i%2?'armor':'weapon',effect:i%2?'ward':'critical',value:8,location:s.name+'首領',boss:true}]
]));
// Bounded horizontal elements, never a hard gate. Neutral unchanged.
export const C5_ELEMENTS=Object.freeze({redsand:{weak:'earth',resist:'fire'},quicksand:{weak:'fire',resist:'earth'},suntemple:{weak:'dark',resist:'light'},goldentomb:{weak:'light',resist:'dark'},suncrown:{weak:'earth',resist:'fire'}});
export function c5ElementFactor(stage,e,element){if(!chapterElementStage(stage)||!e||!element||element==='neutral'||e.ritualAnchor)return 1;const v=C5_ELEMENTS[stage]||C6_ELEMENTS[stage]||C7_ELEMENTS[stage]||C8_ELEMENTS[stage];return element===v.weak?1.10:element===v.resist?.90:1;}
