// Temporary basic-attack spirit, never a controllable summon actor or a pet slot.
// Total unmodified damage is bounded by the time spent charging: no proc chains,
// summon multipliers, HP, aggro, or resonance interactions.
export const BAT_CHARGE=Object.freeze({duration:3,range:350,firstDelay:.15,boltInterval:1,beamInterval:1.5,boltCount:3,beamCount:2,beamHalfWidth:14,weights:Object.freeze([1,.4,.2]),boltFactor:.48,beamFactor:.85,followSpeed:260,offset:64});
export const batDamageFactor=tier=>tier===2?BAT_CHARGE.beamFactor:BAT_CHARGE.boltFactor;
export const batWeight=index=>BAT_CHARGE.weights[index]||0;
export const batShotCount=tier=>tier===2?BAT_CHARGE.beamCount:BAT_CHARGE.boltCount;
export const batInterval=tier=>tier===2?BAT_CHARGE.beamInterval:BAT_CHARGE.boltInterval;
export const batLabel=tier=>tier===2?'夢靈貫星':'夢靈砲擊';
