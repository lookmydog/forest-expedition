// Existing painted art with prepacked intermediate frames. Original keys
// remain available for reduced-motion and non-Mage/Archer renderers.
export const RANGED_VFX_CELL=112,RANGED_VFX_MAGE_ATLAS=40,RANGED_VFX_ARCHER_ATLAS=41;
export const RANGED_MAGE_ART=Object.freeze(['fireBlast','ice','lightning','mageWardA','magmaMarkA','iceWallA','blindMistA','starShiftA','mageMagmaSigilA','mageMagmaIgnitionA','magePhoenixFlareA','mageIceLightningA','mageFrostStormA','mageFrostFlameA','mageStarGateA','fireShot','mageSpiritOrb']);
export const RANGED_ARCHER_ART=Object.freeze(['archerVolleyA','archerRainA','archerTrapA','archerBackA','snipeA','eagleFocusA','windPierceA','thornVolleyA','archerStarA','archerChaseA','archerBriarA','archerStarShotA','archerTripleShotA','archerPoisonShotA','archerPierceShotA','archerChargeSnipeA','archerChargePierceA','arrow']);
export const RANGED_MAGE_VFX_KEYS=Object.freeze(RANGED_MAGE_ART.flatMap((_,i)=>Array.from({length:8},(_,n)=>'rangedMage'+i+'_'+n)));
export const RANGED_ARCHER_VFX_KEYS=Object.freeze(RANGED_ARCHER_ART.flatMap((_,i)=>Array.from({length:8},(_,n)=>'rangedArcher'+i+'_'+n)));
const clamp=p=>Math.max(0,Math.min(1,p));
export const isRangedSmoothAtlas=a=>a===40||a===41;
export function rangedFxKey(job,art,p,reduced=false){
 if(reduced||!Number.isFinite(p))return null;
 if(job==='mage'&&art==='mageWardB')art='mageWardA';
 const mage=job==='mage',list=mage?RANGED_MAGE_ART:job==='archer'?RANGED_ARCHER_ART:null;
 const i=list?.indexOf(art)??-1;if(i<0)return null;
 return (mage?'rangedMage':'rangedArcher')+i+'_'+Math.min(7,Math.floor(clamp(p)*8));
}
export const rangedFxLoop=(job,art,t,reduced=false,cycleMs=560)=>rangedFxKey(job,art,((Math.max(0,t)%cycleMs)/cycleMs),reduced);
// For real persistent objects and profession-specific effects the key is
// sufficient to identify the job. Shared ice/lightning/arrow are opt-in.
export function rangedArtJob(art){
 if(['ice','lightning','fireBlast','fireShot','arrow'].includes(art))return null;
 return RANGED_MAGE_ART.includes(art)||art==='mageWardB'?'mage':RANGED_ARCHER_ART.includes(art)?'archer':null;
}
