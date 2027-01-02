// Chapter 7 V3: moving physical components. All contact geometry is derived
// from the same positions used by the painted sprite renderer.
import {attackContains,attackZones} from './attack-geometry.mjs';
export const V3_KEY='chapter7-v3-parts';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),D=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),A=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x),P=(x,y)=>({x:clamp(x,48,912),y:clamp(y,48,592)}),point=o=>({x:o.x,y:o.y}),lerp=(a,b,t)=>({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t}),at=(o,r,a)=>P(o.x+r*Math.cos(a),o.y+r*Math.sin(a));
const circle=(o,r)=>({...point(o),radius:r,inner:0}),strip=(o,a,r,w)=>({...point(o),radius:Math.max(1,r),shape:'strip',angle:a,halfWidth:w}),lane=(a,b,w)=>strip(a,A(a,b),D(a,b),w),sector=(o,a,r,h)=>({...point(o),radius:r,shape:'sector',angle:a,halfAngle:h}),pathZones=(path,r)=>path.slice(1).flatMap((p,i)=>[lane(path[i],p,r),circle(p,r)]);
const V=(frame,o,w,h=w,angle=0,alpha=1)=>({key:V3_KEY,frame,x:o.x,y:o.y,w,h,angle,alpha});
const params=(kind,total,extra={})=>({kind,total,...extra});
export const v3Stage=stage=>['clocktower','skytemple','skythrone'].includes(stage);
const mobKind={clocktower:'gear-beetle',skytemple:'glyph-spirit',skythrone:'star-core'};
const partList=(g,e,mode)=>g.enemies.filter(v=>v.c5Owner===e.id&&v.c6Part===mode&&v.hp>0);
function spawn(g,e,mode,pts,ratio,frames){
 for(const v of partList(g,e,mode))v.hp=0;
 return pts.map((q,i)=>{const hp=Math.max(1,Math.round(e.maxHp*ratio)),v={id:e.id+'-v3-'+(e.c5AddSerial=(e.c5AddSerial||0)+1),kind:mobKind[g.stage],c5Owner:e.id,c6Part:mode,c6Till:g.time+10,c7PartFrame:frames[i%frames.length],c7PartName:({2:'發條機械臂',3:'過載機芯',6:'光羽柱',10:'刀翼',13:'機械臂',12:'星輪核'})[frames[i%frames.length]],summoned:true,...point(q),hp,maxHp:hp,cd:999,slow:0,armor:0,frozen:0,pattern:0};g.enemies.push(v);return v.id;});
}
const gap=(x,y,half=64)=>[strip({x,y:0},Math.PI/2,Math.max(1,y-half),28),strip({x,y:y+half},Math.PI/2,Math.max(1,640-y-half),28)];
const arc=(o,r,a,b,n=8)=>Array.from({length:n+1},(_,i)=>at(o,r,a+(b-a)*i/n));
function bounce(o,a,r,n=4){
 let x=clamp(o.x,r+38,922-r),y=clamp(o.y,r+38,602-r),dx=Math.cos(a),dy=Math.sin(a),path=[{x,y}];
 for(let i=0;i<n;i++){const tx=dx>1e-6?(922-r-x)/dx:dx< -1e-6?(38+r-x)/dx:Infinity,ty=dy>1e-6?(602-r-y)/dy:dy< -1e-6?(38+r-y)/dy:Infinity,t=Math.max(0,Math.min(tx,ty));if(!Number.isFinite(t))break;x+=dx*t;y+=dy*t;path.push({x,y});if(tx<=ty+1e-6)dx=-dx;if(ty<=tx+1e-6)dy=-dy;}
 return path;
}
function rockPoints(g,e,p,random){
 const out=[],candidates=[P(p.x,p.y),P(180,160),P(480,150),P(780,160),P(180,470),P(480,490),P(780,470)];
 for(let i=0;i<40&&out.length<3;i++){const q=i===0?P(p.x,p.y):P(135+random()*690,125+random()*390);if(D(q,e)>120&&out.every(o=>D(o,q)>188))out.push(q);}
 for(const q of candidates)if(out.length<3&&D(q,e)>120&&out.every(o=>D(o,q)>188))out.push(q);
 return out;
}
export function v3Plan(g,e,p,pattern,part,random=Math.random){
 const a=A(e,p),o=point(e),rule=(zones,t,v3,opt={})=>({zones,t,opt:{v3,...opt}}),pathRule=(paths,r,frame,t,total,opt={},extra={})=>rule(paths.flatMap(v=>pathZones(v,r)),t,params('path',total,{paths,r,frame,...extra}),opt);
 switch(pattern){
 case '巨鐘擺錘':{
  const path=arc(o,215,a-.78,a+.78);return rule(pathZones(path,42),1.15,params('pendulum',3.0,{origin:o,angle:a,r:215,half:.78}),{opening:1.4});
 }
 case '交錯傳動齒輪':{
  const paths=[[{x:78,y:105},{x:882,y:535}],[{x:78,y:535},{x:882,y:105}]];return pathRule(paths,38,1,1.1,2.55,{opening:1.3},{spin:true});
 }
 case '發條牽引':{
  const pts=[at(p,58,a-Math.PI/2),at(p,58,a+Math.PI/2)].map(v=>D(o,v)>370?at(o,370,A(o,v)):v),ids=spawn(g,e,'v3arm',pts,.012,[2]);
  return rule(pts.map(q=>circle(q,48)),1.15,params('arms',1.0,{origin:o,ids,points:pts}),{opening:1.4});
 }
 case '時鐘倒數':{
  if(!part)e.v3GateSide=p.x<480?1:-1;
  const side=e.v3GateSide||1,x=side>0?[245,480,715][part]:[715,480,245][part],y=part===1?210:425;
  return rule(gap(x,y,74),part?1.35:1.5,params('gate',1.3,{x,y,gap:74}),{next:part<2,opening:part===2?1.6:0,safeMove:true});
 }
 case '機芯過載':{
  const core=at(o,76,a),ids=spawn(g,e,'v3clockcore',[core],.024,[3]),paths=Array.from({length:4},(_,i)=>[o,at(o,440,a+i*Math.PI/2+.35)]);
  return rule(paths.flatMap(v=>pathZones(v,28)),1.0,params('burst',2.6,{paths,ids,r:28,frame:1}),{opening:2.6});
 }
 case '聖翼拍擊':{
  if(!part)e.v3WingAngle=a;
  const b=e.v3WingAngle??a,paths=[-1,1].map(s=>arc(o,160,b+s*(part?.16:1.02),b+s*(part?1.02:.16),7));
  return pathRule(paths,46,4,part?.85:1.15,.65,{next:part===0,opening:part?1.5:0},{wing:true});
 }
 case '羽刃插地':{
  const pts=[at(p,100,a-Math.PI/2),point(p),at(p,100,a+Math.PI/2)].map(v=>P(v.x,v.y));
  return rule(pts.map(q=>circle(q,48)),1.18,params('feathers',3.65,{points:pts}),{opening:1.3});
 }
 case '天使狩獵':{
  const start=o,end=at(p,150,a),mid=at(p,150,a+(random()<.5?1:-1)*Math.PI/2),path=[start,lerp(start,mid,.55),mid,lerp(mid,end,.6),end];
  return pathRule([path],46,4,1.15,1.35,{opening:1.6},{moveBoss:true,air:true,wing:true});
 }
 case '光羽枷鎖':{
  const center={x:clamp(p.x,180,780),y:clamp(p.y,185,455)},pts=Array.from({length:6},(_,i)=>at(center,148,i*Math.PI/3)),ids=spawn(g,e,'v3cage',pts,.011,[6]);
  return rule(pts.map((q,i)=>lane(q,pts[(i+1)%6],15)),1.2,params('cage',4.2,{ids,points:pts}),{opening:2,safeMove:true});
 }
 case '審判之翼':{
  const side=random()<.5?1:-1,y=clamp(p.y,245,395),start={x:side>0?60:900,y},end={x:side>0?815:145,y},path=[start,end];
  return rule([lane(start,end,150)],1.90,params('wingSweep',1.65,{path,origin:o,side}),{opening:2,safeMove:true});
 }
 case '破陣長槍':{
  if(!part)e.v3LanceAngle=a;
  const b=e.v3LanceAngle??a,path=part?arc(o,225,b,b+(random()<.5?1:-1)*1.05,8):[at(o,55,b),at(o,clamp(D(o,p)+70,225,420),b)];
  return pathRule([path],part?34:29,8,part?.88:1.05,part?.57:.52,{next:part===0,opening:part?1.25:0},{lance:true});
 }
 case '天穹擒拿':{
  const to=at(o,Math.min(205,D(o,p)),a);return rule([lane(o,to,42),circle(to,47)],.95,params('grab',.68,{origin:o,to,angle:a}),{opening:1.6});
 }
 case '疾風連斬':{
  const q=at(o,Math.min(440,D(o,p)+48),a),path=[o,q];
  return pathRule([path],38,9,part?.82:1.0,.46,{next:part<2,opening:part===2?1.25:0},{moveBoss:true});
 }
 case '槍刃擲返':{
  if(!part){const to=at(o,clamp(D(o,p)+115,280,600),a);return pathRule([[o,to]],26,8,1.1,.8,{next:true},{lance:true,throwing:true,throwTo:{...to,angle:a}});}
  const to=point(e.v3Lance||p),mid=at(lerp(o,to,.5),85,A(o,to)+Math.PI/2);
  return pathRule([[o,mid,to]],35,9,1.1,1.25,{opening:1.8},{moveBoss:true,retrieve:true});
 }
 case '天穹斷界':{
  if(!part)e.v3RiftAngle=a;const b=e.v3RiftAngle??a,angles=[b-.55,b,b+.55],r=100+part*103,pts=angles.map(v=>at(o,r,v)),from=angles.map(v=>at(o,Math.max(26,r-103),v));
  return rule(pts.map(q=>circle(q,49)),part?.85:1.22,params('rifts',.48,{points:pts,from}),{next:part<2,opening:part===2?2:0});
 }
 case '六翼分離':{
  const paths=part===0?[[P(100,110),P(860,525)],[P(860,110),P(100,525)]]:part===1?[[P(100,340),P(860,180)],[P(860,340),P(100,180)]]:[[P(100,500),P(860,125)],[P(860,500),P(100,125)]];
  return pathRule(paths.map(path=>[o,...path,o]),34,10,part?.95:1.2,2.4,{next:part<2,opening:part===2?1.5:0},{wing:true,detached:true});
 }
 case '神機巨掌':{
  const side=part?1-(e.v3HandSide||0):(e.v3HandSide=random()<.5?0:1),from={x:side?900:60,y:100};
  return rule([circle(p,70)],part?1.0:1.25,params('hand',.75,{from,to:point(p),side}),{track:true,next:part===0,opening:part?1.6:0});
 }
 case '星核彈射':{
  const path=bounce(o,a+.31,37,4);return pathRule([path],37,12,1.18,Math.max(2.6,Math.min(5.2,path.slice(1).reduce((s,q,i)=>s+D(path[i],q),0)/385)),{opening:1.45},{spin:true});
 }
 case '天城崩落':{
  if(!part)e.v3RockPlan=rockPoints(g,e,p,random);const pts=e.v3RockPlan||[],q=pts[part];if(!q)return rule([circle(p,56)],1,params('rifts',.4,{points:[p],from:[p]}),{opening:1.5});
  return rule([circle(q,70)],part?.88:1.25,params('rock',.68,{to:q}),{next:part<pts.length-1,opening:part===pts.length-1?1.5:0});
 }
 case '天穹解體':{
  const pts=[at(o,158,a-1.65),at(o,158,a+1.65),at(o,135,a+Math.PI)],ids=spawn(g,e,'v3assembly',pts,.016,[10,13,12]);e.c7AssemblyPending=true;
  return rule([circle(o,80)],1.0,params('assembly',6.1,{ids,points:pts}),{c7Harmless:true,opening:.85});
 }
 }
 return null;
}
function pathPoint(path,f){const lengths=path.slice(1).map((p,i)=>D(path[i],p)),total=lengths.reduce((a,b)=>a+b,0);let dist=total*clamp(f,0,1);for(let i=0;i<lengths.length;i++){if(dist<=lengths[i]||i===lengths.length-1)return lerp(path[i],path[i+1],lengths[i]?clamp(dist/lengths[i],0,1):1);dist-=lengths[i];}return path[0];}
function contact(old,now,r){return [lane(old,now,r),circle(now,r)];}
const alive=(g,id)=>g.enemies.find(v=>v.id===id&&v.hp>0);
export function v3Begin(g,e,q){
 const v=q.v3;e.c7Physical={...v,pattern:q.pattern,part:q.part,next:q.next,opening:q.opening,elapsed:0,objects:[],current:[],warnings:[],hitIds:[],phase:-1,initial:attackZones(q),last:[]};
 if(v.kind==='hand')e.c7Physical.to={x:q.x,y:q.y};
 if(v.kind==='wingSweep'){e.c7Physical.relocate=point(v.path[0]);}
 if(v.kind==='path'&&v.detached)e.c7Detached=true;
 if(v.kind==='assembly')e.c7Detached=true;
}
const clean=(g,e,ids=[])=>{for(const id of ids){const v=alive(g,id);if(v)v.hp=0;}};
export function v3Finish(g,e,v){
 clean(g,e,v.ids);
 if(v.kind==='assembly'){e.c7AssemblyPending=false;delete e.c7Detached;}
 if(v.kind==='path'&&v.detached&&!v.next)delete e.c7Detached;
 if(v.throwing&&v.throwTo)e.v3Lance=v.throwTo;if(v.retrieve)delete e.v3Lance;
 e.hopHeight=0;e.c5Airborne=false;delete e.c7Physical;e.c7Linger={objects:v.objects.filter(o=>v.kind==='rifts'||v.kind==='hand'),left:.20};
}
const choose=(players,o)=>players.filter(p=>p.hp>0&&!p.disconnected).sort((a,b)=>D(a,o)-D(b,o))[0];
function nearestExit(p,z,move){const d=D(p,z)||1;const a=d<.001?0:A(z,p);const step=Math.max(0,z.radius+22-d);if(step)move(p,Math.cos(a)*step,Math.sin(a)*step);}
function installRock(g,e,q){
 const r=52;if((e.c7Rocks||[]).some(v=>D(v,q)<150))return;
 (e.c7Rocks??=[]).push({...point(q),radius:r,until:g.time+3.0,solid:false,id:e.id+'-rock-'+(e.c7RockSerial=(e.c7RockSerial||0)+1)});
}
export function v3TickRocks(g,e){
 if(!e.c7Rocks?.length)return;
 e.c7Rocks=e.c7Rocks.filter(r=>r.until>g.time);
 for(const r of e.c7Rocks){if(r.solid)continue;
  const overlap=[...g.players,...g.enemies].some(v=>v.hp>0&&Math.abs(v.x-r.x)<r.radius+30&&Math.abs(v.y-r.y)<r.radius+30);
  if(!overlap){r.solid=true;g.walls.push({x:r.x-r.radius,y:r.y-r.radius,w:r.radius*2,h:r.radius*2,c7RockOwner:e.id,c7RockId:r.id,until:r.until});}
 }
}
export function v3ExpireWalls(g){if(g.walls?.some(v=>v.c7RockOwner))g.walls=g.walls.filter(v=>!v.c7RockOwner||v.until>g.time&&g.enemies.some(e=>e.id===v.c7RockOwner&&e.hp>0));}
export function v3Tick(g,e,dt,players,strike,flash,move){
 const v=e.c7Physical;if(!v)return false;const oldT=v.elapsed;v.elapsed=Math.min(v.total,v.elapsed+dt);const f=v.elapsed/v.total;v.objects=[];v.current=[];v.warnings=[];
 const damage=(zs,ids=v.hitIds)=>{if(!zs.length)return;v.current.push(...zs);const hp=players.reduce((s,p)=>s+p.hp,0);strike(e,zs,v.pattern,{secondary:true,noFx:true,hitIds:ids});if(players.reduce((s,p)=>s+p.hp,0)<hp)v.hitAny=true;};
 const pulse=(zs)=>{damage(zs);for(const z of zs)flash('chapter5Strike',z.x,z.y,z.radius,e.id,{...z,pattern:v.pattern,ttl:.36,visualDuration:.36});};
 const phase=i=>{if(v.phase!==i){v.phase=i;v.hitIds=[];return true;}return false;};
 if(v.kind==='path'){
  const t=v.returnToOrigin?(f<=.63?f/.63:(1-f)/.37):f;if(v.returnToOrigin)phase(f<=.63?0:1);
  for(let i=0;i<v.paths.length;i++){const path=v.paths[i],now=pathPoint(path,t),old=v.last[i]||path[0],angle=D(old,now)>.01?A(old,now):A(path[0],path[1]);v.last[i]=now;
   if(v.moveBoss&&i===0){const prior=point(e);move(e,now.x-e.x,now.y-e.y);e.facing=angle;e.hopHeight=v.air?Math.sin(Math.PI*f)*52:0;damage(contact(prior,e,v.r));v.objects.push(V(v.frame,at(e,44,angle),v.r*3.1,v.r*2.0,angle));}
   else {damage(contact(old,now,v.r));const size=v.lance?165:v.wing?164:v.r*2.18;v.objects.push(V(v.frame,now,size,v.lance?90:v.wing?112:size,v.spin?v.elapsed*5:angle));}
  }
 }else if(v.kind==='pendulum'){
  const n=Math.min(2,Math.floor(v.elapsed/(v.total/3))),u=clamp(v.elapsed/(v.total/3)-n,0,1),s=n%2?1-u:u,a=v.angle-v.half+2*v.half*s,bob=at(v.origin,v.r,a),old=v.last[0]||bob;
  phase(n);v.last[0]=bob;const pivot=at(v.origin,32,a),center=lerp(pivot,bob,.52);v.objects.push(V(0,{x:center.x,y:center.y-(n===1?0:35)},110,D(pivot,bob)*1.14,a-Math.PI/2,n===1?1:.68));
  if(n===1)damage(contact(old,bob,42));
 }else if(v.kind==='arms'){
  for(let i=0;i<v.ids.length;i++){const arm=alive(g,v.ids[i]);if(!arm)continue;const to=point(arm),length=D(v.origin,to),a=A(v.origin,to),tip=lerp(v.origin,to,Math.min(1,f*2.6));v.objects.push(V(2,lerp(v.origin,tip,.5),Math.max(45,D(v.origin,tip)*1.08),105,a));
   if(f>=.40&&!v['hit'+i]){v['hit'+i]=true;const z=circle(to,48),before=players.map(p=>p.hp);pulse([z]);players.forEach((p,j)=>{if(p.hp<before[j]&&p.hp>0){const dis=D(e,p),d=Math.min(84,Math.max(0,dis-55));if(d)move(p,(e.x-p.x)/dis*d,(e.y-p.y)/dis*d);}});}
  }
  if(!v.ids.some(id=>alive(g,id)))return true;
 }else if(v.kind==='gate'){
  const gyp=Math.max(20,v.gap*(1-f)),zones=gap(v.x,v.y,gyp);
  for(const z of zones){const c={x:z.x,y:z.y+z.radius/2};v.objects.push(V(14,c,80,z.radius*1.08,0));}
  damage(zones);
 }else if(v.kind==='burst'){
  if(!v.ids.some(id=>alive(g,id))) {v.opening=2.8;return true;}
  for(let i=0;i<v.paths.length;i++){const t=clamp((v.elapsed-i*.25)/1.55,0,1);if(t<=0||t>=1)continue;const now=pathPoint(v.paths[i],t),old=v.last[i]||v.paths[i][0];v.last[i]=now;damage(contact(old,now,v.r));v.objects.push(V(v.frame,now,66,66,v.elapsed*6));}
 }else if(v.kind==='feathers'){
  if(oldT===0){pulse(v.points.map(p=>circle(p,48)));v.hitIds=[];}
  const launch=.65,interval=.93,i=Math.floor((v.elapsed-launch)/interval),u=(v.elapsed-launch)-i*interval;
  for(let j=0;j<v.points.length;j++)if(j>i||i<0)v.objects.push(V(5,v.points[j],92,62,-Math.PI/2));
  if(i>=0&&i<v.points.length){const start=v.points[i];if(phase(i)){const p=choose(players,start)||e;v.target=at(start,Math.min(520,D(start,p)+95),A(start,p));v.last=[start];}
   if(u<.42){v.warnings=[lane(start,v.target,22)];v.objects.push(V(5,start,95,62,A(start,v.target)));}
   else{const now=lerp(start,v.target,clamp((u-.42)/.48,0,1)),old=v.last[0]||start;v.last[0]=now;damage(contact(old,now,22));v.objects.push(V(5,now,105,65,A(start,v.target)));}
  }
 }else if(v.kind==='cage'){
  const zs=[];for(let i=0;i<v.ids.length;i++){const a=alive(g,v.ids[i]),b=alive(g,v.ids[(i+1)%v.ids.length]);if(a&&b)zs.push(lane(a,b,15));}
  phase(Math.floor(v.elapsed/.8));damage(zs);if(v.ids.some(id=>!alive(g,id))){v.opening=2.1;return true;}
 }else if(v.kind==='wingSweep'){
  const r=clamp((f-.22)/.78,0,1),now=pathPoint(v.path,r),last=v.last[0]||v.path[0];v.last[0]=now;
  if(f<.22){const to=lerp(v.origin,v.path[0],clamp(f/.22,0,1));move(e,to.x-e.x,to.y-e.y);e.hopHeight=Math.sin(Math.PI*f/.22)*48;}
  else{e.hopHeight=0;move(e,now.x-e.x,now.y-e.y);e.facing=v.side>0?0:Math.PI;damage([lane(last,now,150),strip({x:now.x-18,y:now.y},0,36,150)]);}
  for(const sign of [-1,1])v.objects.push(V(4,{x:e.x,y:e.y+sign*83},180,162,sign>0?Math.PI*.42:-Math.PI*.42));
 }else if(v.kind==='grab'){
  const now=lerp(v.origin,v.to,clamp(f*1.9,0,1));v.objects.push(V(7,now,107,107,v.angle-Math.PI/2));
  if(f>=.56&&!v.didHit){v.didHit=true;const before=players.map(p=>p.hp),z=circle(v.to,47);pulse([lane(v.origin,v.to,42),z]);let hit=false;players.forEach((p,i)=>{if(p.hp<before[i]&&p.hp>0){hit=true;const dist=D(e,p),amt=Math.min(75,Math.max(0,dist-45));if(amt)move(p,(e.x-p.x)/dist*amt,(e.y-p.y)/dist*amt);}});v.opening=hit?.75:1.65;}
 }else if(v.kind==='rifts'){
  if(!v.didHit){v.didHit=true;pulse(v.points.map(q=>circle(q,49)));}
  v.points.forEach((q,i)=>v.objects.push(V(15,lerp(v.from[i],q,.5),Math.max(90,D(v.from[i],q)*1.15),80,A(v.from[i],q))));
 }else if(v.kind==='hand'){
  const p=lerp(v.from,v.to,clamp(f/.70,0,1));v.objects.push(V(7,{x:p.x,y:p.y-45*(1-Math.min(1,f/.7))},150,150,0));
  if(f>=.7&&!v.didHit){v.didHit=true;pulse([circle(v.to,70)]);}
 }else if(v.kind==='rock'){
  v.objects.push(V(11,{x:v.to.x,y:v.to.y-108*(1-f)},150,130,0));
  if(f>=.9&&!v.didHit){v.didHit=true;pulse([circle(v.to,70)]);installRock(g,e,v.to);}
 }else if(v.kind==='assembly'){
  const living=v.ids.map(id=>alive(g,id));if(!living.some(Boolean)){v.opening=3;return true;}
  const i=Math.floor(v.elapsed/.95)%3,cycle=Math.floor(v.elapsed/.95),part=living[i],u=v.elapsed-cycle*.95;
  if(phase(cycle)){const p=part&&choose(players,part);v.zones=part&&p?(i===0?[sector(part,A(part,p),215,.62)]:i===1?[lane(part,at(part,360,A(part,p)),26)]:[circle(p,76)]):[];v.didHit=false;}
  if(part&&u<.58)v.warnings=v.zones||[];
  if(part&&u>=.58&&!v.didHit){v.didHit=true;pulse(v.zones||[]);}
 }
 if(v.elapsed>=v.total&&v.pattern==='審判之翼'&&!v.hitAny)v.opening=2.85;
 if(v.elapsed>=v.total&&v.pattern==='天使狩獵'&&!v.hitAny)v.opening=2.30;
 return v.elapsed>=v.total;
}
export function v3Props(e){
 const out=[...(e.c7Physical?.objects||[]),...(e.c7Linger?.objects||[])],q=e.telegraph,v=q?.v3;
 if(v){
  const f=1-q.remaining/q.total;
  if(v.kind==='pendulum'){const a=v.angle-v.half,bob=at(v.origin,v.r,a),center=lerp(v.origin,bob,.55);out.push(V(0,{x:center.x,y:center.y-28},105,v.r*1.14,a-Math.PI/2,.65+.25*f));}
  if(v.kind==='path'&&!v.moveBoss)for(const path of v.paths){const r=v.r;out.push(V(v.frame,path[0],v.lance?155:v.wing?144:r*2.15,v.lance?90:v.wing?112:r*2.15,A(path[0],path[1]),.65+.25*f));}
  if(v.kind==='hand')out.push(V(7,v.from,150,150,0,.8));
  if(v.kind==='rock')out.push(V(11,{x:v.to.x,y:v.to.y-108},140,120,0,.8));
  if(v.kind==='gate')for(const z of gap(v.x,v.y,v.gap))out.push(V(14,{x:z.x,y:z.y+z.radius/2},80,z.radius*1.08,0,.88));
  if(v.kind==='arms')for(const p of v.points)out.push(V(2,lerp(v.origin,p,.2),95,74,A(v.origin,p),.72));
  if(v.kind==='wingSweep')for(const sign of [-1,1])out.push(V(4,{x:v.path[0].x,y:v.path[0].y+sign*83},180,162,sign>0?Math.PI*.42:-Math.PI*.42,.76));
 }

 for(const r of e.c7Rocks||[])out.push(V(11,r,130,115,0,.95));
 if(e.v3Lance&&!(e.c7Physical?.throwing))out.push(V(8,e.v3Lance,140,96,e.v3Lance.angle||0));
 return out;
}
export function v3PartArt(o){return Number.isInteger(o.c7PartFrame)?{key:V3_KEY,frame:o.c7PartFrame,cell:192,type:'mob',size:o.c7PartFrame===6?105:100,flip:false,height:0}:null;}

export function v3WarningZones(g,e,q){const v=q.v3;if(!v)return null;
 if(v.kind==='arms')return v.ids.flatMap((id,i)=>alive(g,id)?[circle(v.points[i],48)]:[]);
 if(v.kind==='cage'){const zs=[];for(let i=0;i<v.ids.length;i++){const a=alive(g,v.ids[i]),b=alive(g,v.ids[(i+1)%v.ids.length]);if(a&&b)zs.push(lane(a,b,15));}return zs;}
 if(v.kind==='burst'&&!v.ids.some(id=>alive(g,id)))return [];
 return null;
}
