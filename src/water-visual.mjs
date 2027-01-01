import {WATER_KINDS} from './water-spirit.mjs';
export const WATER_MOTION='water-player-motion',WATER_FX='water-player-fx',WATER_CELL=176,WATER_FX_CELL=192;
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),cel=(n,t)=>Math.min(n-1,Math.floor(clamp(t,0,1)*n));
// Atlas keyframes have a single canonical right-facing orientation.
export const waterFlip=facing=>Math.cos(Number.isFinite(facing)?facing:0)<-1e-6;
export function waterPose(p,track,quiet=false,time=0){
 const q=p.pose,i=WATER_KINDS.indexOf(q?.kind),facing=q?.left>0?q.facing??p.facing:p.facing;
 const pose=frame=>({key:WATER_MOTION,frame,size:96,flip:waterFlip(facing)});
 if(p.hp<=0)return pose(56+7);
 if(p.hurtTime>0)return pose(50+cel(6,1-p.hurtTime/.2));
 if(p.dodge)return pose(28+cel(10,p.dodge.elapsed/p.dodge.duration));
 if(i>=0){const elapsed=q.duration-q.left,phase=elapsed<(q.windup||.18)?cel(10,elapsed/(q.windup||.18)):10+cel(18,(elapsed-(q.windup||.18))/(q.duration-(q.windup||.18)));return pose(88+i*28+(quiet?12:phase));}
 if(p.basicCharge)return pose(64+(p.basicCharge.elapsed>=2?12:0)+cel(12,(p.basicCharge.elapsed%1)));
 if(q?.kind==='waterBasic'||q?.kind==='waterCharge')return pose(38+cel(12,1-q.left/q.duration));
 return pose(track?.moving?12+(quiet?0:Math.floor((track.distance||0)/7)%16):quiet?0:Math.floor(time*9)%12);
}
// The palm was measured on the actual 176px source cels, not the actor's feet.
// Keep guide, replay and live render using the same palm with their own scale.
const handLayouts={world:{size:94,sx:1,sy:1,origin:.93,feet:6},guide:{size:188*.72,sx:.9,sy:.72,origin:.94,feet:0},gif:{size:55/.45,sx:1,sy:1,origin:.93,feet:0}};
export function waterHandAnchor(x,y,facing,tier=0,holding=false,layout='world'){
 const l=handLayouts[layout]||handLayouts.world,px=holding&&tier===2?147:150,py=holding&&tier===2?86:66;
 return {x:x+(waterFlip(facing)?-1:1)*(px/176-.5)*l.size/l.sx,y:y+((py/176-l.origin)*l.size+l.feet)/l.sy};
}
export function waterOrbPosition(q,layout='world'){
 const facing=q.angle??Math.atan2(q.dy||0,q.dx||1),ox=q.fromX??q.x,oy=q.fromY??q.y,
  hand=waterHandAnchor(ox,oy,facing,q.chargeTier||0,false,layout),travel=Math.hypot(q.x-ox,q.y-oy);
 // One constant straight ray from the palm to the projected original max
 // range. Use the invariant total (travelled + remaining), not a short
 // handoff segment. Collision stays on the original ground-plane ray.
 const range=Math.max(1,q.launchRange??(Number.isFinite(q.left)?travel+q.left:325)),
  sx=(handLayouts[layout]||handLayouts.world).sx,sy=(handLayouts[layout]||handLayouts.world).sy,
  vx=Math.cos(facing)*range+ox-hand.x,vy=Math.sin(facing)*range+oy-12-hand.y,t=travel/range;
 return {x:hand.x+vx*t,y:hand.y+vy*t,angle:Math.atan2(vy*sy,vx*sx)};
}
export function waterInk(f,now=0,layout='world'){
 let i=WATER_KINDS.indexOf(f.kind),x=f.x,y=f.y,r=f.radius||0;
 if(f.type==='waterOrb'){if(f.delay>0)return null;const tier=f.chargeTier||0,size=tier===2?58:tier===1?44:36;return {key:'water-player-orbs',frame:tier,...waterOrbPosition(f,layout),w:size,h:size,alpha:1};}
 if(f.kind==='waterOrbVisual'){const tier=f.chargeTier||0,size=f.visualSize||28;return {key:'water-player-orbs',frame:tier,x,y,w:size,h:size,angle:0,alpha:f.alpha??1};}
 if(f.kind==='waterOrbLaunch'){if(f.ttl>.14||f.ttl<=0)return null;const tier=f.tier||0,size=9+tier*2;return {key:'water-player-orbs',frame:tier,...waterHandAnchor(x,y,f.facing||0,tier,false,layout),w:size,h:size,angle:f.facing||0,alpha:.55*Math.min(1,f.ttl/.07)};}
 if(f.kind==='waterCurrent')return {key:'water-player-orbs',frame:3,x,y,w:r*1.94,h:r*1.4,angle:0,alpha:.75};
 if(f.kind==='waterCurrent'||f.kind==='waterChargeImpact'||f.kind==='waterConduct'||f.kind==='waterFreeze'||f.kind==='waterSpring'||f.kind==='waterShieldHit')i=f.kind==='waterShieldHit'?3:f.kind==='waterSpring'?5:1;
 if(i<0||!r)return null;
 const progress=clamp(1-f.ttl/(f.visualDuration||f.ttl||1),0,1),t=f.field?(now*.75)%1:progress,frame=i*12+cel(12,t),alpha=f.field?.68:Math.min(.98,f.ttl*5);
 if(f.shape==='strip')return {frame,x:x+Math.cos(f.angle)*r/2,y:y+Math.sin(f.angle)*r/2,w:r,h:f.halfWidth*2,angle:f.angle,alpha};
 if(f.shape==='sector')return {frame,x:x+Math.cos(f.angle)*r*.55,y:y+Math.sin(f.angle)*r*.55,w:r*.56,h:r*.56,angle:f.angle-Math.PI/2,alpha};
 return {frame,x,y:y-(i===3?35:i===2?r*.45:i===7?r*.25:0),w:i===3?100:r*1.94,h:i===2?r*2.5:i===7?r*2.2:i===3?106:r*1.94,angle:0,alpha};
}
