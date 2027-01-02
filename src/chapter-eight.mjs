// Chapter VIII deliberately stops at stage 39. Level cap and overall HP budget remain bounded.
const defs=[
 ['lavavein','熔岩地脈','熔甲巨龜',10500,'滾撞、熔岩足跡與翻覆反制','ice','fire',[
 ['magma-turtle','熔甲幼龜','熔甲震地','circle',115,48,'earth','pulse'],
 ['ember-gecko','赤炎蜥','赤炎吐息','sector',170,.55,'fire','claw'],
 ['steam-golem','蒸岩精靈','蒸岩噴泉','circle',218,42,'fire','pulse']]],
 ['magnetcave','雷磁晶窟','磁晶雙子',10000,'正負磁極、雙體卡位與晶核破壞','earth','lightning',[
 ['magnet-beetle','赤磁甲蟲','磁甲突擊','strip',150,24,'lightning','ram'],
 ['blue-magnet','藍磁晶靈','飛晶射擊','strip',245,15,'ice','sunblade'],
 ['crystal-gecko','雷晶蜥','雷晶電弧','strip',185,23,'lightning','claw']]],
 ['deepchasm','地底大裂谷','深淵巨蜈',11000,'節肢追擊、盤繞與可斷尾','fire','earth',[
 ['rock-larva','岩甲蜈幼體','節足突刺','strip',155,22,'earth','ram'],
 ['rift-bat','裂谷蝠','裂谷音波','sector',165,.56,'none','dive'],
 ['crystal-mole','晶爪地鼠','晶爪破地','circle',145,43,'earth','pulse']]],
 ['silknest','虛空絲巢','裂界織魔',10500,'實體絲網、可破絲繭與收束出口','light','dark',[
 ['web-spider','幽絲蛛','幽絲投射','strip',230,20,'dark','sunblade'],
 ['dream-moth','織夢蛾','夢粉震霧','circle',205,46,'dark','pulse'],
 ['cocoon-spirit','絲繭妖靈','繭絲束擊','sector',140,.65,'dark','claw']]]
];
export const CHAPTER_EIGHT_IDS=defs.map(d=>d[0]);
export const chapterEightStage=id=>CHAPTER_EIGHT_IDS.includes(id);
export const C8_MOBS=Object.freeze(Object.fromEntries(defs.flatMap((d,i)=>d[7].map(([id,name,attack,shape,range,k,element,effect],j)=>[id,{id,name,attack,shape,range,...(shape==='circle'?{radius:k}:shape==='sector'?{halfAngle:k}:{halfWidth:k}),stage:36+i,index:j,element,effect,hp:[235,260,220][j],speed:[112,89,84][j],damage:[18,21,17][j],rest:.65,retreat:range>=180?105:0,dash:shape==='strip'&&effect==='ram',fly:['dive','pulse','sunblade'].includes(effect),windup:.7+j*.07,travel:.33+j*.05}]))));
export const C8_BOSS_HP=Object.fromEntries(defs.map(d=>[d[0],d[3]]));
export const C8_HP=Object.fromEntries(Object.entries(C8_MOBS).map(([k,v])=>[k,v.hp]));
export const C8_XP=Object.fromEntries(Object.keys(C8_MOBS).map(k=>[k,180]));
export const C8_REWARDS=Object.fromEntries(defs.map(d=>[d[0],232]));
export const CHAPTER_EIGHT_STAGES=defs.map((d,i)=>{const k=d[7].map(m=>m[0]);return {id:d[0],name:d[1],boss:d[2],theme:d[0],description:d[4],level:60,number:36+i,chapter:8,...(i===0?{requires:'skythrone',requiresName:'天穹王座'}:{}),waves:[k,[...k,k[0]],['boss',k[1],k[2]]]};});
export const C8_CARDS=Object.fromEntries(CHAPTER_EIGHT_STAGES.flatMap((s,i)=>[...s.waves[0].map((k,j)=>[k,{name:C8_MOBS[k].name+'卡',icon:'◈',slot:['weapon','armor','accessory'][j],effect:['fierce','ward','focus'][j],value:[6,6,3][j],location:s.name,boss:false}]),[s.id+'_boss',{name:s.boss+'卡',icon:'♛',slot:i%2?'armor':'weapon',effect:i%2?'ward':'critical',value:8,location:s.name+'首領',boss:true}]]));
export const C8_ELEMENTS=Object.freeze(Object.fromEntries(defs.map(d=>[d[0],{weak:d[5],resist:d[6]}])));
export const C8_PATTERNS=Object.freeze({lavavein:['熔岩踏痕','龜甲翻撞','熔流裂谷','蒸氣噴泉','龜甲翻覆'],magnetcave:['磁極飛晶','磁極換位','異極牽引','同極排斥','磁域崩解'],deepchasm:['節肢疾行','百足連踏','環身盤繞','毒牙噬地','斷節猛襲'],silknest:['裂絲投射','絲網換位','虛空絲繭','斷線回彈','萬絲收束']});
export const C8_DAMAGE=Object.freeze(Object.fromEntries(Object.values(C8_PATTERNS).flatMap((v,i)=>v.map((k,j)=>[k,[[.65,.88,.78,.72,.82],[.62,.74,.82,.68,.80],[.74,.50,.68,.78,.58],[.62,.78,.60,.70,.74]][i][j]]))));
const at=(o,n,t)=>o+Math.min(n-1,Math.floor(Math.max(0,Math.min(1,Number.isFinite(t)?t:0))*n));
export function c8BossCel(n,polarity,phase,t,skill){const base={idle:[0,8],walk:[8,12],hurt:[20,6],death:[26,6]}[phase],cast={windup:[0,10],contact:[10,8],recovery:[18,10]}[phase];return {key:'chapter8-boss-'+n+(n===37&&polarity===-1?'b':''),frame:base?at(...base,t):32+Math.max(0,Math.min(4,skill||0))*28+at(...cast,t),cell:176};}
export function c8MobCel(n,index,phase,t){const span={walk:[0,12],idle:[12,8],windup:[20,8],contact:[28,6],recovery:[34,8]}[phase]||[12,8];return {key:'chapter8-mobs-'+n,frame:index*42+at(...span,t),cell:112};}
