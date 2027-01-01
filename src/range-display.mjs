// Local presentation preferences, never used by the combat engine.
// Non-player effects do not depend on the player-range switches.
export function playerRangeKind(effect,players=[]){
 if(!effect||effect.kind==='enemy'||effect.kind==='playerImpact'||effect.kind==='hurt')return null;
 if(!effect.job&&!players.some(p=>p.id===effect.owner))return null;
 if(effect.basicAttack===true||effect.kind==='attack'||effect.kind==='slash'&&!effect.text||effect.kind==='warriorWaveLaunch'||effect.kind==='archerChargeLaunch'||effect.kind==='archerChargeContact'||effect.kind?.startsWith('foxCharge')||effect.kind?.startsWith('batCharge')||effect.type==='waterOrb'||effect.kind?.startsWith('waterCharge')||effect.type==='batChargeBolt'||effect.type==='warriorWave'||effect.skillKind==='attack')return 'basic';
 return 'skill';
}
export function playerRangeVisible(prefs,effect,players=[]){
 const kind=playerRangeKind(effect,players);
 return kind==='basic'?prefs?.showBasicRange===true:kind==='skill'?prefs?.showSkillRange===true:true;
}
export const dangerVisible=prefs=>prefs?.showDangerWarning!==false;
export function beforeImpactOnly(h){return h?.kind==='foxBossPillar'||h?.kind==='wardenOrb'&&h.delay>0;}
