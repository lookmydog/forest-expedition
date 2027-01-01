import {RANGED_MAGE_VFX_KEYS,RANGED_ARCHER_VFX_KEYS,RANGED_VFX_CELL,OTHER_SMOOTH_VFX_CELL,OTHER_SMOOTH_VFX_KEYS,rangedFxKey,rangedFxLoop,rangedArtJob} from './ranged-smooth-vfx.mjs';
import {WARRIOR_VFX_KEYS,warriorVfxLoop} from './warrior-skill-motion.mjs';
import {isDreamSpiritBasic} from './summoner-visual.mjs';
import {foxVisualLayout} from './fox-visual.mjs';
import {archerShotArt,archerVisualTint,archerEffectProgress} from './archer-reach.mjs';
import {magePersistentSize} from './mage-reach.mjs';
import {FROST_BEAR_PATTERNS} from './frost-bear.mjs';
import {CLASS_COMBO_ART,isClassComboArt} from './class-combo-art.mjs';
import {MAGE_COMBO_ART} from './mage-fusion.mjs';
import {CLASS_EXTRA} from './class-kits.mjs';
// The paint atlases are fixed GPU textures. No procedural emitter or texture
// upload per frame. Effects don't change combat hit time, position or radius.
export const FX_ATLASES=[
 ['slash','spin','charge','break','guardWarrior','arrow','rain','trap','backshot'],
 ['fireShot','fireBlast','ice','lightning','guardMage','bolt','poison','heal','hit'],
 ['foxFire','foxClone','foxCharm','foxRelease','moonBlade','moonStep','moonField','moonBurst','moonMark'],
 ['enemyFire','enemyIce','enemyPoison','enemyHeavy','enemyClaw','enemyGhost','enemyChain','enemyRing','enemyWing'],
 ['spin1','spin2','spin3','blast1','blast2','blast3','moon1','moon2','moon3'],
 ['rain1','rain2','rain3','release1','release2','release3','chain1','chain2','chain3'],
 ['sweepA','sweepB','sweepC','sweepD','clawA','clawB','clawC','clawD','frostA','frostB','frostC','frostD','wardA','wardB','wardC','wardD'],
 ['foxFlameA','foxFlameB','foxFlameC','foxFlameD','charmA','charmB','charmC','charmD','cloneA','cloneB','cloneC','cloneD','crescentA','crescentB','crescentC','crescentD'],
 ['lanceThrustA','lanceThrustB','lanceThrustC','lanceThrustD','lanceSweepA','lanceSweepB','lanceSweepC','lanceSweepD','lanceRetreatA','lanceRetreatB','lanceRetreatC','lanceRetreatD','lanceParryA','lanceParryB','lanceParryC','lanceParryD'],
 ['vineA','vineB','vineC','vineD','healBloomA','healBloomB','healBloomC','healBloomD','bloomFieldA','bloomFieldB','bloomFieldC','bloomFieldD','bloomBurstA','bloomBurstB','bloomBurstC','bloomBurstD'],
 ['warriorBreakA','warriorBreakB','warriorBreakC','warriorBreakD','warriorRushA','warriorRushB','warriorRushC','warriorRushD','warriorWardA','warriorWardB','warriorWardC','warriorWardD','mageWardA','mageWardB','mageWardC','mageWardD'],
 ['archerVolleyA','archerVolleyB','archerVolleyC','archerVolleyD','archerRainA','archerRainB','archerRainC','archerRainD','archerTrapA','archerTrapB','archerTrapC','archerTrapD','archerBackA','archerBackB','archerBackC','archerBackD'],
 ['dreamWolfA','dreamWolfB','dreamWolfC','dreamWolfD','dreamBirdA','dreamBirdB','dreamBirdC','dreamBirdD','dreamGolemA','dreamGolemB','dreamGolemC','dreamGolemD','dreamResonanceA','dreamResonanceB','dreamResonanceC','dreamResonanceD'],
 ['foxAuraA','foxAuraB','foxAuraC','foxAuraD','moonDomainA','moonDomainB','moonDomainC','moonDomainD','moonDashA','moonDashB','moonDashC','moonDashD'],
 ['warriorRendA','warriorRendB','warriorRendC','warriorRendD','warriorBashA','warriorBashB','warriorBashC','warriorBashD','warriorRiposteA','warriorRiposteB','warriorRiposteC','warriorRiposteD','warriorRallyA','warriorRallyB','warriorRallyC','warriorRallyD','warriorCleaveA','warriorCleaveB','warriorCleaveC','warriorCleaveD','warriorCounterA','warriorCounterB','warriorCounterC','warriorCounterD']
];
const classArt=Object.entries(CLASS_EXTRA).filter(([job])=>!['fenrir','water'].includes(job)).flatMap(([,v])=>v);
for(const [job,skills] of Object.entries(CLASS_EXTRA).filter(([job])=>!['fenrir','water'].includes(job)))FX_ATLASES.push(skills.flatMap(s=>['A','B','C','D'].map(c=>s.kind+c)));
FX_ATLASES.push(['foxDoubleStrikeA','foxDoubleStrikeB','foxDoubleStrikeC','foxDoubleStrikeD','foxDoubleImpactA','foxDoubleImpactB','foxDoubleImpactC','foxDoubleImpactD']);
FX_ATLASES.push(['mageMagmaSigil',...MAGE_COMBO_ART.slice(0,3)].flatMap(k=>['A','B','C','D'].map(c=>k+c)));
FX_ATLASES.push(MAGE_COMBO_ART.slice(3).flatMap(k=>['A','B','C','D'].map(c=>k+c)));
for(const group of CLASS_COMBO_ART)FX_ATLASES.push([...group,...(group[0]==='archerStar'?['archerStarShot']:[])].flatMap(k=>['A','B','C','D'].map(c=>k+c)));
FX_ATLASES.push(['frostBearMist','frostBearPillar','frostBearIcicle'].flatMap(k=>['A','B','C','D'].map(c=>k+c)));
FX_ATLASES.push(['archerTripleShot','archerPoisonShot','archerPierceShot'].flatMap(k=>['A','B','C','D'].map(c=>k+c)));
FX_ATLASES.push(['foxCloneBurst','foxCharmEye','foxReleaseRing','foxBindV2'].flatMap(k=>['A','B','C','D'].map(c=>k+c)));
FX_ATLASES.push(['foxSoulPearl','foxShadowStreak','foxShadowHit','foxCharmMark'].flatMap(k=>['A','B','C','D'].map(c=>k+c)));
FX_ATLASES.push(['warriorWaveSilverA','warriorWaveSilverB','warriorWaveGoldA','warriorWaveGoldB']);
FX_ATLASES.push(['archerChargeSnipe','archerChargePierce'].flatMap(k=>['A','B','C','D'].map(c=>k+c)));
FX_ATLASES.push(['dreamSpiritShot','dreamSpiritDust'].flatMap(k=>['A','B','C','D'].map(c=>k+c)));
FX_ATLASES.push(['catTwinInk','catReapInk','catTwinMark','catReapBreak'].flatMap(k=>['A','B','C','D'].map(c=>k+c)));
FX_ATLASES.push(['catChargeBlade','catChargeFan','catChargeFocus','catChargeFull'].flatMap(k=>['A','B','C','D'].map(c=>k+c)));
FX_ATLASES.push(['flowerChargePearl','flowerChargeGold','flowerChargePetals','flowerChargeBloom'].flatMap(k=>['A','B','C','D'].map(c=>k+c)));
FX_ATLASES.push([...WARRIOR_VFX_KEYS]);
FX_ATLASES.push([...RANGED_MAGE_VFX_KEYS],[...RANGED_ARCHER_VFX_KEYS],...OTHER_SMOOTH_VFX_KEYS.map(row=>[...row]));
export const atlasCellSize=i=>i>=42?OTHER_SMOOTH_VFX_CELL:i>=40?RANGED_VFX_CELL:i===39?112:i>=10?144:i===9?144:i===8?128:i===7?112:i===6?160:192;
const frames=Object.fromEntries(FX_ATLASES.flatMap((list,atlas)=>list.map((key,frame)=>[key,{atlas,frame}])));
export const fxFrame=key=>frames[key]||null;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const safe=(n,f=0)=>Number.isFinite(n)?n:f;
export function fxLimits({cheap=false,animations=true}={}){
 return cheap?{shot:7,ground:4,impact:8,windup:3,total:22}:{shot:15,ground:8,impact:15,windup:6,total:44};
}
export function claimFx(count,limits,layer){if(!Object.hasOwn(limits,layer)||layer==='total'||count.total>=limits.total||count[layer]>=limits[layer])return false;count[layer]++;count.total++;return true;}
export function enemyArt(pattern='',monster='',ring=false){
 const frost=FROST_BEAR_PATTERNS.indexOf(pattern);if(frost>=0)return ['frostBearMistA','frostBearPillarA','frostBearIcicleA'][frost];
 if(/鎖|囚籠/.test(pattern))return 'enemyChain';
 if(ring)return 'enemyRing';
 if(/龍息|熔龍/.test(pattern))return 'enemyFire';
 if(/狐火|九尾幻火/.test(pattern))return 'foxFire';
 if(/熔岩蜥撲擊/.test(pattern))return 'enemyClaw';
 if(/火|熔|燼/.test(pattern))return 'fireBlast';
 if(/星墜|星環裁決/.test(pattern))return ring?'enemyRing':'enemyGhost';
 if(/冰|霜|寒極/.test(pattern))return 'enemyIce';
 if(/荊棘刺擊|薔薇斬擊|甲蟲衝撞|古根狼撲擊/.test(pattern))return 'enemyClaw';
 if(/腐化藤環/.test(pattern))return 'enemyRing';
 if(/幽蘭|種燈|花粉星落|蜜晶/.test(pattern))return 'enemyGhost';
 if(/深根束縛|根脈束縛/.test(pattern))return 'enemyChain';
 if(/黑薔薇|花龍|古根震環/.test(pattern))return ring?'enemyRing':'enemyGhost';
 if(/枯花連爆|枯根侵蝕/.test(pattern))return 'enemyPoison';
 if(/毒|孢/.test(pattern)||monster==='spore')return 'enemyPoison';
 if(/狼牙|撲擊/.test(pattern)||monster==='wolf')return 'enemyClaw';
 if(/影翼/.test(pattern)||monster==='shadowbat')return 'enemyWing';
 if(/環刃|火環|月刃|地脈|印記/.test(pattern))return 'enemyRing';
 if(/幻|鏡|星靈/.test(pattern)||['phantom','wisp','mirror'].includes(monster))return 'enemyGhost';
 if(monster==='slime'||pattern==='彈跳撞擊')return 'hit';
 return 'enemyHeavy';
}
export function projectileArt(q,job){
 if(isDreamSpiritBasic(q,job))return 'dreamSpiritShotA';
 if(q.type==='vineBolt'||job==='flower'&&['bolt','vine'].includes(q.type))return 'vineA';
 if(q.type==='summonFeather')return 'enemyWing';
 if(q.type==='fire')return 'fireShot';
 if(q.type==='foxfire'||q.type==='bolt'&&job==='fox')return 'foxFire';
 if(q.type==='bolt')return 'bolt';
 if(q.type==='moonBlade')return 'moonBlade';
 if(q.type==='rain')return 'rain';
 if(q.type==='arrow')return archerShotArt(q,job)||(q.kind==='backshot'?'archerBackA':'arrow');
 return null;
}
const types={...Object.fromEntries(CLASS_COMBO_ART.flat().map(k=>[k,k+'A'])),...Object.fromEntries(MAGE_COMBO_ART.map(k=>[k,k+'A'])),...Object.fromEntries(classArt.map(s=>[s.kind,s.kind+'A'])),warriorRend:'warriorRendA',warriorBash:'warriorBashA',warriorRiposte:'warriorRiposteA',warriorRally:'warriorRallyA',warriorCleave:'warriorCleaveA',warriorCounter:'warriorCounterA',lanceThrust:'lanceThrustA',lanceSweep:'lanceSweepA',lanceRetreat:'lanceRetreatA',lanceParry:'lanceParryA',summonWolf:'dreamWolfA',summonBird:'dreamBirdA',summonGolem:'dreamGolemA',summonAppear:'dreamWolfA',summonFade:'dreamResonanceA',summonResonance:'dreamResonanceA',summonBite:'enemyClaw',summonSmash:'dreamGolemA',summonFeather:'enemyWing',vineBolt:'vineA',vineImpact:'bloomBurstA',healBloom:'healBloomA',bloomField:'bloomFieldA',bloomBurst:'bloomBurstA',spin:'spin',charge:'warriorRushA',break:'warriorBreakA',fire:'fireBlast',ice:'ice',lightning:'lightning',rain:'archerRainA',triple:'archerVolleyA',trap:'archerTrapA',backshot:'archerBackA',foxDoubleStrike:'foxDoubleStrikeA',foxDoubleImpact:'foxDoubleImpactA',foxOrbit:'foxFire',foxClone:'foxClone',foxCharm:'foxCharm',foxRelease:'foxRelease',foxfire:'foxFire',moonBlade:'moonBlade',moonStep:'moonDashA',moonField:'moonDomainA',moonBurst:'moonBurst',heal:'heal',level:'heal',combo:'hit',hitSpark:'hit',playerImpact:'hit'};
export function effectArt(f,job){
 const fox=foxVisualLayout(f,job);if(fox)return fox.art;
 if(job==='archer'&&f.kind==='snipe'&&f.starLinked)return 'archerStarShotA';
 if(f.kind==='enemy'&&!f.text)return enemyArt(f.pattern,f.monster,!!f.inner);
 if(f.kind==='guard')return job==='mage'?'mageWardA':'warriorWardA';
 if(f.kind==='summonAppear')return types[f.summonKind]||({'幻夢狼':'dreamWolfA','星羽靈鳥':'dreamBirdA','古森樹靈':'dreamGolemA'}[f.text])||'dreamWolfA';
 if(f.kind==='arrowLaunch'&&f.skillKind==='triple')return 'archerVolleyA';
 if(f.kind==='arrowLaunch'&&f.skillKind==='backshot')return 'archerBackA';
 if(f.kind==='slash')return job==='cat'?'moonBlade':'slash';
 if(f.kind==='attack')return job==='lancer'?'lanceThrustA':job==='warrior'?'slash':job==='cat'?'moonBlade':job==='fox'?'foxFire':job==='flower'?'vineA':job==='summoner'?'dreamSpiritShotA':job==='mage'?'bolt':'arrow';
 return types[f.kind]||null;
}
const newSequences=Object.fromEntries(FX_ATLASES.slice(10).flatMap(row=>row.filter(k=>k.endsWith('A')).map(k=>[k,['A','B','C','D'].map(c=>k.slice(0,-1)+c)])));
const animated={...newSequences,clawA:['clawA','clawB','clawC','clawD'],vineA:['vineA','vineB','vineC','vineD'],healBloomA:['healBloomA','healBloomB','healBloomC','healBloomD'],bloomFieldA:['bloomFieldA','bloomFieldB','bloomFieldC','bloomFieldD'],bloomBurstA:['bloomBurstA','bloomBurstB','bloomBurstC','bloomBurstD'],lanceThrustA:['lanceThrustA','lanceThrustB','lanceThrustC','lanceThrustD'],lanceSweepA:['lanceSweepA','lanceSweepB','lanceSweepC','lanceSweepD'],lanceRetreatA:['lanceRetreatA','lanceRetreatB','lanceRetreatC','lanceRetreatD'],lanceParryA:['lanceParryA','lanceParryB','lanceParryC','lanceParryD'],slash:['sweepA','sweepB','sweepC','sweepD'],charge:['sweepA','sweepB','sweepC','sweepD'],enemyClaw:['clawA','clawB','clawC','clawD'],ice:['frostA','frostB','frostC','frostD'],enemyIce:['frostA','frostB','frostC','frostD'],moonField:['wardA','wardB','wardC','wardD'],foxFire:['foxFlameA','foxFlameB','foxFlameC','foxFlameD'],foxCharm:['charmA','charmB','charmC','charmD'],foxClone:['cloneA','cloneB','cloneC','cloneD'],moonBlade:['crescentA','crescentB','crescentC','crescentD'],moonStep:['crescentA','crescentB','crescentC','crescentD'],spin:['spin1','spin2','spin3'],fireBlast:['blast1','blast2','blast3'],moonBurst:['moon1','moon2','moon3'],rain:['rain1','rain2','rain3'],foxRelease:['release1','release2','release3'],enemyChain:['chain1','chain2','chain3']};
const directional=new Set(['foxDoubleStrikeA','snipeA','archerStarShotA','windPierceA','foxTailA','moonTwinA','moonReturnA','moonReapA','warriorRendA','warriorBashA','warriorRiposteA','warriorCleaveA','warriorBreakA','warriorRushA','archerVolleyA','archerBackA','archerTripleShotA','archerPoisonShotA','archerPierceShotA','moonDashA','vineA','lanceThrustA','lanceRetreatA','slash','charge','arrow','backshot','fireShot','bolt','foxFire','moonBlade','moonStep','enemyClaw','enemyWing','enemyGhost']);
export const directionAware=art=>directional.has(art);
// Shared placement for the Phaser and skill guide canvas. Directional art
// extends forward from the caster rather than a misleading centered AoE.
export function lancerFxLayout(f){
 const kind=f.kind;if(!['lanceThrust','lanceSweep','lanceRetreat','lanceParry'].includes(kind))return null;
 const r=Math.max(16,safe(f.radius,35)),angle=safe(f.facing);
 if(kind==='lanceThrust'||kind==='lanceRetreat')return {x:f.x+Math.cos(angle)*r*.48,y:f.y+Math.sin(angle)*r*.48-10,size:Math.min(320,r*1.24),angle};
 return {x:f.x,y:f.y-(kind==='lanceParry'?18:3),size:Math.min(340,r*(kind==='lanceParry'?2.5:2.35)),angle:0};
}
// Match the real healing/attack area while avoiding large opaque foreground discs.
export function flowerFxLayout(f){
 const kind=f.kind,r=Math.max(16,safe(f.radius,28)),a=safe(f.facing);
 if(kind==='vineBolt')return {x:f.x+Math.cos(a)*22,y:f.y+Math.sin(a)*22-14,size:Math.max(65,r*1.85),angle:a,opacity:.92};
 if(kind==='vineImpact')return {x:f.x,y:f.y-8,size:r*1.9,angle:0,opacity:.82};
 if(kind==='healBloom')return {x:f.x,y:f.y,size:r*2.12,angle:0,opacity:.88};
 if(kind==='bloomField')return {x:f.x,y:f.y,size:r*1.55,angle:0,opacity:.52};
 if(kind==='bloomBurst')return {x:f.x,y:f.y,size:r*2.13,angle:0,opacity:.91};
 return null;
}
export function effectPose(art,progress,reduced=false,job){
 const p=clamp(safe(progress),0,1),seq=animated[art],idx=seq?.length===4?Math.min(3,Math.floor(p*4)):p<.20?0:p<.76?1:2,key=rangedFxKey(job,art,p,reduced)||(seq?seq[reduced?1:idx]:art);
 // The first visible impact must be immediate; its following frames dissipate rather than
 // sitting on the terrain. Four-frame brush strokes keep their proportions and anchor.
 const size=reduced?1:seq?.length===4?1:seq?.length===3?.86+.18*p:.78+.22*Math.sin(p*Math.PI);
 const alpha=reduced?.72:clamp((1-p)*2.6,.02,1);
 const angle=reduced?0:art==='spin'?p*2.5:art==='slash'?(p-.4)*.7:art==='foxRelease'?p*.8:art==='enemyClaw'?(p-.5)*.16:0;
 return {frame:fxFrame(key),key,size,alpha,angle};
}
export function archerFlashPose(f,art,reduced=false){
 const p=archerEffectProgress(f,effectProgress(f));
 if(f.kind==='trap'&&!f.impact)return effectPose(art,0,false);
 if(f.kind==='rain'&&f.impact&&reduced)return {...effectPose(art,.60,false),alpha:.72};
 return effectPose(art,p,reduced,'archer');
}
const groundLoops={foxCloneBurstA:['foxCloneBurstA','foxCloneBurstA','foxCloneBurstA','foxCloneBurstA'],foxReleaseRingA:['foxReleaseRingB','foxReleaseRingC','foxReleaseRingB','foxReleaseRingC'],foxBindV2A:['foxBindV2B','foxBindV2C','foxBindV2B','foxBindV2C'],foxCharmMarkA:newSequences.foxCharmMarkA,moonVeilA:newSequences.moonVeilA,springWardA:newSequences.springWardA,dreamProtectA:newSequences.dreamProtectA,dreamDeployA:newSequences.dreamDeployA,eagleFocusA:['eagleFocusA','eagleFocusB','eagleFocusC','eagleFocusD'],iceWallA:['iceWallB','iceWallC'],mageMagmaSigilA:newSequences.mageMagmaSigilA,warriorRallyA:newSequences.warriorRallyA,lanceParryA:['lanceParryB','lanceParryC','lanceParryB','lanceParryA'],warriorWardA:newSequences.warriorWardA,mageWardA:newSequences.mageWardA,archerTrapA:['archerTrapA','archerTrapA','archerTrapA','archerTrapA'],thornVolleyA:newSequences.thornVolleyA,foxAuraA:newSequences.foxAuraA,moonDomainA:newSequences.moonDomainA,dreamResonanceA:newSequences.dreamResonanceA,foxCharm:['charmB','charmC','charmB','charmC'],foxFire:['foxFlameB','foxFlameC','foxFlameB','foxFlameC'],foxClone:['cloneB','cloneC','cloneB','cloneC'],bloomFieldA:['bloomFieldA','bloomFieldB','bloomFieldC','bloomFieldD'],moonField:['wardA','wardB','wardC','wardD']};
export function sustainPose(art,t,ttl=Infinity,reduced=false,smooth=false){
 if(art==='warriorRallyA'||art==='warriorSkillWard0'){const key=warriorVfxLoop(art==='warriorRallyA'?'Rally':'Ward',t,reduced);return {key,frame:fxFrame(key),size:1,alpha:Number.isFinite(ttl)?clamp(ttl/.45,0,1)*.86:.86,angle:0};}
 const seconds=Math.max(0,safe(t))/1000,cycle=seconds*(art==='moonField'||art==='moonDomainA'?5:art==='bloomFieldA'?3.5:art==='foxFire'?8:3),p=cycle%1,seq=groundLoops[art];
 const fade=Number.isFinite(ttl)?clamp(ttl/.45,0,1):1;
 const job=smooth&&!['archerTrapA','foxCloneBurstA'].includes(art)?rangedArtJob(art):null;
 const key=rangedFxLoop(job,art,t,reduced,960)||(seq?seq[reduced?1:Math.floor(cycle)%seq.length]:art);
 return {frame:fxFrame(key),key,size:reduced?1:.96+.04*Math.sin(seconds*4.6),alpha:fade*(reduced?.78:.72+.20*Math.sin(p*Math.PI)),angle:reduced?0:art==='foxRelease'?seconds*.9:groundLoops[art]||art==='trap'?0:art==='foxFire'?Math.sin(seconds*4)*.13:Math.sin(seconds*2)*.10};
}
// Visual-only motion: directional windup, strike, settle. Timing comes from simulation.
export function playerCastPose(o,reduced=false){
 if(reduced||!o.pose)return {lean:0,squash:0,rotation:0,facing:o.facing||0};
 const q=o.pose;
 if(['warrior','cat'].includes(o.job)&&q.kind==='slash'&&q.windup===0){
  const p=clamp((q.duration-q.left)/q.duration,0,1),sweep=Math.sin(Math.PI*p);
  return {facing:q.facing??o.facing??0,lean:0,squash:0,rotation:(q.chain===2?-.22:q.chain===3?.31:.22)*sweep};
 }
 const elapsed=clamp(q.duration-q.left,0,q.duration),wind=clamp(q.windup||.05,.01,q.duration*.75),p=elapsed<wind?elapsed/wind:clamp((elapsed-wind)/(q.duration-wind),0,1);
 const melee=['slash','spin','charge','break','moonStep','moonBlade','lanceThrust','lanceRetreat','lanceSweep'].includes(q.kind),drawing=['draw','triple','rain','backshot'].includes(q.kind);
 const pull=elapsed<wind,release=Math.sin(p*Math.PI),facing=q.facing??o.facing??0;
 if(o.job==='warrior'&&o.walk>0&&['spin','break','guard','warriorRend','warriorBash','warriorRiposte','warriorRally'].includes(q.kind))return {facing,lean:0,squash:0,rotation:pull?-.10*p:.20*release};
 return {facing,lean:pull?-4*p:(melee?13:drawing?6:4)*(1-p),squash:pull?.12*p:-.10*release,rotation:pull?(melee?-.25:-.10)*p:(melee?.36:drawing?.14:.10)*(1-p)};
}
export function projectilePose(art,t,reduced=false,job){
 const ranged=rangedFxLoop(job,art,t,reduced,560);if(ranged)return {frame:fxFrame(ranged),key:ranged,size:1,alpha:1,angle:0};
 if(art==='dreamSpiritShotA'){const key=animated[art][reduced?1:Math.floor(Math.max(0,safe(t))/90)%4];return {frame:fxFrame(key),key,size:1,alpha:1,angle:0};}
 const seq=animated[art];if(!['vineA','foxFire','moonBlade','archerBackA','archerTripleShotA','archerPoisonShotA','archerPierceShotA'].includes(art)||!seq)return null;
 const key=seq[art.startsWith('archer')&&art!=='archerBackA'?(reduced?1:Math.floor(Math.max(0,safe(t))/75)%4):art==='archerBackA'?(reduced?2:2+Math.floor(Math.max(0,safe(t))/115)%2):reduced?1:art==='vineA'?Math.floor(Math.max(0,safe(t))/115)%4:1+Math.floor(Math.max(0,safe(t))/110)%2];
 return {frame:fxFrame(key),key,size:1,alpha:1,angle:0};
}
export function effectProgress(f){const fallback=f.kind==='hitSpark'||f.kind==='playerImpact'?.2:f.kind==='slash'?.26:f.kind==='enemy'||f.kind==='fire'||f.kind==='rain'?.42:f.kind==='moonBurst'?.7:.45;return clamp(1-safe(f.ttl)/Math.max(.05,safe(f.visualDuration,fallback)),0,1)}
export function actorAttackPose(o,reduced=false){
 const facing=o.telegraph?safe(Math.atan2(o.telegraph.y-o.y,o.telegraph.x-o.x),safe(o.facing)):safe(o.attackFacing,safe(o.facing));
 if(reduced)return {lean:0,squash:0,rotation:0,facing};
 if(o.telegraph){const q=o.telegraph,p=clamp(1-safe(q.remaining)/Math.max(.1,safe(q.total,1)),0,1),melee=!['wisp','phantom','spore','ember','mirror'].includes(o.kind);return {lean:-(melee?7:3)*p,squash:.04+.16*p,rotation:-.10-.18*p,facing};}
 const r=clamp(safe(o.attackPose)/.26,0,1);
 return {lean:14*r,squash:-.11*r,rotation:.26*r,facing};
}

// Shared visual-only persistent effects. The real engine remains authoritative;
// positions, timers and radius are derived from live player, summon and enemy state.
export function persistentFx(players,enemies,time,preferredId){
 const out=[],ordered=[...players].sort((a,b)=>Number(b.id===preferredId)-Number(a.id===preferredId));
 const put=(layer,art,x,y,size,ttl,opacity,angle=0,range=0,tint)=>{if(ttl>0)out.push({layer,art,x,y,size,ttl,opacity,angle,range,...(tint!==undefined?{tint}:{})});};
 for(const p of ordered){
  if(p.hp<=0)continue;
  if(p.job==='cat'&&p.procs?.moonVeil>0)put('ground','moonVeilA',p.x,p.y,88,p.procs.moonVeil,.68);
  if(p.procs?.springWard>0)put('ground','springWardA',p.x,p.y,75,p.procs.springWard,.68);
  if(p.kitProtect?.until>time/1000){const pet=(p.summons||[]).find(s=>s.id===p.kitProtect.id&&s.hp>0);if(pet)put('ground','dreamProtectA',pet.x,pet.y,75,p.kitProtect.until-time/1000,.93);}
  if(p.job==='archer'&&p.procs?.eagleFocus>0)put('ground','eagleFocusA',p.x,p.y,105,p.procs.eagleFocus,.96,0,0,p.archerFocusTint);
  for(const z of p.kitZones||[])put('ground',z.kind==='foxBind'?'foxBindV2A':z.kind+'A',z.x,z.y,z.kind==='foxBind'?z.r*2.04:z.kind==='thornVolley'?z.r/.49:magePersistentSize(z.kind,z.r),z.ttl,z.kind==='foxBind'?.64:z.kind==='iceWall'?.75:z.kind==='thornVolley'?.54:.90,0,z.r,z.archerTint);
  if(p.gearRally){const f=p.gearRally;put('ground','warriorRallyA',f.x,f.y,f.r*1.95,f.ttl,.72,0,f.r);}
  if(p.warriorRally){const f=p.warriorRally;put('ground','warriorRallyA',f.x,f.y,f.r*2.02,f.ttl,.76,0,f.r);}
  if(p.moonField){const f=p.moonField;put('ground','moonDomainA',f.x,f.y,f.r*2.06,f.ttl,.82,0,f.r);}
  if(p.bloomField){const f=p.bloomField;put('ground','bloomFieldA',f.x,f.y,f.r*2.12,f.ttl,.85,0,f.r);}
  if(p.foxRelease>0)put('ground','foxReleaseRingA',p.x,p.y-22,148,p.foxRelease,.85);
  if(p.shield>0&&(!p.moonField||Math.hypot(p.x-p.moonField.x,p.y-p.moonField.y)>=p.moonField.r))put('windup',p.job==='mage'?'mageWardA':p.job==='lancer'?'lanceParryA':p.job==='warrior'?'warriorSkillWard0':'warriorWardA',p.x+(p.job==='warrior'?Math.cos(p.facing||0)*22:0),p.y-21+(p.job==='warrior'?Math.sin(p.facing||0)*12:0),99,p.shield,p.job==='mage'?.58:.76);
  for(const tr of p.traps||[])put('ground','archerTrapA',tr.x,tr.y,Math.max(62,tr.r*1.12),tr.ttl,.82,0,tr.r,p.job==='archer'?archerVisualTint('trap',tr.mods):undefined);
  if(p.foxDouble?.hp>0)put('ground','foxDoubleA',p.foxDouble.x,p.foxDouble.y-7,52,p.foxDouble.ttl,.28);
  if(p.foxFold){const c=p.foxFold;put('ground','foxBindV2A',c.x,c.y,54,c.until?c.until-time/1000:.3,.82,0,0,0xffcc76);}
  if(p.foxClone){const c=p.foxClone;put('ground','foxClone',c.x,c.y-9,70,c.ttl,.55,0,0,c.chargeTier===2?0xffbf83:0xcbb2ff);}
  const o=p.foxOrbs;if(o)for(let j=0;j<o.count;j++){const a=time*.003+j*Math.PI*2/o.initial;put('shot','foxFire',p.x+Math.cos(a)*35,p.y-16+Math.sin(a)*21,38,o.ttl,.97,a-Math.PI/2);}
  const deployments=new Set();for(const s of p.summons||[])if(s.hp>0){if(s.boost>0)put('ground','dreamResonanceA',s.x,s.y-5,78,s.boost,.85);const z=s.classDeploy,k=z&&z.x+':'+z.y;if(z&&!deployments.has(k)){deployments.add(k);put('ground','dreamDeployA',z.x,z.y,z.r*2.02,(z.until||z.arriveBy)-time/1000,.93,0,z.r);}}
 }
 for(const e of enemies||[])if(e.hp>0){
  const timeS=time/1000,own=e.kitMarks?.[preferredId]?.magma||0,until=own>timeS?own:Math.max(0,...ordered.map(p=>e.kitMarks?.[p.id]?.magma||0));
  if(until>timeS)put('windup','mageMagmaSigilA',e.x+19,e.y-(e.kind==='boss'?48:32),32,until-timeS,.98);
  if(e.foxCharm>0)put('windup','foxCharmMarkA',e.x+20,e.y-(e.kind==='boss'?49:37),32,e.foxCharm,.94);
  // Only the local player's live mark: one small painted indicator, never a
  // second large target circle or a mark belonging to another party member.
  const local=ordered.find(p=>p.id===preferredId),marks=e.kitMarks?.[preferredId]||{};
  const mark=local?.job==='fox'&&marks.foxTail>timeS?['foxIgniteA',marks.foxTail-timeS]:
    local?.job==='flower'&&marks.seed>timeS?['flowerSeedA',marks.seed-timeS]:
    local?.job==='summoner'&&local.summonTarget===e.id&&local.summonMark>0?['dreamMarkA',local.summonMark]:null;
  if(mark)put('windup',mark[0],e.x+19,e.y-(e.kind==='boss'?45:30),31,mark[1],.90);
 }
 return out;
}
export function playerFxLayout(f,job){
 const r=Math.max(16,safe(f.radius,28)),a=safe(f.facing),forward=(size,offset=.4)=>({x:f.x+Math.cos(a)*r*offset,y:f.y+Math.sin(a)*r*offset-10,size,angle:a,opacity:.93});
 // A hit remains synchronous; this travelling afterimage is presentation only.
 if(f.kind==='foxDoubleStrike'&&Number.isFinite(f.fromX)&&Number.isFinite(f.fromY)){
  const travel=Math.min(1,.18+effectProgress(f)*1.65);
  return {x:f.fromX+(f.x-f.fromX)*travel,y:f.fromY+(f.y-f.fromY)*travel-22,size:76,angle:a,opacity:.97};
 }
 if(CLASS_COMBO_ART[0].includes(f.kind))return {x:f.x,y:f.y-18,size:Math.min(180,Math.max(94,r*1.95)),angle:0,opacity:.95};
 if(isClassComboArt(f.kind)){
  // Per-target linked contacts are not new areas of damage. Keep them close to
  // the target, without covering the boss's entire silhouette or duplicating
  // the underlying skill footprint. Real area combos use classPaintLayout.
  const support=['foxAwaken','catWard','flowerLife','dreamForest','dreamPack'].includes(f.kind);
  return {x:f.x,y:f.y+(support?2:5),size:Math.min(support?92:124,Math.max(72,r*1.8)),angle:0,opacity:support?.78:.91};
 }
 if(MAGE_COMBO_ART.includes(f.kind))return {x:f.x,y:f.y-(f.kind==='mageStarGate'?14:20),size:f.kind==='magePhoenixFlare'?166:f.kind==='mageFrostFlame'?168:f.kind==='mageFrostStorm'?155:f.kind==='mageMagmaIgnition'?115:f.kind==='mageIceLightning'?104:88,angle:0,opacity:.94};
 if(f.kind==='foxDoubleImpact')return {x:f.x,y:f.y-19,size:64,angle:a,opacity:.94};
 if(['snipe','windPierce','foxTail','moonTwin','moonReturn','moonReap'].includes(f.kind))return forward(Math.min(300,r*1.65),.48);
 if(classArt.some(s=>s.kind===f.kind))return {x:f.x,y:f.y-6,size:Math.min(250,Math.max(70,r*1.9)),angle:0,opacity:.86};
 if(['warriorRend','warriorBash','warriorRiposte'].includes(f.kind))return forward(Math.min(270,r*1.7),.55);
 if(['warriorRally','warriorCounter'].includes(f.kind))return {x:f.x,y:f.y,size:r*2.05,angle:0,opacity:.88};
 if(f.kind==='warriorCleave')return {x:f.x,y:f.y-10,size:r*2.4,angle:a,opacity:.95};
 if(f.kind==='break'||f.kind==='charge'||f.kind==='moonStep')return forward(Math.min(300,r*1.85));
 if(f.kind==='arrowLaunch'&&['triple','backshot'].includes(f.skillKind))return forward(94,1.1);
 if(f.kind==='trap')return {x:f.x,y:f.y,size:f.impact?r*2.05:Math.max(65,r*1.12),angle:0,opacity:.9};
 if(f.kind==='summonAppear'||f.kind==='summonResonance'||f.kind==='summonSmash')return {x:f.x,y:f.y-12,size:r*2.3,angle:0,opacity:.9};
 if(f.kind==='guard')return {x:f.x,y:f.y-21,size:102,angle:0,opacity:.85};
 return null;
}
export function rainPose(q,reduced=false){
 const p=clamp(1-safe(q.left,.28)/.28,0,1);
 return effectPose('archerRainA',reduced?.28:Math.min(.49,p*.49),reduced,'archer');
}
