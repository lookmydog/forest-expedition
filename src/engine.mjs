import {CHAPTER_EIGHT_STAGES,C8_BOSS_HP,C8_HP,C8_XP,C8_CARDS,C8_REWARDS} from './chapter-eight.mjs';
import {c8AllocateTwins,c8HitPoints} from './chapter-eight-combat.mjs';
import {v3ExpireWalls} from './chapter-seven-v3.mjs';
import {CHAPTER_SEVEN_STAGES,C7_BOSS_HP,C7_HP,C7_XP,C7_CARDS,C7_REWARDS} from './chapter-seven.mjs';
import {CHAPTER_SIX_STAGES,C6_BOSS_HP,C6_HP,C6_XP,C6_CARDS,C6_REWARDS} from './chapter-six.mjs';
export {purchaseRiceMeal} from './rice-adventure.mjs';
import {RICE_QUEST_ID,RICE_WIDTH,RICE_REST_WIDTH,RICE_DIALOGUE,riceClears,adventureRosterFlags,riceAdventureReason,sanitizeRicePity,ricePityFromRoster,rollRiceRest,riceRestDoors,setArenaWidth,riceQuestState,riceRoom,riceMobs,makeRiceVehicle,riceVehicle,tickRiceVehicle,riceVehicleDamage,riceMobTick,beginRiceWard,endRiceWard} from './rice-adventure.mjs';
import {CHAPTER_FIVE_STAGES,CHAPTER_FIVE_IDS,chapterElementStage,C5_BOSS_HP,C5_HP,C5_XP,C5_CARDS,C5_REWARDS,c5Mob,c5ElementFactor} from './chapter-five.mjs';
import {c5Boss,c5Floor,c5Hidden,c5ArmorHit,c7GuardHit,c5Defense,c5Damage,chapter5BossTick,c5MobTick} from './chapter-five-boss.mjs';
import {sanitizeElementRunes,runeCommand,canManageRunes,weaponRune,awardElementRuneClear} from './element-runes.mjs';
import {applyNativeStatus,nativePulses,nativeWeakness,effectiveHitElement} from './native-elements.mjs';
import {FENRIR_CHARGE,fenrirChargeName} from './fenrir-wolf-form.mjs';
import {FENRIR_STAGE,fenrirStageReason,fenrirStageHP,fenrirStageDamage,fenrirStageXP,isFenrirOfficial,fenrirClearKey} from './fenrir-stage20.mjs';
import {FENRIR_TORNADO, FENRIR_TORNADO_TYPE,makeFenrirTornado,tickFenrirTornado,fenrirTornadoTarget} from './fenrir-tornado.mjs';
import {fenrirIsUnlocked,beginFenrirPact} from './fenrir-unlock.mjs';
import {CHAPTER_FOUR_STAGES,CHAPTER_FOUR_CARDS,CHAPTER_FOUR_HP,CHAPTER_FOUR_XP,CHAPTER_FOUR_BOSS_HP,CHAPTER_FOUR_REWARDS,chapterFourStage} from './chapter-four.mjs';
import {chapter4Boss,chapter4Tick,chapter4Damage,chapter4Hidden,chapter4ArmorHit} from './chapter-four-boss.mjs';
import {iceMob,iceMobWarning,iceMobActors,iceMobGroup} from './chapter-four-mobs.mjs';
import {TORNADO_PATTERN,TORNADO_FREEZE_TIME,TORNADO_HIT_COOLDOWN} from './fenrir-human-hazards.mjs';
import {teamChallenge,selectTeamPrimary,selectTeamContinuation,tickTeamPressure} from './fenrir-team-pressure.mjs';
import {trialRoster,trialBossHp,updateTrialAI,trialStat} from './fenrir-party-ai.mjs';
import {makeFenrirBoss,fenrirHpFloor,tickFenrirBoss,fenrirDamageScale,fenrirBossHidden,fenrirDefenseMultiplier,fenrirReceivedDamage,fenrirDamageType,fenrirFrostResists,fenrirGuardActive,fenrirReactiveDodging,tryFenrirReactiveDodge,FENRIR_ROCK} from './fenrir-boss.mjs';
import {FLOWER_CHARGE,launchFlowerCharge,tickFlowerCharge} from './flower-basic-charge.mjs';
import {CAT_CHARGE,catChargeSpec,catChargeTargets} from './cat-basic-charge.mjs';
import {releaseMageCharge,mageWardFactor} from './mage-basic-charge.mjs';
import {BAT_CHARGE,batDamageFactor,batWeight,batShotCount,batInterval} from './summoner-basic-charge.mjs';
import {FOX_FOLD,FOX_CHARGE_DECOY,foxFoldSettings,foxFoldDestination,foxFoldWindow,foxFoldReturnReady,foxFoldFeedback,foxDecoyReady,foxDecoySpawn} from './fox-foldback.mjs';
import {ARCHER_CHARGE_SLOW,archerPierceWeight} from './archer-role-balance.mjs';
import {ARCHER_CHARGE,basicChargeJob,archerChargeRange,archerChargeFactor,archerChargeWeight} from './archer-basic-charge.mjs';
import {BASIC_CHARGE,chargeTier,chargeDamageFactor,chargePushAllowed,basicChargeEvent} from './warrior-basic-charge.mjs';
import {bossSequenceBusy,advanceBossCadence} from './boss-rhythm.mjs';
import {chapterMob,chapterMobLimit,chapterMobRest,chapterMobShot,chapterMobRetreat} from './chapter-one-mobs.mjs';
import {rainLanding,archerVisualTint} from './archer-reach.mjs';
import {WARRIOR_REACH as WR,warriorChargeDistance} from './warrior-reach.mjs';
import {ROSE_PATTERNS,ROSE_RETURN,ROSE_FEATHER,ROSE_OPENING,isBlackRose,rosePattern,roseDamageScale,roseHazard,roseCasting,roseTelegraph,roseSweepWarning,roseTrack,roseSweep,roseSweepZone,roseRain,roseFeathers,roseMark,roseMarkContact} from './black-rose.mjs';
import {ROOT_PATTERNS,ROOT_SPORE,ROOT_OPENING,isAncientRoot,rootPattern,rootDamageScale,rootHazard,rootCasting,rootTelegraph,rootSpirits,rootBegin,rootZones,rootSpore,rootPull} from './ancient-root.mjs';
import {AMBER_PATTERNS,AMBER_PULSE,AMBER_BURST,AMBER_BREAK,AMBER_OPENING,isAmberBeetle,amberPattern,amberDamageScale,amberHazard,amberTelegraph,amberChargeWarning,amberFalls,amberPool,amberCocoon,amberShieldHit,amberPulse,amberRing} from './amber-beetle.mjs';
import {VENOM_PATTERNS,VENOM_BOLT,VENOM_GEYSER,VENOM_RUSH,VENOM_OPENING,isVenomSerpent,venomPattern,venomHidden,venomDamageScale,venomHazard,venomCasting,venomTelegraph,venomTrack,venomBolts,venomBoltPos,venomPool,venomWave,venomRing,applyVenomPoison} from './venom-serpent.mjs';
import {BLOOM_PATTERNS,BLOOM_SEED,BLOOM_POLLEN,BLOOM_OPENING,isBloomBoss,bloomPattern,bloomDamageScale,bloomHazard,bloomCasting,bloomTelegraph,bloomBegin,bloomSweepZone,bloomWaveZone,bloomChildren,bloomSeed} from './bloom-boss.mjs';
import {STAR_PATTERNS,STAR_METEOR,STAR_SATELLITE,STAR_BURST,STAR_OPENING,isStarCrown,starPattern,starDamageScale,starHazard,starRays,starSatellites,starLinks,liveStars,starTelegraph,starBegin,starFinal} from './star-crown.mjs';
import {WARDEN_PATTERNS,WARDEN_ORB,WARDEN_OPENING,WARDEN_CHAIN_SPEED,wardenPattern,isMoonWarden,wardenDamageScale,wardenTelegraph,wardenCageLimit,wardenChains,wardenChainZone,wardenOrbs,tickWardenOrb,wardenPool} from './moon-warden.mjs';
import {FOX_BOSS_PATTERNS,FOX_PILLAR,FOX_GHOST,FOX_OPENING,foxNextRing,foxGhostVolley,foxGhostShot,tickFoxGhost,foxBossPattern,isShrineFox,foxBossScale,foxTelegraph,foxSwap,foxShotPoint,steerFoxShot,foxFestivalHazards,foxCenter} from './shrine-fox.mjs';
import {KING_PATTERNS,KING_CHARGE,KING_OPENING,KING_GHOST_SPEED,isPhantomKing,kingPattern,kingHidden,kingGhost,kingTelegraph,kingCross,kingWaves,kingWavePosition,kingWaveZone,kingOrderGhosts,kingBeginCharge,kingFog,kingDamageScale,kingDescent} from './phantom-king.mjs';
import {DRAGON_PATTERNS,DRAGON_OPENING,DRAGON_LAVA_TIME,DRAGON_JUMP_TIME,isVolcanoDragon,dragonPattern,dragonTelegraph,dragonShot,dragonJump,dragonHazard,isDragonHazard,dragonHazardZone,dragonDamageScale,applyDragonBurn,tickDragonBurn} from './volcano-dragon.mjs';
import {placeNewGate,protectNewGate,gateCanEnter} from './portal-safety.mjs';
import {FOX_DOUBLE_POWER_COST} from './extra-evolutions.mjs';
import {MOON_PATTERNS,MOON_COLLAPSE_RETURN,isMoonKnight,allocateMoonKnight,moonKnightHpScale,moonPattern,moonTelegraph,groundCrescent,collapseReturn,moonWaves,moonWaveZone,moonHazard,moonDamageScale} from './moon-knight.mjs';
import {CRYSTAL_PATTERNS,CRYSTAL_MINE,CRYSTAL_SHARD,CRYSTAL_CHARGE_SPEED,CRYSTAL_MINE_SPACING,CRYSTAL_SHARD_LIFE,crystalPattern,isCrystalBoss,crystalTelegraph,beginCrystalCharge,crystalTravelZones,crystalMine,crystalShards,crystalShardPosition,crystalHazard,crystalInside,crystalDamageScale,updateCrystalBeam} from './crystal-boss.mjs';
import {TREANT_PATTERNS,TREANT_BITE,TREANT_SPIKES,TREANT_PELLET,TREANT_SEED_COUNT,TREANT_RETRACT,TREANT_FLOWER_CD,treantSpikes,treantVineSequence,treantPellet,treantPattern,isTreant,treantTelegraph,treantSeed,treantFlowerActors,treantDamageScale} from './treant-boss.mjs';
import {mushroomBoss,mushroomAirborne,mushroomAttack,mushroomTelegraph,allocateMushroomBudget,mushroomChildren,mushroomDamageScale,applyMushroomPoison,tickMushroomPoison,MUSHROOM_JUMP,MUSHROOM_POISON,MUSHROOM_SPLIT} from './mushroom-boss.mjs';
import {attackContains,attackZones} from './attack-geometry.mjs';
import {frostBearPattern} from './frost-bear.mjs';
import {moonCount,addMoonMarks,consumeMoonMarks,tickMoonMarks} from './moon-marks.mjs';
import {markPartyLink,evaluatePartyLink,commitPartyHit,partyFieldLink,partyHealLink} from './party-links.mjs';
import {RELIC_VARIANTS,SET_VARIANTS,FUNCTION_AFFIXES,affixFits,activeVariant,variantActive,setVariant,variantTransaction,variantSpeed,variantDefense,variantSkillRadius,variantOnCast,variantOnHit,variantDodge,variantSlow,variantTick,affixActive} from './gear-variants.mjs';
import {kitFoxFoldReturned,kitDamageBonus,kitDefense,kitSpeed,kitReset,kitActionReady,commandCost,kitAim,kitOldCast,kitPreHit,kitAfterHit,kitCast,kitTick,kitRedirect,kitGuardAfterRedirect} from './class-kit-combat.mjs';
import {CLASS_EXTRA,classHasKit,kitIds,kitEnabled,kitIndex,kitAction,kitRank,kitExtraSpent,kitLearned,validKitLoadout,sanitizeKitLoadout} from './class-kits.mjs';
import {WARRIOR_EXTRA,WARRIOR_IDS,warriorKitEnabled,warriorSlotIndex,warriorAction,warriorRank,warriorExtraSpent,warriorSkillLearned,validWarriorLoadout,sanitizeWarriorLoadout,warriorCounterReady,warriorRallyDefense} from './warrior-kit.mjs';
import {BALANCE_VERSION,balanced,growth,manaGrowth,gearContribution,LIMITS,damageBonus,defenseFactor,attackInterval,skillInterval,refundMp,refillRefund,tickShieldBudget,skillFloor,setSkillFloor,enforceSkillFloors,STORY_HP,STORY_DAMAGE,stageHP,stageDamage,partyHP,endgameFactor} from './combat-balance.mjs';
import {recordTrainingDamage,recordTrainingHealing} from './training-telemetry.mjs';
import {OBJECTIVES,OBJECTIVE_HOLD,attachDungeonObjective,objectiveRoom,activateObjective,objectiveTarget,strikeObjective,objectiveInProgress,advanceObjective,objectiveBossFactor} from './dungeon-objectives.mjs';
import {recordPatrolTravel} from './patrol-motion.mjs';
import {RUNE_MECHANISM_NAMES,mechanismReady as runeMechanismReady,manipulateRune,mechanismWords} from './rune-mechanism.mjs';
import {BAG_LIMIT,salvageValue,applySalvage} from './inventory-management.mjs';
import {runeQuest,readingLetters,cleanLetters,learnLetters,holdRune} from './rune-quest.mjs';
import {FENRIR_JOB,FENRIR_SETTINGS,FENRIR_SKILLS,FENRIR_EVOLUTIONS,FENRIR_SPECIALTIES,FENRIR_SET,isFenrir,wolfForm,fenrirModifiers,initFenrir,fenrirGain,fenrirTick,fenrirReady,fenrirActivate,fenrirDirectHit,fenrirApplyBleed,fenrirBleeding,fenrirBleedTicks} from './fenrir.mjs';
import {safeGraphArrival,startEntryGuard,updateEntryGuard,entryGuardBlocks} from './graph-arrival.mjs';
import {CORRIDOR_DOORS,CORRIDOR_CHEST,corridorReward,newCorridorRest,tickCorridorRest} from './corridor-rest.mjs';
import {activeEscort,startEscort,followEscort,escortReadyForDoor,placeEscort,prepareEscortSafe,escortCanFinish} from './escort.mjs';
import {beginTimedDodge,rewardTimedDodge,beginTimedGuard,rewardTimedGuard,tickDefense,clearCombatDepth,nextMeleeChain,bossOpening,openingMultiplier,interruptWindup,tickEnemyDepth,canWindup,meleeOrbit,rangedRetreat} from './combat-depth.mjs';
import {spaceEntryEnemies} from './entry-spawn.mjs';
import {ROSE_DRAGON,isRoseDragon,roseHitAssist,roseMoveTarget} from './rose-dragon.mjs';
import {DUNGEON_SETS,DUNGEON_TREASURES,isDungeonSet,treasureForItem,treasureMarks,treasureStats,treasureDamage,treasureDefense,treasureHazard,treasureHealing,treasureOnHit,treasureTick,claimDungeonTreasure,awardDungeonTreasure} from './dungeon-treasure.mjs';
import {SPECIAL_AFFIXES,MIXED_SETS,isMixedSet,isSpecialAffix,mixedSetCount,conditionalGearDamage,conditionalDefense,healingGearFactor,triggerGearHit,triggerGearWard,SET_CRAFT_COST,REFORGE_COST,mixedSetCraftReason,reforgeReason,chooseDropAffix,chooseMixedSet} from './gear-depth.mjs';
import {TAUNT_RANGE,damageThreat,healingThreat,warriorTaunt,partyThreatTarget,rescueCandidate,rescueInput,markDowned,tickRescues} from './party-coop.mjs';
import {SUMMONS,summonReady,summonActors,liveSummons,repositionSummons,addSummon,resonance,markDream,summonTaunt,hurtSummon,tickSummons} from './summoner.mjs';
import {CHAPTER_THREE_STAGES,CHAPTER_THREE_CARDS,CHAPTER_THREE_HP,CHAPTER_THREE_XP,CHAPTER_THREE_REWARDS,CHAPTER_THREE_CORRIDORS,CHAPTER_THREE_TERRAIN,CHAPTER_THREE_REINFORCE,chapterThirdPhase,chapterRitualRequired} from './chapter-three.mjs';
import {assignEnemyTactics,guardMultiplier,tickEnemyTactic,augmentAmbush,interruptEnemyTactic} from './enemy-tactics.mjs';
import {createDungeonGraph,createCombatFocusGraph,linksFor,discoverSecret,attachGraphEvent,GRAPH_GATE_POINTS} from './dungeon-graph.mjs';
import {DIFFICULTY_IDS,difficultyId,difficultyInfo,difficultyKey,difficultyReason,hasAnyClear,affixFor,AFFIXES} from './difficulty.mjs';
import {CONTRACTS,RUN_PERKS,runVariation,rule,perk,effectiveSkillCost,skillDamageFactor,skillCooldownFactor,dodgeCooldownFactor,enemyDamageFactor,emptyEndgame,sanitizeEndgame,endgameAvailable,hiddenSpecialtyUnlocked,HIDDEN_SPECIALTIES,endgameRound,bossRitual,ritualZones,endgameRounds} from './advanced-expedition.mjs';
import {RELICS,RELIC_COST,itemRelic,activeRelic,rollRelic,craftRelicReason,claimRelicReason,safeRelicEquip,queueRelicEffect,relicSkillMods} from './relics.mjs';
import {discoveryPlan,discoveryRoom,guardianTelegraph,HOLD_SECONDS,canRetreat,nearby,optionAffordability,graphEvents,graphEventPlan,graphEventRoom,advanceGraphPatrol} from './exploration.mjs';
import {mechanismLayout,mechanismPhase,mechanismContains,mechanismReady} from './trap-room.mjs';
import {lateStage,rangedMonster,armoredMonster,leapingMonster,lateTelegraph,lateGround} from './late-dungeons.mjs';
import {runRoomWalls,moveOnFloor,sight,freePosition,chase,blocked,ritualCorePositions,chooseCombatTarget,CORE_HIT_ASSIST} from './dungeon.mjs';
import {evolutions,evolutionLevel,evolutionFor,evolutionOptions,evolutionUnlocked,activeCard} from './builds.mjs';
import {talentState,talentNode,talentSpent,sanitizeTalents,talentValue,MAX_LEVEL} from './talents.mjs';
import {talentMoveBonus,moonMarkCap,talentFlatHit,afterTalentHit,afterTalentDamage,afterTalentDodge,afterTalentCharge,afterTalentCast,afterTalentImpact,afterTalentArea,talentFieldPulse,releaseTalentOrbs} from './talent-combat.mjs';
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const num=v=>Number.isFinite(v)?v:0;
const unit=(x,y)=>{const l=Math.hypot(x,y);return l>0?[x/l,y/l]:[0,0]};
import {WATER_SETTINGS,WATER_SKILLS,WATER_SET,waterUnlocked,waterAim,waterCast,waterTick,waterOnHit,waterCrit,waterVulnerability,waterSpeed,waterSlow,waterChargeContact,waterAbsorb,waterLink} from './water-spirit.mjs';
const settings={water:WATER_SETTINGS,warrior:[145,65,200,105,30,.43],mage:[90,100,200,335,16,.58],archer:[105,80,230,400,21,.4],fox:[112,96,220,340,22,.45],cat:[118,92,246,130,27,.38],flower:[108,115,215,315,20,.5],summoner:[104,112,214,350,22,.52],lancer:[125,78,224,155,26,.44],fenrir:FENRIR_SETTINGS};
export function basicAttackInfo(job){const v=settings[job];return v?{range:v[3],damage:v[4],cd:v[5]}:null;}
export const skills={
 water:WATER_SKILLS.slice(0,4),
 fenrir:FENRIR_SKILLS,
 warrior:[{name:'旋風斬',icon:'🌀',cost:14,cd:3,damage:50,r:128,kind:'spin'},{name:'突進',icon:'⚡',cost:12,cd:4,damage:42,r:82,kind:'charge'},{name:'破甲',icon:'⚔',cost:16,cd:5,damage:35,r:120,kind:'break'},{name:'格擋',icon:'🛡',cost:14,cd:7,damage:0,r:44,kind:'guard'}],
 mage:[{name:'火球',icon:'🔥',cost:18,cd:2.8,damage:48,r:70,kind:'fire'},{name:'冰凍',icon:'❄',cost:20,cd:5,damage:30,r:112,kind:'ice'},{name:'雷擊',icon:'⚡',cost:24,cd:4,damage:48,r:92,kind:'lightning'},{name:'魔法護盾',icon:'◈',cost:18,cd:8,damage:0,r:46,kind:'guard'}],
 archer:[{name:'三連矢',icon:'➶',cost:12,cd:2.6,damage:52,r:60,kind:'triple'},{name:'箭雨',icon:'☄',cost:20,cd:5,damage:44,r:108,kind:'rain'},{name:'陷阱',icon:'✥',cost:15,cd:6,damage:35,r:80,kind:'trap'},{name:'後跳射擊',icon:'↶',cost:15,cd:4.5,damage:38,r:60,kind:'backshot'}],
 fox:[{name:'狐火追魂',icon:'🔥',cost:16,cd:5.2,damage:25,r:48,kind:'foxOrbit'},{name:'狐影折返',icon:'🍁',cost:14,cd:6.4,damage:0,r:115,kind:'foxClone'},{name:'魅惑之瞳',icon:'♡',cost:20,cd:8,damage:22,r:112,kind:'foxCharm'},{name:'九尾解放',icon:'☾',cost:0,cd:1,damage:0,r:72,kind:'foxRelease'}],
 cat:[{name:'月刃飛舞',icon:'☾',cost:13,cd:2.8,damage:40,r:42,kind:'moonBlade'},{name:'月影疾步',icon:'✦',cost:15,cd:4.8,damage:44,r:64,kind:'moonStep'},{name:'月華結界',icon:'◉',cost:19,cd:8,damage:18,r:108,kind:'moonField'},{name:'月蝕破印',icon:'◈',cost:23,cd:7.2,damage:48,r:145,kind:'moonBurst'}],
 flower:[{name:'花藤飛刺',icon:'❀',cost:14,cd:3.1,damage:46,r:46,kind:'vineBolt'},{name:'森羅治癒',icon:'✚',cost:22,cd:7.2,damage:0,heal:.22,r:120,kind:'healBloom'},{name:'百花結界',icon:'❁',cost:24,cd:10,damage:16,heal:.04,r:125,kind:'bloomField'},{name:'森之甦醒',icon:'✿',cost:28,cd:12,damage:60,heal:.14,r:175,kind:'bloomBurst'}],
 summoner:[{name:'幻夢狼',icon:'狼',cost:18,cd:4.2,damage:28,r:72,kind:'summonWolf'},{name:'星羽靈鳥',icon:'✦',cost:22,cd:4.8,damage:22,r:62,kind:'summonBird'},{name:'古森樹靈',icon:'♜',cost:28,cd:6.0,damage:19,r:75,kind:'summonGolem'},{name:'百靈共鳴',icon:'◈',cost:30,cd:12,damage:35,r:120,kind:'summonResonance'}],
 lancer:[{name:'疾風穿刺',icon:'➤',cost:12,cd:3.2,damage:58,r:205,kind:'lanceThrust'},{name:'迴旋橫掃',icon:'⤺',cost:16,cd:5,damage:44,r:142,kind:'lanceSweep'},{name:'退步回馬槍',icon:'↶',cost:18,cd:6,damage:52,r:168,kind:'lanceRetreat'},{name:'架槍反擊',icon:'⛨',cost:20,cd:8,damage:80,r:175,kind:'lanceParry'}]
};
const WARRIOR_CATALOG=Object.freeze([...skills.warrior,...WARRIOR_EXTRA]);
const CLASS_CATALOGS=Object.fromEntries(Object.entries(CLASS_EXTRA).map(([j,extra])=>[j,Object.freeze([...skills[j],...extra])]));
export const skillCatalog=job=>job==='warrior'?WARRIOR_CATALOG:CLASS_CATALOGS[job]||skills[job]||[];
export const skillAtSlot=(p,index)=>kitEnabled(p)?skillCatalog(p.job)[kitIndex(p,index)]:((isFenrir(p)?FENRIR_SKILLS:skills[p?.job])||[])[index];
// Shared between damage resolution and the upgrade UI; rank 0 is Lv.1.
export function skillUpgradeStats(rank,version=BALANCE_VERSION){
 const n=clamp(Math.floor(num(rank)),0,3);
 const percent=version===BALANCE_VERSION?6:16,guard=version===BALANCE_VERSION?.15:.35;return {level:n+1,max:n===3,damagePercent:percent*n,damageMultiplier:1+percent*n/100,guardBonus:guard*n};
}
export const specialties={
 water:[{id:"water_surge",name:"潮汐術師",icon:"🌊",desc:"浪湧射程+20。"},{id:"water_clear",name:"清泉守護",icon:"💧",desc:"清蓮半徑+15。"}],
 warrior:[{id:'vanguard',name:'破陣劍士',icon:'⚔',desc:'普攻 +20%、突進傷害 +30%、破甲維持 7 秒。'},{id:'guardian',name:'守護騎士',icon:'🛡',desc:'受到傷害減少 20%、格擋延長 1.2 秒。'}],
 mage:[{id:'pyromancer',name:'炎術師',icon:'🔥',desc:'火球傷害 +40%，爆炸範圍 +25。'},{id:'storm',name:'霜雷法師',icon:'❄',desc:'冰凍延長 1 秒；冰雷連攜額外再 +30 傷害。'}],
 archer:[{id:'marksman',name:'神射手',icon:'➶',desc:'普攻射程 +70，三連矢傷害 +25%。'},{id:'ranger',name:'游俠',icon:'🌿',desc:'移速 +12%、陷阱範圍 +25、後跳免傷時間延長。'}],
 fox:[{id:'foxfire',name:'狐火巫女',icon:'🔥',desc:'追魂狐火傷害 +25%、半徑 +20；狐影折返窗口 +0.2 秒。'},{id:'moonveil',name:'月華狐靈',icon:'☾',desc:'受到傷害減少 10%、九尾解放延長 1 秒。'}],
 cat:[{id:'moonblade',name:'月刃舞姬',icon:'☾',desc:'月刃與疾步傷害 +25%、破印前三層每層額外 +5 傷害（受預算限制）。'},{id:'moonkeeper',name:'月華守靈',icon:'✦',desc:'承傷 −10%、月華結界延長 1 秒。'}],
 flower:[{id:'bloomkeeper',name:'森之祭司',icon:'✚',desc:'所有治癒量 +10%、百花結界延長 1 秒。'},{id:'thornwarden',name:'荊棘守護者',icon:'❀',desc:'花藤飛刺與森之甦醒傷害 +25%、承傷 −10%。'}],
 summoner:[{id:'dreamcaller',name:'御夢使',icon:'✦',desc:'召喚獸傷害 +10%、百靈共鳴傷害增益額外 +12%。'},{id:'dreamwarden',name:'夢森守護者',icon:'♜',desc:'古森樹靈承傷 −18%、本體承傷 −8%。'}],
 lancer:[{id:'jade_lancer',name:'翠風槍騎',icon:'➤',desc:'疾風穿刺及回馬槍傷害 +20%。'},{id:'jade_guard',name:'青鋒守衛',icon:'⛨',desc:'承傷 −12%、架槍反擊時間窗 +0.12 秒。'}]
};
const specIds=[...Object.values(specialties).flat(),...Object.values(HIDDEN_SPECIALTIES)].map(s=>s.id);
export function allSpecialties(job){return [...(job===FENRIR_JOB?FENRIR_SPECIALTIES:specialties[job]||[]),...(HIDDEN_SPECIALTIES[job]?[HIDDEN_SPECIALTIES[job]]:[])]}
export function specialtyAllowed(profile,job,id){if(id==='none')return true;const spec=allSpecialties(job).find(s=>s.id===id);return !!spec&&profile.level>=4&&(!spec.hidden||hiddenSpecialtyUnlocked(profile));}
export const affixes={fierce:{name:'猛攻',unit:'% 普攻與技能傷害',base:3},swift:{name:'迅捷',unit:'% 冷卻縮短',base:3},ward:{name:'守禦',unit:'% 承傷降低',base:3},focus:{name:'凝神',unit:' MP/秒',base:1},critical:{name:'暴擊',unit:'% 暴擊率',base:3},...SPECIAL_AFFIXES};
export const affixAmount=i=>i?.affix&&affixes[i.affix]?affixes[i.affix].base*(affixes[i.affix].fixed?1:i.rarity+1):0;
export const affixLabel=i=>i?.affix&&affixes[i.affix]?.fixed?affixes[i.affix].name+' · '+affixes[i.affix].desc:i?.affix&&affixes[i.affix]?affixes[i.affix].name+' +'+affixAmount(i)+affixes[i.affix].unit:'無額外詞綴';
export const slots=['weapon','armor','accessory'];
export const slotNames={weapon:'武器',armor:'防具',accessory:'飾品'};
const rarities=['普通','稀有','史詩','傳說'];
const gearNames={weapon:['木柄短刃','暮林武裝','星鐵武裝','森隙聖武'],armor:['旅人披風','狼皮護甲','琥珀戰衣','古森守護'],accessory:['草編護符','露珠戒指','星光墜飾','月之冠冕']};
const gearName=(job,slot,rarity)=>job==='water'&&slot==='weapon'?['水靈法珠','碧波法珠','深海法珠','滄溟法珠'][rarity]:job===FENRIR_JOB&&slot==='weapon'?['皮革獵爪','霜鋼利爪','星鐵狼爪','極北銀爪'][rarity]:gearNames[slot][rarity];
export const monsterCards={
 slime:{name:'史萊姆卡',icon:'●',slot:'armor',effect:'ward',value:3,location:'暮色森林',boss:false},
 wolf:{name:'森林狼卡',icon:'◆',slot:'weapon',effect:'fierce',value:4,location:'暮色森林',boss:false},
 spore:{name:'孢子射手卡',icon:'🍄',slot:'accessory',effect:'focus',value:1,location:'幽光沼澤',boss:false},
 wisp:{name:'星靈卡',icon:'✦',slot:'accessory',effect:'swift',value:3,location:'星霜遺跡',boss:false},
 sentry:{name:'石像守兵卡',icon:'▣',slot:'armor',effect:'ward',value:4,location:'月蝕神殿',boss:false},
 phantom:{name:'月影幻靈卡',icon:'☾',slot:'weapon',effect:'critical',value:4,location:'月蝕神殿',boss:false},
 forest_boss:{name:'暮林守衛卡',icon:'♜',slot:'armor',effect:'ward',value:6,location:'暮色森林首領',boss:true},
 marsh_boss:{name:'腐蕈王卡',icon:'♛',slot:'accessory',effect:'focus',value:2,location:'幽光沼澤首領',boss:true},
 ruins_boss:{name:'星晶守衛卡',icon:'✧',slot:'weapon',effect:'critical',value:6,location:'星霜遺跡首領',boss:true},
 temple_boss:{name:'月蝕騎士卡',icon:'☽',slot:'weapon',effect:'fierce',value:6,location:'月蝕神殿首領',boss:true},
 shrine_boss:{name:'九尾狐・狐火之約',icon:'☯',slot:'armor',effect:'ward',value:6,location:'狐火神社首領',boss:true},
 lava_lizard:{name:'熔岩蜥卡',icon:'♨',slot:'weapon',effect:'fierce',value:5,location:'赤焰熔窟',boss:false},
 ember:{name:'餘燼精靈卡',icon:'✦',slot:'accessory',effect:'focus',value:2,location:'赤焰熔窟',boss:false},
 volcano_boss:{name:'赤炎熔龍卡',icon:'♜',slot:'weapon',effect:'fierce',value:7,location:'赤焰熔窟首領',boss:true},
 haunted:{name:'幽甲騎士卡',icon:'♜',slot:'armor',effect:'ward',value:5,location:'幻影古城',boss:false},
 mirror:{name:'幻鏡術士卡',icon:'◇',slot:'accessory',effect:'swift',value:4,location:'幻影古城',boss:false},
 castle_boss:{name:'幻影之王卡',icon:'♛',slot:'weapon',effect:'critical',value:7,location:'幻影古城首領',boss:true},
 shadowbat:{name:'影翼蝠卡',icon:'✧',slot:'weapon',effect:'critical',value:5,location:'鎖月幽牢',boss:false},
 locksentinel:{name:'縛月鎖靈卡',icon:'◇',slot:'accessory',effect:'swift',value:5,location:'鎖月幽牢',boss:false},
 moonprison_boss:{name:'鎖月監守卡',icon:'♜',slot:'armor',effect:'ward',value:7,location:'鎖月幽牢首領',boss:true},
 frost_wolf:{name:'霜牙狼卡',icon:'❄',slot:'weapon',effect:'fierce',value:5,location:'霜晶聖域',boss:false},
 ice_sprite:{name:'冰晶靈卡',icon:'✧',slot:'accessory',effect:'swift',value:5,location:'霜晶聖域',boss:false},
 frost_boss:{name:'冰魄巨熊卡',icon:'♜',slot:'armor',effect:'ward',value:8,location:'霜晶聖域首領',boss:true},
 astrolabe:{name:'星儀靈卡',icon:'✦',slot:'accessory',effect:'focus',value:3,location:'星墜王庭',boss:false},
 star_knight:{name:'星庭騎士卡',icon:'♜',slot:'armor',effect:'ward',value:5,location:'星墜王庭',boss:false},
 astral_boss:{name:'星冕之王卡',icon:'♛',slot:'weapon',effect:'critical',value:8,location:'星墜王庭首領',boss:true},
 thornling:{name:'荊棘妖卡',icon:'❀',slot:'weapon',effect:'fierce',value:6,location:'森羅花境',boss:false},
 blight_sprite:{name:'枯萎花靈卡',icon:'✿',slot:'accessory',effect:'focus',value:3,location:'森羅花境',boss:false},
 bloom_boss:{name:'腐化樹靈王卡',icon:'♜',slot:'armor',effect:'ward',value:8,location:'森羅花境首領',boss:true},
 ...CHAPTER_THREE_CARDS,...CHAPTER_FOUR_CARDS,...C5_CARDS,...C6_CARDS,...C7_CARDS,...C8_CARDS
};
export const classSets={
 water:WATER_SET,
 fenrir:FENRIR_SET,
 ...MIXED_SETS,
 ...DUNGEON_SETS,
 warrior:{name:'古森誓約',pieces:{weapon:'誓約之刃',armor:'誓約之鎧',accessory:'誓約徽章'},two:'承傷 −8%',three:'傷害 +12%',effects2:{ward:8},effects3:{fierce:12}},
 mage:{name:'星火秘儀',pieces:{weapon:'星火法杖',armor:'星火法袍',accessory:'星火寶墜'},two:'冷卻 −8%',three:'傷害 +10%、MP/秒 +3',effects2:{swift:8},effects3:{fierce:10,focus:3}},
 lancer:{name:'青鋒誓約',pieces:{weapon:'翠風長槍',armor:'青鋒戰鎧',accessory:'碧玉槍徽'},two:'移速 +6%',three:'傷害 +10%、承傷 −6%',effects2:{speed:6},effects3:{fierce:10,ward:6}},
 archer:{name:'追風獵裝',pieces:{weapon:'追風長弓',armor:'追風皮甲',accessory:'追風指環'},two:'暴擊率 +8%',three:'傷害 +12%、移速 +8%',effects2:{critical:8},effects3:{fierce:12,speed:8}},
 fox:{name:'楓月狐約',pieces:{weapon:'狐火靈珠',armor:'楓月羽衣',accessory:'九尾鈴'},two:'冷卻 −8%',three:'傷害 +10%、MP/秒 +3',effects2:{swift:8},effects3:{fierce:10,focus:3}},
 cat:{name:'月影之約',pieces:{weapon:'月華銀刃',armor:'星紗舞衣',accessory:'銀月鈴鐺'},two:'暴擊率 +8%',three:'傷害 +12%、移速 +8%',effects2:{critical:8},effects3:{fierce:12,speed:8}},
 flower:{name:'森羅花約',pieces:{weapon:'森羅花杖',armor:'百花羽裳',accessory:'花神之冠'},two:'冷卻 −8%',three:'MP/秒 +4、承傷 −8%',effects2:{swift:8},effects3:{focus:4,ward:8}},
 summoner:{name:'夢燈之約',pieces:{weapon:'御夢靈燈',armor:'星夢羽袍',accessory:'夢靈護符'},two:'冷卻 −8%',three:'傷害 +10%、MP/秒 +3',effects2:{swift:8},effects3:{fierce:10,focus:3}}
};
export function cardLabel(key,rank=1){const c=monsterCards[key];return c?affixes[c.effect].name+' +'+c.value*rank+affixes[c.effect].unit:''}
export const cardCost=rank=>rank===1?2:rank===2?4:0;
export const stages=[
 {id:'forest',name:'暮色森林',boss:'暮林守衛',level:1,theme:'forest',description:'史萊姆與野狼；留意食人花、種子砲彈與雙側藤蔓。',waves:[['slime','slime','slime'],['wolf','slime','wolf','slime'],['boss','wolf']]},
 {id:'marsh',name:'幽光沼澤',boss:'腐蕈王',level:4,theme:'marsh',description:'孢子射手與殘留毒霧；持續走位。',waves:[['spore','slime','spore'],['wolf','spore','wolf','spore'],['boss','spore','spore']]},
 {id:'ruins',name:'星霜遺跡',boss:'星晶守衛',level:8,theme:'ruins',description:'星靈與連環冰爆；避開交錯預警。',waves:[['wisp','wisp','wolf'],['wisp','spore','wolf','wisp'],['boss','wisp','wisp']]},
 {id:'temple',name:'月蝕神殿',boss:'月蝕騎士',level:12,theme:'temple',description:'石像守兵、月影幻靈；月蝕騎士四招，崩月安全區會反轉。',waves:[['sentry','phantom','phantom'],['sentry','phantom','wisp','sentry'],['boss','sentry','phantom']]},
 {id:'shrine',name:'狐火神社',boss:'白之九尾狐',level:15,theme:'shrine',description:'楓月幻靈與狐火試煉；擊敗九尾狐解鎖可玩角色。',waves:[['phantom','wisp','phantom'],['sentry','wisp','phantom','wolf'],['boss','phantom','wisp']]},
 {id:'volcano',name:'赤焰熔窟',boss:'赤炎熔龍',level:18,theme:'volcano',description:'熔岩蜥、餘燼精靈；躲開火環及持續燃燒的熔岩。',waves:[['lava_lizard','ember','lava_lizard'],['ember','lava_lizard','ember','sentry'],['boss','ember','lava_lizard']]},
 {id:'castle',name:'幻影古城',boss:'幻影之王',level:22,theme:'castle',description:'幽甲騎士、幻鏡術士；觀察幻鏡列陣與內圈安全區。',waves:[['haunted','mirror','haunted'],['mirror','haunted','mirror','phantom'],['boss','mirror','haunted']]},
 {id:'moonprison',name:'鎖月幽牢',boss:'鎖月監守',level:25,theme:'moonprison',description:'影翼蝠、縛月鎖靈；打破鎖月結界，救出月影貓靈。',waves:[['shadowbat','locksentinel','shadowbat'],['locksentinel','shadowbat','haunted','shadowbat'],['boss','locksentinel','shadowbat']]},
 {id:'frost',name:'霜晶聖域',boss:'冰魄巨熊',level:28,theme:'frost',description:'霜牙狼、冰晶靈；冰霜預警命中會減速；躲避扇狀冰霧、直線冰柱與分散冰錐。',waves:[['frost_wolf','ice_sprite','frost_wolf'],['ice_sprite','frost_wolf','ice_sprite','locksentinel'],['boss','ice_sprite','frost_wolf']]},
 {id:'astral',name:'星墜王庭',boss:'星冕之王',level:30,theme:'astral',description:'第二章首領；星儀靈、星庭騎士，避開旋轉星軌、引力衛星與群星連線，閃躲星墜審判。',waves:[['astrolabe','star_knight','astrolabe'],['star_knight','astrolabe','ice_sprite','star_knight'],['boss','star_knight','astrolabe']]},
 {id:'bloom',name:'森羅花境',boss:'腐化樹靈王',level:34,theme:'bloom',description:'第三章開端；花神故鄉被腐化根系侵蝕，擊退腐化樹靈王，救回森羅花神。',waves:[['thornling','blight_sprite','thornling'],['blight_sprite','thornling','star_knight','blight_sprite'],['boss','thornling','blight_sprite']]},
 ...CHAPTER_THREE_STAGES,...CHAPTER_FOUR_STAGES,...CHAPTER_FIVE_STAGES,...CHAPTER_SIX_STAGES,...CHAPTER_SEVEN_STAGES,...CHAPTER_EIGHT_STAGES
];
export const freshProfile=()=>({runeLetters:'',level:1,xp:0,points:0,upgrades:[0,0,0,0],evolutions:['','','',''],inventory:[],equipped:{},wins:0,kills:0,materials:0,clears:{},best:{},specialty:'none',bestRC:{},cards:{},cardPity:{},cardSlots:{},talents:{},relicBook:{},pendingRelics:{},relicPity:0,dungeonMarks:{},dungeonBook:{},endgame:emptyEndgame(),foxUnlocked:false,catUnlocked:false,flowerUnlocked:false,summonerUnlocked:false,fenrirUnlocked:false,fenrirPactSeen:false,fenrirPactPending:false});
export const xpNeed=l=>40+l*25+Math.max(0,l-30)*10;
// Skill points are earned exclusively by level. Free points are a derived
// balance of that ledger, never an independent counter that can be lost.
// A legacy mode is used ONLY for reading old checkpoint identity hashes.
export function skillPointLedger(profile,job){
 const earned=clamp(Math.floor(num(profile?.level)||1),1,MAX_LEVEL)-1;
 const skill=(profile?.upgrades||[]).reduce((a,b)=>a+clamp(Math.floor(num(b)),0,3),0)+kitExtraSpent(profile);
 const talent=job?talentSpent(profile,job):Object.values(profile?.talents||{}).reduce((a,b)=>a+Math.max(0,Math.floor(num(b))),0);
 return {earned,skill,talent,free:Math.max(0,earned-skill-talent)};
}
export function reconcileSkillPoints(profile,job){profile.points=skillPointLedger(profile,job).free;return profile.points;}
export function sanitizeProfile(v,job,{legacyPointLedger=false}={}){
 const p=freshProfile();if(!v||typeof v!=='object')return p;
 p.runeLetters=cleanLetters(v.runeLetters);p.level=clamp(Math.floor(num(v.level)||1),1,MAX_LEVEL);p.xp=clamp(Math.floor(num(v.xp)),0,xpNeed(p.level)-1);p.points=clamp(Math.floor(num(v.points)),0,MAX_LEVEL-1);p.wins=clamp(Math.floor(num(v.wins)),0,999999);p.kills=clamp(Math.floor(num(v.kills)),0,999999);
 p.foxUnlocked=v.foxUnlocked===true;p.catUnlocked=v.catUnlocked===true;p.flowerUnlocked=v.flowerUnlocked===true;p.summonerUnlocked=v.summonerUnlocked===true;if(v.waterUnlocked===true)p.waterUnlocked=true;p.fenrirUnlocked=v.fenrirUnlocked===true;p.fenrirPactSeen=p.fenrirUnlocked&&v.fenrirPactSeen===true;p.fenrirPactPending=!p.fenrirUnlocked&&v.fenrirPactPending===true;const aq=riceClears(v.adventureClears);if(Object.keys(aq).length)p.adventureClears=aq;const pity=sanitizeRicePity(v.riceRestPity);if(pity)p.riceRestPity=pity;
 p.endgame=sanitizeEndgame(v.endgame);p.specialty=job?specialtyAllowed(p,job,v.specialty)?v.specialty:'none':specIds.includes(v.specialty)&&p.level>=4&&(!Object.values(HIDDEN_SPECIALTIES).some(q=>q.id===v.specialty)||hiddenSpecialtyUnlocked(p))?v.specialty:'none';
 p.materials=clamp(Math.floor(num(v.materials)),0,999999);
 for(const stage of [...stages,FENRIR_STAGE])for(const difficulty of DIFFICULTY_IDS){const key=difficultyKey(stage.id,difficulty);const count=clamp(Math.floor(num(v.clears?.[key])),0,999999);if(count)p.clears[key]=count;const best=num(v.best?.[key]);if(best>0)p.best[key]=clamp(best,1,999999);const rc=num(v.bestRC?.[key]);if(rc>0)p.bestRC[key]=clamp(rc,1,999999)}
 // MVP2 wins belong to the original forest; keep its unlock without losing progress.
 if(!v.clears&&p.wins)p.clears.forest=p.wins;
 if(hasAnyClear(p,'shrine'))p.foxUnlocked=true;
 if(hasAnyClear(p,'moonprison'))p.catUnlocked=true;if(hasAnyClear(p,'bloom'))p.flowerUnlocked=true;if(hasAnyClear(p,'rose'))p.summonerUnlocked=true;
 for(const key of Object.keys(monsterCards)){
  const c=v.cards?.[key];if(c&&Number.isInteger(c.rank)&&c.rank>=1&&c.rank<=3)p.cards[key]={rank:c.rank,copies:clamp(Math.floor(num(c.copies)),0,9999)};
  const pity=clamp(Math.floor(num(v.cardPity?.[key])),0,monsterCards[key].boss?2:4);if(pity)p.cardPity[key]=pity;
 }
 for(const s of slots){const key=v.cardSlots?.[s];if(Object.hasOwn(monsterCards,key)&&monsterCards[key].slot===s&&p.cards[key])p.cardSlots[s]=key;}
 const evoJobs=job?[job]:Object.keys(evolutions).concat(FENRIR_JOB);
 const evoCount=Array.isArray(v.evolutions)&&v.evolutions.length>4&&(!job||evolutionOptions(job).length===8)?8:4;
 p.evolutions=Array.from({length:evoCount},(_,i)=>evoJobs.some(j=>evolutionUnlocked(p,j,i)&&evolutionOptions(j)[i].some(o=>o.id===v.evolutions?.[i]))?v.evolutions[i]:'');
 // Validate allocations before deriving free points. A stale free-point
 // field must not cause valid ranks to be discarded (or grant extra ranks).
 if(!legacyPointLedger)p.points=0;
 let baseBudget=p.level-1;
 p.upgrades=p.upgrades.map((_,i)=>{const r=clamp(Math.floor(num(v.upgrades?.[i])),0,3),n=legacyPointLedger?r:Math.min(baseBudget,r);baseBudget-=n;return n;});
 if(job==='warrior'||!job&&(v.warriorLoadout||v.warriorExtraRanks)){
  if(Array.isArray(v.warriorLoadout))p.warriorLoadout=sanitizeWarriorLoadout(v.warriorLoadout,p);
  if(Array.isArray(v.warriorExtraRanks)){let budget=Math.max(0,p.level-1-p.points-p.upgrades.reduce((a,b)=>a+b,0));p.warriorExtraRanks=WARRIOR_EXTRA.map((skill,i)=>{const n=warriorSkillLearned(p,skill.kind)?Math.min(budget,warriorRank(v,i+4)):0;budget-=n;return n;});}
 }
 if((v.classLoadout||v.classExtraRanks)&&(job&&Object.hasOwn(CLASS_EXTRA,job)||!job&&Object.hasOwn(CLASS_EXTRA,v.classKitJob))){
  const k=job||v.classKitJob;p.classKitJob=k;
  if(Array.isArray(v.classLoadout))p.classLoadout=sanitizeKitLoadout(v.classLoadout,p,k);
  if(Array.isArray(v.classExtraRanks)){let budget=Math.max(0,p.level-1-p.points-p.upgrades.reduce((a,b)=>a+b,0)-(legacyPointLedger?0:warriorExtraSpent(p)));p.classExtraRanks=CLASS_EXTRA[k].map((skill,i)=>{const n=kitLearned(p,k,skill.kind)?Math.min(budget,kitRank(v,k,i+4)):0;budget-=n;return n;});}
 }
 p.talents=sanitizeTalents(v.talents,job,p.level,p.points,p.upgrades,legacyPointLedger?(p.warriorExtraRanks||p.classExtraRanks):[...(p.warriorExtraRanks||[]),...(p.classExtraRanks||[])]);
 if(!legacyPointLedger)reconcileSkillPoints(p,job);

 p.relicPity=clamp(Math.floor(num(v.relicPity)),0,5);
 for(const [key,r] of Object.entries(RELICS))if(!job||r.job===job){
  if(v.relicBook?.[key]===true)p.relicBook[key]=true;
  if(v.pendingRelics?.[key]===true){p.pendingRelics[key]=true;p.relicBook[key]=true;}
 }
 for(const key of Object.keys(DUNGEON_TREASURES)){const marks=treasureMarks(v,key);if(marks)p.dungeonMarks[key]=marks;if(v.dungeonBook?.[key]===true)p.dungeonBook[key]=true;}
 p.inventory=(Array.isArray(v.inventory)?v.inventory:[]).filter(i=>i&&typeof i.id==='string'&&i.id.length<=80&&slots.includes(i.slot)&&Number.isInteger(i.rarity)&&i.rarity>=0&&i.rarity<=3).slice(0,BAG_LIMIT).map(i=>{
  const relic=itemRelic(i,job),r=RELICS[relic],rank=clamp(Math.floor(num(i.rank)),0,5),set=r?r.job:(Object.hasOwn(classSets,i.set)||job===FENRIR_JOB&&i.set===FENRIR_JOB)&&i.rarity>=1&&(!isDungeonSet(i.set)||!!treasureForItem(i))?i.set:'';
  if(r)p.relicBook[relic]=true;const treasure=!r&&treasureForItem(i);if(treasure)p.dungeonBook[treasure.stage]=true;
  return {id:i.id,slot:i.slot,rarity:i.rarity,name:r?r.name:set?(set===FENRIR_JOB?FENRIR_SET:classSets[set]).pieces[i.slot]:gearName(job,i.slot,i.rarity),set,rank,affix:Object.hasOwn(affixes,i.affix)&&affixFits(i.affix,i.slot)&&(!isSpecialAffix(i.affix)||i.rarity>=2)?i.affix:'',power:4+6*i.rarity+3*rank,...(r?{relic,...(i.variantUnlocked===true&&Object.hasOwn(RELIC_VARIANTS,relic)?{variantUnlocked:true,variantMode:i.variantMode===true}:{})}:{}),...(i.locked===true?{locked:true}:{}),...(i.favorite===true?{favorite:true}:{})};
 });
 if(v.mixedModes&&typeof v.mixedModes==='object'){p.mixedModes={};for(const k of Object.keys(SET_VARIANTS))if(v.mixedModes[k]===true)p.mixedModes[k]=true;}
 p.inventory=p.inventory.filter((i,j,a)=>a.findIndex(x=>x.id===i.id)===j);for(const i of p.inventory)if(i.relic)delete p.pendingRelics[i.relic];
 for(const s of slots){const item=p.inventory.find(i=>i.id===v.equipped?.[s]&&i.slot===s);if(item)p.equipped[s]=item.id}return sanitizeElementRunes(v,p);
}
const inputs=new WeakMap();let serial=0;
function inputMap(g){let m=inputs.get(g);if(!m){m=new Map();inputs.set(g,m)}return m}
export function foxIsUnlocked(profiles){return Object.values(profiles||{}).some(p=>p?.foxUnlocked===true||hasAnyClear(p,'shrine'))}
export function catIsUnlocked(profiles){return Object.values(profiles||{}).some(p=>p?.catUnlocked===true||hasAnyClear(p,'moonprison'))}
// The roster is shared by all five local profiles, while their gear and stages stay separate.
export function flowerIsUnlocked(profiles){return Object.values(profiles||{}).some(p=>p?.flowerUnlocked===true||hasAnyClear(p,'bloom'))}
export function summonerIsUnlocked(profiles){return Object.values(profiles||{}).some(p=>p?.summonerUnlocked===true||hasAnyClear(p,'rose'))}
export function withRosterUnlocks(profile,profiles){const all={...profiles,current:profile},aq=adventureRosterFlags(all),pity=ricePityFromRoster(all);return {...profile,...(Object.keys(aq).length?{adventureClears:aq}:{}),...(pity?{riceRestPity:pity}:{}),runeLetters:cleanLetters(Object.values(all).map(p=>p?.runeLetters||'').join('')),foxUnlocked:foxIsUnlocked(all),catUnlocked:catIsUnlocked(all),flowerUnlocked:flowerIsUnlocked(all),summonerUnlocked:summonerIsUnlocked(all),fenrirUnlocked:fenrirIsUnlocked(all),...(waterUnlocked(all)?{waterUnlocked:true}:{})}}
export function stageAvailable(profile,stageId,hard=false,rosterAccess=[]){if(stageId===FENRIR_STAGE.id)return !fenrirStageReason(profile,hard);if(typeof hard==='string'||chapterElementStage(stageId))return !difficultyReason(profile,stageId,hard,stages,rosterAccess);const i=stages.findIndex(s=>s.id===stageId);if(i<0)return false;return (!i||!!profile.clears?.[stages[i-1].id])&&(!hard||!!profile.clears?.[stageId])}
export const doorCount=roll=>roll<.60?1:roll<.85?2:3;
export const createGame=(stageId='forest',hard=false,expedition=false,random=Math.random,options={})=>{
 const endgameMode=expedition&&['rush','abyss','bloomRush'].includes(options.mode)?options.mode:'',advanced=!!expedition&&!!options.advanced;
 const tiered=!!expedition&&!endgameMode&&typeof options.difficulty==='string';
 const difficulty=difficultyId(tiered?options.difficulty:hard),tier=difficultyInfo(difficulty);
 if(tiered)hard=difficulty!=='normal';
 const totalWaves=endgameMode?endgameRounds(endgameMode):tiered?tier.waves:expedition&&hard?5:3;
 const rosterAccess=tiered&&difficulty==='normal'&&!options.party&&Array.isArray(options.rosterAccess)?stages.filter(s=>options.rosterAccess.includes(s.id)).map(s=>s.id):[];
 const counts=expedition&&!endgameMode?Array.from({length:totalWaves-1},()=>doorCount(random())):[];
 const combatFocus=tiered&&options.graph===true&&(options.combatFocus===true||chapterFourStage(stageId)||chapterElementStage(stageId));
 const graph=tiered&&options.graph===true?(combatFocus?createCombatFocusGraph(totalWaves):createDungeonGraph(totalWaves,counts,random)):null;
 const variation=expedition&&options.variation?runVariation(random):null,legacyPlan=expedition&&!endgameMode&&!combatFocus?discoveryPlan(random,totalWaves):null;
 if(graph&&!combatFocus){const plan=graphEventPlan(random,totalWaves);attachGraphEvent(graph,plan,graphEvents[plan.kind]);const index=Math.max(0,stages.findIndex(s=>s.id===stageId));graph.runeIndex=index;graph.runeVault=runeQuest(index,random());if(graph.runeEvent)graph.runeEvent=runeQuest(index,random(),1);attachDungeonObjective(graph,index,random);}
 return {balanceVersion:options.balanceVersion===1||options.fenrirLab===true?1:BALANCE_VERSION,warriorKit:options.balanceVersion!==1&&!!expedition&&(!options.party||options.partyKit===true)&&!options.fenrirLab,gearKit:options.gearKit!==false&&options.balanceVersion!==1&&!!expedition&&(!options.party||options.partyKit===true)&&!options.fenrirLab,classKit:options.classKit!==false&&options.balanceVersion!==1&&!!expedition&&(!options.party||options.partyKit===true)&&!options.fenrirLab,combatFocus,corridorReward:expedition&&!endgameMode?(combatFocus?'chest':corridorReward(random())):null,party:!!options.party,partyLinks:!!options.party&&options.partyLinks===true,partyKit:!!options.party&&options.partyKit===true,partyLobby:false,rosterAccess,...(options.fenrirLab===true&&expedition&&!options.party?{fenrirLab:true}:{}),expedition:!!expedition,advanced,endgameMode,tiered,difficulty,totalWaves,graph,variation,doorCounts:counts,discoveryPlan:graph&&legacyPlan&&!['secret','altar'].includes(legacyPlan.kind)?null:legacyPlan,discovery:null,detour:null,route:[],rooms:[],room:null,walls:[],terrain:null,rescue:null,portals:[],challenge:false,eventCurse:false,lootSerial:0,choice:null,players:[],enemies:[],projectiles:[],fx:[],hazards:[],chest:null,portal:null,phase:'playing',wave:0,time:0,stage:stages.some(s=>s.id===stageId)?stageId:'forest',hard:!!hard||!!endgameMode,serial:++serial};
};

export function createFenrirBossPreview(job='warrior',profile={level:60},random=Math.random,options={}){
 const roster=trialRoster(job,options.companions),party=roster.length>0,trialMode=options.mode==='challenge'?'challenge':'practice';
 const tier=difficultyId(options.difficulty),official=options.official===true&&!party&&!options.devFixture;
 if((official||options.publicEntry===true)&&!options.devFixture&&fenrirStageReason(profile,tier))throw Error(fenrirStageReason(profile,tier));
 const g=createGame('frost',tier!=='normal',true,random,{advanced:true,party,partyKit:party,partyLinks:party,difficulty:tier});g.fenrirBossPreview=true;g.fenrirOfficial=official;g.combatFocus=true;g.wave=g.totalWaves=1;g.graph=null;g.discoveryPlan=null;g.corridorReward=null;g.doorCounts=[];g.terrain=null;g.walls=[];g.room={type:'normal',name:'孤狼雪境',variant:0,openArena:true};g.rooms=['孤狼雪境'];g.trialMode=trialMode;g.trialBossHP=fenrirStageHP(trialBossHp(trialMode,roster.length+1),tier);g.trialStats={};g.hostId='solo';g.enemies=[makeFenrirBoss(g.trialBossHP)];g.fenrirIntro=true;const p=addPlayer(g,'solo',job,profile);p.x=480;p.y=505;for(const [i,entry] of roster.entries()){const q=addPlayer(g,'trial-ai-'+entry.job,entry.job,entry.profile);q.trialAI=true;q.x=480+(i%2===0?-1:1)*(i===2?115:82);q.y=510-(i===2?55:0);}return g;
}
// A real LAN arena uses the same boss and team mechanics as the challenge,
// but no AI actors, solo XP, pact, or browser-profile mutations.
export function createLanFenrirLobby(difficulty='normal',random=Math.random){
 const tier=difficultyId(difficulty),g=createGame('frost',tier!=='normal',true,random,{advanced:true,party:true,partyKit:true,partyLinks:true,difficulty:tier});
 Object.assign(g,{lanParty:true,lanFenrir:true,lanStageId:FENRIR_STAGE.id,fenrirBossPreview:true,fenrirOfficial:false,combatFocus:true,wave:0,totalWaves:1,graph:null,discoveryPlan:null,corridorReward:null,doorCounts:[],terrain:null,walls:[],room:{type:'normal',name:'孤狼雪境',variant:0,openArena:true},rooms:['孤狼雪境'],trialMode:'challenge',trialStats:{},fenrirIntro:false,partyLobby:true,camp:true});
 return g;
}
export function startLanFenrir(g){
 if(!g.lanFenrir||!g.partyLobby||!g.players.length||g.players.some(p=>p.trialAI||p.disconnected||!stageAvailable(p.profile,FENRIR_STAGE.id,g.difficulty)))return false;
 g.trialBossHP=fenrirStageHP(trialBossHp('challenge',g.players.length),g.difficulty);
 g.enemies=[makeFenrirBoss(g.trialBossHP)];g.wave=1;
 return true;
}
// An independent Chapter 4 mob-only room: no boss, progression, XP, loot or save.
export function createIceMobPreview(stage=16,job='warrior',profile={level:60},random=Math.random){
 const group=iceMobGroup(stage),g=createGame(CHAPTER_FOUR_STAGES[group.stage-16].id,false,true,random,{advanced:true});
 g.iceMobPreview=group.stage;g.combatFocus=true;g.wave=g.totalWaves=1;g.graph=null;g.discoveryPlan=null;g.corridorReward=null;g.doorCounts=[];g.terrain=null;g.walls=[];g.room={type:'normal',name:group.name,variant:0,openArena:true};g.rooms=[group.name];g.enemies=iceMobActors(group.stage);g.hostId='solo';
 const p=addPlayer(g,'solo',job,profile);p.x=480;p.y=505;return g;
}
export function createRiceAdventure(job='warrior',profile={},tier='normal',random=Math.random,options={}){
 const reason=riceAdventureReason({...options.roster,current:profile},options.trial===true);
 if(reason)throw Error(reason);
 return newRiceAdventure(job,profile,random);
}
function newRiceAdventure(job,profile,random=Math.random){
 const tier='normal';
 const g=createGame('forest',false,true,random,{advanced:true,difficulty:tier,combatFocus:true});
 g.combatFocus=true;g.specialQuest=riceQuestState(profile.level,tier);g.graph=null;g.discoveryPlan=null;g.corridorReward=null;g.doorCounts=[];g.totalWaves=3;
 const p=addPlayer(g,'solo',job,profile);startRiceRoom(g,p,1);return g;
}
// Isolated shop demo for the separate preview build. No story or profile rewards.
export function createRiceShopPreview(job='warrior',profile={},balance=100){
 const g=createGame('forest',false,true,Math.random,{advanced:true,difficulty:'normal',combatFocus:true});
 g.riceShopPreview=true;g.graph=null;g.discoveryPlan=null;g.corridorReward=null;g.doorCounts=[];g.wave=1;g.totalWaves=3;
 const p=addPlayer(g,'solo',job,{...profile,materials:balance===0?0:100});
 enterCorridor(g,p,'rice','旅途飯香驛站');Object.assign(g.room,{riceRest:true,compact:false,arenaWidth:RICE_REST_WIDTH});setArenaWidth(g,RICE_REST_WIDTH);
 g.portal=null;g.portals=[];g.enemies=[];p.x=470;p.y=395;p.hp=Math.max(1,Math.floor(p.maxHp*.2));p.mp=Math.floor(p.maxMp*.1);return g;
}
function riceGate(g,p){g.phase='passage';g.projectiles=[];g.hazards=[];p.dodge=null;p.cast=null;p.chargeMotion=null;p.basicCharge=null;inputMap(g).delete(p.id);g.portal=placeNewGate({x:875,y:325,radius:45,kind:'riceNext'},g.players,[],{axis:'fixed'});}
function startRiceRoom(g,p,n){
 resetRoom(g,p);const q=g.specialQuest;q.room=n;q.dialogue=null;q.wave=0;q.pack=0;q.failure='';g.wave=n;g.room=riceRoom(g,n);g.rooms.push(g.room.name);g.enemies=[];g.portal=null;setArenaWidth(g,g.room.arenaWidth);
 if(n===1){q.status='fight';g.phase='playing';p.x=155;p.y=350;g.enemies=riceMobs(g,p,0);}
 else if(n===2){q.status='request';g.phase='explore';p.x=135;p.y=365;}
 else{q.status='escort';g.phase='playing';q.vehicle=makeRiceVehicle(q);p.x=85;p.y=405;if(!q.entry)q.entry={hp:p.hp,mp:p.mp,potions:p.potions};}
 p.facing=0;repositionSummons(p,g.walls);
}
export function retryRiceAdventure(g){
 const p=g?.players?.[0],q=g?.specialQuest;if(!p||!q||!['lost','won','retreated'].includes(g.phase))return null;
 const fresh=newRiceAdventure(p.job,p.profile);
 if(g.phase==='lost'&&q.room===3&&q.entry){
  const p2=fresh.players[0];fresh.specialQuest.entry={...q.entry};p2.hp=Math.min(p2.maxHp,Math.max(1,q.entry.hp));p2.mp=Math.min(p2.maxMp,q.entry.mp);p2.potions=q.entry.potions;
  startRiceRoom(fresh,p2,3);
 }return fresh;
}
export function advanceRiceDialogue(g,id){
 const p=g?.players?.[0],q=g?.specialQuest,d=q?.dialogue;
 if(!p||p.id!==id||p.hp<=0||!d||g.phase!=='explore')return false;
 if(++d.index<RICE_DIALOGUE[d.kind].length)return true;
 q.dialogue=null;inputMap(g).delete(id);
 if(d.kind==='request'&&q.room===2&&q.status==='request'){q.status='defend';q.wave=1;g.phase='playing';g.enemies=riceMobs(g,p,1);return true;}
 if(d.kind==='thanks'&&q.room===3&&q.status==='thanks'&&q.vehicle?.hp>0&&q.vehicle.x>=4650&&!g.enemies.length){q.status='done';q.completed=true;p.profile.adventureClears={...riceClears(p.profile.adventureClears),[RICE_QUEST_ID]:true};g.phase='won';return true;}
 return false;
}
function ricePassage(g,p){
 const q=g.specialQuest;if(q.dialogue)return true;
 if(q.status==='request'&&Math.hypot(p.x-480,p.y-355)<115){q.dialogue={kind:'request',index:0};inputMap(g).delete(p.id);p.walk=0;return true;}
 if(q.status==='gate'&&g.portal&&gateCanEnter(g.portal,g.players)&&Math.hypot(p.x-g.portal.x,p.y-g.portal.y)<g.portal.radius){startRiceRoom(g,p,q.room+1);return true;}
 return false;
}
function riceAfterCombat(g,p,dt){
 const q=g.specialQuest;
 if(p.hp<=0){q.status='failed';q.failure='冒險者倒下';g.phase='lost';return;}
 if(q.room===1&&!g.enemies.length){q.status='gate';riceGate(g,p);}
 else if(q.room===2&&q.status==='defend'&&!g.enemies.length){
  if(q.wave<3){q.wave++;g.enemies=riceMobs(g,p,q.wave);}
  else {q.status='gate';riceGate(g,p);}
 }else if(q.room===3)tickRiceVehicle(g,p,dt,(pack,x)=>g.enemies.push(...riceMobs(g,p,pack,x)));
}
export function nextStoryStage(g,p){
 if(!g?.expedition||g.specialQuest||g.fenrirBossPreview&&!isFenrirOfficial(g)||g.iceMobPreview||g.training||g.endgameMode||g.phase!=='won'||!p||p.hp<=0)return null;
 const next=isFenrirOfficial(g)?CHAPTER_FIVE_STAGES[0]:g.stage==='permafrost'?FENRIR_STAGE:stages[stages.findIndex(s=>s.id===g.stage)+1];if(!next)return null;
 const difficulty=difficultyId(g.difficulty??g.hard);
 const reason=next.id===FENRIR_STAGE.id?fenrirStageReason(p.profile,difficulty):difficultyReason(p.profile,next.id,difficulty,stages,g.rosterAccess);
 return {stage:next,difficulty,reason};
}
export function continueStory(g,id,random=Math.random,options={}){
 const old=g?.players?.find(p=>p.id===id),next=nextStoryStage(g,old);
 if(!next||next.reason||g.players.length!==1)return null;
 if(next.stage.id===FENRIR_STAGE.id)return createFenrirBossPreview(old.job,old.profile,random,{official:true,difficulty:next.difficulty});
 const fresh=createGame(next.stage.id,next.difficulty!=='normal',true,random,{advanced:true,variation:true,difficulty:next.difficulty,graph:!!g.graph||isFenrirOfficial(g),combatFocus:options.combatFocus===true||g.combatFocus===true,rosterAccess:g.rosterAccess});
 const p=addPlayer(fresh,id,old.job,old.profile);
 p.hp=clamp(!balanced(old)&&balanced(p)?Math.round(old.hp/old.maxHp*p.maxHp):old.hp,1,p.maxHp);p.mp=clamp(!balanced(old)&&balanced(p)?Math.round(old.mp/old.maxMp*p.maxMp):old.mp,0,p.maxMp);p.potions=old.potions;p.foxPower=old.foxPower;if(p.job==='summoner'&&balanced(old)===balanced(p)){p.summons=structuredClone(summonActors(old));p.summonSerial=old.summonSerial||0;repositionSummons(p,fresh.walls);}
 Object.assign(p.cooldowns,old.cooldowns);
 return fresh;
}
const difficultyHP=g=>balanced(g)&&g.tiered?STORY_HP[g.difficulty]:g.tiered?difficultyInfo(g.difficulty).hp:g.hard?(g.expedition?1.65:1.55):1;
const difficultyDamage=g=>g.fenrirBossPreview?fenrirStageDamage(g.difficulty):balanced(g)&&g.tiered?STORY_DAMAGE[g.difficulty]*stageDamage(Math.min(18,stages.findIndex(s=>s.id===g.stage))):g.tiered?difficultyInfo(g.difficulty).damage:g.hard?(g.expedition?1.42:1.25):1;
const bossHpFloor=(g,e)=>c5Boss(g.stage,e)?c5Floor(g.stage,e):chapter4Boss(g.stage,e)?0:e.fenrirBoss?fenrirHpFloor(e):g.expedition&&e.kind==='boss'&&!e.mushroomChild?(e.phase2?(chapterThirdPhase(g,e)||g.tiered&&g.difficulty==='abyss')&&!e.phase3?Math.ceil(e.maxHp*.21):0:Math.ceil(e.maxHp*.47)):0;
export const upgradeCost=item=>12+item.rarity*5+item.rank*9;
export function setCount(p){return slots.filter(slot=>p.profile.inventory.some(i=>i.id===p.profile.equipped[slot]&&i.set===p.job)).length}
function gearEffects(p){const effects={fierce:0,swift:0,ward:0,focus:0,critical:0,speed:0};for(const slot of slots){const item=p.profile.inventory.find(i=>i.id===p.profile.equipped[slot]);if(item?.affix&&Object.hasOwn(effects,item.affix))effects[item.affix]+=affixAmount(item);
 const key=p.profile.cardSlots?.[slot],c=monsterCards[key],entry=p.profile.cards?.[key];if(item&&c&&entry&&c.slot===slot)effects[c.effect]+=c.value*entry.rank;
 }const count=setCount(p),set=isFenrir(p)?FENRIR_SET:classSets[p.job];for(const [threshold,values] of [[2,set.effects2],[3,set.effects3]])if(count>=threshold)for(const [key,value] of Object.entries(values))effects[key]+=value;for(const [key,mixed] of Object.entries(MIXED_SETS))if(mixedSetCount(p,key)>=2&&!setVariant(p,key))for(const [stat,value] of Object.entries(mixed.effects2))effects[stat]+=value;for(const [k,v] of Object.entries(treasureStats(p)))effects[k]+=v;return effects}
export function combatBonuses(p){const e=gearEffects(p),boons=p.boons||{};const result={damage:1+e.fierce/100+(boons.damage||0)+kitDamageBonus(p),cooldown:Math.max(.5,1-e.swift/100-(boons.cooldown||0)),defense:Math.max(.35,1-e.ward/100-(boons.defense||0)-Math.max(warriorRallyDefense(p),variantDefense(p))-kitDefense(p)-(p.profile.specialty==='guardian'?.20:p.profile.specialty==='dreamwarden'?.08:p.profile.specialty==='jade_guard'?.12:['moonveil','moonkeeper','thornwarden'].includes(p.profile.specialty)?.10:0)-(talentValue(p,'w_armor')+talentValue(p,'f_ward')+talentValue(p,'c_ward')+talentValue(p,'l_armor')+talentValue(p,'l_harden'))/100)*conditionalDefense(p)*treasureDefense(p)*fenrirModifiers(p,talentValue,evolutionFor(p,3)).defense*(p.riceWardActive?.90:1),regen:e.focus+(boons.regen||0)+talentValue(p,'m_regen')+talentValue(p,'f_regen')+talentValue(p,'c_regen')+talentValue(p,'b_regen')+talentValue(p,'s_regen')+talentValue(p,'fn_regen'),crit:Math.min(.6,e.critical/100+(boons.crit||0)+talentValue(p,'a_crit')/100),speed:Math.max(kitSpeed(p),variantSpeed(p))+(p.profile.specialty==='windstalker'?.10:0)+e.speed/100+(talentValue(p,'w_speed')+talentValue(p,'a_speed')+talentValue(p,'f_speed')+talentValue(p,'c_speed')+talentValue(p,'l_speed')+talentValue(p,'fn_speed')+talentMoveBonus(p))/100};if(balanced(p)){result.damage=1+damageBonus(result.damage-1);result.cooldown=Math.max(1-LIMITS.cooldown,result.cooldown);result.defense=defenseFactor(result.defense);result.regen=Math.min(LIMITS.regen-8,result.regen);result.crit=Math.min(LIMITS.crit,result.crit);result.speed=Math.min(p.gearKit&&variantSpeed(p)>0?.25:.30,result.speed);}return result;}
export const effectiveLevel=p=>Math.min(p.profile.level,p.syncCap??60);
export function equipmentContribution(p,item){
 if(!item)return 0;const [hp,mp,,,atk]=settings[p.job];if(!balanced(p))return item.power*(item.slot==='armor'?3:item.slot==='accessory'?2:1);
 return gearContribution(item,item.slot==='weapon'?atk:item.slot==='armor'?hp:mp,effectiveLevel(p));
}
function stat(p,slot){const i=p.profile.inventory.find(i=>i.id===p.profile.equipped[slot]);return balanced(p)?equipmentContribution(p,i):i?.power||0}
function levelStats(p){const [hp,mp,,,atk]=settings[p.job],l=effectiveLevel(p);return balanced(p)?{hp:Math.round(hp*growth(l))-hp,mp:Math.round(mp*manaGrowth(l))-mp,attack:Math.round(atk*growth(l))-atk}:{hp:(l-1)*8,mp:(l-1)*4,attack:(l-1)*2};}
function stats(p){const [hp,mp]=settings[p.job],l=levelStats(p);p.maxHp=hp+l.hp+stat(p,'armor')*(balanced(p)?1:3);p.maxMp=mp+l.mp+stat(p,'accessory')*(balanced(p)?1:2);}
const versionOf=p=>balanced(p)?BALANCE_VERSION:1;
const weaponFactor=p=>stat(p,'weapon')/Math.max(1,settings[p.job][4]*growth(effectiveLevel(p)));
const manaRegen=(p,b=combatBonuses(p))=>balanced(p)?Math.min(LIMITS.regen,8+b.regen+stat(p,'accessory')*.025):8+stat(p,'accessory')*.05+b.regen;
const basicCd=(p,b)=>balanced(p)?attackInterval(settings[p.job][5],b.cooldown*fenrirModifiers(p).attackCd):settings[p.job][5]*b.cooldown*fenrirModifiers(p).attackCd;
export function attackMultiplier(g,p,e,kind,extra=1){
 const b=combatBonuses(p),parts=[b.damage,conditionalGearDamage(p,e,kind),treasureDamage(p,e,kind),rule(g).damage||1,extra];
 if(!balanced(p))return parts.reduce((a,b)=>a*b,1);
 // Neutral bonuses share the constant cap. A real target condition can use
 // the additional 15 percentage-point budget, not a new multiplier bucket.
 const neutral={kind:'slime',hp:50,maxHp:100};
 const fixed=damageBonus(parts[0]-1+(rule(g).damage||1)-1+extra-1+conditionalGearDamage(p,neutral,kind)-1+treasureDamage(p,neutral,kind)-1);
 const condition=clamp(parts[1]-conditionalGearDamage(p,neutral,kind)+parts[2]-treasureDamage(p,neutral,kind),0,.15);
 return 1+Math.min(LIMITS.conditionalDamage,fixed+condition);
}
const basicTalentPercent=p=>talentValue(p,'w_edge')+talentValue(p,'a_aim')+talentValue(p,'f_bolt')+talentValue(p,'c_edge')+talentValue(p,'b_edge')+talentValue(p,'s_lantern')+talentValue(p,'l_edge')+talentValue(p,'fn_edge')+talentValue(p,'ws_basic');
const dashCooldown=(g,p,b=combatBonuses(p))=>Math.max(balanced(p)?.85:0,1.3*b.cooldown*dodgeCooldownFactor(g,p)*(1-(talentValue(p,'w_dodge')+talentValue(p,'a_dodge')+talentValue(p,'f_dodge')+talentValue(p,'c_dodge')+talentValue(p,'l_dodge')+talentValue(p,'fn_dodge'))/100));
export function skillRuntime(g,p,index,bonuses=combatBonuses(p)){
 const skillIndex=kitIndex(p,index),base=skillAtSlot(p,index);if(!base)return null;
 const spec=p.profile.specialty,evo=p.talentsEnabled&&(skillIndex<4||kitEnabled(p)&&evolutionUnlocked(p.profile,p.job,skillIndex))?evolutionFor(p,skillIndex):null,m=relicSkillMods(p,base.kind,evo?.mods||{}),up=skillUpgradeStats(kitRank(p.profile,p.job,skillIndex),versionOf(p));
 const actualBaseCost=commandCost(p,base.kind,base.cost),oldCost=effectiveSkillCost(g,p,actualBaseCost+(m.cost||0)),cost=balanced(p)&&actualBaseCost>0?Math.max(Math.ceil(actualBaseCost*.70),oldCost):oldCost;
 const r=base.r+(spec==="water_surge"&&base.kind==="waterWave"?20:spec==="water_clear"&&base.kind==="waterLotus"?15:spec==="water_saint"&&base.kind==="waterVortex"?10:0)+variantSkillRadius(p,base.kind)+(m.r||0)+(base.kind==='lanceThrust'?talentValue(p,'l_reach'):base.kind==='lanceSweep'?talentValue(p,'l_sweepreach'):0)+((spec==='pyromancer'&&base.kind==='fire')||(spec==='ranger'&&base.kind==='trap')?25:0)+(base.kind==='fire'?talentValue(p,'m_blast')+talentValue(p,'f_blast')+(spec==='foxfire'?20:0):base.kind==='trap'?talentValue(p,'a_trap'):base.kind==='fenrirClaw'?talentValue(p,'fn_reach'):0);
 const originalCd=Math.max(.5,base.cd-(base.kind==='lanceParry'?talentValue(p,'l_parrycd'):0))*bonuses.cooldown*skillCooldownFactor(g)*(base.kind==='fenrirPounce'?1-talentValue(p,'fn_pouncecd')/100:1)*(1-talentValue(p,'m_cooldown')/100)*(1-(base.kind==='fire'?talentValue(p,'m_inferno'):0)/100);
 const cd=balanced(p)?Math.max(base.kind==='foxDouble'?15:0,skillInterval(base.cd,originalCd)):originalCd;
 const oldDamage=base.damage*up.damageMultiplier*(m.damage||1)*skillDamageFactor(g,p)*(1+(base.kind==='lanceThrust'?talentValue(p,'l_thrust'):base.kind==='lanceSweep'?talentValue(p,'l_sweep'):base.kind==='lanceRetreat'?talentValue(p,'l_retreat'):base.kind==='lanceParry'?talentValue(p,'l_counter'):0)/100)*(spec==='jade_lancer'&&['lanceThrust','lanceRetreat'].includes(base.kind)?1.2:1)*(isFenrir(p)&&base.kind!=='fenrirTransform'&&wolfForm(p)?1.20:1);
 const mod=m.damage||1,damage=balanced(p)?base.damage*mod*(1+Math.min(.40,(up.damageMultiplier-1)+(skillDamageFactor(g,p)-1)+(base.kind==='lanceThrust'?talentValue(p,'l_thrust'):base.kind==='lanceSweep'?talentValue(p,'l_sweep'):base.kind==='lanceRetreat'?talentValue(p,'l_retreat'):base.kind==='lanceParry'?talentValue(p,'l_counter'):0)/100+(spec==='jade_lancer'&&['lanceThrust','lanceRetreat'].includes(base.kind)?.2:0)+(isFenrir(p)&&base.kind!=='fenrirTransform'&&wolfForm(p)?.2:0))):oldDamage;
 const powerCost=base.kind==='foxDouble'?FOX_DOUBLE_POWER_COST+(m.powerCost||0):base.kind==='foxRelease'?FOX_POWER_MAX:0;
 const fold=base.kind==='foxClone'?foxFoldFeedback(g,p):null;
 return {base,evo,m,up,cost:fold?.left>0?0:cost,r,cd,damage,skillIndex,powerCost,fold};
}
// Remaining time until an input may be executed. This is shared by the live
// controls and tests; actual transactions still validate MP, cooldown and state.
const motionLeft=m=>m?Math.max(0,(m.duration||0)-(m.elapsed||0)):0;
const chargeCancelable=p=>['warrior','lancer'].includes(p.job)||isFenrir(p)||p.job==='cat'&&p.chargeMotion?.kind==='moonStep';
export function actionWait(g,p,action){
 if(!g||!p||p.hp<=0||g.partyLobby||!['playing','passage','explore'].includes(g.phase))return Infinity;
 if(p.fenrirFrozen>1e-8)return Infinity;
 if(g.phase!=='playing'&&!['dash','potion',...(g.partyKit?['revive']:[])].includes(action))return Infinity;
 if(action==='potion')return p.potions>0&&p.hp<p.maxHp?0:Infinity;
 if(action==='revive')return g.party&&(p.rescueCast||(!p.cast&&!p.dodge&&!p.chargeMotion&&rescueCandidate(g,p)))?0:Infinity;
 const cd=Math.max(0,p.cooldowns?.[action]||0,skillFloor(p,action,g.time)),roll=motionLeft(p.dodge),charge=motionLeft(p.chargeMotion);
 if(action==='dash')return Math.max(cd,roll,chargeCancelable(p)?0:charge);
 if(action==='attack')return Math.max(cd,roll,charge,p.cast?.remaining||0,p.waterPending?Math.max(0,p.waterPending.at-g.time):0);
 const index=['skill','skill1','skill2','skill3'].indexOf(action);
 if(index<0)return Infinity;
 const q=skillRuntime(g,p,index);
 if(q?.base.kind==='foxClone'&&p.foxFold){if(!foxFoldReturnReady(g,p))return Infinity;return Math.max(roll,charge,p.cast?.remaining||0);}
 if(!q||!summonReady(p,q.base.kind)||!kitActionReady(p,q.base.kind)||p.mp<q.cost||(q.powerCost>0&&p.foxPower<q.powerCost)||(q.base.kind==='foxRelease'&&(p.foxPower<FOX_POWER_MAX||p.foxRelease>0))||(q.base.kind==='fenrirTransform'&&!fenrirReady(p)))return Infinity;
 return Math.max(cd,roll,charge,p.cast?.remaining||0,p.waterPending?Math.max(0,p.waterPending.at-g.time):0);
}

export function characterEngineStats(g,p){
 const [baseHp,baseMp,baseMove,baseReach,baseAttack,baseCd]=settings[p.job],b=combatBonuses(p),weapon=stat(p,'weapon'),armor=stat(p,'armor'),accessory=stat(p,'accessory'),level=p.profile.level-1,l=levelStats(p);
 const talentAttack=basicTalentPercent(p),specialAttack=p.profile.specialty==='vanguard'?1.20:1;
 const neutral={kind:'slime',hp:50,maxHp:100},targetNeutral=conditionalGearDamage(p,neutral,'attack')*treasureDamage(p,neutral,'attack');
 const raw=balanced(p)?baseAttack*growth(effectiveLevel(p))*(1+weaponFactor(p))*attackMultiplier(g,p,neutral,'attack',1+(specialAttack-1)+talentAttack/100):(baseAttack*specialAttack*(1+talentAttack/100)+level*2+weapon)*b.damage*targetNeutral*(rule(g).damage||1);
 const attack=Math.round(raw),critical=Math.round(raw*1.5),cd=basicCd(p,b),move=baseMove*(balanced(p)?Math.min(1.30,(p.profile.specialty==='ranger'?1.12:1)*(1+b.speed)):(p.profile.specialty==='ranger'?1.12:1)*(1+b.speed))*fenrirModifiers(p).speed;
 return {baseHp,baseMp,baseMove,baseReach,baseAttack,baseCd,weapon,armor,accessory,levelHp:l.hp,levelMp:l.mp,levelAttack:l.attack,armorHp:armor*(balanced(p)?1:3),accessoryMp:accessory*(balanced(p)?1:2),talentAttack,specialAttack,targetNeutral,attack,critical,cd,move,currentMove:move*(p.fenrirFrozen>0||p.wardenBind>0?0:p.wardenChill>0?.46:p.terrainSlow>0?.63:1),reach:baseReach+(p.profile.specialty==='marksman'?70:0)+talentValue(p,'l_basicreach'),dps:(attack*(1-b.crit)+critical*b.crit)/cd,regen:manaRegen(p,b),potionHeal:Math.ceil(p.maxHp*(rule(g).potion||.42)),dashCd:dashCooldown(g,p,b),gear:gearEffects(p),b,lowHpConditional:conditionalDefense(p)*treasureDefense(p),hazard:treasureHazard(p),healing:healingGearFactor(p)*treasureHealing(p)*(p.profile.specialty==='bloomkeeper'?1.10:p.profile.specialty==='verdant_saint'?1.15:1),moonCap:moonMarkCap(p)};
}

// Auto basic attacks reuse the actual class reach and the existing manual
// attack command. No extra damage, altered cooldown or automatic skill use.
export function autoBasicTarget(g,p,heading=null){
 if(g?.phase!=='playing'||g.partyLobby||!p||p.hp<=0||p.dodge||p.cast||p.chargeMotion||p.rescueCast||(p.cooldowns?.attack??0)>.001||!settings[p.job])return null;
 const reach=settings[p.job][3]+(p.profile?.specialty==='marksman'?70:0)+(p.job==='lancer'?talentValue(p,'l_basicreach'):0);
 const melee=['warrior','cat','fenrir'].includes(p.job),lancer=p.job==='lancer',walls=g.walls||[];
 const hx=heading?.x,hy=heading?.y,mag=Math.hypot(hx,hy),directed=Number.isFinite(mag)&&mag>.05,ax=directed?hx/mag:0,ay=directed?hy/mag:0;
 const candidates=(g.enemies||[]).filter(e=>{
  if(e.hp<=0||e.ritual||fenrirBossHidden(e)||!sight(p.x,p.y,e.x,e.y,walls))return false;
  const x=e.x-p.x,y=e.y-p.y,dist=Math.hypot(x,y),assist=roseHitAssist(g.stage,e)+(e.ritualAnchor?CORE_HIT_ASSIST:0);
  const radius=(e.kind==='boss'?33:21)+assist;
  if(!directed)return dist<=(melee||lancer?reach+assist:reach+radius);
  const along=x*ax+y*ay,cross=Math.abs(x*ay-y*ax);
  if(melee)return along>=-8&&dist<=reach+assist&&cross<70+assist;
  if(lancer)return along>=0&&along<reach+assist&&cross<29+assist;
  // Test distance to the actual projectile segment, including the enemy radius.
  const nearest=Math.min(reach,Math.max(0,along));return Math.hypot(x-nearest*ax,y-nearest*ay)<=radius&&along>=0;
 });
 return chooseCombatTarget(candidates,p,walls);
}
export function addPlayer(g,id,job='warrior',profile){
 if(!Object.hasOwn(settings,job)||!g.lanParty&&(job==='water'&&profile?.waterUnlocked!==true||job===FENRIR_JOB&&g.fenrirLab!==true&&profile?.fenrirUnlocked!==true))job='warrior';if(g.players.some(p=>p.id===id))return;
 const n=g.players.length,p={id,job,balanceVersion:g.balanceVersion??1,...(job==='warrior'&&g.warriorKit?{warriorKit:true}:{}),...(Object.hasOwn(CLASS_EXTRA,job)&&g.classKit?{classKit:true}:{}),...(classHasKit(job)&&g.gearKit?{gearKit:true}:{}),x:435+(n%2)*90,y:470+Math.floor(n/2)*60,hp:0,mp:0,facing:-Math.PI/2,cooldowns:{attack:0,skill:0,skill1:0,skill2:0,skill3:0,dash:0},inv:0,shield:0,dodge:null,chargeMotion:null,cast:null,pose:null,hurtTime:0,profile:sanitizeProfile(profile,job),newUnlocks:{fox:false,cat:false,flower:false,summoner:false},relicEffects:[],talentEffects:[],talentsEnabled:!!g.expedition||!!g.partyKit,lastLoot:'',lastCard:'',traps:[],foxPower:0,foxRelease:0,foxOrbs:null,foxClone:null,moonField:null,bloomField:null,summons:[],summonSerial:0,summonMark:0,summonTarget:'',procs:{},potions:2,boons:{damage:0,cooldown:0,defense:0,regen:0,crit:0}};
 if(!specialtyAllowed(p.profile,job,p.profile.specialty))p.profile.specialty='none';p.profile.evolutions=p.profile.evolutions.map((key,i)=>evolutionOptions(job)[i]?.some(o=>o.id===key)?key:'');if(isFenrir(p))initFenrir(p);stats(p);p.hp=p.maxHp;p.mp=p.maxMp;g.players.push(p);return p;
}
export function changeLoadout(g,id,cmd){
 const p=g.players.find(p=>p.id===id);if(!p||!cmd)return false;
 if(['elementRuneClaim','elementRuneSocket','elementRuneRemove'].includes(cmd.type))return runeCommand(g,p,cmd);
 if(['unlockVariant','switchVariant','setVariant'].includes(cmd.type))return variantTransaction(g,p,cmd);
 if(cmd.type==='claimDungeonTreasure')return claimDungeonTreasure(g,p,cmd.stage);
 if(cmd.type==='craftMixedSet'){const key=cmd.set,slot=cmd.slot;if(mixedSetCraftReason(g,p,key,slot))return false;p.profile.materials-=SET_CRAFT_COST;const item={id:Date.now().toString(36)+'-'+g.serial+'-'+p.id+'-'+(++g.lootSerial),slot,rarity:3,name:MIXED_SETS[key].pieces[slot],set:key,rank:0,affix:'',power:22};p.profile.inventory.push(item);p.lastLoot='工坊・'+item.name;return true;}
 if(cmd.type==='reforgeSpecial'){const item=p.profile.inventory.find(i=>i.id===cmd.item);if(reforgeReason(g,p,item,cmd.affix))return false;p.profile.materials-=REFORGE_COST;item.affix=cmd.affix;return true;}
 if(cmd.type==='craftRelic'){const key=cmd.relic;if(craftRelicReason(g,p,key))return false;const item=drop(p,g,3,p.x,p.y,true,key);if(!item)return false;p.profile.materials-=RELIC_COST;return true;}
 if(cmd.type==='claimReservedRelic'){const key=cmd.relic;if(claimRelicReason(g,p,key))return false;delete p.profile.pendingRelics[key];return !!drop(p,g,3,p.x,p.y,true,key);}
 if(cmd.type==='gearLock'||cmd.type==='gearFavorite'){const item=p.profile.inventory.find(i=>i.id===cmd.item);if(!item||typeof cmd.value!=='boolean')return false;const prop=cmd.type==='gearLock'?'locked':'favorite';if(cmd.value)item[prop]=true;else delete item[prop];return true;}
 if(cmd.type==='talent'||cmd.type==='talentReset'){if(g.party&&!g.partyKit||talentNode(cmd.id)?.kit&&!kitEnabled(p)||g.camp!==true||g.wave!==0||!g.expedition)return false;if(cmd.type==='talentReset'){const spent=talentSpent(p.profile,p.job);if(!spent)return false;p.profile.talents={};reconcileSkillPoints(p.profile,p.job);return true;}const t=talentState(p.profile,p.job,cmd.id);if(!t.canBuy)return false;p.profile.talents[cmd.id]=t.rank+1;reconcileSkillPoints(p.profile,p.job);return true;}
 if(cmd.type==='cardEquip'){const key=cmd.card,c=Object.hasOwn(monsterCards,key)?monsterCards[key]:null;if(!c||!Object.hasOwn(p.profile.cards,key)||!p.profile.inventory.some(i=>i.id===p.profile.equipped[c.slot]))return false;p.profile.cardSlots[c.slot]=key;return true}
 if(cmd.type==='cardRemove'){if(!slots.includes(cmd.slot))return false;delete p.profile.cardSlots[cmd.slot];return true}
 if(cmd.type==='cardUpgrade'){const entry=Object.hasOwn(monsterCards,cmd.card)&&Object.hasOwn(p.profile.cards,cmd.card)?p.profile.cards[cmd.card]:null;if(!entry||entry.rank>=3||entry.copies<cardCost(entry.rank))return false;entry.copies-=cardCost(entry.rank);entry.rank++;return true}
 if(cmd.type==='evolution'){const i=cmd.index;if(g.wave!==0||!evolutionUnlocked(p.profile,p.job,i)||i>=4&&(!kitEnabled(p)||!g.camp||g.party&&!g.partyKit)||!['',...evolutionOptions(p.job)[i].map(o=>o.id)].includes(cmd.evolution))return false;if(i>=4&&p.profile.evolutions.length<8)p.profile.evolutions=Array.from({length:8},(_,n)=>p.profile.evolutions[n]||'');p.profile.evolutions[i]=cmd.evolution;return true}
 if(cmd.type==='specialty'){if(g.wave!==0||p.profile.level<4||!specialtyAllowed(p.profile,p.job,cmd.specialty))return false;p.profile.specialty=cmd.specialty;return true}
 if(cmd.type==='warriorLoadout'||cmd.type==='classLoadout'){
  if(!kitEnabled(p)||g.party&&!g.partyKit||g.camp!==true||g.wave!==0||!validKitLoadout(cmd.skills,p.profile,p.job))return false;
  if(p.job==='warrior')p.profile.warriorLoadout=[...cmd.skills];else {p.profile.classKitJob=p.job;p.profile.classLoadout=sanitizeKitLoadout(cmd.skills,p.profile,p.job);}return true;
 }
 if(cmd.type==='warriorUpgrade'||cmd.type==='classUpgrade'){
  const index=cmd.index;
  if(!kitEnabled(p)||g.camp!==true||g.wave!==0||!Number.isInteger(index)||index<4||index>7||!kitLearned(p.profile,p.job,kitIds(p.job)[index])||p.profile.points<1||kitRank(p.profile,p.job,index)>=3||
    p.profile.upgrades.reduce((a,b)=>a+b,0)+kitExtraSpent(p.profile)+talentSpent(p.profile,p.job)>=p.profile.level-1)return false;
  const field=p.job==='warrior'?'warriorExtraRanks':'classExtraRanks';if(p.job!=='warrior')p.profile.classKitJob=p.job;p.profile[field]??=[0,0,0,0];p.profile[field][index-4]++;reconcileSkillPoints(p.profile,p.job);return true;
 }
 if(cmd.type==='warriorSkillReset'||cmd.type==='classSkillReset'){
  if(!kitEnabled(p)||g.party&&!g.partyKit||g.camp!==true||g.wave!==0)return false;
  const spent=p.profile.upgrades.reduce((a,b)=>a+b,0)+kitExtraSpent(p.profile);
  if(!spent)return false;p.profile.upgrades=[0,0,0,0];if(p.job==='warrior')p.profile.warriorExtraRanks=[0,0,0,0];else {p.profile.classKitJob=p.job;p.profile.classExtraRanks=[0,0,0,0];}reconcileSkillPoints(p.profile,p.job);return true;
 }
 if(cmd.type==='upgrade'&&Number.isInteger(cmd.index)&&cmd.index>=0&&cmd.index<4&&p.profile.points>0&&p.profile.upgrades[cmd.index]<3&&(!kitEnabled(p)||p.profile.upgrades.reduce((a,b)=>a+b,0)+kitExtraSpent(p.profile)+talentSpent(p.profile,p.job)<p.profile.level-1)){p.profile.upgrades[cmd.index]++;reconcileSkillPoints(p.profile,p.job);return true}
 if(cmd.type==='salvage')return applySalvage(p.profile,[cmd.item]);
 if(cmd.type==='salvageBatch')return applySalvage(p.profile,cmd.items,true,cmd.valuableItems);
 if(cmd.type==='forge'){const item=p.profile.inventory.find(i=>i.id===cmd.item);if(!item||item.rank>=5||p.profile.materials<upgradeCost(item))return false;p.profile.materials-=upgradeCost(item);item.rank++;item.power+=3;const old=p.maxHp;stats(p);if(p.hp>0)p.hp=Math.min(p.maxHp,p.hp+p.maxHp-old);return true}
 if(cmd.type==='equip'){const item=p.profile.inventory.find(i=>i.id===cmd.item);if(!item)return false;if(item.slot==='weapon'&&(weaponRune(p.profile,item)||weaponRune(p.profile,p.profile.inventory.find(i=>i.id===p.profile.equipped.weapon)))&&!canManageRunes(g))return false;if(((item.slot==='weapon'&&(itemRelic(item,p.job)||activeRelic(p)))||treasureForItem(item)||treasureForItem(p.profile.inventory.find(i=>i.id===p.profile.equipped[item.slot])))&&!safeRelicEquip(g))return false;const oldHp=p.maxHp,oldMp=p.maxMp;p.profile.equipped[item.slot]=item.id;stats(p);if(p.hp>0)p.hp=clamp(p.hp+p.maxHp-oldHp,1,p.maxHp);p.mp=clamp(p.mp+p.maxMp-oldMp,0,p.maxMp);return true}
 return false;
}
export function configurePartyCombat(g,levelCap=60){g.partySize=g.players.length;for(const p of g.players){p.syncCap=Math.max(1,Math.min(60,levelCap));stats(p);p.hp=p.maxHp;p.mp=p.maxMp;}return g;}
export function clearPlayerInput(g,id){inputMap(g).delete(id);const p=g.players.find(p=>p.id===id);if(p)p.basicCharge=null;}
export function removePlayer(g,id){g.players=g.players.filter(p=>p.id!==id);inputMap(g).delete(id)}
export function setInput(g,id,v){if(!g.players.some(p=>p.id===id&&!p.disconnected)||!v)return;
 const m=inputMap(g),old=m.get(id)||{actions:[]};const dx=clamp(num(v.dx),-1,1),dy=clamp(num(v.dy),-1,1);
 if(['attack','skill','skill1','skill2','skill3','dash','potion',...(g.party?['revive']:[]),'basicStart','basicRelease','basicCancel'].includes(v.action)&&old.actions.length<4){
  const [dirX,dirY]=unit(clamp(num(v.dirX),-1,1),clamp(num(v.dirY),-1,1));
  const directed=!!(dirX||dirY)&&Number.isFinite(v.dirDistance)&&v.dirDistance>0;
  old.actions.push({action:v.action,aimX:num(v.aimX),aimY:num(v.aimY),...(directed?{dirX,dirY,dirDistance:clamp(v.dirDistance,24,440)}:{})});
 }
 m.set(id,{dx,dy,aimX:num(v.aimX),aimY:num(v.aimY),actions:old.actions})}
function spawn(g,variant='normal'){
 g.projectiles=[];for(const p of g.players){beginRiceWard(p);clearCombatDepth(p);kitReset(p);p.gearRally=null;p.warriorRally=null;p.warriorCounterUntil=0;p.warriorRallyComboUntil=0;p.chargeMotion=null;p.cast=null;p.pose=null;p.bloomField=null;}
 g.room=g.expedition?{type:variant,name:variant==='elite'?'菁英守衛廳':variant==='curse'?'詛咒首領殿':g.wave===g.totalWaves-1?'首領殿':'魔物廳',variant:Math.floor(Math.random()*3)}:null;g.portals=[];g.portal=null;g.chest=null;
 g.wave++;if(g.graph&&!g.detour&&g.room)g.room.name=g.graph.nodes[g.graph.current].name;if(g.expedition){g.room.openArena=true;g.walls=runRoomWalls(g,g.room.variant,variant);}const stage=stages.find(s=>s.id===g.stage)||stages[0],idx=stages.indexOf(stage),kinds=[...(g.wave===g.totalWaves?stage.waves[2]:g.wave<=2?stage.waves[g.wave-1]:g.wave===3?[stage.waves[1][0],stage.waves[0][1],stage.waves[1].at(-1)]:[...stage.waves[0],stage.waves[1][0]])],factor=balanced(g)?(variant==='elite'?1.5:1)*(g.expedition?stageHP(Math.min(18,idx)):1)*difficultyHP(g)*partyHP(g.partySize||g.players.length)*(g.challenge&&g.wave===g.totalWaves?1.30:1)*(g.eventCurse&&g.wave===g.totalWaves?1.30:1)*(rule(g).hp||1):(variant==='elite'?1.5:1)*(1+Math.max(idx,g.tiered&&g.difficulty==='abyss'?5:g.tiered&&g.difficulty==='nightmare'?3:0)*(g.expedition?.75:.52))*difficultyHP(g)*(g.expedition?1+Math.min(.70,Math.max(0,(g.players[0]?.profile.level||1)-stage.level)*.025):1)*(1+.44*(g.players.length-1))*(g.challenge&&g.wave===g.totalWaves?1.30:1)*(g.eventCurse&&g.wave===g.totalWaves?1.30:1)*(rule(g).hp||1);
 if(variant==='elite')kinds.push(kinds[0]);if(rule(g).extra&&g.wave!==g.totalWaves)kinds.push(kinds.at(-1));if(g.expedition&&g.hard&&g.wave!==g.totalWaves)kinds.push(kinds.at(-1));
 if(g.expedition)g.rooms.push(g.room.name);
 g.enemies=kinds.map((kind,i)=>{const hp=chapterElementStage(g.stage)&&kind==='boss'?Math.round((C5_BOSS_HP[g.stage]||C6_BOSS_HP[g.stage]||C7_BOSS_HP[g.stage]||C8_BOSS_HP[g.stage])*difficultyHP(g)*partyHP(g.partySize||g.players.length)):Math.round(({slime:72,wolf:96,spore:82,wisp:104,sentry:160,phantom:115,lava_lizard:106,ember:96,haunted:135,mirror:109,shadowbat:99,locksentinel:128,frost_wolf:115,ice_sprite:108,astrolabe:118,star_knight:155,thornling:168,blight_sprite:148,...CHAPTER_THREE_HP,...CHAPTER_FOUR_HP,...C5_HP,...C6_HP,...C7_HP,...C8_HP,boss:CHAPTER_FOUR_BOSS_HP[g.stage]||515})[kind]*factor*(g.expedition&&kind==='boss'?(g.tiered?1.80:g.hard?1.65:1.80):1));return {id:'w'+g.wave+'-'+i,kind,elite:variant==='elite',x:g.expedition&&g.room?.variant===1?240+(i%3)*240:480+(i-(kinds.length-1)/2)*Math.min(155,720/kinds.length),y:g.expedition&&g.room?.variant===1?165+Math.floor(i/3)*125:g.expedition&&g.room?.variant===2?150+(i%3)*75:190+(i%2)*50+Math.floor(i/3)*55,hp,maxHp:hp,cd:.5+i*.24,slow:0,armor:0,frozen:0,pattern:0}});
 for(const e of g.enemies){const factor=objectiveBossFactor(g,e);if(factor<1){e.hp=e.maxHp=Math.max(1,Math.round(e.maxHp*factor));}}
 for(const e of g.enemies){if(mushroomBoss(g.stage,e))allocateMushroomBudget(e);if(isMoonKnight(g,e))allocateMoonKnight(e);}
 if(g.tiered&&g.hard){const elites=g.enemies.filter(e=>e.kind!=='boss');if(elites.length){const e=elites[0];e.elite=true;if(['nightmare','abyss'].includes(g.difficulty)){e.difficultyAffix=affixFor();const factor=AFFIXES[e.difficultyAffix].hp||1;e.hp=e.maxHp=Math.round(e.maxHp*factor);}}}
 if(g.expedition)for(const e of g.enemies){if(g.stage==='rose'&&g.wave===g.totalWaves){const i=g.enemies.indexOf(e);Object.assign(e,isRoseDragon(g.stage,e)?{x:480,y:230}:{x:i%2?330:630,y:350});}Object.assign(e,freePosition(e.x,e.y,g.walls,isRoseDragon(g.stage,e)?ROSE_DRAGON.body:e.kind==='boss'?28:17));e.phase2=false;e.phase3=false;e.dot=0;e.dotTick=0;e.eliteSkill=e.elite?'charge':null;}
 c8AllocateTwins(g);
 spaceEntryEnemies(g);
 for(const p of g.players){p.chargeBat=null;p.flowerChargeOrb=null;p.summonTarget='';p.summonMark=0;repositionSummons(p,g.walls);}
 if(!chapterElementStage(g.stage))assignEnemyTactics(g,idx);
 g.rescue=g.expedition&&!g.combatFocus&&g.wave===g.totalWaves?(g.stage==='moonprison'&&g.players.every(p=>p.job!=='cat'&&!p.profile.catUnlocked)?{...freePosition(480,87,g.walls,26),freed:false,job:'cat'}:g.stage==='bloom'&&g.players.every(p=>p.job!=='flower'&&!p.profile.flowerUnlocked)?{...freePosition(480,87,g.walls,26),freed:false,job:'flower'}:null):null;
 g.hazards=[];g.terrain=!chapterFourStage(g.stage)&&!chapterElementStage(g.stage)&&g.expedition&&(g.hard||g.stage!=='forest')?{next:g.hard?4.8:7.5,zones:[]}:null;
 if(g.wave===2&&!g.combatFocus){g.chest={...freePosition(g.stage==='marsh'?835:125,g.stage==='ruins'?110:525,g.walls,24),opened:false};}
}
function award(p,e,g){
 if(g.specialQuest||g.training||g.fenrirBossPreview||g.iceMobPreview||e.ritualAnchor||e.summoned||e.c8Polarity&&g.enemies.some(v=>v!==e&&v.c8Polarity&&v.hp>0))return;
 if(e.c8Polarity){g.c8TwinAwarded??={};const key=g.wave+':'+p.id;if(g.c8TwinAwarded[key])return;g.c8TwinAwarded[key]=true;}
 const profile=p.profile;if(g.expedition){const c=activeCard(p,'accessory');if(['spore','marsh_boss','ember','astrolabe','blight_sprite','venom_moth','seed_wisp'].includes(c))refundMp(p,(c==='spore'?8:c==='ember'?12:c==='astrolabe'?18:c==='blight_sprite'?20:c==='venom_moth'?22:c==='seed_wisp'?24:15));}profile.kills++;profile.xp+=Math.round(({slime:16,wolf:24,spore:25,wisp:30,sentry:42,phantom:38,lava_lizard:48,ember:48,haunted:55,mirror:55,shadowbat:60,locksentinel:65,frost_wolf:72,ice_sprite:74,astrolabe:80,star_knight:85,thornling:90,blight_sprite:92,...CHAPTER_THREE_XP,...CHAPTER_FOUR_XP,...C5_XP,...C6_XP,...C7_XP,...C8_XP,boss:100})[e.kind]*(g.tiered?difficultyInfo(g.difficulty).xp:g.hard?1.6:1)*(g.stage==='forest'?1:1.35));
 while(profile.level<MAX_LEVEL&&profile.xp>=xpNeed(profile.level)){profile.xp-=xpNeed(profile.level);profile.level++;reconcileSkillPoints(profile,p.job);const old=p.maxHp;stats(p);if(p.hp>0)p.hp=Math.min(p.maxHp,p.hp+Math.max(0,p.maxHp-old)+Math.ceil(p.maxHp*.18));p.mp=p.maxMp;g.fx.push({kind:'level',x:p.x,y:p.y,radius:38,ttl:1.2,owner:p.id,text:'LEVEL UP!'})}
 if(profile.level===MAX_LEVEL)profile.xp=Math.min(profile.xp,xpNeed(MAX_LEVEL)-1);
 if(e.secretGuardian)return;
 const cardKey=e.kind==='boss'?g.stage+'_boss':e.kind;
 awardCard(p,g,cardKey,e.x,e.y);
 // Guaranteed boss drop, and every second regular kill.
 if(e.kind==='boss'||profile.kills%2===0){
 const roll=Math.max(0,Math.random()-(g.tiered?difficultyInfo(g.difficulty).loot:g.hard?.16:0)-(lateStage(g.stage)?.20:g.stage==='ruins'?.12:g.stage==='marsh'?.06:0)),rarity=e.kind==='boss'?(roll<.30?3:2):roll<.025?3:roll<.12?2:roll<.48?1:0;
 const relic=g.expedition&&e.kind==='boss'?rollRelic(profile,p.job,{stage:g.stage,hard:g.hard,difficulty:g.tiered?g.difficulty:undefined}):'';drop(p,g,relic?3:rarity,e.x,e.y,e.kind==='boss',relic);
 }
}
function awardCard(p,g,key,x,y){
 const card=monsterCards[key],pr=p.profile;if(!card)return;
 const pity=(pr.cardPity[key]||0)+1,guarantee=card.boss?3:5,chance=(card.boss?.30:.18)+(g.tiered?difficultyInfo(g.difficulty).card:0);
 if(pity<guarantee&&Math.random()>=chance){pr.cardPity[key]=pity;return;}
 delete pr.cardPity[key];
 if(!pr.cards[key])pr.cards[key]={rank:1,copies:0};else if(pr.cards[key].rank<3)pr.cards[key].copies++;else {pr.materials+=card.boss?12:4;}
 p.lastCard=card.name+(pr.cards[key].rank>=3?'（轉為鍛造石）':'');g.fx.push({kind:'loot',x,y:y-24,radius:20,ttl:1.5,owner:p.id,text:'卡片！'+p.lastCard,rarity:card.boss?3:1});
}
function drop(p,g,rarity,x,y,boss=false,relic=''){
 const profile=p.profile,keys=Object.keys(affixes).filter(k=>!isSpecialAffix(k)),affixRoll=Math.random();
 const unique=Object.hasOwn(RELICS,relic)&&RELICS[relic].job===p.job?RELICS[relic]:null;
 if(unique&&(profile.inventory.some(i=>itemRelic(i,p.job)===relic)||profile.pendingRelics?.[relic])){profile.materials+=25;p.lastLoot=unique.name+'（重複轉成 25 鍛造石）';g.fx.push({kind:'loot',x,y,radius:24,ttl:1.5,owner:p.id,text:p.lastLoot,rarity:3});return null;}
 if(unique)rarity=3;
 const mixed=!unique&&!boss&&g.expedition&&g.stage!=='forest'&&rarity>=2&&Math.random()<.22?chooseMixedSet():'';
 const set=mixed||(unique||rarity>=1&&(boss||Math.random()<.50)?p.job:'');
 const missing=set?slots.filter(slot=>!profile.inventory.some(i=>i.slot===slot&&i.set===set)):[];
 const pool=boss&&missing.length?missing:slots,slot=unique?'weapon':pool[Math.floor(Math.random()*pool.length)];
 const affix=chooseDropAffix(keys,rarity,()=>affixRoll,g.expedition,slot,p.gearKit);
 const item={id:Date.now().toString(36)+'-'+g.serial+'-'+p.id+'-'+(++g.lootSerial),slot,rarity,name:unique?unique.name:set?classSets[set].pieces[slot]:gearName(p.job,slot,rarity),set,rank:0,affix,power:4+6*rarity,...(unique?{relic}:{})};
 if(profile.inventory.length>=BAG_LIMIT){
  if(unique){profile.pendingRelics??={};profile.pendingRelics[relic]=true;profile.relicBook??={};profile.relicBook[relic]=true;p.lastLoot='背包已滿・'+unique.name+' 已保留，營地免費領取';}
  else {const stones=salvageValue(item);profile.materials+=stones;p.lastLoot='背包已滿・新'+item.name+'轉為 '+stones+' 鍛造石';}
  g.fx.push({kind:'loot',x,y,radius:24,ttl:2.2,owner:p.id,text:p.lastLoot,rarity});return null;
 }
 profile.inventory.push(item);if(unique){profile.relicBook??={};profile.relicBook[relic]=true;}p.lastLoot=(unique?'專屬傳說':rarities[rarity])+'・'+item.name+(affix?' · '+affixes[affix].name:'');
 g.fx.push({kind:'loot',x,y,radius:24,ttl:1.5,owner:p.id,text:p.lastLoot,rarity});
 const equipped=profile.inventory.find(i=>i.id===profile.equipped[slot]);if(!unique&&(!equipped||(!equipped.relic&&!equipped.affix&&!equipped.set&&equipped.power<item.power)))changeLoadout(g,p.id,{type:'equip',item:item.id});
 return item;
}
// A route is selected by physically entering a door, not by a countdown or menu.
export const dungeonRoutes={
 spring:{id:'spring',name:'療癒泉',icon:'💧',type:'sanctuary',color:0x8cdcc8,desc:'回復生命、補充藥水'},
 altar:{id:'altar',name:'古森祭壇',icon:'✦',type:'sanctuary',color:0x8cdcc8,desc:'本次傷害 +20%'},
 hunter:{id:'hunter',name:'獵人石碑',icon:'➶',type:'sanctuary',color:0x8cdcc8,desc:'本次暴擊率 +20%'},
 ward:{id:'ward',name:'守護石',icon:'🛡',type:'sanctuary',color:0x8cdcc8,desc:'本次承傷 −20%'},
 flame:{id:'flame',name:'靈火營地',icon:'🔥',type:'sanctuary',color:0x8cdcc8,desc:'冷卻 −20%、MP 回復'},
 elite:{id:'elite',name:'菁英守衛廳',icon:'⚔',type:'combat',color:0xf29483,desc:'強敵、保證史詩裝備'},
 curse:{id:'curse',name:'詛咒首領殿',icon:'☠',type:'combat',color:0xf29483,desc:'首領 +30% HP、額外史詩裝備'},
 treasure:{id:'treasure',name:'秘藏石室',icon:'▣',type:'treasure',color:0xffca77,desc:'尋找寶箱、鍛造石與稀有裝備'},
 trap:{id:'trap',name:'機關藏寶室',icon:'✧',type:'trap',color:0xc5a4ff,desc:'閃避機關，取得史詩裝備'}
};
const pick=a=>a[Math.floor(Math.random()*a.length)];
export function routeOptions(g){return (g.portals||[]).filter(o=>o.kind==='branch').map(o=>dungeonRoutes[o.route]);}
function resetRoom(g,p){setArenaWidth(g,960);p.chargeBat=null;p.basicCharge=null;p.amberExposure=0;p.amberContact=null;p.amberLast=null;p.amberFrozen=0;p.bloomPollen=0;clearCombatDepth(p);kitReset(p);p.gearRally=null;p.warriorRally=null;p.warriorCounterUntil=0;p.warriorRallyComboUntil=0;g.discovery=null;g.walls=[];g.terrain=null;g.rescue=null;g.projectiles=[];g.fx=[];g.hazards=[];g.chest=null;g.portal=null;g.portals=[];p.x=435;p.y=470;p.facing=-Math.PI/2;p.dodge=null;p.chargeMotion=null;p.cast=null;p.pose=null;p.walk=0;p.traps=[];p.relicEffects=[];p.talentEffects=[];p.foxOrbs=null;p.foxClone=null;p.moonField=null;p.bloomField=null;p.foxDodgeOrigin=null;p.terrainSlow=0;p.wardenBind=0;p.wardenChill=0;p.bloomPollen=0;p.bloomPollenTick=0;p.summonTarget='';p.summonMark=0;repositionSummons(p,g.walls);inputMap(g).delete(p.id);}
function applyBlessing(p,choice){
 if(choice==='spring'){p.hp=Math.min(p.maxHp,p.hp+Math.ceil(p.maxHp*.45));p.potions=Math.min(3,p.potions+1)}
 if(choice==='altar')p.boons.damage+=.20;if(choice==='hunter')p.boons.crit+=.20;
 if(choice==='ward')p.boons.defense+=.20;if(choice==='flame'){p.boons.cooldown+=.20;p.boons.regen+=3}
}
function startBattle(g,p,variant='normal'){
 resetRoom(g,p);p.hp=Math.min(p.maxHp,p.hp+Math.ceil(p.maxHp*(rule(g).heal||.20)));p.mp=p.maxMp;g.phase='playing';spawn(g,variant);
}
function enterBranch(g,p,choice){
 const o=dungeonRoutes[choice],chosen=g.portals.find(gate=>gate.route===choice);if(!o||g.phase!=='passage'||!chosen)return false;
 g.route.push(o.name);resetRoom(g,p);
 if(choice==='elite'||choice==='curse'){if(choice==='curse')g.challenge=true;startBattle(g,p,choice);return true;}
 g.phase='explore';g.room={type:o.type,route:choice,name:o.name,variant:Math.floor(Math.random()*3),claimed:false,clock:0,training:chosen.training||'',object:{x:pick([260,480,700]),y:150}};
 if(o.type==='trap')Object.assign(g.room,mechanismLayout(g.room.variant,g.room.object));
 g.rooms.push(o.name);return true;
}
// Graph gates are never remote-clickable. Only walking to a real gate in a safe
// room transitions. Saved room objects preserve chest, trap & blessing state.
function graphDoorPoint(g,door){
 if(g.room?.type==='corridor')return {...(g.room.riceRest?riceRestDoors(g):CORRIDOR_DOORS)[door]};
 const point=GRAPH_GATE_POINTS[door]||GRAPH_GATE_POINTS.north;
 return freePosition(point.x,point.y,g.walls,44);
}
// All quest props are in safe cleared rooms, away from gates and corridor rewards.
function refreshRuneObjects(g){
 const m=g.graph,n=m.nodes[m.current];m.runeObjects=[];
 if(m.combatFocus)return;
 const add=(o)=>{const pos=freePosition(o.x,o.y,g.walls,35);m.runeObjects.push({...o,...pos});};
 if(n.id==='hall'&&!m.runeLexicon)add({id:'lexicon',kind:'tablet',art:'book',label:'精靈古籍',inscription:'ELF',x:480,y:385});
 if(n.id==='battle2'&&n.cleared&&!m.runeVault.endSeen&&!m.runeVault.seen)add({id:'vaultClue',kind:'tablet',label:!!m.runeVault.mechanism.fragment?'密庫石碑・後段':'密庫石碑',inscription:m.runeVault.mechanism.fragment?m.runeVault.mechanism.fragment.word[m.runeVault.mechanism.fragment.at]:mechanismWords(m.runeVault.mechanism)[0],x:480,y:390});
 if(n.id==='battle1'&&n.cleared&&!!m.runeVault.mechanism.fragment&&!m.runeVault.partSeen)add({id:'vaultPart',kind:'tablet',label:'密庫石碑・首段',inscription:m.runeVault.mechanism.fragment.word.slice(0,m.runeVault.mechanism.fragment.at)+'?'+m.runeVault.mechanism.fragment.word.slice(m.runeVault.mechanism.fragment.at+1),x:480,y:420});
 if(n.cleared&&m.runeEvent&&!m.runeEvent.seen&&m.edges.some(e=>e.event&&e.a===n.id&&m.nodes[e.b]?.route==='puzzle'))add({id:'eventClueRune',kind:'tablet',label:'星印石碑',inscription:mechanismWords(m.runeEvent.mechanism)[0],x:480,y:190});
 if(n.id==='battle1'&&n.cleared)add({id:'vaultMechanism',kind:'mechanism',label:'精靈機關',status:m.runeVault.solved?'solved':runeMechanismReady(m.runeVault,m.runeLexicon)?'ready':'locked',x:480,y:245});
}
function tickGraphRunes(g,p,dt){
 const m=g.graph,o=holdRune(m.runeHold,p,m.runeObjects.filter(o=>o.kind==='tablet'),dt,!p.dodge&&Math.hypot(inputMap(g).get(p.id)?.dx||0,inputMap(g).get(p.id)?.dy||0)<.05);if(!o)return;
 if(o.id==='lexicon'){
  m.runeLexicon=true;m.runeVault.notice='';if(m.runeEvent)m.runeEvent.notice='';for(const q of g.partyKit?g.players.filter(q=>!q.disconnected):[p])learnLetters(q.profile,readingLetters(m.runeIndex||0,[m.runeVault,...(m.runeEvent?[m.runeEvent]:[])]));m.notice='古籍已收錄 · 前往第二間魔物廳尋找石碑';
 }else if(o.id==='vaultPart'){m.runeVault.partSeen=true;m.runeVault.notice='';m.runeVault.seen=!!m.runeVault.endSeen;m.notice='首段石碑已記錄 · 尋找第二間魔物廳後段';}
 else if(o.id==='vaultClue'){m.runeVault.endSeen=true;m.runeVault.notice='';m.runeVault.seen=!m.runeVault.mechanism.fragment||!!m.runeVault.partSeen;m.notice='密庫古文已記錄 · 返回第一間魔物廳';}
 else if(o.id==='eventClueRune'){m.runeEvent.seen=true;m.runeEvent.notice='';m.notice='星印古文已記錄 · 前往精靈星印殿';}

 g.fx.push({kind:'blessing',x:o.x,y:o.y,radius:25,ttl:1.3,owner:p.id,text:m.notice});
 graphRefreshGates(g);
}
// Only the nearby, cleared-room console may accept explicit puzzle actions.
export function runeConsole(g,id){
 const p=g?.players?.find(a=>a.id===id);if(g?.combatFocus||!p||p.hp<=0||p.disconnected||g.party&&!g.partyKit||!g.partyKit&&g.players.length!==1||!['passage','explore'].includes(g.phase)||g.enemies?.some(e=>e.hp>0))return null;
 const r=g.room,m=g.graph;
 let q,o,scope,lexicon=true;
 if(r?.puzzle&&r.console){q=r.puzzle;o=r.console;scope='room';lexicon=r.graphEvent?!!m?.runeLexicon:true;}
 else if(m&&!g.detour){o=m.runeObjects.find(o=>o.kind==='mechanism');q=m.runeVault;scope='vault';lexicon=m.runeLexicon;}
 if(!q||!o)return null;
 return {scope,q,o,lexicon,near:!p.dodge&&Math.hypot(p.x-o.x,p.y-o.y)<=100,ready:runeMechanismReady(q,lexicon)&&!q.solved&&(!g.partyKit||!g.runeSolver||g.runeSolver.until<=g.time||g.runeSolver.id===id),name:RUNE_MECHANISM_NAMES[q.mechanism.kind]};
}
export function applyRuneMechanism(g,id,scope,action){
 const c=runeConsole(g,id);if(!c?.near||!c.ready||scope!==c.scope)return false;
 if(!manipulateRune(c.q,action,c.lexicon))return false;if(g.partyKit)g.runeSolver={id,until:g.time+10};
 if(c.q.solved){
  if(g.partyKit)g.runeSolver=null;
  if(scope==='vault'){g.graph.vaultUnlocked=true;g.graph.notice=c.q.notice;graphRefreshGates(g);}
  else g.room.notice=c.q.notice;
  const p=g.players.find(a=>a.id===id);g.fx.push({kind:'blessing',x:c.o.x,y:c.o.y,radius:40,ttl:1.4,owner:p.id,text:c.q.notice});
 }
 return true;
}
function graphRefreshGates(g){
 const m=g.graph;if(!m||g.detour)return;
 const previous=new Map((m.gates||[]).map(q=>[q.edgeId,q])),links=linksFor(m),placed=[];
 for(const l of links){
  const n=m.nodes[l.to],pos=graphDoorPoint(g,l.door),old=previous.get(l.edge.id);
  const gate={...pos,radius:41,kind:'graph',to:l.to,edgeId:l.edge.id,locked:l.locked,sealGate:!!l.edge.lock,secret:!!l.edge.secret,label:l.locked?'古文封印門':l.edge.secret&&!l.edge.event?'隱藏捷徑':l.edge.event&&n.type==='event'&&l.edge.secret?'隱密旅商':n.visited?'返回 '+n.name:n.type==='boss'?'首領殿':n.type==='vault'?'精靈密庫':n.type==='corridor'?(m.combatFocus?n.name:'進入回廊'):['side','elite','event'].includes(n.type)?'探索 '+n.name:'前往 '+n.name,color:l.locked?0xc6a16d:l.edge.secret?0xc3adf0:n.visited?0x9eb7ae:n.type==='vault'?0xebc481:['side','elite','event'].includes(n.type)?0xf0bc8b:0x9dece8};
  if(old&&!!old.locked===!!l.locked){
   Object.assign(gate,{x:old.x,y:old.y});if(old.waitForExit?.length)gate.waitForExit=[...old.waitForExit];
   placed.push(gate);
  }else{
   const axis=g.room?.type==='corridor'?'fixed':['east','west'].includes(l.door)?'y':'x';
   const reserved=[...placed,...links.filter(other=>other.edge.id!==l.edge.id).map(other=>({...graphDoorPoint(g,other.door),radius:41})),g.chest,g.room?.object,g.room?.npc,g.room?.console,g.room?.tablet,...(g.room?.options||[])].filter(Boolean);
   placed.push(placeNewGate(gate,g.players,g.walls,{axis,reserved}));
  }
 }
 m.gates=placed;
 const n=m.nodes[m.current];
 refreshRuneObjects(g);
 if(n.type==='vault'&&g.room.claimed&&!m.edges.some(e=>e.secret&&!e.event&&e.revealed)){m.crack=graphDoorPoint(g,'east');}else m.crack=null;
 const hidden=m.edges.find(e=>e.event&&e.secret&&!e.revealed&&e.a===n.id);m.eventClue=hidden?{...graphDoorPoint(g,hidden.aDoor),edgeId:hidden.id,hold:0}:null;
 if(n.type==='boss'&&n.cleared&&g.portal?.kind!=='victory')g.portal=placeNewGate({...freePosition(480,90,g.walls,45),radius:43,kind:'victory'},g.players,g.walls,{reserved:m.gates});
}
function graphSaveRoom(g){
 const m=g.graph,n=m.nodes[m.current];
 m.states[n.id]={room:g.room,walls:g.walls,chest:g.chest,discovery:g.discovery,rescue:g.rescue,phase:g.phase};
}
const partyGateReady=(g,gate)=>!g.partyKit||g.players.filter(q=>q.hp>0&&!q.disconnected).every(q=>Math.hypot(q.x-gate.x,q.y-gate.y)<=92)&&!g.players.some(q=>q.disconnected&&q.hp>0);
function relocateParty(g,lead){if(!g.partyKit)return;let i=0;for(const q of g.players){if(q===lead)continue;q.chargeBat=null;q.basicCharge=null;q.amberExposure=0;q.amberContact=null;q.amberLast=null;q.amberFrozen=0;q.bloomPollen=0;clearCombatDepth(q);kitReset(q);q.gearRally=null;q.warriorRally=null;q.warriorCounterUntil=0;q.warriorRallyComboUntil=0;q.cast=null;q.chargeMotion=null;q.dodge=null;q.pose=null;q.walk=0;q.traps=[];q.talentEffects=[];q.relicEffects=[];q.foxOrbs=null;q.foxClone=null;q.moonField=null;q.bloomField=null;q.terrainSlow=0;q.wardenBind=0;q.wardenChill=0;q.summonMark=0;q.summonTarget='';q.rescueCast=null;const a=i++*2.1,pos=freePosition(Math.max(50,Math.min(910,lead.x+Math.cos(a)*45)),Math.max(50,Math.min(590,lead.y+Math.sin(a)*45)),g.walls,16);Object.assign(q,{...pos,facing:lead.facing});inputMap(g).delete(q.id);repositionSummons(q,g.walls);if(g.phase==='playing'&&q.hp>0){q.hp=Math.min(q.maxHp,q.hp+Math.ceil(q.maxHp*.20));q.mp=q.maxMp;}}if(g.phase==='playing')spaceEntryEnemies(g);}
function graphEnter(g,p,gate){
 const m=g.graph,link=linksFor(m).find(l=>l.edge.id===gate.edgeId&&l.to===gate.to);
 if(!link||g.detour||!['passage','explore'].includes(g.phase)||!nearby(p,gate,gate.radius))return false;
 if(!gateCanEnter(gate,g.players)||entryGuardBlocks(m,gate)||!escortReadyForDoor(g,p))return false;if(!partyGateReady(g,gate)){m.notice='等候隊友靠近同一入口';return false;}
 if(link.locked){m.notice='古文封印：回廊學習文字，第二間魔物廳閱讀石碑，返回調查精靈機關。';return false;}
 if(link.edge.lock)m.vaultUnlocked=true;
 const old=m.current,entryInput=inputMap(g).get(p.id),moving=!!p.dodge||Math.hypot(entryInput?.dx||0,entryInput?.dy||0)>.05;graphSaveRoom(g);m.current=link.to;m.gates=[];m.runeObjects=[];m.runeHold={};m.crack=null;m.eventClue=null;m.secretHold=0;m.notice='';
 const n=m.nodes[link.to],saved=m.states[n.id];n.visited=true;
 resetRoom(g,p);g.runeSolver=null;g.enemies=[];g.wave=n.wave;
 if(saved){
  Object.assign(g,saved);setArenaWidth(g,g.room.arenaWidth||960);if(g.room.puzzle){g.room.puzzle.hold=0;g.room.puzzle.last='';}g.enemies=[];g.terrain=null;g.portal=null;g.portals=[];g.rooms.push('返回'+g.room.name);
 }else if(n.type==='battle'||n.type==='boss'||n.type==='elite'){
  g.wave=n.wave-1;startBattle(g,p,n.type==='elite'?'elite':'normal');g.room.name=n.name;
 }else if(n.type==='event'){
  g.phase='explore';g.room=objectiveRoom(n.route)||graphEventRoom(n.route);if(n.route==='puzzle'){g.room.puzzle=m.runeEvent;}if(g.room.patrol)g.room.patrol.kind=stages.find(s=>s.id===g.stage).waves[1][0];g.rooms.push(n.name);g.route.push(n.name);
 }else if(n.type==='corridor'){
  enterCorridor(g,p,m.combatFocus?n.route:undefined,m.combatFocus?n.name:undefined);g.portal=null;
 }else{
  const route=n.route,o=dungeonRoutes[route];g.phase='explore';g.room={type:o.type,route,name:n.name,variant:Math.floor(Math.random()*3),claimed:false,clock:0,training:o.type==='sanctuary'&&!g.variation?.perk?g.variation?.offer||'':'',object:{x:480,y:o.type==='trap'?200:320},graphVault:n.type==='vault'};
  if(o.type==='trap')Object.assign(g.room,mechanismLayout(g.room.variant,g.room.object));
  g.rooms.push(n.name);g.route.push(n.name);
 }
 // Compute props before choosing arrival so entering a room cannot read a tablet or activate an altar by standing still.
 if(g.phase!=='playing')refreshRuneObjects(g);
 // Spawn just inside the entry doorway, outside its trigger, with floor clearance.
 const incoming=linksFor(m).find(l=>l.to===old&&l.edge.id===gate.edgeId);
 if(incoming){
  const point=graphDoorPoint(g,incoming.door),gates=linksFor(m).map(l=>({...graphDoorPoint(g,l.door),radius:41}));
  if(n.type==='boss'&&n.cleared)gates.push({...freePosition(480,90,g.walls,45),radius:43});
  const objects=[g.chest,g.room.object,g.room.npc,g.room.objective?.trigger,...(g.room.rest?.options||[]),...(g.room.options||[]),g.room.console,g.room.tablet,...(m.runeObjects||[])].filter(Boolean);
  const pos=safeGraphArrival(point,g.walls,gates,objects,g.arenaWidth||960);p.x=pos.x;p.y=pos.y;p.facing=Math.atan2(pos.y-point.y,pos.x-point.x);
  startEntryGuard(m,incoming.edge.id,point,pos,moving);
 }else m.entryGuard=null;
 if(!saved&&g.phase==='playing')spaceEntryEnemies(g);
 repositionSummons(p,g.walls);p.chargeBat=null;p.flowerChargeOrb=null;p.summonTarget='';p.summonMark=0;
 if(g.phase!=='playing')graphRefreshGates(g);
 placeEscort(g,p);prepareEscortSafe(g,p);relocateParty(g,p);
 return true;
}
function graphClear(g){
 const m=g.graph,n=m.nodes[m.current];n.cleared=true;
 g.phase='passage';g.portal=null;g.portals=[];graphRefreshGates(g);
 if(n.type==='battle')offerDiscovery(g,g.players[0]);
 prepareEscortSafe(g,g.players[0]);
}
function graphExplore(g,p,dt){
 const m=g.graph;if(!m||g.detour)return false;
 const n=m.nodes[m.current];
 tickGraphRunes(g,p,dt);
 if(n.type==='side'||n.type==='vault'){if(g.room.claimed){n.cleared=true;if(n.type==='vault'&&!m.crack&&!m.edges.some(e=>e.secret&&!e.event&&e.revealed))graphRefreshGates(g);}}
 if(n.type==='event'&&g.room.claimed&&!g.room.objective?.failed)n.cleared=true;
 if(n.type==='corridor')n.cleared=true;
 if(m.eventClue){const c=m.eventClue;c.hold=nearby(p,c,76)?c.hold+dt:0;if(c.hold>=HOLD_SECONDS){const edge=m.edges.find(e=>e.id===c.edgeId);if(edge){edge.revealed=true;m.notice='發現隱密旅商的入口！';graphRefreshGates(g);return false;}}}
 if(m.crack){m.secretHold=nearby(p,m.crack,70)?Math.min(HOLD_SECONDS,m.secretHold+dt):0;if(m.secretHold>=HOLD_SECONDS&&discoverSecret(m)){m.notice='隱藏捷徑已開啟，可直接返回第二間魔物廳。';graphRefreshGates(g);return false;}}
 updateEntryGuard(m,p,inputMap(g).get(p.id));
 const readyGates=m.gates.filter(q=>gateCanEnter(q,g.players));
 const gate=readyGates.find(q=>nearby(p,q,q.radius));
 if(!gate&&m.entryGuard)m.entryGuard.blocked=false;
 if(!gate&&activeEscort(g))g.escort.waiting=false;
 if(gate&&graphEnter(g,p,gate))return true;
 return false;
}
// No remotely selectable branch: the player has to reach its doorway.
export function selectRoute(g,id,choice){const p=g.players.find(p=>p.id===id),gate=g.portals.find(o=>o.route===choice);return !!(p&&p.hp>0&&gate&&gateCanEnter(gate,g.players)&&Math.hypot(p.x-gate.x,p.y-gate.y)<gate.radius&&enterBranch(g,p,choice));}
function openPassage(g,kind){
 const player=g.players[0];g.phase='passage';g.choice=null;g.hazards=[];g.projectiles=[];g.terrain=null;g.portals=[];g.portal=null;
 for(const p of g.players){endRiceWard(p);clearCombatDepth(p);p.traps=[];p.relicEffects=[];p.talentEffects=[];p.foxOrbs=null;p.foxClone=null;p.moonField=null;p.bloomField=null;p.foxDodgeOrigin=null;p.chargeMotion=null;p.cast=null;p.pose=null;p.terrainSlow=0;p.wardenBind=0;p.wardenChill=0;p.bloomPollen=0;p.bloomPollenTick=0;inputMap(g).delete(p.id);}
 if(g.graph&&!g.detour){graphClear(g);return;}
 if(kind==='next'){
  const count=g.doorCounts[g.wave-1]||1,y=player&&player.y<250?445:145;
  if(count===1){const pos=freePosition(480,y,g.walls,45);g.portal=placeNewGate({...pos,radius:46,kind:g.wave===1?'corridor':'battle'},g.players,g.walls);offerDiscovery(g,player);return;}
  const safe=pick(g.wave%2===1?['spring','altar','hunter']:['ward','flame']),danger=g.wave===g.totalWaves-1?'curse':'elite',treasure=pick(['treasure','trap']);
  const choices=count===2?[safe,pick([danger,treasure])]:[safe,danger,treasure];
  // Randomly arrange the paths; two-door rooms always offer a safe route.
  for(let i=choices.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[choices[i],choices[j]]=[choices[j],choices[i]];}
  const xs=count===2?[315,645]:[215,480,745];const planned=choices.map((route,i)=>({...freePosition(xs[i],y,g.walls,45),radius:45,kind:'branch',route,training:dungeonRoutes[route].type==='sanctuary'&&g.variation&&!g.variation.perk?g.variation.offer:''}));for(const gate of planned)g.portals.push(placeNewGate(gate,g.players,g.walls,{reserved:[...g.portals,...planned.filter(p=>p!==gate)]}));offerDiscovery(g,player);return;
 }
 let x=480,y=145;if(player&&Math.hypot(player.x-x,player.y-y)<105)x=player.x<480?760:200;
 g.portal=placeNewGate({...freePosition(x,y,g.walls,45),radius:46,kind},g.players,g.walls);
}
// Side encounter placement does not modify normal portals, wave count or route probabilities.
function offerDiscovery(g,p){
 const plan=g.discoveryPlan;if(!plan||g.detour||g.wave!==plan.at||!p)return;
 const candidates=[{x:100,y:460},{x:860,y:460},{x:100,y:140},{x:860,y:140},{x:260,y:530},{x:700,y:530}];
 const portals=[...(g.portals||[]),...(g.portal?[g.portal]:[]),...(g.chest?[g.chest]:[]),...(g.graph?.gates||[]),...(g.graph?.eventClue?[g.graph.eventClue]:[]),...(g.graph?.runeObjects||[])];
 const points=candidates.filter(o=>!blocked(o.x,o.y,g.walls,40)&&portals.every(v=>Math.hypot(o.x-v.x,o.y-v.y)>130)&&Math.hypot(o.x-p.x,o.y-p.y)>110);
 if(!points.length)return;const pos=points[Math.floor(Math.random()*points.length)];
 g.discovery={...pos,kind:plan.kind,hold:0,revealed:plan.kind!=='secret',wall:null};
 g.discoveryPlan=null;
}
function enterDiscovery(g,p){
 const d=g.discovery;if(!d||g.detour||!d.revealed)return false;
 const resume={room:g.room,walls:g.walls.filter(w=>w!==d.wall),portal:g.portal,portals:g.portals,chest:g.chest,x:d.x,y:d.y};
 resetRoom(g,p);g.detour=resume;g.phase='explore';g.room=discoveryRoom(d.kind);if(d.kind==='secret'){const index=Math.max(0,stages.findIndex(s=>s.id===g.stage));g.room.puzzle=runeQuest(index,Math.random(),2);}g.rooms.push(g.room.name);g.route.push(g.room.name);
 g.portal=placeNewGate({x:480,y:560,radius:40,kind:'return'},g.players,g.walls);return true;
}
function returnDiscovery(g,p){
 const resume=g.detour;if(!resume)return false;
 resetRoom(g,p);g.detour=null;g.phase='passage';g.room=resume.room;g.walls=resume.walls;g.portal=resume.portal;g.portals=resume.portals;g.chest=resume.chest;
 const pos=freePosition(resume.x,resume.y,g.walls,16);p.x=pos.x;p.y=pos.y;repositionSummons(p,g.walls);
 for(const gate of [...g.portals,...(g.portal?[g.portal]:[])])protectNewGate(gate,g.players);
 g.rooms.push('返回'+g.room.name);if(g.graph){graphRefreshGates(g);placeEscort(g,p);prepareEscortSafe(g,p);}return true;
}
function inspectDiscovery(g,p,dt){
 const d=g.discovery;if(!d)return false;
 if(!d.revealed){d.hold=nearby(p,d,77)?Math.min(HOLD_SECONDS,d.hold+dt):0;
  if(d.hold>=HOLD_SECONDS){d.revealed=true;g.walls=g.walls.filter(w=>w!==d.wall);d.wall=null;g.fx.push({kind:'loot',x:d.x,y:d.y-24,ttl:1.2,radius:0,text:'發現密道',owner:p.id});}
  return false;
 }
 if(nearby(p,d,38))return enterDiscovery(g,p);
 return false;
}
function startHiddenGuardian(g,p){
 const stage=stages.find(s=>s.id===g.stage),idx=stages.indexOf(stage),hp=Math.round(720*(balanced(g)?stageHP(idx)*difficultyHP(g):(1+idx*.68)*(g.tiered?difficultyInfo(g.difficulty).hp:g.hard?1.40:1)));
 // A genuine optional two-phase boss, using existing authoritative enemy AI.
 resetRoom(g,p);g.room={type:'hiddenGuardian',name:'古印守衛之殿',variant:1,claimed:false};g.rooms.push(g.room.name);g.route.push('古印守衛');g.phase='playing';
 g.room.openArena=true;g.walls=runRoomWalls(g,1,'normal');g.enemies=[{id:'secret-guardian-'+g.serial,kind:'boss',secretGuardian:true,x:480,y:175,hp,maxHp:hp,cd:.6,slow:0,armor:0,frozen:0,pattern:0,phase2:false,dot:0,dotTick:0}];spaceEntryEnemies(g);
}
function finishHiddenGuardian(g,p){
 g.phase='explore';g.hazards=[];g.projectiles=[];g.terrain=null;g.room={type:'discovery',event:'guardianCleared',name:'古印守衛之殿',variant:1,claimed:true,clock:0,options:[],notice:'古印守衛已擊退'};
 for(const q of g.partyKit?g.players.filter(q=>!q.disconnected):[p]){q.profile.materials+=g.hard?45:28;drop(q,g,3,q.x,q.y,true,rollRelic(q.profile,q.job,{guardian:true}));q.potions=Math.min(3,q.potions+1);}
 g.portal=placeNewGate({...freePosition(480,560,g.walls,40),radius:40,kind:'return'},g.players,g.walls);g.portals=[];inputMap(g).delete(p.id);
}
function eventLoot(g,p,r,text,stones,rarity){
 if(r.claimed)return;r.claimed=true;r.notice=text;for(const q of g.partyKit?g.players.filter(q=>!q.disconnected):[p]){q.profile.materials+=stones;if(rarity!==undefined)drop(q,g,rarity,q.x,q.y);}
 g.fx.push({kind:'loot',x:p.x,y:p.y-20,radius:0,ttl:1.3,owner:p.id,text});
}
function tickEscort(g,p,dt){
 followEscort(g,p,dt);prepareEscortSafe(g,p);
 if(!escortCanFinish(g,p))return;
 const e=g.escort,origin=g.graph.states[e.origin]?.room;if(!origin||origin.claimed)return;
 eventLoot(g,p,origin,'旅人已安全撤離・護送完成',g.hard?36:24,2);
 e.completed=true;e.waiting=false;e.npc={...e.safe,art:'traveler'};g.graph.nodes[e.origin].cleared=true;
}
function exploreGraphEvent(g,p,dt){
 const r=g.room;if(r.claimed)return;
 if(r.objective){
  const q=r.objective;if(q.status!=='ready')return;
  r.hold=nearby(p,q.trigger,58)?r.hold+dt:0;
  if(r.hold>=OBJECTIVE_HOLD){const stage=stages.find(s=>s.id===g.stage);if(activateObjective(g,p,stage,stages.indexOf(stage),difficultyHP(g))){inputMap(g).delete(p.id);g.fx.push({kind:'combo',x:q.trigger.x,y:q.trigger.y,radius:36,ttl:1.2,owner:p.id,text:r.name+'・開始'});}else r.hold=0;}
  return;
 }
 if(r.event==='rescue'){
  if(!r.rescue.started){r.hold=nearby(p,r.npc,44)?r.hold+dt:0;if(r.hold>=HOLD_SECONDS)startEscort(g);}
  else r.notice=r.claimed?'旅人已安全抵達':'旅人跟隨中，請前往下一間主線房';

 }else if(r.event==='puzzle'){
   const q=r.puzzle;
   r.notice=q.notice||(runeMechanismReady(q,g.graph.runeLexicon)?'靠近精靈機關 · 調查解謎':'先到回廊學習古文、外側魔物廳閱讀石碑');
   if(q.solved&&nearby(p,r.chest,45)){r.chest.opened=true;eventLoot(g,p,r,'星印解謎完成',g.hard?26:18,2);}

 }else if(r.event==='patrol'){
  const q=r.patrol;if(q.engaged)return;advanceGraphPatrol(q,dt);
  if(nearby(p,q,q.radius)){
   q.engaged=true;r.notice='巡邏守衛發現你了！';g.phase='playing';g.graph.gates=[];g.projectiles=[];g.hazards=[];
   const stage=stages.find(s=>s.id===g.stage),idx=stages.indexOf(stage),hp=Math.round(360*(balanced(g)?stageHP(idx):(1+idx*.65)*(1+.025*Math.max(0,p.profile.level-stage.level)))*difficultyHP(g));
   g.enemies=[{id:'patrol-'+g.serial,kind:q.kind||stage.waves[1][0],x:q.x,y:q.y,patrolGuard:true,patrolDistance:q.patrolDistance||0,patrolFlip:!!q.patrolFlip,patrolX:q.x,patrolY:q.y,hp,maxHp:hp,elite:true,cd:.75,pattern:0,slow:0,armor:0,frozen:0,dot:0,dotTick:0}];
   inputMap(g).delete(p.id);
  }
 }
}
function finishObjective(g,p,outcome){
 const r=g.room,q=r.objective,n=g.graph.nodes[g.graph.current];
 q.status=outcome;q.failed=outcome==='failed';
 if(q.failed){r.claimed=true;r.notice='祭壇已被摧毀・防衛失敗，主線仍可繼續';n.failed=true;n.cleared=false;}
 else{
  if(q.kind==='weakeningSeal')g.bossWeakened=true;
  eventLoot(g,p,r,OBJECTIVES[q.kind].reward,g.hard?34:22,2);n.cleared=true;
 }
 g.phase='explore';g.enemies=[];g.hazards=[];g.projectiles=[];g.terrain=null;g.portals=[];g.portal=null;
 clearCombatDepth(p);p.cast=null;p.pose=null;p.dodge=null;p.chargeMotion=null;p.relicEffects=[];p.talentEffects=[];p.traps=[];p.foxOrbs=null;p.foxClone=null;p.moonField=null;p.bloomField=null;
 inputMap(g).delete(p.id);graphRefreshGates(g);
}
function finishGraphPatrol(g,p){
 const r=g.room;eventLoot(g,p,r,'巡邏守衛已擊退',g.hard?30:20,2);g.phase='explore';g.terrain=null;g.projectiles=[];g.hazards=[];g.graph.nodes[g.graph.current].cleared=true;
 graphRefreshGates(g);inputMap(g).delete(p.id);
}
function exploreDiscovery(g,p,dt){
 const r=g.room;r.clock+=dt;if(!g.graph)g.time+=dt;
 if(r.graphEvent&&(r.objective||r.event==='rescue'||r.event==='puzzle'||r.event==='patrol')){exploreGraphEvent(g,p,dt);return;}
 if(r.event==='secret'&&!r.claimed){
  const q=r.puzzle,o=holdRune(q,p,[r.tablet],dt,!q.solved&&!p.dodge&&Math.hypot(inputMap(g).get(p.id)?.dx||0,inputMap(g).get(p.id)?.dy||0)<.05);
  if(o?.kind==='tablet'){q.seen=true;q.notice='';learnLetters(p.profile,readingLetters(Math.max(0,stages.findIndex(s=>s.id===g.stage)),[q]));r.notice='已記錄石碑 · 對照古文圖鑑';}

  if(q.solved&&nearby(p,r.chest,44)){r.chest.opened=true;eventLoot(g,p,r,'精靈密室解謎完成',g.hard?32:20,2);p.potions=Math.min(3,p.potions+1);}
  return;
 }
 if(r.claimed)return;
 const o=(r.options||[]).find(o=>nearby(p,o,42));if(!o){r.selected='';r.hold=0;return;}
 const blocked=optionAffordability(p,o.id,g);if(blocked){r.notice=blocked;r.hold=0;return;}
 if(r.selected!==o.id){r.selected=o.id;r.hold=0;}r.hold+=dt;if(r.hold<HOLD_SECONDS)return;
 r.claimed=true;
 switch(o.id){
  case 'merchantGear':p.profile.materials-=18;drop(p,g,2,p.x,p.y);r.notice='已向旅商購買史詩裝備';break;
  case 'merchantPotion':p.profile.materials-=6;p.potions=3;r.notice='已補滿藥水';break;
  case 'merchantRelief':p.profile.materials-=10;p.hp=Math.min(p.maxHp,p.hp+Math.ceil(p.maxHp*.5));r.notice='已接受修整補給';break;
  case 'curseTrial':p.hp-=Math.ceil(p.maxHp*.20);p.boons.damage+=.15;g.eventCurse=true;r.notice='詛咒契約生效：傷害提升、首領更強，通關額外獎勵';break;
  case 'travelerPotion':p.potions--;p.profile.materials+=12;drop(p,g,1,p.x,p.y);r.notice='旅人留下謝禮';break;
  case 'travelerGuide':p.profile.materials+=6;r.notice='旅人平安離開';break;
  case 'altarBless':p.boons.defense+=.15;r.notice='獲得古印庇護';break;
  case 'altarBoss':startHiddenGuardian(g,p);return;
 }
 g.fx.push({kind:'loot',x:p.x,y:p.y-20,ttl:1.3,radius:0,text:r.notice,owner:p.id});
}
export function retreatExpedition(g,id){
 if(!canRetreat(g,id))return false;
 g.phase='retreated';if(g.graph)g.graph.gates=[];g.portal=null;g.portals=[];g.discovery=null;g.detour=null;g.fx=[];for(const p of g.players){p.dodge=null;p.cast=null;p.pose=null;p.relicEffects=[];p.talentEffects=[];p.bloomField=null;inputMap(g).delete(p.id);}return true;
}
function spawnEndgame(g,p){
 if(g.wave>0){p.hp=Math.min(p.maxHp,p.hp+Math.ceil(p.maxHp*(rule(g).heal||.20)));p.mp=p.maxMp;}
 resetRoom(g,p);g.wave++;const round=endgameRound(g.endgameMode,g.wave),stage=stages[round.index];
 g.stage=stage.id;g.endgameDamageScale=round.damageScale;g.phase='playing';
 const bloomRush=g.endgameMode==='bloomRush';
 g.room={type:round.boss?'endgameBoss':'endgameBattle',name:bloomRush?'花境王戰 '+g.wave+'・'+stage.boss:g.endgameMode==='rush'?'王戰 '+g.wave+'・'+stage.boss:'深淵第 '+g.wave+' 層',variant:g.wave%3};
 g.rooms.push(g.room.name);g.room.openArena=true;g.walls=runRoomWalls(g,g.room.variant,'normal');
 const kinds=round.boss?[...stage.waves[2]]:[...stage.waves[g.wave%2]];if(rule(g).extra&&(!round.boss||g.endgameMode==='rush'||bloomRush)){const extra=kinds.find(k=>k!=='boss');if(extra)kinds.push(extra);}
 g.enemies=kinds.map((kind,i)=>{const base=({slime:72,wolf:96,spore:82,wisp:104,sentry:160,phantom:115,lava_lizard:106,ember:96,haunted:135,mirror:109,shadowbat:99,locksentinel:128,frost_wolf:115,ice_sprite:108,astrolabe:118,star_knight:155,thornling:168,blight_sprite:148,...CHAPTER_THREE_HP,boss:760})[kind],hp=Math.round(base*(balanced(g)?endgameFactor(round.factor,g.endgameMode,g.wave):round.factor)*(rule(g).hp||1)*(round.boss?1.40:1));return {id:'end'+g.wave+'-'+i,kind,...freePosition(480+(i-(kinds.length-1)/2)*140,170+(i%2)*55,g.walls,kind==='boss'?28:17),hp,maxHp:hp,cd:.6+i*.20,slow:0,armor:0,frozen:0,pattern:0,phase2:false,dot:0,dotTick:0,elite:!round.boss&&g.wave%3===2&&i===0}});
 // Adopt the current boss kits and keep the challenge HP budget at spawn.
 for(const e of g.enemies){if(isMoonKnight(g,e))allocateMoonKnight(e,{preserveHp:true});if(mushroomBoss(g.stage,e))allocateMushroomBudget(e,{preserveRemaining:true});}
 if(bloomRush){
  const escort=g.enemies.find(e=>e.kind!=='boss');
  if(escort){escort.elite=true;escort.difficultyAffix=['stout','swift','savage'][(g.wave-1)%3];escort.hp=escort.maxHp=Math.round(escort.maxHp*(AFFIXES[escort.difficultyAffix].hp||1));}
  if(g.stage==='rose')for(const [i,e] of g.enemies.entries())Object.assign(e,freePosition(isRoseDragon(g.stage,e)?480:i%2?330:630,isRoseDragon(g.stage,e)?230:350,g.walls,isRoseDragon(g.stage,e)?ROSE_DRAGON.body:17));
  g.terrain={next:4.8,zones:[]};
 }
 c8AllocateTwins(g);
 spaceEntryEnemies(g);
}
function finishEndgame(g,p){
 const record=p.profile.endgame??=emptyEndgame(),before=hiddenSpecialtyUnlocked(p.profile);
 if(g.endgameMode==='abyss')record.abyssBest=Math.max(record.abyssBest,g.wave);
 else if(g.endgameMode==='bloomRush')record.bloomBest=Math.max(record.bloomBest||0,g.wave);
 else record.rushBest=Math.max(record.rushBest,g.wave);
 p.profile.materials+=Math.min(24,4+g.wave)+(g.room.type==='endgameBoss'?18:0)+(g.endgameMode==='abyss'&&rule(g).extra?3:0);
 if(g.variation&&!g.variation.perk&&g.room.type==='endgameBoss')g.variation.perk=g.variation.offer;
 const rounds=endgameRounds(g.endgameMode),done=rounds>0&&g.wave>=rounds;
 if(done&&g.endgameMode==='bloomRush'){record.bloomClears=(record.bloomClears||0)+1;record.bloomTime=Math.min(record.bloomTime||Infinity,Math.ceil(g.time));p.profile.materials+=65+(rule(g).reward||0);}
 else if(done){record.rushClears++;record.rushTime=Math.min(record.rushTime||Infinity,Math.ceil(g.time));p.profile.materials+=40+(rule(g).reward||0);}
 if(!before&&hiddenSpecialtyUnlocked(p.profile)){g.hiddenPromotion=true;g.fx.push({kind:'loot',x:p.x,y:p.y-25,radius:0,ttl:2,owner:p.id,text:'隱藏轉職已解鎖！'});}
 g.phase='passage';g.projectiles=[];g.hazards=[];g.terrain=null;g.portals=[];p.traps=[];p.relicEffects=[];p.talentEffects=[];p.foxOrbs=null;p.foxClone=null;p.moonField=null;p.bloomField=null;p.dodge=null;p.chargeMotion=null;p.cast=null;p.pose=null;inputMap(g).delete(p.id);
 g.portal=placeNewGate({...freePosition(480,p.y<250?490:145,g.walls,45),radius:46,kind:done?'victory':'endgame'},g.players,g.walls);
}
function enterCorridor(g,p,reward,name){
 resetRoom(g,p);g.phase='explore';g.room={type:'corridor',name:name||({forest:'苔門回廊',marsh:'霧沼回廊',ruins:'星石回廊',temple:'月影回廊',shrine:'楓月回廊',volcano:'熔岩回廊',castle:'幻鏡回廊',moonprison:'鎖月回廊',frost:'冰晶回廊',astral:'星冕迴廊',bloom:'花根回廊',...CHAPTER_THREE_CORRIDORS})[g.stage],variant:0,compact:true,rest:newCorridorRest(reward||g.corridorReward||undefined),claimed:false,clock:0};g.rooms.push(g.room.name);g.walls=runRoomWalls(g,0,'corridor');
 if(rollRiceRest(g,p,g.room.rest.reward)){
  Object.assign(g.room,{name:'旅途飯香驛站',riceRest:true,compact:false,arenaWidth:RICE_REST_WIDTH,rest:newCorridorRest('rice')});setArenaWidth(g,RICE_REST_WIDTH);g.rooms[g.rooms.length-1]=g.room.name;
 }else if(g.room.rest.reward==='spring'&&g.combatFocus){g.room.rest.options[0].name='回血池';}
 const doors=g.room.riceRest?riceRestDoors(g):CORRIDOR_DOORS;
 p.x=doors.west.x+100;p.y=doors.west.y;p.facing=0;
 g.chest=g.room.rest.reward==='chest'?{...CORRIDOR_CHEST,opened:false,optional:true}:null;g.portal=placeNewGate({...doors.east,radius:43,kind:'battle'},g.players,g.walls,{axis:'fixed'});
}
function collectChest(g,p){if(g.chest&&!g.chest.opened&&Math.hypot(p.x-g.chest.x,p.y-g.chest.y)<42){g.chest.opened=true;if(g.room?.type==='corridor'&&g.room.rest){g.room.rest.choice='chest';g.room.rest.receipt='秘藏已領取';}for(const member of g.players.filter(q=>!g.partyKit||!q.disconnected)){member.profile.materials+=g.hard?22:12;member.potions=Math.min(3,member.potions+1)}g.fx.push({kind:'loot',x:g.chest.x,y:g.chest.y,radius:28,owner:p.id,ttl:1.5,text:'秘藏：鍛造石＋藥水'})}}
function exploreRoom(g,p,dt){
 const room=g.room;if(!room||g.phase!=='explore')return;
 if(room.type==='corridor'){const reward=tickCorridorRest(room,p,dt);if(reward&&g.partyKit)for(const q of g.players.filter(q=>q!==p&&q.hp>0&&!q.disconnected)){if(reward.id==='spring'){q.hp=Math.min(q.maxHp,q.hp+Math.ceil(q.maxHp*.35));q.mp=Math.min(q.maxMp,q.mp+Math.ceil(q.maxMp*.30));}else q.boons.defense+=.10;}if(reward)g.fx.push({kind:'blessing',route:reward.id,x:reward.x,y:reward.y,radius:36,ttl:1.45,owner:p.id,text:reward.text});return;}
 if(room.type==='discovery'){exploreDiscovery(g,p,dt);return;}
 room.clock+=dt;
 if(room.type==='trap'&&!room.claimed){
  if(!g.graph)g.time+=dt;
  for(const seal of room.seals||[])if(!seal.lit&&(g.partyKit?g.players.some(q=>q.hp>0&&!q.disconnected&&Math.hypot(q.x-seal.x,q.y-seal.y)<38):Math.hypot(p.x-seal.x,p.y-seal.y)<38)){seal.lit=true;g.fx.push({kind:'blessing',x:seal.x,y:seal.y,radius:25,ttl:1.1,owner:p.id,text:'封印解除'});}
  const affected=g.partyKit?g.players.filter(q=>q.hp>0):[p];for(const t of room.traps){Object.assign(t,mechanismPhase(t,room.clock));for(const p of affected)if(t.active&&p.inv<=0&&mechanismContains(t,p.x,p.y)){
   const dmg=Math.max(1,Math.ceil(Math.max(14,p.maxHp*.075)*(g.tiered?difficultyDamage(g):g.hard?1.2:1)*combatBonuses(p).defense*((p.shield>0&&(!balanced(p)||!p.shieldRecovery))?.25:1)));p.hp=Math.max(0,p.hp-dmg);p.inv=.7;p.hurtTime=.16;g.fx.push({kind:'hurt',x:p.x,y:p.y-20,radius:0,ttl:.7,owner:p.id,text:'−'+dmg});
  }}
  if(!p.hp){if(!g.partyKit||!g.players.some(q=>q.hp>0))g.phase='lost';return;}
 }
 if(!room.claimed&&mechanismReady(room)&&Math.hypot(p.x-room.object.x,p.y-room.object.y)<42){
  room.claimed=true;
  if(room.type==='sanctuary'){for(const q of g.partyKit?g.players.filter(q=>!q.disconnected&&q.hp>0):[p])applyBlessing(q,room.route);if(room.training&&g.variation&&!g.variation.perk)g.variation.perk=room.training;g.fx.push({kind:'blessing',route:room.route,x:p.x,y:p.y,radius:36,ttl:1.45,owner:p.id,text:'取得 '+room.name+' 祝福'});}
  else{
   const rarity=room.graphVault?3:room.type==='trap'?2:1,materials=p.profile.materials,potions=p.potions;
   p.profile.materials+=room.graphVault?(g.hard?48:32):(g.hard?24:14);const item=drop(p,g,rarity,p.x,p.y);p.potions=Math.min(3,p.potions+1);
   // Keep the actual reward visible even when a full inventory converts the item.
   if(g.partyKit)for(const q of g.players.filter(q=>q!==p&&!q.disconnected)){q.profile.materials+=room.graphVault?(g.hard?48:32):(g.hard?24:14);drop(q,g,rarity,q.x,q.y);q.potions=Math.min(3,q.potions+1);}
   room.rewardText='鍛造石 +'+(p.profile.materials-materials)+' · '+(item?rarities[item.rarity]+'裝備':'裝備已轉換')+(p.potions>potions?' · 藥水 +'+(p.potions-potions):'');
  }
  let x=480,y=145;if(Math.hypot(p.x-x,p.y-y)<130)x=p.x<480?750:210;
  if(!g.graph||g.detour)g.portal=placeNewGate({x,y,radius:46,kind:'battle'},g.players,g.walls);
 }
}
// Dodge is a time-based ground slide, not a teleport. Keep the original
// distance/cooldown and invulnerability; motion is integrated in simulation.
export const DODGE_DURATION=.32;
export const DODGE_DISTANCE=118;
const dodgeCurve=t=>t+.15*Math.sin(Math.PI*t);
function beginDodge(g,p,dx,dy,bonus){
 if(p.dodge||(p.chargeMotion&&!chargeCancelable(p))||p.cooldowns.dash>0||p.hp<=0)return false;
 // The swordsman may abandon a charge for survival. Cost and cooldown remain;
 // no landing strike or post-charge shield is awarded for the cancelled motion.
 if(chargeCancelable(p))p.chargeMotion=null;
 const [mx,my]=unit(dx||dy?dx:Math.cos(p.facing),dx||dy?dy:Math.sin(p.facing));
 p.cast=null;p.pose=null;p.lanceParry=null;if(g.expedition||g.party)beginTimedDodge(p);p.foxDodgeOrigin=p.job==='fox'?{x:p.x,y:p.y,ttl:.50,rewarded:false}:null;p.dodge={dx:mx,dy:my,elapsed:0,duration:DODGE_DURATION,trailAt:-1};p.facing=Math.atan2(my,mx);
 if(g.phase==='playing'&&activeRelic(p)==='cat_shadow')queueRelicEffect(p,{kind:'moonBlade',visual:'moonStep',x:p.x,y:p.y,r:72,delay:.35,damage:36,scale:.4,shadow:true,facing:p.facing});
 afterTalentDodge(g,p);p.cooldowns.dash=dashCooldown(g,p,bonus);p.inv=Math.max(p.inv,DODGE_DURATION+.04);
 g.fx.push({kind:'dodgeStart',x:p.x,y:p.y,radius:0,ttl:.10,owner:p.id});
 return true;
}
function advanceDodge(g,p,dt){
 const roll=p.dodge;if(!roll)return false;
 const before=roll.elapsed/roll.duration,elapsed=Math.min(roll.duration,roll.elapsed+dt),after=elapsed/roll.duration;
 const distance=(roll.distance||DODGE_DISTANCE)*(dodgeCurve(after)-dodgeCurve(before)),x=p.x,y=p.y;
 moveOnFloor(p,roll.dx*distance,roll.dy*distance,g.walls,14);p.walk=0;roll.elapsed=elapsed;
 if(Math.hypot(p.x-x,p.y-y)>.5&&(elapsed-roll.trailAt>=.035||after===1)){
  g.fx.push({kind:'dodgeTrail',x,y,fromX:x,fromY:y,toX:p.x,toY:p.y,dirX:roll.dx,dirY:roll.dy,ttl:.20,owner:p.id,...(roll.style?{style:roll.style}:{})});roll.trailAt=elapsed;
 }
 if(after>=1-1e-8){p.dodge=null;if(roll.style==='foxFoldOut'&&p.foxFold){p.foxFold.until=g.time+p.foxFold.window;} }
 return true;
}
export const FOX_POWER_MAX=100;
export function foxGain(p,amount){if(p.job==='fox'&&p.foxRelease<=0)p.foxPower=clamp((p.foxPower||0)+amount*(p.profile.specialty==='nine_seer'?1.25:1),0,FOX_POWER_MAX);}
export function foxReleaseDuration(p,rank=p.profile.upgrades[3]){return 9+skillUpgradeStats(rank,versionOf(p)).damagePercent/32+(p.profile.specialty==='moonveil'?1:p.profile.specialty==='nine_seer'?1.5:0)+talentValue(p,'f_guard')+(evolutionFor(p,3)?.mods?.guard||0);}
function foxDodgeReward(p){const d=p.foxDodgeOrigin;if(p.job==='fox'&&d?.ttl>0&&!d.rewarded){d.rewarded=true;foxGain(p,14);}}
function stepPassage(g,seconds){
 if(g.specialQuest?.dialogue)return g;
 const dt=clamp(num(seconds),0,.1);if(g.graph||g.partyKit||g.specialQuest)g.time+=dt;g.fx=g.fx.filter(f=>(f.ttl-=dt)>0);
 for(const p of g.players){if(p.hp<=0||p.disconnected)continue;const input=inputMap(g).get(p.id)||{dx:0,dy:0,actions:[]};const bonus=combatBonuses(p),speed=settings[p.job][2]*(p.profile.specialty==='ranger'?1.12:1)*(1+bonus.speed)*fenrirModifiers(p).speed;
  fenrirTick(p,dt);tickDefense(p,dt);if(p.warriorRally){p.warriorRally.ttl-=dt;if(p.warriorRally.ttl<=0)p.warriorRally=null;}if(p.lanceParry){p.lanceParry.left-=dt;if(p.lanceParry.left<=0)p.lanceParry=null;}for(const k of Object.keys(p.cooldowns))p.cooldowns[k]=Math.max(0,p.cooldowns[k]-dt*(k==='attack'&&p.bloomPollen>0?.72:1));p.foxRelease=Math.max(0,(p.foxRelease||0)-dt);if(p.foxDodgeOrigin)p.foxDodgeOrigin.ttl-=dt;p.inv=Math.max(0,p.inv-dt);p.shield=Math.max(0,p.shield-dt);p.hurtTime=Math.max(0,(p.hurtTime||0)-dt);
  const [dx,dy]=unit(input.dx,input.dy),mag=Math.min(1,Math.hypot(input.dx,input.dy)),actions=input.actions.splice(0);
  if(g.partyKit&&rescueInput(g,p,actions,mag,(kind,x,y,radius,owner,extra)=>g.fx.push({kind,x,y,radius,owner,...extra})))continue;
  const dodgeInput=actions.find(a=>a.action==='dash');if(dodgeInput&&!p.amberFrozen)beginDodge(g,p,dx||dy?dx:dodgeInput.dirX||0,dx||dy?dy:dodgeInput.dirY||0,bonus);
  if(!advanceDodge(g,p,dt)){p.walk=mag;moveOnFloor(p,dx*mag*speed*dt,dy*mag*speed*dt,g.walls,14);if(dx||dy)p.facing=Math.atan2(dy,dx);}
  for(const action of actions)if(action.action==='potion'&&p.potions>0&&p.hp<p.maxHp){p.potions--;p.hp=Math.min(p.maxHp,p.hp+Math.ceil(p.maxHp*(rule(g).potion||.42)));}
  if(p.job==='summoner')tickSummons(g,p,dt,{tv:talentValue,combat:false});if(g.specialQuest){ricePassage(g,p);break;}collectChest(g,p);if(g.partyKit)continue;if(g.phase==='explore')exploreRoom(g,p,dt);tickEscort(g,p,dt);if(g.phase==='lost'||g.phase==='playing')break;
  if(g.phase==='passage'&&inspectDiscovery(g,p,dt))break;
  if(g.graph&&!g.detour&&graphExplore(g,p,dt))break;
  const branch=g.portals.find(gate=>gateCanEnter(gate,g.players)&&Math.hypot(p.x-gate.x,p.y-gate.y)<gate.radius);if(branch){enterBranch(g,p,branch.route);break;}
  const gate=g.portal;if(gate&&gateCanEnter(gate,g.players)&&Math.hypot(p.x-gate.x,p.y-gate.y)<gate.radius){g.portal=null;g.fx=[];inputMap(g).delete(p.id);if(gate.kind==='victory'){p.dodge=null;g.phase='won';}else if(gate.kind==='corridor')enterCorridor(g,p);else if(gate.kind==='battle')startBattle(g,p);else if(gate.kind==='return')returnDiscovery(g,p);else if(gate.kind==='endgame')spawnEndgame(g,p);break;}
 }
 if(g.partyKit){
  const flash=(kind,x,y,radius,owner,extra={})=>g.fx.push({kind,x,y,radius,owner,...extra,ttl:extra.ttl||.6});markDowned(g,id=>inputMap(g).delete(id),flash);tickRescues(g,dt,id=>inputMap(g).delete(id),flash);
  const live=g.players.filter(p=>p.hp>0&&!p.disconnected);if(!live.length)return g;
  const nearest=(points)=>{const ps=points.filter(Boolean);return live.slice().sort((a,b)=>Math.min(...ps.map(q=>Math.hypot(a.x-q.x,a.y-q.y)))-Math.min(...ps.map(q=>Math.hypot(b.x-q.x,b.y-q.y))))[0]||live[0];};
  const room=g.room,before=g.room;
  // The shared timer progresses once, not once per connected player.
  if(g.phase==='explore'){const member=nearest([room?.object,room?.npc,...(room?.options||[]),...(room?.rest?.options||[]),room?.tablet,room?.console]);exploreRoom(g,member,dt);if(g.room!==before||g.phase==='playing'){relocateParty(g,member);return g;}}
  const escort=activeEscort(g),escortLeader=escort?nearest([escort.npc,escort.safe]):live[0];tickEscort(g,escortLeader,dt);
  if(g.phase==='lost'||g.phase==='playing')return g;
  if(g.phase==='passage'&&g.discovery&&!g.detour){const member=nearest([g.discovery]);if(partyGateReady(g,{x:g.discovery.x,y:g.discovery.y})&&inspectDiscovery(g,member,dt)){relocateParty(g,member);return g;}}
  if(g.graph&&!g.detour){const member=nearest([...(g.graph.gates||[]),...(g.graph.runeObjects||[]),g.graph.eventClue,g.graph.crack]);if(graphExplore(g,member,dt))return g;}
  const branch=g.portals.find(gate=>gateCanEnter(gate,g.players)&&partyGateReady(g,gate)&&live.some(p=>nearby(p,gate,gate.radius)));
  if(branch){const member=nearest([branch]);if(enterBranch(g,member,branch.route))relocateParty(g,member);return g;}
  const gate=g.portal;if(gate&&gateCanEnter(gate,g.players)&&partyGateReady(g,gate)&&live.some(p=>nearby(p,gate,gate.radius))){const member=nearest([gate]);g.portal=null;g.fx=[];for(const p of g.players)inputMap(g).delete(p.id);if(gate.kind==='victory')g.phase='won';else if(gate.kind==='corridor')enterCorridor(g,member);else if(gate.kind==='battle')startBattle(g,member);else if(gate.kind==='return')returnDiscovery(g,member);if(gate.kind!=='victory')relocateParty(g,member);}
 }
 return g;
}
export function step(g,seconds){
 v3ExpireWalls(g);
 if(g.phase!=='playing'||g.partyLobby)for(const p of g.players){p.basicCharge=null;p.chargeBat=null;p.flowerChargeOrb=null;p.foxFold=null;p.foxFoldReturning=null;p.foxClone=null;p.mageWardUntil=0;}
 if(g.phase==='passage'||g.phase==='explore')return stepPassage(g,seconds);
 if(g.phase!=='playing'||!g.players.length||g.partyLobby||g.fenrirIntro)return g;
 let dt=clamp(num(seconds),0,.1);g.time+=dt;g.fx=g.fx.filter(f=>(f.ttl-=dt)>0);
 if(g.fenrirBossPreview&&g.party)updateTrialAI(g,{input:setInput,wait:actionWait,runtime:skillRuntime,reach:basicAttackInfo,basicTarget:autoBasicTarget});
 if(g.wave===0){if(g.tiered&&(g.partyKit?g.players.some(p=>!stageAvailable(p.profile,g.stage,g.difficulty)):!stageAvailable(g.players[0].profile,g.stage,g.difficulty,g.rosterAccess))){g.phase='lost';return g;}if(g.endgameMode){if(!endgameAvailable(g.players[0].profile,g.endgameMode)){g.phase='lost';return g;}spawnEndgame(g,g.players[0]);}else spawn(g);}
 if(g.stage==='temple')for(const e of g.enemies)if(e.hp>0&&isMoonKnight(g,e))allocateMoonKnight(e,{preserveHp:!!g.endgameMode});
 if(g.stage==='marsh')for(const e of g.enemies)if(e.hp>0&&mushroomBoss(g.stage,e))allocateMushroomBudget(e,{preserveRemaining:!!g.endgameMode});
 // Legacy challenge snapshots can carry the obsolete generic crystal attacks.
 // Cancel only that windup, keeping the current HP and already-valid V3 events.
 if(g.endgameMode&&g.stage==='ruins')for(const e of g.enemies)if(e.hp>0&&isCrystalBoss(g,e)&&e.telegraph&&!crystalPattern(e.telegraph.pattern)){delete e.telegraph;e.cd=Math.max(.85,e.cd||0);}
 // Visual linger only: hit resolution remains synchronous to the original
 // simulation event; longer painted frames improve readability at 30 fps.
 const linger={slash:.42,spin:.68,charge:.60,break:.62,fire:.70,ice:.70,lightning:.65,guard:.56,rain:.70,trap:.58,foxfire:.50,foxOrbit:.58,foxClone:.66,foxCharm:.72,foxRelease:.88,moonBlade:.48,moonStep:.57,moonField:.54,moonBurst:.85,vineBolt:.42,healBloom:.7,bloomField:.55,bloomBurst:.8,enemy:.60};
 const flash=(kind,x,y,radius,owner,extra={})=>{const ttl=Math.max(extra.ttl??.33,linger[kind]||0);const caster=g.players.find(p=>p.id===owner&&p.job==='fenrir');g.fx.push({kind,x,y,radius,owner,...(caster?{wolfCast:wolfForm(caster)}:{}),...extra,ttl,visualDuration:ttl});};
 const move=(o,x,y)=>moveOnFloor(o,x,y,g.walls,isRoseDragon(g.stage,o)?ROSE_DRAGON.body:o.kind==='boss'?26:o.kind?16:14);
 function absorbAmber(e,amount){const absorbed=c5ArmorHit(e,amount)??chapter4ArmorHit(e,amount)??amberShieldHit(e,amount);if(absorbed===null)return false;if(absorbed>0){e.hit=.18;flash('damage',e.x,e.y-28,0,e.id,{ttl:.55,text:'護盾 −'+absorbed,target:e.id});}return true;}
 // Guarding is an actual zero-damage contact, not a hidden target or a
 // minimum-one hit. Consume the attack normally but never grant on-hit procs.
 function blockFenrirGuard(e,owner=e.id){
  if(!fenrirGuardActive(e))return false;
  if(!g.fx.some(f=>f.fenrirBlocked&&f.target===e.id&&f.ttl>.22))flash('combo',e.x,e.y-32,0,owner,{ttl:.65,text:'攻擊無效',target:e.id,fenrirBlocked:true});
  return true;
 }
 function hit(e,p,dmg,kind='attack',statScale=1,source=p){if(e.hp<=0||chapter4Hidden(e)||c5Hidden(e)||e.fenrirForm==='transform'||fenrirBossHidden(e)||e.awakenTime>0||e.ritual||mushroomAirborne(e)||kingHidden(e)||venomHidden(e))return;if(blockFenrirGuard(e,p.id))return;if(c7GuardHit(e,p)){if(!g.fx.some(f=>f.c7Guarded&&f.target===e.id&&f.ttl>.2))flash('combo',e.x,e.y-30,0,p.id,{ttl:.55,text:'正面格擋',target:e.id,c7Guarded:true});return;}const damageType=fenrirDamageType(p);const nativeFrozen=e.frozen>0;if(fenrirFrostResists(e,damageType)&&!g.fx.some(f=>f.fenrirResisted&&f.target===e.id&&f.ttl>.15))flash('combo',e.x,e.y-32,0,p.id,{ttl:.60,text:damageType==='physical'?'霜甲・抗物理':'霜甲・抗魔法',target:e.id,fenrirResisted:true});if(fenrirReactiveDodging(e)||kind!=='talent'&&tryFenrirReactiveDodge(e,p)){if(!g.fx.some(f=>f.fenrirEvaded&&f.target===e.id&&f.ttl>.22))flash('combo',e.x,e.y-25,0,p.id,{ttl:.65,text:'閃避',target:e.id,fenrirEvaded:true});return;}if(kind==='foxDoubleHit'||kind==='batChargeHit'||kind==='foxChargeBurst'){const before=e.hp,amount=Math.max(1,Math.round(dmg*guardMultiplier(g,e,kind)*openingMultiplier(e)*fenrirDefenseMultiplier(e,damageType)*c5Defense(e,damageType)*c5ElementFactor(g.stage,e,effectiveHitElement(p,kind,source))));if(absorbAmber(e,amount))return;e.hp=Math.min(e.hp,Math.max(bossHpFloor(g,e),e.hp-amount));e.hit=.18;recordTrainingDamage(g,kind,before-e.hp,false);damageThreat(g,e,p,before-e.hp);const status=applyNativeStatus(g,p,e,kind,before-e.hp,source,{damageType});if(status)flash('combo',e.x,e.y-35,0,p.id,{ttl:.55,text:status,target:e.id});flash('damage',e.x,e.y-20,0,p.id,{ttl:.5,text:String(before-e.hp),element:effectiveHitElement(p,kind,source)});return;}const bonuses=combatBonuses(p),spec=p.profile.specialty;let boosted=dmg*(e.armor>0?1.25:1)*(e.kind==='boss'&&e.foxVulnerable>0?1.25:1)+(kind==='lightning'&&e.frozen>0?(spec==='storm'?54:24):0);
 if(spec==='vanguard'&&kind==='attack')boosted*=1.20;if(spec==='vanguard'&&kind==='charge')boosted*=1.30;if(spec==='seal_saint'&&kind==='charge')boosted*=1.15;if(spec==='pyromancer'&&kind==='fire')boosted*=1.40;if(spec==='foxfire'&&['fire','foxOrbit','foxClone'].includes(kind))boosted*=1.25;if(spec==='marksman'&&kind==='triple')boosted*=1.25;if(spec==='moonblade'&&['moonBlade','moonStep'].includes(kind))boosted*=1.25;if(spec==='thornwarden'&&['vineBolt','bloomBurst'].includes(kind))boosted*=1.25;if(spec==='fen_ravager'&&['fenrirClaw','fenrirPounce'].includes(kind))boosted*=1.15;
 const talentDamage=kind==='attack'?basicTalentPercent(p):kind==='vineBolt'?talentValue(p,'b_thorn'):kind==='bloomBurst'?talentValue(p,'b_burstdmg'):kind==='moonBlade'?talentValue(p,'c_blade'):kind==='moonBurst'?talentValue(p,'c_burst'):kind==='spin'?talentValue(p,'w_whirl'):['charge','break'].includes(kind)?talentValue(p,'w_breaker'):['fire','foxOrbit'].includes(kind)?talentValue(p,'m_fire')+talentValue(p,'f_fire'):kind==='rain'?talentValue(p,'a_rain'):kind==='fenrirClaw'?talentValue(p,'fn_claw'):kind==='fenrirPounce'?talentValue(p,'fn_pouncedmg'):kind==='fenrirBite'?talentValue(p,'fn_bite'):0;boosted*=1+talentDamage/100;if(kind==='lightning'&&e.frozen>0)boosted+=talentValue(p,'m_storm');
 const critRate=Math.min(balanced(p)?LIMITS.crit:.60,bonuses.crit+waterCrit(p,e,kind,g.time,talentValue));const crit=critRate>0&&Math.random()<critRate;
 const specBonus=kind==='attack'&&spec==='vanguard'?.20:kind==='charge'&&spec==='vanguard'?.30:kind==='charge'&&spec==='seal_saint'?.15:kind==='fire'&&spec==='pyromancer'?.40:spec==='foxfire'&&['fire','foxOrbit','foxClone'].includes(kind)?.25:kind==='triple'&&spec==='marksman'?.25:spec==='moonblade'&&['moonBlade','moonStep'].includes(kind)?.25:spec==='thornwarden'&&['vineBolt','bloomBurst'].includes(kind)?.25:0;
 const flat=kind==='lightning'&&e.frozen>0?(spec==='storm'?54:24)+talentValue(p,'m_storm'):0;
 const v2=(dmg+flat)*growth(effectiveLevel(p))*(1+weaponFactor(p)*Math.max(0,statScale))*attackMultiplier(g,p,e,kind,1+specBonus+talentDamage/100)*(e.armor>0||e.kind==='boss'&&e.foxVulnerable>0?1.15:1)*(crit?1.5:1);
 const value=Math.round(balanced(p)?v2:(boosted+((p.profile.level-1)*2+stat(p,'weapon'))*statScale)*bonuses.damage*conditionalGearDamage(p,e,kind)*treasureDamage(p,e,kind)*(rule(g).damage||1)*(crit?1.5:1));const derived=!!(p.gearKit&&source?.derived)||!!source?.chargeSecondary,linkPlan=derived?null:evaluatePartyLink(g,p,e,kind,source);let extra=derived?0:talentFlatHit(p,e,kind,crit,g.time)+kitPreHit(g,p,e,kind,flash)+(linkPlan?.extra||0);if(warriorKitEnabled(p)&&kind==='spin'&&e.warriorWoundOwner===p.id&&e.warriorWoundUntil>g.time&&e.warriorWoundBroken&&e.armor>0){e.warriorWoundUntil=0;e.warriorWoundBroken=false;extra+=Math.min(18,6+talentValue(p,'w_kit_wound')+(talentValue(p,'w_kit_blade')?6:0));flash(talentValue(p,'w_kit_blade')?'warriorCleave':'combo',e.x,e.y,52,p.id,{ttl:.7,text:talentValue(p,'w_kit_blade')?'裂風斬':'裂傷連攜',facing:p.facing});}if(g.expedition&&!source?.chargeSecondary){const c=activeCard(p,'weapon');if(kind==='attack'&&['wolf','temple_boss','lava_lizard','volcano_boss','frost_wolf','thornling','poisoncap','root_wolf'].includes(c)&&!p.procs.bleed){e.dot=Math.max(e.dot||0,c==='wolf'?9:c==='lava_lizard'?13:c==='volcano_boss'?22:c==='frost_wolf'?18:c==='thornling'?20:c==='poisoncap'?24:c==='root_wolf'?26:16);if(c==='frost_wolf')e.slow=Math.max(e.slow||0,1.5);e.dotUntil=3;e.dotTick=.8;if(g.fenrirBossPreview)e.trialDotOwner=p.id;p.procs.bleed=5;}if(crit&&['phantom','ruins_boss','castle_boss','shadowbat','astral_boss','toxin_boss','rose_boss'].includes(c)&&!p.procs.burst){extra+=c==='phantom'?24:c==='castle_boss'?62:c==='shadowbat'?35:c==='astral_boss'?74:c==='toxin_boss'?85:c==='rose_boss'?105:44;p.procs.burst=4;flash('combo',e.x,e.y,38,p.id,{ttl:.65,text:'卡片連擊'});}}if(balanced(p))extra=Math.min(extra,Math.max(8,value*.40));const hpBefore=e.hp,actual=Math.max(1,Math.round((value+extra)*guardMultiplier(g,e,kind)*openingMultiplier(e)*waterVulnerability(e,g.time)*fenrirDefenseMultiplier(e,damageType)*c5Defense(e,damageType)*c5ElementFactor(g.stage,e,effectiveHitElement(p,kind,source))));if(absorbAmber(e,actual))return;e.hp=Math.min(e.hp,Math.max(bossHpFloor(g,e),e.hp-actual));e.hit=.18;recordTrainingDamage(g,kind,hpBefore-e.hp,crit);damageThreat(g,e,p,hpBefore-e.hp);if(p.job==='summoner'&&kind==='attack'&&e.hp<hpBefore)markDream(p,e,talentValue);if((g.expedition||g.party)&&e.hp<hpBefore){
  if(!derived)foxGain(p,kind==='attack'?7:4);const wolfHeal=source?.fenrirCharge?0:fenrirDirectHit(p,g.time,kind,talentValue);if(wolfHeal>0){recordTrainingHealing(g,wolfHeal);trialStat(g,p.id,'healing',wolfHeal);flash('heal',p.x,p.y-22,22,p.id,{ttl:.55,text:'獵狼回血 +'+wolfHeal});}if(kind==='fenrirPounce'&&e.kind!=='boss'&&!e.ritualAnchor&&!e.awakenTime&&!e.interruptLock){e.stagger=Math.max(e.stagger||0,.22);interruptWindup(e,'fenrirPounce');}if(['break','charge','ice','moonStep','foxCharm','bloomBurst'].includes(kind))interruptEnemyTactic(g,e);if(interruptWindup(e,kind))flash('combo',e.x,e.y-35,0,p.id,{ttl:.65,text:'攻擊中斷'});
  if(p.job==='cat'&&!source?.catCharge&&['attack','moonBlade','moonStep','moonField'].includes(kind)){addMoonMarks(e,p,kind==='moonStep'?2+talentValue(p,'c_stepmark'):kind==='moonBlade'&&p.profile.evolutions[0]==='cat_double'?2:1,moonMarkCap(p),9);}const [kx,ky]=unit(e.x-source.x,e.y-source.y),heavy=crit||['spin','charge','break','fire','lightning','rain','moonStep','moonBurst','fenrirClaw','fenrirPounce','fenrirBite'].includes(kind),push=kind===FENRIR_TORNADO_TYPE||e.trainingDummy||e.kind==='boss'||e.c8PartFrame!==undefined||(e.kind==='treantFlower'||e.bloomOwner||e.venomRush||e.venomOrder)?0:e.ritualAnchor?0:e.kind==='sentry'?3:kind==='attack'&&['warrior','cat','fenrir'].includes(p.job)?3:heavy?17:7;
  if(push){e.recoil={dx:kx,dy:ky,left:push,time:.12};e.stagger=Math.max(e.stagger||0,e.kind==='sentry'?.025:heavy?.10:.035);}
  flash('hitSpark',e.x,e.y-9,crit?29:heavy?21:13,p.id,{ttl:.20,heavy,crit,kindOfHit:kind,dirX:kx,dirY:ky});
  if(!derived){const beforeGearHeal=p.hp;triggerGearHit(p,kind,flash);recordTrainingHealing(g,p.hp-beforeGearHeal);trialStat(g,p.id,'healing',p.hp-beforeGearHeal);treasureOnHit(p,e,kind,flash);const dotBefore=e.dot,dotUntilBefore=e.dotUntil;afterTalentHit(g,p,e,kind,crit,hit,flash);if(g.fenrirBossPreview&&(e.dot!==dotBefore||e.dotUntil!==dotUntilBefore)&&e.dotUntil>0)e.trialDotOwner=p.id;kitAfterHit(g,p,e,kind,flash,hit);variantOnHit(p,kind);commitPartyHit(g,p,e,kind,source,linkPlan,flash);}
 }if(kind==='vineBolt'&&e.hp<hpBefore){e.slow=Math.max(e.slow||0,1.5+talentValue(p,'b_root'));const bleed=talentValue(p,'b_poison');if(bleed){e.dot=Math.max(e.dot||0,bleed);e.dotUntil=Math.max(e.dotUntil||0,3);e.dotTick=.8;if(g.fenrirBossPreview)e.trialDotOwner=p.id;}if(talentValue(p,'b_burstreset')&&!p.procs.flowerBurst){const key=kitAction(p,'bloomBurst');if(key)p.cooldowns[key]=Math.max(0,p.cooldowns[key]-talentValue(p,'b_burstreset'));p.procs.flowerBurst=1.2;}}
 if(e.hp<hpBefore){waterOnHit(g,p,e,kind,source,talentValue);if(!derived)waterLink(g,p,e,kind,talentValue,hit,flash);}
 const runeSkillIndex=kind==='attack'?-1:skillCatalog(p.job).findIndex(s=>s.kind===kind);const nativeExistingDot=!!(source.existingDot||runeSkillIndex>=0&&evolutionUnlocked(p.profile,p.job,runeSkillIndex)&&evolutionFor(p,runeSkillIndex)?.mods?.dot);const status=applyNativeStatus(g,p,e,kind,hpBefore-e.hp,source,{damageType,derived,existingDot:nativeExistingDot,combo:extra>0||nativeFrozen&&(kind==='lightning'||kind==='fire'&&!e.frozen)||kind==='fire'&&p.profile.evolutions?.[0]==='inferno'||kind==='foxOrbit'&&p.profile.evolutions?.[0]==='fox_embers',chain:kind==='lightning'&&(talentValue(p,'m_chain')>0||p.profile.evolutions?.[2]==='chain')});if(status)flash('combo',e.x,e.y-35,0,p.id,{ttl:.55,text:status,target:e.id});
 if(kind==='lightning'&&e.frozen>0){e.frozen=0;if(p.classKit&&!g.fx.some(f=>f.kind==='mageFrostStorm'&&f.owner===p.id&&f.target===e.id&&f.ttl===f.visualDuration))flash('mageIceLightning',e.x,e.y,55,p.id,{ttl:.68,target:e.id});flash('combo',e.x,e.y,38,p.id,{ttl:.85,text:'冰雷連攜!'})}flash('damage',e.x+((e.pattern||0)%3-1)*4,e.y-20,0,p.id,{ttl:.7,crit,target:e.id,element:effectiveHitElement(p,kind,source),text:crit?'爆擊 '+(hpBefore-e.hp):String(hpBefore-e.hp)});}
 const livingTargets=(x,y,r)=>g.enemies.filter(e=>e.hp>0&&!mushroomAirborne(e)&&!kingHidden(e)&&!venomHidden(e)&&!fenrirBossHidden(e)&&!chapter4Hidden(e)&&!c5Hidden(e)&&c8HitPoints(e).some(v=>Math.hypot(v.x-x,v.y-y)<r+roseHitAssist(g.stage,e)+(e.ritualAnchor?CORE_HIT_ASSIST:0)&&sight(x,y,v.x,v.y,g.walls)));
 function healFactor(p){return p.profile.specialty==='bloomkeeper'?1.10:p.profile.specialty==='verdant_saint'?1.15:1;}
 function lowestAlly(p,range=280){
  const allies=g.players.filter(q=>q.hp>0&&Math.hypot(q.x-p.x,q.y-p.y)<=range&&sight(p.x,p.y,q.x,q.y,g.walls));
  return allies.sort((a,b)=>a.hp/a.maxHp-b.hp/b.maxHp||Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))[0]||p;
 }
 function aimedAlly(p,point,range=280){const q=g.players.filter(q=>q.hp>0&&Math.hypot(q.x-p.x,q.y-p.y)<=range&&Math.hypot(q.x-point.x,q.y-point.y)<=80&&sight(p.x,p.y,q.x,q.y,g.walls)).sort((a,b)=>Math.hypot(a.x-point.x,a.y-point.y)-Math.hypot(b.x-point.x,b.y-point.y))[0];return q||lowestAlly(p,range);}
 function waterHeal(p,q,ratio){const prev=q.hp;q.hp=Math.min(q.maxHp,q.hp+Math.max(1,Math.round(q.maxHp*Math.min(.15,ratio))));const amount=q.hp-prev;if(amount>0){recordTrainingHealing(g,amount);healingThreat(g,p,q,amount);trialStat(g,p.id,'healing',amount);flash('heal',q.x,q.y,28,p.id,{ttl:.7,text:'清蓮 +'+amount,target:q.id});}}
 function healTeam(p,x,y,r,fraction,kind){
  let count=0;
  for(const q of g.players){if(q.hp<=0||Math.hypot(q.x-x,q.y-y)>r||!sight(x,y,q.x,q.y,g.walls))continue;
   let ratio=fraction*healFactor(p)*healingGearFactor(p)*treasureHealing(p);
   if(kind==='healBloom'&&q.hp/q.maxHp<.35)ratio+=talentValue(p,'b_emergency')/100;
   if(kind==='healBloom'&&activeRelic(p)==='flower_mercy')ratio*=1.15;
   if(kind==='bloomField'&&activeRelic(p)==='flower_seed')ratio+=.015;
   if(balanced(p))ratio=Math.min(LIMITS.healPulse,ratio);
   if(kind==='bloomBurst'&&activeRelic(p)==='flower_haven')q.shield=Math.max(q.shield||0,1);
   const before=q.hp;q.hp=Math.min(q.maxHp,q.hp+Math.max(1,Math.round(q.maxHp*ratio)));
   if(q.hp>before){count++;recordTrainingHealing(g,q.hp-before);healingThreat(g,p,q,q.hp-before);partyHealLink(g,p,q,q.hp-before,flash);flash('heal',q.x,q.y,28,p.id,{ttl:.7,text:'花神 +'+(q.hp-before)});if(kind==='healBloom'&&talentValue(p,'b_guardheal'))q.shield=Math.max(q.shield,talentValue(p,'b_guardheal'));}
   if(kind==='bloomField'){refundMp(q,talentValue(p,'b_fieldmp'));q.shield=Math.max(q.shield,talentValue(p,'b_fieldguard'));}
  }
  if(count&&kind==='healBloom')refundMp(p,talentValue(p,'b_manaheal'));
  return count;
 }
 function pose(p,kind,duration,windup=.05){p.pose={kind,duration,left:duration,windup,facing:p.facing};}
 function echo(p,kind,x,y,r,damage,delay,extra={}){return queueRelicEffect(p,{kind,visual:kind,x,y,r,damage,delay,scale:.25,...extra});}
 function tickRelics(p){
  for(const a of p.relicEffects){
   a.delay-=dt;if(a.delay>0)continue;
   for(const e of livingTargets(a.x,a.y,a.r)){hit(e,p,a.damage,a.kind,a.scale??.25,{...a,derived:true});if(a.field&&!fenrirGuardActive(e)&&!fenrirReactiveDodging(e))e.slow=Math.max(e.slow||0,1.2);}
   flash(a.visual,a.x,a.y,a.r,p.id,{ttl:.5,impact:true,relic:true,facing:a.facing});
   if(a.ticks>1){a.ticks--;a.delay=1;}else a.done=true;
  }
  p.relicEffects=p.relicEffects.filter(a=>!a.done);
  for(const a of p.talentEffects||[]){a.delay-=dt;if(a.delay>0)continue;for(const e of livingTargets(a.x,a.y,a.r)){hit(e,p,a.damage,'talent',0,a);if(a.slow&&!fenrirGuardActive(e)&&!fenrirReactiveDodging(e))e.slow=Math.max(e.slow||0,a.slow);}flash(a.visual,a.x,a.y,a.r,p.id,{ttl:.5,impact:true});if(a.ticks>1){a.ticks--;a.delay=1;}else a.done=true;}p.talentEffects=(p.talentEffects||[]).filter(a=>!a.done);
 }
 function launch(p,c){
  const sx=p.x,sy=p.y,angle=Math.atan2(c.ay,c.ax),type=c.type;
  if(type==='melee'){
   const targets=g.enemies.filter(e=>{return e.hp>0&&!mushroomAirborne(e)&&!kingHidden(e)&&!venomHidden(e)&&!fenrirBossHidden(e)&&!chapter4Hidden(e)&&!c5Hidden(e)&&c8HitPoints(e).some(v=>{const x=v.x-p.x,y=v.y-p.y;return x*c.ax+y*c.ay>=-WR.basicBack&&Math.hypot(x,y)<=c.radius+roseHitAssist(g.stage,e)+(e.ritualAnchor?CORE_HIT_ASSIST:0)&&Math.abs(x*c.ay-y*c.ax)<WR.basicHalfWidth+roseHitAssist(g.stage,e)+(e.ritualAnchor?CORE_HIT_ASSIST:0)&&sight(p.x,p.y,v.x,v.y,g.walls)});}).slice(0,4);
   const before=targets.map(e=>e.hp),finisher=isFenrir(p)&&p.meleeChain===2&&p.meleeChainUntil>=g.time;for(const e of targets)hit(e,p,c.damage*(finisher?1.22+talentValue(p,'fn_combo')/100:1),'attack');const chain=nextMeleeChain(p,g.time,targets.some((e,i)=>e.hp<before[i]));if(p.pose)p.pose.chain=chain;flash('slash',p.x,p.y,c.radius,p.id,{job:p.job,facing:angle,ttl:.26,impact:true,chain});if(chain===3)flash('combo',p.x,p.y-44,0,p.id,{ttl:.58,text:isFenrir(p)?'三連獵爪':'三連斬'});return;
  }
  if(type==='rain'){const {x,y}=rainLanding({x:sx,y:sy},c,(x,y,r)=>blocked(x,y,g.walls,r));const split=variantActive(p,'rain_bind');g.projectiles.push({type:'rain',owner:p.id,x,y,radius:c.radius,delay:0,left:.28,damage:c.damage*(split?.5:1),mods:c.mods});if(split)g.projectiles.push({type:'rain',owner:p.id,x,y,radius:c.radius,delay:0,left:.73,damage:c.damage*.5,mods:{},noProc:true});flash('rainMark',x,y,c.radius,p.id,{ttl:.28});return;}
  const volley=type==='volley',five=volley&&activeRelic(p)==='five_wind',extraArrows=volley?talentValue(p,'a_morearrow'):0,count=volley?(five?5:3)+extraArrows:1;
  for(let j=0;j<count;j++){
   const a=angle+(volley?(j-(count-1)/2)*(five?.035:.018):0),dirX=Math.cos(a),dirY=Math.sin(a),speed=(type==='fire'?620:type==='bolt'?760:type==='moonBlade'?680:940)*(affixActive(p,'flow')?1.2:1);
   g.projectiles.push({type:volley?'arrow':type,owner:p.id,x:sx,y:sy,dx:dirX,dy:dirY,angle:a,speed,left:c.range,delay:volley?j*.065:0,radius:c.radius||0,damage:c.damage*((five?1.20:1)+extraArrows*.08)/count,statScale:1/count,kind:c.kind,mods:c.mods||{},pierce:type==='vineBolt'?Math.min(5,(c.mods?.pierce?3:1)+talentValue(p,'b_vinepierce')):c.mods?.pierce?3:Math.min(3,1+(type==='arrow'&&c.kind==='attack'?talentValue(p,'a_pierce'):0)),hitIds:[],fromX:sx,fromY:sy});
  }
  flash(type==='fire'?'fireLaunch':type==='bolt'?'boltLaunch':'arrowLaunch',sx,sy,12,p.id,{ttl:.15,facing:angle,skillKind:c.kind});
 }
 function impactProjectile(q,p,x,y){
  if(['fire','rain','foxfire'].includes(q.type)){
   const targets=livingTargets(x,y,q.radius).filter(e=>!q.splitChild||!q.hitIds.includes(e.id));for(const e of targets){hit(e,p,q.damage,q.noProc?'talent':q.kind||q.type,q.statScale??1,{x,y,derived:!!(q.noProc||q.splitChild),existingDot:!!q.mods?.dot});if(q.mods?.dot&&!fenrirGuardActive(e)&&!fenrirReactiveDodging(e)){e.dot=Math.max(e.dot||0,q.mods.dot);e.dotUntil=Math.max(e.dotUntil||0,q.mods.duration);e.dotTick=.8;if(g.fenrirBossPreview)e.trialDotOwner=p.id;}if(q.mods?.stun&&e.kind!=='boss'){e.frozen=Math.max(e.frozen,q.mods.stun);delete e.telegraph;}}
   flash(q.type,x,y,q.radius,p.id,{ttl:.42,impact:true,...(p.job==='archer'&&q.type==='rain'?{archerTint:archerVisualTint('rain',q.mods)}:{})});if(!q.noProc)afterTalentImpact(p,q.type,x,y,q.radius,targets.length);
   if(q.type==='fire'&&targets.length&&activeRelic(p)==='ember_echo')echo(p,'fire',x,y,q.radius*.82,q.damage*.40,.40);
   if(q.type==='foxfire'&&!q.splitChild&&targets.length&&activeRelic(p)==='fox_split'){
    const target=g.enemies.filter(e=>e.hp>0&&!venomHidden(e)&&!fenrirBossHidden(e)&&!chapter4Hidden(e)&&!c5Hidden(e)&&!targets.includes(e)&&Math.hypot(e.x-x,e.y-y)<=260&&sight(x,y,e.x,e.y,g.walls)).sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y))[0];
    if(target){const [dx,dy]=unit(target.x-x,target.y-y);g.projectiles.push({type:'foxfire',owner:p.id,x,y,dx,dy,target:target.id,speed:510,left:290,delay:.08,radius:q.radius*.70,damage:q.damage*.50,statScale:(q.statScale||.4)*.50,kind:'foxOrbit',mods:{},pierce:1,hitIds:targets.map(e=>e.id),splitChild:true});}
   }
  }
 }
 function updateProjectiles(){
  for(const q of g.projectiles){const p=g.players.find(a=>a.id===q.owner);if(!p||p.hp<=0){q.done=true;continue;}
   if(q.type===FENRIR_TORNADO_TYPE){
    tickFenrirTornado(q,dt,(x,y)=>x>=38&&x<=(g.arenaWidth||960)-38&&y>=38&&y<=602&&!blocked(x,y,g.walls,4),t=>{
     const targets=livingTargets(t.x,t.y,t.radius).sort((a,b)=>Math.hypot(a.x-t.x,a.y-t.y)-Math.hypot(b.x-t.x,b.y-t.y));
     for(const e of targets){if(!t.targetIds.includes(e.id)&&t.targetIds.length>=FENRIR_TORNADO.targets)continue;
      const before=e.hp;hit(e,p,t.damage,FENRIR_TORNADO_TYPE,.25,{x:t.x,y:t.y,chargeSecondary:true});
      if(e.hp>=before)continue;
      if(!t.targetIds.includes(e.id))t.targetIds.push(e.id);
      if(e.kind!=='boss'&&!e.ritualAnchor)e.slow=Math.max(e.slow||0,FENRIR_TORNADO.slow);
     }
    },t=>fenrirTornadoTarget(t,g.enemies,e=>sight(t.x,t.y,e.x,e.y,g.walls),e=>!chapter4Hidden(e)&&!c5Hidden(e)&&!fenrirBossHidden(e)&&e.fenrirForm!=='transform'&&!mushroomAirborne(e)&&!kingHidden(e)&&!venomHidden(e)&&!e.ritual));continue;
   }
   if(q.type==='rain'){q.left-=dt;if(q.left<=0){impactProjectile(q,p,q.x,q.y);q.done=true;}continue;}
   if(q.delay>0){q.delay-=dt;if(q.delay>0)continue;}
   if(q.type==='foxfire'){const target=g.enemies.find(e=>e.id===q.target&&e.hp>0&&!venomHidden(e)&&!fenrirBossHidden(e)&&!chapter4Hidden(e)&&!c5Hidden(e)&&sight(q.x,q.y,e.x,e.y,g.walls));if(target){[q.dx,q.dy]=unit(target.x-q.x,target.y-q.y);}}
   const distance=Math.min(q.left,q.speed*dt),steps=Math.max(1,Math.ceil(distance/9)),inc=distance/steps;
   const contactOrder=(q.type==='archerChargeArrow'||q.kind==='summonCommandBird'||p.job==='archer'&&q.type==='arrow'&&q.pierce>1)?[...g.enemies].sort((a,b)=>(a.x-b.x)*q.dx+(a.y-b.y)*q.dy):g.enemies;
   for(let j=0;j<steps&&!q.done;j++){
    const nx=q.x+q.dx*inc,ny=q.y+q.dy*inc;
    if(nx<38||nx>(g.arenaWidth||960)-38||ny<38||ny>602||blocked(nx,ny,g.walls,4)){impactProjectile(q,p,q.x,q.y);q.done=true;break;}
    q.x=nx;q.y=ny;q.left-=inc;
    for(const e of contactOrder){
     if(e.hp<=0||e.ritual||mushroomAirborne(e)||kingHidden(e)||venomHidden(e)||fenrirBossHidden(e)||q.hitIds.includes(e.id)||!c8HitPoints(e).some(v=>Math.hypot(v.x-nx,v.y-ny)<=(e.kind==='boss'?33:21)+roseHitAssist(g.stage,e)+(e.ritualAnchor?CORE_HIT_ASSIST:0)+(q.type==='moonBlade'?10:q.type==='warriorWave'?BASIC_CHARGE.halfWidth:0)&&sight(nx,ny,v.x,v.y,g.walls)))continue;
     if(q.type==='fire'||q.type==='foxfire'){impactProjectile(q,p,nx,ny);q.done=true;break;}
     const waveBefore=e.hp;
     const chargedArrow=q.type==='archerChargeArrow',ordinaryArrow=p.job==='archer'&&q.type==='arrow'&&q.kind==='attack',volleyArrow=p.job==='archer'&&q.type==='arrow'&&q.kind==='triple',secondary=(chargedArrow||ordinaryArrow)&&q.hitIds.length>0;
     const weight=chargedArrow?archerChargeWeight(q.chargeTier,q.hitIds.length):ordinaryArrow?archerPierceWeight('basic',q.hitIds.length):volleyArrow?archerPierceWeight('triple',q.hitIds.length):q.kind==='summonCommandBird'?[1,.7,.5][Math.min(2,q.hitIds.length)]:1;
     // Legacy stats add flat weapon/level damage, so attenuate that component
     // as well; V2 already multiplies the whole weighted arrow.
     const statScale=!balanced(p)&&(chargedArrow||ordinaryArrow||volleyArrow)?(q.statScale??1)*weight:q.statScale;
     hit(e,p,q.damage*weight,q.kind||'attack',statScale,{x:nx-q.dx*10,y:ny-q.dy*10,...(secondary?{chargeSecondary:true}:{}),...((chargedArrow||q.type==='warriorWave')&&!secondary?{elementChargeTier:q.chargeTier,existingControl:chargedArrow&&q.chargeTier===1||q.type==='warriorWave'&&q.chargeTier===2}:{}),existingDot:!!q.mods?.dot});
     if(q.type==='waterOrb'&&q.chargeTier&&e.hp<waveBefore)waterChargeContact(g,p,e,q,talentValue,flash);
     if(q.type==='batChargeBolt'&&e.hp<waveBefore)flash('batChargeImpact',e.x,e.y,0,p.id,{ttl:.30,tier:1,facing:q.angle});
     if(q.kind==='summonCommandBird'&&e.hp<waveBefore)flash('summonFeatherImpact',e.x,e.y,21,p.id,{ttl:.28,facing:q.angle});
     if(chargedArrow&&e.hp<waveBefore){
      const slowed=q.chargeTier===1&&chargePushAllowed(e);
      if(slowed)e.slow=Math.max(e.slow||0,ARCHER_CHARGE_SLOW);
      flash('archerChargeContact',e.x,e.y,0,p.id,{ttl:slowed?.42:.25,tier:q.chargeTier,facing:q.angle,slowed});
     }
     if(q.type==='warriorWave'&&e.hp<waveBefore){
      if(q.chargeTier===2&&chargePushAllowed(e)){e.recoil={dx:q.dx,dy:q.dy,left:BASIC_CHARGE.push,time:.18};}
      flash('warriorWaveHit',e.x,e.y,0,p.id,{ttl:.3,tier:q.chargeTier,facing:q.angle});
     }
     if(q.type==='vineBolt')flash('vineImpact',e.x,e.y,30,p.id,{ttl:.36,facing:Math.atan2(q.dy,q.dx)});
     if(q.mods?.dot&&!fenrirGuardActive(e)&&!fenrirReactiveDodging(e)){e.dot=Math.max(e.dot||0,q.mods.dot);e.dotUntil=Math.max(e.dotUntil||0,q.mods.duration);e.dotTick=.8;if(g.fenrirBossPreview)e.trialDotOwner=p.id;}if(q.mods?.slow&&!e.ritualAnchor&&!fenrirGuardActive(e)&&!fenrirReactiveDodging(e))e.slow=Math.max(e.slow||0,q.mods.slow);
     q.hitIds.push(e.id);if(q.hitIds.length>=q.pierce){q.done=true;break;}
    }
   }
   if(q.left<=.0001&&!q.done){impactProjectile(q,p,q.x,q.y);q.done=true;}
  }
  g.projectiles=g.projectiles.filter(q=>!q.done);
 }
 // Sustained charge: brief acceleration/forward stride, stop on walls, strike at arrival.
 function advanceCharge(p,dt){
  const c=p.chargeMotion;if(!c)return false;
  const previous=c.elapsed/c.duration,elapsed=Math.min(c.duration,c.elapsed+dt),after=elapsed/c.duration;
  const curve=t=>t+.10*Math.sin(Math.PI*t);const distance=c.distance*(curve(after)-curve(previous));
  const ox=p.x,oy=p.y,segments=Math.max(1,Math.ceil(distance/6));let obstructed=false;
  for(let j=0;j<segments;j++){const nx=p.x+c.dx*distance/segments,ny=p.y+c.dy*distance/segments;if(nx<38||nx>(g.arenaWidth||960)-38||ny<38||ny>602||blocked(nx,ny,g.walls,14)){obstructed=true;break;}p.x=nx;p.y=ny;}
  p.walk=1;c.elapsed=elapsed;
  if(Math.hypot(p.x-ox,p.y-oy)>.5&&(elapsed-c.trailAt>=.035||after===1)){g.fx.push({kind:'chargeTrail',x:ox,y:oy,fromX:ox,fromY:oy,toX:p.x,toY:p.y,dirX:c.dx,dirY:c.dy,ttl:.23,owner:p.id,...(c.kind==='fenrirPounce'||c.fenrirBasicPounce?{fenrirPounce:true,wolf:c.wolfCast??wolfForm(p)}:{})});c.trailAt=elapsed;}
  // The piercing evolution touches only enemies reached by the actual segment, not projected through walls.
  if(c.pierce){const traveled=Math.hypot(p.x-ox,p.y-oy);if(['warrior','cat'].includes(p.job)&&traveled>0){const pathKind=p.job==='cat'?'moonStepPath':'warriorPierce';c.pierceFxAt??=g.time;c.pierceOrigin??={x:ox,y:oy};const visual=g.fx.find(f=>f.kind===pathKind&&f.owner===p.id&&f.castAt===c.pierceFxAt),radius=Math.hypot(p.x-c.pierceOrigin.x,p.y-c.pierceOrigin.y)+WR.pierceFront;if(visual){visual.radius=radius;visual.ttl=.23;}else flash(pathKind,c.pierceOrigin.x,c.pierceOrigin.y,radius,p.id,{facing:Math.atan2(c.dy,c.dx),ttl:.23,job:p.job,castAt:c.pierceFxAt,halfWidth:WR.pierceHalfWidth,back:WR.pierceBack});}for(const e of g.enemies){const x=e.x-ox,y=e.y-oy,along=x*c.dx+y*c.dy;if(e.hp>0&&!c.hitIds.includes(e.id)&&traveled>0&&along>=-WR.pierceBack&&along<=traveled+WR.pierceFront&&Math.abs(x*c.dy-y*c.dx)<WR.pierceHalfWidth&&sight(p.x,p.y,e.x,e.y,g.walls)){hit(e,p,c.damage,c.kind||'charge');c.hitIds.push(e.id);}}}
  if(after>=1-1e-8||obstructed){
   if(c.fenrirBasicPounce){const e=livingTargets(p.x,p.y,c.radius).sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))[0];if(e)hit(e,p,c.damage,'attack',1,{...p,chargeSecondary:true,fenrirCharge:true,elementChargeTier:2});
    flash('fenrirChargeRelease',p.x,p.y,c.radius,p.id,{ttl:.60,tier:2,facing:p.facing,basicAttack:true,wolfCast:c.wolfCast,text:fenrirChargeName(2,c.wolfCast)});p.chargeMotion=null;p.walk=0;return true;}
   for(const e of livingTargets(p.x,p.y,c.radius))if(!c.hitIds.includes(e.id))hit(e,p,c.damage,c.kind||'charge');
   if(!c.kind&&variantActive(p,'oath_charge'))p.gearRally={x:p.x,y:p.y,r:95,ttl:2.5};
   if(c.guard||(!c.kind&&(activeRelic(p)==='oath_charge'||p.profile.specialty==='seal_saint')))p.shield=Math.max(p.shield,c.guard||0,!c.kind&&activeRelic(p)==='oath_charge'?1.8:!c.kind&&p.profile.specialty==='seal_saint'?1.2:0);
   afterTalentCharge(p,c.kind||'charge');if(!c.kind&&warriorKitEnabled(p)&&warriorRallyDefense(p)>0&&livingTargets(p.x,p.y,c.radius).length){const spin=warriorAction(p,'spin');if(spin)p.cooldowns[spin]=Math.max(0,p.cooldowns[spin]-talentValue(p,'w_kit_rallyward'));if(talentValue(p,'w_kit_vanguard'))p.warriorRallyComboUntil=g.time+3;}flash(c.kind||'charge',p.x,p.y,c.radius,p.id,{facing:p.facing,job:p.job,ttl:.38,impact:true,...(c.kind==='fenrirPounce'?{wolfCast:c.wolfCast??wolfForm(p)}:{})});p.chargeMotion=null;p.walk=0;
  }
  return true;
 }
 for(const p of g.players){if(p.hp<=0){p.waterPending=null;p.waterFields=[];p.waterShield=null;if(p.fenrirFrozen)p.fenrirFrozen=0;p.basicCharge=null;p.chargeBat=null;p.flowerChargeOrb=null;p.foxFold=null;p.foxFoldReturning=null;p.foxClone=null;p.mageWardUntil=0;continue;}if(p.disconnected){p.flowerChargeOrb=null;p.foxFold=null;p.foxFoldReturning=null;p.foxClone=null;p.mageWardUntil=0;}
   const beforeWarden={x:p.x,y:p.y};const cage=g.enemies.find(e=>isMoonWarden(g.stage,e)&&e.hp>0&&e.telegraph?.pattern===WARDEN_PATTERNS[2])?.telegraph;
   if(p.fenrirFrozen>0)p.fenrirFrozen=Math.max(0,p.fenrirFrozen-dt);p.amberFrozen=Math.max(0,(p.amberFrozen||0)-dt);if(!(p.amberContact>g.time-.15))p.amberExposure=0;p.bloomPollen=Math.max(0,(p.bloomPollen||0)-dt);p.wardenBind=Math.max(0,(p.wardenBind||0)-dt);p.wardenChill=Math.max(0,(p.wardenChill||0)-dt);
   if(fenrirTick(p,dt)){p.basicCharge=null;flash('fenrirRevert',p.x,p.y,55,p.id,{ttl:.35,text:'狼魂消退'});}
   const [, ,baseSpeed,baseReach,atk,acd]=settings[p.job],bonuses=combatBonuses(p),spec=p.profile.specialty,speed=baseSpeed*(balanced(p)?Math.min(1.30,(spec==='ranger'?1.12:1)*(1+bonuses.speed)*waterSpeed(p,g.time)):(spec==='ranger'?1.12:1)*(1+bonuses.speed))*(p.fenrirFrozen>0||p.wardenBind>0?0:p.wardenChill>0?.46:p.terrainSlow>0?.63:1)*fenrirModifiers(p).speed,reach=baseReach+(spec==='marksman'?70:0);
   tickDefense(p,dt);if(p.warriorRally){p.warriorRally.ttl-=dt;if(p.warriorRally.ttl<=0)p.warriorRally=null;}if(p.lanceParry){p.lanceParry.left-=dt;if(p.lanceParry.left<=0)p.lanceParry=null;}for(const k of Object.keys(p.cooldowns))p.cooldowns[k]=Math.max(0,p.cooldowns[k]-dt*(k==='attack'&&p.bloomPollen>0?.72:1));
   p.hurtTime=Math.max(0,(p.hurtTime||0)-dt);if(p.pose){p.pose.left-=dt;if(p.pose.left<=0)p.pose=null;}p.terrainSlow=Math.max(0,(p.terrainSlow||0)-dt);if(!(p.cleansePoison>0)){p.venomStacks=0;p.venomStackAt=0;}const poisoned=p.mushroomPoisonDamage>0,poisonDamage=tickMushroomPoison(p,dt);if(poisoned&&poisonDamage>0)flash('hurt',p.x,p.y-20,0,p.id,{ttl:.7,text:'中毒 −'+poisonDamage});const burned=tickDragonBurn(p,dt);if(burned)flash('hurt',p.x,p.y-20,0,p.id,{ttl:.7,text:'燃燒 −'+burned});if(p.hp<=0)continue;p.foxRelease=Math.max(0,(p.foxRelease||0)-dt);if(p.foxDodgeOrigin)p.foxDodgeOrigin.ttl-=dt;p.inv=Math.max(0,p.inv-dt);p.shield=Math.max(0,p.shield-dt);for(const k of Object.keys(p.procs))p.procs[k]=Math.max(0,p.procs[k]-dt);triggerGearWard(p,flash);variantTick(p,dt);treasureTick(p,flash);
   const shieldCard=activeCard(p,'armor');if(g.expedition&&p.hp<p.maxHp*.35&&!p.procs.ward&&['slime','sentry','forest_boss','shrine_boss','haunted','moonprison_boss','frost_boss','star_knight','bloom_boss','amber_beetle','pollen_boss','roots_boss','rose_knight'].includes(shieldCard)){p.shield=Math.max(p.shield,shieldCard==='slime'?1.5:['pollen_boss','roots_boss'].includes(shieldCard)?3.4:['frost_boss','bloom_boss'].includes(shieldCard)?3.2:2.6);p.procs.ward=['forest_boss','shrine_boss','moonprison_boss','frost_boss','bloom_boss','pollen_boss','roots_boss'].includes(shieldCard)?12:16;flash('guard',p.x,p.y,35,p.id,{text:'卡片守護',ttl:.8});}
   refillRefund(p,dt);p.mp=Math.min(p.maxMp,p.mp+dt*manaRegen(p,bonuses));enforceSkillFloors(p,g.time);
   tickRelics(p);
   for(const tr of p.traps){tr.ttl-=dt;const hits=livingTargets(tr.x,tr.y,tr.r);if(hits.length){for(const e of hits){hit(e,p,tr.damage,'trap');if(fenrirGuardActive(e)||fenrirReactiveDodging(e))continue;e.slow=3+talentValue(p,'a_snare');const freeze=p.job==='fox'&&e.kind==='boss'?0:(tr.mods?.freeze||0)+(e.kind==='boss'?0:talentValue(p,'a_bind')+(p.job==='fox'?.7:0));if(freeze)e.frozen=Math.max(e.frozen,freeze);if(tr.mods?.dot){e.dot=tr.mods.dot;e.dotUntil=tr.mods.duration;e.dotTick=.8;if(g.fenrirBossPreview)e.trialDotOwner=p.id;}}tr.ttl=0;afterTalentArea(p,'trap',tr.x,tr.y,tr.r,hits.length);flash('trap',tr.x,tr.y,tr.r,p.id,{impact:true,...(p.job==='archer'?{archerTint:archerVisualTint('trap',tr.mods)}:{})});if(activeRelic(p)==='hunter_echo')echo(p,'trap',tr.x,tr.y,tr.r*.82,tr.damage*.45,.45)}}
   p.traps=p.traps.filter(tr=>tr.ttl>0);
   if(p.moonField){const f=p.moonField;f.ttl-=dt;f.tick-=dt;if(f.ttl<=0)p.moonField=null;else {if(Math.hypot(p.x-f.x,p.y-f.y)<f.r)p.shield=Math.max(p.shield,.18);if(f.tick<=0){f.tick=1;if(Math.hypot(p.x-f.x,p.y-f.y)<f.r){const before=p.hp;talentFieldPulse(p);recordTrainingHealing(g,p.hp-before);}if(activeRelic(p)==='cat_ward'&&Math.hypot(p.x-f.x,p.y-f.y)<f.r){const before=p.hp;p.hp=Math.min(p.maxHp,p.hp+Math.max(1,Math.round(p.maxHp*.02)));recordTrainingHealing(g,p.hp-before);if(p.hp>before)flash('heal',p.x,p.y,22,p.id,{ttl:.4,text:'月華 +'+(p.hp-before)});}for(const e of livingTargets(f.x,f.y,f.r)){hit(e,p,f.damage,'moonField',.25,f);if(fenrirGuardActive(e)||fenrirReactiveDodging(e))continue;e.slow=Math.max(e.slow||0,1.3);if(e.kind!=='boss'&&f.freeze)e.frozen=Math.max(e.frozen||0,.4);}flash('moonField',f.x,f.y,f.r,p.id,{ttl:.45});}}}
       if(p.bloomField){const f=p.bloomField;f.ttl-=dt;f.tick-=dt;if(f.ttl<=0)p.bloomField=null;else if(f.tick<=0){f.tick=1;healTeam(p,f.x,f.y,f.r,f.heal,'bloomField');for(const e of livingTargets(f.x,f.y,f.r)){hit(e,p,f.damage,'bloomField',.20,f);if(!fenrirGuardActive(e)&&!fenrirReactiveDodging(e))e.slow=Math.max(e.slow||0,1.3);}flash('bloomField',f.x,f.y,f.r,p.id,{ttl:.5});}}
if(p.foxOrbs){const o=p.foxOrbs;o.ttl-=dt;o.delay-=dt;if(o.delay<=0&&o.count>0){const target=chooseCombatTarget(livingTargets(p.x,p.y,330).filter(e=>!e.ritual),p,g.walls);if(target){const angle=g.time*3+o.count*2.1,x=p.x+Math.cos(angle)*28,y=p.y+Math.sin(angle)*22;const [dx,dy]=unit(target.x-x,target.y-y);g.projectiles.push({type:'foxfire',owner:p.id,x,y,dx,dy,target:target.id,speed:510,left:450,delay:0,radius:o.r,damage:o.damage,statScale:.4,kind:'foxOrbit',mods:o.mods,pierce:1,hitIds:[]});o.count--;o.delay=.46;}}if(o.ttl<=0||!o.count)p.foxOrbs=null;}
   if(p.foxFold?.until&&p.foxFold.until<=g.time)p.foxFold=null;
   if(p.foxClone){const c=p.foxClone;if(!c.chargeTier||p.disconnected){p.foxClone=null;}else{c.ttl-=dt;if(c.ttl<=0){p.foxClone=null;if(c.chargeTier===2){for(const e of livingTargets(c.x,c.y,c.r).filter(e=>!e.ritual&&!e.ritualAnchor&&!e.awakenTime).sort((a,b)=>Math.hypot(a.x-c.x,a.y-c.y)-Math.hypot(b.x-c.x,b.y-c.y)).slice(0,FOX_CHARGE_DECOY.targets))hit(e,p,c.damage,'foxChargeBurst',0,c);flash('foxChargeBurst',c.x,c.y,c.r,p.id,{ttl:.65,impact:true,basicAttack:true});}else flash('foxChargeFade',c.x,c.y,0,p.id,{ttl:.34});}}}
   if(p.waterPending&&g.time+1e-8>=p.waterPending.at){const q=p.waterPending;p.waterPending=null;if(!p.dodge&&!p.disconnected&&!(p.fenrirFrozen>0||p.amberFrozen>0||p.wardenBind>0))waterCast(g,p,q.runtime,q.aim,{hit,flash,livingTargets,tv:talentValue,ax:q.ax,ay:q.ay,heal:(q,r)=>waterHeal(p,q,r)});}
   waterTick(g,p,dt,{hit,flash,livingTargets,tv:talentValue,heal:(q,r)=>waterHeal(p,q,r)});
   kitTick(g,p,dt,{hit,flash,livingTargets,healTeam});
   const i=p.disconnected?{dx:0,dy:0,actions:[]}:inputMap(g).get(p.id)||{dx:0,dy:0,actions:[]};
   const mag=Math.min(1,Math.hypot(i.dx,i.dy));const [dx,dy]=unit(i.dx,i.dy),actions=i.actions.splice(0);
   if(p.fenrirFrozen>1e-8){p.walk=0;p.basicCharge=null;p.cast=null;p.chargeMotion=null;p.dodge=null;p.foxFoldReturning=null;p.rescueCast=null;continue;}
   // External actions override the held basic charge. Even if a skill is on
   // cooldown, a canceled hold can never fire on a later pointer release.
   const chargeInterrupted=p.disconnected||!inputMap(g).has(p.id)||p.amberFrozen>0||p.wardenBind>0||!!p.rescueCast||!!p.dodge||!!p.cast||!!p.chargeMotion||actions.some(a=>a.action==='basicCancel'||!basicChargeEvent(a.action)&&a.action!=='attack');
   if(chargeInterrupted)p.basicCharge=null;
   if(p.basicCharge&&!p.basicCharge.release&&actionWait(g,p,'attack')===0){
     const before=chargeTier(p.basicCharge.elapsed);p.basicCharge.elapsed=Math.min(2,p.basicCharge.elapsed+dt);
     const tier=chargeTier(p.basicCharge.elapsed);if(tier>before)flash('basicChargeReady',p.x,p.y,0,p.id,{ttl:.28,tier});
   }
   if(p.basicCharge?.release){if(g.time<=p.basicCharge.until)actions.unshift(p.basicCharge.release);else p.basicCharge=null;}

   if(rescueInput(g,p,actions,mag,flash))continue;
   const dodgeInput=actions.find(a=>a.action==='dash');if(dodgeInput&&!p.amberFrozen)beginDodge(g,p,dx||dy?dx:dodgeInput.dirX||0,dx||dy?dy:dodgeInput.dirY||0,bonuses);
   const charging=advanceCharge(p,dt),rolling=advanceDodge(g,p,dt);
   const casting=!!p.cast,castKind=p.cast?.kind;
   if(p.cast&&!rolling&&!charging){p.cast.remaining-=dt;if(p.cast.remaining<=0){const c=p.cast;p.cast=null;launch(p,c);}}
   if(!rolling&&!charging){p.walk=mag;const k=casting?(castKind==='attack'?1:.90):1;move(p,dx*mag*speed*dt*k,dy*mag*speed*dt*k);if(!casting&&(dx||dy))p.facing=Math.atan2(dy,dx);}
   if(cage)Object.assign(p,wardenCageLimit(beforeWarden,p,cage));
   if(p.foxFoldReturning&&!p.dodge){const back=p.foxFoldReturning;p.foxFoldReturning=null;if(Math.hypot(back.x-p.x,back.y-p.y)<=8&&!p.disconnected){
    flash('foxFoldArrive',p.x,p.y,0,p.id,{ttl:.42,text:'狐影歸返'});
    if(activeRelic(p)==='fox_echo')refundMp(p,3);
    const q=kitAction(p,'foxOrbit');if(q)p.cooldowns[q]=Math.max(0,p.cooldowns[q]-talentValue(p,'f_cloneassist'));
    if(talentValue(p,'f_clonesync')>0)p.procs.foxFoldCharm=3;
    kitFoxFoldReturned(g,p,back,flash);
   }}
   collectChest(g,p);tickEscort(g,p,dt);
   for(const input of actions){
     let a=input.action,charged=0;
     if(basicChargeEvent(a)){
      if(!basicChargeJob(p.job))continue;
      if(a==='basicCancel'){p.basicCharge=null;continue;}
      if(chargeInterrupted){p.basicCharge=null;continue;}
      if(a==='basicStart'){if(!p.basicCharge)p.basicCharge={elapsed:0};continue;}
      const c=p.basicCharge;if(!c)continue;
      if(actionWait(g,p,'attack')!==0){
       if(!c.release&&actionWait(g,p,'attack')<=BASIC_CHARGE.tapWindow){c.release=input;c.until=g.time+BASIC_CHARGE.tapWindow+.04;}
       else if(!c.release)p.basicCharge=null;
       continue;
      }
      charged=chargeTier(c.elapsed);p.basicCharge=null;a='attack';
     }else if(a==='attack'&&p.basicCharge)continue;
     if(a==='potion'){if(p.potions>0&&p.hp>0&&p.hp<p.maxHp){p.potions--;const before=p.hp;p.hp=Math.min(p.maxHp,p.hp+Math.ceil(p.maxHp*(rule(g).potion||.42)));recordTrainingHealing(g,p.hp-before,'potion');trialStat(g,p.id,'potion',p.hp-before);flash('heal',p.x,p.y,42,p.id,{ttl:.9,text:'回復生命 +'+(p.hp-before)})}continue}
     const foldSlot=skillAtSlot(p,['skill','skill1','skill2','skill3'].indexOf(a))?.kind==='foxClone';
     if(foldSlot&&p.foxFold){
      if(!rolling&&!charging&&!casting&&!p.cast&&!p.chargeMotion&&foxFoldReturnReady(g,p)){
       const back=p.foxFold,dist=Math.hypot(back.x-p.x,back.y-p.y),[mx,my]=unit(back.x-p.x,back.y-p.y);
       p.foxFold=null;p.foxFoldReturning=back;p.foxDodgeOrigin=null;p.dodge={dx:mx,dy:my,distance:dist,duration:FOX_FOLD.backTime,elapsed:0,trailAt:-1,style:'foxFoldBack'};p.facing=Math.atan2(my,mx);
       flash('foxFoldReturn',p.x,p.y,0,p.id,{ttl:.34,toX:back.x,toY:back.y});
      }continue;
     }
     if(p.amberFrozen||a==='dash'||rolling||charging||casting||p.cast||(p.job==='fox'&&p.dodge)||p.chargeMotion||Math.max(p.cooldowns[a]||0,skillFloor(p,a,g.time))>1e-9)continue;
     let tx=input.aimX,ty=input.aimY;const directed=Number.isFinite(input.dirDistance);if(directed){tx=p.x+input.dirX*input.dirDistance;ty=p.y+input.dirY*input.dirDistance;}
     if(!directed&&!tx&&!ty){const ak=skillAtSlot(p,['skill','skill1','skill2','skill3'].indexOf(a))?.kind;const target=ak==='foxClone'?null:p.job==='flower'&&['healBloom','bloomField','springWard','pureDew'].includes(ak)?lowestAlly(p,280):chooseCombatTarget(g.enemies,p,g.walls);tx=target?.x??p.x+Math.cos(p.facing);ty=target?.y??p.y+Math.sin(p.facing)}
     let [ax,ay]=unit(tx-p.x,ty-p.y);if(!ax&&!ay){ax=Math.cos(p.facing);ay=Math.sin(p.facing)}
     p.facing=Math.atan2(ay,ax);
     const line=(range,width)=>g.enemies.filter(e=>{return e.hp>0&&!mushroomAirborne(e)&&!kingHidden(e)&&!venomHidden(e)&&!fenrirBossHidden(e)&&!chapter4Hidden(e)&&!c5Hidden(e)&&c8HitPoints(e).some(v=>{const x=v.x-p.x,y=v.y-p.y,along=x*ax+y*ay;return along>=0&&along<range+roseHitAssist(g.stage,e)+(p.job==='lancer'&&e.ritualAnchor?CORE_HIT_ASSIST:0)&&Math.abs(x*ay-y*ax)<width+roseHitAssist(g.stage,e)+(p.job==='lancer'&&e.ritualAnchor?CORE_HIT_ASSIST:0)&&sight(p.x,p.y,v.x,v.y,g.walls)});}).sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y));
     if(a==='attack'){
       if(p.waterPending)continue;
       p.cooldowns.attack=basicCd(p,bonuses);trialStat(g,p.id,'basicAttacks',1);
        if(p.job==='water'){const tier=charged&&!(p.waterChargeReadyAt>g.time)?charged:0;if(tier)p.waterChargeReadyAt=g.time+5;pose(p,tier?'waterCharge':'waterBasic',.32,.08);const serial=p.waterSerial=(p.waterSerial||0)+1;g.projectiles.push({type:'waterOrb',owner:p.id,x:p.x,y:p.y,dx:ax,dy:ay,angle:p.facing,speed:620,left:reach,launchRange:reach,delay:.08,radius:0,damage:atk*(tier===1?1.5:tier===2?1.8:1),statScale:1,kind:'attack',chargeTier:tier,waterCast:serial,pierce:1,hitIds:[],fromX:p.x,fromY:p.y});flash('waterOrbLaunch',p.x,p.y,0,p.id,{ttl:.22,tier,facing:p.facing,water:true});continue;}
        if(charged&&p.job==='fenrir'){
         const wolf=wolfForm(p);p.meleeChain=0;p.meleeChainUntil=0;
         if(charged===1){pose(p,'fenrirClaw',.33,0);const e=line(reach,FENRIR_CHARGE.firstWidth)[0];if(e)hit(e,p,atk*FENRIR_CHARGE.firstFactor,'attack',1,{...p,chargeSecondary:true,fenrirCharge:true,elementChargeTier:1});
          flash('fenrirChargeRelease',p.x,p.y,reach,p.id,{ttl:.55,tier:1,facing:p.facing,basicAttack:true,wolfCast:wolf,text:fenrirChargeName(1,wolf)});continue;}
         pose(p,'fenrirPounce',FENRIR_CHARGE.pounceDuration+.12,0);p.chargeMotion={dx:ax,dy:ay,elapsed:0,duration:FENRIR_CHARGE.pounceDuration,distance:wolf?FENRIR_CHARGE.wolfPounceDistance:FENRIR_CHARGE.pounceDistance,radius:FENRIR_CHARGE.pounceRadius,damage:atk*FENRIR_CHARGE.secondFactor,pierce:false,guard:0,hitIds:[],trailAt:-1,fenrirBasicPounce:true,wolfCast:wolf};advanceCharge(p,dt);break;
        }
        if(charged&&p.job==='mage'){
         const release=releaseMageCharge(p,charged,g.time);
         if(release)flash('mageChargeRelease',p.x,p.y,0,p.id,{ttl:.85,tier:charged,mp:release.mp,ward:release.ward,basicAttack:true});
         // Deliberately fall through to the original attack and projectile path.
        }
        if(charged&&p.job==='warrior'){
         pose(p,'slash',.24,0);
         g.projectiles.push({type:'warriorWave',owner:p.id,x:p.x,y:p.y,dx:ax,dy:ay,angle:p.facing,speed:BASIC_CHARGE.speed,left:BASIC_CHARGE.range,delay:0,radius:BASIC_CHARGE.halfWidth,damage:atk*chargeDamageFactor(charged,p.cooldowns.attack),statScale:1,kind:'attack',chargeTier:charged,pierce:1,hitIds:[],fromX:p.x,fromY:p.y});
         flash('warriorWaveLaunch',p.x,p.y,0,p.id,{ttl:.28,facing:p.facing,tier:charged});continue;
        }
        if(charged&&p.job==='fox'&&foxDecoyReady(p,g.time)){
         const pos=foxDecoySpawn(p,ax,ay,g.walls);if(pos){
          p.foxDecoyReadyAt=g.time+FOX_CHARGE_DECOY.cooldown;
          p.foxClone={...pos,id:p.id+'-charge-decoy',owner:p.id,chargeTier:charged,ttl:FOX_CHARGE_DECOY.ttl,maxTtl:FOX_CHARGE_DECOY.ttl,r:charged===2?FOX_CHARGE_DECOY.radius:0,damage:charged===2?atk*growth(effectiveLevel(p))*FOX_CHARGE_DECOY.damageFactor:0,facing:p.facing};
          pose(p,'cast',.30,0);flash('foxChargeAppear',pos.x,pos.y,0,p.id,{ttl:.48,tier:charged,basicAttack:true});continue;
         }
        }
        if(charged&&p.job==='summoner'){
         pose(p,'cast',.30,0);
         const pos=freePosition(clamp(p.x+ay*BAT_CHARGE.offset,38,(g.arenaWidth||960)-38),clamp(p.y-ax*BAT_CHARGE.offset,38,602),g.walls,8);
         // Replacing the spirit removes its remaining attacks. No pet-slot or
         // summon-command state is created, and no damage proc can feed itself.
         g.projectiles=g.projectiles.filter(q=>q.owner!==p.id||q.type!=='batChargeBolt');
         const damage=atk*growth(effectiveLevel(p))*batDamageFactor(charged);
         p.chargeBat={...pos,...(g.arenaWidth?{arenaWidth:g.arenaWidth}:{}),tier:charged,until:g.time+BAT_CHARGE.duration,shotAt:g.time+BAT_CHARGE.firstDelay,shots:batShotCount(charged),damage,facing:p.facing,age:0,attackPose:0};
         flash('batChargeSpawn',pos.x,pos.y,0,p.id,{ttl:.4,tier:charged});continue;
        }
        if(charged&&p.job==='flower'){
         const o=launchFlowerCharge(g,p,charged);
         if(o){pose(p,'cast',.30,0);flash('flowerChargeLaunch',o.x,o.y,0,p.id,{ttl:.35,tier:charged,basicAttack:true,job:p.job});continue;}
         // No injured visible target, on cooldown, or no battle: ordinary
         // shot instead of burning a hold or banking a future heal.
        }
        if(charged&&p.job==='cat'){
         const spec=catChargeSpec(charged),origin={x:p.x,y:p.y},contacts=[];
         pose(p,'slash',.30,0);
         const targets=catChargeTargets(p,g.enemies.filter(e=>!mushroomAirborne(e)&&!kingHidden(e)&&!venomHidden(e)&&!fenrirBossHidden(e)&&!chapter4Hidden(e)&&!c5Hidden(e)),p.facing,charged,e=>sight(p.x,p.y,e.x,e.y,g.walls),e=>roseHitAssist(g.stage,e));
         // Every victim can receive one legitimate mark. The release cannot
         // feed crit marks, card/gear hit effects, MP refunds or party chains.
         for(const e of targets){const hp=e.hp,point={x:e.x,y:e.y};hit(e,p,atk*spec.factor,'attack',1,{...origin,chargeSecondary:true,catCharge:true,elementChargeTier:charged});if(e.hp<hp){addMoonMarks(e,p,CAT_CHARGE.marks,moonMarkCap(p),CAT_CHARGE.markSeconds);contacts.push({...point,target:e.id});}}
         flash('catChargeRelease',origin.x,origin.y,spec.range,p.id,{ttl:.62,tier:charged,facing:p.facing,contacts,basicAttack:true,job:p.job});
         continue;
        }
        if(charged&&p.job==='archer'){
         pose(p,'draw',.30,0);
         g.projectiles.push({type:'archerChargeArrow',owner:p.id,x:p.x,y:p.y,dx:ax,dy:ay,angle:p.facing,speed:charged===2?ARCHER_CHARGE.pierceSpeed:ARCHER_CHARGE.snipeSpeed,left:archerChargeRange(reach),delay:0,radius:0,damage:atk*archerChargeFactor(charged,p.cooldowns.attack),statScale:1,kind:'attack',chargeTier:charged,pierce:charged===2?ARCHER_CHARGE.maxTargets:1,hitIds:[],fromX:p.x,fromY:p.y});
         flash('archerChargeLaunch',p.x,p.y,0,p.id,{ttl:.28,facing:p.facing,tier:charged});continue;
        }
       if(p.job==='lancer'){
        pose(p,'lanceThrust',.24,0);const targets=line(reach+talentValue(p,'l_basicreach'),29).slice(0,3);
        for(const e of targets){const tip=Math.hypot(e.x-p.x,e.y-p.y)>=100;hit(e,p,atk*(tip?1.2+talentValue(p,'l_tip')/100:1),'attack');}
        flash('lanceThrust',p.x,p.y,reach+talentValue(p,'l_basicreach'),p.id,{facing:p.facing,ttl:.26,job:p.job,basicAttack:true});continue;
       }
       if(['warrior','cat','fenrir'].includes(p.job)&&(g.expedition||g.party)){
        // Instant melee resolution; only the visual swing lingers. Walking,
        // guard and a ready dodge are never gated by a basic-attack cast.
        pose(p,'slash',.24,0);launch(p,{type:'melee',ax,ay,range:reach,radius:reach,damage:atk,kind:'attack'});continue;
       }
       pose(p,['warrior','cat'].includes(p.job)?'slash':['mage','fox','flower','summoner'].includes(p.job)?'cast':'draw',(['mage','fox','flower','summoner'].includes(p.job))?.34:.30,(['mage','fox','flower','summoner'].includes(p.job))?.13:.09);
       if(g.expedition||g.party||p.job==='summoner'){const type=['warrior','cat'].includes(p.job)?'melee':['mage','fox','flower','summoner'].includes(p.job)?'bolt':'arrow';p.cast={type,remaining:(['mage','fox','flower','summoner'].includes(p.job))?.13:.09,ax,ay,range:reach,radius:reach,damage:atk,kind:'attack'};continue;}
       const targets=line(reach,p.job==='warrior'?65:33);
       for(const e of targets.slice(0,p.job==='warrior'?4:1))hit(e,p,atk);
       const end=targets[0];flash('attack',p.x,p.y,reach,p.id,{facing:p.facing,toX:end?.x??p.x+ax*reach,toY:end?.y??p.y+ay*reach,job:p.job,...(p.job==='warrior'?{legacyLine:true}:{})});continue;
     }
     if(p.waterPending)continue;
     const index=a==='skill'?0:Number(a.slice(5)),runtime=skillRuntime(g,p,index,bonuses),base=runtime?.base,m=runtime?.m;if(!base||!summonReady(p,base.kind)||!kitActionReady(p,base.kind)||p.mp<runtime.cost||(runtime.powerCost>0&&p.foxPower<runtime.powerCost)||(base.kind==='foxRelease'&&(p.foxPower<FOX_POWER_MAX||p.foxRelease>0))||(base.kind==='fenrirTransform'&&!fenrirReady(p)))continue;
     const s={...base,cost:runtime.cost,r:runtime.r};const aim=p.job==='water'?waterAim(g,p,base.kind,{x:tx,y:ty}):kitAim(g,p,base.kind,{x:tx,y:ty},runtime.up.level-1,runtime.m);if(!aim.valid)continue;
     if(base.kind==='foxClone'){const f=foxFoldSettings(p,runtime.up.level-1,m,k=>talentValue(p,k)),q=foxFoldDestination(p,ax,ay,f.distance,g.walls);if(Math.hypot(q.x-p.x,q.y-p.y)<8)continue;}
     p.mp-=s.cost;trialStat(g,p.id,'skillCasts',1);if(base.kind==='foxDouble')p.foxPower-=runtime.powerCost;if(base.kind!=='foxDouble'&&g.expedition&&['wisp','mirror','locksentinel','ice_sprite','pollen_priest','orchid_wisp'].includes(activeCard(p,'accessory')))refundMp(p,(['pollen_priest','orchid_wisp'].includes(activeCard(p,'accessory'))?8:activeCard(p,'accessory')==='ice_sprite'?7:activeCard(p,'accessory')==='locksentinel'?6:activeCard(p,'accessory')==='mirror'?5:3));p.cooldowns[a]=runtime.cd;setSkillFloor(p,a,g.time,base.kind==='foxDouble'?15/.55:base.cd);const damage=runtime.damage,dist=Math.min(Math.hypot(tx-p.x,ty-p.y),p.job==='warrior'?WR.aimCap:p.job==='cat'?325:430);
     let x=p.x+ax*dist,y=p.y+ay*dist;
     const kind=s.kind;variantOnCast(p,kind,s.cost);kitOldCast(g,p,kind,flash);const beforeTalentHeal=p.hp;afterTalentCast(g,p,kind,damage,flash);recordTrainingHealing(g,p.hp-beforeTalentHeal);trialStat(g,p.id,'healing',p.hp-beforeTalentHeal);pose(p,kind,kind==='guard'?.42:kind==='fire'?.42:kind==='triple'?.50:.32,kind==='fire'?.18:kind==='triple'?.11:.05);
      if(p.job==='water'){p.waterPending={runtime,aim,ax,ay,at:g.time+.18};pose(p,kind,.52,.18);continue;}
      if(kitCast(g,p,runtime,aim,{hit,flash,line,livingTargets,healTeam,lowestAlly:(p,r)=>aimedAlly(p,{x:tx,y:ty},r),move,ax,ay,tx,ty,cloneDamage:Math.max(1,Math.round(atk*growth(effectiveLevel(p))*(1+weaponFactor(p))*attackMultiplier(g,p,{kind:'slime',hp:50,maxHp:100},'attack',1+basicTalentPercent(p)/100)*.5)),cloneDefense:1-(1-combatBonuses(p).defense)*.5}))continue;
      if(kind==='fenrirFang'){
       const targets=line(s.r,32).slice(0,2);
       targets.forEach((e,i)=>hit(e,p,damage*(i?.7:1),kind));
       flash(kind,p.x,p.y,s.r,p.id,{facing:p.facing,ttl:.55});continue;
      }
      if(kind===FENRIR_TORNADO_TYPE){
       // Replace the prior defensive skill, keep one tornado per caster.
       g.projectiles=g.projectiles.filter(q=>q.owner!==p.id||q.type!==FENRIR_TORNADO_TYPE);
       g.projectiles.push(makeFenrirTornado(p,ax,ay,s.r,damage));
       pose(p,kind,.32,0);flash(kind,p.x,p.y,0,p.id,{ttl:.36,facing:p.facing,soundOnly:true});continue;
      }
      if(kind==='fenrirMark'){
       const e=line(s.r,55)[0];let marked=false;if(e){const before=e.hp;hit(e,p,damage,kind);if(e.hp<before&&e.hp>0){e.fenrirMark={owner:p.id,until:g.time+4+(m.duration||0)};marked=true;}}
       flash(kind,p.x,p.y,s.r,p.id,{facing:p.facing,ttl:.45,...(e?{toX:e.x,toY:e.y,target:e.id,markApplied:marked}:{})});continue;
      }
      if(kind==='fenrirSweep'){
       for(const e of livingTargets(p.x,p.y,s.r).slice(0,4)){const before=e.hp;hit(e,p,damage,kind);if(e.hp<before&&e.kind!=='boss')e.slow=Math.max(e.slow||0,1+(m.slow||0));}
       flash(kind,p.x,p.y,s.r,p.id,{facing:p.facing,ttl:.50});continue;
      }
      if(kind==='fenrirClaw'||kind==='fenrirBite'){
       const range=s.r+(wolfForm(p)?15:0),targets=g.enemies.filter(e=>e.hp>0&&!fenrirBossHidden(e)&&Math.hypot(e.x-p.x,e.y-p.y)<=range+roseHitAssist(g.stage,e)&&(e.x-p.x)*ax+(e.y-p.y)*ay>=-4&&Math.abs((e.x-p.x)*ay-(e.y-p.y)*ax)<(kind==='fenrirBite'?48:76)&&sight(p.x,p.y,e.x,e.y,g.walls)).sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y));
       if(kind==='fenrirClaw'){
        pose(p,kind,.32,0);
        for(const e of targets.slice(0,4)){const before=e.hp;hit(e,p,damage*.5,kind,.5);hit(e,p,damage*.5,kind,.5);if(e.hp<before&&e.fenrirMark?.owner===p.id&&e.fenrirMark.until>g.time){delete e.fenrirMark;hit(e,p,12,kind,0);flash('combo',e.x,e.y-30,0,p.id,{ttl:.65,text:'刻痕裂爪'});flash('fenrirMarkClawCombo',e.x,e.y,0,p.id,{ttl:.68,facing:p.facing,target:e.id});}if(e.hp<before)fenrirApplyBleed(e,p,Math.round(6+damage*.08+(m.bleed||0)+talentValue(p,'fn_bleed')),4+(m.bleedTime||0)+talentValue(p,'fn_bleedlife'));}
        flash(kind,p.x,p.y,range,p.id,{facing:p.facing,ttl:.36,impact:true});
       }else{
        pose(p,kind,.30,0);const e=targets[0];if(e){const before=e.hp,bleeding=fenrirBleeding(e,p);hit(e,p,damage,kind);if(e.hp<before&&e.fenrirMark?.owner===p.id&&e.fenrirMark.until>g.time){delete e.fenrirMark;hit(e,p,12,kind,0);flash('combo',e.x,e.y-30,0,p.id,{ttl:.65,text:'刻痕狼牙'});flash('fenrirMarkBiteCombo',e.x,e.y,0,p.id,{ttl:.68,facing:p.facing,target:e.id});}if(bleeding&&e.hp<before){flash('fenrirBloodCombo',e.x,e.y,0,p.id,{ttl:.65,facing:p.facing,target:e.id});flash('combo',e.x,e.y-30,0,p.id,{ttl:.65,text:'血牙追獵'});const previous=p.hp,heal=.08+(m.heal||0)+talentValue(p,'fn_heal')/100+(wolfForm(p)?.02:0)+(spec==='fen_warden'?.02:0);p.hp=Math.min(p.maxHp,p.hp+Math.round(p.maxHp*heal));if(p.hp>previous){recordTrainingHealing(g,p.hp-previous);trialStat(g,p.id,'healing',p.hp-previous);flash('heal',p.x,p.y-30,30,p.id,{ttl:.65,text:'噬血 +'+(p.hp-previous)});flash('fenrirBloodReturn',e.x,e.y-12,0,p.id,{ttl:.38,toX:p.x,toY:p.y-18});}}}
        flash(kind,p.x,p.y,range,p.id,{facing:p.facing,ttl:.34,impact:true,...(e?{toX:e.x,toY:e.y,target:e.id}:{})});
       }continue;
      }
      if(kind==='fenrirPounce'){
       const maximum=160+(m.charge||0)+talentValue(p,'fn_pounce')+(wolfForm(p)?25:0),distance=Math.min(maximum,Math.max(80,dist)),duration=clamp(distance/530,.18,.36);
       pose(p,kind,duration+.12,0);p.chargeMotion={dx:ax,dy:ay,elapsed:0,duration,distance,radius:s.r+(wolfForm(p)?12:0),damage,pierce:wolfForm(p),guard:m.guard||0,hitIds:[],trailAt:-1,kind,wolfCast:wolfForm(p)};
       flash('chargeStart',p.x,p.y,0,p.id,{ttl:.12});advanceCharge(p,dt);break;
      }
      if(kind==='fenrirTransform'){
       if(fenrirActivate(p,p.profile.upgrades[3],m,talentValue)){pose(p,kind,.35,0);flash(kind,p.x,p.y,72,p.id,{ttl:.6,text:'銀狼狂獵・獸化'});}continue;
      }
      if(kind==='lanceThrust'||kind==='lanceRetreat'){
       const targets=line(s.r,kind==='lanceThrust'?34:38).slice(0,kind==='lanceThrust'?4:3);
       for(const e of targets){const hp=e.hp;hit(e,p,damage,kind);if(e.hp<hp&&kind==='lanceThrust'&&(m.dot||talentValue(p,'l_bleed'))){e.dot=Math.max(e.dot||0,(m.dot||0)+talentValue(p,'l_bleed'));e.dotUntil=3;e.dotTick=.8;if(g.fenrirBossPreview)e.trialDotOwner=p.id;}}
       if(kind==='lanceThrust'&&targets.length)refundMp(p,talentValue(p,'l_flow'));
       flash(kind,p.x,p.y,s.r,p.id,{facing:p.facing,ttl:.56});
       if(kind==='lanceRetreat'){p.dodge={dx:-ax,dy:-ay,elapsed:0,duration:.29,trailAt:-1,distance:100+(m.back||0)+talentValue(p,'l_back')};p.inv=Math.max(p.inv,.33+(m.inv||0));if(m.guard)p.shield=Math.max(p.shield,m.guard);p.walk=0;break;}continue;
      }
      if(kind==='lanceSweep'){for(const e of livingTargets(p.x,p.y,s.r)){hit(e,p,damage,kind);if(!e.ritualAnchor&&!fenrirGuardActive(e)&&!fenrirReactiveDodging(e)){e.slow=Math.max(e.slow||0,2+(m.slow||0)+talentValue(p,'l_slow'));if(e.kind!=='boss'){delete e.telegraph;e.leap=null;e.hopHeight=0;interruptEnemyTactic(g,e);e.frozen=Math.max(e.frozen||0,m.stun||.25);}}}flash(kind,p.x,p.y,s.r,p.id,{facing:p.facing,ttl:.60});continue;}
      if(kind==='lanceParry'){p.lanceParry={left:.32+(spec==='jade_guard'?.12:0)+(spec==='jade_master'?.10:0)+(m.window||0)+talentValue(p,'l_window'),damage,r:s.r};p.shield=Math.max(p.shield,1.6+runtime.up.guardBonus+(m.guard||0)+talentValue(p,'l_guard'));flash(kind,p.x,p.y,50,p.id,{facing:p.facing,ttl:.56});continue;}
      if(SUMMONS[kind]){const pet=addSummon(g,p,kind,damage,m,runtime.up.level-1,talentValue,activeRelic(p));if(pet)flash('summonAppear',pet.x,pet.y,50,p.id,{ttl:.75,text:SUMMONS[kind].name,summonKind:kind});continue;}
      if(kind==='summonResonance'){if(resonance(p,5,damage/100,m,talentValue,activeRelic(p))){const focus=chooseCombatTarget(directed?g.enemies.filter(e=>e.hp>0&&Math.hypot(e.x-p.x,e.y-p.y)<=440&&(e.x-p.x)*ax+(e.y-p.y)*ay>Math.hypot(e.x-p.x,e.y-p.y)*.70&&sight(p.x,p.y,e.x,e.y,g.walls)):g.enemies,p,g.walls,{x:tx,y:ty});if(focus){markDream(p,focus,talentValue);p.summonMark=Math.max(p.summonMark,...summonActors(p).map(s=>s.boost));}flash(kind,p.x,p.y,100,p.id,{ttl:.9,text:'百靈共鳴'});}continue;}
           if(kind==='vineBolt'){launch(p,{type:'vineBolt',ax,ay,range:370+(m.reach||0),radius:s.r,damage,kind,mods:m});flash('vineBolt',p.x,p.y,45,p.id,{ttl:.4,facing:p.facing});continue;}
      if(kind==='healBloom'){const q=aimedAlly(p,{x:tx,y:ty},280),r=s.r+talentValue(p,'b_reach'),heal=(s.heal+talentValue(p,'b_heal')/100)*(m.heal||1)*runtime.up.damageMultiplier;const extraHeal=p.classKit&&p.kitTimes?.dewClean>g.time&&talentValue(p,'b_kit_life')?.04:0;const n=healTeam(p,q.x,q.y,r,heal+extraHeal,kind);if(n&&extraHeal){delete p.kitTimes.dewClean;flash('flowerLife',q.x,q.y,r,p.id,{ttl:.8,text:'生命盛放'});}p.cooldowns[a]=Math.max(1,p.cooldowns[a]-talentValue(p,'b_recover'));flash('healBloom',q.x,q.y,r,p.id,{ttl:.7});continue;}
      if(kind==='bloomField'){const r=s.r+talentValue(p,'b_fieldsize'),q=lowestAlly(p,280);if(!sight(p.x,p.y,x,y,g.walls)||Math.hypot(x-p.x,y-p.y)>280){x=q.x;y=q.y;}p.bloomField={x,y,r,ttl:5+(m.duration||0)+(spec==='bloomkeeper'||spec==='verdant_saint'?1:0)+talentValue(p,'b_fieldlife'),tick:0,heal:(s.heal+talentValue(p,'b_fieldheal')/100)*(m.heal||1)*runtime.up.damageMultiplier,damage};flash('bloomField',x,y,r,p.id,{ttl:.6});continue;}
      if(kind==='bloomBurst'){const r=s.r;for(const e of livingTargets(p.x,p.y,r)){hit(e,p,damage,kind);if(m.stun&&e.kind!=='boss'&&!e.ritualAnchor)e.frozen=Math.max(e.frozen,m.stun);}healTeam(p,p.x,p.y,r,(s.heal+talentValue(p,'b_renew')/100)*(m.heal||1)*runtime.up.damageMultiplier,kind);if(p.bloomField&&Math.hypot(p.x-p.bloomField.x,p.y-p.bloomField.y)<p.bloomField.r){const key=kitAction(p,'bloomField');if(key)p.cooldowns[key]=Math.max(0,p.cooldowns[key]-talentValue(p,'b_fieldburst'));}flash('bloomBurst',p.x,p.y,r,p.id,{ttl:.8});continue;}
if(kind==='warriorRend'){
      for(const e of line(s.r,WR.rendHalfWidth+(m.width||0)).slice(0,3)){const hp=e.hp;hit(e,p,damage,kind);if(e.hp<hp&&!e.ritualAnchor){e.dot=Math.max(e.dot||0,5);e.dotUntil=Math.max(e.dotUntil||0,3);e.dotTick=.8;if(g.fenrirBossPreview)e.trialDotOwner=p.id;e.warriorWoundOwner=p.id;e.warriorWoundUntil=g.time+4+talentValue(p,'w_kit_bleed')+(m.markTime||0);e.warriorWoundBroken=false;}}
      flash('warriorRend',p.x,p.y,s.r,p.id,{facing:p.facing,ttl:.55,halfWidth:WR.rendHalfWidth+(m.width||0),text:'裂刃'});continue;
     }
     if(kind==='warriorBash'){
      let interrupted=false;for(const e of line(s.r,WR.bashHalfWidth).slice(0,3)){const did=e.kind!=='boss'&&!e.ritualAnchor&&interruptWindup(e,'break');if(did)interrupted=true;const before=e.hp;hit(e,p,damage,kind);if(did&&e.hp<before)markPartyLink(g,p,e,'shieldMoon');if(e.kind!=='boss')interruptEnemyTactic(g,e);}
      if(interrupted){p.warriorCounterUntil=g.time+4+talentValue(p,'w_kit_bash')+(m.counterTime||0);flash('combo',p.x,p.y-30,0,p.id,{text:'反擊機會',ttl:.75});}
      flash('warriorBash',p.x,p.y,s.r,p.id,{facing:p.facing,ttl:.52,text:'盾擊'});continue;
     }
     if(kind==='warriorRiposte'){
      const ready=warriorCounterReady(p,g.time),keystone=ready&&talentValue(p,'w_kit_guardian')>0;
      if(ready)p.warriorCounterUntil=0;
      const targets=(keystone?livingTargets(p.x,p.y,s.r+WR.counterBonus):line(s.r,WR.riposteHalfWidth)).slice(0,keystone?4:3);
      let landed=false;
      for(const e of targets){const hp=e.hp;hit(e,p,damage+(ready?22:0),kind);if(e.hp<hp)landed=true;}
      if(ready&&landed){const bash=warriorAction(p,'warriorBash');if(bash)p.cooldowns[bash]=Math.max(0,p.cooldowns[bash]-talentValue(p,'w_kit_riposte'));}
      flash(keystone?'warriorCounter': 'warriorRiposte',p.x,p.y,keystone?s.r+WR.counterBonus:s.r,p.id,{facing:p.facing,ttl:.6,text:keystone?'守護反震':ready?'強化反擊斬':'反擊斬'});continue;
     }
     if(kind==='warriorRally'){
      p.warriorRally={x:p.x,y:p.y,r:s.r+talentValue(p,'w_kit_rallytime'),ttl:4+runtime.up.guardBonus+(m.duration||0),ward:.10};
      flash('warriorRally',p.x,p.y,p.warriorRally.r,p.id,{ttl:.75,text:'戰意領域'});continue;
     }
     if(kind==='moonBlade'){
      launch(p,{type:'moonBlade',ax,ay,range:325+(m.reach||0),radius:s.r,damage,kind,mods:{...m,pierce:true}});flash('moonBlade',p.x,p.y,46,p.id,{ttl:.32,facing:p.facing});continue;}
     if(kind==='moonStep'){
      const distance=Math.min(170+(m.charge||0)+talentValue(p,'c_step'),Math.max(85,dist)),duration=clamp(distance/500,.18,.42);
      p.chargeMotion={dx:ax,dy:ay,elapsed:0,duration,distance,radius:s.r,damage,pierce:true,guard:m.guard||0,hitIds:[],trailAt:-1,kind};p.inv=Math.max(p.inv,duration+.08);flash('chargeStart',p.x,p.y,0,p.id,{ttl:.12});advanceCharge(p,dt);break;}
     if(kind==='moonField'){
      const r=s.r+talentValue(p,'c_field');if(sight(p.x,p.y,x,y,g.walls)){p.moonField={x,y,r,ttl:4.5+(spec==='moonkeeper'?1:0)+(m.duration||0)+talentValue(p,'c_fieldtime'),tick:0,damage,freeze:!!m.freeze};flash('moonField',x,y,r,p.id,{ttl:.5});}else{p.moonField={x:p.x,y:p.y,r,ttl:4.5+(m.duration||0)+talentValue(p,'c_fieldtime'),tick:0,damage,freeze:!!m.freeze};}continue;}
     if(kind==='moonBurst'){
      let used=0;for(const e of livingTargets(p.x,p.y,s.r)){if(blockFenrirGuard(e,p.id))continue;const marks=consumeMoonMarks(e,p);used+=marks;const markBonus=balanced(p)?Math.min(75,Math.min(3,marks)*(18+(spec==='moonblade'?5:spec==='eclipse_dancer'?7:0)+Math.min(8,talentValue(p,'c_silverburst')/3))+Math.max(0,marks-3)*6)+Math.min(18,marks*(m.mark?4:0)):marks*(32+(spec==='moonblade'?12:spec==='eclipse_dancer'?16:0)+(m.mark||0)+talentValue(p,'c_silverburst'));p.partyMoonUsed=marks;p.partyMoonBonus=markBonus;hit(e,p,damage+markBonus,kind);p.partyMoonUsed=0;p.partyMoonBonus=0;if(m.stun&&e.kind!=='boss'&&marks){e.frozen=Math.max(e.frozen,m.stun);delete e.telegraph;}}
      if(used&&p.kitTimes?.moonWard>g.time){p.shield=Math.max(p.shield,.5);delete p.kitTimes.moonWard;flash('catWard',p.x,p.y,52,p.id,{ttl:.8,text:'雙月庇護'});}else if(used&&p.classKit)flash('catBurst',p.x,p.y,s.r,p.id,{ttl:.72});refundMp(p,Math.min((spec==='eclipse_dancer'?24:18)+(m.markMpCap||0),used*((balanced(p)?2:3)+(m.markMp||0))));flash('moonBurst',p.x,p.y,s.r,p.id,{ttl:.7,text:used?'月印破裂 ×'+used:'月蝕'});continue;}
     if(kind==='foxOrbit'){const empowered=p.foxRelease>0,fullCombo=!p.classKit||['foxOrbit','foxClone','foxCharm'].every(k=>kitAction(p,k));const r=s.r+talentValue(p,'f_blast')+(spec==='foxfire'?20:0)+(empowered?16:0);p.foxOrbs={count:(empowered?(fullCombo?5:4):3)+talentValue(p,'f_extraorb'),initial:(empowered?(fullCombo?5:4):3)+talentValue(p,'f_extraorb'),ttl:7,delay:.65,r,damage:damage*(empowered?(fullCombo?1.25:1.12):1),mods:m};flash('foxOrbit',p.x,p.y,44,p.id,{ttl:.45});continue;}
     if(kind==='foxClone'){
      const fold=foxFoldSettings(p,runtime.up.level-1,m,key=>talentValue(p,key)),q=foxFoldDestination(p,ax,ay,fold.distance,g.walls);
      const dist=Math.hypot(q.x-p.x,q.y-p.y),[mx,my]=unit(q.x-p.x,q.y-p.y);
      if(dist>=8){p.foxDodgeOrigin={x:p.x,y:p.y,ttl:.50,rewarded:false};p.foxFold={x:p.x,y:p.y,window:fold.window,returnRange:fold.returnRange,until:0};
       p.dodge={dx:mx,dy:my,elapsed:0,duration:FOX_FOLD.outTime,trailAt:-1,distance:dist,style:'foxFoldOut'};p.inv=Math.max(p.inv,fold.inv);p.walk=0;
       flash('foxFoldOut',p.x,p.y,0,p.id,{ttl:.38,toX:q.x,toY:q.y});}
      continue;
     }
     if(kind==='foxCharm'){const empowered=p.foxRelease>0,duration=(empowered?5:3.5)+(m.freeze||0)+talentValue(p,'f_charmtime')+(p.procs.foxFoldCharm>0?talentValue(p,'f_clonesync'):0),r=s.r+(empowered?35:0);p.procs.foxFoldCharm=0;if(sight(p.x,p.y,x,y,g.walls)){const targets=livingTargets(x,y,r);const normal=targets.filter(e=>e.kind!=='boss'&&!e.ritualAnchor);const maxCharm=Math.max(1,g.enemies.filter(e=>e.hp>0).length-1);for(const e of targets){if(blockFenrirGuard(e,p.id))continue;if(e.kind==='boss'){e.foxVulnerable=Math.max(e.foxVulnerable||0,duration+1.5);flash('combo',e.x,e.y,25,p.id,{text:balanced(p)?'易傷 +15%':'易傷 +25%',ttl:.9});}else if(normal.includes(e)&&normal.indexOf(e)<Math.min(maxCharm,(empowered?3:2)+(m.charmTargets||0))){e.foxCharm=duration;e.charmOwner=p.id;e.charmDamage=damage*(empowered?1.4:1);e.charmTick=0;delete e.telegraph;e.leap=null;e.hopHeight=0;}hit(e,p,damage*.6,'foxCharm',.25);}flash('foxCharm',x,y,r,p.id,{ttl:.6});}continue;}
     if(kind==='foxRelease'){const fullCombo=!p.classKit||['foxOrbit','foxClone','foxCharm'].every(k=>kitAction(p,k));p.foxPower=0;p.foxRelease=foxReleaseDuration(p);if(m.mp)refundMp(p,m.mp);if(p.foxOrbs){p.foxOrbs.count=Math.min((fullCombo?5:4)+talentValue(p,'f_extraorb'),p.foxOrbs.count+(fullCombo?2:1));p.foxOrbs.initial=(fullCombo?5:4)+talentValue(p,'f_extraorb');p.foxOrbs.damage*=fullCombo?1.25:1.12;p.foxOrbs.r+=16;}releaseTalentOrbs(p);for(const name of ['foxOrbit','foxClone','foxCharm']){const key=kitAction(p,name);if(key)p.cooldowns[key]=0;}flash('foxRelease',p.x,p.y,72,p.id,{ttl:.65});continue;}
     if((g.expedition||g.party)&&['fire','triple','rain'].includes(kind)){
      p.cast={type:kind==='triple'?'volley':kind,remaining:kind==='fire'?.18:kind==='triple'?.11:.13,ax,ay,range:kind==='triple'?460:Math.max(24,dist),radius:s.r,damage,kind,x,y,mods:m};continue;
     }
     if((g.expedition||g.party)&&kind==='backshot'){
      launch(p,{type:p.job==='fox'?'bolt':'arrow',ax,ay,range:460,radius:0,damage,kind,mods:m});p.dodge={dx:-ax,dy:-ay,elapsed:0,duration:.28,trailAt:-1,distance:100+(m.back||0)+talentValue(p,'a_back')+talentValue(p,'f_back'),...(p.job==='archer'?{style:'archerBack'}:{})};p.walk=0;p.inv=Math.max(p.inv,(spec==='ranger'?.7:.3)+(m.inv||0));continue;
     }
     if(kind==='guard'){if(p.job==='warrior'&&(g.expedition||g.party))beginTimedGuard(p);if(g.party&&p.job==='warrior'){const foes=warriorTaunt(g,p);flash('warriorTaunt',p.x,p.y,TAUNT_RANGE,p.id,{ttl:.35,job:p.job});if(foes.length)flash('combo',p.x,p.y,0,p.id,{ttl:.8,text:'嘲諷 '+foes.length+' 隻'});}p.shield=2.6+runtime.up.guardBonus+(spec==='guardian'?1.2:spec==='moonveil'?1:0)+(m.guard||0)+talentValue(p,'w_guard')+talentValue(p,'m_guard')+talentValue(p,'f_guard');if(m.mp)refundMp(p,m.mp);if(m.burst)for(const e of livingTargets(p.x,p.y,s.r))hit(e,p,m.burst,kind);flash(kind,p.x,p.y,s.r,p.id,['warrior','mage'].includes(p.job)&&m.burst?{rangeEffect:'burst'}:{});continue}
     if(kind==='spin'){x=p.x;y=p.y;p.inv=.35}
     if(kind==='charge'){
      const chargeExtra=(m.charge||0)+talentValue(p,'w_charge');const distance=warriorChargeDistance(dist,chargeExtra),duration=clamp(distance/470,.16,.46);
      p.chargeMotion={dx:ax,dy:ay,elapsed:0,duration,distance,radius:s.r,damage,pierce:!!m.pierce,guard:m.guard||0,hitIds:[],trailAt:-1};
      p.inv=Math.max(p.inv,duration+.035);flash('chargeStart',p.x,p.y,0,p.id,{ttl:.10});advanceCharge(p,dt);break;
     }
     if(kind==='break'){x=p.x+ax*Math.min(WR.breakOffset,dist);y=p.y+ay*Math.min(WR.breakOffset,dist)}
     if(kind==='trap'){x=p.x;y=p.y;p.traps.push({x,y,r:s.r,damage,ttl:9,mods:m});flash(kind,x,y,s.r,p.id,p.job==='archer'?{archerTint:archerVisualTint('trap',m)}:{});continue}
     const targets=kind==='triple'||kind==='backshot'?line(460,55).slice(0,m.pierce?3:1):sight(p.x,p.y,x,y,g.walls)?livingTargets(x,y,s.r):[];
     for(const e of targets){hit(e,p,damage,kind);if(fenrirGuardActive(e)||fenrirReactiveDodging(e))continue;if(kind==='ice'){e.frozen=(spec==='storm'?3.5:2.5)+(m.freeze||0)+talentValue(p,'m_ice')+talentValue(p,'m_chill');e.slow=e.frozen}if(kind==='break'){e.armor=(spec==='vanguard'?7:5)+(m.armor||0)+talentValue(p,'w_sunder');if(warriorKitEnabled(p)&&e.warriorWoundOwner===p.id&&e.warriorWoundUntil>g.time)e.warriorWoundBroken=true;}if(m.dot){e.dot=m.dot;e.dotUntil=m.duration;e.dotTick=.8;if(g.fenrirBossPreview)e.trialDotOwner=p.id;}if(m.stun&&e.kind!=='boss'){e.frozen=Math.max(e.frozen,m.stun);delete e.telegraph;}}
     const chain=Math.min(5,(m.chain||0)+(kind==='lightning'?talentValue(p,'m_chain'):0));if(chain){const first=targets[0];if(first)for(const e of g.enemies.filter(e=>e.hp>0&&!venomHidden(e)&&!fenrirBossHidden(e)&&!chapter4Hidden(e)&&!c5Hidden(e)&&!targets.includes(e)&&Math.hypot(e.x-first.x,e.y-first.y)<180&&sight(first.x,first.y,e.x,e.y,g.walls)).slice(0,chain)){hit(e,p,damage*.65,kind);flash('lightning',e.x,e.y,30,p.id,{fromX:first.x,fromY:first.y});}}if(kind==='backshot'){move(p,-ax*(100+(m.back||0)),-ay*(100+(m.back||0)));p.inv=Math.max(p.inv,(spec==='ranger'?.7:.3)+(m.inv||0));}
     afterTalentArea(p,kind,x,y,s.r,targets.length);
     if(kind==='spin'&&warriorKitEnabled(p)&&p.warriorRallyComboUntil>g.time&&warriorRallyDefense(p)>0){p.warriorRallyComboUntil=0;p.cooldowns[a]=Math.max(0,p.cooldowns[a]-talentValue(p,'w_kit_vanguard'));flash('combo',p.x,p.y-32,0,p.id,{ttl:.65,text:'戰意連攜'});}
     if(kind==='spin'&&activeRelic(p)==='thorn_sweep')echo(p,'spin',x,y,s.r*.86,damage*.40,.35);
     if(kind==='ice'&&activeRelic(p)==='frost_domain'&&sight(p.x,p.y,x,y,g.walls))echo(p,'ice',x,y,s.r*.76,damage*.25,1,{ticks:3,field:true});
     flash(kind,x,y,s.r,p.id,{job:p.job,facing:p.facing,fromX:p.x,fromY:p.y,toX:x,toY:y});
   }
   if(cage)Object.assign(p,wardenCageLimit(beforeWarden,p,cage));
 }
 for(const p of g.players){
  const b=p.chargeBat;if(!b)continue;
  if(p.hp<=0||p.disconnected||g.time>=b.until-1e-8){p.chargeBat=null;continue;}
  b.age+=dt;b.attackPose=Math.max(0,b.attackPose-dt);
  const fx=p.x+Math.sin(p.facing||0)*BAT_CHARGE.offset,fy=p.y-Math.cos(p.facing||0)*BAT_CHARGE.offset;
  const delta=Math.hypot(fx-b.x,fy-b.y),[mx,my]=unit(fx-b.x,fy-b.y);
  if(delta>6)moveOnFloor(b,mx*Math.min(delta,BAT_CHARGE.followSpeed*dt),my*Math.min(delta,BAT_CHARGE.followSpeed*dt),g.walls,8);
  if(b.shots<=0||g.time+1e-8<b.shotAt)continue;
  // Consume scheduled shots even with no eligible target. No banking or expiry extension.
  b.shots--;b.shotAt+=batInterval(b.tier);
  const target=g.enemies.filter(e=>e.hp>0&&!e.ritual&&!e.awakenTime&&!mushroomAirborne(e)&&!kingHidden(e)&&!venomHidden(e)&&!fenrirBossHidden(e)&&!chapter4Hidden(e)&&!c5Hidden(e)&&Math.hypot(e.x-b.x,e.y-b.y)<=BAT_CHARGE.range&&sight(b.x,b.y,e.x,e.y,g.walls)).sort((a,c)=>Math.hypot(a.x-b.x,a.y-b.y)-Math.hypot(c.x-b.x,c.y-b.y))[0];
  if(!target)continue;
  let [dx,dy]=unit(target.x-b.x,target.y-b.y);if(!dx&&!dy){dx=Math.cos(b.facing);dy=Math.sin(b.facing);}const a=Math.atan2(dy,dx);b.facing=a;b.attackPose=.24;
  if(b.tier===1){
   g.projectiles.push({type:'batChargeBolt',owner:p.id,x:b.x,y:b.y,dx,dy,angle:a,speed:760,left:BAT_CHARGE.range,delay:0,radius:0,damage:b.damage,statScale:0,kind:'batChargeHit',pierce:1,hitIds:[],fromX:b.x,fromY:b.y});
   flash('batChargeFire',b.x,b.y,0,p.id,{ttl:.24,facing:a});
  }else{
   let end=0;
   for(let d=4;d<=BAT_CHARGE.range;d+=4){const x=b.x+dx*d,y=b.y+dy*d;if(x<38||x>(g.arenaWidth||960)-38||y<38||y>602||blocked(x,y,g.walls,4))break;end=d;}
   const hits=g.enemies.filter(e=>{const x=e.x-b.x,y=e.y-b.y,along=x*dx+y*dy;return e.hp>0&&!e.ritual&&!e.awakenTime&&!mushroomAirborne(e)&&!kingHidden(e)&&!venomHidden(e)&&!fenrirBossHidden(e)&&!chapter4Hidden(e)&&!c5Hidden(e)&&along>=0&&along<=end&&Math.abs(x*dy-y*dx)<=BAT_CHARGE.beamHalfWidth+(e.kind==='boss'?33:21)&&sight(b.x,b.y,e.x,e.y,g.walls);}).sort((e,c)=>(e.x-c.x)*dx+(e.y-c.y)*dy).slice(0,3);
   if(hits.length===3){const last=hits[2];end=Math.min(end,Math.max(4,(last.x-b.x)*dx+(last.y-b.y)*dy+10));}
   for(const [i,e] of hits.entries()){const hp=e.hp;hit(e,p,b.damage*batWeight(i),'batChargeHit',0,b);if(e.hp<hp)flash('batChargeImpact',e.x,e.y,0,p.id,{ttl:.30,tier:2,facing:a});}
   flash('batChargeBeam',b.x,b.y,0,p.id,{ttl:.36,facing:a,length:end,halfWidth:BAT_CHARGE.beamHalfWidth,toX:b.x+dx*end,toY:b.y+dy*end});
  }
 }
 for(const p of g.players)if(p.job==='summoner')tickSummons(g,p,dt,{hit,flash,tv:talentValue,relic:activeRelic(p),shoot(owner,s,target,damage,pierce,slow,kind){
  const [dx,dy]=unit(target.x-s.x,target.y-s.y);g.projectiles.push({type:'summonFeather',owner:owner.id,x:s.x,y:s.y,dx,dy,speed:680,left:400,damage,statScale:.35,kind:kind||'summonFeather',mods:{slow},pierce,hitIds:[],fromX:s.x,fromY:s.y,angle:Math.atan2(dy,dx)});
 }});
 updateProjectiles();partyFieldLink(g,flash);
 for(const p of g.players){enforceSkillFloors(p,g.time);tickShieldBudget(p,dt);}
 const living=g.players.filter(p=>p.hp>0);
 function beginRitual(e,phase=2){
  const base=bossRitual(g.stage,e.secretGuardian),type=phase===3?(base==='shield'?'channel':'shield'):base,ids=[];
  for(const [j,pos] of ritualCorePositions(e,g.walls,isRoseDragon(g.stage,e)).entries()){const id=e.id+'-core-'+phase+'-'+j,baseHp=Math.max(90,Math.round(e.maxHp/moonKnightHpScale(e)*.11)),level=g.players[0]?.profile.level||1,hp=balanced(g)?Math.max(45,Math.round(e.maxHp/moonKnightHpScale(e)*(type==='channel'?.055:.075))):g.tiered?Math.min(baseHp,type==='channel'?120+6*level:200+12*level):baseHp;ids.push(id);g.enemies.push({id,kind:'sentry',ritualAnchor:true,...pos,hp,maxHp:hp,cd:999,slow:0,armor:0,frozen:999,pattern:0});}
  e.ritual={type,ids,remaining:type==='channel'?(g.stage==='pollen'?6:5):0,heal:!e.secretGuardian&&(!g.endgameMode||g.endgameMode==='bloomRush')&&g.stage==='pollen'&&phase===2};e.cd=1;delete e.telegraph;
  flash('combo',e.x,e.y,48,e.id,{ttl:1.4,text:e.ritual.heal?'破壞核心，阻止首領治癒！':type==='channel'?'破壞核心，阻止儀式！':'破壞雙核心解除護盾'});
 }
 function processRitual(e){
  const r=e.ritual;if(!r)return false;const alive=g.enemies.filter(a=>r.ids.includes(a.id)&&a.hp>0);
  if(!alive.length){delete e.ritual;e.awakenTime=0;e.cd=2;e.frozen=Math.max(e.frozen||0,1.4);flash('combo',e.x,e.y,40,e.id,{ttl:1.2,text:'封印破裂！'});return false;}
  if(r.type==='channel'){r.remaining-=dt;if(r.remaining<=0){for(const a of alive)a.hp=0;delete e.ritual;e.awakenTime=0;e.cd=1;if(r.heal){const amount=Math.min(e.maxHp-e.hp,Math.round(e.maxHp*.10));e.hp+=amount;flash('heal',e.x,e.y,65,e.id,{ttl:1,text:'首領治癒 +'+amount});}else enemyStrike(e,ritualZones(e,g.stage),'封印崩裂');return true;}}
  e.walk=0;return true;
 }
 function enemyStrike(e,zones,pattern,options={}){
  const hitIds=options.hitIds,eligible=a=>!hitIds?.includes(a.id),collides=a=>zones.some(z=>attackContains(a,z)),mark=a=>{if(hitIds&&!hitIds.includes(a.id))hitIds.push(a.id);};
  const boss=e.kind==='boss',angry=boss&&e.hp<e.maxHp*.48,wolf=['wolf','lava_lizard','frost_wolf','root_wolf'].includes(e.kind),ranged=rangedMonster(e.kind),sentry=armoredMonster(e.kind);
  if(!options.secondary){e.attackPose=.26;if(g.expedition||g.party)e.recovery=bossOpening(e,pattern);e.attackFacing=e.leap?e.facing:Number.isFinite(zones[0].angle)?zones[0].angle:Math.atan2(zones[0].y-e.y,zones[0].x-e.x);}if(!options.noFx)for(const z of zones)flash('enemy',z.x,z.y,z.radius,e.id,{pattern,monster:e.kind,inner:z.inner,...(z.shape?{shape:z.shape,angle:z.angle,halfAngle:z.halfAngle,halfWidth:z.halfWidth,shift:z.shift}:{}),ttl:wardenPattern(pattern)?.88:foxBossPattern(pattern)?.85:kingPattern(pattern)?.82:dragonPattern(pattern)?.95:moonPattern(pattern)?.72:frostBearPattern(pattern)||mushroomAttack(pattern)||treantPattern(pattern)?(pattern===TREANT_PATTERNS[2]?TREANT_RETRACT:pattern===TREANT_SPIKES?.70:1.12):crystalPattern(pattern)?.90:.42,fromX:e.x,fromY:e.y});
  for(const p of living)if(eligible(p)){if(rewardTimedDodge(p,zones)){variantDodge(p);fenrirGain(p,14+talentValue(p,'fn_perfect'));flash('combo',p.x,p.y-46,0,p.id,{ttl:.72,text:'完美閃避 · CD−0.25s'});}const d=p.foxDodgeOrigin;if(d?.ttl>0&&zones.some(z=>attackContains(d,z))&&(p.inv>0||!zones.some(z=>attackContains(p,z))))foxDodgeReward(p);}
  for(const p of living)if(p.hp>0&&eligible(p)&&collides(p)){
   mark(p);if(p.inv>0){foxDodgeReward(p);continue;}
   const parry=p.job==='lancer'&&p.lanceParry?.left>0?p.lanceParry:null; if(parry)p.lanceParry=null;const perfectGuard=!!parry||rewardTimedGuard(p);if(perfectGuard){markPartyLink(g,p,e,'shieldMoon');variantDodge(p,true);if(warriorKitEnabled(p))p.warriorCounterUntil=g.time+4+talentValue(p,'w_kit_bash');flash('combo',p.x,p.y-46,0,p.id,{ttl:.72,text:'精準格擋'});}const dmg=Math.round(c5Damage(g.stage,e,pattern)*chapter4Damage(g.stage,e,pattern)*fenrirDamageScale(pattern)*roseDamageScale(pattern)*rootDamageScale(pattern)*amberDamageScale(pattern)*venomDamageScale(pattern)*bloomDamageScale(pattern)*starDamageScale(pattern)*wardenDamageScale(pattern)*foxBossScale(pattern)*kingDamageScale(pattern)*dragonDamageScale(pattern)*moonDamageScale(pattern)*crystalDamageScale(pattern)*treantDamageScale(pattern)*(c5Mob(e.kind)?.damage??iceMob(e.kind)?.damage??(boss?(angry?34:29):wolf?19:ranged?17:sentry?25:13))*difficultyDamage(g)*(e.elite?1.30:1)*(AFFIXES[e.difficultyAffix]?.damage||1)*(e.phase3?1.15:1)*mushroomDamageScale(e,pattern)*(options.persistent?1:nativeWeakness(e,g.time))*(g.expedition&&boss&&angry?1.2:1)*(perfectGuard?.10:(p.shield>0&&(!balanced(p)||!p.shieldRecovery))?.25:1)*combatBonuses(p).defense*enemyDamageFactor(g)*(options.persistent?1:mageWardFactor(p,g.time,combatBonuses(p).defense)));
   const wasShielded=p.shield>0&&(!balanced(p)||!p.shieldRecovery);const raw=Math.round(c5Damage(g.stage,e,pattern)*chapter4Damage(g.stage,e,pattern)*fenrirDamageScale(pattern)*roseDamageScale(pattern)*rootDamageScale(pattern)*amberDamageScale(pattern)*venomDamageScale(pattern)*bloomDamageScale(pattern)*starDamageScale(pattern)*wardenDamageScale(pattern)*foxBossScale(pattern)*kingDamageScale(pattern)*dragonDamageScale(pattern)*moonDamageScale(pattern)*crystalDamageScale(pattern)*treantDamageScale(pattern)*(c5Mob(e.kind)?.damage??iceMob(e.kind)?.damage??(boss?(angry?34:29):wolf?19:ranged?17:sentry?25:13))*difficultyDamage(g)*(e.elite?1.30:1)*(AFFIXES[e.difficultyAffix]?.damage||1)*(e.phase3?1.15:1)*mushroomDamageScale(e,pattern)*(options.persistent?1:nativeWeakness(e,g.time))*enemyDamageFactor(g));const redirected=kitRedirect(g,p,raw,dmg,!boss&&zones.length===1&&!zones[0].inner&&zones[0].radius<90&&!/毒|熔|霧|環|儀式/.test(pattern),flash);const hpBeforeStrike=p.hp;p.hp=Math.max(0,p.hp-waterAbsorb(g,p,e,kitGuardAfterRedirect(g,p,redirected),hit,flash,talentValue));const hpLoss=hpBeforeStrike-p.hp;trialStat(g,p.id,'taken',hpLoss);if(pattern===TORNADO_PATTERN&&hpLoss>0&&!perfectGuard&&p.hp>0&&!(p.fenrirFreezeLockUntil>g.time)){p.fenrirFreezeLockUntil=g.time+TORNADO_HIT_COOLDOWN;p.fenrirFrozen=TORNADO_FREEZE_TIME;p.cast=null;p.chargeMotion=null;p.basicCharge=null;p.dodge=null;p.rescueCast=null;flash('combo',p.x,p.y-32,0,p.id,{ttl:.75,text:'冰凍 1 秒'});}afterTalentDamage(g,p,e,wasShielded,hit,flash);if(hpLoss>0&&pattern==='聖羽追印'&&!perfectGuard){p.terrainSlow=Math.max(p.terrainSlow||0,variantSlow(p,.65));flash('combo',p.x,p.y-32,0,p.id,{ttl:.65,text:'聖羽印記'});}if(hpLoss>0&&!perfectGuard&&['赤砂咆哮','裹布束縛','流砂漩擊'].includes(pattern))p.terrainSlow=Math.max(p.terrainSlow||0,variantSlow(p,.65));if(hpLoss>0&&!perfectGuard&&iceMob(e.kind)?.slow)p.terrainSlow=Math.max(p.terrainSlow||0,variantSlow(p,iceMob(e.kind).slow));if(['幽鎖追擊','月鎖束縛','鎖月囚籠','霜牙撲擊','冰晶寒刺','寒極震波','冰魄裂晶','寒霧扇息','冰柱直擊','冰錐亂降','荊棘刺擊','枯萎毒花','腐化藤環','枯花連爆','古根狼撲擊','根脈束縛','古根震環','薔薇斬擊'].includes(pattern))p.terrainSlow=Math.max(p.terrainSlow||0,variantSlow(p,1.6));if(pattern===KING_PATTERNS[0]){const lane=zones.find(z=>attackContains(p,z));if(lane){move(p,Math.cos(lane.angle)*27,Math.sin(lane.angle)*27);p.terrainSlow=Math.max(p.terrainSlow||0,variantSlow(p,.85));}}if(pattern===WARDEN_PATTERNS[0]&&!perfectGuard){const [ux,uy]=unit(e.x-p.x,e.y-p.y),d=Math.max(0,Math.min(wasShielded?25:58,Math.hypot(e.x-p.x,e.y-p.y)-56));move(p,ux*d,uy*d);p.wardenBind=Math.max(p.wardenBind||0,wasShielded?.25:.55);flash('combo',p.x,p.y-40,0,p.id,{ttl:.65,text:'禁錮'});flash('wardenTether',p.x,p.y,0,e.id,{fromX:e.x,fromY:e.y,ttl:.40});}if(pattern===ROSE_PATTERNS[0]&&!perfectGuard){const [ux,uy]=unit(e.x-p.x,e.y-p.y),d=Math.min(wasShielded?9:27,Math.max(0,Math.hypot(e.x-p.x,e.y-p.y)-65));move(p,ux*d,uy*d);}if(pattern===ROSE_RETURN&&!perfectGuard){const [ux,uy]=unit(p.x-e.x,p.y-e.y);move(p,ux*(wasShielded?18:62),uy*(wasShielded?18:62));}if(pattern===ROOT_PATTERNS[0]&&!perfectGuard){p.terrainSlow=Math.max(p.terrainSlow||0,variantSlow(p,1.15));p.wardenBind=Math.max(p.wardenBind||0,wasShielded?.18:.48);flash('combo',p.x,p.y-32,0,p.id,{ttl:.65,text:'根脈束縛'});}if(pattern===ROOT_PATTERNS[2]&&!perfectGuard){const [ux,uy]=unit(p.x-e.x,p.y-e.y);move(p,ux*(wasShielded?22:76),uy*(wasShielded?22:76));}if(pattern===AMBER_PATTERNS[0]&&!perfectGuard){const lane=zones[0];move(p,Math.cos(lane.angle||0)*(wasShielded?16:52),Math.sin(lane.angle||0)*(wasShielded?16:52));}if(pattern===AMBER_BURST&&!perfectGuard){p.amberFrozen=Math.max(p.amberFrozen||0,wasShielded?.25:.85);p.wardenBind=Math.max(p.wardenBind||0,p.amberFrozen);p.cast=null;p.chargeMotion=null;flash('combo',p.x,p.y-32,0,p.id,{ttl:.7,text:'琥珀凝固'});}if(pattern===VENOM_PATTERNS[1]&&!perfectGuard){p.terrainSlow=Math.max(p.terrainSlow||0,variantSlow(p,wasShielded?.45:1.2));}if(pattern===BLOOM_PATTERNS[0]&&!perfectGuard){const [ux,uy]=unit(p.x-e.x,p.y-e.y);move(p,ux*(wasShielded?14:55),uy*(wasShielded?14:55));}if(pattern===STAR_SATELLITE&&!perfectGuard){const [ux,uy]=unit(p.x-e.x,p.y-e.y);move(p,ux*(wasShielded?12:32),uy*(wasShielded?12:32));}if(pattern===WARDEN_ORB)p.wardenChill=Math.max(p.wardenChill||0,.65);if(pattern===FOX_BOSS_PATTERNS[1]){p.terrainSlow=Math.max(p.terrainSlow||0,variantSlow(p,1.3));flash('combo',p.x,p.y-32,0,p.id,{ttl:.65,text:'魅惑・緩速'});}if(pattern===DRAGON_PATTERNS[1])applyDragonBurn(p,Math.max(1,Math.min(3,Math.round(raw*.07))));if(pattern===VENOM_BOLT)applyVenomPoison(p,g.time);if(pattern===MUSHROOM_POISON)applyMushroomPoison(p,Math.max(1,Math.min(4,Math.round(raw*.08))));else if(p.gearKit&&pattern!==BLOOM_POLLEN&&/毒霧|毒孢|毒花|枯萎毒/.test(pattern)&&!p.mushroomPoisonDamage){p.cleansePoison=2;p.poisonTick=1;}p.inv=.3;p.hurtTime=.19;if(hpLoss>0)flash('hurt',p.x,p.y-20,0,p.id,{ttl:.7,text:'−'+hpLoss,shielded:wasShielded||perfectGuard,target:p.id});if(g.expedition&&hpLoss>0)flash('playerImpact',p.x,p.y,18,p.id,{ttl:.20,heavy:boss});
   if(parry&&p.hp>0){const before=p.hp;p.hp=Math.min(p.maxHp,p.hp+Math.round(p.maxHp*talentValue(p,'l_parryheal')/100));recordTrainingHealing(g,p.hp-before);if(e.hp>0&&Math.hypot(e.x-p.x,e.y-p.y)<=parry.r&&sight(p.x,p.y,e.x,e.y,g.walls)){hit(e,p,parry.damage,'lanceParry');flash('lanceThrust',p.x,p.y,parry.r,p.id,{facing:Math.atan2(e.y-p.y,e.x-p.x),ttl:.53,text:'架槍反擊'});}}
   const counter=talentValue(p,'w_counter');if(counter&&p.hp>0&&wasShielded&&!p.procs.counter&&e.hp>0&&Math.hypot(e.x-p.x,e.y-p.y)<=145&&sight(p.x,p.y,e.x,e.y,g.walls)){p.procs.counter=2;hit(e,p,counter,'guard',0);flash('warriorCounterHit',e.x,e.y,22,p.id,{ttl:.60,text:'格擋反擊',facing:Math.atan2(e.y-p.y,e.x-p.x)});}
  }
  for(const p of living)if(p.foxDouble?.hp>0&&eligible(p.foxDouble)&&collides(p.foxDouble)){const f=p.foxDouble;mark(f);f.hp=Math.max(0,f.hp-Math.max(1,Math.round(c5Damage(g.stage,e,pattern)*chapter4Damage(g.stage,e,pattern)*fenrirDamageScale(pattern)*roseDamageScale(pattern)*rootDamageScale(pattern)*amberDamageScale(pattern)*venomDamageScale(pattern)*bloomDamageScale(pattern)*starDamageScale(pattern)*wardenDamageScale(pattern)*foxBossScale(pattern)*kingDamageScale(pattern)*dragonDamageScale(pattern)*moonDamageScale(pattern)*crystalDamageScale(pattern)*treantDamageScale(pattern)*(boss?29:19)*difficultyDamage(g)*mushroomDamageScale(e,pattern)*(options.persistent?1:nativeWeakness(e,g.time))*f.defense)));}
  if(g.specialQuest)riceVehicleDamage(g,e,zones,flash);
  const altarDamage=hitIds?.includes('crystal-objective')?0:strikeObjective(g,e,zones);if(altarDamage){if(hitIds)hitIds.push('crystal-objective');const q=g.room.objective;flash('hurt',q.x,q.y-30,0,e.id,{ttl:.72,text:'祭壇 −'+altarDamage});}
  for(const s of liveSummons(g))if(eligible(s)&&collides(s)){mark(s);
   const damage=(pattern===FENRIR_ROCK?fenrirDamageScale(pattern):1)*roseDamageScale(pattern)*rootDamageScale(pattern)*amberDamageScale(pattern)*venomDamageScale(pattern)*bloomDamageScale(pattern)*starDamageScale(pattern)*wardenDamageScale(pattern)*foxBossScale(pattern)*kingDamageScale(pattern)*dragonDamageScale(pattern)*moonDamageScale(pattern)*crystalDamageScale(pattern)*treantDamageScale(pattern)*(c5Mob(e.kind)?.damage??iceMob(e.kind)?.damage??(boss?(angry?34:29):wolf?19:ranged?17:sentry?25:13))*difficultyDamage(g)*(e.elite?1.30:1)*(AFFIXES[e.difficultyAffix]?.damage||1)*(e.phase3?1.15:1)*mushroomDamageScale(e,pattern)*(options.persistent?1:nativeWeakness(e,g.time))*enemyDamageFactor(g);
   hurtSummon(g,s,damage,talentValue,flash);
  }
  if(['毒霧','枯萎毒花','毒孢噴灑','毒翼落粉','毒花蛇吐息',MUSHROOM_POISON].includes(pattern)){for(const z of zones)g.hazards.push({x:z.x,y:z.y,radius:z.radius*.88,ttl:4,tick:.5,kind:'poison',...(chapterMob(g,e)?.role==='control'?{chapterMobPoison:true,owner:e.id}:{}),...(pattern===MUSHROOM_POISON?{mushroom:true,damageScale:mushroomDamageScale(e,pattern)}:{})});}
  if(pattern===DRAGON_PATTERNS[0])for(const z of zones)g.hazards.push({x:z.x,y:z.y,radius:z.radius,ttl:DRAGON_LAVA_TIME,tick:.65,kind:'lava',dragonLava:true,owner:e.id,damageScale:.34});
  if(['龍息熔流','餘燼落火'].includes(pattern)) for(const z of zones)g.hazards.push({x:z.x,y:z.y,radius:z.radius*.85,ttl:3.2,tick:.65,kind:'lava'});
  if(!options.secondary){chapterMobRest(g,e);e.cd=(angry?(g.expedition?.48:.75):boss?1.1:e.elite?.72:.95)*(AFFIXES[e.difficultyAffix]?.cooldown||1)*(e.phase3?.78:1);}
 }
 for(const e of g.enemies){
  if(e.hp<=0)continue;
  if(e.kind==='treantFlower'){e.plantAge=(e.plantAge||0)+dt;if(!g.enemies.some(a=>a.id===e.plantOwner&&a.hp>0)){e.hp=0;continue;}e.walk=0;delete e.recoil;}
  const fenrirBleedOwner=e.fenrirBleed?.owner,wolfBleed=fenrirBleedTicks(e,dt);if(wolfBleed>0&&!e.awakenTime&&!e.ritual&&!mushroomAirborne(e)&&!kingHidden(e)&&!venomHidden(e)&&!fenrirBossHidden(e)&&!chapter4Hidden(e)&&!c5Hidden(e)){const before=e.hp;if(!blockFenrirGuard(e)&&!absorbAmber(e,wolfBleed))e.hp=Math.min(e.hp,Math.max(bossHpFloor(g,e),e.hp-fenrirReceivedDamage(e,wolfBleed,'physical')));if(e.hp<before){recordTrainingDamage(g,'dot',before-e.hp);trialStat(g,fenrirBleedOwner||'unassigned','damage',before-e.hp);flash('damage',e.x,e.y-20,0,e.id,{ttl:.58,dot:true,text:'流血 '+(before-e.hp)});}if(!e.hp)continue;}if(!e.fenrirBoss){tickEnemyDepth(e,dt);e.mobRest=Math.max(0,(e.mobRest||0)-dt);e.attackPose=Math.max(0,(e.attackPose||0)-dt);e.awakenTime=Math.max(0,(e.awakenTime||0)-dt);}if(e.dotUntil>0){e.dotUntil-=dt;e.dotTick-=dt;if(e.dotTick<=0){e.dotTick=.8;if(!e.awakenTime&&!e.ritual&&!mushroomAirborne(e)&&!kingHidden(e)&&!venomHidden(e)&&!fenrirBossHidden(e)&&!chapter4Hidden(e)&&!c5Hidden(e)){const before=e.hp;if(!blockFenrirGuard(e)&&!absorbAmber(e,e.dot||0))e.hp=Math.min(e.hp,Math.max(bossHpFloor(g,e),e.hp-fenrirReceivedDamage(e,e.dot||0,fenrirDamageType(g.players.find(p=>p.id===e.trialDotOwner)))));recordTrainingDamage(g,'dot',before-e.hp);if(g.fenrirBossPreview)trialStat(g,e.trialDotOwner||'unassigned','damage',before-e.hp);if(!fenrirGuardActive(e))flash('damage',e.x,e.y-20,0,e.id,{ttl:.6,dot:true,text:String(before-e.hp)});}if(!e.hp)continue;}}
  for(const pulse of nativePulses(e,g.time)){
   if(e.hp<=0||e.ritualAnchor||e.awakenTime||e.ritual||mushroomAirborne(e)||kingHidden(e)||venomHidden(e)||fenrirBossHidden(e)||chapter4Hidden(e)||c5Hidden(e)||e.fenrirForm==='transform'||fenrirReactiveDodging(e)||blockFenrirGuard(e))continue;
   const owner=g.players.find(p=>p.id===pulse.owner&&p.hp>0&&!p.disconnected);if(!owner)continue;
   const damage=fenrirReceivedDamage(e,pulse.damage,pulse.damageType);
   if(absorbAmber(e,damage))continue;
   const before=e.hp;e.hp=Math.min(e.hp,Math.max(bossHpFloor(g,e),e.hp-damage));const delta=before-e.hp;
   if(delta>0){recordTrainingDamage(g,'dot',delta);trialStat(g,owner.id,'damage',delta);damageThreat(g,e,owner,delta);flash('damage',e.x,e.y-20,0,owner.id,{ttl:.6,dot:true,text:pulse.label+' '+delta,target:e.id});}
  }
  if(e.hp<=0)continue;
  if(e.fenrirBoss){tickMoonMarks(e,dt);const locked=g.party&&(e.telegraph||e.fenrirCast||e.fenrirDash||e.fenrirHowl)?living.find(p=>p.id===e.targetId&&p.hp>0):null;const normalTarget=locked||(g.party?partyThreatTarget(g,e,dt):null)||living.filter(p=>p.hp>0).sort((a,b)=>Math.hypot(a.x-e.x,a.y-e.y)-Math.hypot(b.x-e.x,b.y-e.y))[0];const target=selectTeamPrimary(g,e,normalTarget,dt);if(g.party)e.targetId=target?.id||'';const strike=(o,z,pattern,opt)=>{const old=living.reduce((v,p)=>v+p.hp,0);enemyStrike(o,z,pattern,opt);return Math.max(0,old-living.reduce((v,p)=>v+p.hp,0));};const oldForm=e.fenrirForm;tickFenrirBoss(e,dt,target,strike,flash,Math.random,teamChallenge(g)?(p,pattern,segment)=>selectTeamContinuation(g,e,p,pattern,segment):null,{players:living,teamChallenge:teamChallenge(g),move:(o,dx,dy)=>move(o,dx,dy),speed:p=>characterEngineStats(g,p).currentMove});if(g.fenrirBossPreview){if(oldForm==='human'&&e.fenrirForm==='transform')g.trialPhase1End=g.time;if(oldForm==='transform'&&e.fenrirForm==='wolf')g.trialWolfStart=g.time;}tickTeamPressure(g,e,dt,strike,flash);continue;}
  if(c5Boss(g.stage,e)){e.hit=Math.max(0,(e.hit||0)-dt);e.slow=Math.max(0,(e.slow||0)-dt);e.armor=Math.max(0,(e.armor||0)-dt);e.frozen=Math.max(0,(e.frozen||0)-dt);tickMoonMarks(e,dt);chapter5BossTick(g,e,dt,living,enemyStrike,flash,move,p=>characterEngineStats(g,p).currentMove||160);continue;}
  if(chapter4Boss(g.stage,e)){
   e.hit=Math.max(0,(e.hit||0)-dt);e.slow=Math.max(0,(e.slow||0)-dt);e.armor=Math.max(0,(e.armor||0)-dt);e.frozen=Math.max(0,(e.frozen||0)-dt);tickMoonMarks(e,dt);
   chapter4Tick(g,e,dt,living,enemyStrike,flash,move,Math.random);continue;
  }
  if(e.dragonOpening&&!(e.recovery>0))delete e.dragonOpening;
  if(e.kingOpening&&!(e.recovery>0))delete e.kingOpening;
  if(e.foxBossOpening&&!(e.recovery>0))delete e.foxBossOpening;
  if(e.wardenOpening&&!(e.recovery>0))delete e.wardenOpening;
  if(e.venomOpening&&!(e.recovery>0))delete e.venomOpening;
  if(e.amberOpening&&!(e.recovery>0))delete e.amberOpening;
  if(e.rootOpening&&!(e.recovery>0))delete e.rootOpening;
  if(e.roseOpening&&!(e.recovery>0))delete e.roseOpening;
  if(e.roseHaste>0)e.roseHaste=Math.max(0,e.roseHaste-(e.recovery>0||e.ritual?0:dt));
  const roseBusy=isBlackRose(g.stage,e)&&(rosePattern(e.telegraph?.pattern)||e.roseOpening||g.hazards.some(h=>roseCasting(h)&&h.owner===e.id&&h.ttl>0));
  const rootBusy=isAncientRoot(g.stage,e)&&(rootPattern(e.telegraph?.pattern)||e.rootOpening||g.hazards.some(h=>rootCasting(h)&&h.owner===e.id&&h.ttl>0));
  const amberBusy=isAmberBeetle(g.stage,e)&&(amberPattern(e.telegraph?.pattern)||e.amberCharge||e.amberCocoon||e.amberOpening||g.hazards.some(h=>h.kind==='amberFall'&&h.owner===e.id&&h.ttl>0));
  const venomBusy=isVenomSerpent(g.stage,e)&&(venomPattern(e.telegraph?.pattern)||e.venomOpening||g.hazards.some(h=>venomCasting(h)&&h.owner===e.id&&h.ttl>0));
  if(e.bloomOpening&&!(e.recovery>0))delete e.bloomOpening;
  const bloomBusy=isBloomBoss(g.stage,e)&&(bloomPattern(e.telegraph?.pattern)||e.bloomOpening||g.hazards.some(h=>bloomCasting(h)&&h.owner===e.id&&h.ttl>0));
  if(e.starOpening&&!(e.recovery>0))delete e.starOpening;
  const treantBusy=isTreant(g,e)&&(treantVineSequence(e.telegraph)||e.telegraph?.pattern===TREANT_PATTERNS[1]);
  const starBusy=isStarCrown(g.stage,e)&&(starPattern(e.telegraph?.pattern)||e.starOpening||g.hazards.some(h=>starHazard(h)&&h.owner===e.id&&h.ttl>0));
  const wardenBusy=isMoonWarden(g.stage,e)&&(wardenPattern(e.telegraph?.pattern)||e.wardenOpening);
  if(g.stage==='moonprison'&&['locksentinel','shadowbat'].includes(e.kind))e.wardenGlow=g.enemies.some(a=>isMoonWarden(g.stage,a)&&a.hp>0&&a.telegraph?.pattern===WARDEN_PATTERNS[1]);
  if(g.stage==='shrine'&&e.kind==='wisp')e.foxResonance=g.enemies.some(a=>isShrineFox(g.stage,a)&&a.hp>0&&a.telegraph?.pattern===FOX_BOSS_PATTERNS[0]);
  const foxBusy=isShrineFox(g.stage,e)&&(foxBossPattern(e.telegraph?.pattern)||e.foxBossOpening||g.hazards.some(h=>h.kind==='foxGhostVolley'&&h.owner===e.id&&h.ttl>0));
  const kingBusy=isPhantomKing(g.stage,e)&&(kingPattern(e.telegraph?.pattern)||e.kingOpening);
  const dragonBusy=isVolcanoDragon(g.stage,e)&&(dragonPattern(e.telegraph?.pattern)||e.dragonOpening||g.hazards.some(h=>isDragonHazard(h)&&h.owner===e.id&&h.ttl>0));
  if(g.expedition&&e.kind==='boss'&&!e.mushroomChild&&!e.phase2&&e.hp<e.maxHp*(isBlackRose(g.stage,e)?.50:.48)&&!bossSequenceBusy(e)&&!dragonBusy&&!kingBusy&&!foxBusy&&!wardenBusy&&!starBusy&&!treantBusy&&!bloomBusy&&!venomBusy&&!amberBusy&&!rootBusy&&!roseBusy&&!(isMoonKnight(g,e)&&[MOON_PATTERNS[2],MOON_PATTERNS[3],MOON_COLLAPSE_RETURN].includes(e.telegraph?.pattern))){e.phase2=true;e.phaseCast=0;e.recovery=0;e.awakenTime=1.0;e.cd=.9;delete e.telegraph;delete e.crystalCharge;flash('enemy',e.x,e.y,90,e.id,{ttl:1,text:'第二階段・覺醒'});if(chapterRitualRequired(g,e)||g.advanced&&(!g.tiered||e.secretGuardian||['nightmare','abyss'].includes(g.difficulty)))beginRitual(e);else {const kind=g.stage==='forest'?'wolf':g.stage==='marsh'?'spore':g.stage==='ruins'?'wisp':g.stage==='volcano'?'ember':g.stage==='castle'?'mirror':g.stage==='moonprison'?'locksentinel':g.stage==='frost'?'ice_sprite':g.stage==='astral'?'star_knight':g.stage==='bloom'?'thornling':CHAPTER_THREE_REINFORCE[g.stage]||'phantom';for(let j=0;j<(g.hard?2:1);j++){const pos=freePosition(e.x+(j?100:-100),e.y+70,g.walls);g.enemies.push({id:e.id+'-reinforce-'+j,kind,...pos,hp:Math.round(e.maxHp/moonKnightHpScale(e)*.14),maxHp:Math.round(e.maxHp/moonKnightHpScale(e)*.14),cd:1.5,slow:0,armor:0,frozen:0,pattern:0});}}}
  if((chapterThirdPhase(g,e)||g.tiered&&g.difficulty==='abyss')&&e.kind==='boss'&&!e.mushroomChild&&e.phase2&&!e.phase3&&!e.ritual&&!(e.awakenTime>0)&&e.hp<e.maxHp*.22&&!bossSequenceBusy(e)&&!dragonBusy&&!kingBusy&&!foxBusy&&!wardenBusy&&!starBusy&&!treantBusy&&!bloomBusy&&!venomBusy&&!amberBusy&&!rootBusy&&!roseBusy&&!(isMoonKnight(g,e)&&[MOON_PATTERNS[2],MOON_PATTERNS[3],MOON_COLLAPSE_RETURN].includes(e.telegraph?.pattern))){e.phase3=true;e.phaseCast=0;e.recovery=0;e.awakenTime=1;e.cd=.65;delete e.telegraph;delete e.crystalCharge;flash('enemy',e.x,e.y,90,e.id,{ttl:1.1,text:g.stage==='rose'?'第三階段・黑薔薇終焉':'第三階段・深淵解放'});beginRitual(e,3);}
  if(e.ritualAnchor){e.hit=Math.max(0,(e.hit||0)-dt);e.walk=0;continue;}if(processRitual(e)){e.hit=Math.max(0,(e.hit||0)-dt);continue;}
  e.hit=Math.max(0,(e.hit||0)-dt);e.stagger=Math.max(0,(e.stagger||0)-dt);if(e.recoil?.time>0){const a=e.recoil,part=Math.min(a.left,a.left*dt/a.time);move(e,a.dx*part,a.dy*part);a.left-=part;a.time=Math.max(0,a.time-dt);}e.armor=Math.max(0,e.armor-dt);e.frozen=Math.max(0,e.frozen-dt);
  tickMoonMarks(e,dt);
  e.foxVulnerable=Math.max(0,(e.foxVulnerable||0)-dt);
  if(e.trainingDummy){e.walk=0;continue;}
  if(g.stage==='rose'&&e.kind!=='boss'&&!e.ritualAnchor&&g.enemies.some(a=>isBlackRose(g.stage,a)&&a.hp>0&&([ROSE_PATTERNS[2],ROSE_PATTERNS[3]].includes(a.telegraph?.pattern)||a.roseOpening||g.hazards.some(h=>h.kind==='roseFeather'&&h.owner===a.id&&h.ttl>0)))){delete e.telegraph;delete e.leap;e.walk=0;e.cd=Math.max(.9,e.cd);continue;}
  if(e.rootOwner&&!g.enemies.some(a=>a.id===e.rootOwner&&a.hp>0)){e.hp=0;continue;}
  if(g.stage==='roots'&&e.kind!=='boss'&&!e.ritualAnchor&&g.enemies.some(a=>isAncientRoot(g.stage,a)&&a.hp>0&&(a.telegraph?.pattern===ROOT_PATTERNS[2]||a.rootOpening||g.hazards.some(h=>h.kind==='rootWave'&&h.owner===a.id&&h.ttl>0)))){delete e.telegraph;delete e.leap;delete e.recoil;e.walk=0;e.cd=Math.max(.85,e.cd);continue;}
  if(e.rootOwner){
   const owner=g.enemies.find(a=>a.id===e.rootOwner&&a.hp>0);if(!owner){e.hp=0;continue;}e.plantAge=(e.plantAge||0)+dt;
   if(e.frozen>0||e.stagger>0||e.blindUntil>g.time||e.foxCharm>0){e.foxCharm=Math.max(0,(e.foxCharm||0)-dt);e.walk=0;continue;}
   const aim=living.filter(p=>p.hp>0).sort((a,b)=>Math.hypot(a.x-e.x,a.y-e.y)-Math.hypot(b.x-e.x,b.y-e.y))[0];if(!aim)continue;
   e.cd-=dt;e.rootHealCd-=dt;
   if(e.rootSupport&&e.rootHealBudget>0&&e.rootHealCd<=0&&!owner.ritual&&owner.hp<owner.maxHp){const gain=Math.min(owner.maxHp-owner.hp,e.rootHealBudget,Math.max(1,Math.round(owner.maxHp*.004)));owner.hp+=gain;e.rootHealBudget-=gain;e.rootHealCd=3;flash('heal',owner.x,owner.y-20,25,e.id,{ttl:.7,text:'孢子回復 +'+gain,fromX:e.x,fromY:e.y});flash('rootHeal',owner.x,owner.y,22,e.id,{ttl:.55,fromX:e.x,fromY:e.y});}
   const d=Math.hypot(aim.x-e.x,aim.y-e.y);e.facing=Math.atan2(aim.y-e.y,aim.x-e.x);e.walk=0;
   if(d>155){chase(e,aim.x,aim.y,70*dt,g.walls,16);e.walk=1;}
   if(d<330&&e.cd<=0&&sight(e.x,e.y,aim.x,aim.y,g.walls)){g.hazards.push(rootSpore(e,aim));e.attackPose=.25;e.cd=2.1;flash('enemy',e.x,e.y,0,e.id,{pattern:ROOT_SPORE,ttl:.2,soundOnly:true});}continue;
  }
  if(g.stage==='pollen'&&e.kind==='amber_beetle')e.amberGlow=g.enemies.some(a=>isAmberBeetle(g.stage,a)&&a.hp>0&&a.telegraph?.pattern===AMBER_PATTERNS[1]);
  if(g.stage==='pollen'&&e.kind!=='boss'&&!e.ritualAnchor&&g.enemies.some(a=>isAmberBeetle(g.stage,a)&&a.hp>0&&(a.amberCocoon||a.telegraph?.pattern===AMBER_PATTERNS[2]||a.amberOpening))){delete e.telegraph;delete e.leap;e.walk=0;e.cd=Math.max(.9,e.cd);continue;}
  if(e.venomOrder&&!g.enemies.some(a=>a.id===e.venomOrder&&a.hp>0&&a.telegraph?.pattern===VENOM_PATTERNS[2]))delete e.venomOrder;
  if(e.venomRush){
   const c=e.venomRush,owner=g.enemies.find(a=>a.id===c.owner&&a.hp>0);
   if(!owner||e.frozen>0||e.stagger>0||e.foxCharm>0){delete e.venomRush;e.walk=0;continue;}
   const old={x:e.x,y:e.y},want=Math.min(c.length-c.travelled,440*dt),dx=Math.cos(c.angle),dy=Math.sin(c.angle);
   move(e,dx*want,dy*want);const moved=Math.max(0,(e.x-old.x)*dx+(e.y-old.y)*dy);c.travelled+=moved;e.walk=1;e.facing=c.angle;e.attackPose=.2;
   if(moved>.001)enemyStrike(e,crystalTravelZones(old,e,c.halfWidth,c.angle),VENOM_RUSH,{secondary:true,noFx:true,hitIds:c.hitIds});
   if(c.travelled>=c.length-1e-6||moved<want-.1||moved<.001){delete e.venomRush;e.walk=0;e.cd=1.8;}continue;
  }
  if(g.stage==='toxin'&&e.kind!=='boss'&&!e.ritualAnchor&&g.enemies.some(a=>isVenomSerpent(g.stage,a)&&a.hp>0&&(a.telegraph?.pattern===VENOM_PATTERNS[2]||a.venomOpening||g.hazards.some(h=>h.kind==='venomWave'&&h.owner===a.id)))){delete e.telegraph;delete e.leap;e.walk=0;e.cd=Math.max(.9,e.cd);continue;}
  if(e.bloomOwner){
   const owner=g.enemies.find(a=>a.id===e.bloomOwner&&a.hp>0);if(!owner){e.hp=0;continue;}
   e.plantAge=(e.plantAge||0)+dt;e.walk=0;delete e.recoil;delete e.telegraph;
   if(owner.telegraph?.pattern===BLOOM_PATTERNS[2]||g.hazards.some(h=>h.kind==='bloomWave'&&h.owner===owner.id&&h.ttl>0)){e.cd=Math.max(e.cd,.65);continue;}
   if(e.frozen>0||e.stagger>0||e.blindUntil>g.time||e.foxCharm>0){e.foxCharm=Math.max(0,(e.foxCharm||0)-dt);continue;}
   e.cd-=dt;const aim=living.filter(p=>p.hp>0&&Math.hypot(p.x-e.x,p.y-e.y)<465&&sight(e.x,e.y,p.x,p.y,g.walls)).sort((a,b)=>Math.hypot(a.x-e.x,a.y-e.y)-Math.hypot(b.x-e.x,b.y-e.y))[0];
   if(aim&&e.cd<=0){const h=bloomSeed(e,aim);e.facing=h.angle;e.attackPose=.25;e.cd=1.85;g.hazards.push(h);flash('flowerMuzzle',e.x,e.y,10,e.id,{angle:h.angle,ttl:.22});}continue;
  }
  if(g.stage==='bloom'&&e.kind!=='boss'&&!e.ritualAnchor&&g.enemies.some(a=>isBloomBoss(g.stage,a)&&a.hp>0&&(a.telegraph?.pattern===BLOOM_PATTERNS[2]||a.bloomOpening||g.hazards.some(h=>h.kind==='bloomWave'&&h.owner===a.id)))){delete e.telegraph;e.walk=0;e.cd=Math.max(.9,e.cd);continue;}
  if(e.starOwner&&!g.enemies.some(a=>a.id===e.starOwner&&a.hp>0)){e.hp=0;continue;}
  if(e.starLink){const owner=g.enemies.find(a=>a.id===e.starLink&&a.hp>0);if(owner&&(owner.telegraph?.pattern===STAR_PATTERNS[2]||g.hazards.some(h=>h.kind==='starLinks'&&h.owner===owner.id&&h.ttl>0))){e.walk=0;continue;}delete e.starLink;e.cd=1.2;}
  if(g.stage==='astral'&&e.kind!=='boss'&&!e.ritualAnchor&&g.enemies.some(a=>isStarCrown(g.stage,a)&&a.hp>0&&(a.telegraph?.pattern===STAR_PATTERNS[3]||a.starOpening))){delete e.telegraph;e.walk=0;e.cd=Math.max(.9,e.cd);continue;}
  if(e.kingOwner&&!g.enemies.some(a=>a.id===e.kingOwner&&a.hp>0)){e.hp=0;continue;}
  if(e.kingOrder){
   const owner=g.enemies.find(a=>a.id===e.kingOrder.owner&&a.hp>0);
   if(!owner||owner.telegraph?.pattern!==KING_PATTERNS[1]){delete e.kingOrder;delete e.telegraph;e.cd=1;}
   else {if(e.telegraph)e.telegraph.remaining=owner.telegraph.remaining;e.walk=0;continue;}
  }
  if(e.kingCharge){
   const c=e.kingCharge,owner=g.enemies.find(a=>a.id===c.owner&&a.hp>0);
   if(!owner||e.frozen>0||e.stagger>0||e.foxCharm>0){delete e.kingCharge;e.cd=1.2;e.walk=0;continue;}
   const old={x:e.x,y:e.y},want=Math.min(c.length-c.travelled,KING_GHOST_SPEED*dt),dx=Math.cos(c.angle),dy=Math.sin(c.angle);
   move(e,dx*want,dy*want);const moved=Math.max(0,(e.x-old.x)*dx+(e.y-old.y)*dy),before=c.travelled;c.travelled+=moved;e.walk=1;e.facing=c.angle;e.attackPose=.18;
   if(moved>.001){
    enemyStrike(e,crystalTravelZones(old,e,c.halfWidth,c.angle),KING_CHARGE,{secondary:true,noFx:true,hitIds:c.hitIds});
    while(c.nextMist<=c.travelled+1e-8){const d=c.nextMist-before;g.hazards.push(kingFog(old.x+dx*d,old.y+dy*d,owner.id));c.nextMist+=48;}
   }
   if(c.travelled>=c.length-1e-6||moved<want-.1||moved<.001){delete e.kingCharge;e.walk=0;e.cd=2.1;e.recovery=.55;}
   continue;
  }
  // The royal cross's two safe lanes and recovery window must remain readable.
  // Ghosts hold their attacks until the announced sequence has finished.
  if(g.stage==='moonprison'&&e.kind!=='boss'&&!e.ritualAnchor&&g.enemies.some(a=>isMoonWarden(g.stage,a)&&a.hp>0&&(a.telegraph?.pattern===WARDEN_PATTERNS[2]||a.wardenOpening))){delete e.telegraph;e.walk=0;e.cd=Math.max(.9,e.cd);continue;}
  if(g.stage==='shrine'&&e.kind!=='boss'&&!e.ritualAnchor&&g.enemies.some(a=>isShrineFox(g.stage,a)&&a.hp>0&&(a.telegraph?.pattern===FOX_BOSS_PATTERNS[2]||a.foxBossOpening))){delete e.telegraph;e.walk=0;e.cd=Math.max(.9,e.cd);continue;}
  if(g.stage==='castle'&&kingGhost(e)&&g.enemies.some(a=>isPhantomKing(g.stage,a)&&a.hp>0&&(kingHidden(a)||a.kingOpening))){delete e.telegraph;e.walk=0;e.cd=Math.max(.9,e.cd);continue;}
  if(g.stage==='forest'&&e.kind!=='boss'&&e.kind!=='treantFlower'&&!e.ritualAnchor&&g.enemies.some(a=>isTreant(g,a)&&a.hp>0&&treantVineSequence(a.telegraph))){delete e.telegraph;e.walk=0;e.cd=Math.max(.6,e.cd);continue;}
  if(e.kind==='treantFlower'){
   const owner=g.enemies.find(a=>a.id===e.plantOwner&&a.hp>0);
   if(e.foxCharm>0){e.foxCharm=Math.max(0,e.foxCharm-dt);delete e.telegraph;continue;}
   if(!owner||e.frozen>0||e.stagger>0||e.blindUntil>g.time){delete e.telegraph;continue;}
   // Keep both alternating dodge lanes free of unrelated projectile fire.
   if(treantVineSequence(owner.telegraph)){delete e.telegraph;e.cd=Math.max(.5,e.cd);continue;}
   delete e.telegraph;e.cd-=dt;
   const target=living.filter(p=>p.hp>0&&Math.hypot(p.x-e.x,p.y-e.y)<420&&sight(e.x,e.y,p.x,p.y,g.walls)).sort((a,b)=>Math.hypot(a.x-e.x,a.y-e.y)-Math.hypot(b.x-e.x,b.y-e.y))[0];
   if(target&&e.cd<=1e-8){const h=treantPellet(e,target);e.facing=h.angle;e.attackPose=.22;g.hazards.push(h);e.cd=TREANT_FLOWER_CD;flash('flowerMuzzle',e.x,e.y,10,e.id,{angle:h.angle,ttl:.22});}
   continue;
  }
  if(tickEnemyTactic(g,e,dt))continue;
  if(e.foxCharm>0){e.foxCharm=Math.max(0,e.foxCharm-dt);const owner=living.find(p=>p.id===e.charmOwner);if(owner&&e.foxCharm>0){const target=g.enemies.filter(a=>a!==e&&a.hp>0&&!venomHidden(a)&&!fenrirBossHidden(a)&&!a.foxCharm).sort((a,b)=>Math.hypot(a.x-e.x,a.y-e.y)-Math.hypot(b.x-e.x,b.y-e.y))[0];e.walk=0;e.charmTick-=dt;if(target){const d=Math.hypot(target.x-e.x,target.y-e.y);e.facing=Math.atan2(target.y-e.y,target.x-e.x);if(d<135&&sight(e.x,e.y,target.x,target.y,g.walls)){if(e.charmTick<=0){hit(target,owner,e.charmDamage,'foxCharm',.3,e);e.charmTick=.8;flash('foxCharm',target.x,target.y,26,owner.id,{ttl:.36,fromX:e.x,fromY:e.y});}}else {chase(e,target.x,target.y,104*dt,g.walls,16);e.walk=1;}}continue;}}
  if(e.riceMob){const decoy=living.map(p=>p.foxClone).find(v=>v&&Math.hypot(e.x-v.x,e.y-v.y)<340);riceMobTick(g,e,living[0],decoy||summonTaunt(g,e),dt,move,enemyStrike,flash);continue;}
  const decoys=living.filter(p=>p.foxClone).map(p=>p.foxClone);
  const taunt=e.kind!=='boss'?decoys.filter(c=>Math.hypot(c.x-e.x,c.y-e.y)<340&&sight(e.x,e.y,c.x,c.y,g.walls)).sort((a,b)=>Math.hypot(a.x-e.x,a.y-e.y)-Math.hypot(b.x-e.x,b.y-e.y))[0]:null;
  const partyTarget=partyThreatTarget(g,e,dt),forced=g.party&&e.tauntUntil>g.time&&partyTarget?.id===e.tauntId;
  const target=(forced?partyTarget:null)||taunt||(e.kind!=='boss'?summonTaunt(g,e):null)||objectiveTarget(g,e,living)||partyTarget||[...living.filter(p=>p.hp>0),...(e.kind==='boss'?[]:decoys),...(e.kind==='boss'?[]:liveSummons(g))].sort((a,b)=>Math.hypot(a.x-e.x,a.y-e.y)-Math.hypot(b.x-e.x,b.y-e.y))[0];if(g.party)e.targetId=target?.id||'';if(!target)break;
  const boss=e.kind==='boss',angry=boss&&e.hp<e.maxHp*.48,wolf=['wolf','lava_lizard','frost_wolf','root_wolf'].includes(e.kind),ranged=rangedMonster(e.kind),sentry=armoredMonster(e.kind);
  // These twelve mobs share the existing combat damage / dodge / guard pipeline.
  // Locked warning geometry is also the contact geometry. Seek/retreat obey floor
  // collision; at most two concurrent windups avoid unavoidable overlap.
  if(c5Mob(e.kind)){c5MobTick(g,e,dt,target,enemyStrike,flash,move,sight);continue;}
  const ice=iceMob(e.kind);
  if(ice){
   e.iceAge=(e.iceAge||0)+dt;e.slow=Math.max(0,e.slow-dt);
   if(e.frozen>0||e.stagger>0||e.blindUntil>g.time){e.walk=0;delete e.telegraph;delete e.iceTravel;delete e.leap;e.hopHeight=0;e.cd=Math.max(e.cd,.35);continue;}
   if(e.iceTravel){const l=e.iceTravel,old={x:e.x,y:e.y},remaining=l.duration-l.elapsed,fraction=Math.min(1,dt/Math.max(.0001,remaining));l.elapsed=Math.min(l.duration,l.elapsed+dt);move(e,(l.tx-e.x)*fraction,(l.ty-e.y)*fraction);e.walk=1;e.hopHeight=ice.jump||ice.fly?Math.sin(Math.PI*l.elapsed/l.duration)*15:0;
    if(l.elapsed>=l.duration-1e-8){e.hopHeight=0;e.walk=0;delete e.iceTravel;enemyStrike(e,attackZones(l.q),l.q.pattern);e.mobRest=ice.rest;e.cd=1.25;}
    continue;
   }
   if(e.telegraph){const q=e.telegraph;e.walk=0;q.remaining-=dt;
    if(q.remaining<=1e-8){delete e.telegraph;
     if(ice.dash||ice.jump){const a=ice.dash?q.angle:Math.atan2(q.y-e.y,q.x-e.x);const distance=ice.dash?q.radius:Math.hypot(q.x-e.x,q.y-e.y);e.iceTravel={q,tx:clamp(e.x+Math.cos(a)*distance,40,920),ty:clamp(e.y+Math.sin(a)*distance,40,600),elapsed:0,duration:ice.jump?.26:.23};e.facing=a;e.attackPose=.26;}
     else {enemyStrike(e,attackZones(q),q.pattern);e.mobRest=ice.rest;e.cd=1.25;}
    }continue;
   }
   e.cd=Math.max(0,e.cd-dt);
   if(e.mobRest>0){e.walk=0;continue;}
   const dx=target.x-e.x,dy=target.y-e.y,d=Math.hypot(dx,dy)||.001;e.facing=Math.atan2(dy,dx);
   const attacking=g.enemies.filter(a=>a!==e&&a.hp>0&&iceMob(a.kind)&&(a.telegraph||a.iceTravel)).length;
   if(e.cd<=0&&d<=ice.range&&attacking<2&&sight(e.x,e.y,target.x,target.y,g.walls)){
    e.telegraph=iceMobWarning(e,target);e.telegraph.targetId=target.id;e.pattern++;e.walk=0;
    if(ice.projectile)e.telegraph.mobShot={fromX:e.x,fromY:e.y,x:e.telegraph.x,y:e.telegraph.y,frame:ice.projectile,travel:Math.min(.34,ice.wind)};
    continue;
   }
   let vx=0,vy=0;if(ice.retreat&&d<ice.retreat&&e.cd>.05){vx=-dx/d;vy=-dy/d;e.ai='retreat';}
   else if(d>ice.range*.77){vx=dx/d;vy=dy/d;e.ai='approach';}
   else if(e.cd<=0&&attacking>=2){vx=-dy/d;vy=dx/d;e.ai='circle';}
   // Soft separation while moving, never relocate a locked warning or attack.
   for(const other of g.enemies){if(other===e||other.hp<=0||!iceMob(other.kind))continue;const sx=e.x-other.x,sy=e.y-other.y,sep=Math.hypot(sx,sy);if(sep>0&&sep<44){const force=(44-sep)/44*.9;vx+=sx/sep*force;vy+=sy/sep*force;}}
   const magnitude=Math.max(1,Math.hypot(vx,vy));vx/=magnitude;vy/=magnitude;
   const old={x:e.x,y:e.y};move(e,vx*ice.speed*dt*(e.slow>0?.45:waterSlow(e,g.time)),vy*ice.speed*dt*(e.slow>0?.45:waterSlow(e,g.time)));e.walk=Math.hypot(e.x-old.x,e.y-old.y)>.05?1:0;
   continue;
  }
  if(e.amberCharge){
   const c=e.amberCharge,old={x:e.x,y:e.y},want=Math.min(c.length-c.travelled,1000*dt),dx=Math.cos(c.angle),dy=Math.sin(c.angle);
   move(e,dx*want,dy*want);const moved=Math.max(0,(e.x-old.x)*dx+(e.y-old.y)*dy);
   c.travelled+=moved;e.walk=1;e.facing=c.angle;e.attackFacing=c.angle;e.attackPose=.25;
   if(moved>.001)enemyStrike(e,crystalTravelZones(old,e,c.halfWidth,c.angle),AMBER_PATTERNS[0],{secondary:true,noFx:true,hitIds:c.hitIds});
   if(c.travelled>=c.length-1e-6||moved<want-.1||moved<.001){delete e.amberCharge;e.walk=0;flash('enemy',e.x,e.y,68,e.id,{pattern:AMBER_PATTERNS[0],ttl:.43});if(c.segment<c.count)e.telegraph=amberChargeWarning(e,living.find(p=>p.hp>0&&p.id===c.targetId)||target,c.count,c.segment+1);else {e.recovery=1.2;e.cd=1.2;}}
   continue;
  }
  if(e.amberCocoon){
   const c=e.amberCocoon;e.walk=0;
   if(c.hp<=0){delete e.amberCocoon;g.hazards=g.hazards.filter(h=>h.owner!==e.id||h.kind!=='amberPulse');e.amberOpening=true;e.recovery=AMBER_OPENING;e.cd=AMBER_OPENING;flash('enemy',e.x,e.y,150,e.id,{pattern:AMBER_BREAK,ttl:.85});flash('combo',e.x,e.y-65,0,e.id,{ttl:1,text:'破繭・大破綻'});continue;}
   c.age+=dt;c.remaining=Math.max(0,c.remaining-dt);c.pulse-=dt;
   if(c.remaining<=1e-8){delete e.amberCocoon;g.hazards=g.hazards.filter(h=>h.owner!==e.id||h.kind!=='amberPulse');enemyStrike(e,[{x:e.x,y:e.y,radius:1300}],AMBER_BURST,{secondary:true,noFx:true});flash('enemy',e.x,e.y,620,e.id,{pattern:AMBER_BURST,ttl:1.0});e.recovery=0;e.cd=1.35;continue;}
   if(c.pulse<=0){c.pulse+=1;g.hazards.push(amberPulse(e));flash('enemy',e.x,e.y,0,e.id,{pattern:AMBER_PULSE,ttl:.3,soundOnly:true});}
   continue;
  }
  if(e.crystalCharge){
   const c=e.crystalCharge,old={x:e.x,y:e.y},want=Math.min(c.length-c.travelled,CRYSTAL_CHARGE_SPEED*dt),dx=Math.cos(c.angle),dy=Math.sin(c.angle);
   move(e,dx*want,dy*want);const moved=Math.max(0,(e.x-old.x)*dx+(e.y-old.y)*dy),before=c.travelled;
   c.travelled+=moved;e.walk=1;e.facing=c.angle;e.attackFacing=c.angle;e.attackPose=.26;
   if(moved>.001){
    enemyStrike(e,crystalTravelZones(old,e,c.halfWidth,c.angle),CRYSTAL_PATTERNS[0],{secondary:true,noFx:true,hitIds:c.hitIds});
    while(c.nextMine<=c.travelled+1e-8){const d=c.nextMine-before;g.hazards.push(crystalMine(e,old.x+dx*d,old.y+dy*d,g.time));c.nextMine+=CRYSTAL_MINE_SPACING;}
   }
   if(c.travelled>=c.length-1e-6||moved<want-.1||moved<.001){delete e.crystalCharge;e.walk=0;e.cd=1.3;e.recovery=1.05;}
   continue;
  }
  if(e.leap){const l=e.leap;const old=l.elapsed;l.elapsed=Math.min(l.duration,l.elapsed+dt);const fraction=(l.elapsed-old)/l.duration;move(e,(l.tx-l.ox)*fraction,(l.ty-l.oy)*fraction);e.walk=1;e.hopHeight=Math.sin(Math.PI*l.elapsed/l.duration)*(e.kind==='wolf'?13:28);
   if(l.elapsed>=l.duration-1e-8){enemyStrike(e,[{x:e.x,y:e.y,radius:l.radius}],l.pattern);e.leap=null;e.hopHeight=0;}continue;
  }
  if(e.telegraph){e.walk=0;
   const beam=e.telegraph;
   if(isBlackRose(g.stage,e)&&beam.pattern===ROSE_PATTERNS[2])roseTrack(beam,living.find(p=>p.id===beam.targetId&&p.hp>0)||living.find(p=>p.hp>0),dt,(x,y,r)=>freePosition(x,y,g.walls,r));
   if(isBlackRose(g.stage,e)&&beam.pattern===ROSE_PATTERNS[1])e.hopHeight=20*Math.sin(Math.PI*Math.min(1,1-beam.remaining/beam.total));
   if(isAncientRoot(g.stage,e)&&beam.pattern===ROOT_PATTERNS[2]){
    for(const p of living)if(p.hp>0&&p.inv<=0&&!p.dodge)rootPull(p,e,dt,move);
    for(const a of g.enemies)if(a!==e&&a.hp>0&&a.kind!=='boss'&&!a.ritualAnchor)rootPull(a,e,dt,move);
   }
   if(isVenomSerpent(g.stage,e)&&venomHidden(e))venomTrack(beam,living.find(p=>p.hp>0&&p.id===beam.targetId)||living.find(p=>p.hp>0)||target,dt,(x,y,r)=>freePosition(x,y,g.walls,r));
   if(beam.pattern===CRYSTAL_PATTERNS[1]&&beam.beamHold!=null&&!beam.beamLocked){
    const tracked=living.find(p=>p.id===beam.targetId&&p.hp>0)||(!beam.targetId?target:null);
    updateCrystalBeam(beam,e,tracked);
    beam.remaining-=dt;
    if(beam.remaining<=beam.beamHold+1e-8){beam.remaining=beam.beamHold;beam.beamLocked=true;}
   }else beam.remaining-=dt;
   if(isShrineFox(g.stage,e)&&foxBossPattern(beam.pattern)){foxSwap(e,beam);if(beam.pattern===FOX_BOSS_PATTERNS[2])e.hopHeight=22*Math.sin(Math.PI*Math.min(1,1-beam.remaining/beam.total));}
   if(isVolcanoDragon(g.stage,e)&&beam.pattern===DRAGON_PATTERNS[2]&&beam.remaining<DRAGON_JUMP_TIME){const pose=dragonJump(beam);e.x=pose.x;e.y=pose.y;e.hopHeight=pose.hop;}
   if(isPhantomKing(g.stage,e)&&beam.pattern===KING_PATTERNS[2]&&beam.strike===2&&beam.remaining<=.32){e.x=beam.centerX;e.y=beam.centerY;e.hopHeight=kingDescent(beam).height;}
   if(e.telegraph.remaining<=1e-8){const q=e.telegraph,{x,y,radius,pattern,shot,plantCount}=q,zones=attackZones(q);delete e.telegraph;
   if(isBlackRose(g.stage,e)&&rosePattern(pattern)){
    if(pattern===ROSE_PATTERNS[0]||pattern===ROSE_RETURN){g.hazards.push(roseSweep(e,q));e.roseActive=pattern;e.attackPose=.6;e.recovery=0;e.cd=1.2;flash('enemy',e.x,e.y,0,e.id,{pattern,ttl:.25,soundOnly:true});}
    else if(pattern===ROSE_PATTERNS[1]){e.hopHeight=0;g.hazards.push(...roseRain(e,q));e.roseActive=pattern;e.attackPose=.8;e.cd=1.05;}
    else if(pattern===ROSE_PATTERNS[2]){const mark=roseMark(e,q);for(const p of living)if(roseMarkContact(mark,p))flash('combo',p.x,p.y-34,0,p.id,{ttl:.65,text:'薔薇印記・中毒'});g.hazards.push(mark);enemyStrike(e,[{x:q.x,y:q.y,radius:q.radius}],pattern,{secondary:true,noFx:true});flash('enemy',q.x,q.y,q.radius,e.id,{pattern,ttl:.85});e.roseOpening=true;e.recovery=1.25;e.cd=1.25;}
    else {e.roseEmpowered=true;e.roseStormHits=Array.from({length:q.waves},()=>[]);g.hazards.push(...roseFeathers(e,q));e.roseActive=pattern;e.attackPose=.9;e.cd=1.05;e.recovery=0;flash('enemy',e.x,e.y,0,e.id,{pattern,ttl:.4,soundOnly:true});}
    continue;
   }
   if(isAncientRoot(g.stage,e)&&rootPattern(pattern)){
    if(pattern===ROOT_PATTERNS[1]){const adds=rootSpirits(e,q);g.enemies.push(...adds);for(const a of adds)flash('enemy',a.x,a.y,33,e.id,{pattern,ttl:.75});e.attackPose=.7;e.recovery=.95;e.cd=1.1;}
    else {g.hazards.push(rootBegin(e,q));e.rootActive=pattern;e.attackPose=.8;e.recovery=0;e.cd=1.2;flash('enemy',e.x,e.y,0,e.id,{pattern,ttl:.3,soundOnly:true});if(pattern===ROOT_PATTERNS[2])for(const a of g.enemies)if(a!==e&&a.hp>0&&a.kind!=='boss'&&!a.ritualAnchor&&Math.hypot(a.x-e.x,a.y-e.y)<q.radius){const [ux,uy]=unit(a.x-e.x,a.y-e.y);move(a,ux*54,uy*54);}}
    continue;
   }
   if(isAmberBeetle(g.stage,e)&&amberPattern(pattern)){
    if(pattern===AMBER_PATTERNS[0]){e.amberCharge={...q,length:q.radius,travelled:0,hitIds:[]};e.attackFacing=q.angle;e.attackPose=.3;flash('enemy',e.x,e.y,0,e.id,{pattern,ttl:.3,soundOnly:true});}
    else if(pattern===AMBER_PATTERNS[1]){g.hazards.push(...amberFalls(e,q));e.attackPose=.8;e.cd=1.2;}
    else {Object.assign(e,freePosition(480,320,g.walls,24));const pools=g.hazards.filter(h=>h.kind==='amberPool'&&h.owner===e.id&&h.ttl>0);e.amberCocoon=amberCocoon(e,living.filter(p=>p.hp>0).length,pools);g.hazards=g.hazards.filter(h=>!pools.includes(h));e.recovery=0;flash('enemy',e.x,e.y,0,e.id,{pattern,ttl:.3,soundOnly:true});}
    continue;
   }
   if(isVenomSerpent(g.stage,e)&&venomPattern(pattern)){
    if(pattern===VENOM_PATTERNS[0]){g.hazards.push(...venomBolts(e,q));e.attackPose=.65;e.cd=1.35;flash('enemy',e.x,e.y,0,e.id,{pattern,ttl:.3,soundOnly:true});}
    else if(pattern===VENOM_PATTERNS[1]){Object.assign(e,{x:q.x,y:q.y,hopHeight:0});enemyStrike(e,[zones[0]],pattern,{noFx:true});flash('enemy',q.x,q.y,q.radius,e.id,{pattern,ttl:.85});e.attackPose=.42;e.recovery=1.7;e.cd=1.7;}
    else {const w=venomWave(e,q);enemyStrike(e,q.spots,VENOM_GEYSER,{secondary:true,noFx:true,hitIds:w.hitIds});for(const spot of q.spots)flash('enemy',spot.x,spot.y,spot.radius,e.id,{pattern:VENOM_GEYSER,ttl:.95});g.hazards.push(w);for(const c of q.charges){const s=g.enemies.find(a=>a.id===c.id&&a.hp>0);if(s&&!s.frozen&&!s.foxCharm){delete s.venomOrder;delete s.telegraph;delete s.leap;delete s.recoil;s.venomRush={...c,owner:e.id,length:c.radius,travelled:0,hitIds:[]};}}e.attackPose=.8;flash('enemy',e.x,e.y,0,e.id,{pattern,ttl:.3,soundOnly:true});}
    continue;
   }
   if(isBloomBoss(g.stage,e)&&bloomPattern(pattern)){
    g.hazards.push(...bloomBegin(e,q));e.bloomActive=pattern;e.attackPose=.65;e.attackFacing=q.angle;e.recovery=0;e.cd=1.35;if(pattern!==BLOOM_PATTERNS[1])flash('enemy',e.x,e.y,0,e.id,{pattern,ttl:.3,soundOnly:true});continue;
   }
   if(isStarCrown(g.stage,e)&&starPattern(pattern)){
    if(pattern===STAR_PATTERNS[3]&&q.stage==='final'){enemyStrike(e,[zones[0]],pattern,{noFx:true});flash('enemy',q.x,q.y,q.radius,e.id,{pattern,ttl:1.1});e.starOpening=true;e.recovery=STAR_OPENING;e.cd=STAR_OPENING;}
    else {g.hazards.push(...starBegin(e,q));e.starActive=pattern;e.attackPose=.6;e.recovery=0;if(pattern===STAR_PATTERNS[3])e.telegraph=starFinal(q);}
    continue;
   }
   if(isMoonWarden(g.stage,e)&&wardenPattern(pattern)){
    if(pattern===WARDEN_PATTERNS[0]){
     g.hazards.push(...wardenChains(e,zones));e.attackPose=.65;e.recovery=1.10;e.cd=1.65;flash('enemy',e.x,e.y,28,e.id,{pattern,ttl:.3});
    }else if(pattern===WARDEN_PATTERNS[1]){
     const tracked=living.find(p=>p.hp>0&&p.id===q.targetId)||target;g.hazards.push(...wardenOrbs(e,q,tracked));e.attackPose=.85;e.recovery=1.10;e.cd=2.15;flash('enemy',e.x,e.y,80,e.id,{pattern,ttl:.6});
    }else{
     enemyStrike(e,[zones[0]],pattern,{noFx:true});flash('enemy',q.x,q.y,q.radius,e.id,{pattern,angle:q.angle,halfAngle:q.halfAngle,ttl:1.1});e.wardenOpening=true;e.recovery=WARDEN_OPENING;e.cd=WARDEN_OPENING;
    }
    continue;
   }
   if(isShrineFox(g.stage,e)&&foxBossPattern(pattern)){
    if(pattern===FOX_BOSS_PATTERNS[0]){
     for(const h of q.shots){Object.assign(h,foxShotPoint(h,0));g.hazards.push(h);}
     e.attackPose=.65;e.recovery=1.05;e.cd=1.9;flash('enemy',e.x,e.y,28,e.id,{pattern,ttl:.3});
    }else if(pattern===FOX_BOSS_PATTERNS[1]&&q.ghostVolley){
     const tracked=living.find(p=>p.hp>0&&p.id===q.targetId)||target;g.hazards.push(foxGhostVolley(e,q,tracked));e.attackPose=.65;e.recovery=.0;e.cd=1.8;
    }else if(pattern===FOX_BOSS_PATTERNS[1]){
     enemyStrike(e,zones,pattern,{noFx:true});
     flash('enemy',e.x,e.y,200,e.id,{pattern,zones,points:q.points,slot:q.slot,ttl:.85});
     e.recovery=1.05;e.cd=1.4;
    }else if(q.stage==='concentric'){
     enemyStrike(e,[zones[0]],pattern,{noFx:true});flash('enemy',q.x,q.y,q.radius,e.id,{pattern,inner:q.inner,ringIndex:q.ringIndex,ttl:.55});
     const next=foxNextRing(q);if(next){e.telegraph=next;e.recovery=0;}else{e.hopHeight=0;e.foxBossOpening=true;e.recovery=FOX_OPENING;e.cd=FOX_OPENING;}
    }else if(q.stage==='ring'){
     g.hazards.push(...foxFestivalHazards(e,q));e.telegraph=foxCenter(q);e.recovery=0;
    }else{
     enemyStrike(e,[zones[0]],pattern,{noFx:true});
     flash('enemy',q.x,q.y,q.radius,e.id,{pattern,ttl:1.15});e.hopHeight=0;e.foxBossOpening=true;e.recovery=FOX_OPENING;e.cd=FOX_OPENING;
    }
    continue;
   }
   if(isPhantomKing(g.stage,e)&&kingPattern(pattern)){
    if(pattern===KING_PATTERNS[0]){g.hazards.push(...kingWaves(e,zones));e.attackPose=.4;e.attackFacing=q.angle;e.recovery=1.10;e.cd=1.8;flash('enemy',e.x,e.y,68,e.id,{pattern,ttl:.38});}
    else if(pattern===KING_PATTERNS[1]){for(const ghost of g.enemies.filter(a=>a.hp>0&&a.kingOrder?.owner===e.id))kingBeginCharge(ghost);e.attackPose=.65;e.recovery=1.10;e.cd=2.05;flash('enemy',e.x,e.y,78,e.id,{pattern,ttl:.65});}
    else{
     // first cross is the afterimage; the second includes a marked central impact.
     enemyStrike(e,zones,pattern,{noFx:true});
     flash('enemy',q.centerX,q.centerY,100,e.id,{pattern,strike:q.strike,zones,baseAngle:q.baseAngle,ttl:.9});
     if(q.strike===1){const next=living.find(a=>a.hp>0&&a.id===q.targetId)||target;e.telegraph={...kingCross(next,2,q.baseAngle,(x,y,r)=>freePosition(x,y,g.walls,r)),fromX:e.x,fromY:e.y};e.recovery=0;}
     else{e.x=q.centerX;e.y=q.centerY;e.hopHeight=0;e.recovery=KING_OPENING;e.cd=KING_OPENING;e.kingOpening=true;}
    }
    continue;
   }
   if(isVolcanoDragon(g.stage,e)&&dragonPattern(pattern)){
    if(pattern===DRAGON_PATTERNS[0]){
     enemyStrike(e,zones,pattern);
     if(shot<q.count){const next=living.find(p=>p.id===q.targetId&&p.hp>0)||target;e.telegraph=dragonShot(e,next,shot+1,q.count);e.recovery=0;}
     else {e.recovery=.88;e.cd=1.55;}
    }else{
     if(pattern===DRAGON_PATTERNS[2]){e.x=q.x;e.y=q.y;e.hopHeight=0;flash('enemy',q.x,q.y,q.radius,e.id,{pattern,inner:q.inner,ttl:.95,fromX:e.x,fromY:e.y});e.recovery=0;e.cd=DRAGON_OPENING;}
     else {e.recovery=0;e.cd=1.55;flash('enemy',q.x,q.y,q.radius,e.id,{pattern,shape:q.shape,angle:q.angle,halfAngle:q.halfAngle,ttl:.8});}
     g.hazards.push(dragonHazard(q,e));e.attackPose=.85;e.attackFacing=q.angle;
    }
    continue;
   }
   if(isMoonKnight(g,e)&&moonPattern(pattern)){
    if(pattern===MOON_PATTERNS[0]||pattern===MOON_PATTERNS[1]){g.hazards.push(...moonWaves(e,q));e.attackPose=.32;e.attackFacing=q.angle;e.cd=1.8;e.recovery=1.15;continue;}
    enemyStrike(e,zones,pattern);
    if(pattern===MOON_PATTERNS[2]&&q.strike<3){const tracked=living.find(p=>p.id===q.targetId&&p.hp>0)||target;e.telegraph=groundCrescent(tracked,q.strike+1,q.angle);e.recovery=0;}
    else if(pattern===MOON_PATTERNS[3]){e.telegraph=collapseReturn(q);e.recovery=0;}
    else {e.cd=1.5;e.recovery=1.1;}continue;
   }
   if(isCrystalBoss(g,e)&&pattern===CRYSTAL_PATTERNS[0]){e.crystalCharge=beginCrystalCharge(e,zones[0]);e.facing=zones[0].angle;e.attackPose=.26;continue;}
   if(isCrystalBoss(g,e)&&pattern===CRYSTAL_PATTERNS[2]){g.hazards=g.hazards.filter(h=>h.kind!=='crystalShard'||h.owner!==e.id);g.hazards.push(...crystalShards(e,e.facing||0));e.attackPose=.26;e.cd=1.7;e.recovery=1.12;continue;}
   if(isTreant(g,e)&&pattern===TREANT_PATTERNS[0]){
    const planted=treantFlowerActors(e,zones.slice(0,plantCount),g);g.enemies.push(...planted);
    e.attackPose=.3;e.recovery=.8;e.cd=1.35;for(const p of planted)flash('enemy',p.x,p.y,28,e.id,{pattern,monster:'boss',ttl:1});continue;
   }
   if(g.expedition&&['彈跳撞擊','狼牙撲擊','熔岩蜥撲擊','霜牙撲擊','古根狼撲擊'].includes(pattern)){const [lx,ly]=unit(x-e.x,y-e.y),distance=Math.min(Math.hypot(x-e.x,y-e.y),['wolf','lava_lizard','frost_wolf','root_wolf'].includes(e.kind)?155:175);e.leap={ox:e.x,oy:e.y,tx:e.x+lx*distance,ty:e.y+ly*distance,elapsed:0,duration:['wolf','lava_lizard','frost_wolf','root_wolf'].includes(e.kind)?.23:.34,radius,pattern};e.facing=Math.atan2(ly,lx);continue;}
   if(pattern===MUSHROOM_JUMP){e.x=x;e.y=y;e.hopHeight=0;}enemyStrike(e,zones,pattern);
   if(isTreant(g,e)&&pattern===TREANT_PATTERNS[1]&&shot<TREANT_SEED_COUNT&&e.hp>0){const next=living.filter(p=>p.hp>0).sort((a,b)=>Math.hypot(a.x-e.x,a.y-e.y)-Math.hypot(b.x-e.x,b.y-e.y))[0];if(next){e.telegraph=treantSeed(e,next,shot+1);if(g.party)e.telegraph.targetId=next.id;e.recovery=0;}}
   if(isTreant(g,e)&&pattern===TREANT_PATTERNS[2]){e.telegraph=treantSpikes(e,q);e.recovery=0;}if(isTreant(g,e)&&pattern===TREANT_SPIKES){e.recovery=1.05;e.cd=1.4;}
   }continue;}
  if(e.kind!=='boss'&&e.blindUntil>g.time){e.walk=0;continue;}if(e.frozen>0||e.awakenTime>0||e.stagger>0){e.walk=0;continue;}if(g.hazards.some(h=>(isDragonHazard(h)||starHazard(h)||bloomCasting(h)||venomCasting(h)||roseCasting(h)||rootCasting(h)||h.kind==='amberFall'||h.kind==='foxGhostVolley')&&h.owner===e.id&&h.ttl>0)){e.walk=0;continue;}if(e.roseActive)delete e.roseActive;if(e.rootActive)delete e.rootActive;if(e.starActive)delete e.starActive;if(e.bloomActive)delete e.bloomActive;if(e.recovery>0||chapterMob(g,e)&&e.mobRest>0){e.walk=0;e.ai='recover';e.cd=Math.max(0,e.cd-dt);continue;}
  const x=target.x-e.x,y=target.y-e.y,d=Math.hypot(x,y);e.cd-=dt*(e.roseHaste>0?1.30:1);e.slow=Math.max(0,e.slow-dt);
  const mob=chapterMob(g,e),range=mob?mob.range:boss?(isRoseDragon(g.stage,e)?ROSE_DRAGON.range:isMoonKnight(g,e)?285:isVolcanoDragon(g.stage,e)?310:isPhantomKing(g.stage,e)?285:isShrineFox(g.stage,e)?285:isMoonWarden(g.stage,e)?285:isStarCrown(g.stage,e)?330:225):ranged?290:wolf?(g.expedition?152:105):sentry?110:(g.expedition?165:62);e.facing=Math.atan2(y,x);
  // Ranged enemies actually retreat to maintain a firing gap, then resume attacks.
  if(g.expedition&&ranged&&d<(mob?.retreat||132)&&d>0&&e.cd>.05){e.ai='retreat';e.walk=1;const [awayX,awayY]=chapterMobRetreat(g,e,target)||rangedRetreat(g,e,target),speed=98*dt*(e.slow>0?.45:waterSlow(e,g.time));const bx=e.x,by=e.y;move(e,awayX*speed,awayY*speed);if(Math.hypot(e.x-bx,e.y-by)<.3)move(e,awayY*speed,-awayX*speed);continue;}
  if(d<range&&e.cd<=0&&sight(e.x,e.y,target.x,target.y,g.walls)&&(!canWindup(g,e,target)||!chapterMobLimit(g,e,target))){const orbit=meleeOrbit(g,e,target),bx=e.x,by=e.y;const pace=76*dt*(e.slow>0?.45:waterSlow(e,g.time));if(g.walls.length)chase(e,orbit.x,orbit.y,pace,g.walls,16);else{const [mx,my]=unit(orbit.x-e.x,orbit.y-e.y);move(e,mx*pace,my*pace);}e.ai='circle';e.walk=Math.hypot(e.x-bx,e.y-by)>.1?1:0;continue;}
  if(d<range&&e.cd<=0&&sight(e.x,e.y,target.x,target.y,g.walls)){e.pattern++;advanceBossCadence(g.stage,e);const shock=boss&&e.pattern%2===0;
    const poison=(g.stage==='marsh'&&boss&&shock)||e.kind==='spore';
    const frost=g.stage==='ruins'&&boss&&shock;const fox=boss&&g.stage==='shrine';const ring=(g.stage==='temple'||fox)&&boss&&shock;
    e.telegraph={x:shock&&!poison&&!frost?e.x:target.x,y:shock&&!poison&&!frost?e.y:target.y,radius:ring?185:poison?77:frost?76:shock?(angry?155:130):boss?(angry?111:91):ranged?55:wolf?57:48,remaining:shock?1.15:boss?(angry?.72:.98):ranged?1.0:wolf?.63:.8,pattern:ring?(fox?'九尾狐火環':'月蝕環刃'):fox?'狐火追魂':poison?'毒霧':frost?'連環冰爆':shock?'震地':sentry?'石像重擊':'突襲',inner:ring?75:0};
    if(g.expedition&&!boss&&leapingMonster(e.kind)){e.telegraph.pattern=wolf?'狼牙撲擊':'彈跳撞擊';e.telegraph.remaining=wolf?.66:.82;e.telegraph.radius=wolf?61:53;e.ai='windup';}
    if(g.expedition&&e.elite&&e.pattern%2===0){e.telegraph.pattern='菁英突擊';e.telegraph.radius=88;e.telegraph.remaining=.9;e.telegraph.extra=[{x:clamp(target.x+90,40,920),y:target.y,radius:55}];}if(g.expedition&&boss&&angry&&e.pattern%3===0&&!frost&&!ring){e.telegraph.pattern='連環追擊';e.telegraph.extra=[{x:clamp(target.x-90,40,920),y:target.y,radius:60},{x:clamp(target.x+90,40,920),y:target.y,radius:60}];}if(fox&&!ring){e.telegraph.pattern=angry?'九尾幻火・三重':'狐火追魂';e.telegraph.radius=angry?88:74;e.telegraph.extra=[{x:clamp(target.x+95,40,920),y:clamp(target.y-65,40,600),radius:56},...(angry?[{x:clamp(target.x-95,40,920),y:clamp(target.y+65,40,600),radius:64}]:[])];}if(frost)e.telegraph.extra=[{x:clamp(target.x-101,40,920),y:clamp(target.y+60,40,600),radius:66},{x:clamp(target.x+101,40,920),y:clamp(target.y-60,40,600),radius:66}];const special=e.secretGuardian?guardianTelegraph(e,target):(mushroomBoss(g.stage,e))?mushroomTelegraph(e,target,(x,y,r)=>freePosition(x,y,g.walls,r)):isMoonKnight(g,e)?moonTelegraph(e,target):isCrystalBoss(g,e)?crystalTelegraph(e,target,g):isTreant(g,e)?treantTelegraph(e,target,g):isVolcanoDragon(g.stage,e)?dragonTelegraph(e,target,(x,y,r)=>freePosition(x,y,g.walls,r)):isPhantomKing(g.stage,e)?kingTelegraph(e,target,(x,y,r)=>freePosition(x,y,g.walls,r)):isShrineFox(g.stage,e)?foxTelegraph(e,target,(x,y,r)=>freePosition(x,y,g.walls,r)):isMoonWarden(g.stage,e)?wardenTelegraph(e,target,(x,y,r)=>freePosition(x,y,g.walls,r)):isStarCrown(g.stage,e)?starTelegraph(e,target,g.enemies,(x,y,r)=>freePosition(x,y,g.walls,r)):isBloomBoss(g.stage,e)?bloomTelegraph(e,target,(x,y,r)=>freePosition(x,y,g.walls,r)):isBlackRose(g.stage,e)?roseTelegraph(e,target,g.hard,(x,y,r)=>freePosition(x,y,g.walls,r)):isAncientRoot(g.stage,e)?rootTelegraph(e,target,g.hard,(x,y,r)=>freePosition(x,y,g.walls,r),g.enemies):isAmberBeetle(g.stage,e)?amberTelegraph(e,target,g.hard,(x,y,r)=>freePosition(x,y,g.walls,r),g.enemies):isVenomSerpent(g.stage,e)?venomTelegraph(e,target,g.hard,(x,y,r)=>freePosition(x,y,g.walls,r),g.enemies):lateTelegraph(g.stage,e,target);if(special)e.telegraph=special;if(isBlackRose(g.stage,e)&&ROSE_PATTERNS.includes(e.telegraph.pattern))e.roseCycle=(ROSE_PATTERNS.indexOf(e.telegraph.pattern)+1)%(e.phase2||e.hp<=e.maxHp*.5?4:3);if(isVenomSerpent(g.stage,e)&&e.telegraph.pattern===VENOM_PATTERNS[2]){for(const c of e.telegraph.charges){const s=g.enemies.find(a=>a.id===c.id&&a.hp>0);if(s){s.venomOrder=e.id;delete s.recoil;delete s.leap;delete s.telegraph;s.walk=0;}}}if(isBloomBoss(g.stage,e)&&e.telegraph.pattern===BLOOM_PATTERNS[2]){g.hazards=g.hazards.filter(h=>h.bossOwner!==e.id);}if(isMoonWarden(g.stage,e)&&e.telegraph.pattern===WARDEN_PATTERNS[2]){g.hazards=g.hazards.filter(h=>h.owner!==e.id||!['wardenOrb','wardenPool','wardenChain'].includes(h.kind));}if(isMoonKnight(g,e)&&e.telegraph.pattern===MOON_PATTERNS[3]&&g.terrain){g.terrain.zones=[];g.terrain.next=Math.max(g.terrain.next,3.0);}if(boss&&!rosePattern(e.telegraph.pattern)&&!rootPattern(e.telegraph.pattern)&&!amberPattern(e.telegraph.pattern)&&!venomPattern(e.telegraph.pattern)&&!bloomPattern(e.telegraph.pattern)&&!starPattern(e.telegraph.pattern)&&!wardenPattern(e.telegraph.pattern)&&!foxBossPattern(e.telegraph.pattern)&&!kingPattern(e.telegraph.pattern)&&!dragonPattern(e.telegraph.pattern)&&!moonPattern(e.telegraph.pattern)&&!crystalPattern(e.telegraph.pattern)&&!frostBearPattern(e.telegraph.pattern)&&!mushroomAttack(e.telegraph.pattern)&&!treantPattern(e.telegraph.pattern)&&g.tiered&&['nightmare','abyss'].includes(g.difficulty)&&e.pattern%(e.phase3?2:3)===0){const x=target.x,y=target.y,extra={x:clamp(x+(e.pattern%2?105:-105),55,905),y:clamp(y+70,55,585),radius:52};e.telegraph.extra=[...(e.telegraph.extra||[]),extra];}if(!rosePattern(e.telegraph.pattern)&&!rootPattern(e.telegraph.pattern)&&!amberPattern(e.telegraph.pattern)&&!venomPattern(e.telegraph.pattern)&&!bloomPattern(e.telegraph.pattern)&&!starPattern(e.telegraph.pattern)&&!wardenPattern(e.telegraph.pattern)&&!foxBossPattern(e.telegraph.pattern)&&!kingPattern(e.telegraph.pattern)&&!dragonPattern(e.telegraph.pattern)&&!moonPattern(e.telegraph.pattern)&&!crystalPattern(e.telegraph.pattern)&&!treantPattern(e.telegraph.pattern)&&!mushroomAttack(e.telegraph.pattern))augmentAmbush(e,target,g.walls);if(g.party)e.telegraph.targetId=target.id||'';e.telegraph.total=e.telegraph.remaining;const mobShot=chapterMobShot(g,e,e.telegraph);if(mobShot)e.telegraph.mobShot=mobShot;if(isPhantomKing(g.stage,e)&&e.telegraph.pattern===KING_PATTERNS[1])kingOrderGhosts(e,g.enemies,target,(x,y,r)=>freePosition(x,y,g.walls,r));continue}
  if((d>=range*(g.expedition&&ranged?.83:.52)||!sight(e.x,e.y,target.x,target.y,g.walls))&&d>0){const s=(boss?78:wolf?122:ranged?78:sentry?62:82)*(e.elite?1.18:1)*(AFFIXES[e.difficultyAffix]?.speed||1)*(e.phase3?1.12:1)*(e.slow>0?.45:waterSlow(e,g.time))*dt;let tx=target.x,ty=target.y;if(isRoseDragon(g.stage,e))({x:tx,y:ty}=roseMoveTarget(tx,ty));
   if(g.expedition&&wolf&&d>125){const sign=(String(e.id).charCodeAt(String(e.id).length-1)%2)?1:-1,offset=Math.min(112,Math.max(0,(d-110)*.7));tx=clamp(tx-y/d*offset*sign,45,915);ty=clamp(ty+x/d*offset*sign,45,595);e.ai='flank';}else e.ai='approach';
   const px=e.x,py=e.y;if(g.walls.length)chase(e,tx,ty,s,g.walls,isRoseDragon(g.stage,e)?ROSE_DRAGON.body:boss?26:16);else{const [mx,my]=unit(tx-e.x,ty-e.y);move(e,mx*s,my*s);}if(isRoseDragon(g.stage,e)){const next=roseMoveTarget(e.x,e.y);if(!blocked(next.x,next.y,g.walls,ROSE_DRAGON.body))Object.assign(e,next);else Object.assign(e,{x:px,y:py});}e.walk=Math.hypot(e.x-px,e.y-py)>.15?1:0;
  }else e.walk=0;
 }
 if(g.room?.event==='patrol'){for(const e of g.enemies)if(e.patrolGuard&&e.hp>0){recordPatrolTravel(e,e.patrolX,e.patrolY);e.patrolX=e.x;e.patrolY=e.y;}}
 if(g.terrain){const t=g.terrain;if(g.enemies.some(e=>isBlackRose(g.stage,e)&&e.hp>0&&(rosePattern(e.telegraph?.pattern)||e.roseOpening||g.hazards.some(h=>roseCasting(h)&&h.owner===e.id)))){t.zones=[];t.next=Math.max(t.next,3);}if(g.enemies.some(e=>isAncientRoot(g.stage,e)&&e.hp>0&&(e.rootOpening||rootPattern(e.telegraph?.pattern)||g.hazards.some(h=>rootCasting(h)&&h.owner===e.id)))){t.zones=[];t.next=Math.max(t.next,3);}if(g.enemies.some(e=>isAmberBeetle(g.stage,e)&&e.hp>0&&(e.amberCocoon||e.amberCharge||amberPattern(e.telegraph?.pattern)||e.amberOpening))){t.zones=[];t.next=Math.max(t.next,3);}if(g.enemies.some(e=>isVenomSerpent(g.stage,e)&&e.hp>0&&(venomPattern(e.telegraph?.pattern)||e.venomOpening||g.hazards.some(h=>venomCasting(h)&&h.owner===e.id)))){t.zones=[];t.next=Math.max(t.next,3);}if(g.enemies.some(e=>isBloomBoss(g.stage,e)&&e.hp>0&&(e.telegraph?.pattern===BLOOM_PATTERNS[2]||e.bloomOpening||g.hazards.some(h=>h.kind==='bloomWave'&&h.owner===e.id)))){t.zones=[];t.next=Math.max(t.next,3);}if(g.enemies.some(e=>isTreant(g,e)&&e.hp>0&&treantVineSequence(e.telegraph))){t.zones=[];t.next=Math.max(t.next,2);}if(g.enemies.some(e=>isStarCrown(g.stage,e)&&e.hp>0&&(e.telegraph?.pattern===STAR_PATTERNS[3]||e.starOpening))){t.zones=[];t.next=Math.max(t.next,3);}if(g.enemies.some(e=>isMoonWarden(g.stage,e)&&e.hp>0&&(e.telegraph?.pattern===WARDEN_PATTERNS[2]||e.wardenOpening))){t.zones=[];t.next=Math.max(t.next,3);}if(g.enemies.some(e=>isShrineFox(g.stage,e)&&e.hp>0&&(e.telegraph?.pattern===FOX_BOSS_PATTERNS[2]||e.foxBossOpening))){t.zones=[];t.next=Math.max(t.next,3);}t.next-=dt;
  if(t.next<=0&&living.some(p=>p.hp>0)){const p=living.find(p=>p.hp>0),kind=({forest:'藤蔓束縛',marsh:'毒沼湧泉',ruins:'冰霜裂縫',temple:'月蝕地脈',shrine:'狐火地脈',volcano:'熔岩地裂',castle:'幻鏡裂隙',moonprison:'鎖月印記',frost:'霜晶裂隙',astral:'星墜印記',bloom:'枯根侵蝕',...CHAPTER_THREE_TERRAIN})[g.stage];const pos=freePosition(p.x,p.y,g.walls,10);t.zones=[{...pos,radius:['temple','shrine'].includes(g.stage)?100:75,inner:['temple','shrine'].includes(g.stage)?37:0,remaining:1.25,kind}];if(g.hard)t.zones.push({...freePosition(clamp(p.x+100,40,920),clamp(p.y-85,40,600),g.walls,10),radius:52,inner:0,remaining:1.65,kind});const special=lateGround(g.stage,pos,g.hard);if(special)t.zones=special;t.next=g.tiered&&g.difficulty==='abyss'?5.8:g.tiered&&g.difficulty==='nightmare'?6.7:g.hard?7.6:11;}
  for(const z of t.zones){z.remaining-=dt;if(z.remaining<=0){flash('enemy',z.x,z.y,z.radius,'terrain',{pattern:z.kind,inner:z.inner});for(const p of living){if(rewardTimedDodge(p,[z])){fenrirGain(p,14+talentValue(p,'fn_perfect'));flash('combo',p.x,p.y-46,0,p.id,{ttl:.72,text:'完美閃避 · CD−0.25s'});}const d=Math.hypot(p.x-z.x,p.y-z.y);if(p.hp>0&&d<z.radius&&d>=(z.inner||0)){if(p.inv>0){foxDodgeReward(p);continue;}const damage=Math.max(1,Math.round((g.tiered?12*difficultyDamage(g):g.hard?19:12)*combatBonuses(p).defense*treasureHazard(p)*((p.shield>0&&(!balanced(p)||!p.shieldRecovery))?.3:1)));p.hp=Math.max(0,p.hp-waterAbsorb(g,p,null,damage,hit,flash,talentValue));p.inv=.35;p.hurtTime=.19;if(['forest','ruins','frost','bloom','roots'].includes(g.stage))p.terrainSlow=2;flash('hurt',p.x,p.y-20,0,p.id,{ttl:.75,text:'−'+damage});}}if(g.stage==='marsh'||g.stage==='volcano'||g.stage==='toxin')g.hazards.push({x:z.x,y:z.y,radius:z.radius,ttl:3.4,tick:.5,kind:g.stage==='volcano'?'lava':'poison'});}}
  t.zones=t.zones.filter(z=>z.remaining>0);
 }
 for(const h of g.hazards){
  if(h.kind==='treantPellet'){
   const owner=g.enemies.find(e=>e.id===h.owner&&e.hp>0),boss=g.enemies.find(e=>e.id===h.bossOwner&&e.hp>0);if(!owner||!boss||treantVineSequence(boss.telegraph)){h.ttl=0;continue;}
   const old={x:h.x,y:h.y};h.ttl-=dt;h.x+=h.dx*250*dt;h.y+=h.dy*250*dt;
   if(h.x<38||h.x>(g.arenaWidth||960)-38||h.y<38||h.y>602||!sight(old.x,old.y,h.x,h.y,g.walls)){h.ttl=0;continue;}
   const z=[...crystalTravelZones(old,h,h.radius,h.angle),{x:h.x,y:h.y,radius:h.radius}];
   enemyStrike(owner,z,TREANT_PELLET,{secondary:true,noFx:true,hitIds:h.hitIds});
   if(h.hitIds.length){h.ttl=0;flash('enemy',h.x,h.y,13,owner.id,{pattern:TREANT_PELLET,ttl:.30});}continue;
  }
  if(roseHazard(h)){
   const owner=g.enemies.find(e=>e.id===h.owner&&e.hp>0);if(!owner){h.ttl=0;continue;}
   if(h.kind==='roseMark'){for(const p of living)if(roseMarkContact(h,p))flash('combo',p.x,p.y-34,0,p.id,{ttl:.65,text:'薔薇印記・中毒'});h.ttl-=dt;continue;}
   if(h.kind==='roseSweep'){
    const before=h.age;h.age=Math.min(h.life,h.age+dt);h.ttl=Math.max(0,h.life-h.age);enemyStrike(owner,[roseSweepZone(h,before,h.age)],h.pattern,{secondary:true,noFx:true,hitIds:h.hitIds});
    if(h.ttl<=1e-8){delete owner.roseActive;if(h.strike===1){const target=living.find(p=>p.id===owner.targetId&&p.hp>0)||living.filter(p=>p.hp>0).sort((a,b)=>Math.hypot(a.x-owner.x,a.y-owner.y)-Math.hypot(b.x-owner.x,b.y-owner.y))[0];const a=target?Math.atan2(target.y-owner.y,target.x-owner.x):h.angle;owner.telegraph=roseSweepWarning(owner,a,true);owner.recovery=0;}else {owner.recovery=1.0;owner.cd=1.1;}}continue;
   }
   if(h.kind==='roseRain'){h.ttl-=dt;if(h.ttl<=0){enemyStrike(owner,[h],h.pattern,{secondary:true,noFx:true});flash('enemy',h.x,h.y,h.radius,owner.id,{pattern:h.pattern,ttl:.58});if(!g.hazards.some(a=>a!==h&&a.kind==='roseRain'&&a.owner===owner.id&&a.ttl>0)){owner.recovery=1.0;owner.cd=1.1;}}continue;}
   let active=dt;if(h.delay>0){const used=Math.min(h.delay,active);h.delay-=used;active-=used;if(active<=1e-8){h.ttl=h.life+h.delay;continue;}}
   const old={x:h.x,y:h.y};h.age=Math.min(h.life,h.age+active);const d=h.length*Math.min(1,h.age/h.life);h.x=h.fromX+h.dx*d;h.y=h.fromY+h.dy*d;h.ttl=Math.max(0,h.life-h.age);
   if(!sight(old.x,old.y,h.x,h.y,g.walls))h.ttl=0;else {owner.roseStormHits??=[];const ids=owner.roseStormHits[h.wave]??(owner.roseStormHits[h.wave]=[]);enemyStrike(owner,[...crystalTravelZones(old,h,h.radius,h.angle),{x:h.x,y:h.y,radius:h.radius}],ROSE_FEATHER,{secondary:true,noFx:true,hitIds:ids});}
   if(h.ttl<=1e-8&&!g.hazards.some(a=>a!==h&&a.kind==='roseFeather'&&a.owner===owner.id&&a.ttl>1e-8)){delete owner.roseActive;delete owner.roseStormHits;owner.roseOpening=true;owner.recovery=ROSE_OPENING;owner.cd=ROSE_OPENING;owner.roseHaste=5.0;flash('combo',owner.x,owner.y-50,0,owner.id,{ttl:1.1,text:'王座盛放・攻速提升'});}continue;
  }
  if(rootHazard(h)){
   const owner=g.enemies.find(e=>e.id===h.owner&&e.hp>0);if(!owner){h.ttl=0;continue;}
   if(h.kind==='rootSpore'){h.ttl-=dt;const old={x:h.x,y:h.y};h.x+=h.dx*255*dt;h.y+=h.dy*255*dt;if(h.x<38||h.x>(g.arenaWidth||960)-38||h.y<38||h.y>602||!sight(old.x,old.y,h.x,h.y,g.walls)){h.ttl=0;continue;}enemyStrike(owner,[...crystalTravelZones(old,h,h.radius,h.angle),{x:h.x,y:h.y,radius:h.radius}],ROOT_SPORE,{secondary:true,noFx:true,hitIds:h.hitIds});if(h.hitIds.length){h.ttl=0;flash('enemy',h.x,h.y,17,owner.id,{pattern:ROOT_SPORE,ttl:.4});}continue;}
   const before=h.age;h.age=Math.min(h.life,h.age+dt);h.ttl=Math.max(0,h.life-h.age);enemyStrike(owner,rootZones(h,before,h.age),h.pattern,{secondary:true,noFx:true,hitIds:h.hitIds});
   if(h.ttl<=1e-8){delete owner.rootActive;if(h.kind==='rootWave'){owner.rootOpening=true;owner.recovery=ROOT_OPENING;owner.cd=ROOT_OPENING;}else {owner.recovery=.95;owner.cd=1.15;}}continue;
  }
  if(amberHazard(h)){
   const owner=g.enemies.find(e=>e.id===h.owner&&e.hp>0);if(!owner){h.ttl=0;continue;}
   if(h.kind==='amberPool'){h.ttl-=dt;for(const p of living)if(p.hp>0&&p.inv<=0&&Math.hypot(p.x-h.x,p.y-h.y)<h.radius){p.wardenChill=Math.max(p.wardenChill||0,.18);if(p.amberContact!==g.time&&!(p.amberLast>g.time-2.5)){p.amberExposure=(p.amberExposure||0)+dt;if(p.amberExposure>=1.05){p.amberExposure=0;p.amberLast=g.time;p.amberFrozen=Math.max(p.amberFrozen||0,.42);p.wardenBind=Math.max(p.wardenBind||0,.42);p.cast=null;p.chargeMotion=null;flash('combo',p.x,p.y-32,0,p.id,{ttl:.65,text:'琥珀凝固'});}}p.amberContact=g.time;}continue;}
   if(h.kind==='amberFall'){h.ttl-=dt;if(h.ttl<=0){enemyStrike(owner,[h],AMBER_PATTERNS[1],{secondary:true,noFx:true});g.hazards.push(amberPool(owner,h));const pools=g.hazards.filter(a=>a.kind==='amberPool'&&a.owner===owner.id&&a.ttl>0);if(pools.length>6)pools[0].ttl=0;flash('enemy',h.x,h.y,h.radius,owner.id,{pattern:AMBER_PATTERNS[1],ttl:.55});}continue;}
   const before=h.age;h.age=Math.min(h.life,h.age+dt);h.ttl=Math.max(0,h.life-h.age);enemyStrike(owner,[amberRing(h,before,h.age)],AMBER_PULSE,{secondary:true,noFx:true,hitIds:h.hitIds});continue;
  }
  if(venomHazard(h)){
   const owner=g.enemies.find(e=>e.id===h.owner&&e.hp>0);if(!owner){h.ttl=0;continue;}
   if(h.kind==='venomPool'){h.ttl-=dt;for(const p of living)if(p.hp>0&&p.inv<=0&&Math.hypot(p.x-h.x,p.y-h.y)<h.radius)applyVenomPoison(p,g.time);continue;}
   if(h.kind==='venomBolt'){
    let active=dt;if(h.delay>0){const used=Math.min(h.delay,dt);h.delay-=used;active-=used;if(active<=1e-8){h.ttl=h.life+h.delay;continue;}}
    const old={x:h.x,y:h.y};h.age=Math.min(h.life,h.age+active);h.ttl=Math.max(0,h.life-h.age);Object.assign(h,venomBoltPos(h));
    if(!sight(old.x,old.y,h.x,h.y,g.walls)){h.ttl=0;Object.assign(h,old);}
    enemyStrike(owner,[...crystalTravelZones(old,h,h.radius,h.angle),{x:h.x,y:h.y,radius:h.radius}],VENOM_BOLT,{noFx:true,secondary:true,hitIds:h.hitIds});
    if(h.hitIds.length||h.ttl<=1e-8){h.ttl=0;enemyStrike(owner,[{x:h.x,y:h.y,radius:31}],VENOM_BOLT,{noFx:true,secondary:true,hitIds:h.hitIds});g.hazards.push(venomPool(owner,h));flash('enemy',h.x,h.y,31,owner.id,{pattern:VENOM_BOLT,ttl:.55});if(!g.hazards.some(a=>a!==h&&a.kind==='venomBolt'&&a.owner===owner.id&&a.ttl>1e-8)){owner.recovery=1.0;owner.cd=1.25;}}
    continue;
   }
   const start=h.age;h.age=Math.min(h.life,h.age+dt);h.ttl=Math.max(0,h.life-h.age);enemyStrike(owner,[venomRing(h,start,h.age)],h.pattern,{secondary:true,noFx:true,hitIds:h.hitIds});
   if(h.ttl<=1e-8){owner.venomOpening=true;owner.recovery=VENOM_OPENING;owner.cd=VENOM_OPENING;}continue;
  }
  if(bloomHazard(h)){
   const owner=g.enemies.find(e=>e.id===h.owner&&e.hp>0);if(!owner){h.ttl=0;continue;}
   if(h.kind==='bloomSeed'){
    const boss=g.enemies.find(e=>e.id===h.bossOwner&&e.hp>0);if(!boss){h.ttl=0;continue;}
    const old={x:h.x,y:h.y};h.ttl-=dt;h.x+=h.dx*310*dt;h.y+=h.dy*310*dt;
    if(h.x<38||h.x>(g.arenaWidth||960)-38||h.y<38||h.y>602||!sight(old.x,old.y,h.x,h.y,g.walls)){h.ttl=0;continue;}
    enemyStrike(owner,[...crystalTravelZones(old,h,h.radius),{x:h.x,y:h.y,radius:h.radius}],BLOOM_SEED,{secondary:true,noFx:true,hitIds:h.hitIds});
    if(h.hitIds.length){h.ttl=0;flash('enemy',h.x,h.y,16,owner.id,{pattern:BLOOM_SEED,ttl:.32});}continue;
   }
   if(h.kind==='bloomPool'){
    h.ttl-=dt;for(const p of living)if(p.hp>0&&p.inv<=0&&Math.hypot(p.x-h.x,p.y-h.y)<h.radius)p.bloomPollen=Math.max(p.bloomPollen||0,.35);if(!(owner.bloomPoolTick>g.time)){owner.bloomPoolTick=g.time+.65;enemyStrike(owner,g.hazards.filter(a=>a.kind==='bloomPool'&&a.owner===owner.id&&a.ttl>0),BLOOM_POLLEN,{secondary:true,noFx:true,persistent:true});}continue;
   }
   const start=h.age;h.age=Math.min(h.life,h.age+dt);h.ttl=Math.max(0,h.life-h.age);
   if(h.kind==='bloomSweep'){enemyStrike(owner,[bloomSweepZone(h,start,h.age)],h.pattern,{secondary:true,noFx:true,hitIds:h.hitIds});}
   else if(h.kind==='bloomWave'){enemyStrike(owner,[bloomWaveZone(h,start,h.age)],h.pattern,{secondary:true,noFx:true,hitIds:h.hitIds});}
   else if(h.ttl<=1e-8){enemyStrike(owner,[h],h.pattern,{secondary:true,noFx:true,hitIds:h.hitIds});flash('enemy',h.x,h.y,h.radius,owner.id,{pattern:h.pattern,ttl:.55});g.hazards.push({kind:'bloomPool',owner:owner.id,x:h.x,y:h.y,radius:h.radius,ttl:4,pattern:BLOOM_POLLEN});}
   if(h.ttl<=1e-8){
    if(h.kind==='bloomWave'){const adds=bloomChildren(owner,g.enemies,g.hard,(x,y,r)=>freePosition(x,y,g.walls,r));g.enemies.push(...adds);for(const s of adds)flash('enemy',s.x,s.y,34,s.id,{pattern:BLOOM_PATTERNS[2],ttl:.55,spawn:true});owner.bloomOpening=true;owner.recovery=BLOOM_OPENING;owner.cd=BLOOM_OPENING;}
    else if(!g.hazards.some(a=>a!==h&&a.owner===owner.id&&bloomCasting(a)&&a.ttl>1e-8)){owner.recovery=.85;owner.cd=1.25;}
    delete owner.bloomActive;
   }continue;
  }
  if(starHazard(h)){
   const owner=g.enemies.find(e=>e.id===h.owner&&e.hp>0);if(!owner){h.ttl=0;continue;}
   const start=h.age;h.age=Math.min(h.life,h.age+dt);h.ttl=Math.max(0,h.life-h.age);
   h.tick-=dt;if(h.tick<=0){h.hitIds=[];h.tick=h.kind==='starLinks'?.5:.65;}
   const strike=(z,p)=>{if(z.length)enemyStrike(owner,z,p,{secondary:true,noFx:true,hitIds:h.hitIds});};
   if(h.kind==='starRay'){strike([...starRays(h,start),...starRays(h,h.age)],h.pattern);}
   else if(h.kind==='starGravity'){
    for(const p of living){const d=Math.hypot(p.x-h.x,p.y-h.y);if(p.hp>0&&d<h.radius&&d>34&&p.inv<=0&&!p.dodge){const [ux,uy]=unit(h.x-p.x,h.y-p.y);move(p,ux*48*dt,uy*48*dt);p.terrainSlow=Math.max(p.terrainSlow||0,.18);}}
    const old=starSatellites(h,start),next=starSatellites(h,h.age),z=next.flatMap((q,i)=>[q,...crystalTravelZones(old[i],q,q.radius)]);strike(z,STAR_SATELLITE);
   }else if(h.kind==='starLinks'){
    const stars=liveStars(owner,g.enemies).filter(s=>s.starLink===owner.id);
    if(!stars.length){h.ttl=0;}
    else{for(const s of stars){const a=Math.atan2(s.y-owner.y,s.x-owner.x),r=Math.min(215,Math.max(115,Math.hypot(s.x-owner.x,s.y-owner.y))),b=a+dt*.80;const pos=freePosition(clamp(owner.x+Math.cos(b)*r,45,915),clamp(owner.y+Math.sin(b)*r,45,595),g.walls,16);Object.assign(s,pos);s.walk=1;}strike(starLinks(owner,stars),h.pattern);if(h.ttl<=1e-8){const z=stars.map(s=>({x:s.x,y:s.y,radius:55}));enemyStrike(owner,z,STAR_BURST,{secondary:true,noFx:true});for(const p of z)flash('enemy',p.x,p.y,p.radius,owner.id,{pattern:STAR_BURST,ttl:.65});}}
   }else if(h.ttl<=1e-8){enemyStrike(owner,[h],STAR_METEOR,{secondary:true,noFx:true});flash('enemy',h.x,h.y,h.radius,owner.id,{pattern:STAR_METEOR,ttl:.7});}
   if(h.ttl<=1e-8&&h.kind!=='starMeteor'){owner.recovery=1.15;owner.cd=1.3;delete owner.starActive;}
   continue;
  }
  if(['wardenChain','wardenOrb','wardenPool'].includes(h.kind)){
   const owner=g.enemies.find(e=>e.id===h.owner&&e.hp>0);if(!owner){h.ttl=0;continue;}
   if(h.kind==='wardenChain'){
    const start=h.age,end=Math.min(h.life,start+dt);h.age=end;h.ttl=Math.max(0,h.life-end);const z=wardenChainZone(h,start,end);
    if(z)enemyStrike(owner,[z],h.pattern,{secondary:true,noFx:true,hitIds:h.hitIds});continue;
   }
   if(h.kind==='wardenPool'){h.ttl-=dt;for(const p of living)if(p.hp>0&&p.inv<=0&&Math.hypot(p.x-h.x,p.y-h.y)<h.radius)p.wardenChill=Math.max(p.wardenChill||0,.45);continue;}
   const target=living.find(p=>p.hp>0&&p.id===h.targetId)||living.find(p=>p.hp>0),active=tickWardenOrb(h,target,dt);
   if((active&&living.some(p=>p.hp>0&&Math.hypot(p.x-h.x,p.y-h.y)<h.radius+4))||h.ttl<=0){h.ttl=0;enemyStrike(owner,[{x:h.x,y:h.y,radius:42}],WARDEN_ORB,{secondary:true,noFx:true,hitIds:h.hitIds});flash('enemy',h.x,h.y,42,owner.id,{pattern:WARDEN_ORB,ttl:.75});g.hazards.push(wardenPool(owner,h));}
   continue;
  }
  if(h.kind==='foxGhostVolley'||h.kind==='foxGhostShot'){
   const owner=g.enemies.find(e=>e.id===h.owner&&e.hp>0);if(!owner||owner.telegraph?.stage==='concentric'){h.ttl=0;continue;}
   const target=living.find(p=>p.id===h.targetId&&p.hp>0)||living.find(p=>p.hp>0);
   if(h.kind==='foxGhostVolley'){
    h.age+=dt;h.ttl=Math.max(0,h.life-h.age);for(const o of h.orbs)if(!o.fired&&h.age>=o.delay){o.fired=true;if(target)g.hazards.push(foxGhostShot(owner,o,target));}
    if(h.ttl<=1e-8){owner.recovery=.85;owner.cd=1.15;}continue;
   }
   const old={x:h.x,y:h.y};tickFoxGhost(h,target,dt);if(h.x<38||h.x>(g.arenaWidth||960)-38||h.y<38||h.y>602){h.ttl=0;continue;}
   enemyStrike(owner,[...crystalTravelZones(old,h,h.radius),{x:h.x,y:h.y,radius:h.radius}],FOX_GHOST,{secondary:true,noFx:true,hitIds:h.hitIds});
   if(h.hitIds.length){h.ttl=0;flash('enemy',h.x,h.y,24,owner.id,{pattern:FOX_GHOST,ttl:.42});}continue;
  }
  if(h.kind==='foxBossShot'||h.kind==='foxBossPillar'){
   const owner=g.enemies.find(e=>e.id===h.owner&&e.hp>0);if(!owner||owner.telegraph?.stage==='concentric'){h.ttl=0;continue;}
   if(h.kind==='foxBossPillar'){h.remaining-=dt;h.ttl=h.remaining;if(h.remaining<=1e-8){enemyStrike(owner,[h],FOX_PILLAR,{secondary:true,noFx:true});flash('enemy',h.x,h.y,h.radius,owner.id,{pattern:FOX_PILLAR,color:h.color,ttl:.68});}continue;}
   steerFoxShot(h,living.find(p=>p.id===h.targetId),dt);const start=h.age,end=Math.min(h.life,start+dt),zones=[];let previous={x:h.x,y:h.y};const steps=Math.max(1,Math.ceil((end-start)/.0125));
   for(let j=1;j<=steps;j++){const point=foxShotPoint(h,start+(end-start)*j/steps);zones.push(...crystalTravelZones(previous,point,h.radius),{...point,radius:h.radius});previous=point;}
   h.age=end;h.ttl=Math.max(0,h.life-end);
   if(previous.x<36||previous.x>924||previous.y<36||previous.y>604)h.ttl=0;
   enemyStrike(owner,zones,h.pattern,{secondary:true,noFx:true,hitIds:h.hitIds});Object.assign(h,previous);
   if(h.ttl<=0){const pos=freePosition(clamp(h.x,42,918),clamp(h.y,42,598),g.walls,10);g.hazards.push({...pos,kind:'foxBossFire',owner:owner.id,color:h.color,radius:28,ttl:1.6,tick:.4,damageScale:.28});}continue;
  }
  if(h.kind==='foxBossFire'&&!g.enemies.some(e=>e.id===h.owner&&e.hp>0&&e.telegraph?.stage!=='concentric')){h.ttl=0;continue;}
  if(h.kind==='kingWave'){
   const owner=g.enemies.find(a=>a.id===h.owner&&a.hp>0);if(!owner){h.ttl=0;continue;}
   const start=h.age,end=Math.min(h.life,start+dt),z=kingWaveZone(h,start,end);
   h.age=end;h.ttl=Math.max(0,h.life-end);Object.assign(h,kingWavePosition(h,end));
   enemyStrike(owner,[z],KING_PATTERNS[0],{secondary:true,noFx:true,hitIds:h.hitIds});continue;
  }
  if(h.kind==='kingFog'){h.ttl-=dt;if(!g.enemies.some(a=>a.id===h.owner&&a.hp>0)){h.ttl=0;continue;}for(const p of living)if(p.hp>0&&p.inv<=0&&Math.hypot(p.x-h.x,p.y-h.y)<h.radius)p.terrainSlow=Math.max(p.terrainSlow||0,variantSlow(p,.55));continue;}
  if(isDragonHazard(h)){
   const owner=g.enemies.find(a=>a.id===h.owner&&a.hp>0);if(!owner){h.ttl=0;continue;}
   const start=h.age,end=Math.min(h.life,start+dt),z=dragonHazardZone(h,start,end);h.age=end;h.ttl=Math.max(0,h.life-end);if(h.kind==='dragonSweep'){owner.attackFacing=z.angle;owner.facing=z.angle;}
   enemyStrike(owner,[z],h.pattern,{secondary:true,noFx:true,hitIds:h.hitIds});
   if(h.ttl<=1e-8){if(h.kind==='dragonSweep'){owner.recovery=.95;owner.cd=1.1;}else{owner.recovery=DRAGON_OPENING;owner.cd=DRAGON_OPENING;owner.dragonOpening=true;}}
   continue;
  }
  if(moonHazard(h)){
   const owner=g.enemies.find(a=>a.id===h.owner&&a.hp>0);if(!owner){h.ttl=0;continue;}
   let active=dt;if(h.delay>0){const used=Math.min(h.delay,dt);h.delay-=used;active-=used;if(active<=1e-8){h.ttl=h.life+h.delay;continue;}}
   const start=h.age,end=Math.min(h.life,start+active),parts=Math.max(1,Math.ceil((end-start)/.0125)),zones=[];
   for(let i=0;i<=parts;i++)zones.push(moonWaveZone(h,start+(end-start)*i/parts));
   h.age=end;h.ttl=Math.max(0,h.life-end);Object.assign(h,zones.at(-1));
   enemyStrike(owner,zones,h.pattern,{secondary:true,noFx:true,hitIds:h.hitIds});continue;
  }
  if(crystalHazard(h)){
   const owner=g.enemies.find(a=>a.id===h.owner&&a.hp>0);if(!owner){h.ttl=0;continue;}
   if(h.kind==='crystalMine'){h.remaining=Math.max(0,h.detonateAt-g.time);h.ttl=h.remaining;if(h.remaining<=1e-8){h.ttl=0;enemyStrike(owner,[{x:h.x,y:h.y,radius:h.radius}],CRYSTAL_MINE,{secondary:true});}continue;}
   const startAge=h.age,age=Math.min(h.age+dt,CRYSTAL_SHARD_LIFE),pos=crystalShardPosition(h,age);const zones=[];let previous={x:h.x,y:h.y};
   const pieces=Math.max(1,Math.ceil((age-startAge)/.01));for(let j=1;j<=pieces;j++){const next=crystalShardPosition(h,startAge+(age-startAge)*j/pieces);zones.push(...crystalTravelZones(previous,next,h.radius),{...next,radius:h.radius});previous=next;}
   h.age=age;h.ttl=Math.max(0,CRYSTAL_SHARD_LIFE-age);
   if(!crystalInside(pos.x,pos.y,[],h.radius)){h.ttl=0;continue;}
   Object.assign(h,pos);
   enemyStrike(owner,zones,CRYSTAL_SHARD,{secondary:true,noFx:true,hitIds:h.hitIds});
   continue;
  }
  h.ttl-=dt;h.tick-=dt;if(h.tick<=0){h.tick=.7;for(const p of living)if(p.hp>0&&p.inv<=0&&Math.hypot(p.x-h.x,p.y-h.y)<h.radius&&(!(h.dragonLava||h.kind==='foxBossFire')||(p.dragonLavaAt??-1)<=g.time)){if(h.dragonLava||h.kind==='foxBossFire')p.dragonLavaAt=g.time+.68;const dmg=Math.max(1,Math.round(((p.shield>0&&(!balanced(p)||!p.shieldRecovery))?2:h.kind==='lava'?10:h.mushroom?4:7)*(g.tiered?difficultyDamage(g):1)*combatBonuses(p).defense*treasureHazard(p)*(h.damageScale||1)));if(h.mushroom){applyMushroomPoison(p,Math.max(1,Math.min(4,Math.round(dmg*.3))));p.inv=Math.max(p.inv,.3);}p.hp=Math.max(0,p.hp-waterAbsorb(g,p,g.enemies.find(e=>e.id===h.owner),dmg,hit,flash,talentValue));p.hurtTime=.19;flash('hurt',p.x,p.y-20,0,p.id,{ttl:.7,text:'−'+dmg})}}}
 g.hazards=g.hazards.filter(h=>h.ttl>0);
 markDowned(g,id=>inputMap(g).delete(id),flash);tickRescues(g,dt,id=>inputMap(g).delete(id),flash);
 for(const p of g.players)if(p.job==='summoner')p.summons=p.hp>0?summonActors(p):[];
 for(const e of g.enemies)if(e.rootOwner&&!g.enemies.some(a=>a.id===e.rootOwner&&a.hp>0)||e.bloomOwner&&!g.enemies.some(a=>a.id===e.bloomOwner&&a.hp>0)||e.plantOwner&&!g.enemies.some(a=>a.id===e.plantOwner&&a.hp>0)||e.kingOwner&&!g.enemies.some(a=>a.id===e.kingOwner&&a.hp>0)||e.starOwner&&!g.enemies.some(a=>a.id===e.starOwner&&a.hp>0))e.hp=0;
 for(const e of [...g.enemies])if(e.hp<=0&&mushroomBoss(g.stage,e)&&!e.mushroomChild&&(!g.endgameMode||e.mushroomHpBudget)){const children=mushroomChildren(e,(x,y,r)=>freePosition(x,y,g.walls,r));g.enemies.push(...children);flash('enemy',e.x,e.y,100,e.id,{pattern:MUSHROOM_SPLIT,monster:'boss',ttl:1.3,text:'腐蕈分裂！'});}
 if(!g.fenrirLab)for(const e of g.enemies)if(e.hp<=0)for(const p of g.players)if(!g.partyKit||!p.disconnected)award(p,e,g);
 for(const e of g.enemies)if(e.hp<=0&&iceMob(e.kind))flash('iceMobDeath',e.x,e.y,0,e.id,{ttl:.60,monster:e.kind,facing:e.facing||0});
 g.enemies=g.enemies.filter(e=>e.hp>0);
 // Resolve after all hostile deaths and downed players, before room victory.
 // A last-enemy kill cancels pending free healing rather than healing in passage.
 for(const p of g.players)if(p.flowerChargeOrb){
  const result=tickFlowerCharge(g,p,dt);if(!result||!result.recipients.length)continue;
  for(const {player:q,amount} of result.recipients){recordTrainingHealing(g,amount);healingThreat(g,p,q,amount);flash('heal',q.x,q.y,28,p.id,{ttl:.75,text:'+'+amount,target:q.id});}
  flash('flowerChargeLand',result.x,result.y,result.tier===2?FLOWER_CHARGE.burstRadius:0,p.id,{ttl:.72,tier:result.tier,healed:result.recipients.length,basicAttack:true,job:p.job});
 }
 if(g.specialQuest){riceAfterCombat(g,g.players[0],dt);return g;}
 if(!g.players.some(p=>p.hp>0)){g.phase='lost';return g;}
 if(g.fenrirBossPreview||g.iceMobPreview){if(!g.enemies.length){g.phase='won';
  if(g.lanFenrir&&g.lanParty&&!g.fenrirRewardGranted&&g.players.some(p=>!p.trialAI&&!p.disconnected&&p.hp>0)){
   g.fenrirRewardGranted=true;g.lanFenrirClearIds=[];
   for(const p of g.players){if(p.disconnected||p.trialAI)continue;const pr=p.profile,key=fenrirClearKey(g.difficulty);
    pr.wins++;pr.clears[key]=(pr.clears[key]||0)+1;pr.bestRC[key]=Math.min(pr.bestRC[key]||Infinity,Math.max(1,Math.ceil(g.time)));g.lanFenrirClearIds.push(p.id);
   }
  }
  if(isFenrirOfficial(g)&&g.players[0].hp>0&&!g.fenrirRewardGranted){const p=g.players[0],pr=p.profile,key=fenrirClearKey(g.difficulty);
   // Only a successful, living solo player receives the one arena reward.
   g.fenrirRewardGranted=true;g.fenrirEarnedXP=pr.level<MAX_LEVEL?fenrirStageXP(g.difficulty):0;pr.kills++;pr.wins++;pr.clears[key]=(pr.clears[key]||0)+1;pr.bestRC[key]=Math.min(pr.bestRC[key]||Infinity,Math.max(1,Math.ceil(g.time)));
   pr.xp+=g.fenrirEarnedXP;while(pr.level<MAX_LEVEL&&pr.xp>=xpNeed(pr.level)){pr.xp-=xpNeed(pr.level);pr.level++;reconcileSkillPoints(pr,p.job);stats(p);}if(pr.level===MAX_LEVEL)pr.xp=Math.min(pr.xp,xpNeed(MAX_LEVEL)-1);
   const pending=beginFenrirPact(g,pr,{current:pr});if(pending){p.profile=pending;g.fenrirPactPending=true;}
  }}return g;}
 if(g.fenrirLab){g.labCleared=!g.enemies.length;return g;}
 if(g.training){if(!g.enemies.length)g.phase='won';return g;}
 if(objectiveInProgress(g)){const stage=stages.find(s=>s.id===g.stage),outcome=advanceObjective(g,g.players[0],stage,stages.indexOf(stage),difficultyHP(g),dt);if(outcome)finishObjective(g,g.players[0],outcome);return g;}
 if(!g.enemies.length){if(g.endgameMode){finishEndgame(g,g.players[0]);return g;}if(g.room?.type==='hiddenGuardian'&&g.detour){finishHiddenGuardian(g,g.players[0]);return g;}if(g.room?.graphEvent&&g.room.event==='patrol'){finishGraphPatrol(g,g.players[0]);return g;}if(g.graph&&!g.detour&&g.graph.nodes[g.graph.current].type==='elite'){const n=g.graph.nodes[g.graph.current],p=g.players[0];for(const q of g.partyKit?g.players.filter(q=>!q.disconnected):[p]){drop(q,g,2,q.x,q.y);q.profile.materials+=10;}if(n.route==='curse')g.challenge=true;openPassage(g,'next');return g;}if(g.wave>=g.totalWaves){g.phase='won';for(const p of g.players){if(g.partyKit&&p.disconnected)continue;const pr=p.profile,key=difficultyKey(g.stage,g.difficulty??g.hard);pr.wins++;pr.clears[key]=(pr.clears[key]||0)+1;if(g.stage==='seathrone'&&g.expedition&&!g.party&&g.players.length===1&&p.hp>0&&!g.chapter4DevPreview&&!g.training&&!pr.waterUnlocked){pr.waterUnlocked=true;p.newUnlocks.water=true;flash('loot',p.x,p.y,40,p.id,{ttl:2,text:'水精靈已解鎖！'});}if(g.expedition&&g.stage==='moonprison'){if(!pr.catUnlocked&&p.job!=='cat'){p.newUnlocks.cat=true;if(g.rescue){g.rescue.freed=true;flash('loot',p.x,p.y,40,p.id,{ttl:2,text:'月影貓靈已救出！'});}}pr.catUnlocked=true;}if(g.expedition&&g.stage==='bloom'){if(!pr.flowerUnlocked&&p.job!=='flower'){p.newUnlocks.flower=true;if(g.rescue){g.rescue.freed=true;flash('loot',p.x,p.y,40,p.id,{ttl:2,text:'森羅花神的故鄉已重獲生機！'});}}pr.flowerUnlocked=true;}if(g.expedition&&g.stage==='rose'){if(!pr.summonerUnlocked&&p.job!=='summoner'){p.newUnlocks.summoner=true;flash('loot',p.x,p.y,40,p.id,{ttl:2,text:'夢貘御靈召喚師已解鎖！'});}pr.summonerUnlocked=true;}if(g.expedition&&g.stage==='shrine'){if(!pr.foxUnlocked&&p.job!=='fox'){p.newUnlocks.fox=true;flash('loot',p.x,p.y,40,p.id,{ttl:2,text:'九尾狐已解鎖！'});}pr.foxUnlocked=true;}if(g.expedition)pr.bestRC[key]=Math.min(pr.bestRC[key]||Infinity,Math.max(1,Math.ceil(g.time)));else pr.best[key]=Math.min(pr.best[key]||Infinity,Math.max(1,Math.ceil(g.time)));pr.materials+=(rule(g).reward||0)+(g.tiered?12+difficultyInfo(g.difficulty).stones:g.hard?(g.expedition?38:24):12)+((C5_REWARDS[g.stage]||C6_REWARDS[g.stage]||C7_REWARDS[g.stage]||C8_REWARDS[g.stage])??CHAPTER_FOUR_REWARDS[g.stage]??CHAPTER_THREE_REWARDS[g.stage]??(g.stage==='bloom'?110:g.stage==='astral'?90:g.stage==='frost'?75:g.stage==='moonprison'?60:g.stage==='castle'?48:g.stage==='volcano'?36:g.stage==='shrine'?25:g.stage==='temple'?18:g.stage==='ruins'?10:g.stage==='marsh'?5:0));if(g.challenge){pr.materials+=20;drop(p,g,2,p.x,p.y)}if(g.eventCurse){pr.materials+=20;drop(p,g,2,p.x,p.y)}awardDungeonTreasure(g,p);if(awardElementRuneClear(g,p,stages.find(s=>s.id===g.stage)))flash('loot',p.x,p.y,40,p.id,{ttl:2,text:'元素符文獎勵 · 回營地領取'});}if(g.expedition&&(g.players.length===1||g.partyKit&&g.graph))openPassage(g,'victory');}else if(g.expedition&&(g.players.length===1||g.partyKit&&g.graph)){if(g.room?.type==='elite')for(const p of g.players){drop(p,g,2,p.x,p.y);p.profile.materials+=10;}openPassage(g,'next');}else{for(const p of g.players){if(g.party&&p.hp<=0)continue;p.hp=Math.min(p.maxHp,p.hp+Math.ceil(p.maxHp*.3));p.mp=p.maxMp}spawn(g)}}
 return g;
}
