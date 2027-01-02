// Chapter VII: bounded horizontal progression, no new elemental multiplier.
const definitions=[
 ['cloudroad','雲海古道','蒼羽獅鷲',10500,'高速追獵與交錯風刃',[
 ['cloud-sparrow','雲羽雀','雲羽飛刃','sector',180,.65,'none','feather'],
 ['floating-crag','浮岩精靈','浮石震擊','circle',145,48,'earth','pulse'],
 ['wind-hound','疾風獵犬','疾風撲咬','strip',190,23,'none','dive']]],
 ['mirrorhall','幻鏡迴廊','幽鏡魔女',10000,'鏡像、反射與破鏡',[
 ['mirror-doll','鏡面傀儡','鏡刃橫斬','sector',145,.8,'light','claw'],
 ['shade-bat','暗影蝠','幽影俯衝','strip',190,18,'dark','dive'],
 ['prism-spirit','幻晶靈','折光晶彈','strip',245,15,'light','sunblade']]],
 ['clocktower','永動鐘樓','時輪機神',11000,'倒數與重演',[
 ['gear-beetle','齒輪甲蟲','齒輪突進','strip',155,23,'none','ram'],
 ['clock-sentry','發條衛兵','發條橫斬','sector',145,.8,'none','claw'],
 ['hourglass-spirit','時砂精靈','時砂爆裂','circle',230,44,'earth','pulse']]],
 ['skytemple','天光聖殿','光翼審判者',10500,'光暗領域交替',[
 ['holy-wing','光羽守衛','聖羽刺','strip',175,20,'light','dive'],
 ['darkstar-acolyte','黯星侍從','黯星震波','circle',222,43,'dark','pulse'],
 ['glyph-spirit','聖紋精靈','聖紋飛彈','strip',245,15,'light','sunblade']]],
 ['skythrone','天穹王座','天穹守望者・阿斯特拉',12000,'天穹神機・雙型態',[
 ['sky-soldier','天穹衛士','天穹槍刺','strip',155,24,'none','ram'],
 ['star-core','星核浮靈','星核爆裂','circle',210,46,'light','pulse'],
 ['wing-machine','古代飛翼機兵','機翼旋刃','sector',176,.85,'none','claw']]]
];
export const CHAPTER_SEVEN_IDS=definitions.map(d=>d[0]);
export const chapterSevenStage=id=>CHAPTER_SEVEN_IDS.includes(id);
export const C7_MOBS=Object.freeze(Object.fromEntries(definitions.flatMap((d,i)=>d[5].map(([id,name,attack,shape,range,k,element,effect],j)=>[id,{id,name,attack,shape,range,...(shape==='circle'?{radius:k}:shape==='sector'?{halfAngle:k}:{halfWidth:k}),stage:31+i,index:j,element,effect,hp:[235,260,220][j],speed:[112,89,84][j],damage:[18,21,17][j],rest:.65,retreat:range>=180?105:0,dash:['claw','ram','dive'].includes(effect)&&shape==='strip',fly:['dive','ghost','pulse','fireball'].includes(effect),windup:.68+j*.07,travel:.33+j*.05}]))));
export const C7_BOSS_HP=Object.fromEntries(definitions.map(d=>[d[0],d[3]]));
export const C7_HP=Object.fromEntries(Object.entries(C7_MOBS).map(([k,v])=>[k,v.hp]));
export const C7_XP=Object.fromEntries(Object.keys(C7_MOBS).map(k=>[k,180]));
export const C7_REWARDS=Object.fromEntries(definitions.map(d=>[d[0],232]));
export const CHAPTER_SEVEN_STAGES=definitions.map((d,i)=>{const k=d[5].map(m=>m[0]);return {id:d[0],name:d[1],boss:d[2],theme:d[0],description:d[4],level:60,number:31+i,chapter:7,...(i===0?{requires:'seathrone',requiresName:'海神王座',elementRuneStage:31}:i===1?{elementRuneStage:32}:{}),waves:[k,[...k,k[0]],i===4?['boss']:['boss',k[1],k[2]]]};});
export const C7_CARDS=Object.fromEntries(CHAPTER_SEVEN_STAGES.flatMap((s,i)=>[...s.waves[0].map((k,j)=>[k,{name:C7_MOBS[k].name+'卡',icon:'◈',slot:['weapon','armor','accessory'][j],effect:['fierce','ward','focus'][j],value:[6,6,3][j],location:s.name,boss:false}]),[s.id+'_boss',{name:s.boss+'卡',icon:'♛',slot:i%2?'armor':'weapon',effect:i%2?'ward':'critical',value:8,location:s.name+'首領',boss:true}]]));
export const C7_ELEMENTS=Object.freeze({cloudroad:{weak:'earth',resist:'ice'},mirrorhall:{weak:'light',resist:'dark'},clocktower:{weak:'lightning',resist:'earth'},skytemple:{weak:'dark',resist:'light'},skythrone:{weak:'light',resist:'dark'}});
export const C7_PATTERNS=Object.freeze({cloudroad:['掠空獵擊','逆風振翼','翼羽回旋','風眼遷移','天墜獵殺'],mirrorhall:['鏡光折射','鏡中追影','幻鏡分身','鏡壁轉移','萬象鏡獄'],clocktower:['齒輪迴斬','時停刻印','時差斬','逆時重演','永動崩輪'],skytemple:['光影裁斷','聖羽追印','翼光屏障','聖盾裁決','天光審判'],skythrone:['天穹長槍','格擋反擊','真假蓄力斬','追擊換位','天門突襲'],skythrone2:['六翼交錯掃蕩','旋轉星軌切割','重力方向切換','雙核心破壞','終焉天門']});
const c7ArtOrder=[1,0,2,3,4,5,6,7,8,9,10,11,12,13,14,17,15,16,18,19,20,23,21,22,24,25,26,27,28,29];
export const C7_FX=Object.freeze(Object.fromEntries(Object.values(C7_PATTERNS).flat().map((n,i)=>[n,{frame:c7ArtOrder[i],color:i>=5&&i<10||i===22?0xa99bde:i>=10&&i<20?0xf2d18c:0x91c7e6}])));
const at=(offset,n,t)=>offset+Math.min(n-1,Math.floor(Math.max(0,Math.min(1,Number.isFinite(t)?t:0))*n));
export function c7BossCel(n,form,phase,t,skill){const base={idle:[0,8],walk:[8,12],hurt:[20,6],death:[26,6]}[phase],cast={windup:[0,10],contact:[10,8],recovery:[18,10]}[phase];if(n<31||n>35||!base&&!cast)return null;return {key:'chapter7-boss-'+n+(n===35?(form===2?'b':'a'):''),frame:base?at(...base,t):32+(c7ArtOrder[(n-31+(n===35&&form===2?1:0))*5+skill]%5)*28+at(...cast,t),cell:176};}
export function c7MobCel(n,index,phase,t){const span={walk:[0,12],idle:[12,8],windup:[20,8],contact:[28,6],recovery:[34,8]}[phase];return span?{key:'chapter7-mobs-'+n,frame:index*42+at(...span,t),cell:112}:null;}
