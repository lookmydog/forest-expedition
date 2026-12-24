// Visual-only patrol animation. Four painted frames per monster, distance
// drives the gait so turning, pausing and returning do not cause sliding.
export const PATROL_CELL=144;
export const PATROL_ATLASES=[
 ['wolf','sentry','star_knight'],
 ['wisp','ember','mirror','locksentinel'],
 ['ice_sprite','blight_sprite','venom_moth'],
 ['pollen_priest','seed_wisp','orchid_wisp']
];
const modes={
 wolf:['walk',46],sentry:['walk',37],star_knight:['walk',38],
 wisp:['spirit',48],ember:['spirit',42],mirror:['spirit',52],locksentinel:['spirit',55],
 ice_sprite:['wing',32],blight_sprite:['wing',36],venom_moth:['wing',30],
 pollen_priest:['spirit',50],seed_wisp:['spirit',47],orchid_wisp:['spirit',49],
};
export const PATROL_MOTION=Object.freeze(Object.fromEntries(PATROL_ATLASES.flatMap((rows,i)=>rows.map((kind,row)=>[kind,{key:'patrol-'+i,row,mode:modes[kind][0],stride:modes[kind][1]}]))));
// Tracks actual displacement, not elapsed screen time. Inputs are simulation
// coordinates; no changes to movement speed, collision or attack range.
export function recordPatrolTravel(q,oldX,oldY){
 const dx=q.x-oldX,dy=q.y-oldY,d=Math.hypot(dx,dy);
 q.patrolDistance=(q.patrolDistance||0)+d;
 q.patrolMoving=d>1e-5;
 if(q.patrolMoving){q.patrolFacing=Math.atan2(dy,dx);if(Math.abs(dx)>.001)q.patrolFlip=dx<0;}
 return d;
}
export function patrolPose(q,reduced=false,moving=q.patrolMoving!==false){
 const def=PATROL_MOTION[q.kind];
 if(!def||reduced)return {key:'actor-'+q.kind,frame:undefined,flip:false,bob:0,angle:0,shadow:1,animated:false};
 const phase=(Math.max(0,q.patrolDistance||0)%def.stride)/def.stride;
 // For ground motion the atlas itself moves the feet; never bounce the whole
 // character above the ground. Magical creatures can hover and bank naturally.
 const airborne=def.mode!=='walk',cycle=phase*Math.PI*2,frame=moving?Math.floor(phase*4)%4:1;
 return {key:def.key,frame:def.row*4+frame,flip:!!q.patrolFlip!==(q.kind==='wolf'),bob:moving&&airborne?Math.sin(cycle)*2.6:0,angle:moving&&airborne?Math.sin(cycle)*3*(q.patrolFlip?-1:1):0,shadow:moving&&airborne?1+Math.sin(cycle)*.10:1,animated:true,mode:def.mode};
}
