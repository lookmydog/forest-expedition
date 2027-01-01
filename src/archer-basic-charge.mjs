import {rangedFxLoop} from './ranged-smooth-vfx.mjs';
import {ARCHER_PIERCE,archerPierceWeight} from './archer-role-balance.mjs';
// Archer's two releases are basic attacks, never the snipe or windPierce skill.
// A bounded total damage budget includes all four possible piercing contacts.
export const ARCHER_CHARGE=Object.freeze({minRange:445,rangeBonus:45,rangeCap:515,snipeSpeed:1160,pierceSpeed:1050,maxTargets:ARCHER_PIERCE.charged.length,weights:ARCHER_PIERCE.charged});
export const basicChargeJob=job=>job==='warrior'||job==='archer'||job==='summoner'||job==='fox'||job==='mage'||job==='cat'||job==='flower'||job==='fenrir'||job==='water';
export const archerChargeRange=reach=>Math.min(ARCHER_CHARGE.rangeCap,Math.max(ARCHER_CHARGE.minRange,reach+ARCHER_CHARGE.rangeBonus));
export function archerChargeFactor(tier,cd){
 const interval=Math.max(.1,cd),hold=tier===2?2:1;
 // Stage two accounts for every possible target, not just the primary.
 return Math.min(tier===2?2.7:2.4,(hold+interval)/interval*(tier===2?.96/ARCHER_PIERCE.charged.reduce((a,b)=>a+b,0):.74));
}
export const archerChargeWeight=(tier,hitIndex)=>tier===2?archerPierceWeight('charged',hitIndex):hitIndex===0?1:0;
export function archerChargeShot(q,time=0,reduced=false){
 if(q.type!=='archerChargeArrow')return null;
 const tier=q.chargeTier===2?2:1,a=Number.isFinite(q.angle)?q.angle:Math.atan2(q.dy||0,q.dx||0),width=tier===2?100:82,height=tier===2?30:23,
  frame='ABCD'[reduced?1:Math.floor(Math.max(0,time)/68)%4];
 // Head of the actual travelling arrow stays close to the contact point.
 // Tapered ink tail extends behind it; it is never a second attack.
 const base=tier===2?'archerChargePierce':'archerChargeSnipe';
 return {art:rangedFxLoop('archer',base+'A',time,reduced,544)||base+frame,width,height,angle:a,x:q.x-Math.cos(a)*width*.42,y:q.y-Math.sin(a)*width*.42-15};
}
