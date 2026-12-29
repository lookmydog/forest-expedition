// Render-only motion. The original gait was three poses over 3*28 world units.
// Keep that exact cycle distance, add in-between painted poses and preserve
// the engine's immediate hit, charge/dodge duration and input availability.
import {PLAYER_GAIT_STEP} from './forest-showcase.mjs';
export const WARRIOR_SMOOTH_KEY='warrior-smooth-motion';
export const WARRIOR_SMOOTH_CELL=224;
export const WARRIOR_WALK_FRAMES=8,WARRIOR_STRIKE_FRAMES=6,WARRIOR_DODGE_FRAMES=6;
export const WARRIOR_WALK_CYCLE=PLAYER_GAIT_STEP*3;
const attacks=new Set(['slash','spin','break','warriorRend','warriorRiposte','warriorCleave','warriorCounter']);
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const phaseFrame=(progress,count)=>Math.min(count-1,Math.floor(clamp(progress,0,1)*count));
const flipFor=(angle,fallback)=>Number.isFinite(angle)&&Math.abs(Math.cos(angle))>.15?Math.cos(angle)<0:!!fallback;
const motion=(frame,kind,flip)=>({key:WARRIOR_SMOOTH_KEY,frame,kind,flip});
export function warriorSmoothPose(o,track,reduced=false){
 if(o?.job!=='warrior'||reduced||!track||!(o.hp>0))return null;
 if(o.dodge){
  const d=o.dodge,p=(d.elapsed||0)/Math.max(.001,d.duration||0);
  const angle=Number.isFinite(d.dx)&&Number.isFinite(d.dy)?Math.atan2(d.dy,d.dx):o.facing;
  return motion(14+phaseFrame(p,WARRIOR_DODGE_FRAMES),'dodge',flipFor(angle,track.flip));
 }
 // Charge thrust and guard keep their established, distinct art.
 if(o.chargeMotion)return null;
 const q=o.pose;
 if(q?.left>0&&attacks.has(q.kind)){
  const elapsed=Math.max(0,q.duration-q.left);
  // Ordinary V2 melee resolves instantly. Only legacy cast preparation
  // has a real delayed impact; never draw the new contact stroke before it.
  if(o.cast?.type==='melee'&&o.cast.remaining>0)return null;
  const offset=q.kind==='slash'&&q.windup>0?Math.min(q.windup,q.duration):0;
  const age=Math.max(0,elapsed-offset),total=Math.max(.001,q.duration-offset);
  const visualDuration=track.moving?Math.min(.18,total):total;
  if(age<visualDuration||!track.moving)return motion(8+phaseFrame(age/visualDuration,WARRIOR_STRIKE_FRAMES),'strike',flipFor(q.facing??o.facing,track.flip));
 }
 if(track.moving){
  const distance=Math.max(0,track.distance||0),p=(distance%WARRIOR_WALK_CYCLE)/WARRIOR_WALK_CYCLE;
  return motion(phaseFrame(p,WARRIOR_WALK_FRAMES),'walk',!!track.flip);
 }
 return null;
}
