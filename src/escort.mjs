// The rescue event owns only its origin-room state; the escort itself belongs
// to the expedition, so room resets cannot duplicate or strand the traveler.
import {blocked,freePosition,moveOnFloor,chase,routeAround,sight} from './dungeon.mjs';
import {linksFor} from './dungeon-graph.mjs';
import {recordTravelerTravel} from './traveler-motion.mjs';
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
export function activeEscort(g){const e=g.escort;return e&&!e.completed&&!g.detour&&g.graph?.current===e.room?e:null;}
export function startEscort(g){
 const r=g.room,m=g.graph,n=m?.nodes[m.current];
 if(!n||n.route!=='rescue'||r.claimed||r.rescue.started||g.escort)return false;
 const target='battle'+(n.wave+1);if(!m.nodes[target])return false;
 g.escort={origin:n.id,room:n.id,target,npc:{...r.npc},safe:null,completed:false,waiting:false};
 r.rescue.started=true;r.notice='旅人已跟上，護送至'+m.nodes[target].name+'的安全撤離點';return true;
}
export function followEscort(g,p,dt){
 const e=activeEscort(g);if(!e)return;
 const npc=e.npc,d=distance(npc,p);npc.walking=false;if(p.hp<=0||d<=38)return;const oldX=npc.x,oldY=npc.y;
 const s=Math.min(d-38,(d>140?260:200)*dt);
 // A smaller collision footprint than the player makes narrow corridors passable.
 if(g.walls?.length)chase(npc,p.x,p.y,s,g.walls,12);
 else moveOnFloor(npc,(p.x-npc.x)/d*s,(p.y-npc.y)/d*s,g.walls,12);
 recordTravelerTravel(npc,oldX,oldY);
}
export function escortReadyForDoor(g,p){
 const e=activeEscort(g);if(!e)return true;
 e.waiting=distance(e.npc,p)>105||!sight(e.npc.x,e.npc.y,p.x,p.y,g.walls);
 return !e.waiting;
}
export function placeEscort(g,p){
 const e=g.escort;if(!e||e.completed||g.detour)return;
 e.room=g.graph.current;e.waiting=false;
 const a=p.facing||0;
 const pos=freePosition(Math.max(50,Math.min(910,p.x-Math.cos(a)*55)),Math.max(50,Math.min(590,p.y-Math.sin(a)*55)),g.walls,14);
 e.npc={...pos,art:'traveler',walking:false,flip:Math.cos(a)<-.15,traveled:0};
 if(distance(e.npc,p)>95||!routeAround(e.npc.x,e.npc.y,p.x,p.y,g.walls,12))e.npc={x:p.x,y:p.y,art:'traveler',walking:false,flip:Math.cos(a)<-.15,traveled:0};
}
export function prepareEscortSafe(g,p){
 const e=activeEscort(g);if(!e||e.room!==e.target||!g.graph.nodes[e.target].cleared)return;
 if(e.safe)return;
 const walls=g.walls||[],avoid=[...(g.graph.gates||[]),...(g.portal?[g.portal]:[]),...(g.chest?[g.chest]:[]),...(g.discovery?[g.discovery]:[])];
 const spots=[{x:720,y:455},{x:240,y:440},{x:710,y:210},{x:250,y:210},{x:480,y:320},{x:480,y:465}];
 const acceptable=o=>!blocked(o.x,o.y,walls,38)&&avoid.every(q=>distance(o,q)>105)&&routeAround(p.x,p.y,o.x,o.y,walls,14);
 const chosen=spots.find(acceptable)||spots.map(o=>freePosition(o.x,o.y,walls,38)).find(acceptable);
 // Last resort: reachable free point around the player's current position.
 e.safe=chosen||freePosition(p.x,p.y,walls,18);
}
export function escortCanFinish(g,p){
 const e=activeEscort(g);return !!(e&&e.room===e.target&&e.safe&&g.graph.nodes[e.target].cleared&&!g.enemies.some(q=>q.hp>0)&&p.hp>0&&distance(p,e.safe)<54&&distance(e.npc,e.safe)<65);
}
// Show the next actual traversable gate, including backtracking out of side rooms.
export function escortNextRoom(g){
 const e=activeEscort(g);if(!e||e.room===e.target)return null;
 const seen=new Set([e.room]),queue=[{id:e.room,first:null}];
 for(let i=0;i<queue.length;i++){
  const {id,first}=queue[i];for(const l of linksFor(g.graph,id)){
   if(l.locked||seen.has(l.to))continue;
   const next=first||l.to;if(l.to===e.target)return next;
   seen.add(l.to);queue.push({id:l.to,first:next});
  }
 }
 return null;
}
