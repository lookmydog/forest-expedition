// New gates must be placed away from every living connected player.
// All positions use existing world coordinates, walls and trigger radii.
import {blocked,routeAround} from './dungeon.mjs';
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const live=players=>players.filter(p=>p.hp>0&&!p.disconnected);
export const PORTAL_CLEARANCE=58;
export function protectNewGate(gate,players){
 const ids=live(players).filter(p=>dist(p,gate)<gate.radius+12).map(p=>p.id);
 if(ids.length)gate.waitForExit=ids;else delete gate.waitForExit;
 return gate;
}
export function placeNewGate(gate,players,walls=[],{axis=null,reserved=[]}={}){
 const radius=gate.radius||41,people=live(players),base={x:gate.x,y:gate.y};
 const free=q=>!blocked(q.x,q.y,walls,radius);
 const away=q=>people.every(p=>dist(p,q)>=radius+PORTAL_CLEARANCE);
 const clear=q=>reserved.filter(Boolean).every(p=>dist(p,q)>=radius+(p.radius||24)+12);
 const reachable=q=>!walls.length||people.every(p=>!!routeAround(p.x,p.y,q.x,q.y,walls,14));
 // Already-safe canonical portal stays where it was. Fixed corridor portals
 // are not shifted off their designed routes; the exit latch is the fallback.
 if(axis==='fixed'||free(base)&&away(base))return protectNewGate({...gate,...base},players);
 const candidates=[];
 const add=(x,y)=>{const q={x:clamp(x,55,905),y:clamp(y,55,585)};if(!candidates.some(p=>dist(p,q)<1))candidates.push(q);};
 const along=axis==='x'||axis==='y';
 if(along){
  for(const d of [110,-110,150,-150,200,-200,250,-250,310,-310,380,-380])add(base.x+(axis==='x'?d:0),base.y+(axis==='y'?d:0));
 }else{
  for(const r of [120,170,230,300,390,480])for(let i=0;i<12;i++){const a=i*Math.PI/6;add(base.x+Math.cos(a)*r,base.y+Math.sin(a)*r);}
  for(let y=80;y<=560;y+=80)for(let x=80;x<=880;x+=80)add(x,y);
 }
 const found=candidates.find(q=>away(q)&&clear(q)&&free(q)&&reachable(q));
 return protectNewGate({...gate,...(found||base)},players);
}
// Disarm only players initially occupying the portal. State is serialized
// with the gate and does not change as other players approach it later.
export function gateCanEnter(gate,players){
 if(!gate)return false;
 if(!gate.waitForExit?.length)return true;
 const still=live(players).filter(p=>gate.waitForExit.includes(p.id)&&dist(p,gate)<=gate.radius+12).map(p=>p.id);
 if(still.length){gate.waitForExit=still;return false;}
 delete gate.waitForExit;return true;
}
