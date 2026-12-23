// Fixed topology library. All coordinates use the original 960 × 640 arena.
// Every combat layout preserves the starting zone and a passable central route.
const rect=(x,y,w,h)=>({x,y,w,h});
export function roomGeometry(stage,variant=0,type='normal'){
 if(type==='corridor'){let walls=[rect(38,205,627,397),rect(665,205,95,155),rect(38,38,40,167),rect(885,205,37,397)];if(stage==='marsh')walls=walls.map(w=>({...w,x:960-w.x-w.w}));if(stage==='ruins')walls.push(rect(390,145,130,60));if(stage==='temple')walls.push(rect(390,38,135,65));if(stage==='shrine')walls.push(rect(388,150,105,55));if(stage==='volcano')walls.push(rect(370,150,140,55));if(stage==='castle')walls.push(rect(470,38,120,72));if(stage==='moonprison')walls.push(rect(360,145,120,60));if(stage==='frost')walls.push(rect(410,38,120,68));if(stage==='astral')walls.push(rect(420,150,124,55));if(stage==='bloom')walls.push(rect(402,38,135,64));if(stage==='toxin')walls.push(rect(360,38,120,60));if(stage==='pollen')walls.push(rect(420,145,120,60));if(stage==='roots')walls.push(rect(470,38,125,64));if(stage==='rose')walls.push(rect(380,145,130,60));return walls;}
 if(type==='sanctuary'||type==='treasure'||type==='trap')return [];
 const n=variant%3;
 if(stage==='forest')return n===0?[rect(130,275,100,58),rect(730,275,100,58)]:n===1?[rect(130,305,130,48),rect(700,305,130,48)]:[rect(170,320,65,105),rect(725,320,65,105)];
 if(stage==='marsh')return n===0?[rect(130,260,140,72),rect(690,360,140,72)]:n===1?[rect(150,370,115,70),rect(700,260,115,70)]:[rect(155,285,110,85),rect(695,285,110,85)];
 if(stage==='shrine')return n===0?[rect(158,268,76,110),rect(726,268,76,110)]:n===1?[rect(154,350,120,58),rect(686,245,120,58)]:[rect(180,245,96,80),rect(684,365,96,80)];
 if(stage==='volcano')return n===0?[rect(130,245,146,78),rect(680,350,138,82)]:n===1?[rect(170,325,80,112),rect(700,210,88,106)]:[rect(125,295,145,68),rect(690,295,145,68)];
 if(stage==='moonprison')return n===0?[rect(155,265,85,105),rect(720,265,85,105)]:n===1?[rect(145,360,130,64),rect(685,255,130,64)]:[rect(165,245,95,76),rect(695,365,95,76)];
 if(stage==='frost')return n===0?[rect(145,245,95,128),rect(720,365,95,78)]:n===1?[rect(125,310,135,68),rect(700,310,135,68)]:[rect(170,220,85,88),rect(705,390,85,88)];
 if(stage==='bloom')return n===0?[rect(145,270,100,95),rect(720,270,100,95)]:n===1?[rect(160,345,120,65),rect(690,250,120,65)]:[rect(170,240,80,130),rect(705,355,80,90)];
 if(stage==='toxin')return n===0?[rect(125,250,138,76),rect(705,355,110,78)]:n===1?[rect(152,345,106,82),rect(690,240,118,72)]:[rect(170,280,75,125),rect(714,280,76,124)];
 if(stage==='pollen')return n===0?[rect(143,260,110,85),rect(707,260,110,85)]:n===1?[rect(152,375,100,66),rect(705,230,102,80)]:[rect(145,290,120,68),rect(695,290,120,68)];
 if(stage==='roots')return n===0?[rect(130,250,115,120),rect(715,340,115,75)]:n===1?[rect(165,340,85,96),rect(710,220,90,96)]:[rect(140,295,135,68),rect(685,295,135,68)];
 if(stage==='rose')return n===0?[rect(144,265,100,105),rect(716,265,100,105)]:n===1?[rect(140,360,135,58),rect(685,235,135,58)]:[rect(170,240,76,140),rect(714,240,76,140)];
 if(stage==='astral')return n===0?[rect(145,265,100,90),rect(715,265,100,90)]:n===1?[rect(155,385,118,60),rect(687,245,118,60)]:[rect(165,235,82,150),rect(713,235,82,150)];
 if(stage==='castle')return n===0?[rect(160,250,85,128),rect(715,250,85,128)]:n===1?[rect(130,365,130,60),rect(700,250,130,60)]:[rect(145,245,110,84),rect(705,365,110,84)];
 if(stage==='ruins')return n===0?[rect(130,260,150,70),rect(680,260,150,70)]:n===1?[rect(130,365,150,65),rect(680,365,150,65)]:[rect(200,300,70,110),rect(690,300,70,110)];
 return n===0?[rect(130,265,98,98),rect(732,265,98,98)]:n===1?[rect(175,340,70,104),rect(715,340,70,104)]:[rect(175,250,100,75),rect(685,250,100,75)];
}
// Only Chapter I's standard story difficulty is an open training arena.
// Corridors retain their structural route; extra protruding obstacles are removed.
export const openChapterOne=(stage,difficulty,endgameMode='')=>!endgameMode&&['forest','marsh','ruins','temple'].includes(stage)&&(difficulty==='normal'||difficulty===false);
export function runRoomWalls(g,variant=0,type='normal'){
 const open=openChapterOne(g.stage,g.difficulty??g.hard,g.endgameMode);
 const geometry=roomGeometry(g.stage,variant,type);
 if(!open)return geometry;
 return type==='corridor'?geometry.slice(0,4):[];
}
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
export const blocked=(x,y,walls,r=15)=>walls.some(o=>x+r>o.x&&x-r<o.x+o.w&&y+r>o.y&&y-r<o.y+o.h);
// Swept movement, with axis sliding. Dash cannot cross a stone wall.
export function moveOnFloor(o,dx,dy,walls=[],radius=15){
 const steps=Math.max(1,Math.ceil(Math.hypot(dx,dy)/9));
 for(let i=0;i<steps;i++){
  const x=clamp(o.x+dx/steps,38,922),y=clamp(o.y+dy/steps,38,602);
  if(!blocked(x,o.y,walls,radius))o.x=x;
  if(!blocked(o.x,y,walls,radius))o.y=y;
 }
}
export function sight(x,y,tx,ty,walls=[]){
 const n=Math.max(1,Math.ceil(Math.hypot(tx-x,ty-y)/12));
 for(let i=1;i<n;i++)if(blocked(x+(tx-x)*i/n,y+(ty-y)*i/n,walls,0))return false;
 return true;
}
export function freePosition(x,y,walls=[],radius=15){
 if(!blocked(x,y,walls,radius))return {x,y};
 for(let d=24;d<300;d+=24)for(let i=0;i<12;i++){const a=i*Math.PI/6;const px=clamp(x+Math.cos(a)*d,38,922),py=clamp(y+Math.sin(a)*d,38,602);if(!blocked(px,py,walls,radius))return {x:px,y:py};}
 return {x:480,y:470};
}
// Visibility graph around padded obstacle corners (small, deterministic pathfinder).
export function routeAround(x,y,tx,ty,walls=[],radius=16){
 const clear=(a,b)=>{const n=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.y-a.y)/9));for(let i=0;i<=n;i++)if(blocked(a.x+(b.x-a.x)*i/n,a.y+(b.y-a.y)*i/n,walls,radius))return false;return true;};
 const nodes=[{x,y},{x:tx,y:ty}];const pad=radius+9;
 for(const o of walls)for(const [px,py] of [[o.x-pad,o.y-pad],[o.x+o.w+pad,o.y-pad],[o.x-pad,o.y+o.h+pad],[o.x+o.w+pad,o.y+o.h+pad]])if(px>=38&&px<=922&&py>=38&&py<=602&&!blocked(px,py,walls,radius))nodes.push({x:px,y:py});
 const d=nodes.map(()=>Infinity),prev=nodes.map(()=>-1),seen=new Set();d[0]=0;
 for(let i=0;i<nodes.length;i++){let u=-1;for(let j=0;j<nodes.length;j++)if(!seen.has(j)&&(u<0||d[j]<d[u]))u=j;if(u<0||!Number.isFinite(d[u]))break;if(u===1)break;seen.add(u);for(let j=0;j<nodes.length;j++){if(seen.has(j)||j===u||!clear(nodes[u],nodes[j]))continue;const next=d[u]+Math.hypot(nodes[u].x-nodes[j].x,nodes[u].y-nodes[j].y);if(next<d[j]){d[j]=next;prev[j]=u;}}}
 if(!Number.isFinite(d[1]))return null;let k=1;while(prev[k]>0)k=prev[k];return nodes[k];
}
export function chase(o,tx,ty,distance,walls=[],radius=16){
 const target={x:tx,y:ty};
 if(!o.path||Math.hypot(o.pathTarget?.x-tx,o.pathTarget?.y-ty)>58||Math.hypot(o.x-o.path.x,o.y-o.path.y)<14||!o.pathTicks){
  o.path=routeAround(o.x,o.y,tx,ty,walls,radius)||target;o.pathTarget=target;o.pathTicks=12;
 }else o.pathTicks--;
 const a=Math.atan2(o.path.y-o.y,o.path.x-o.x);let best=null,score=Infinity;
 for(const turn of [0,.5,-.5,1,-1,1.57,-1.57,2,-2,3.14]){
  const b=a+turn,c={x:o.x,y:o.y};moveOnFloor(c,Math.cos(b)*distance,Math.sin(b)*distance,walls,radius);
  if(Math.hypot(c.x-o.x,c.y-o.y)<distance*.45)continue;
  const s=Math.hypot(o.path.x-c.x,o.path.y-c.y)+Math.abs(turn)*1.5;if(s<score){score=s;best=c;}
 }if(best)Object.assign(o,best);else o.pathTicks=0;
}

// Ritual objectives occupy the open central lane, not the side obstacles.
// Keep a shared row and equal clearance on both sides; avoid overlapping the boss.
export function ritualCorePositions(boss,walls=[],large=false){
 const left=large?320:340,right=large?640:620,minDist=large?145:100;
 for(const y of large?[Math.min(535,boss.y+85),410,500,300,195,125]:[300,195,410,125,500]){
  const pair=[{x:left,y},{x:right,y}];
  if(pair.every(p=>!blocked(p.x,p.y,walls,45)&&Math.hypot(p.x-boss.x,p.y-boss.y)>=minDist&&sight(480,y,p.x,y,walls)))return pair;
 }
 return [freePosition(left,300,walls,45),freePosition(right,300,walls,45)];
}
export const CORE_HIT_ASSIST=14;
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const coreAimDistance=(e,a)=>Math.min(distance(e,a),Math.hypot(e.x-a.x,e.y-25-a.y));
export function chooseCombatTarget(enemies,player,walls=[],aim=null){
 const alive=enemies.filter(e=>e.hp>0),cores=alive.filter(e=>e.ritualAnchor);
 const visible=alive.filter(e=>(!cores.length||!e.ritual)&&sight(player.x,player.y,e.x,e.y,walls));
 const visibleCores=visible.filter(e=>e.ritualAnchor);
 // A tap near the painted crystal locks it; otherwise prioritize the nearest
 // reachable core, not the immune boss or a stale tap on an unrelated monster.
 if(visibleCores.length){
  if(aim){const selected=visibleCores.reduce((a,b)=>coreAimDistance(a,aim)<=coreAimDistance(b,aim)?a:b);if(coreAimDistance(selected,aim)<=64)return selected;}
  return visibleCores.reduce((a,b)=>distance(a,player)<=distance(b,player)?a:b);
 }
 const pool=visible.length?visible:cores.length?cores:alive;
 return pool.reduce((a,b)=>!a||distance(b,aim||player)<distance(a,aim||player)?b:a,null);
}
export function snapRitualAim(enemies,player,walls,point){
 if(!point)return point;
 const cores=enemies.filter(e=>e.ritualAnchor&&e.hp>0&&sight(player.x,player.y,e.x,e.y,walls)&&coreAimDistance(e,point)<=48);
 return cores.length?cores.reduce((a,b)=>coreAimDistance(a,point)<=coreAimDistance(b,point)?a:b):point;
}
