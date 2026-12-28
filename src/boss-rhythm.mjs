// Only live, authoritative attack actions postpone awakening. A lingering
// poison pool or an already-fired ordinary projectile is not a casting lock.
export function bossSequenceBusy(e){
 return !!(e.telegraph||e.crystalCharge||e.kingCharge||e.amberCharge||e.amberCocoon||e.leap);
}
// These three fixed rotations were identical before/after awakening. Reorder
// their existing attacks without adding attacks, shortening player warnings,
// changing damage, or adding a new skill. phaseCast is reset on true transition.
const routes={temple:[0,2,1,3],castle:[0,2,1],astral:[0,2,1,3]};
export function advanceBossCadence(stage,e){
 if(e.kind==='boss'&&e.phase2&&Number.isInteger(e.phaseCast)&&routes[stage])
  e.phaseCast++;
}
export function bossCadenceIndex(stage,e,count){
 const route=routes[stage];
 return e.phase2&&route&&Number.isInteger(e.phaseCast)&&e.phaseCast>0
  ?route[(e.phaseCast-1)%route.length]:(Math.max(1,e.pattern||1)-1)%count;
}
