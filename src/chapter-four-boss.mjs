// Chapter 4 five-skill boss encounters. Shared authoritative attack geometry;
// no extra actor or damage path. Existing enemyStrike handles guard, dodge,
// summons and damage; this module owns timing, movement and telegraphs.
import {attackContains,attackZones} from './attack-geometry.mjs';
import {prepareIceCover,tickIceCover,iceCoverReady,iceBreathZones,clearIceCover} from './fenrir-ice-cover.mjs';
import {tickTornadoGroup,tornadoDanger} from './fenrir-human-hazards.mjs';
export const C4_PATTERNS=Object.freeze({
 frostwood:['鹿角衝鋒','凜霜冰刺','霜域震踏','寒角旋斬','白霜奔襲'],
 glacier:['雙鉗夾擊','冰尾穿刺','碎冰毒彈','玄冰橫掃','潛冰突襲'],
 blizzard:['霜翼俯衝','冰羽亂舞','追風雪旋','寒翼拍擊','蒼穹墜擊'],
 permafrost:['冰拳震地','永凍冰牆','地脈寒震','霜岩重甲','永凍崩界']
});
export const C4_EFFECTS=Object.freeze({
 鹿角衝鋒:0,凜霜冰刺:1,霜域震踏:2,寒角旋斬:3,白霜奔襲:4,
 雙鉗夾擊:5,冰尾穿刺:6,碎冰毒彈:7,碎冰毒潭:8,玄冰橫掃:10,潛冰突襲:11,
 霜翼俯衝:12,冰羽亂舞:13,追風雪旋:14,寒翼拍擊:15,蒼穹墜擊:16,
 冰拳震地:17,永凍冰牆:18,地脈寒震:19,霜岩重甲:20,霜岩碎甲:21,永凍崩界:23
});
const pset=new Set(Object.values(C4_PATTERNS).flat());
export const chapter4Pattern=p=>pset.has(p)||p==='碎冰毒潭'||p==='霜岩碎甲';
export const chapter4Boss=(stage,e)=>!!(C4_PATTERNS[stage]&&e?.kind==='boss'&&!e.secretGuardian);
export const chapter4Hidden=e=>!!(e?.c4Stage==='glacier'&&e.telegraph?.pattern==='潛冰突襲'&&e.telegraph.remaining>.20);
export const chapter4Damage=(stage,e,p)=>!chapter4Boss(stage,e)?1:({碎冰毒潭:.19,追風雪旋:.36,冰羽亂舞:.65,凜霜冰刺:.79,霜域震踏:.94,玄冰橫掃:1.12,霜岩重甲:.38,永凍崩界:1.15}[p]??.86);
export function chapter4ArmorHit(e,amount){
 if(!e?.c4Armor||e.c4Armor.hp<=0)return null;
 const absorbed=Math.min(e.c4Armor.hp,Math.max(0,Math.round(amount)));e.c4Armor.hp-=absorbed;return absorbed;
}
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const angle=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x);
const pos=(x,y)=>({x:clamp(x,38,922),y:clamp(y,38,602)});
const circle=(p,r,inner=0)=>({x:p.x,y:p.y,radius:r,inner});
const at=(a,d,b)=>pos(a.x+Math.cos(b)*d,a.y+Math.sin(b)*d);
const line=(a,b,w)=>({shape:'strip',x:a.x,y:a.y,radius:Math.max(1,dist(a,b)),angle:angle(a,b),halfWidth:w});
const sector=(a,b,r,halfAngle)=>({x:a.x,y:a.y,radius:r,shape:'sector',angle:b,halfAngle});
const timer=(g,e,t)=>t*(e.phase2?.88:1)*(g.hard?.90:1);
function warn(g,e,pattern,zones,seconds,extra={}){
 const [z,...rest]=zones;const duration=timer(g,e,seconds);e.telegraph={...z,pattern,total:duration,remaining:duration,extra:rest,...extra};e.c4Pattern=pattern;e.walk=0;
}
function recover(e,t=.86){e.recovery=t;e.cd=t+.45;e.c4Cast=null;e.walk=0;}
function targetOf(e,players){return [...players].filter(p=>p.hp>0&&!p.disconnected).sort((a,b)=>dist(e,a)-dist(e,b))[0];}
function dashWarn(g,e,p,pattern,segment=0){
 const a=angle(e,p),to=at(e,Math.min(420,Math.max(130,dist(e,p)+60)),a);e.facing=a;warn(g,e,pattern,[line(e,to,pattern==='霜翼俯衝'?44:38)],segment?.66:.88,{dashTo:to,segment,segments:pattern==='白霜奔襲'?3:1});
}
function lanePlan(p){
 const vertical=Math.abs(p.x-480)>Math.abs(p.y-320),max=vertical?960:640;
 const width=142,c=clamp(vertical?p.x:p.y,100,max-100),a=Math.max(0,c-width/2),b=Math.min(max,c+width/2);
 const z=vertical?[
  {shape:'strip',x:a/2,y:0,angle:Math.PI/2,radius:640,halfWidth:a/2},
  {shape:'strip',x:(b+960)/2,y:0,angle:Math.PI/2,radius:640,halfWidth:(960-b)/2}
 ]:[{shape:'strip',x:0,y:a/2,angle:0,radius:960,halfWidth:a/2},{shape:'strip',x:0,y:(b+640)/2,angle:0,radius:960,halfWidth:(640-b)/2}];
 return {zones:z,vertical,a,b};
}
export function chapter4Start(g,e,target,index,random=Math.random){
 const pattern=C4_PATTERNS[g.stage][index],a=angle(e,target);e.c4Stage=g.stage;e.c4Pattern=pattern;e.facing=a;
 switch(pattern){
 case '鹿角衝鋒':case '白霜奔襲':case '霜翼俯衝':dashWarn(g,e,target,pattern);break;
 case '凜霜冰刺':warn(g,e,pattern,[circle(target,48),circle(at(target,100,a+Math.PI/2),43),circle(at(target,100,a-Math.PI/2),43)],1.05);break;
 case '霜域震踏':warn(g,e,pattern,[circle(e,215,66)],1.12);break;
 case '寒角旋斬':warn(g,e,pattern,[sector(e,a,178,Math.PI*5/12)],.78);break;
 case '雙鉗夾擊':{const n=a+Math.PI/2;warn(g,e,pattern,[-1,1].map(sign=>{const from=at(e,sign*67,n);return line(from,at(from,225,a),38);}),.98);break;}
 case '冰尾穿刺':warn(g,e,pattern,[line(e,at(e,Math.min(520,dist(e,target)+90),a),28)],.83);break;
 case '碎冰毒彈':warn(g,e,pattern,[circle(target,48),circle(at(target,110,a+1.2),43),circle(at(target,110,a-1.2),43)],1.12);break;
 case '玄冰橫掃':prepareIceCover(e,random()<.5?-1:1,random);e.c4CoverPreparing=true;e.c4Pattern=pattern;e.walk=0;break;
 case '潛冰突襲':warn(g,e,pattern,[circle(target,92)],1.3,{track:true});break;
 case '冰羽亂舞':warn(g,e,pattern,[-.65,-.32,0,.32,.65].map(o=>line(e,at(e,400,a+o),19)),1.00);break;
 case '追風雪旋':{const zones=[circle(at(e,115,a+1.4),39),circle(at(e,115,a-1.4),39)];warn(g,e,pattern,zones,.85,{spawnTornado:true});break;}
 case '寒翼拍擊':warn(g,e,pattern,[sector(e,a,185,1.15)],.82,{segment:0,segments:2});break;
 case '蒼穹墜擊':warn(g,e,pattern,[circle(target,142)],1.30,{track:true,landing:true,flightFrom:{x:e.x,y:e.y}});break;
 case '冰拳震地':warn(g,e,pattern,[circle(at(e,92,a),91)],.92);break;
 case '永凍冰牆':warn(g,e,pattern,[line(e,at(e,440,a),57)],1.10);break;
 case '地脈寒震':warn(g,e,pattern,[circle(e,240,92)],1.05,{segment:0,segments:2});break;
 case '霜岩重甲':e.c4Armor={hp:Math.round(e.maxHp*.095),maxHp:Math.round(e.maxHp*.095),remaining:3.4,tick:.95};e.walk=0;break;
 case '永凍崩界':{const plan=lanePlan(target);warn(g,e,pattern,plan.zones,1.63,{safeLane:plan});break;}
 }
}
function strikeFx(e,zones,pattern,strike,flash,opt={}){
 strike(e,zones,pattern,{secondary:true,noFx:true,...opt});
 for(const z of zones)flash('chapter4Strike',z.x,z.y,z.radius,e.id,{...z,pattern,ttl:.58});
}
export function chapter4Tick(g,e,dt,players,strike,flash,move,random=Math.random){
 const target=targetOf(e,players);if(!target)return;
 e.c4Stage=g.stage;e.c4Age=(e.c4Age||0)+dt;if(e.c4VisualRelease){e.c4VisualRelease.left=Math.max(0,e.c4VisualRelease.left-dt);if(!e.c4VisualRelease.left)delete e.c4VisualRelease;}if(e.hp<e.maxHp*.5)e.phase2=true;
 if(e.c4Pools?.length){for(const f of e.c4Pools){f.remaining-=dt;f.tick-=dt;if(f.tick<=0&&f.remaining>0){f.tick+=.75;strike(e,[f],'碎冰毒潭',{secondary:true,noFx:true,persistent:true});}}e.c4Pools=e.c4Pools.filter(f=>f.remaining>0);}
 if(e.c4Tornadoes?.length)tickTornadoGroup(e,dt,players,strike,{key:'c4Tornadoes',cooldownKey:'c4TornadoCooldowns',pattern:'追風雪旋'});
 if(e.c4CoverPreparing){tickIceCover(e,dt,strike,(kind,x,y,r,owner,fx)=>flash('chapter4Strike',x,y,r,owner,{...fx,pattern:'巨冰落墜'}));if(iceCoverReady(e)){delete e.c4CoverPreparing;warn(g,e,'玄冰橫掃',iceBreathZones(e),2.25,{coverBreath:true});e.telegraph.total=e.telegraph.remaining=2.25;}return;}
 if(e.c4Armor){const a=e.c4Armor;a.remaining-=dt;a.tick-=dt;if(a.hp<=0){delete e.c4Armor;flash('chapter4Strike',e.x,e.y,80,e.id,{pattern:'霜岩碎甲',ttl:.65});recover(e,2.1);return;}if(a.remaining<=0){delete e.c4Armor;strikeFx(e,[circle(e,190,55)],'霜岩重甲',strike,flash);recover(e,1.2);return;}if(a.tick<=0){a.tick+=1.15;strikeFx(e,[circle(e,133,72)],'霜岩重甲',strike,flash);}return;}
 if(e.c4Dash){const d=e.c4Dash,old={x:e.x,y:e.y};d.elapsed=Math.min(d.total,d.elapsed+dt);const t=d.elapsed/d.total,desired={x:d.from.x+(d.to.x-d.from.x)*t,y:d.from.y+(d.to.y-d.from.y)*t};move(e,desired.x-e.x,desired.y-e.y);e.walk=1;const path=[line(old,e,d.width),circle(e,d.width)];strike(e,path,d.pattern,{secondary:true,noFx:true,hitIds:d.hitIds});if(d.elapsed>=d.total-1e-8){delete e.c4Dash;e.walk=0;e.c4VisualRelease={pattern:d.pattern,left:.28,total:.28,recoveryOnly:true};if(d.segment+1<d.segments)dashWarn(g,e,target,d.pattern,d.segment+1);else recover(e,1.05);}return;}
 if(e.telegraph){const q=e.telegraph;e.walk=0;
  if(q.track&&q.remaining>q.total*.40){const d=dist(q,target),m=Math.min(d,dt*245);if(d>0){q.x+=(target.x-q.x)/d*m;q.y+=(target.y-q.y)/d*m;}}
  q.remaining=Math.max(0,q.remaining-dt);
  // Owl flies along the locked landing trajectory rather than teleporting.
  // Its authoritative body follows the rendered ground anchor. The warning,
  // contact frame, strike area and damage remain unchanged.
  if(q.landing&&q.flightFrom){
   const t=clamp(1-q.remaining/(q.total*.40),0,1),ease=t*t*(3-2*t);
   Object.assign(e,pos(q.flightFrom.x+(q.x-q.flightFrom.x)*ease,q.flightFrom.y+(q.y-q.flightFrom.y)*ease));
  }
  if(q.remaining>1e-8)return;
  delete e.telegraph;e.c4Cast={pattern:q.pattern,left:.52,total:.52};e.attackPose=.52;
  const zones=attackZones(q);
  if(q.dashTo){e.c4Dash={pattern:q.pattern,from:{x:e.x,y:e.y},to:q.dashTo,width:q.halfWidth,elapsed:0,total:.32,segment:q.segment,segments:q.segments,hitIds:[]};flash('chapter4Strike',q.x,q.y,q.radius,e.id,{...q,ttl:.34});return;}
  if(q.track){Object.assign(e,pos(q.x,q.y));}
  if(q.spawnTornado){e.c4Tornadoes=zones.map((z,i)=>({...z,id:'snow-'+i,targetId:players[i%players.length]?.id,angle:i*Math.PI,age:0,remaining:4,total:4,speed:92+i*10,vx:0,vy:0,spawnGrace:.24}));recover(e,.8);return;}
  strikeFx(e,zones,q.pattern,strike,flash);e.c4VisualRelease={pattern:q.pattern,left:.52,total:.52};
  if(q.pattern==='碎冰毒彈')e.c4Pools=zones.map(z=>({...circle(z,z.radius*.75),remaining:3,total:3,tick:.75}));
  if(q.pattern==='玄冰橫掃'){clearIceCover(e);recover(e,1.8);return;}
  if(q.pattern==='寒翼拍擊'&&q.segment===0){warn(g,e,q.pattern,[sector(e,angle(e,target),185,1.15)],.75,{segment:1,segments:2});return;}
  if(q.pattern==='地脈寒震'&&q.segment===0){warn(g,e,q.pattern,[circle(e,120)],.80,{segment:1,segments:2});return;}
  recover(e,['永凍崩界','蒼穹墜擊'].includes(q.pattern)?1.8:.95);return;
 }
 if(e.attackPose>0&&e.c4Cast)e.c4Cast.left=e.attackPose;
 if(e.recovery>0){e.walk=0;return;}
 e.cd=Math.max(0,(e.cd||0)-dt);
 // All five attacks rotate. No permanent immunity. Reposition only if idle
 // and far away, retaining the original screen/collision dimensions.
 if(e.cd>0){if(dist(e,target)>260){const a=angle(e,target);move(e,Math.cos(a)*65*dt,Math.sin(a)*65*dt);e.facing=a;e.walk=1;}else e.walk=0;return;}
 const i=(e.c4Cycle||0)%5;e.c4Cycle=i+1;chapter4Start(g,e,target,i,random);
}
export const C4_BOSS_FRAMES=103;
export function chapter4BossArt(o,stage,reduced=false,track=null){
 const patterns=C4_PATTERNS[stage];if(!patterns||o.kind!=='boss'||o.secretGuardian)return null;
 const pattern=o.telegraph?.pattern||o.c4Dash?.pattern||o.c4Cast?.pattern||o.c4Pattern,index=patterns.indexOf(pattern);
 const step=(v,n)=>Math.max(0,Math.min(n-1,Math.floor(v*n)));
 const base=i=>23+i*16;
 let frame=0,height=0;
 const release=o.c4VisualRelease,ri=patterns.indexOf(release?.pattern);
 if(o.hp<=0)frame=22;
 else if(o.c4Dash&&index>=0)frame=base(index)+6+step(o.c4Dash.elapsed/o.c4Dash.total,4);
 else if(release?.left>0&&ri>=0)frame=base(ri)+(release.recoveryOnly?10+step(1-release.left/release.total,6):9+step(1-release.left/release.total,7));
 else if(o.telegraph&&index>=0){
  const q=o.telegraph;
  const p=clamp(1-q.remaining/q.total,0,1);
  frame=base(index)+(q.coverBreath?3+step(p,3):step(p,6));
  if(q.landing){height=reduced?0:Math.min(44,44*Math.sin(Math.PI*p));}
 }
 else if(index>=0&&o.c4CoverPreparing)frame=base(index)+step(Math.min(1,(o.iceCover?.age||0)/1.5),4);
 else if(index>=0&&o.c4Armor)frame=base(index)+Math.min(9,step(1-o.c4Armor.remaining/3.4,10));
 else if(o.hit>0)frame=13+step(1-o.hit/.18,5);
 else if(!reduced&&track?.moving)frame=4+Math.floor(((track.distance||0)%73)/73*9);
 else if(!reduced)frame=Math.floor((o.c4Age||0)*6)%4;
 return {key:'chapter4-boss-'+stage,frame,type:'boss',size:stage==='permafrost'?174:158,flip:Math.cos(o.facing||0)<-.15,height};
}
