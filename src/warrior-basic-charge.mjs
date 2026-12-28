// Authoritative two-stage basic attack. Timing is measured in simulation,
// never a client-supplied stage or elapsed value.
export const BASIC_CHARGE=Object.freeze({first:1,second:2,range:245,halfWidth:23,speed:630,push:34,tapWindow:.22});
export const chargeTier=elapsed=>elapsed>=BASIC_CHARGE.second-1e-8?2:elapsed>=BASIC_CHARGE.first-1e-8?1:0;
// Count the hold plus the regular attack recovery. Faster attack builds may
// not multiply the charge damage above the fixed per-tier ceilings.
export function chargeDamageFactor(tier,cd){
 if(tier!==1&&tier!==2)return 1;
 const interval=Math.max(.1,cd),hold=tier===1?1:2;
 return Math.min(tier===1?2.4:4.2,(hold+interval)/interval*(tier===1?.74:.78));
}
export const chargePushAllowed=e=>e.hp>0&&!e.trainingDummy&&e.kind!=='boss'&&!e.ritualAnchor&&!e.ritual&&!e.awakenTime&&e.kind!=='treantFlower'&&!e.bloomOwner&&!e.venomRush&&!e.venomOrder;
export const basicChargeEvent=a=>['basicStart','basicRelease','basicCancel'].includes(a);
