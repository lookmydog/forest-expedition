// Chapter VI: horizontal progression, existing elemental and equipment budgets.
const definitions=[
 ['tidecoast','潮汐海岸','潮甲巨蟹',10500,'雙鉗與潮甲破防',[
 ['hermit-crab','寄居蟹','貝鉗側襲','sector',135,.75,'earth','claw'],
 ['bubble-fish','泡沫魚','泡沫水彈','circle',235,40,'none','fireball'],
 ['ice-tide-spirit','寒潮海靈','寒潮冰滴','strip',220,18,'ice','sunblade']]],
 ['shipgrave','沉船墓域','幽海章魚',10000,'墨霧與可擊破觸手',[
 ['ghost-jelly','幽靈水母','幽流觸擊','circle',180,48,'dark','ghost'],
 ['wreck-sailor','沉船亡靈','沉錨擺擊','sector',130,.9,'none','claw'],
 ['ink-octo','墨汁章魚','墨汁漫射','circle',220,44,'dark','fireball']]],
 ['thundertrench','雷鳴海溝','雷淵電鰻',11000,'導電水域與追擊',[
 ['electric-eel','電鰻幼體','雷游突襲','strip',180,19,'lightning','dive'],
 ['crystal-urchin','雷晶海膽','雷晶尖刺','sector',195,.65,'lightning','feather'],
 ['storm-jelly','電光水母','閃電落點','circle',225,42,'lightning','pulse']]],
 ['abysscity','深海古城','深淵海祭司',10500,'潮汐換區與祭儀',[
 ['coral-guard','珊瑚衛兵','礁盾重擊','strip',145,26,'earth','ram'],
 ['tide-mage','潮汐法靈','潮汐環','circle',210,46,'ice','pulse'],
 ['abyss-acolyte','深海祭徒','深海靈火','strip',260,14,'dark','sunblade']]],
 ['seathrone','海神王座','海皇・利維坦',12000,'潮流與雷暴・雙型態',[
 ['royal-shell','海皇貝衛','貝刃突刺','strip',150,23,'none','claw'],
 ['storm-ray','雷翼靈鰩','雷翼滑翔','strip',210,24,'lightning','dive'],
 ['pearl-warden','明珠守衛','珠光爆裂','circle',215,48,'light','pulse']]]
];
export const CHAPTER_SIX_IDS=definitions.map(d=>d[0]);
export const chapterSixStage=id=>CHAPTER_SIX_IDS.includes(id);
export const C6_MOBS=Object.freeze(Object.fromEntries(definitions.flatMap((d,i)=>d[5].map(([id,name,attack,shape,range,k,element,effect],j)=>[id,{id,name,attack,shape,range,...(shape==='circle'?{radius:k}:shape==='sector'?{halfAngle:k}:{halfWidth:k}),stage:26+i,index:j,element,effect,hp:[235,260,220][j],speed:[112,89,84][j],damage:[18,21,17][j],rest:.65,retreat:range>=180?105:0,dash:['claw','ram','dive'].includes(effect)&&shape==='strip',fly:['dive','ghost','pulse','fireball'].includes(effect),windup:.68+j*.07,travel:.33+j*.05}]))));
export const C6_BOSS_HP=Object.fromEntries(definitions.map(d=>[d[0],d[3]]));
export const C6_HP=Object.fromEntries(Object.entries(C6_MOBS).map(([k,v])=>[k,v.hp]));
export const C6_XP=Object.fromEntries(Object.keys(C6_MOBS).map(k=>[k,180]));
export const C6_REWARDS=Object.fromEntries(definitions.map(d=>[d[0],232]));
export const CHAPTER_SIX_STAGES=definitions.map((d,i)=>{const k=d[5].map(m=>m[0]);return {id:d[0],name:d[1],boss:d[2],theme:d[0],description:d[4],level:60,number:26+i,chapter:6,...(i===0?{requires:'suncrown',requiresName:'永晝王座',elementRuneStage:26}:i===1?{elementRuneStage:27}:{}),waves:[k,[...k,k[0]],i===4?['boss']:['boss',k[1],k[2]]]};});
export const C6_CARDS=Object.fromEntries(CHAPTER_SIX_STAGES.flatMap((s,i)=>[...s.waves[0].map((k,j)=>[k,{name:C6_MOBS[k].name+'卡',icon:'◈',slot:['weapon','armor','accessory'][j],effect:['fierce','ward','focus'][j],value:[6,6,3][j],location:s.name,boss:false}]),[s.id+'_boss',{name:s.boss+'卡',icon:'♛',slot:i%2?'armor':'weapon',effect:i%2?'ward':'critical',value:8,location:s.name+'首領',boss:true}]]));
export const C6_ELEMENTS=Object.freeze({tidecoast:{weak:'lightning',resist:'ice'},shipgrave:{weak:'ice',resist:'dark'},thundertrench:{weak:'earth',resist:'lightning'},abysscity:{weak:'lightning',resist:'ice'},seathrone:{weak:'ice',resist:'lightning'}});
export const C6_PATTERNS=Object.freeze({tidecoast:['雙鉗夾擊','橫行衝鋒','水壓砲','寒潮浪襲','潮甲防禦'],shipgrave:['觸手拍擊','交錯纏繞','墨霧蔓延','深海漩渦','八足圍獵'],thundertrench:['電弧突進','雷珠追獵','導電水窪','雷尾掃擊','深海雷暴'],abysscity:['潮汐法輪','海靈召喚','潮痕印記','漲潮退潮','深淵祭儀'],seathrone:['海皇三叉','潮流逆轉','雷霆落海','深海護壁','海域裁決'],seathrone2:['巨浪翻身','深淵噬咬','雷海環流','海嘯','終末沉潮']});
export const C6_FX=Object.freeze(Object.fromEntries(Object.values(C6_PATTERNS).flat().map((n,i)=>[n,{frame:i,color:i>=10&&i<15||[22,27,29].includes(i)?0xb7e8ff:i>=5&&i<10?0x9d86d1:0x6ccad6,style:i}])));
// Fixed visual cells use the same frame contract as Chapter V.
const at=(offset,n,t)=>offset+Math.min(n-1,Math.floor(Math.max(0,Math.min(1,Number.isFinite(t)?t:0))*n));
export function c6BossCel(n,form,phase,t,skill){const base={idle:[0,8],walk:[8,12],hurt:[20,6],death:[26,6]}[phase],cast={windup:[0,10],contact:[10,8],recovery:[18,10]}[phase];if(n<26||n>30||!base&&!cast)return null;return {key:'chapter6-boss-'+n+(n===30?(form===2?'b':'a'):''),frame:base?at(...base,t):32+skill*28+at(...cast,t),cell:176};}
export function c6MobCel(n,index,phase,t){const span={walk:[0,12],idle:[12,8],windup:[20,8],contact:[28,6],recovery:[34,8]}[phase];return span?{key:'chapter6-mobs-'+n,frame:index*42+at(...span,t),cell:112}:null;}
