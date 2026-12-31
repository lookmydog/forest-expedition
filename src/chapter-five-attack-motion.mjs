// Preview only. In live combat the authoritative attack and impact timing
// must drive these selectors, never the other way around.
export const CH5_EFFECT_CELL=Object.freeze({width:320,height:192,columns:8,frames:18,origin:[48,100]});
const clamp=(t)=>Math.max(0,Math.min(1,Number.isFinite(t)?t:0));
export function chapter5AttackEffect(stage,index,t){
 if(!Number.isInteger(stage)||stage<21||stage>25||!Number.isInteger(index)||index<0||index>2)return null;
 return {key:'chapter5-mob-attack-'+stage,frame:index*18+Math.min(17,Math.floor(clamp(t)*18)),...CH5_EFFECT_CELL,origin:stage===23&&index===2?[96,100]:CH5_EFFECT_CELL.origin};
}
