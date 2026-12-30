// Chapter 4 prototype: shared configuration for the isolated combat room,
// authoritative attack geometry, visual pose selection and later stage hookup.
export const ICE_MOB_GROUPS=Object.freeze([
 {stage:16,name:'霜雪幽林',kinds:['ice_wolf','ice_horn_rabbit','snow_pine_spirit']},
 {stage:17,name:'冰晶裂谷',kinds:['ice_scorpion','crystal_beetle','crystal_serpent']},
 {stage:18,name:'暴雪荒原',kinds:['snow_owl','icewing_bat','snow_swirl']},
 {stage:19,name:'永凍遺城',kinds:['frost_golem','ice_guard','rune_ice_spirit']}
]);
const mob=(name,role,pattern,hp,speed,range,shape,radius,wind,rest,damage,extra={})=>Object.freeze({name,role,pattern,hp,speed,range,shape,radius,wind,rest,damage,label:pattern,color:0x9edcf2,...extra});
export const ICE_MOBS=Object.freeze({
 ice_wolf:mob('霜狼','dash','霜牙突襲',230,130,145,'strip',155,.65,.58,19,{halfWidth:22,dash:true}),
 ice_horn_rabbit:mob('冰角兔','dash','冰角跳撞',190,118,126,'circle',39,.72,.60,14,{jump:true}),
 snow_pine_spirit:mob('雪松精靈','ranged','雪松冰種',205,76,245,'circle',45,1.0,.50,16,{retreat:126,projectile:35}),
 ice_scorpion:mob('冰蠍','melee','冰尾穿刺',250,88,125,'strip',130,.78,.62,20,{halfWidth:19,slow:.8}),
 crystal_beetle:mob('晶甲蟲','guard','晶甲震撞',285,73,84,'sector',99,.94,.70,22,{halfAngle:.80}),
 crystal_serpent:mob('冰晶蛇','control','寒晶吐息',225,81,215,'sector',220,1.05,.66,18,{halfAngle:.34,slow:1.2,retreat:100}),
 snow_owl:mob('雪鴞','dash','雪翼俯衝',238,125,163,'strip',175,.78,.62,19,{halfWidth:25,dash:true,fly:true}),
 icewing_bat:mob('冰翼蝠','ranged','冰翼飛彈',202,102,235,'circle',42,.87,.48,16,{retreat:135,projectile:35,fly:true}),
 snow_swirl:mob('雪旋精靈','control','旋霜爆裂',218,92,125,'circle',91,.92,.72,18,{center:true,slow:1.0,fly:true}),
 frost_golem:mob('霜岩傀儡','guard','霜岩重拳',325,67,87,'sector',110,1.05,.78,25,{halfAngle:.98}),
 ice_guard:mob('冰甲守衛','guard','冰刃橫斬',300,81,105,'sector',125,.88,.73,23,{halfAngle:1.1}),
 rune_ice_spirit:mob('符文冰靈','ranged','符文冰爆',235,80,260,'circle',58,1.13,.61,19,{retreat:140,projectile:35,slow:.9,fly:true}),
});
export const iceMob=kind=>ICE_MOBS[kind]||null;
export const iceMobGroup=n=>ICE_MOB_GROUPS.find(g=>g.stage===Number(n))||ICE_MOB_GROUPS[0];
export const ICE_MOB_CELL=112;
export const ICE_MOB_SHEETS=ICE_MOB_GROUPS.map(g=>'chapter4-mobs-'+g.stage);
export function iceMobArt(o,track,reduced=false){
 const group=ICE_MOB_GROUPS.find(g=>g.kinds.includes(o.kind));if(!group)return null;
 const def=iceMob(o.kind),at=group.kinds.indexOf(o.kind)*24;
 const phase=(t,n)=>Math.min(n-1,Math.max(0,Math.floor(t*n)));
 const frame=o.iceDeath?21+phase(1-o.ttl/.60,3):o.hit>0?20:(o.leap||o.iceTravel)?16:o.attackPose>0?16+phase(1-o.attackPose/Math.max(.26,track?.attackSpan||0),4):o.telegraph?12+phase(1-o.telegraph.remaining/Math.max(.01,o.telegraph.total),4):!reduced&&track?.moving?phase(((track.distance||0)%32)/32,8):!reduced&&def.fly?8+phase(((o.iceAge||0)*2.5)%1,4):8;
 return {key:'chapter4-mobs-'+group.stage,frame:at+frame,size:def.role==='guard'?80:def.role==='dash'?72:70,type:'mob'};
}
export function iceMobWarning(e,target){
 const d=iceMob(e.kind);if(!d)return null;
 const a=Math.atan2(target.y-e.y,target.x-e.x);
 const position=d.center||d.shape!=='circle'?e:target;
 const q={x:position.x,y:position.y,radius:d.radius,remaining:d.wind,total:d.wind,pattern:d.pattern,iceMob:true};
 if(d.shape!=='circle')Object.assign(q,{shape:d.shape,angle:a,...(d.shape==='strip'?{halfWidth:d.halfWidth}:{halfAngle:d.halfAngle})});
 return q;
}
// Six enemies per test room: 3x authored HP, below the regular Chapter 4
// per-enemy story scaling (~4x), to avoid stacking unneeded HP.
export const ICE_MOB_ROOM_HP=3;
export function iceMobActors(stage){
 const group=iceMobGroup(stage);
 return group.kinds.flatMap((kind,i)=>[0,1].map((n)=>{const d=iceMob(kind);return {id:'ice-'+i+'-'+n,kind,hp:d.hp*ICE_MOB_ROOM_HP,maxHp:d.hp*ICE_MOB_ROOM_HP,x:300+i*180,y:190+n*100,cd:.5+i*.24+n*.4,slow:0,armor:0,frozen:0,pattern:0};}));
}
