// Existing painted art with prepacked intermediate frames. Original keys
// remain available for reduced-motion and legacy renderers.
export const RANGED_VFX_CELL=112,RANGED_VFX_MAGE_ATLAS=40,RANGED_VFX_ARCHER_ATLAS=41;
export const OTHER_SMOOTH_VFX_CELL=96;
export const RANGED_MAGE_ART=Object.freeze(['fireBlast','ice','lightning','mageWardA','magmaMarkA','iceWallA','blindMistA','starShiftA','mageMagmaSigilA','mageMagmaIgnitionA','magePhoenixFlareA','mageIceLightningA','mageFrostStormA','mageFrostFlameA','mageStarGateA','fireShot','mageSpiritOrb']);
export const RANGED_ARCHER_ART=Object.freeze(['archerVolleyA','archerRainA','archerTrapA','archerBackA','snipeA','eagleFocusA','windPierceA','thornVolleyA','archerStarA','archerChaseA','archerBriarA','archerStarShotA','archerTripleShotA','archerPoisonShotA','archerPierceShotA','archerChargeSnipeA','archerChargePierceA','arrow']);
export const SMOOTH_FOX_ART=Object.freeze(['foxFire','foxClone','foxCharm','foxRelease','foxTailA','foxBindV2A','foxSoulPearlA','foxDoubleA','foxShadowStreakA','foxShadowHitA','foxCloneBurstA','foxCharmEyeA','foxReleaseRingA','foxCharmMarkA','foxIgniteA','foxNineA','foxDuetA','foxAwakenA','foxAuraA']);
export const SMOOTH_CAT_ART=Object.freeze(['moonBlade','moonStep','moonField','moonBurst','moonTwinA','moonReturnA','moonReapA','moonVeilA','moonDomainA','moonDashA','catTwinInkA','catReapInkA','catTwinMarkA','catReapBreakA','catChargeBladeA','catChargeFanA','catChargeFocusA','catChargeFullA','catChaseA','catReapA','catWardA','catBurstA']);
export const SMOOTH_FLOWER_ART=Object.freeze(['vineA','healBloomA','bloomFieldA','bloomBurstA','thornSeedA','springWardA','pureDewA','spiritBloomA','flowerSeedA','flowerThornA','flowerLifeA','flowerGardenA','flowerChargePearlA','flowerChargeGoldA','flowerChargePetalsA','flowerChargeBloomA']);
export const SMOOTH_SUMMONER_ART=Object.freeze(['dreamWolfA','dreamBirdA','dreamGolemA','dreamResonanceA','dreamDeployA','dreamSwapA','dreamProtectA','dreamBurstA','dreamMarkA','dreamPackA','dreamStarA','dreamForestA','dreamSpiritShotA','dreamSpiritDustA','foxSoulPearlA','moonTwinA','clawA','enemyWing','enemyHeavy','dreamBatBeam']);
export const HERO_SMOOTH_ART=Object.freeze({mage:RANGED_MAGE_ART,archer:RANGED_ARCHER_ART,fox:SMOOTH_FOX_ART,cat:SMOOTH_CAT_ART,flower:SMOOTH_FLOWER_ART,summoner:SMOOTH_SUMMONER_ART});
const prefix=job=>'ranged'+job[0].toUpperCase()+job.slice(1);
const keys=(job,list)=>Object.freeze(list.flatMap((_,i)=>Array.from({length:8},(_,n)=>prefix(job)+i+'_'+n)));
export const RANGED_MAGE_VFX_KEYS=keys('mage',RANGED_MAGE_ART);
export const RANGED_ARCHER_VFX_KEYS=keys('archer',RANGED_ARCHER_ART);
export const OTHER_SMOOTH_VFX_KEYS=Object.freeze(['fox','cat','flower','summoner'].map(job=>keys(job,HERO_SMOOTH_ART[job])));
const clamp=p=>Math.max(0,Math.min(1,p));
export const isRangedSmoothAtlas=a=>Number.isInteger(a)&&a>=40&&a<=45;
export function rangedFxKey(job,art,p,reduced=false){
 if(reduced||!Number.isFinite(p)||!job)return null;
 if(job==='mage'&&art==='mageWardB')art='mageWardA';
 const i=HERO_SMOOTH_ART[job]?.indexOf(art)??-1;if(i<0)return null;
 return prefix(job)+i+'_'+Math.min(7,Math.floor(clamp(p)*8));
}
export const rangedFxLoop=(job,art,t,reduced=false,cycleMs=560)=>rangedFxKey(job,art,((Math.max(0,t)%cycleMs)/cycleMs),reduced);
// Infer only professional art; shared enemy or generic effects require the
// authoritative attacker's job, not the locally selected player.
export function rangedArtJob(art){
 if(['ice','lightning','fireBlast','fireShot','arrow','enemyWing','enemyHeavy','clawA'].includes(art))return null;
 if(art==='mageWardB')return 'mage';
 return Object.keys(HERO_SMOOTH_ART).find(job=>HERO_SMOOTH_ART[job].includes(art))||null;
}
export const smoothCelBase=art=>/[ABCD]$/.test(art)?art.slice(0,-1)+'A':art;
