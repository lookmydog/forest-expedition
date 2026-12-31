// Gate arrival must be on reachable floor, separated from every nearby door.
// Never use freePosition() alone on a blocked inward offset: it can select
// the old gate trigger, creating an immediate bounce when returning.
import {blocked,routeAround} from './dungeon.mjs';
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
export function safeGraphArrival(entry,walls=[],gates=[],objects=[],width=960){
 const inward=Math.atan2(320-entry.y,width/2-entry.x);
 const doors=[{...entry,radius:41},...gates];
 const usable=p=>!blocked(p.x,p.y,walls,18)&&doors.every(q=>d(p,q)>(q.radius||41)+38)&&objects.every(q=>d(p,q)>58);
 const candidates=[];
 for(const radius of [100,120,145,175,210,250,290])for(const turn of [0,.45,-.45,.9,-.9,1.35,-1.35,1.8,-1.8,2.4,-2.4,Math.PI]){
  const a=inward+turn,p={x:clamp(entry.x+Math.cos(a)*radius,58,width-58),y:clamp(entry.y+Math.sin(a)*radius,58,582)};
  if(!usable(p))continue;
  const next=routeAround(entry.x,entry.y,p.x,p.y,walls,14);
  if(!next)continue;
  if(d(next,p)<1)return p;
  candidates.push(p);
 }
 if(candidates.length)return candidates[0];
 // Valid current layouts always have a local candidate. A wider search is
 // useful for a future unusual room or dense set of optional objects.
 for(let y=70;y<=570;y+=40)for(let x=70;x<=width-70;x+=40){const p={x,y};if(usable(p)&&routeAround(entry.x,entry.y,x,y,walls,14))candidates.push(p);}
 if(candidates.length)return candidates.sort((a,b)=>d(a,entry)-d(b,entry))[0];
 // Last-resort safe floor, protected from immediate reentry even if cramped.
 for(let y=58;y<=582;y+=24)for(let x=58;x<=width-58;x+=24){const p={x,y};if(!blocked(x,y,walls,18)&&doors.every(q=>d(p,q)>(q.radius||41)+8)&&routeAround(entry.x,entry.y,x,y,walls,14))candidates.push(p);}
 return candidates.sort((a,b)=>d(a,entry)-d(b,entry))[0]||{x:entry.x,y:entry.y};
}
export function startEntryGuard(graph,edgeId,entry,arrival,moving){
 // Neutral, already-separated entry can immediately be used deliberately.
 graph.entryGuard=moving||d(entry,arrival)<86?{edgeId,x:entry.x,y:entry.y,radius:41,arrival:{...arrival},blocked:false}:null;
}
export function updateEntryGuard(graph,p,input){
 const q=graph.entryGuard;if(!q)return;
 const distance=d(q,p),neutral=!!input&&Math.hypot(input.dx||0,input.dy||0)<.05&&!p.dodge;
 // A held joystick cannot auto-bounce. Re-arm once released off the door
 // or after genuinely walking far enough into the room.
 if(distance>q.radius+16&&(neutral||(distance>155&&d(p,q.arrival)>65)))graph.entryGuard=null;
}
export function entryGuardBlocks(graph,gate){
 const q=graph.entryGuard;if(!q||gate.edgeId!==q.edgeId)return false;
 q.blocked=true;return true;
}
