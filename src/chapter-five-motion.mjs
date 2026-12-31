// Preview-only asset selector. Do not register Chapter 5 stages or award
// progression until the encounters and balance pass have been approved.
const clamp=v=>Math.min(1,Math.max(0,Number.isFinite(v)?v:0));
const at=(offset,count,t)=>offset+Math.min(count-1,Math.floor(clamp(t)*count));
export const CHAPTER5_MOB_CELS=42;
export const CHAPTER5_BOSS_CELS=142;
export const CHAPTER5_MOB_MOTION=Object.freeze({walk:[0,12],idle:[12,8],windup:[20,8],contact:[28,6],recovery:[34,8]});
export const CHAPTER5_BOSS_MOTION=Object.freeze({idle:[0,8],walk:[8,12],hurt:[20,6],death:[26,6]});
const CAST=Object.freeze({windup:[0,8],contact:[8,6],recovery:[14,8]});
export function chapter5MobCel(stage,creature,phase,t){
 if(!Number.isInteger(stage)||stage<21||stage>25||!Number.isInteger(creature)||creature<0||creature>2)return null;
 const span=CHAPTER5_MOB_MOTION[phase];if(!span)return null;
 return {key:'chapter5-mobs-'+stage,frame:creature*CHAPTER5_MOB_CELS+at(...span,t),cell:112};
}
export function chapter5BossCel(stage,form,phase,t,skill){
 if(!Number.isInteger(stage)||stage<21||stage>25||!Number.isInteger(form)||form<1||form>(stage===25?2:1))return null;
 const base=CHAPTER5_BOSS_MOTION[phase],cast=CAST[phase];
 if(!base&&(!cast||!Number.isInteger(skill)||skill<0||skill>4))return null;
 const frame=base?at(...base,t):32+skill*22+at(...cast,t);
 return {key:'chapter5-boss-'+stage+(stage===25?(form===1?'a':'b'):''),frame,cell:176};
}
