// Physical Chapter VIII mechanics. Damage zones are the actual moving geometry,
// shared hit ledgers prevent stacked segments/projectiles multiplying one hit.
import {attackContains,attackZones} from './attack-geometry.mjs';
import {chapterEightStage,C8_PATTERNS} from './chapter-eight.mjs';
export const C8_PART_KEY='chapter8-parts';
export const C8_EFFECT_KEY='chapter8-effects';
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),pos=(x,y)=>({x:clamp(x,54,906),y:clamp(y,60,580)}),point=p=>({x:p.x,y:p.y}),d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),angle=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x),mix=(a,b,t)=>({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t}),at=(o,r,a)=>pos(o.x+r*Math.cos(a),o.y+r*Math.sin(a));
const circle=(p,r,inner=0)=>({...point(p),radius:r,inner}),lane=(a,b,w)=>({...point(a),shape:'strip',angle:angle(a,b),radius:Math.max(1,d(a,b)),halfWidth:w}),pathZones=(p,r)=>p.slice(1).flatMap((q,i)=>[lane(p[i],q,r),circle(q,r)]);
const part=(frame,p,w,h=w,a=0,alpha=1)=>({key:C8_PART_KEY,frame,...point(p),w,h,angle:a,alpha});
const fx=(frame,p,w,h=w,a=0,alpha=1)=>({...part(frame,p,w,h,a,alpha),key:C8_EFFECT_KEY});
const between=(f,a,b)=>clamp((f-a)/(b-a),0,1);
const flight=(path,f)=>{const ls=path.slice(1).map((v,i)=>d(path[i],v));let s=ls.reduce((a,b)=>a+b,0)*clamp(f,0,1);for(let i=0;i<ls.length;i++){if(s<=ls[i]||i===ls.length-1)return mix(path[i],path[i+1],ls[i]?clamp(s/ls[i],0,1):1);s-=ls[i]}return path[0]};
const target=(players,p)=>players.filter(v=>v.hp>0&&!v.disconnected).sort((a,b)=>d(a,p)-d(b,p))[0];
const alive=(g,id)=>g.enemies.find(v=>v.id===id&&v.hp>0);
const peer=(g,e)=>g.enemies.find(v=>v!==e&&v.kind==='boss'&&v.c8Polarity&&v.hp>0);
const center={x:480,y:320};
export function c8AllocateTwins(g){
 if(g.stage!=='magnetcave')return;
 const e=g.enemies.find(v=>v.kind==='boss');if(!e||e.c8Polarity)return;
 const total=e.maxHp,split=Math.floor(total/2);Object.assign(e,{hp:total-split,maxHp:total-split,x:350,c8Polarity:1,c8TotalHp:total});
 g.enemies.push({...e,id:e.id+'-negative',hp:split,maxHp:split,x:610,c8Polarity:-1,cd:999});
}
export function c8Follower(g,e,dt,players,move){
 if(g.stage!=='magnetcave'||e.c8Polarity!==-1)return false;
 const lead=peer(g,e);if(!lead){delete e.c8FollowerPose;delete e.c8FollowerActive;e.cd=Math.min(e.cd||0,1);return false;}
 e.c5Stage=g.stage;e.c5Index=lead.c5Index||0;e.facing=angle(e,target(players,e)||lead);e.walk=0;
 if(lead.telegraph?.c8){e.c8FollowerPose={...lead.telegraph,remaining:lead.telegraph.remaining};}else delete e.c8FollowerPose;
 if(lead.c7Physical?.c8){e.c8FollowerActive={elapsed:lead.c7Physical.elapsed,total:lead.c7Physical.total};}else delete e.c8FollowerActive;
 return true;
}
function spawn(g,e,points,frame,kind,ratio=.014){
 const mob={lavavein:'steam-golem',magnetcave:'blue-magnet',deepchasm:'rock-larva',silknest:'cocoon-spirit'}[g.stage];
 return points.map(q=>{const hp=Math.max(1,Math.round(e.maxHp*ratio));const v={id:e.id+'-c8-'+(e.c5AddSerial=(e.c5AddSerial||0)+1),kind:mob,c5Owner:e.id,c6Part:'v3c8-'+kind,c6Till:g.time+12,c8PartFrame:frame,c8PartName:kind,summoned:true,...point(q),hp,maxHp:hp,cd:999,slow:0,armor:0,frozen:0,pattern:0};g.enemies.push(v);return v.id;});
}
function endThrough(o,p,extra=135){const a=angle(o,p),r=d(o,p)+extra;let len=r;const dx=Math.cos(a),dy=Math.sin(a);if(dx>0)len=Math.min(len,(906-o.x)/dx);if(dx<0)len=Math.min(len,(54-o.x)/dx);if(dy>0)len=Math.min(len,(580-o.y)/dy);if(dy<0)len=Math.min(len,(60-o.y)/dy);return at(o,Math.max(0,len),a);}
const anchors=[{x:110,y:100},{x:850,y:100},{x:850,y:540},{x:110,y:540}];
const ring=(o,r,a,n=8,arc=Math.PI*2)=>Array.from({length:n+1},(_,i)=>at(o,r,a+i*arc/n));
const snap=(e,p)=>({x:clamp(p.x,165,795),y:clamp(p.y,170,470)});
const segmentPath=(o,p)=>{const a=angle(o,p),q=endThrough(o,p,85),dist=d(o,q),mid=[.22,.48,.72].map((f,i)=>at(mix(o,q,f),Math.min(84,dist*.2),a+(i%2?1:-1)*Math.PI/2));return [o,...mid,q]};
export function c8Plan(g,e,p,pattern){
 const o=point(e),a=angle(e,p),mate=peer(g,e),other=mate?point(mate):at(e,160,a+Math.PI),rule=(kind,zones,t,total,extra={})=>({zones,t,opt:{c8:{c8:true,kind,total,origin:o,...extra},opening:extra.opening||1.25}});
 switch(pattern){
 case '熔岩踏痕':{const path=segmentPath(o,p);return rule('trail',pathZones(path,34),1.05,3.25,{path,r:34,opening:1.5});}
 case '龜甲翻撞':{const path=[o,endThrough(o,p,200)];return rule('roll',pathZones(path,49),1.25,1.3,{path,r:49,opening:1.5});}
 case '熔流裂谷':{const path=segmentPath(o,p),pts=Array.from({length:6},(_,i)=>flight(path,(i+1)/6));return rule('fissure',pts.map(q=>circle(q,48)),1.2,2.4,{points:pts,r:48});}
 case '蒸氣噴泉':{const pts=(e.c8Lava||[]).slice(-4).map(point);if(!pts.length)pts.push(at(p,78,a+1.5),point(p),at(p,78,a-1.5));return rule('steam',pts.map(q=>circle(q,54)),1.05,2.1,{points:pts,r:54});}
 case '龜甲翻覆':{
  // Pillars are installed before the rolling windup. A player can bait the locked path through one.
  const pts=[{x:175,y:140},{x:785,y:150},{x:480,y:530}].filter(q=>d(q,o)>115);
  const path=[o,endThrough(o,p,470)];return rule('overturn',pathZones(path,49),1.55,1.65,{path,r:49,pillars:pts,opening:1.05});
 }
 case '磁極飛晶':{
  const origins=mate?[o,other]:[o],paths=origins.flatMap((q,i)=>[-.22,.22].map(off=>[q,at(q,560,angle(q,p)+off)]));return rule('crystals',paths.flatMap(v=>pathZones(v,18)),1.1,1.75,{paths,r:18,frames:paths.map((_,i)=>i<2?6:7)});
 }
 case '磁極換位':{
  const end=mate?other:endThrough(o,p,180),paths=mate?[[o,end],[other,o]]:[[o,end]];return rule('swap',paths.flatMap(q=>pathZones(q,40)),1.3,1.20,{paths,mate:mate?.id,r:40});
 }
 case '異極牽引':{const meet=snap(e,p),origins=[at(meet,240,a+Math.PI/2),at(meet,240,a-Math.PI/2)];return rule('attract',[...origins.map(q=>lane(q,meet,23)),circle(meet,82)],1.25,1.9,{origins,meet});}
 case '同極排斥':{const mid=snap(e,p),origin=[at(mid,32,a),at(mid,32,a+Math.PI)],paths=origin.flatMap((q,i)=>[-.40,.40].map(off=>[q,at(q,490,a+i*Math.PI+off)]));return rule('repel',paths.flatMap(q=>pathZones(q,22)),1.05,1.8,{paths,r:22,frames:[6,6,7,7]});}
 case '磁域崩解':{const q=snap(e,center),ids=spawn(g,e,[q],6,'磁域晶核',.032);return rule('magnetcore',[lane(o,q,23),...(mate?[lane(other,q,23)]:[]),circle(q,115)],1.55,3.5,{ids,meet:q,mate:mate?.id,opening:1.4});}
 case '節肢疾行':{const path=segmentPath(o,p);return rule('centipede',pathZones(path,36),1.2,2.05,{path,r:36,opening:1.55});}
 case '百足連踏':{const path=e.c8Segments?.length>2?e.c8Segments.map(point):[o,at(o,63,a+Math.PI),at(o,126,a+Math.PI),at(o,189,a+Math.PI),at(o,252,a+Math.PI)];const points=path.flatMap((q,i)=>[-1,1].map(s=>at(q,41,a+Math.PI/2*s)));return rule('feet',points.map(q=>circle(q,29)),1.15,2.25,{points,r:29,opening:1.5});}
 case '環身盤繞':{const mid=snap(e,p),start=a+.5,r=133,arc=ring(mid,r,start,9,Math.PI*1.57);return rule('coil',pathZones([o,...arc],35),1.45,2.4,{path:[o,...arc],arc,r:35,opening:1.85});}
 case '毒牙噬地':{const q=snap(e,p);return rule('burrow',[circle(q,82)],1.1,1.8,{to:q,r:82,opening:1.9});}
 case '斷節猛襲':{const q=e.c8Segments?.at(-1)||at(o,155,a+Math.PI),ids=spawn(g,e,[q],10,'可破壞尾節',.028);return rule('tail',[circle(q,43)],.95,3.4,{ids,to:q,r:37,opening:1.75});}
 case '裂絲投射':{const pts=anchors.map(point).sort((x,y)=>Math.abs(angle(o,x)-a)-Math.abs(angle(o,y)-a)).slice(0,3);return rule('webcast',pts.map(q=>lane(o,q,19)),1.3,2.5,{points:pts});}
 case '絲網換位':{const pts=(e.c8Web||anchors).map(point),q=pts.sort((x,y)=>d(x,p)-d(y,p))[0],path=[o,q];return rule('webdash',pathZones(path,42),1.1,1.25,{path,r:42});}
 case '虛空絲繭':{const pts=[at(p,105,a+1.35),at(p,105,a-1.35)],ids=spawn(g,e,pts,13,'絲繭',.014);return rule('cocoons',pts.map(q=>circle(q,64)),1.1,3.7,{ids,points:pts,opening:1.15});}
 case '斷線回彈':{const pts=(e.c8Web||anchors.slice(0,3)).map(point);return rule('recoil',pts.flatMap(q=>[lane(o,q,22),circle(q,42)]),1.15,1.8,{points:pts});}
 case '萬絲收束':{const mid=snap(e,p),pts=ring(mid,146,a,5).slice(0,5),ids=spawn(g,e,pts,14,'收束絲柱',.011);return rule('shrink',pts.map((q,i)=>lane(q,pts[(i+1)%pts.length],17)),1.45,4.4,{ids,points:pts,meet:mid,opening:1.65});}
 default:return null;
 }
}
export function c8Warning(g,e,q,p){
 const v=q.c8;if(!v)return;
 if(v.kind==='overturn'&&q.remaining>q.total*.38){v.path=[point(e),endThrough(e,p,470)];const [first,...extra]=pathZones(v.path,v.r);Object.assign(q,first,{extra});}
 if(v.kind==='burrow'&&q.remaining>q.total*.38){v.to=point(p);Object.assign(q,circle(v.to,v.r));}
}
export function c8Begin(e,q){e.c7Physical={...q.c8,pattern:q.pattern,part:q.part,opening:q.opening,elapsed:0,objects:[],current:[],warnings:[],hitIds:[],last:[],phase:-1};}
function reset(v,i){if(v.phase!==i){v.phase=i;v.hitIds=[];return true;}return false;}
const contact=(old,q,r)=>[lane(old,q,r),circle(q,r)];
const lineInk=(a,b,w=32,frame=15)=>part(frame,mix(a,b,.5),d(a,b),w,angle(a,b));
const insertSegs=(e,q,prev)=>{const pts=e.c8Segments??=[point(prev),...Array.from({length:5},(_,i)=>at(prev,38*(i+1),(e.facing||0)+Math.PI))];pts[0]=point(q);for(let i=1;i<pts.length;i++){const prior=pts[i-1],old=pts[i],len=d(prior,old),a=len>.001?angle(prior,old):(e.facing||0)+Math.PI;pts[i]=at(prior,42,a);}};
export function c8Maintain(g,e,dt,strike){
 if(e.c8FlipUntil&&e.c8FlipUntil<=g.time)delete e.c8FlipUntil;
 if(g.stage==='deepchasm'&&!e.c8Segments)insertSegs(e,e,e);
 if(g.stage==='deepchasm'&&!e.c7Physical)insertSegs(e,e,e);
 e.c8Lava=(e.c8Lava||[]).filter(q=>q.until>g.time);
 if(e.c8Lava.length){e.c8LavaTick=(e.c8LavaTick??.75)-dt;if(e.c8LavaTick<=0){e.c8LavaTick+=.85;strike(e,e.c8Lava.map(q=>circle(q,33)),'殘留熔岩',{secondary:true,noFx:true,persistent:true});}}else delete e.c8LavaTick;
}
export function c8Tick(g,e,dt,players,strike,flash,move){
 const v=e.c7Physical;const oldT=v.elapsed;v.elapsed=Math.min(v.total,v.elapsed+dt);const f=v.elapsed/v.total;v.objects=[];v.current=[];v.warnings=[];
 const harm=(zs,ids=v.hitIds)=>{if(zs.length){v.current.push(...zs);strike(e,zs,v.pattern,{secondary:true,noFx:true,hitIds:ids});}};
 const pulse=(zs,frame)=>{harm(zs);for(const q of zs)v.objects.push(fx(frame,q,q.radius*2,q.radius*2,0,.93));};
 const run=(path,t,r,body=e,i=0)=>{const q=flight(path,t),old=point(body);move(body,q.x-body.x,q.y-body.y);body.facing=angle(old,body);harm(contact(old,body,r));v.last[i]=point(body);return old};
 if(v.kind==='trail'||v.kind==='roll'||v.kind==='overturn'){
  if(v.flipped){v.objects.push(...v.pillars.map(q=>part(3,q,96,112)));return v.elapsed>=v.total;}
  const old=run(v.path,f,v.r);
  if(v.kind==='trail'){const i=Math.floor(v.elapsed/.43);if(v.trailPhase!==i){v.trailPhase=i;const q={...point(e),until:g.time+3.1};(e.c8Lava??=[]).push(q);if(e.c8Lava.length>7)e.c8Lava.shift();}v.objects.push(fx(0,old,90,58,0,.82));}
  if(v.kind==='overturn'){for(const q of v.pillars)v.objects.push(part(3,q,96,112));if(v.pillars.some(q=>contact(old,e,v.r+21).some(z=>attackContains(q,z)))){v.flipped=true;v.opening=2.8;v.total=v.elapsed+.68;flash('combo',e.x,e.y-44,0,e.id,{text:'龜甲翻覆・腹部破綻',ttl:1.3});}}
 }else if(v.kind==='fissure'||v.kind==='steam'||v.kind==='feet'){
  const count=v.kind==='feet'?Math.ceil(v.points.length/2):v.points.length,i=Math.min(count-1,Math.floor(f*count));const pts=v.kind==='feet'?v.points.slice(i*2,i*2+2):[v.points[i]],u=f*count-i;
  if(reset(v,i))v.didPulse=false;
  if(u<.35)v.warnings=pts.map(q=>circle(q,v.r));
  else{if(!v.didPulse){v.didPulse=true;pulse(pts.map(q=>circle(q,v.r)),v.kind==='steam'?2:v.kind==='feet'?8:0);}
   for(const q of pts)v.objects.push(fx(v.kind==='steam'?2:v.kind==='feet'?8:0,q,v.r*2,v.r*2,0,Math.sin(Math.PI*u)*.6+.35));}
 }else if(v.kind==='crystals'||v.kind==='repel'){
  for(let i=0;i<v.paths.length;i++){const path=v.paths[i],t=between(f,i%2*.14,1),q=flight(path,t),old=v.last[i]||path[0];if(t>0)harm(contact(old,q,v.r));v.last[i]=q;v.objects.push(part(v.frames[i],q,v.r*2.8,v.r*2.8,angle(path[0],path[1])+.6*v.elapsed));}
 }else if(v.kind==='swap'){
  run(v.paths[0],f,v.r);const mate=alive(g,v.mate);if(mate)run(v.paths[1],f,v.r,mate,1);
 }else if(v.kind==='attract'){
  const u=between(f,0,.73);
  for(let i=0;i<2;i++){const q=mix(v.origins[i],v.meet,u),old=v.last[i]||v.origins[i];if(f<.75)harm(contact(old,q,23));v.last[i]=q;v.objects.push(part(i?7:6,q,64,64));}
  if(f>=.73){if(reset(v,1))harm([circle(v.meet,82)]);v.objects.push(fx(3,v.meet,164,164,0,1-between(f,.73,1)*.8));}
 }else if(v.kind==='magnetcore'){
  if(!alive(g,v.ids[0])){v.opening=2.8;return true;}
  const zones=[lane(e,v.meet,23)];v.objects.push(fx(5,mix(e,v.meet,.5),d(e,v.meet),46,angle(e,v.meet),.83));
  const mate=alive(g,v.mate);if(mate){zones.push(lane(mate,v.meet,23));v.objects.push(fx(5,mix(mate,v.meet,.5),d(mate,v.meet),46,angle(mate,v.meet),.83));}
  if(f<.72){reset(v,Math.floor(v.elapsed/.9));harm(zones);}
  else{if(reset(v,99))harm([circle(v.meet,115)]);v.objects.push(fx(3,v.meet,230,230,0,.93));}
 }else if(v.kind==='centipede'||v.kind==='coil'){
  const old=run(v.path,f,v.r);insertSegs(e,e,old);v.current.push(...e.c8Segments.slice(1).map(q=>circle(q,27)));
  harm(e.c8Segments.slice(1).map(q=>circle(q,27)));
 }else if(v.kind==='burrow'){
  if(oldT===0)v.to=point(target(players,e)||v.to);
  if(f<.57){const p=target(players,e);if(p){const len=d(v.to,p),step=Math.min(len,200*dt);if(len)v.to=mix(v.to,p,step/len);}e.c5Burrow=true;v.warnings=[circle(v.to,v.r)];}
  else if(f<.78){v.warnings=[circle(v.to,v.r)];}
  else{e.c5Burrow=false;if(!v.didHit){v.didHit=true;move(e,v.to.x-e.x,v.to.y-e.y);delete e.c8Segments;insertSegs(e,e,e);harm([circle(e,v.r)]);}v.objects.push(part(11,e,v.r*2,v.r*2,0,1-between(f,.8,1)*.7));}
 }else if(v.kind==='tail'){
  const tail=alive(g,v.ids[0]);if(!tail){v.opening=2.8;return true;}
  const p=target(players,tail);if(p){const old=point(tail),len=d(tail,p),r=Math.min(len,135*dt);if(len)move(tail,(p.x-tail.x)*r/len,(p.y-tail.y)*r/len);reset(v,Math.floor(v.elapsed/.8));harm(contact(old,tail,v.r));}
 }else if(v.kind==='webcast'){
  for(let i=0;i<v.points.length;i++){const q=v.points[i],u=between(f,i*.16,i*.16+.45),tip=mix(e,q,u);if(u>0){v.objects.push(lineInk(e,tip,34));if(u<1)harm([lane(e,tip,19)]);}}
  if(f>.68)e.c8Web=v.points.map(point);
 }else if(v.kind==='webdash'){
  const old=run(v.path,f,v.r);v.objects.push(lineInk(v.path[0],v.path[1],36),fx(9,old,92,58,angle(old,e),.8));
 }else if(v.kind==='cocoons'){
  const active=v.ids.map(id=>alive(g,id)).filter(Boolean);if(!active.length){v.opening=2.2;return true;}
  for(const c of active){if(f>.73){if(reset(v,1))harm(active.map(q=>circle(q,64)));v.objects.push(fx(11,c,128,128,0,.85));}}
 }else if(v.kind==='recoil'){
  for(let i=0;i<v.points.length;i++){const q=v.points[i],mid=mix(v.origin,q,.5),a=mix(mid,v.origin,f),b=mix(mid,q,f),oldA=v.last[i*2]||mid,oldB=v.last[i*2+1]||mid;harm([...contact(oldA,a,21),...contact(oldB,b,21)]);v.last[i*2]=a;v.last[i*2+1]=b;v.objects.push(lineInk(a,mix(a,v.origin,.35),28),lineInk(b,mix(b,q,.35),28));}
 }else if(v.kind==='shrink'){
  const live=v.ids.map(id=>alive(g,id));if(!live.some(Boolean)){v.opening=2.8;return true;}
  const scale=1-.42*f,zs=[];
  for(let i=0;i<live.length;i++){const p=live[i];if(p){const q=mix(v.meet,v.points[i],scale);move(p,q.x-p.x,q.y-p.y);}}
  for(let i=0;i<live.length;i++){const a=live[i],b=live[(i+1)%live.length];if(a&&b){zs.push(lane(a,b,17));v.objects.push(lineInk(a,b,33));}}
  if(!zs.length){v.opening=2.4;return true;}reset(v,Math.floor(v.elapsed/.8));harm(zs);
 }
 return v.elapsed>=v.total;
}
export function c8Finish(g,e,v){
 for(const id of v.ids||[]){const o=alive(g,id);if(!o)continue;if(v.kind==='cocoons'){o.c6Part=undefined;o.c6Till=undefined;o.c8PartFrame=undefined;o.kind='web-spider';o.cd=.65;o.maxHp=o.hp=Math.min(o.maxHp,105);}else o.hp=0;}
 if(v.kind==='recoil')e.c8Web=[];
 if(v.kind==='overturn'&&v.flipped)e.c8FlipUntil=g.time+v.opening;
 e.c5Burrow=false;delete e.c7Physical;
}
export function c8PartArt(o){return Number.isInteger(o.c8PartFrame)?{key:C8_PART_KEY,frame:o.c8PartFrame,cell:192,type:'mob',size:o.c8PartFrame===14?106:92,flip:false,height:0}:null;}
export function c8Props(e,time){
 const out=[...(e.c7Physical?.c8?e.c7Physical.objects:[])],q=e.telegraph,v=q?.c8;
 for(const lava of e.c8Lava||[])out.push(fx(0,lava,66,66,0,.72));
 if(v?.kind==='overturn')for(const q of v.pillars)out.push(part(3,q,96,112));
 if(v?.kind==='attract')v.origins.forEach((q,i)=>out.push(part(i?7:6,q,64)));
 if(v?.kind==='magnetcore')out.push(lineInk(e,v.meet,24));
 if(v?.kind==='webdash')out.push(lineInk(v.path[0],v.path[1],28));
 if(v?.kind==='recoil')for(const q of v.points)out.push(lineInk(e,q,30));
 if(e.c8Web?.length&&!['webcast','webdash','recoil'].includes(e.c7Physical?.kind)&&!v)for(const q of e.c8Web)out.push({...lineInk(e,q,12),alpha:.32});
 if(e.c5Stage==='deepchasm'&&!e.c5Burrow&&e.c8Segments?.length){const pts=e.c8Segments;for(let i=pts.length-1;i>=1;i--){if(i===pts.length-1&&e.c7Physical?.kind==='tail')continue;const q=pts[i],a=angle(q,pts[i-1]);out.push(part(i===pts.length-1?10:9,{x:q.x,y:q.y-18},94,84,a+Math.PI+Math.sin(time*9+i)*.065));}}
 return out;
}
export function c8BodyArt(e){

 const v=e.c7Physical;if(e.c5Stage==='lavavein'&&(v?.kind==='roll'||v?.kind==='overturn'||e.c8FlipUntil>0)){if(v?.kind==='overturn'&&v.flipped||e.c8FlipUntil>0)return {key:C8_PART_KEY,frame:1,cell:192,type:'boss',size:166,flip:false,height:0};}
 return null;
}
// One logical enemy for every body point. Returning its points (rather than
// spawning damageable enemies for each segment) guarantees one hit per attack.
export function c8HitPoints(e){
 if(!e.c8Segments?.length||e.c5Burrow||e.hp<=0)return [e];
 const tail=e.c7Physical?.kind==='tail',pts=e.c8Segments.slice(1,tail?-1:undefined);return [e,...pts];
}
