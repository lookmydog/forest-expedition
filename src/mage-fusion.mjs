// First real two-skill fusion is deliberately a substitution, not an extra
// attack loop. Rules refer to actual authoritative hits, not button presses.
export const MAGE_FUSION=Object.freeze({
 frostFlame:Object.freeze({name:'霜炎裂變',first:'ice',second:'fire',window:2.5,cooldown:8,extra:0,radius:88,blind:1.2,maxTargets:3})
});
export const MAGE_COMBO_ART=Object.freeze(['mageMagmaIgnition','magePhoenixFlare','mageIceLightning','mageFrostStorm','mageFrostFlame','mageStarGate']);
export const isMageComboArt=kind=>MAGE_COMBO_ART.includes(kind);
