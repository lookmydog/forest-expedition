import {chapterSevenStage,C7_PATTERNS,c7BossCel,c7MobCel} from './chapter-seven.mjs';
import {waterSlow} from './water-spirit.mjs';
import {chapterSixStage,C6_PATTERNS,c6BossCel,c6MobCel} from './chapter-six.mjs';
import {attackZones,attackContains} from './attack-geometry.mjs';
import {chapterElementStage,CHAPTER_ELEMENT_IDS,c5Mob,CHAPTER_FIVE_STAGES} from './chapter-five.mjs';
import {chapter5BossCel,chapter5MobCel} from './chapter-five-motion.mjs';
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),ang=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x),pos=(x,y)=>({x:clamp(x,38,922),y:clamp(y,40,600)}),at=(p,r,a)=>pos(p.x+r*Math.cos(a),p.y+r*Math.sin(a));
const circle=(p,r,inner=0)=>({x:p.x,y:p.y,radius:r,inner}),sector=(p,a,r,halfAngle)=>({x:p.x,y:p.y,radius:r,shape:'sector',angle:a,halfAngle}),strip=(p,a,r,halfWidth)=>({x:p.x,y:p.y,radius:r,shape:'strip',angle:a,halfWidth});
const lane=(a,b,w)=>strip(a,ang(a,b),Math.max(1,d(a,b)),w);
// Lock at the start of each windup. Extend through the target along the SAME
// ray, stopping at the floor boundary, not a preset opposite-side coordinate.
function chargeThrough(e,p,extra=70){
 const a=d(e,p)<.01?(e.facing||0):ang(e,p),dx=Math.cos(a),dy=Math.sin(a);
 const bx=dx>1e-6?(922-e.x)/dx:dx< -1e-6?(38-e.x)/dx:Infinity;
 const by=dy>1e-6?(602-e.y)/dy:dy< -1e-6?(38-e.y)/dy:Infinity;
 const len=Math.max(0,Math.min(d(e,p)+extra,bx,by));
 return {x:e.x+dx*len,y:e.y+dy*len};
}
export const C5_PATTERNS=Object.freeze({redsand:['赤爪連擊','獅王追撲','赤砂咆哮','炎鬃旋斬','荒王反獵'],quicksand:['毒牙噴射','流沙潛襲','巨尾橫掃','沙穴吞噬','蛇王蛻皮'],suntemple:['日輪光束','聖炎落柱','日曜印記','光影交替','日蝕審判'],goldentomb:['冥砂飛彈','王墓守衛','咒印連爆','黃金封棺','冥界審判'],suncrown:['金翼光刃','烈日追星','日冕旋光','神權鎮壓','日曜護體'],suncrown2:['神翼風暴','太陽墜擊','日珥環爆','永晝之火','日蝕終焉']});
export const c5Boss=(stage,e)=>chapterElementStage(stage)&&e.kind==='boss'&&!e.secretGuardian;
export const c5Hidden=e=>!!(e?.c5Transform>0||e?.c5Burrow||e?.c5Airborne);
const isDouble=stage=>['suncrown','seathrone','skythrone'].includes(stage);
const formThreshold=stage=>stage==='skythrone'?.40:.45;
export const c5Floor=(stage,e)=>{
 if(!c5Boss(stage,e))return 0;
 if(stage==='skythrone'){
  if(e.c5Form!==2)return Math.ceil(e.maxHp*(e.c7WardUsed?.40:.72));
  return e.c7CoreUsed?0:Math.ceil(e.maxHp*.22);
 }
 return isDouble(stage)&&e.c5Form!==2?Math.ceil(e.maxHp*formThreshold(stage)):0;
};
export const c5ArmorHit=(e,amount)=>{if(!e.c5Shield||e.c5Shield.hp<=0)return null;const hit=Math.min(e.c5Shield.hp,Math.max(0,Math.round(amount)));e.c5Shield.hp-=hit;return hit;};
// A directional guard only blocks direct attacks launched from its facing arc.
// Damage-over-time already applied is not removed, and allies can flank.
export function c7GuardHit(e,attacker){
 const q=e.c7Guard;if(!q||q.left<=0||!attacker)return false;
 const a=ang(e,attacker),delta=Math.atan2(Math.sin(a-q.angle),Math.cos(a-q.angle));
 if(Math.abs(delta)>q.halfAngle)return false;
 if(q.counter&&!q.triggered){q.triggered=true;e.c7CounterAngle=a;}
 return true;
}
export const c5Defense=(e,type)=>e.c5Resist?.left>0&&e.c5Resist.type===type?.75:1;
export const c5Damage=(stage,e,pattern)=>!c5Boss(stage,e)?1:({'赤砂咆哮':.85,'炎鬃旋斬':.9,'流沙潛襲':1.08,'沙穴吞噬':1.05,'毒牙噴射':.64,'蝕砂毒潭':.22,'炎鬃火痕':.22,'日輪光束':.55,'聖炎落柱':.82,'光影交替':.9,'日蝕審判':1.02,'冥砂飛彈':.57,'咒印連爆':.88,'冥界審判':1.15,'金翼光刃':.72,'烈日追星':.65,'日冕旋光':.55,'神權鎮壓':.86,'神翼風暴':.72,'太陽墜擊':1.04,'日珥環爆':.9,'永晝之火':.88,'日蝕終焉':1.14,'墨霧蔓延':.40,'導電水窪':.42,'潮痕印記':.42,'雷霆落海':.55,'殘雷電域':.18,'八足圍獵':.65,'雷珠追獵':.62,'海皇五叉':.70,'終末沉潮':1.08,'深淵噬咬':1.02,'潮汐法輪':.46,'深淵祭儀':.65,'漲潮退潮':.72,'雷海環流':.48,'裂風羽刃':.68,'蒼翼俯衝':.92,'迴風雙翼':.78,'羽旋風暴':.49,'天墜獵殺':.82,'鏡光折射':.72,'幽影飛刃':.70,'幻鏡分身':.66,'破鏡之域':.83,'萬象鏡獄':.65,'齒輪飛斬':.72,'時刻印記':.78,'裂時突進':.86,'逆時重演':.65,'永動崩輪':.65,'聖羽箭雨':.72,'光翼橫斬':.82,'暗光交界':.9,'天光審判':.82,'天穹長槍':.86,'光暗雙刃':.75,'浮空重壓':.9,'天門降臨':.84,'六翼掃空':.75,'星軌切割':.5,'天穹環裂':.88,'終焉天門':1.0,'掠空獵擊':.92,'逆風振翼':.30,'翼羽回旋':.68,'風眼遷移':.33,'鏡中追影':.78,'鏡壁轉移':.83,'齒輪迴斬':.72,'時停刻印':.27,'時差斬':.86,'光影裁斷':.90,'聖羽追印':.62,'翼光屏障':.42,'格擋反擊':.82,'真假蓄力斬':.80,'追擊換位':.78,'天門突襲':.84,'六翼交錯掃蕩':.75,'旋轉星軌切割':.44,'重力方向切換':.35}[pattern]??.95);
const targetOf=(e,players)=>players.filter(p=>p.hp>0&&!p.disconnected).sort((a,b)=>d(e,a)-d(e,b))[0];
const time=(g,e,t)=>t*(e.c5Form===2?.95:1)*(g.hard?.95:1);
const flashZones=(e,zones,pattern,flash)=>{for(const z of zones)flash('chapter5Strike',z.x,z.y,z.radius,e.id,{...z,pattern,ttl:.52,visualDuration:.52});};
function warn(g,e,pattern,zones,t,opt={}){const [z,...extra]=zones,total=time(g,e,t);e.telegraph={...z,pattern,extra,total,remaining:total,c5:true,...opt};e.walk=0;e.c5Pattern=pattern;}
function recovery(e,t=.95){e.recovery=t;e.cd=isDouble(e.c5Stage)?.28:t+.3;e.walk=0;e.c5Burrow=false;delete e.telegraph;delete e.c5Dash;delete e.c5Follow;}
function castArt(e,pattern,t=.48,mode='impact'){e.c5Visual={pattern,left:t,total:t,mode};e.attackPose=t;}
function hit(e,zs,pattern,strike,flash,opt={}){const {visualDirection,...gameplay}=opt;strike(e,zs,pattern,{secondary:true,noFx:true,...gameplay});flashZones(e,visualDirection?zs.map(z=>({...z,visualDirection})):zs,pattern,flash);}
function fan(p,a,r,angles,w){return angles.map(x=>strip(p,a+x,r,w));}
function spawnShot(e,a,speed,range,radius,pattern,opt={}){(e.c5Shots??=[]).push({x:e.x,y:e.y,angle:a,speed,remaining:range/speed,radius,pattern,hitIds:[],...opt});}
function updateShots(e,dt,players,strike,flash){for(const s of e.c5Shots||[]){if(s.remaining<=0)continue;const old={x:s.x,y:s.y};if(s.homing>0){const target=players.find(p=>p.id===s.targetId&&p.hp>0);if(target){const a=ang(s,target),delta=Math.atan2(Math.sin(a-s.angle),Math.cos(a-s.angle));s.angle+=clamp(delta,-2.6*dt,2.6*dt);}s.homing-=dt;}
 if(s.path){let budget=Math.min(dt,s.remaining)*s.speed;
  while(budget>1e-6&&s.pathIndex<s.path.length){const next=s.path[s.pathIndex],len=d(s,next),old={x:s.x,y:s.y};if(len<1e-5){s.pathIndex++;continue;}s.angle=ang(s,next);const advance=Math.min(len,budget);s.x+=Math.cos(s.angle)*advance;s.y+=Math.sin(s.angle)*advance;budget-=advance;s.remaining-=advance/s.speed;
   strike(e,[lane(old,s,s.radius),circle(s,s.radius)],s.pattern,{secondary:true,noFx:true,hitIds:s.hitIds});if(advance>=len-1e-5){s.pathIndex++;if(s.pathIndex===Math.ceil(s.path.length/2))s.hitIds=[];}
  }if(s.pathIndex>=s.path.length)s.remaining=0;continue;}
 const step=Math.min(s.remaining,dt);s.x+=Math.cos(s.angle)*step*s.speed;s.y+=Math.sin(s.angle)*step*s.speed;s.remaining-=step;strike(e,[lane(old,s,s.radius),circle(s,s.radius)],s.pattern,{secondary:true,noFx:true,hitIds:s.hitIds});if(s.returning&&s.remaining<=0&&!s.returned){s.returned=true;s.angle+=Math.PI;s.remaining=s.returnTime;s.hitIds=[];}if(s.pool&&s.remaining<=0&&s.x>=0&&s.x<=960&&s.y>=0&&s.y<=640)(e.c5Pools??=[]).push({...circle(s,31),remaining:2.8,tick:.6,pattern:s.pool});if(s.x< -30||s.x>990||s.y< -30||s.y>670)s.remaining=0;
 }e.c5Shots=(e.c5Shots||[]).filter(s=>s.remaining>0);}
function updatePools(e,dt,strike){
 // Residual Leviathan lightning pulses use a shared cadence and union
 // of live circles, so overlapping puddles cannot multiply damage.
 for(const p of e.c5Pools||[]){p.remaining-=dt;if(p.pattern==='雷霆落海')continue;p.tick-=dt;if(p.tick<=0&&p.remaining>0){p.tick+=.7;strike(e,[p],p.pattern,{secondary:true,noFx:true,persistent:true});}}
 e.c5Pools=(e.c5Pools||[]).filter(p=>p.remaining>1e-8);
 const thunder=e.c5Pools.filter(p=>p.pattern==='雷霆落海');if(!thunder.length){delete e.c6ThunderTick;return;}
 e.c6ThunderTick=(e.c6ThunderTick??.5)-dt;if(e.c6ThunderTick<=1e-8){e.c6ThunderTick+=.5;strike(e,thunder,'殘雷電域',{secondary:true,noFx:true,persistent:true});}
}
function safeWedge(e,angle,radius=1100,half=Math.PI/4){const total=2*Math.PI-2*half;return Array.from({length:3},(_,i)=>sector(e,angle+half+total*(i+.5)/3,radius,total/6));}
export {safeWedge as c5SafeWedge};
function halfRoom(e,side){return strip({x:side===0?240:720,y:0},Math.PI/2,640,240);}
function setDash(e,q,duration=.32){e.c5Dash={q,from:{x:e.x,y:e.y},to:q.dashTo,total:duration,elapsed:0,hitIds:[]};}
function targetCircle(e,p,r,range=340){return circle(at(e,Math.min(range,d(e,p)),ang(e,p)),r);}
function callAdds(g,e,stage,kind,howMany=2){const live=g.enemies.filter(v=>v.c5Owner===e.id&&v.hp>0);const count=Math.min(howMany,2-live.length);for(let i=0;i<count;i++){const hp=Math.round(e.maxHp*.035);g.enemies.push({id:e.id+'-c5add-'+(e.c5AddSerial=(e.c5AddSerial||0)+1),c5Owner:e.id,summoned:true,kind,...at(e,100,Math.PI/2+(i?1:-1)*.9),hp,maxHp:hp,cd:1.2,slow:0,armor:0,frozen:0,pattern:0});}}
function sequence(g,e,target,index,part=0,random=Math.random){
 const key=isDouble(g.stage)&&e.c5Form===2?g.stage+'2':g.stage,pattern=(C5_PATTERNS[key]||C6_PATTERNS[key]||C7_PATTERNS[key])[index],a=ang(e,target),p=target,lock=targetCircle(e,p,82,550);
 e.c5Index=index;e.c5Pattern=pattern;e.c5Part=part;e.facing=a;
 const mark=(z,t,opt={})=>warn(g,e,pattern,Array.isArray(z)?z:[z],t,{part,...opt});
 const band=(y,w=32,x=0,len=960)=>strip({x,y},0,len,w);
 const vband=(x,w=45,y=0,len=640)=>strip({x,y},Math.PI/2,len,w);
 const gapBand=(y,gap,half=60,width=38)=>[band(y,width,0,Math.max(1,gap-half)),band(y,width,Math.min(959,gap+half),Math.max(1,960-gap-half))];
 const spawnParts=(kind,count,ratio,points,mode)=>{for(const v of g.enemies)if(v.c5Owner===e.id&&v.c6Part===mode)v.hp=0;for(let i=0;i<count;i++){const hp=Math.round(e.maxHp*ratio),q=points[i];g.enemies.push({id:e.id+'-c6part-'+(e.c5AddSerial=(e.c5AddSerial||0)+1),kind,c5Owner:e.id,c6Part:mode,c6Till:g.time+9,summoned:true,...q,hp,maxHp:hp,cd:.9+i*.20,slow:0,armor:0,frozen:0,pattern:0});}};
 const sideGap=(gap=480,half=67)=>[vband((gap-half)/2,(gap-half)/2),vband((gap+half+960)/2,(960-gap-half)/2)];
 const tideSide=(i)=>band(i===0?160:480,160);
 const near=p=>pos(p.x,Math.max(215,p.y));

 switch(pattern){

 case '掠空獵擊':e.c5Airborne=true;return mark(circle(p,86),1.65,{track:true,c7Landing:true,landing:true,opening:1.15});
 case '逆風振翼':return mark(sector(e,a,470,.70),.85,{c7Active:'wind',activeTime:2.25,forceAngle:a,opening:.95});
 case '翼羽回旋':{
  const r=Math.min(385,Math.max(175,d(e,p)+72)),origin={x:e.x,y:e.y};
  const paths=[-1,1].map(sign=>[origin,at(origin,r*.50,a+sign*.52),at(origin,r,a+sign*.18),at(origin,r*.52,a-sign*.48),origin]);
  return mark(paths.flatMap(path=>path.slice(1).map((v,i)=>lane(path[i],v,18))),1.10,{c7Paths:paths,opening:.9});
 }
 case '風眼遷移':{
  const from=pos(clamp(p.x,145,815),clamp(p.y,145,495)),to=pos(clamp(from.x+(from.x<480?270:-270),145,815),clamp(from.y+(from.y<320?105:-105),145,495));
  return mark(circle(from,1200,112),1.40,{c7Active:'eye',activeTime:3.5,from,to,opening:1.35,safeMove:true});
 }
 case '天墜獵殺':e.c5Airborne=true;return mark(circle(p,92),part?1.10:1.40,{track:true,c7Landing:true,landing:true,next:part===0,opening:part?2:0});
 case '鏡光折射':{
  const mirror=pos(p.x<480?865:95,p.y<320?480:160),end=chargeThrough(mirror,p,145);
  return mark([lane(e,mirror,19),lane(mirror,end,19)],1.25,{c7Mirrors:[mirror]});
 }
 case '鏡中追影':{
  const h=(e.c7History?.[p.id]||[]).filter(v=>g.time-v.t>=.65).slice(-6),path=h.length>1?h:[{x:p.x-74,y:p.y-62},{x:p.x,y:p.y}];
  return mark([...path.slice(1).map((q,i)=>lane(path[i],q,30)),...path.map(q=>circle(q,30))],1.25,{c7Echo:true,opening:1});
 }
 case '幻鏡分身':{
  if(!part){const pts=[at(e,175,a+1.45),at(e,175,a-1.45)];spawnParts('mirror-doll',2,.014,pts,'mirror');e.c7CloneIds=g.enemies.filter(v=>v.c5Owner===e.id&&v.c6Part==='mirror'&&v.hp>0).map(v=>v.id);}
  const clones=g.enemies.filter(v=>v.c5Owner===e.id&&v.c6Part==='mirror'&&v.hp>0);
  const caster=part===0?e:clones.find(v=>v.id===e.c7CloneIds?.[part-1]);if(!caster){if(part===1)return sequence(g,e,p,index,2,random);for(const v of clones)v.hp=0;return recovery(e,1.2);}
  caster.facing=ang(caster,p);const z=sector(caster,caster.facing,265,.48);if(caster!==e)caster.c7CloneWind={total:part?.85:1.1,left:part?.85:1.1};
  return mark(z,part?.85:1.1,{c7Mirror:true,c7Caster:caster.id,next:part<2,c7CloneOrder:true,opening:1.2});
 }
 case '鏡壁轉移':{
  const entry={x:e.x,y:e.y},exit=pos(p.x+(p.x<480?145:-145),p.y+(p.y<320?75:-75));
  if(!part){e.c7Portal=exit;return mark(circle(entry,30),.62,{dashTo:exit,evade:true,next:true,c7Mirrors:[entry,exit],c7Harmless:true});}
  return mark(sector(e,a,240,.60),1.02,{c7Mirrors:[e.c7Portal||e],opening:1.1});
 }
 case '萬象鏡獄':{
  const pts=[{x:145,y:120},{x:815,y:120}];if(!part)spawnParts('prism-spirit',2,.016,pts,'prism');
  const live=g.enemies.filter(v=>v.c5Owner===e.id&&v.c6Part==='prism'&&v.hp>0);
  if(live.length<2){for(const v of live)v.hp=0;return recovery(e,2.5);}
  return mark([lane(e,pts[part%2],20),lane(pts[part%2],p,24)],1.38,{next:part<2,c7Break:'prism',opening:1.8,c7Mirrors:pts});
 }
 case '齒輪迴斬':{
  const origin={x:e.x,y:e.y},normal=a+Math.PI/2,r=clamp(d(e,p)+100,220,420),paths=[-1,1].map(s=>{const start=at(origin,46,normal+(s<0?Math.PI:0)),end=at(start,r,a);return [start,end,start];});
  return mark(paths.map(path=>lane(path[0],path[1],27)),1.05,{c7Paths:paths,opening:1.0});
 }
 case '時停刻印':return mark(circle(p,104),.9,{c7Active:'slow',activeTime:3.0,opening:.9});
 case '時差斬':{
  if(!part){e.c7TimeAngle=a;return mark(strip(e,a,480,32),.85,{next:true});}
  return mark(strip(e,e.c7TimeAngle+(p.y<e.y?-.65:.65),480,40),1.45,{opening:1.2});
 }
 case '逆時重演':return mark(e.c7LastZones?.length?e.c7LastZones.map(z=>({...z})):circle(p,80),1.55,{opening:1.2});
 case '永動崩輪':{
  if(!part)spawnParts('gear-beetle',1,.022,[at(e,90,a)],'gear');
  const pts=[{x:220,y:155},{x:740,y:155},{x:740,y:485},{x:220,y:485}];
  return mark(circle(pts[part],132),part?.9:1.2,{next:part<3,c7Break:'gear',opening:part===3?3:0,c7Nodes:pts});
 }
 case '光影裁斷':{const side=part?1-e.c5Side:(e.c5Side=p.x<480?0:1);return mark(halfRoom(e,side),part?3.2:2.3,{next:part===0,safeMove:true});}
 case '聖羽追印':return mark(fan(e,a,560,[-.30,0,.30],17),1.08,{shots:3,angles:[-.30,0,.30],homing:1.15,opening:.95});
 case '翼光屏障':{
  const from=p.x<480?100:860,to=960-from,gap=clamp(p.y,125,515);
  const zones=[vband(from,28,0,gap-72),vband(from,28,gap+72,640-gap-72)];
  return mark(zones,1.15,{c7Active:'wall',activeTime:3.9,from,to,gap,opening:1.1,safeMove:true});
 }
 case '聖盾裁決':e.c7Guard={left:3.1,angle:a,halfAngle:1.04,pattern,counter:false};castArt(e,pattern,3.1,'guard');return;
 case '天光審判':{
  // A light source casts a single traversable shadow behind a solid visual pillar.
  const side=p.x<480?1:-1,source={x:side>0?60:900,y:320},pillar={x:side>0?410:550,y:clamp(p.y,150,490)},shadow={x:side>0?pillar.x:0,y:pillar.y,side,half:88};
  const len=side>0?960-pillar.x:pillar.x,step=len/5;
  const zones=[vband(side>0?pillar.x/2:(pillar.x+960)/2,side>0?pillar.x/2:(960-pillar.x)/2)];
  for(let i=0;i<5;i++){const x=side>0?pillar.x+i*step:pillar.x-(i+1)*step,half=46+i*12,top=pillar.y-half,bot=pillar.y+half;zones.push(band(top/2,top/2,x,step),band((bot+640)/2,(640-bot)/2,x,step));}
  return mark(zones,2.8,{c7Pillar:pillar,c7Light:source,c7Shadow:shadow,opening:2,safeMove:true});
 }
 case '天穹長槍':return mark(strip(e,a,clamp(d(e,p)+65,230,510),29),part?.82:1.1,{next:part<2,opening:part===2?1.15:0});
 case '格擋反擊':{
  if(!part){e.c7Guard={left:2.7,angle:a,halfAngle:1.02,pattern,counter:true};castArt(e,pattern,2.7,'guard');return;}
  return mark(sector(e,e.c7CounterAngle??a,250,.75),.85,{opening:1.35});
 }
 case '真假蓄力斬':{
  if(!part)return mark(strip(e,a-.42,380,33),.72,{c7Harmless:true,next:true});
  return mark(sector(e,a,270,.91),1.10,{opening:1.2});
 }
 case '追擊換位':{
  if(!part){const q=at(p,115,a+(random()<.5?1:-1)*Math.PI/2);return mark(circle(q,32),.70,{dashTo:q,evade:true,next:true,c7Harmless:true});}
  return mark(sector(e,a,230,.70),.92,{opening:1.1});
 }
 case '天門突襲':{
  if(!part){const q=pos(p.x+(p.x<480?162:-162),p.y+(p.y<320?75:-75));return mark(circle(q,30),.75,{dashTo:q,evade:true,next:true,c7Harmless:true,c7Mirrors:[{x:e.x,y:e.y},q]});}
  const q=chargeThrough(e,p,70);return mark(lane(e,q,34),1.13,{dashTo:q,pathStrike:true,opening:2});
 }
 case '六翼交錯掃蕩':{
  const xs=part?[235,495,755]:[105,365,625];return mark(xs.map(x=>vband(x,47)),part?1.55:1.4,{next:part===0,safeMove:true,opening:part?1.3:0});
 }
 case '旋轉星軌切割':return mark([0,Math.PI/2,Math.PI,Math.PI*1.5].map(off=>strip(e,a+off,900,22)),1.20,{rotate:true,rotateTotal:2.5,sweep:(random()<.5?1:-1)*Math.PI*.54,opening:1.2});
 case '重力方向切換':return mark([vband(74,74),vband(886,74)],.95,{c7Active:'gravity',activeTime:3.8,forceAngle:0,opening:1.2,safeMove:true});
 case '雙核心破壞':{
  spawnParts('star-core',2,.017,[at(e,105,a+1.45),at(e,105,a-1.45)],'core');
  const hp=Math.round(e.maxHp*.07);e.c5Shield={hp,maxHp:hp,left:4.5,pattern,breakPart:'core',initialParts:2};castArt(e,pattern,4.5,'guard');return;
 }
 case '終焉天門':{
  if(!part)e.c7Gap=p.x<480?180:780;
  const gap=part===0?e.c7Gap:part===1?480:960-e.c7Gap;
  return mark(sideGap(gap,112),part?2.65:2.3,{next:part<2,opening:part===2?3:0,safeMove:true});
 }

 case '雙鉗夾擊':{
  // Two physical pincers start on the crab's flanks, aligned toward the
  // player, with a real narrow escape corridor between them.
  const n=a+Math.PI/2,len=clamp(d(e,p)+90,220,520);
  return mark([-1,1].map(sign=>strip({x:e.x+Math.cos(n)*sign*78,y:e.y+Math.sin(n)*sign*78},a,len,48)),1.20);
 }
 case '橫行衝鋒':{const q=chargeThrough(e,p,85);return mark(lane(e,q,47),part?.92:1.0,{dashTo:q,pathStrike:true,next:part===0});}
 case '水壓砲':return mark(strip(e,a,950,26),1.05);
 case '寒潮浪襲':{const y=[130,320,510][part];return mark(band(y,37),part?.88:1.0,{next:part<2});}
 case '潮甲防禦':{const hp=Math.round(e.maxHp*.052);spawnParts('hermit-crab',2,.012,[at(e,72,a-.95),at(e,72,a+.95)],'claw');e.c5Shield={hp,maxHp:hp,left:3.5,pattern,breakPart:'claw'};castArt(e,pattern,3.5,'guard');return;}
 case '觸手拍擊':return mark(circle(p,74),part?.78:.92,{track:true,next:part<2});
 case '交錯纏繞':{const gap=clamp(p.x,220,740);return mark([band(clamp(p.y-48,70,540),46,0,gap-66),band(clamp(p.y+48,100,570),46,gap+66,960-gap-66)],1.18);}
 case '墨霧蔓延':return mark(circle(p,96),1.05,{pool:'墨霧蔓延',targetPool:true});
 case '深海漩渦':return mark(circle(e,222),1.65,{pull:true,opening:1.4});
 case '八足圍獵':{const points=Array.from({length:8},(_,i)=>pos(480+Math.cos(i*Math.PI/4)*305,320+Math.sin(i*Math.PI/4)*220));spawnParts('ink-octo',8,.009,points,'tentacle');return mark(points.map(q=>circle(q,54)),.95);}
 case '電弧突進':{const q=chargeThrough(e,p,70);return mark(lane(e,q,36),part?.78:.92,{dashTo:q,pathStrike:true,next:part<2});}
 case '雷珠追獵':return mark(fan(e,a,500,[-.29,0,.29],22),.88,{shots:3,angles:[-.29,0,.29],homing:1.0});
 case '導電水窪':return mark(circle(p,73),part?.85:1.18,{next:part<2,pool:'導電水窪',targetPool:true});
 case '雷尾掃擊':return mark(sector(e,a,230,1.35),1.05);
 case '深海雷暴':{const safeX=clamp(p.x,150,810);return mark([vband((safeX-70)/2,(safeX-70)/2),vband((safeX+70+960)/2,(960-safeX-70)/2)],1.55,{opening:1.4});}
 case '潮汐法輪':return mark([strip(e,a,410,36),strip(e,a+Math.PI,410,36)],.95,{rotate:true,rotateTotal:2.0,sweep:Math.PI*.7});
 case '海靈召喚':return mark(circle(e,100),.88,{summon:true,summonKind:'tide-mage'});
 case '潮痕印記':return mark(circle(p,105),1.25,{pool:'潮痕印記',targetPool:true});
 case '漲潮退潮':{const side=part?1-(e.c5Side||0):(e.c5Side=p.y<320?0:1);return mark(tideSide(side),part?2.7:2.2,{next:part===0,safeMove:true});}
 case '深淵祭儀':{const gap=part?e.c6Gap:(e.c6Gap=clamp(p.x,285,675));return mark(part?sideGap(gap,84):[band(80,80),band(560,80,0,gap-65),band(560,80,gap+65,960-gap-65),vband(110,110,159,322),vband(850,110,159,322)],part?1.65:1.8,{next:part===0,opening:1.6,safeMove:true});}
 case '海皇五叉':{const angles=[-.64,-.32,0,.32,.64];return mark(fan(e,a,610,angles,20),1.05,{shots:5,angles});}
 case '潮流逆轉':{const y=clamp(p.y,100,540),dir=p.x<480?1:-1;const y2=y+(y<320?210:-210);return mark([band(y,75),band(y2,75)],1.65,{push:dir});}
 case '雷霆落海':return mark(circle(p,83),part?.80:1.02,{next:part<2,pool:'雷霆落海',targetPool:true});
 case '深海護壁':{const hp=Math.round(e.maxHp*.06);e.c5Shield={hp,maxHp:hp,left:4,pattern};castArt(e,pattern,4,'guard');return;}
 case '海域裁決':return mark(sideGap(clamp(p.x+(p.x<480?150:-150),150,810),84),1.65,{opening:1.2,safeMove:true});
 case '巨浪翻身':return mark(band([clamp(p.y-50,55,585),clamp(p.y+75,55,585)][part],41),part?.98:1.14,{next:part===0});
 case '深淵噬咬':{const q=targetCircle(e,p,98,620);q.y=Math.max(215,q.y);return mark(q,part?.95:1.15,{dashTo:near(q),landing:true,next:part===0});}
 case '雷海環流':return mark([strip(e,a,500,22),strip(e,a+Math.PI,500,22)],1.05,{rotate:true,rotateTotal:2.5,sweep:Math.PI*.85});
 case '海嘯':{const gap=part?clamp((e.c6Gap||480)+(e.c6Gap<480?150:-150),140,820):(e.c6Gap=clamp(p.x+(p.x<480?140:-140),140,820));e.c6Gap=gap;return mark(sideGap(gap,85),part?1.65:1.75,{next:part<2,safeMove:true});}
 case '終末沉潮':{const gap=part===0?clamp(p.x+(p.x<480?150:-150),170,790):(e.c6Gap||480);if(!part)e.c6Gap=gap;const zones=part===0?sideGap(gap,105):part===1?[band(115,115),band(525,115)]:[circle({x:230,y:140},105),circle({x:730,y:140},105),circle({x:230,y:500},105),circle({x:730,y:500},105)];return mark(zones,part===1?2.6:2.0,{next:part<2,opening:part===2?2:0,safeMove:true});}

 case '赤爪連擊':return mark(sector(e,a,165,part?.82:.70),part?.72:.85,{next:part===0});
 case '獅王追撲':return mark(lock,1.12,{dashTo:{x:lock.x,y:lock.y},landing:true});
 case '赤砂咆哮':return mark(sector(e,a,250,.91),1.04);
 case '炎鬃旋斬':return mark(circle(e,155),1.0,{pool:'炎鬃火痕'});
 case '荒王反獵':if(part===0){return mark(circle(at(e,100,a+Math.PI*.75),36),.62,{dashTo:at(e,100,a+Math.PI*.75),evade:true,next:true});}return mark(sector(e,a,175,.66),.85);
 case '毒牙噴射':return mark(fan(e,a,420,[-.38,-.19,0,.19,.38],13),.95,{shots:5,pool:'蝕砂毒潭',angles:[-.38,-.19,0,.19,.38]});
 case '流沙潛襲':e.c5Burrow=true;return mark(circle(p,84),1.55,{track:true,burrow:true,landing:true});
 case '巨尾橫掃':return mark(sector(e,a,205,1.23),.96);
 case '沙穴吞噬':return mark(circle(e,205),1.65,{pull:true});
 case '蛇王蛻皮':return mark(circle(e,90),.82,{decoy:true,dashTo:at(e,150,a+Math.PI*.85)});
 case '日輪光束':return mark(strip(e,a,650,23),1.06,{rotate:true,rotateTotal:1.2,sweep:.78});
 case '聖炎落柱':return mark(circle(p,63),part?.78:.94,{next:part<2});
 case '日曜印記':return mark(circle(p,93),1.1);
 case '光影交替':{const side=part?1-(e.c5Side||0):(e.c5Side=p.x<480?0:1);return mark(halfRoom(e,side),part?3.35:2.0,{next:part===0});}
 case '日蝕審判':{const wedge=part?(e.c5Wedge+Math.PI):a+.45;if(!part)e.c5Wedge=wedge;return mark(safeWedge(e,wedge,255),part?2.5:1.65,{next:part===0,safeAngle:wedge});}
 case '冥砂飛彈':return mark(fan(e,a,500,[-.39,-.13,.13,.39],15),.9,{shots:4,angles:[-.39,-.13,.13,.39]});
 case '王墓守衛':return mark(circle(e,108),.85,{summon:true});
 case '咒印連爆':return mark(circle(p,66),part?.75:.94,{next:part<2});
 case '黃金封棺':e.c5Shield={hp:Math.round(e.maxHp*.065),maxHp:Math.round(e.maxHp*.065),left:4.2};castArt(e,pattern,4.2,'guard');return;
 case '冥界審判':return mark(circle(e,245),1.45);
 case '金翼光刃':return mark(fan(e,a,530,[-.36,0,.36],23),.92,{shots:3,angles:[-.36,0,.36]});
 case '烈日追星':return mark(strip(e,a,460,20),.78,{shots:1,angles:[0],homing:.62,next:part<2});
 case '日冕旋光':return mark([0,Math.PI/2,Math.PI,Math.PI*1.5].map(o=>strip(e,a+o,620,18)),1.05,{rotate:true,rotateTotal:1.8,sweep:Math.PI*.66});
 case '神權鎮壓':return mark(circle(p,76),part?.78:.96,{next:part<2});
 case '日曜護體':e.c5Resist={type:e.c5ResistSide?'magic':'physical',left:3.0};e.c5ResistSide=!e.c5ResistSide;castArt(e,pattern,.60,'guard');return recovery(e,.75);
 case '神翼風暴':return mark([sector(e,a-.6,190,.43),sector(e,a+.6,190,.43)],.90,{shots:4,angles:[-.75,-.42,.42,.75]});
 case '太陽墜擊':e.c5Airborne=true;return mark(circle(p,91),part?1.04:1.18,{dashTo:{x:p.x,y:p.y},landing:true,next:part===0});
 case '日珥環爆':{const bounds=[[0,80],[85,159],[165,241]][part];return mark(circle(e,bounds[1],bounds[0]),part?.78:1.0,{next:part<2});}
 case '永晝之火':{const spots=[{x:220,y:160},{x:710,y:160},{x:480,y:420},{x:180,y:465},{x:780,y:465}];return mark(circle(spots[part],77),part?.68:.95,{next:part<4});}
 case '日蝕終焉':{
  if(!part){const wedge=a+.35;e.c5Wedge=wedge;e.c5EclipseDir=random()<.5?1:-1;return mark(safeWedge(e,wedge,1100,Math.PI/6),2.0,{next:true,safeAngle:wedge,safeHalf:Math.PI/6,opening:0});}
  const wedge=e.c5Wedge,dir=e.c5EclipseDir||1,need=Math.max(3.3,d(e,p)/125+.8);
  // Rotate the next 90° safe sector by a half turn, then lock for the last
  // .9 seconds. Both directions have the same geometry/timing and one strike.
  return mark(safeWedge(e,wedge,1100,Math.PI/4),need,{next:false,safeAngle:wedge,safeHalf:Math.PI/4,safeTurn:{start:wedge,dir,lock:.9},opening:2});
 }
 }
}
export const chapter5Start=(g,e,p,i,random=Math.random)=>sequence(g,e,p,i,0,random);
function nextPart(g,e,p,q){if(q.c7CloneOrder&&!q.next)for(const v of g.enemies)if(v.c5Owner===e.id&&v.c6Part==='mirror')v.hp=0;if(q.next){e.c5Follow={index:e.c5Index,part:q.part+1,left:.20};e.walk=0;}else recovery(e,q.opening||(['沙穴吞噬','冥界審判','太陽墜擊'].includes(q.pattern)?1.45:.85));}
function c7FieldZones(q){
 const t=clamp(q.elapsed/q.total,0,1);
 if(q.kind==='eye')return [circle({x:q.from.x+(q.to.x-q.from.x)*t,y:q.from.y+(q.to.y-q.from.y)*t},1200,112)];
 if(q.kind==='wall'){const x=q.from+(q.to-q.from)*t;return [strip({x,y:0},Math.PI/2,q.gap-72,28),strip({x,y:q.gap+72},Math.PI/2,640-q.gap-72,28)];}
 return q.zones;
}
function c7TickField(e,q,dt,players,strike,move,speed){
 q.elapsed=Math.min(q.total,q.elapsed+dt);q.current=c7FieldZones(q);
 for(const p of players){if(p.hp<=0||p.disconnected||p.inv>0||p.dodge)continue;
  if(q.kind==='slow'&&q.current.some(z=>attackContains(p,z)))p.terrainSlow=Math.max(p.terrainSlow||0,.18);
  if(q.kind==='wind'&&q.current.some(z=>attackContains(p,z))||q.kind==='gravity'){
   const a=q.kind==='gravity'?(q.elapsed<q.total/2?0:Math.PI):q.forceAngle,amount=Math.max(0,speed(p))*(q.kind==='gravity'?.64:.56)*dt;move(p,Math.cos(a)*amount,Math.sin(a)*amount);
  }
 }
 q.tick-=dt;if(q.tick<=0){q.tick+=q.kind==='wall'?.48:.8;strike(e,q.current,q.pattern,{secondary:true,noFx:true,persistent:true});}
 if(q.elapsed>=q.total){delete e.c7Field;castArt(e,q.pattern,.48,'recovery');recovery(e,q.opening||1.1);}
}
export function chapter5BossTick(g,e,dt,players,strike,flash,move,speed=()=>160){
 const p=targetOf(e,players);if(!p)return;
 e.c5Age=(e.c5Age||0)+dt;e.c5Stage=g.stage;e.c5Form=e.c5Form||1;
 if(g.stage==='mirrorhall'&&g.time-(e.c7HistoryAt??-9)>=.24){e.c7HistoryAt=g.time;e.c7History??={};for(const v of players){const h=e.c7History[v.id]??=[];h.push({x:v.x,y:v.y,t:g.time});while(h.length>14)h.shift();}}
 if(isDouble(g.stage)&&e.c5Form===1&&e.hp<=Math.ceil(e.maxHp*formThreshold(g.stage))&&!(g.stage==='skythrone'&&(e.c7Guard||e.telegraph?.pattern==='格擋反擊'))){e.c5Form=2;e.c5Transform=1.45;e.c5Cycle=0;if(g.stage==='skythrone')for(const v of g.enemies)if(v.c5Owner===e.id)v.hp=0;e.c5Shots=[];e.c5Pools=[];delete e.c5Resist;delete e.telegraph;delete e.c5Dash;delete e.c5Follow;delete e.c5Rotate;delete e.c5Shield;delete e.c7Guard;delete e.c7Field;delete e.c7Setpiece;e.c5Burrow=false;e.c5Airborne=false;e.c5Pattern='';delete e.c5Visual;flash('combo',e.x,e.y,0,e.id,{text:g.stage==='skythrone'?'阿斯特拉・天穹神機解放':g.stage==='seathrone'?'利維坦・巨龍解放':'永晝神翼・解放',ttl:1.45});}
 if(e.c5Transform>0){e.c5Transform=Math.max(0,e.c5Transform-dt);e.walk=0;if(!e.c5Transform)recovery(e,.65);return;}
 if(e.c7Setpiece){e.c7Setpiece.left-=dt;if(e.c7Setpiece.left<=0)delete e.c7Setpiece;}
 if(e.c5Visual){e.c5Visual.left-=dt;if(e.c5Visual.left<=0)delete e.c5Visual;}
 if(e.c5Resist){e.c5Resist.left-=dt;if(e.c5Resist.left<=0)delete e.c5Resist;}
 updateShots(e,dt,players,strike,flash);updatePools(e,dt,strike);
 if(e.c7Guard){const q=e.c7Guard;q.left-=dt;e.walk=0;if(q.triggered||q.left<=0){delete e.c7Guard;if(q.triggered)return sequence(g,e,p,e.c5Index,1);castArt(e,q.pattern,.48,'recovery');recovery(e,1.1);}return;}
 if(e.c7Field){c7TickField(e,e.c7Field,dt,players,strike,move,speed);return;}
 if(e.c5Shield){const s=e.c5Shield;s.left-=dt;
 if(s.initialParts){const n=g.enemies.filter(v=>v.c5Owner===e.id&&v.c6Part===s.breakPart&&v.hp>0).length;if(n<s.initialParts){s.hp=Math.min(s.hp,Math.round(s.maxHp*n/2));}}
 if(s.breakPart&&!g.enemies.some(v=>v.c5Owner===e.id&&v.c6Part===s.breakPart&&v.hp>0))s.hp=0;
 if(s.pattern&& (s.hp<=0||s.left<=0)){const broken=s.hp<=0;delete e.c5Shield;for(const v of g.enemies)if(v.c5Owner===e.id&&(v.c6Part==='claw'||v.c6Part===s.breakPart))v.hp=0;castArt(e,s.pattern,.48,'recovery');if(broken)flash('combo',e.x,e.y,0,e.id,{text:'護甲破裂',ttl:1.2});recovery(e,broken?(s.pattern==='崩界護核'||s.pattern==='雙核心破壞'?3:2.4):1);return;}
 if(s.hp<=0){delete e.c5Shield;castArt(e,'黃金封棺',.48,'recovery');flash('combo',e.x,e.y,0,e.id,{text:'封棺破裂',ttl:1.2});e.c5Cycle=(e.c5Cycle||0)+1;recovery(e,2.8);}else if(s.left<=0){delete e.c5Shield;e.c5Cycle=(e.c5Cycle||0)+1;sequence(g,e,p,4);}return;}
 if(e.c5Rotate){const q=e.c5Rotate;if(q.c7Break&&!g.enemies.some(v=>v.c5Owner===e.id&&v.c6Part===q.c7Break&&v.hp>0)){delete e.c5Rotate;recovery(e,3);return;}q.elapsed=Math.min(q.total,q.elapsed+dt);const delta=q.sweep*q.elapsed/q.total,zs=q.zones.map(z=>({...z,angle:z.angle+delta}));q.current=zs;q.tick-=dt;if(q.tick<=0){q.tick+=.22;strike(e,zs,q.pattern,{secondary:true,noFx:true});}if(q.elapsed>=q.total){delete e.c5Rotate;castArt(e,q.pattern,.48,'recovery');recovery(e,q.opening||1.1);}return;}
 if(e.c5Dash){const q=e.c5Dash,l=q.elapsed,old={x:e.x,y:e.y};q.elapsed=Math.min(q.total,q.elapsed+dt);const f=q.elapsed/q.total;move(e,q.from.x+(q.to.x-q.from.x)*f-e.x,q.from.y+(q.to.y-q.from.y)*f-e.y);e.hopHeight=q.q.landing?Math.sin(Math.PI*f)*36:0;if(q.q.pathStrike)strike(e,[lane(old,e,q.q.halfWidth),circle(e,q.q.halfWidth)],q.q.pattern,{secondary:true,noFx:true,hitIds:q.hitIds});if(q.elapsed>=q.total){e.hopHeight=0;e.c5Airborne=false;delete e.c5Dash;if(!q.q.evade){if(q.q.decoy){
 for(const v of g.enemies)if(v.c5Owner===e.id&&v.c5Decoy)v.hp=0;
 const hp=Math.round(e.maxHp*.025),zone=circle(q.from,90),duration=2;
 flashZones(e,attackZones(q.q),q.q.pattern,flash);
 g.enemies.push({id:e.id+'-shell-'+(e.c5AddSerial=(e.c5AddSerial||0)+1),kind:'quicksand-viper',c5Owner:e.id,c5Decoy:true,c5DecoyAt:g.time+duration,summoned:true,x:q.from.x,y:q.from.y,hp,maxHp:hp,cd:999,slow:0,armor:0,frozen:0,pattern:0,telegraph:{...zone,pattern:'蛻皮毒霧',total:duration,remaining:duration,c5:true}});
 }else if(!q.q.pathStrike)hit(e,attackZones(q.q),q.q.pattern,strike,flash);else flashZones(e,attackZones(q.q),q.q.pattern,flash);}castArt(e,q.q.pattern,.48,'recovery');nextPart(g,e,p,q.q);}return;}
 if(e.c5Follow){e.c5Follow.left-=dt;if(e.c5Follow.left<=0){const f=e.c5Follow;delete e.c5Follow;sequence(g,e,p,f.index,f.part);}return;}
 if(e.telegraph){const q=e.telegraph;e.walk=0;if(q.c7Break){const live=g.enemies.filter(v=>v.c5Owner===e.id&&v.c6Part===q.c7Break&&v.hp>0);if(live.length<(q.c7Break==='prism'?2:1)){for(const v of live)v.hp=0;recovery(e,q.c7Break==='gear'?3:2.5);return;}}if(q.c7CloneOrder){const clone=g.enemies.find(v=>v.id===q.c7Caster&&v!==e&&v.hp>0);if(q.c7Caster!==e.id&&!clone){delete e.telegraph;nextPart(g,e,p,q);return;}if(clone&&clone.c7CloneWind)clone.c7CloneWind.left=q.remaining;}else if(q.c7Mirror){const live=g.enemies.filter(v=>v.c5Owner===e.id&&v.c6Part==='mirror'&&v.hp>0);q.c7CloneZones??=q.extra.map((z,i)=>({...z,id:live[i]?.id}));q.extra=q.c7CloneZones.filter(z=>live.some(v=>v.id===z.id));}if(q.track&&q.remaining>q.total*.38){const len=d(q,p),m=Math.min(len,dt*230);if(len>0){q.x+=(p.x-q.x)*m/len;q.y+=(p.y-q.y)*m/len;}}
  if(q.push){for(const v of players)if(attackZones(q).some(z=>attackContains(v,z)))move(v,q.push*speed(v)*.58*dt,0);}
  if(q.pull){for(const v of players){const dist=d(e,v);if(dist<q.radius&&dist>24){const amount=Math.min(dist-24,speed(v)*.76*dt);move(v,(e.x-v.x)/dist*amount,(e.y-v.y)/dist*amount);}}}
  q.remaining=Math.max(0,q.remaining-dt);
  if(q.safeTurn){
   const turn=q.safeTurn,progress=clamp((q.total-q.remaining)/Math.max(.01,q.total-turn.lock),0,1);
   q.safeAngle=turn.start+turn.dir*Math.PI*progress;
   const [first,...extra]=safeWedge(e,q.safeAngle,1100,q.safeHalf);
   Object.assign(q,first,{extra});
  }
  if(q.remaining>0)return;delete e.telegraph;if(q.c7CloneOrder){const clone=g.enemies.find(v=>v!==e&&v.id===q.c7Caster);if(clone){delete clone.c7CloneWind;clone.c5Visual={left:.48,total:.48,pattern:q.pattern};}}if(q.c7Pillar||q.c7Mirrors||q.c7Nodes)e.c7Setpiece={c7Pillar:q.c7Pillar,c7Mirrors:q.c7Mirrors,c7Nodes:q.c7Nodes,left:.58};if(chapterSevenStage(g.stage)&&!q.c7Harmless&&q.pattern!=='逆時重演')e.c7LastZones=attackZones(q).map(z=>({...z,extra:undefined}));e.c5Burrow=false;
  if(q.c7Landing)q.dashTo=pos(q.x,q.y);
  if(q.c7Active){e.c7Field={kind:q.c7Active,pattern:q.pattern,total:q.activeTime,elapsed:0,tick:.15,zones:attackZones(q),current:attackZones(q),from:q.from,to:q.to,gap:q.gap,forceAngle:q.forceAngle,opening:q.opening};castArt(e,q.pattern,q.activeTime);return;}
  if(q.c7Paths){for(const path of q.c7Paths){const range=path.slice(1).reduce((len,v,i)=>len+d(v,path[i]),0),speed=q.pattern==='齒輪迴斬'?235:350;(e.c5Shots??=[]).push({...path[0],path,pathIndex:1,angle:ang(path[0],path[1]),speed,remaining:range/speed+.0001,radius:q.halfWidth||18,pattern:q.pattern,hitIds:[]});}castArt(e,q.pattern);nextPart(g,e,p,q);return;}
  if(q.c7Harmless&&!q.dashTo){castArt(e,q.pattern,.35,'recovery');nextPart(g,e,p,q);return;}
  if(q.burrow){move(e,q.x-e.x,q.y-e.y);}
  if(q.dashTo){setDash(e,q,q.landing?.40:.25);return;}
  if(q.rotate){e.c5Rotate={zones:attackZones(q),current:attackZones(q),pattern:q.pattern,sweep:q.sweep,total:q.rotateTotal,elapsed:0,tick:0,c7Break:q.c7Break,opening:q.opening};castArt(e,q.pattern,q.rotateTotal);return;}
  if(q.shots){const five=q.pattern==='海皇五叉',shared=[];const seven=chapterSevenStage(g.stage);for(const offset of q.angles){spawnShot(e,e.facing+offset,q.c7Tornado?120:q.homing?315:465,q.c7Tornado?464:seven?(q.radius||530):five?590:q.pattern==='毒牙噴射'?420:530,five?20:q.pattern==='金翼光刃'?23:q.pattern==='雷珠追獵'?22:seven?(q.halfWidth||18):15,q.pattern,{homing:q.homing||0,targetId:p.id,pool:q.pool,...(q.c7Return?{returning:true,returnTime:q.radius/465}:{}),...(five?{hitIds:shared}:{})});}if(q.pattern==='神翼風暴')hit(e,attackZones(q),q.pattern,strike,flash);}
  else if(q.summon){callAdds(g,e,g.stage,q.summonKind||'jackal-guard');flashZones(e,attackZones(q),q.pattern,flash);}
  else {hit(e,attackZones(q),q.pattern,strike,flash,{visualDirection:q.push});if(q.pool)(e.c5Pools??=[]).push({...((q.targetPool)?circle(q,q.radius):circle(e,105,65)),remaining:q.pool==='雷霆落海'?2:2.1,tick:.7,pattern:q.pool});}
  castArt(e,q.pattern);nextPart(g,e,p,q);return;
 }
 // Remove dead-owned summoned adds separately in the enemy loop. Decoys never stack.
 if(e.recovery>0){e.walk=0;return;}e.cd=Math.max(0,(e.cd||0)-dt);
 if(e.cd>0){if(d(e,p)>190){const a=ang(e,p);move(e,Math.cos(a)*84*dt,Math.sin(a)*84*dt);e.facing=a;e.walk=1;}else e.walk=0;return;}
 if(g.stage==='skythrone'&&e.c5Form===1&&!e.c7WardUsed&&e.hp<=Math.ceil(e.maxHp*.72)){e.c7WardUsed=true;sequence(g,e,p,1);return;}
 if(g.stage==='skythrone'&&e.c5Form===2&&!e.c7CoreUsed&&e.hp<=Math.ceil(e.maxHp*.22)){e.c7CoreUsed=true;sequence(g,e,p,3);return;}
 if(g.stage==='seathrone'&&e.c5Form===1&&!e.c6WardUsed&&e.hp<=Math.ceil(e.maxHp*.70)){e.c6WardUsed=true;sequence(g,e,p,3);return;}
 const order=isDouble(g.stage)?(e.c5Form===2?[1,4,0,2,3]:[0,4,2,1,3]):[0,1,2,3,4];const i=(g.stage==='seathrone'&&e.c5Form===2?[3,4,1,2,0]:order)[(e.c5Cycle||0)%5];e.c5Cycle=(e.c5Cycle||0)+1;sequence(g,e,p,i);
}
export function c5MobTick(g,e,dt,target,strike,flash,move,sight){
 const m=c5Mob(e.kind);if(!m)return;if(e.c5Owner&&!g.enemies.some(v=>v.id===e.c5Owner&&v.hp>0)){e.hp=0;return;}if(e.c5Decoy){
  e.walk=0;const left=Math.max(0,(e.c5DecoyAt??g.time)-g.time),zone=circle(e,90);
  // Rebuild the warning even if a CC ability cleared it. Only destruction
  // (or boss death) cancels the fuse. Absolute time avoids a same-tick loss.
  if(left>1e-8){e.telegraph={...zone,pattern:'蛻皮毒霧',total:2,remaining:left,c5:true};return;}
  delete e.telegraph;hit(e,[zone],'蛻皮毒霧',strike,flash);e.hp=0;return;
 }
 if(e.c6Part){if(g.time>=e.c6Till){e.hp=0;return;}if(e.c5Visual){e.c5Visual.left-=dt;if(e.c5Visual.left<=0)delete e.c5Visual;}e.walk=0;e.c5Age=(e.c5Age||0)+dt;
 if(e.c6Part==='claw'||['mirror','prism','gear','core'].includes(e.c6Part))return;
 if(e.telegraph){e.telegraph.remaining-=dt;if(e.telegraph.remaining<=0){const q=e.telegraph;delete e.telegraph;hit(e,attackZones(q),'八足圍獵',strike,flash);e.cd=2.4;e.c5Visual={pattern:'八足圍獵',left:.4,total:.4};}return;}
 e.cd-=dt;if(e.cd<=0&&d(e,target)<138)warn(g,e,'八足圍獵',[circle(e,65)],.85);return;}
 e.c5Age=(e.c5Age||0)+dt;e.slow=Math.max(0,(e.slow||0)-dt);
 updateShots(e,dt,g.players,strike,flash);
 if(e.c5Visual){e.c5Visual.left-=dt;if(e.c5Visual.left<=0)delete e.c5Visual;}
 if(e.frozen>0||e.stagger>0||e.blindUntil>g.time){delete e.telegraph;delete e.c5MobCast;e.hopHeight=0;e.walk=0;e.cd=Math.max(e.cd||0,.35);return;}
 if(e.c5MobCast){const c=e.c5MobCast;c.elapsed=Math.min(c.total,c.elapsed+dt);if(m.dash){const old={x:e.x,y:e.y};const f=c.elapsed/c.total;move(e,c.from.x+(c.to.x-c.from.x)*f-e.x,c.from.y+(c.to.y-c.from.y)*f-e.y);e.hopHeight=Math.sin(Math.PI*f)*(m.fly?26:10);if(m.shape==='strip')strike(e,[lane(old,e,m.halfWidth),circle(e,m.halfWidth)],m.attack,{secondary:true,noFx:true,hitIds:c.hitIds});}
  if(c.elapsed>=c.total){delete e.c5MobCast;e.hopHeight=0;if(!c.projectile&&!(m.dash&&m.shape==='strip'))strike(e,attackZones(c.q),m.attack,{secondary:true,noFx:true});e.c5Visual={...c,left:.40,total:.40,pattern:m.attack};e.attackPose=.40;e.mobRest=m.rest;e.cd=1.35;}
  return;
 }
 if(e.telegraph){const q=e.telegraph;q.remaining=Math.max(0,q.remaining-dt);e.walk=0;if(q.remaining<=0){delete e.telegraph;const from={x:e.x,y:e.y},a=e.facing,to=at(e,m.dash&&m.shape==='strip'?m.range:Math.min(m.range,d(e,{x:q.targetX,y:q.targetY})),a);const projectile=['venom','feather','sunblade'].includes(m.effect);e.c5MobCast={q,from,to,angle:a,total:m.travel,elapsed:0,range:q.fxRange||m.range,projectile,hitIds:[]};if(projectile){const offsets=m.effect==='sunblade'?[0]:[-m.halfAngle*.86,0,m.halfAngle*.86];for(const off of offsets)spawnShot(e,a+off,m.range/m.travel,m.range,m.halfWidth||12,m.attack,{mobArt:true});}e.attackPose=m.travel;}return;}
 e.cd=Math.max(0,(e.cd||0)-dt);if(e.mobRest>0){e.walk=0;return;}
 const dist=d(e,target),a=ang(e,target),range=m.range||m.radius;e.facing=a;
 const busy=g.enemies.filter(v=>v!==e&&c5Mob(v.kind)&&v.hp>0&&(v.telegraph||v.c5MobCast)).length;
 if(e.cd<=0&&dist<=range&&busy<2&&sight(e.x,e.y,target.x,target.y,g.walls)){
  const point=m.range?at(e,Math.min(m.range,dist),a):e;const z=m.shape==='circle'?circle(point,m.radius):m.shape==='sector'?sector(e,a,m.range,m.halfAngle):strip(e,a,m.range,m.halfWidth);
  const zones=['venom','feather'].includes(m.effect)?fan(e,a,m.range,[-m.halfAngle*.86,0,m.halfAngle*.86],12):[z];warn(g,e,m.attack,zones,m.windup,{targetX:target.x,targetY:target.y,fxRange:m.shape==='circle'&&m.range?d(e,point):m.range});e.pattern++;return;
 }
 const sign=m.retreat&&dist<m.retreat&&e.cd>.05?-1:dist>range*.77?1:0;move(e,Math.cos(a)*m.speed*sign*dt*(e.slow>0?.5:waterSlow(e,g.time)),Math.sin(a)*m.speed*sign*dt*(e.slow>0?.5:waterSlow(e,g.time)));e.walk=!!sign;
}
export function c5ActorArt(o,stage,track,reduced=false){
 if(o.c6Part==='mirror'){
 const q=o.c7CloneWind,v=o.c5Visual,phase=q?'windup':v?(v.left>.24?'contact':'recovery'):'idle',t=q?1-q.left/q.total:v?(v.left>.24?1-(v.left-.24)/.24:1-v.left/.24):(o.c5Age||0)%1;
 return {...c7BossCel(32,1,phase,t,2),type:'mob',size:154,flip:Math.cos(o.facing||0)<-.15,height:0};
 }
 if(o.c6Part==='claw')return {key:'chapter6-boss-ink',frame:0,cell:192,type:'mob',size:108,flip:Math.cos(o.facing||0)<-.15,height:0};
 if(o.c6Part==='tentacle')return {key:'chapter6-boss-ink',frame:9,cell:192,type:'mob',size:90,flip:Math.cos(o.facing||0)<-.15,height:0};
 if(c5Boss(stage,o)){const n=21+CHAPTER_ELEMENT_IDS.indexOf(stage),form=o.c5Form===2&&!(o.c5Transform>.83)?2:1,idx=o.c5Index??0,q=o.telegraph,v=o.c5Visual;let phase='idle',t=(o.c5Age||0)%1;
 if(o.hp<=0){phase='death';t=1;}else if(o.c5Transform>0){phase='idle';t=0;}else if(q){phase='windup';t=1-q.remaining/q.total;}else if(o.c5Dash){phase='contact';t=o.c5Dash.elapsed/o.c5Dash.total;}else if(o.c5Rotate){phase='contact';t=o.c5Rotate.elapsed/o.c5Rotate.total;}else if(o.c7Field){phase='contact';t=o.c7Field.elapsed/o.c7Field.total;}else if(v){
 const elapsed=Math.max(0,v.total-v.left);
 if(v.mode==='recovery'){phase='recovery';t=elapsed/v.total;}
 else if(v.mode==='guard'){const wind=.15,contact=.22,tail=.23;
  if(elapsed<wind){phase='windup';t=elapsed/wind;}
  else if(v.left<=tail){phase='recovery';t=1-v.left/tail;}
  else{phase='contact';t=Math.min(1,(elapsed-wind)/contact);}
 }else{const contact=Math.min(.20,v.total*.48);if(elapsed<contact){phase='contact';t=elapsed/contact;}else{phase='recovery';t=(elapsed-contact)/(v.total-contact);}}
 }else if(o.hit>0){phase='hurt';t=1-o.hit/.18;}else if(track?.moving&&!reduced){phase='walk';t=(track.distance%76)/76;}
 const art=(n>=31?c7BossCel:n>=26?c6BossCel:chapter5BossCel)(n,form,phase,reduced?1:t,idx);const aim=n>=26&&q&&q.shape&&Math.hypot(q.x-o.x,q.y-o.y)<30&&Number.isFinite(q.angle)?q.angle:o.facing||0;return {...art,type:'boss',size:(n===25||n===30||n===35)?(form===2?322*.7:(n===35?310:274)*.7):166,flip:Math.cos(aim)<-.15,height:o.c5Airborne&&q?Math.min(62,62*(1-q.remaining/q.total)):o.hopHeight||0};}
 if(o.c5Decoy)return {key:'chapter5-boss-ink-v2',frame:9,cell:192,type:'mob',size:96,flip:false,height:0};
 const m=c5Mob(o.kind);if(!m)return null;let phase='idle',t=(o.c5Age||0)%1;
 if(o.telegraph){phase='windup';t=1-o.telegraph.remaining/o.telegraph.total;}else if(o.c5MobCast){phase='contact';t=o.c5MobCast.elapsed/o.c5MobCast.total;}else if(o.c5Visual){phase='recovery';t=1-o.c5Visual.left/o.c5Visual.total;}else if(track?.moving){phase='walk';t=(track.distance%66)/66;}
 return {...(m.stage>=31?c7MobCel:m.stage>=26?c6MobCel:chapter5MobCel)(m.stage,m.index,phase,reduced?1:t),type:'mob',size:74,flip:Math.cos(o.facing||0)<-.15,height:o.hopHeight||0};
}
