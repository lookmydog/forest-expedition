// Archer role separation, shared across the hit resolver and tooltip tests.
// Damage weights apply to the damage of that arrow, not to a new projectile.
export const ARCHER_PIERCE=Object.freeze({
 basic:Object.freeze([1,.85,.65]),
 triple:Object.freeze([1,.90,.80]),
 charged:Object.freeze([1,.60,.35,.20])
});
export const ARCHER_CHARGE_SLOW=.6;
export const ARCHER_SNIPE_OPENING=.10;
export const archerPierceWeight=(kind,index)=>ARCHER_PIERCE[kind]?.[index]||0;
export const archerSnipeOpeningBonus=e=>e?.kind==='boss'&&e.hp>0&&e.recovery>0&&!e.ritual&&!e.ritualAnchor&&!e.awakenTime?ARCHER_SNIPE_OPENING:0;
