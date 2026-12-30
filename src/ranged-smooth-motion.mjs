// Pure presentation. All actions, collision, casting times and locomotion
// continue to use the existing engine, with the same 84-unit gait cycle.
import {PLAYER_GAIT_STEP} from './forest-showcase.mjs';
export const RANGED_HERO_CELL=192;
export const RANGED_HERO_KEYS=Object.freeze(['mage-smooth-motion','archer-smooth-motion','fox-smooth-motion','cat-smooth-motion','flower-smooth-motion','summoner-smooth-motion']);
export const RANGED_WALK_FRAMES=8,RANGED_WALK_CYCLE=PLAYER_GAIT_STEP*3;
const clamp=n=>Math.max(0,Math.min(1,n));
const pick=(arr,p)=>arr[Math.min(arr.length-1,Math.floor(clamp(p)*arr.length))];
const flip=(a,f)=>Number.isFinite(a)&&Math.abs(Math.cos(a))>.15?Math.cos(a)<0:!!f;
const rows={
 mage:{cast:{pre:[8,9],hit:[10,18,19,11]},fire:{pre:[16,17],hit:[18,19,10,11]},ice:{pre:[20,21],hit:[22,23,19,11]},lightning:{pre:[20,21],hit:[21,22,23,11]},guard:{pre:[24,25],hit:[25,26,27,24]},magmaMark:{pre:[16,17],hit:[18,19,23,11]},iceWall:{pre:[20,21],hit:[22,23,27,11]},blindMist:{pre:[24,25],hit:[26,25,27,11]},starShift:{pre:[28,29],hit:[29,30,31,15]}},
 archer:{draw:{pre:[8,9],hit:[10,18,19,11]},triple:{pre:[16,17],hit:[18,10,19,11]},rain:{pre:[20,21],hit:[22,23,19,11]},trap:{pre:[24,25],hit:[26,25,27,11]},backshot:{pre:[28,29],hit:[30,29,31,11]},snipe:{pre:[16,17],hit:[18,10,19,11]},eagleFocus:{pre:[28,16],hit:[28,16,31,11]},windPierce:{pre:[29,17],hit:[30,18,19,11]},thornVolley:{pre:[20,21],hit:[22,26,27,11]}},
 fox:{cast:{pre:[8,9],hit:[10,18,19,11]},foxOrbit:{pre:[16,17],hit:[18,19,10,11]},foxClone:{pre:[28,29],hit:[29,30,31,15]},foxCharm:{pre:[20,21],hit:[22,23,19,11]},foxRelease:{pre:[24,25],hit:[25,26,27,24]},foxTail:{pre:[16,17],hit:[18,19,10,11]},foxBind:{pre:[20,21],hit:[22,23,27,11]},foxSoul:{pre:[16,17],hit:[18,19,23,11]},foxDouble:{pre:[24,25],hit:[25,26,27,11]},foxDoubleStrike:{pre:[8,9],hit:[10,18,19,11]}},
 cat:{slash:{pre:[8,9],hit:[9,10,18,11]},moonBlade:{pre:[16,17],hit:[18,19,10,11]},moonStep:{pre:[28,29],hit:[29,30,31,15]},moonField:{pre:[24,25],hit:[25,26,27,24]},moonBurst:{pre:[20,21],hit:[22,23,19,11]},moonTwin:{pre:[16,17],hit:[18,17,19,11]},moonReturn:{pre:[28,29],hit:[30,29,31,15]},moonReap:{pre:[20,21],hit:[22,23,19,11]},moonVeil:{pre:[24,25],hit:[25,26,27,24]}},
 flower:{cast:{pre:[8,9],hit:[10,18,19,11]},vineBolt:{pre:[16,17],hit:[18,19,10,11]},healBloom:{pre:[20,21],hit:[21,22,23,11]},bloomField:{pre:[24,25],hit:[25,26,27,24]},bloomBurst:{pre:[28,29],hit:[29,30,31,11]},thornSeed:{pre:[16,17],hit:[18,19,23,11]},springWard:{pre:[24,25],hit:[25,26,27,24]},pureDew:{pre:[20,21],hit:[22,23,27,11]},spiritBloom:{pre:[28,29],hit:[30,29,31,11]}},
 summoner:{cast:{pre:[8,9],hit:[10,18,19,11]},summonWolf:{pre:[16,17],hit:[18,19,10,11]},summonBird:{pre:[16,17],hit:[17,18,19,11]},summonGolem:{pre:[20,21],hit:[22,23,19,11]},summonResonance:{pre:[24,25],hit:[25,26,27,24]},dreamDeploy:{pre:[24,25],hit:[26,25,27,11]},dreamSwap:{pre:[28,29],hit:[29,30,31,15]},dreamProtect:{pre:[24,25],hit:[25,26,27,24]},dreamBurst:{pre:[20,21],hit:[22,23,27,11]}}
};
export function rangedHeroPose(o,track,reduced=false){
 const table=rows[o?.job];if(!table||!track||o.hp<=0||reduced)return null;
 const key=o.job+'-smooth-motion',q=o.pose;
 const motion=(frame,kind,angle)=>({key,frame,kind,flip:flip(angle,track.flip)});
 if(o.dodge){
  const d=o.dodge,p=(d.elapsed||0)/Math.max(.001,d.duration||0);
  if(o.job==='archer'&&d.style==='archerBack')return motion(pick([30,13,14,15],p),'backshot',q?.facing??o.facing);
  if(o.job==='fox'&&['foxFoldOut','foxFoldBack'].includes(d.style))return motion(pick([28,29,30,31],p),'fox-fold',Math.atan2(d.dy,d.dx));
  return motion(pick([12,13,14,15],p),'dodge',Number.isFinite(d.dx)&&Number.isFinite(d.dy)?Math.atan2(d.dy,d.dx):o.facing);
 }
 if(o.chargeMotion){const c=o.chargeMotion;if(o.job==='cat'&&c.kind==='moonStep')return motion(pick([28,29,30,31],(c.elapsed||0)/Math.max(.001,c.duration||0)),'moon-step',Math.atan2(c.dy,c.dx));return null;}
 // No fake shooting during the 1/2-second charge tiers. While moving, show
 // travel cels; stationary gathering/draw posture holds until release.
 if(o.basicCharge&&!o.basicCharge.release&&!o.cast&&!track.moving){
  const elapsed=o.basicCharge.elapsed||0;
  const frames=o.job==='archer'?[16,17,17]:o.job==='flower'?[20,21,22]:[24,25,26];
  return motion(frames[elapsed<.6?0:elapsed<1?1:2],'charge-hold',o.facing);
 }
 const spec=q&&table[q.kind];
 if(spec&&q.left>0){
  const elapsed=Math.max(0,q.duration-q.left),wind=q.kind==='rain'?.13:q.windup||0;
  // Pre-release pose is permitted only while the actual engine cast exists.
  // Instant skills start with their contact cel, even if legacy pose has windup.
  if(o.cast?.remaining>0){
   const p=clamp(1-o.cast.remaining/Math.max(.001,wind||.13));
   if(!track.moving||elapsed<.10)return motion(pick(spec.pre,p),'windup-'+q.kind,q.facing);
  }else{
   const delayed=['cast','draw','fire','triple','rain'].includes(q.kind)&&wind>0;
   const age=Math.max(0,elapsed-(delayed?wind:0)),total=Math.max(.001,q.duration-(delayed?wind:0));
   const span=track.moving?Math.min(.18,total):total;
   if(age<span||!track.moving)return motion(pick(spec.hit,age/span),'release-'+q.kind,q.facing);
  }
 }
 if(track.moving)return motion(Math.floor((Math.max(0,track.distance||0)%RANGED_WALK_CYCLE)/RANGED_WALK_CYCLE*RANGED_WALK_FRAMES),'walk',track.flip?-Math.PI:0);
 return null;
}
