// Only visuals: waiting/idle and a four-frame walk cycle driven by the
// actual displacement of the rescue traveler, not by the render clock.
export const TRAVELER_CELL=144;
// 122 painted pixels per standing cell -> about 108 world units, the V3
// humanoid height. Waiting uses the same scale, without stretching the pose.
export const TRAVELER_V3_SIZE=128;
export const travelerLabelOffset=(frame,size=TRAVELER_V3_SIZE)=>Math.ceil(size*(frame===0?104:122)/TRAVELER_CELL)+13;
export function recordTravelerTravel(npc,oldX,oldY){
 const dx=npc.x-oldX,dy=npc.y-oldY,d=Math.hypot(dx,dy);
 npc.traveled=(npc.traveled||0)+d;npc.walking=d>1e-5;
 if(npc.walking&&Math.abs(dx)>.001)npc.flip=dx<0;
 return d;
}
export function travelerFrame(npc,waiting=false,reduced=false){
 if(waiting)return 0;
 if(reduced||!npc?.walking)return 1;
 return 2+Math.floor((Math.max(0,npc.traveled||0)%80)/80*4)%4;
}
