// Enabled only in an isolated training game. Count actual HP deltas, not
// requested damage/healing, and never touch the persisted character profile.
export const freshTrainingMetrics=()=>({totalDamage:0,basicDamage:0,skillDamage:0,dotDamage:0,hits:0,crits:0,skillHealing:0,potionHealing:0,byKind:{}});
export function recordTrainingDamage(g,kind,delta,crit=false){
 const m=g?.training?.metrics;
 if(!m||!Number.isFinite(delta)||delta<=0)return;
 m.totalDamage+=delta;
 if(kind==='dot')m.dotDamage+=delta;
 else {m.hits++;if(crit)m.crits++;if(kind==='attack'||kind==='batChargeHit'||kind==='foxChargeBurst')m.basicDamage+=delta;else m.skillDamage+=delta;}
 m.byKind[kind]=(m.byKind[kind]||0)+delta;
}
export function recordTrainingHealing(g,delta,kind='skill'){
 const m=g?.training?.metrics;
 if(!m||!Number.isFinite(delta)||delta<=0)return;
 if(kind==='potion')m.potionHealing+=delta;else m.skillHealing+=delta;
}
export function trainingSummary(g){
 const m=g?.training?.metrics;if(!m)return null;
 return {...m,seconds:g.time,dps:m.totalDamage/Math.max(.001,g.time),critRate:m.hits?m.crits/m.hits*100:0,skillShare:m.totalDamage?(m.skillDamage+m.dotDamage)/m.totalDamage*100:0};
}
