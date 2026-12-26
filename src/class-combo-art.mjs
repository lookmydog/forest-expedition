// Visual identities for existing class-kit interactions. No values or rules.
export const CLASS_COMBO_ART=Object.freeze([
 ['archerStar','archerChase','archerBriar'],
 ['foxIgnite','foxNine','foxDuet','foxAwaken'],
 ['catChase','catReap','catWard','catBurst'],
 ['flowerSeed','flowerThorn','flowerLife','flowerGarden'],
 ['dreamMark','dreamPack','dreamStar','dreamForest']
]);
export const isClassComboArt=kind=>CLASS_COMBO_ART.some(group=>group.includes(kind));
