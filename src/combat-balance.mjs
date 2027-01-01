// Combat rules v2. Version 1 checkpoints retain their old numerical rules.
// Item rarity/rank/power identifiers remain intact for v6 backups and stamps.
export const BALANCE_VERSION=2;
export const balanced=x=>x?.balanceVersion===BALANCE_VERSION;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
export function growth(level){
 const n=clamp(Math.floor(Number(level)||1)-1,0,59);
 return 1+Math.min(n,19)*.025+Math.min(Math.max(0,n-19),20)*.0125+Math.max(0,n-39)*.005;
}
export const manaGrowth=level=>1+(growth(level)-1)*.4;
export function gearFraction(item){
 if(!item)return 0;
 const r=clamp(Number(item.rarity)||0,0,3),k=clamp(Number(item.rank)||0,0,5);
 return item.slot==='weapon'?.10+.035*r+.009*k:.08+.025*r+.009*k;
}
export function gearContribution(item,base,level){
 if(!item)return 0;
 const factor=item.slot==='accessory'?manaGrowth(level):growth(level);
 return Math.round(base*factor*gearFraction(item));
}
// These are permanent budget boundaries; conditional selections and bounded
// weak-point/critical multipliers remain meaningful without multiplying every source.
export const LIMITS=Object.freeze({damage:.40,conditionalDamage:.55,cooldown:.35,
 crit:.50,defense:.50,attackSpeed:.30,regen:12,refundRate:3,refundBurst:8,
 skillRecast:.55,shieldCapacity:3.5,shieldRecovery:2.5,shieldRecharge:.65,healPulse:.35});
export const damageBonus=n=>clamp(n,-.4,LIMITS.damage);
export const combinedDamage=(...factors)=>1+clamp(factors.reduce((s,x)=>s+(x-1),0),-.4,LIMITS.conditionalDamage);
export const defenseFactor=n=>clamp(n,1-LIMITS.defense,1);
export const attackInterval=(base,cd)=>Math.max(base/(1+LIMITS.attackSpeed),base*cd);
export const skillInterval=(base,seconds)=>Math.max(base*(1-LIMITS.cooldown),seconds);
export function refundMp(p,n){
 const gain=Math.max(0,Number(n)||0);
 if(!balanced(p)){p.mp=Math.min(p.maxMp,p.mp+gain);return;}
 const room=Math.max(0,p.maxMp-p.mp),available=p.refundBudget??LIMITS.refundBurst;
 const add=Math.min(gain,room,available);p.mp+=add;p.refundBudget=available-add;
}
export function refillRefund(p,dt){if(balanced(p))p.refundBudget=Math.min(LIMITS.refundBurst,(p.refundBudget??LIMITS.refundBurst)+dt*LIMITS.refundRate);}
// All sources share a shield duration budget. A sustained refresh cannot remove
// the mandatory recovery gap. Perfect timing still has its own active window.
export function tickShieldBudget(p,dt){
 if(!balanced(p))return;
 const max=LIMITS.shieldCapacity;
 p.shieldRecovery=Math.max(0,(p.shieldRecovery||0)-dt);
 p.shieldBudget=clamp(p.shieldBudget??max,0,max);
 if(p.shieldRecovery>0){p.shield=0;p.waterShield=null;return;}
 if(p.shield>0||p.waterShield?.hp>0){
  p.shieldBudget=Math.max(0,p.shieldBudget-dt);p.shield=Math.min(p.shield,p.shieldBudget);
  if(p.shieldBudget<=1e-6){p.shield=0;p.waterShield=null;p.shieldRecovery=LIMITS.shieldRecovery;p.shieldBudget=max;}
 }else p.shieldBudget=Math.min(max,p.shieldBudget+dt*LIMITS.shieldRecharge);
}
export const skillFloor=(p,action,now)=>balanced(p)?Math.max(0,(p.skillFloorUntil?.[action]||0)-now):0;
export function setSkillFloor(p,action,now,baseCd){
 if(balanced(p)){p.skillFloorUntil??={};p.skillFloorUntil[action]=now+baseCd*LIMITS.skillRecast;}
}
export function enforceSkillFloors(p,now){
 if(balanced(p))for(const a of ['skill','skill1','skill2','skill3'])p.cooldowns[a]=Math.max(p.cooldowns[a]||0,skillFloor(p,a,now));
}
export const STORY_HP=Object.freeze({normal:1,hard:1.25,nightmare:1.55,abyss:1.9});
export const STORY_DAMAGE=Object.freeze({normal:1,hard:1.18,nightmare:1.35,abyss:1.6});
// Stage scaling is explicit and monotonic, never tied to the player's level.
// Normal early-game is more forgiving; late-game increases bounded base stats
// and retains existing telegraph / ritual / tactical difficulty.
export const stageHP=index=>.85+.21*Math.max(0,index);
export const stageDamage=index=>.80+.026*Math.max(0,index);
export const partyHP=n=>1+.70*Math.max(0,n-1);
export function endgameFactor(old,mode,wave){
 // Endless remains endless; no new permanent stats or gear tier. Slower
 // challenge growth avoids immediately making the compressed roster unviable.
 if(mode==='abyss')return Math.min(500,.72+Math.max(0,wave-1)*.09);
 if(mode==='rush')return .76+Math.max(0,wave-1)*.085;
 return old*.30;
}
