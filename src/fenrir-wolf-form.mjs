// Playable Fenrir only. Visual size is independent of collision and hurtboxes.
export const FENRIR_HUMAN_SIZE=69,FENRIR_WOLF_SIZE=103.5;
export const FENRIR_WOLF_NAMES=Object.freeze({
 attack:'巨狼爪擊',slash:'巨狼爪擊',fenrirClaw:'巨狼雙爪撕裂',fenrirPounce:'巨狼躍擊',fenrirBite:'巨牙噬咬',
 fenrirFang:'交錯冰爪',fenrirTornado:'霜息龍捲',fenrirMark:'狼嘯獵印',fenrirSweep:'銀狼霜旋'
});
// Distinct free basic releases; no MP, invulnerability, bleed, mark or
// secondary proc. Lower throughput than a normal attack rotation.
export const FENRIR_CHARGE=Object.freeze({firstFactor:1.75,secondFactor:2.35,firstWidth:40,pounceDistance:72,wolfPounceDistance:84,pounceRadius:62,pounceDuration:.20,maxTargets:1});
export const fenrirChargeName=(tier,wolf)=>tier===2?(wolf?'巨狼猛撲':'狩獵撲擊'):(wolf?'巨爪重擊':'霜爪重擊');
