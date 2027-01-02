import {chapterEightStage} from './chapter-eight.mjs';
import {chapterSevenStage} from './chapter-seven.mjs';
import {expeditionStageCount,stagePreviewArt,partyRoleArt,dialogueRoleArt} from './menu-visuals.mjs';
import {waterOrbPosition} from './water-visual.mjs';
import {C6_ELEMENTS,chapterSixStage} from './chapter-six.mjs';
import {waterUnlocked} from "./water-spirit.mjs";
import {collectTrialAssets,trialAssetWanted,trialAssetScope,deferredChapterSixAsset,chapterSixAssetWanted,deferredBossMotionAsset,bossMotionAssetWanted} from './trial-asset-plan.mjs';
import {configureTrialMobileLoader} from './trial-mobile-assets.mjs';
import {createRiceAdventure,retryRiceAdventure,advanceRiceDialogue,purchaseRiceMeal,createRiceShopPreview} from './engine.mjs';
import {riceTask,riceUnlocked,riceAdventureReason,ricePityFromRoster,RICE_REST_PITY,RICE_DIALOGUE,RICE_QUEST_ID,RICE_MENU,riceMenuAvailable} from './rice-adventure.mjs';
import {RiceAdventureArt,loadRiceAdventureArt} from './rice-adventure-view';
import {Chapter5Art} from './chapter-five-view';
import {CHAPTER_ELEMENT_IDS,c5Mob,C5_ELEMENTS} from './chapter-five.mjs';
import {c5Boss,c5Hidden} from './chapter-five-boss.mjs';
import {renderElementRunes} from './element-rune-view';
import {WEAPON_RUNES,weaponRune,canManageRunes} from './element-runes.mjs';
import {FENRIR_WOLF_NAMES} from './fenrir-wolf-form.mjs';
import {FENRIR_STAGE,fenrirStageHP,fenrirStageDamage,fenrirStageXP,fenrirStageReason,isFenrirOfficial} from './fenrir-stage20.mjs';
import {fenrirSkillFx,FENRIR_COMBO_KINDS,fenrirSkillGeometry,fenrirBloodParticles} from './fenrir-skill-vfx.mjs';
import {fenrirIsUnlocked,fenrirPactPending,beginFenrirPact,completeFenrirPact,FENRIR_VICTORY_DIALOGUE} from './fenrir-unlock.mjs';
import {CHAPTER_FOUR_IDS,CHAPTER_FOUR_STAGES} from './chapter-four.mjs';
import {chapter4Boss,chapter4Hidden} from './chapter-four-boss.mjs';
import {Chapter4BossArt,loadChapter4BossArt} from './chapter-four-boss-view';
import {attackOutline} from './attack-geometry.mjs';
import {iceMob,iceMobGroup} from './chapter-four-mobs.mjs';
import {createIceMobPreview} from './engine.mjs';
import {TRIAL_JOBS,trialBossHp,trialLinkAvailability,trialSummary} from './fenrir-party-ai.mjs';
import {warriorSkillFx} from './warrior-skill-motion.mjs';
import {FenrirBossArt,loadFenrirBossArt,FENRIR_PREVIEW} from './fenrir-boss-view';
import {FENRIR_DIALOGUE,fenrirBossPattern,fenrirBossCameraCenter,fenrirBossHidden} from './fenrir-boss.mjs';
import {createFenrirBossPreview,clearPlayerInput} from './engine.mjs';
import {FLOWER_CHARGE,flowerChargeOrbVisual} from './flower-basic-charge.mjs';
import {catChargeOutline,catChargeFallback} from './cat-basic-charge.mjs';
import {CAT_SLASH_KINDS,catSlashFallback} from './cat-slash-visual.mjs';
import {summonVisual,summonLinks,summonStatus,isDreamSpiritBasic,isDreamSpiritContact} from './summoner-visual.mjs';
import {mageWardActive} from './mage-basic-charge.mjs';
import {basicChargeJob} from './archer-basic-charge.mjs';
import {basicChargeVisual} from './basic-charge-visual.mjs';
import {basicChargeFloor,basicChargeForeground,chargeMotionReduced} from './basic-charge-motion';
import {playerRangeKind,playerRangeVisible,dangerVisible,beforeImpactOnly} from './range-display.mjs';
import {chargeTier} from './warrior-basic-charge.mjs';
import {foxVisualLayout,foxCaption,foxImpactEmbers} from './fox-visual.mjs';
import {chapterMobShotPose} from './chapter-one-mobs.mjs';
import {POLISHED_JOBS,classAimGeometry,classImpactGeometry,classPaintLayout} from './class-reach.mjs';
import {classGround} from './class-reach-view';
import {foxSoulTarget} from './class-kit-combat.mjs';
import {archerAimGeometry,archerImpactGeometry,archerPaintLayout,archerBackPoint,archerShotLayout,archerCastVisible} from './archer-reach.mjs';
import {archerGround} from './archer-reach-view';
import {terrainBrush,enemyImpactBrush,enemyFallbackBrush} from './world-ink-brush.mjs';
import {skillPointLedger} from './engine.mjs';
import {isMageSpiritOrb,mageImpactGeometry,mageContactKind,mageAimGeometry,mageFirePreview} from './mage-reach.mjs';
import {mageGround,mageSpiritOrbFallback,mageShiftTrail} from './mage-reach-view';
import {roseHitAssist} from './rose-dragon.mjs';
import {warriorAimGeometry,warriorImpactGeometry} from './warrior-reach.mjs';
import {warriorGround} from './warrior-reach-view';
import {TAUNT_RANGE} from './party-coop.mjs';
import {ROSE_PATTERNS,ROSE_RETURN,ROSE_OPENING,rosePattern,roseHazard} from './black-rose.mjs';
import {roseWarning,roseHazardView,roseImpact,roseMotion} from './black-rose-view';
import {ROOT_PATTERNS,ROOT_OPENING,rootPattern,rootHazard} from './ancient-root.mjs';
import {rootWarning,rootHazardView,rootImpact,rootHealView} from './ancient-root-view';
import {AMBER_PATTERNS,AMBER_OPENING,amberPattern,amberHazard} from './amber-beetle.mjs';
import {amberWarning,amberHazardView,amberImpact,amberMotion} from './amber-beetle-view';
import {VENOM_PATTERNS,VENOM_OPENING,venomPattern,venomHazard,venomHidden} from './venom-serpent.mjs';
import {venomWarning,venomHazardView,venomImpact,venomRushView} from './venom-serpent-view';
import {BLOOM_PATTERNS,BLOOM_OPENING,bloomPattern,bloomHazard} from './bloom-boss.mjs';
import {bloomWarning,bloomHazardView,bloomImpact} from './bloom-boss-view';
import {STAR_PATTERNS,STAR_OPENING,starPattern,starHazard} from './star-crown.mjs';
import {starWarning,starHazardView,starImpact} from './star-crown-view';
import {wardenWarning,wardenHazard,wardenImpact} from './moon-warden-view';
import {wardenPattern,WARDEN_OPENING} from './moon-warden.mjs';
import {foxWarning,foxHazardView,foxImpact} from './shrine-fox-view';
import {foxBossPattern,FOX_OPENING} from './shrine-fox.mjs';
import {kingWarning,kingWaveView,kingGhostView,kingFogView,kingImpact} from './phantom-king-view';
import {kingPattern,kingHidden,KING_PATTERNS,KING_OPENING} from './phantom-king.mjs';
import {dragonWarning,dragonHazardView,dragonLavaView,dragonImpact} from './volcano-dragon-view';
import {dragonPattern,isDragonHazard,DRAGON_OPENING} from './volcano-dragon.mjs';
import {actorVisualScale} from './actor-visual-size.mjs';
import {WorldPropLabels} from './world-prop-labels';
import {bossCameraCenter} from './boss-framing.mjs';
import {worldInkStage,worldActorHeight,worldFloatEvents} from './world-ink.mjs';
import {forestShowcase,forestActorScale,forestFloatEvents,isPaintedTreant} from './forest-showcase.mjs';
import {InkFloats,loadInkFloats} from './ink-floats';
import {combatFloat} from './ink-feedback.mjs';
import {inkCircleWarning} from './ink-warning';
import {moonPattern,moonHazard,moonKnightScale} from './moon-knight.mjs';
import {moonWarning,moonHazardView,moonImpact} from './moon-knight-view';
import {MoonCollapseArt,loadMoonCollapseArt} from './moon-collapse-view';
import {crystalPattern,crystalHazard} from './crystal-boss.mjs';
import {crystalWarning,crystalGroundHazard,crystalChargeMotion,crystalImpact} from './crystal-boss-view';
import {treantPattern} from './treant-boss.mjs';
import {treantWarning,treantImpact,treantFlower,treantPelletView,loadTreantVineArt,TreantVineArt} from './treant-boss-view';
import {mushroomAirborne,mushroomAttack,mushroomScale,MUSHROOM_SPLIT} from './mushroom-boss.mjs';
import {mushroomWarning,mushroomImpact} from './mushroom-boss-view';
import {frostBearPattern} from './frost-bear.mjs';
import {frostBearWarning,frostBearImpact} from './frost-bear-view';
import {combatHudStatus,bossHudSummary,shortCombatStatus} from './combat-hud.mjs';
import {createPartyInterpolation} from './party-interpolation.mjs';
import {LAN_PROTOCOL,RECONNECT_MS} from './party-transport.mjs';
import {RELIC_VARIANTS,activeVariant,variantActive,variantReason,VARIANT_COST,SET_VARIANTS,setVariant} from './gear-variants.mjs';
import {classHasKit,kitEnabled,kitLoadout,kitRank,kitLearned,kitExtraSpent,kitStoredLoadout,sanitizeKitLoadout,kitTrial,kitUpgradeLabel,kitIds} from './class-kits.mjs';
import {kitActionReady,kitAim,mageMarkTarget} from './class-kit-combat.mjs';
import {renderWarriorSlots} from './warrior-kit-view';
import {warriorKitEnabled,warriorLoadout,warriorRank,warriorSkillLearned,sanitizeWarriorLoadout,warriorExtraSpent,WARRIOR_DEFAULT} from './warrior-kit.mjs';
import {isSuspendedJob,publicJobs} from './roster-availability.mjs';
import {SETUP_VIEWS,setupView,resultReport} from './ui-flow.mjs';
import {equipmentComparisonView} from './equipment-compare-view';
import {visualMotionScope} from './actor-motion.mjs';
import {createTrainingBestRecorder,TRAINING_BEST_MIN_SECONDS} from './training-best.mjs';
import {RUN_CHECKPOINT_KEY,isActiveRun,readRunCheckpoint,writeRunCheckpoint,restoreRunCheckpoint,discardRunCheckpoint} from './run-checkpoint.mjs';
import {createTrainingGame,TRAINING_SCENARIOS,TRAINING_JOBS} from './training-room.mjs';
import {trainingSummary} from './training-telemetry.mjs';
import {capturePreset,readPresets,writePreset,applyPreset} from './build-presets.mjs';
import {objectiveText} from './dungeon-objectives.mjs';
import {BAG_LIMIT,salvageReason,salvageQuote,salvageValue,inventoryItems,valuableSalvageItem} from './inventory-management.mjs';
import {createRuneMechanismView} from './rune-mechanism-view';
import {renderRuneJournal} from './rune-journal';
import {cleanLetters} from './rune-quest.mjs';
import {skillButtonState} from './skill-button.mjs';
import {mageComboHints} from './mage-combo-buttons.mjs';
import {fenrirComboHints} from './fenrir-combo-buttons.mjs';
import {classComboHints} from './class-combo-buttons.mjs';
import {isClassComboArt} from './class-combo-art.mjs';
import {warriorComboHints} from './warrior-combo-buttons.mjs';
import {readControls,saveControls,headingVector,clientWorldPoint,skillDragPoint,movementStartAllowed,combatDirection} from './control-preferences.mjs';
import {characterStats} from './character-stats.mjs';
import {CORRIDOR_HOLD} from './corridor-rest.mjs';
import {escortNextRoom} from './escort.mjs';
import {ROSE_DRAGON,isRoseDragon} from './rose-dragon.mjs';
import {DUNGEON_TREASURES,DUNGEON_SETS,TREASURE_MARK_COST,treasureForItem,treasureOwned,treasureMarks,treasureCount} from './dungeon-treasure.mjs';
import {renderDungeonTreasures} from './dungeon-treasure-view';
import {renderGearDepth} from './gear-depth-view';
import {partyRole,rescueCandidate,RESCUE_LIMIT,RESCUE_SECONDS} from './party-coop.mjs';
import {createSkillGuide} from './skill-guide-view';
import {SUMMONS,summonReady,summonActors} from './summoner.mjs';
import {enemyTacticsView} from './enemy-tactics-view';
import {mapModel,graphProgress} from './dungeon-graph.mjs';
import {DIFFICULTY_IDS,difficultyId,difficultyInfo,difficultyKey,difficultyReason,difficultyTitle,recommendedLevel,hasDifficultyClear,AFFIXES,rosterNormalAccess} from './difficulty.mjs';
import Phaser from 'phaser';
import { createGame,addPlayer,setInput,step,autoBasicTarget,actionWait,skillRuntime,equipmentContribution,skillCatalog,skillAtSlot,skills,skillUpgradeStats,foxIsUnlocked,catIsUnlocked,flowerIsUnlocked,summonerIsUnlocked,withRosterUnlocks,changeLoadout,freshProfile,sanitizeProfile,xpNeed,slotNames,stages,stageAvailable,upgradeCost,specialties,allSpecialties,specialtyAllowed,affixLabel,combatBonuses,routeOptions,selectRoute,monsterCards,cardLabel,cardCost,classSets,setCount,dungeonRoutes,retreatExpedition,nextStoryStage,continueStory,runeConsole,applyRuneMechanism } from './engine.mjs';
import './style.css';
import {evolutionOptions,evolutionLevel,evolutionFor,evolutionUnlocked,extraEvolutionMods,cardPowers} from './builds.mjs';
import {CONTRACTS,RUN_PERKS,ENDGAME_MODES,endgameAvailable,hiddenSpecialtyUnlocked,effectiveSkillCost,ritualZones,RUSH_ROUNDS,BLOOM_RUSH_ROUNDS,endgameRounds,endgameLockHint} from './advanced-expedition.mjs';
import {RELICS,RELIC_COST,relicKeys,itemRelic,activeRelic,craftRelicReason,claimRelicReason,safeRelicEquip} from './relics.mjs';
import {makeBackup,parseBackup,restoreBackup,jobs as backupJobs} from './save.mjs';
import {backupFile,setDownloadLink} from './backup-export.mjs';
import {stageChapters,chapterOpenFor} from './stage-chapters.mjs';
import {roomVisualKey} from './wall-readability.mjs';
import {audioEnabled,audioSet,audioStart,audioScene,audioEffect,audioReset,audioVolumes,audioVolume} from './audio.mjs';
import {createAudioDirector} from './audio-events.mjs';
import {avatar,monster} from './art';
import {RoomArt,MechanismArt,loadRoomArt,drawMechanism,drawSeal} from './room-art';
import {DiscoveryArt,loadDiscoveryArt} from './discovery-art';
import {discoveries,canRetreat} from './exploration.mjs';
import {mechanismReady,mechanismSealCount} from './trap-room.mjs';
import {PaintedVfx,loadPaintedVfx} from './painted-vfx';
import {persistentFx,playerFxLayout,effectProgress,fxFrame,FX_ATLASES} from './vfx.mjs';
import {isMageComboArt} from './mage-fusion.mjs';
import {sustainedMotion,castPreparation,rainMotion,animatedImpact,enemyPreparation,projectileTrail} from './combat-motion';
import {BattleVisuals,loadVisuals,skillParticles,projectileParticles,blessingLight} from './visuals';
import {visualBudget,simulationSlices} from './performance.mjs';
import {talentTrees,talentState,talentSpent,talentValue,MAX_LEVEL} from './talents.mjs';
const quality=visualBudget({touch:matchMedia('(pointer: coarse)').matches||navigator.maxTouchPoints>0,reducedMotion:matchMedia('(prefers-reduced-motion: reduce)').matches});
const riceTrial=import.meta.env.MODE==='rice-trial';
const trialMobile=riceTrial&&(quality.cheap||new URLSearchParams(location.search).has('safe'));
const trialCanvas=trialMobile&&(/iPhone|iPad|iPod/.test(navigator.userAgent)||new URLSearchParams(location.search).has('safe'));
let trialLoading:HTMLElement|null=null,trialTimeout=0,trialScene:Arena|null=null;
function trialLoadStatus(text:string,retry=false,force=false){if(!riceTrial&&!force)return;if(!trialLoading){trialLoading=document.createElement('div');trialLoading.className='trialLoading';trialLoading.setAttribute('role','status');document.body.append(trialLoading);const app=document.getElementById('app');if(app)app.inert=true;}trialLoading.replaceChildren(Object.assign(document.createElement('b'),{textContent:text}));if(retry){const b=document.createElement('button');b.textContent='重新載入・相容模式';b.onclick=()=>{const u=new URL(location.href);u.searchParams.set('safe','1');u.searchParams.set('reload',String(Date.now()));location.replace(u);};trialLoading.append(b);}}
function trialReady(){clearTimeout(trialTimeout);trialLoading?.remove();trialLoading=null;const app=document.getElementById('app');if(app)app.inert=false;}

import {chooseCombatTarget,snapRitualAim,sight,blocked,CORE_HIT_ASSIST} from './dungeon.mjs';
import { createJoystick } from './joystick.mjs';
import {createCombatContacts,createActionBuffer,bufferable} from './combat-input.mjs';
type Action='attack'|'skill'|'skill1'|'skill2'|'skill3'|'dash'|'potion'|'revive';
const $=<T extends HTMLElement=HTMLElement>(id:string)=>document.getElementById(id)! as T;
const show=(id:string,on:boolean)=>{const e=$(id);if(e.hidden===on)e.hidden=!on};
const setText=(id:string,value:string)=>{const e=$(id);if(e.textContent!==value)e.textContent=value};
const styleWidth=(id:string,value:string)=>{const e=$(id);if(e.style.width!==value)e.style.width=value};
const jobs:Record<string,{name:string,color:number,light:number}>={water:{name:"水精靈",color:0x52becb,light:0xcaf9f4},fenrir:{name:'芬里爾',color:0x9dc7de,light:0xe6f7ff},lancer:{name:'長槍手',color:0x57aa91,light:0xc6ffe2},warrior:{name:'劍士',color:0xca734f,light:0xffdfa6},mage:{name:'法師',color:0x997bd0,light:0xdfc9ff},archer:{name:'弓箭手',color:0x73ac72,light:0xe4ed9b},fox:{name:'九尾狐',color:0xd48665,light:0xffd6a8},cat:{name:'月影貓靈',color:0xb19be3,light:0xf2deff},flower:{name:'森羅花神',color:0x67a778,light:0xf2d5d0},summoner:{name:'御靈召喚師',color:0xa079c8,light:0xe6d2ff}};
const partyInterpolation=createPartyInterpolation();
let lanSession:{url:string,room:string,token:string,resume?:string,until?:number}|null=null,lanInputSeq=0,lanStateSeq=0,lanPrivate:any=null,lanConnecting=false;
let job='warrior',mode='',state:any=null,id='solo',ws:WebSocket|null=null,sequence=0,aim:{x:number,y:number}|null=null,target:any=null;
type Point={x:number,y:number,direction?:{x:number,y:number},distance?:number,absolute?:boolean};
let controlPrefs=readControls({getItem:key=>localStorage.getItem(key)}),movementHeading={x:0,y:-1};
let stick={x:0,y:0},stageId='forest',difficulty='normal',runMode='story';
const actions=createActionBuffer();
const trainingBestRecorder=createTrainingBestRecorder({getItem:key=>localStorage.getItem(key),setItem:(key,val)=>localStorage.setItem(key,val)},Date.now,'kit-v2');
let lastTrainingBest:any=null;const trainingSlots:Record<string,string[]>={};
function bestTrainingLabel(v:any){const b=v?.best,old=v?.legacy;return (b?'新版最高 DPS '+b.dps.toFixed(1)+' · Lv.'+b.level+' / '+b.seconds.toFixed(1)+' 秒'+(v.failed?'（未能保存）':''):'新版最高 DPS：尚無紀錄')+(v?.previous?'｜2.0舊技能版 '+v.previous.dps.toFixed(1):'')+(old?'｜舊版 '+old.dps.toFixed(1):'');}
function refreshTrainingBestSetup(){const j=$<HTMLSelectElement>('trainingJob').value||job,scenario=$<HTMLSelectElement>('trainingScenario').value;setText('trainingBestSetup',$<HTMLSelectElement>('trainingElementRune').value?'符文試用・不計入最高DPS':bestTrainingLabel(trainingBestRecorder.view(j,scenario))+'｜至少 '+TRAINING_BEST_MIN_SECONDS+' 秒，移動魔物／首領完整通關亦列入。');show('warriorKitTraining',classHasKit(j));if(classHasKit(j)){const pr=readProfile(j);trainingSlots[j]??=sanitizeKitLoadout(kitStoredLoadout(pr,j),pr,j,true);renderWarriorSlots($('warriorKitTraining'),pr,trainingSlots[j],true,true,ids=>{trainingSlots[j]=ids;refreshTrainingBestSetup();},i=>skillGuide.open(j,i),j);}}

function queueAction(action:Action,point?:Point){
 if(action!=='attack')cancelBasicHold();
 const p=state?.players.find((p:any)=>p.id===id);
 if(canInteract(action)&&actions.add(action,point,actionWait(state,p,action)))reflectBufferedInputs();
}
function reflectBufferedInputs(){for(const b of actionButtons){const queued=actions.has(b.dataset.action!);b.classList.toggle('inputBuffered',queued);}}
let aimCamera:Phaser.Cameras.Scene2D.Camera|null=null;
function mouseWorld(point:Point){return aimCamera?clientWorldPoint(point,game.canvas.getBoundingClientRect(),game.scale.gameSize,(x:number,y:number)=>aimCamera!.getWorldPoint(x,y)):null;}
function dragPoint(p:any,delta?:Point,mouse?:Point){return skillDragPoint(p,delta,mouse,mouseWorld);}
const groundAimKinds=['iceWall','blindMist','thornVolley','foxBind','thornSeed','spiritBloom','dreamDeploy','starShift','foxClone','dreamSwap','dreamProtect'];
function explicitAimPoint(self:any,kind:string,point?:Point){
 if(!point||point.absolute||controlPrefs.attackMode==='direction'||groundAimKinds.includes(kind))return point;
 return snapRitualAim(state.enemies,self,state.walls||[],point);
}
const portrait=()=>matchMedia('(orientation:portrait) and (max-width:650px)').matches;
function stageInfo(){if(state?.riceShopPreview)return {id:'rice-shop-demo',name:'旅途飯香驛站・試玩',boss:'',theme:'forest'};if(state?.specialQuest)return {id:RICE_QUEST_ID,name:'迷途的飯香',boss:'',theme:'forest'};if(state?.iceMobPreview)return {id:'iceTest'+state.iceMobPreview,name:state.iceMobPreview+'. '+iceMobGroup(state.iceMobPreview).name+'・小怪測試',boss:'',theme:'frost'};if(state?.fenrirBossPreview)return {id:'fenrir20',name:isFenrirOfficial(state)||state.lanFenrir?'20. 孤狼雪境':'20. 孤狼雪境・試玩',boss:'孤狼・芬里爾',theme:'frost'};return stages.find(s=>s.id===(state?.stage||stageId))||stages[0]}

let basicPress:string|null=null,basicEvents:string[]=[];
const chargeEnabled=()=>controlPrefs.warriorHold==='charge'&&basicChargeJob(state?.players?.find((p:any)=>p.id===id)?.job);
function basicContact(event:string,source='pointer'){
 if(event==='basicStart'){if(!basicPress&&chargeEnabled()&&canInteract('attack')){basicPress=source;basicEvents.push(event);}return;}
 if(basicPress!==source)return;basicPress=null;basicEvents.push(event);
}
function cancelBasicHold(){if(basicPress||basicEvents.length||state?.players?.find((p:any)=>p.id===id)?.basicCharge){basicPress=null;basicEvents=['basicCancel'];}}
let autoLastSentAt=-Infinity,inputRoom:any=null,previousInput=0,previousHud=0,lastSaved='',lastLoadout='',heldAttack=false,readyUntil=0,inventoryTab='all',lastRoute='';
const skillActions=['skill','skill1','skill2','skill3'];
const profileKey=(j:string)=>'forest-mvp2-profile-'+j;
const volatileProfiles:Record<string,any>={};
let runOwner='',lastCheckpointAt=0,lastCheckpointRoom='',checkpointConflict=false,checkpointOK=true,checkpointOwned=false,checkpointClosed=false,discardArmed=false;
const makeRunOwner=()=>globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
function currentCheckpoint(){try{return readRunCheckpoint(localStorage)}catch{return {status:'unavailable'}}}
function refreshResume(){
 const info=currentCheckpoint(),record=info.record,ready=info.status==='ready';
 show('resumeTitle',ready);show('resumePanel',!['empty','unavailable'].includes(info.status));show('resumeSetup',ready);
 const g=record?.state,p=g?.players?.[0],label=ready&&p?(jobs[p.job]?.name||p.job)+' · '+(g.specialQuest?'迷途的飯香':g.endgameMode?ENDGAME_MODES[g.endgameMode]:(isFenrirOfficial(g)?FENRIR_STAGE.name:stages.find(s=>s.id===g.stage)?.name||g.stage))+' · '+(g.room?.name||'出發準備')+'｜HP '+Math.ceil(p.hp)+'/'+p.maxHp+' · MP '+Math.floor(p.mp)+'/'+p.maxMp:info.status==='stale'?'角色存檔較新，為避免回溯進度，不能恢復此暫存。':'暫存無法讀取，角色存檔不受影響。';
 const resumeLabel=(ready&&isSuspendedJob(p?.job)?label+' · 暫停開放，仍可完成本次遠征':label)+(ready&&record?.state?.balanceVersion!==2?' · 舊版戰鬥規則':'');setText('resumeTitleHint',resumeLabel);setText('resumeHint',resumeLabel);
 if(!discardArmed)setText('discardResume','放棄暫存');
}
function checkpointBeforeProfile(p:any,force=false){
 if(mode!=='solo'||state?.training||!runOwner)return true;
 if(checkpointConflict)return false;
 if(!isActiveRun(state)){
  if(checkpointClosed)return true;
  // Closing a finished or defeated run must never leave an older playable snapshot.
  const old=currentCheckpoint();
  if((old.record&&old.record.owner!==runOwner)||(checkpointOwned&&old.status==='empty')){checkpointConflict=true;return false}
  checkpointOK=discardRunCheckpoint(localStorage,runOwner);checkpointClosed=checkpointOK;return true;
 }
 const roomKey=state.phase+':'+state.wave+':'+(state.graph?.current||state.room?.name||'')+':'+!!state.detour;
 const now=performance.now(),changed=p&&JSON.stringify(p.profile)!==lastSaved;
 if(!force&&!changed&&roomKey===lastCheckpointRoom&&now-lastCheckpointAt<1000)return true;
 let result;try{result=writeRunCheckpoint(localStorage,state,runOwner,{requireOwned:checkpointOwned})}catch{result={ok:false,reason:'storage'}}
 checkpointOK=!!result.ok;
 if(!result.ok&&(result.reason==='owner'||result.reason==='stale')){checkpointConflict=true;show('saveWarn',true);setText('saveWarn','⚠ 暫存已由其他分頁更新，請返回選單後重新繼續。');stopMovement();return false;}
 if(result.ok){checkpointOwned=true;lastCheckpointAt=now;lastCheckpointRoom=roomKey;}
 else{show('saveWarn',true);setText('saveWarn','⚠ 遠征暫存未完成，請先保留遊戲畫面或匯出角色備份。');}
 return true; // Profile saving remains available if the run snapshot exceeds quota.
}
function beginCheckpoint(claim=false){
 if(mode!=='solo'||state?.training||!isActiveRun(state))return;
 runOwner=makeRunOwner();lastCheckpointAt=0;lastCheckpointRoom='';checkpointConflict=false;checkpointOwned=false;checkpointClosed=false;
 let result;try{result=writeRunCheckpoint(localStorage,state,runOwner,{claim})}catch{result={ok:false,reason:'storage'}}
 checkpointOK=!!result.ok;checkpointOwned=checkpointOK;checkpointConflict=!result.ok&&['owner','stale'].includes(result.reason);
 if(result.ok){show('saveWarn',false);setText('saveWarn','⚠ 儲存失敗，請匯出備份');lastCheckpointAt=performance.now();lastCheckpointRoom=state.phase+':'+state.wave+':'+(state.graph?.current||state.room?.name||'')+':'+!!state.detour;}
 else{show('saveWarn',true);setText('saveWarn','⚠ 遠征暫存未完成。');}
}
function resumeSavedExpedition(){
 const info=currentCheckpoint();if(info.status!=='ready'||!info.record){refreshResume();return;}
 const g=restoreRunCheckpoint(info.record),p=g.players[0];
 job=p.job;stageId=isFenrirOfficial(g)?'permafrost':g.stage;difficulty=g.difficulty;runMode=g.endgameMode||'story';id='solo';state=g;show('guidePanel',false);
 start('solo',true,true);saveProfile(p,true);
}
function discardSavedExpedition(){
 const info=currentCheckpoint();if(info.status==='empty'){refreshResume();return}
 if(!discardArmed){discardArmed=true;setText('discardResume','再次確認放棄');return}
 try{
  // If the browser stopped between checkpoint and profile writes, commit the
  // matching checkpoint's earned profile before discarding the run itself.
  if(info.status==='ready'&&info.record){const p=info.record.state.players[0];localStorage.setItem(profileKey(p.job),JSON.stringify(p.profile));delete volatileProfiles[p.job];}
  if(!discardRunCheckpoint(localStorage))throw Error('無法清除暫存');
  discardArmed=false;refreshResume();summary();notice('已放棄暫存遠征，已取得的角色戰利品保留。');
 }catch{notice('無法放棄暫存，請先匯出備份，確認裝置儲存空間。');}
}
function hasSuspendedRun(){const info=currentCheckpoint();return !['empty','unavailable'].includes(info.status)}

function readProfile(j:string){if(volatileProfiles[j])return sanitizeProfile(volatileProfiles[j],j);try{return sanitizeProfile(JSON.parse(localStorage.getItem(profileKey(j))||'null'),j);}catch{return freshProfile()}}
function readRoster(){return Object.fromEntries(backupJobs.map(j=>[j,readProfile(j)]))}
function currentRosterAccess(roster=readRoster()){return ($<HTMLInputElement>('sharedNormalAccess')).checked?rosterNormalAccess(roster,job,stages):[];}
function unlockedFox(){return foxIsUnlocked(readRoster())}
function unlockedCat(){return catIsUnlocked(readRoster())}
function unlockedFlower(){return flowerIsUnlocked(readRoster())}
function unlockedWater(){return waterUnlocked(readRoster())}
function unlockedFenrir(){return fenrirIsUnlocked(readRoster())}
function unlockedSummoner(){return summonerIsUnlocked(readRoster())}
const skillGuide=createSkillGuide(readProfile,j=>j==='fox'?unlockedFox():j==='cat'?unlockedCat():j==='flower'?unlockedFlower():j==='summoner'?unlockedSummoner():j==='fenrir'?unlockedFenrir():j==='water'?unlockedWater():true);
$('skillGuideMenu').onclick=()=>skillGuide.open(job);
$('skillGuideCamp').onclick=()=>{stopMovement();skillGuide.open(job)};
function rememberSummoner(){const f=readProfile('summoner');if(f.summonerUnlocked)return;f.summonerUnlocked=true;try{localStorage.setItem(profileKey('summoner'),JSON.stringify(f));delete volatileProfiles.summoner;}catch{volatileProfiles.summoner=f;}}
function rememberFlower(){const f=readProfile('flower');if(f.flowerUnlocked)return;f.flowerUnlocked=true;try{localStorage.setItem(profileKey('flower'),JSON.stringify(f));delete volatileProfiles.flower;}catch{volatileProfiles.flower=f;}}
function rememberCat(){const f=readProfile('cat');if(f.catUnlocked)return;f.catUnlocked=true;try{localStorage.setItem(profileKey('cat'),JSON.stringify(f));delete volatileProfiles.cat;}catch{volatileProfiles.cat=f;}}
function rememberFox(){const f=readProfile('fox');if(f.foxUnlocked)return;f.foxUnlocked=true;try{localStorage.setItem(profileKey('fox'),JSON.stringify(f));delete volatileProfiles.fox;}catch{volatileProfiles.fox=f;}}
function saveProfile(p:any,forceCheckpoint=false){if(state?.fenrirBossPreview&&!isFenrirOfficial(state)||state?.iceMobPreview||state?.chapter4DevPreview||state?.riceShopPreview)return;if(state?.training){if(state.training.runeTrial)return;lastTrainingBest=trainingBestRecorder.sample(state,forceCheckpoint||state.phase==='won'||state.phase==='lost');return;}if(!['solo','camp'].includes(mode)||!p?.profile)return;if(!checkpointBeforeProfile(p,forceCheckpoint))return;const raw=JSON.stringify(p.profile);if(raw!==lastSaved){if(p.profile.foxUnlocked&&p.job!=='fox')rememberFox();if(p.profile.catUnlocked&&p.job!=='cat')rememberCat();if(p.profile.flowerUnlocked&&p.job!=='flower')rememberFlower();if(p.profile.summonerUnlocked&&p.job!=='summoner')rememberSummoner();try{localStorage.setItem(profileKey(p.job),raw);delete volatileProfiles[p.job];lastSaved=raw;if(checkpointOK||mode==='camp'){show('saveWarn',false);setText('saveWarn','⚠ 儲存失敗，請匯出備份');}}catch{volatileProfiles[p.job]=JSON.parse(raw);lastSaved=raw;show('saveWarn',true);notice('無法保存：請先使用備份匯出目前進度。');}}}
function specName(p:any){return allSpecialties(p.job).find((s:any)=>s.id===p.profile.specialty)?.name||jobs[p.job]?.name||'冒險者'}
let lastJobGroupSelection='';
function syncJobGroups(){
 const base=$<HTMLDetailsElement>('baseJobGroup'),link=$<HTMLDetailsElement>('linkJobGroup'),expedition=$<HTMLDetailsElement>('expeditionJobGroup');
 const items=(group:HTMLDetailsElement)=>Array.from(group.querySelectorAll<HTMLButtonElement>('[data-job]:not([hidden])'));
 const selected=(group:HTMLDetailsElement)=>items(group).some(b=>b.dataset.job===job),suffix=(group:HTMLDetailsElement)=>selected(group)?' · 已選 '+jobs[job].name:'';
 const progress=(group:HTMLDetailsElement)=>items(group).filter(b=>!b.disabled).length+'/'+items(group).length+' 解鎖';
 setText('baseJobSummary',items(base).length+' 位'+suffix(base));setText('linkJobSummary','瓶中微森 · '+progress(link)+suffix(link));setText('expeditionJobSummary',progress(expedition)+suffix(expedition));
 if(lastJobGroupSelection!==job){for(const group of [base,link,expedition])group.open=selected(group);lastJobGroupSelection=job;}
}
function configurePublicRoster(){
 const available=publicJobs(TRAINING_JOBS);setText('publicJobCount',available.length+' 種職業');setText('publicStageCount',expeditionStageCount(stages)+' 座地城');
 const countLabel=available.length===7?'七職業':available.length===8?'八職業':available.length+' 種職業';
 setText('trainingRosterLabel','實戰訓練場 · '+countLabel);setText('skillGuideRosterHint',countLabel+' · 尚未解鎖的角色也可預覽。圖鑑不會變更存檔。');
 document.querySelectorAll<HTMLButtonElement>('[data-job]').forEach(b=>{const suspended=isSuspendedJob(b.dataset.job);b.hidden=suspended;if(suspended)b.disabled=true;else if(b.dataset.job==='lancer')b.disabled=false;});
 for(const option of Array.from($<HTMLSelectElement>('trainingJob').options)){if(isSuspendedJob(option.value))option.remove();else if(option.value==='lancer'){option.hidden=false;option.disabled=false;}}
}
function syncRiceEntry(){const roster=readRoster(),reason=riceAdventureReason(roster,riceTrial),button=$<HTMLButtonElement>('riceStart'),unlocked=Object.values(roster).some(riceUnlocked),misses=ricePityFromRoster(roster)?.misses||0;button.disabled=!!reason;button.textContent=reason?'尚未解鎖':'開始奇遇';setText('riceQuestStatus',reason?'🔒 '+reason:unlocked?'✓ 已完成・驛站已解鎖':'已開放・尚未完成');show('ricePityStatus',unlocked&&!reason);setText('ricePityStatus','保底進度：'+misses+'/'+(RICE_REST_PITY-1)+' 次未遇到 · 最多再 '+(RICE_REST_PITY-misses)+' 次符合條件的休息房必出現');}
function summary(){syncRiceEntry();const water=unlockedWater(),waterButton=document.querySelector<HTMLButtonElement>('[data-job=water]')!;waterButton.disabled=!water;setText("waterLockLabel",water?"水紋・控場・淨化":"第30關單人通關解鎖");if(job==="water"&&!water){job="warrior";stageId="forest";difficulty="normal";}const fenrir=unlockedFenrir(),fenrirButton=document.querySelector<HTMLButtonElement>('[data-job=fenrir]')!;fenrirButton.disabled=!fenrir;setText('fenrirLockLabel',fenrir?'霜爪・追獵・銀狼獸化':'第四章第20關通關解鎖');if(job==='fenrir'&&!fenrir){job='warrior';stageId='forest';difficulty='normal';}if(isSuspendedJob(job)){job='warrior';stageId='forest';difficulty='normal';runMode='story';}refreshResume();refreshTrainingBestSetup();const summoner=unlockedSummoner(),summonerButton=document.querySelector<HTMLButtonElement>('[data-job=summoner]')!;summonerButton.disabled=!summoner;$('summonerLockLabel').textContent=summoner?'夢燈・召喚・共鳴':'第15關通關解鎖';if(job==='summoner'&&!summoner){job='warrior';stageId='forest';difficulty='normal'}const flower=unlockedFlower(),flowerButton=document.querySelector<HTMLButtonElement>('[data-job=flower]')!;flowerButton.disabled=!flower;$('flowerLockLabel').textContent=flower?'藤刺・治癒・百花結界':'森羅花境救援解鎖';if(job==='flower'&&!flower){job='warrior';stageId='forest';difficulty='normal'}const cat=unlockedCat(),catButton=document.querySelector<HTMLButtonElement>('[data-job=cat]')!;catButton.disabled=!cat;$('catLockLabel').textContent=cat?'月印・影步・破印':'鎖月幽牢救援解鎖';if(job==='cat'&&!cat){job='warrior';stageId='forest';difficulty='normal'}const unlocked=unlockedFox(),foxButton=document.querySelector<HTMLButtonElement>('[data-job=fox]')!;foxButton.disabled=!unlocked;$('foxLockLabel').textContent=unlocked?'狐火・幻影・魅惑':'擊敗狐火神社首領解鎖';if(job==='fox'&&!unlocked){job='warrior';stageId='forest';difficulty='normal'}document.querySelectorAll<HTMLButtonElement>('[data-job]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.job===job)));const p=readProfile(job),spec=allSpecialties(job).find((s:any)=>s.id===p.specialty);$('profileSummary').textContent='Lv. '+p.level+' · 裝備 '+p.inventory.length+' 件 · 通關 '+p.wins+' 次 · 卡冊 '+Object.keys(p.cards).length+'/'+Object.keys(monsterCards).length+(difficultyTitle(p)?' · '+difficultyTitle(p):'');
 const access=currentRosterAccess();
 if(!stageAvailable(p,stageId,'normal',access))stageId='forest';if(!stageAvailable(p,stageId,difficulty,access))difficulty='normal';
 syncJobGroups();setText('stageSummaryText','穿越 '+expeditionStageCount(stages)+' 座地城，清除魔物、領取回廊寶箱、首領前補給，挑戰覺醒首領，打造專屬技能流派。');
 renderStageChapters(p,unlocked,cat,flower,access);
 if(runMode!=='story'&&!endgameAvailable(p,runMode))runMode='story';$('endgameStatus').textContent=endgameAvailable(p)?'深淵最高 '+(p.endgame?.abyssBest||0)+' 層 · 十王連戰 '+(p.endgame?.rushBest||0)+'/'+RUSH_ROUNDS+(hiddenSpecialtyUnlocked(p)?' · 隱藏轉職已解鎖':' · 深淵第 8 層或完成十王連戰解鎖隱藏轉職'):'本職業 Lv.25 且通關第十關星墜王庭後開放';
 $('bloomRushStatus').textContent=endgameAvailable(p,'bloomRush')?'花境五王：'+(p.endgame?.bloomBest||0)+'/'+BLOOM_RUSH_ROUNDS+' · 完成 '+(p.endgame?.bloomClears||0)+' 次'+(p.endgame?.bloomTime?' · 最快 '+p.endgame.bloomTime+' 秒':'')+(p.endgame?.bloomClears?' · 花境試煉者':''):endgameLockHint('bloomRush');
 document.querySelectorAll<HTMLButtonElement>('[data-run-mode]').forEach(b=>{b.disabled=b.dataset.runMode!=='story'&&!endgameAvailable(p,b.dataset.runMode);b.setAttribute('aria-pressed',String(b.dataset.runMode===runMode));});
 const stage=stages.find(s=>s.id===stageId)!;show('difficultyPanel',runMode==='story');
 for(const b of document.querySelectorAll<HTMLButtonElement>('[data-difficulty]')){
  const d=b.dataset.difficulty!,reason=difficultyReason(p,stageId,d,stages,access);
  b.disabled=!!reason||runMode!=='story';b.setAttribute('aria-pressed',String(d===difficulty));
  b.querySelector('small')!.textContent=reason?'🔒 '+reason:hasDifficultyClear(p,stageId,d)?'✓ 已通關':'建議 Lv.'+recommendedLevel(stage,d);
  b.onclick=()=>{if(!b.disabled){difficulty=d;summary();}};
 }
 const selected=difficultyInfo(difficulty),key=difficultyKey(stageId,difficulty);
 $('difficultyHint').textContent=selected.desc+' · 無一般地形障礙物'+' · 經驗 ×'+selected.xp+(p.bestRC[key]?' · 最快 '+p.bestRC[key]+' 秒':'')+'；接關保留難度。';
 $('solo').textContent=hasSuspendedRun()?'處理暫存遠征':runMode==='story'?'單人出發 · '+selected.name:'開始'+ENDGAME_MODES[runMode];
 $('setupPortrait').className='jobPortrait '+job;setText('setupHeroName',spec?.name||jobs[job].name);
 styleWidth('setupXpFill',p.level>=MAX_LEVEL?'100%':Math.max(0,Math.min(100,p.xp/xpNeed(p.level)*100))+'%');
 setText('setupXpLabel',p.level>=MAX_LEVEL?'已達等級上限':'經驗 '+p.xp+' / '+xpNeed(p.level));
 setText('launchHero','Lv. '+p.level+' '+jobs[job].name);
 setText('launchStage',runMode==='story'?stage.name+' · '+selected.name:ENDGAME_MODES[runMode]);
 $('stageFocusArt').style.backgroundImage='url('+stagePreviewArt(stage)+')';
 setText('stageFocusName',runMode==='story'?stage.name:ENDGAME_MODES[runMode]);
 setText('stageFocusInfo',runMode==='story'?'首領：'+stage.boss+' · 建議 Lv.'+recommendedLevel(stage,difficulty):'獨立挑戰紀錄・一般遠征進度不變');
}
let openChapter:string|null|undefined,chapterSelection='';
function renderStageChapters(p:any,foxUnlocked:boolean,catUnlocked:boolean,flowerUnlocked:boolean,access:string[]){
 const groups=stageChapters(stages,p,stageId,(pr:any,stage:string)=>stageAvailable(pr,stage,'normal',access));
 // A role change or selecting a stage in another chapter reveals that chapter.
 // Within one role and stage, manual collapse survives ordinary menu redraws.
 const selection=job+':'+stageId;
 openChapter=chapterOpenFor(groups,openChapter,chapterSelection,selection);chapterSelection=selection;
 const list=$('stageList');
 const sync=()=>{for(const section of list.querySelectorAll<HTMLElement>('.stageChapter')){const opened=section.dataset.chapter===openChapter;section.querySelector('button')!.setAttribute('aria-expanded',String(opened));section.querySelector<HTMLElement>('.chapterBody')!.hidden=!opened;}};
 const sections=groups.map(group=>{
  const section=document.createElement('section');section.className='stageChapter'+(group.selected?' current':'');section.dataset.chapter=group.id;
  const header=document.createElement('button');header.className='chapterHeader';header.type='button';header.setAttribute('aria-controls',group.id+'-stages');header.setAttribute('aria-expanded','false');
  const title=document.createElement('span');title.className='chapterTitle';const name=document.createElement('b');name.textContent='第 '+group.number+' 章 · '+group.title;const detail=document.createElement('small');detail.textContent='第 '+group.first+'–'+(group.number===4?20:group.last)+' 關 · 通關 '+(group.cleared+(group.number===4&&p.clears.fenrir20?1:0))+'/'+(group.entries.length+(group.number===4?1:0))+(group.available===0?' · 尚未解鎖':'')+(group.selected?' · 已選 '+group.selected.name:'');title.append(name,detail);
  const sign=document.createElement('span');sign.className='chapterSign';sign.setAttribute('aria-hidden','true');header.append(title,sign);
  const body=document.createElement('div');body.className='chapterBody';body.id=group.id+'-stages';body.hidden=true;
  for(const s of group.entries){const b=document.createElement('button'),unlocked=stageAvailable(p,s.id,'normal',access),shared=unlocked&&!stageAvailable(p,s.id,'normal');b.className='stageChoice '+s.theme;b.style.setProperty('--stage-preview','url('+stagePreviewArt(s)+')');b.disabled=!unlocked;b.setAttribute('aria-pressed',String(runMode==='story'&&s.id===stageId));const label=document.createElement('b');label.textContent=(s.number||stages.indexOf(s)+1)+'. '+s.name+(p.clears[s.id]?' ✓':'');const cleared=DIFFICULTY_IDS.filter(d=>hasDifficultyClear(p,s.id,d)).map(d=>difficultyInfo(d).name);const line=document.createElement('small');line.textContent=unlocked?(shared?'共享探索 · ':'')+'建議 Lv.'+s.level+' · '+(p.bestRC?.[s.id]?'最佳 '+p.bestRC[s.id]+'秒':p.best[s.id]?'舊版紀錄 '+p.best[s.id]+'秒':s.id==='shrine'&&foxUnlocked?'楓月幻靈與狐火試煉':s.id==='moonprison'&&catUnlocked?'影翼蝠、縛月鎖靈與鎖月監守':s.id==='bloom'&&flowerUnlocked?'故鄉甦醒 · 森羅花神已加入':s.description):'🔒 '+difficultyReason(p,s.id,'normal',stages,access);b.append(label,line);const loot=DUNGEON_TREASURES[s.id];if(unlocked&&loot){const hint=document.createElement('small');hint.className='stageTreasureHint';hint.textContent='秘寶：'+loot.name+' · '+(treasureOwned(p,s.id)?'已持有':treasureMarks(p,s.id)+'/'+TREASURE_MARK_COST+' 碎片');b.append(hint);}if(cleared.length){const badge=document.createElement('small');badge.className='difficultyClears';badge.textContent='已通關：'+cleared.join('・');b.append(badge);}b.onclick=()=>{stageId=s.id;runMode='story';summary()};body.append(b);}
  header.onclick=()=>{openChapter=openChapter===group.id?null:group.id;sync()};section.append(header,body);return section;
 });
 // Stage 20 is a gated boss arena inside the fourth chapter. Mob-only fixtures are developer-only.
 const body=sections.find(s=>s.dataset.chapter==='chapter-4')!.querySelector<HTMLElement>('.chapterBody')!;
 const entry=document.createElement('button');entry.type='button';entry.id='fenrirTrialStart';entry.className='stageChoice frost';entry.style.setProperty('--stage-preview','url('+stagePreviewArt(FENRIR_STAGE)+')');
 const entryName=document.createElement('b');entryName.textContent='20. 孤狼雪境 · '+(p.clears.fenrir20?'✓ 已通關':'正式挑戰');const entryDetail=document.createElement('small');const entryReason=fenrirStageReason(p,'normal');entry.disabled=!!entryReason;entryDetail.textContent=entryReason?'🔒 '+entryReason:'芬里爾・建議 Lv.60・四難度；單人正式通關有經驗與解鎖，AI 協助不計進度';const done=DIFFICULTY_IDS.filter(d=>hasDifficultyClear(p,FENRIR_STAGE.id,d)).map(d=>difficultyInfo(d).name);if(done.length){const badge=document.createElement('small');badge.className='difficultyClears';badge.textContent='已通關：'+done.join('・');entry.append(badge);}
 entry.prepend(entryName,entryDetail);entry.onclick=()=>openFenrirPartyPicker(job,difficulty);body.append(entry);
 list.replaceChildren(...sections);sync();
}
function controls(){
 const p=state?.players.find((q:any)=>q.id===id);
 for(let i=0;i<4;i++){
  const runtime=p?skillRuntime(state,p,i):null,s=runtime?.base||skills[job][i],evo=runtime?.evo||null,cost=runtime?.cost??effectiveSkillCost(state,p,s.cost+(evo?.mods?.cost||0)),name=mode==='multi'&&job==='warrior'&&s.kind==='guard'?'格擋・嘲諷':evo?.name||s.name,b=document.querySelector<HTMLButtonElement>('[data-action='+skillActions[i]+']')!;
  const view=skillButtonState({skill:s,player:p,index:i,cost,powerCost:runtime?.powerCost,fold:runtime?.fold,summonAvailable:summonReady(p,s.kind)&&kitActionReady(p,s.kind)});
  b.classList.add('skillButton');b.classList.remove('warriorCounterReady');b.dataset.skillName=name;b.dataset.skillKey=['Q','E','R','F'][i];b.dataset.skillState=view.kind;b.dataset.skillJob=job;b.dataset.skillKind=s.kind;
  delete b.dataset.combo;delete b.dataset.comboColor;b.style.removeProperty('--combo-progress');
  b.innerHTML='<span class="skillIcon" aria-hidden="true">'+(job==='water'?'<img class="summonSkillIcon" src="/art/battle/water-skill-'+kitIds(job).indexOf(s.kind)+'.webp" alt="">':job==='fenrir'?('<img class="summonSkillIcon" src="/art/fenrir-player/skill-'+kitIds(job).indexOf(s.kind)+'.webp" alt="">'):kitIds(job).indexOf(s.kind)>=4?'<img class="summonSkillIcon" src="/art/battle/'+(job==='warrior'?'warrior-kit-':'class-kit-')+s.kind+'.svg" alt="">':job==='lancer'?'<img class="summonSkillIcon" src="/art/battle/lancer-skill-'+i+'.svg" alt="">':job==='flower'?'<img class="summonSkillIcon" src="/art/battle/flower-skill-'+(runtime?.skillIndex??i)+'.webp" alt="">':job==='summoner'?'<img class="summonSkillIcon" src="/art/battle/'+(s.kind==='summonResonance'?'summoner-attack':s.kind)+'.webp" alt="">':s.icon)+'</span><small class="skillResource"></small><span class="skillStatus" hidden aria-hidden="true"></span><span class="comboSkillIcon" hidden aria-hidden="true"></span><small class="comboTime" hidden aria-hidden="true"></small>';
  updateSkillButton(b,view);
 }
}
function updateSkillButton(b:HTMLButtonElement,view:ReturnType<typeof skillButtonState>,combo?:ReturnType<typeof mageComboHints>[string]|ReturnType<typeof warriorComboHints>[string]|ReturnType<typeof classComboHints>[string]){
 const resource=b.querySelector<HTMLElement>('.skillResource')!,status=b.querySelector<HTMLElement>('.skillStatus')!;
 if(resource.textContent!==view.resource)resource.textContent=view.resource;
 if(status.textContent!==view.status)status.textContent=view.status;
 if(status.hidden===!!view.status)status.hidden=!view.status;
 if(b.dataset.skillState!==view.kind)b.dataset.skillState=view.kind;
 const foldState='foldState' in view?String(view.foldState):'';
 if(foldState){if(b.dataset.foldState!==foldState)b.dataset.foldState=foldState;}else if(b.dataset.foldState)delete b.dataset.foldState;
 if(foldState==='blocked'||foldState==='returning'||foldState==='outbound')combo=undefined;
 const comboIcon=b.querySelector<HTMLElement>('.comboSkillIcon'),comboTime=b.querySelector<HTMLElement>('.comboTime');
 if(combo&&comboIcon&&comboTime){
  const changed=b.dataset.combo!==combo.key;if(changed)b.dataset.combo=combo.key;if(b.dataset.comboColor!==combo.color)b.dataset.comboColor=combo.color;
  const art=changed&&isClassComboArt(combo.key)?fxFrame(combo.key+'B'):null;
  if(changed&&FENRIR_COMBO_KINDS.includes(combo.key)){const row=combo.key==='fenrirBloodCombo'||combo.key==='fenrirMarkBiteCombo'?3:combo.key==='fenrirArrowLink'?5:combo.key==='fenrirFrostLink'?2:6;comboIcon.style.backgroundImage='url(/art/fenrir-player/skill-fx.webp)';comboIcon.style.backgroundSize='800% 800%';comboIcon.style.backgroundPosition='42.857% '+(row/7*100)+'%';}else if(art){const rows=FX_ATLASES[art.atlas].length/4,position=(art.frame%4)/3*100+'% '+(Math.floor(art.frame/4)/Math.max(1,rows-1)*100)+'%';comboIcon.style.backgroundImage='url(/art/battle/vfx-'+art.atlas+'.webp)';comboIcon.style.backgroundSize='400% '+(rows*100)+'%';comboIcon.style.backgroundPosition=position;}else if(changed&&comboIcon.style.backgroundImage){comboIcon.style.removeProperty('background-image');comboIcon.style.removeProperty('background-size');comboIcon.style.removeProperty('background-position');}
  const progress=(Math.max(0,Math.min(1,combo.fraction))*100).toFixed(1)+'%';if(b.style.getPropertyValue('--combo-progress')!==progress)b.style.setProperty('--combo-progress',progress);
  const remaining=(Math.ceil(combo.seconds*10)/10).toFixed(1)+'s';if(comboTime.textContent!==remaining)comboTime.textContent=remaining;
  comboIcon.hidden=false;comboTime.hidden=false;
 }else{if(b.dataset.combo){delete b.dataset.combo;delete b.dataset.comboColor;b.style.removeProperty('--combo-progress');}if(comboIcon)comboIcon.hidden=true;if(comboTime)comboTime.hidden=true;}
 const hint=combo?' · '+combo.name+' '+(Math.ceil(combo.seconds*10)/10).toFixed(1)+'秒 · '+(({shift:'成功星移可啟動',break:'破甲須命中裂傷目標',counter:'施放即消耗機會，命中才造成傷害',charge:'領域內突進落點命中才觸發',rally:'領域內施放旋風斬才觸發',ground:'指定符合條件的位置或目標才觸發',heal:'實際回復生命才觸發',cast:'依有效狀態施放',decoy:'穿行後狐尾實際命中，再成功折返',command:'活體召喚獸的指令實際命中才觸發',protect:'召喚獸實際承受符合條件的攻擊才觸發'} as Record<string,string>)[combo.stage]||'命中符合條件的目標才觸發')+(combo.also.length?'（另有 '+combo.also.join('、')+' 條件）':''):'';
 const title=b.dataset.skillName+' · '+b.dataset.skillKey+' · '+view.resource;
 const tooltip=title+(view.detail?' · '+view.detail:'')+hint;
 if(b.title!==tooltip)b.title=tooltip;
 const label=title+(view.detail?' · '+view.detail:'')+hint;
 if(b.getAttribute('aria-label')!==label)b.setAttribute('aria-label',label);
}
const partyCamp=()=>mode==='multi'&&state?.partyKit&&state?.partyLobby&&state?.camp;
function command(cmd:any){if(mode==='solo'||mode==='camp'){const p=state.players.find((p:any)=>p.id===id),before=p?.profile?.points||0,ok=changeLoadout(state,id,cmd);saveProfile(p);if(['talentReset','warriorSkillReset','classSkillReset'].includes(cmd.type)){if(ok)notice('已退還 '+Math.max(0,p.profile.points-before)+' 點，剩餘 '+p.profile.points+'／'+skillPointLedger(p.profile,p.job).earned+' 點');else notice('沒有可重置的點數，或目前不在出發前整備。');}}else send(cmd);lastLoadout='';renderLoadout();}
let inventoryFilter='all',inventorySort='power',batchMode=false,batchConfirm=false,singleConfirm='',compareGear='';
const selectedGear=new Set<string>(),manualPreciousGear=new Set<string>();
function clearGearSelection(){selectedGear.clear();manualPreciousGear.clear();}
function resetGearSelection(){clearGearSelection();batchMode=false;batchConfirm=false;singleConfirm='';compareGear='';}
function rerenderGear(){lastLoadout='';renderLoadout();}
let gearPane='workshop';
function showGearPane(pane:string){gearPane=pane;show('gearWorkshop',pane==='workshop');show('elementRunePanel',pane==='runes');$('gearWorkshopTab').setAttribute('aria-pressed',String(pane==='workshop'));$('elementRuneTab').setAttribute('aria-pressed',String(pane==='runes'));rerenderGear();}
$('gearWorkshopTab').onclick=()=>showGearPane('workshop');
$('elementRuneTab').onclick=()=>showGearPane('runes');
function openGear(){resetGearSelection();stopMovement();show('loadout',true);lastLoadout='';renderLoadout();}
function loadoutSection(section:string){resetGearSelection();show('skillsSection',section==='skills');show('talentsSection',section==='talents');show('gearSection',section==='gear');show('relicSection',section==='relics');show('treasureSection',section==='treasures');show('cardsSection',section==='cards');document.querySelectorAll('[data-section]').forEach(x=>x.setAttribute('aria-pressed',String((x as HTMLElement).dataset.section===section)));$('loadout').querySelector('.panel')?.scrollTo({top:0});rerenderGear();}
document.querySelectorAll<HTMLButtonElement>('[data-section]').forEach(b=>b.onclick=()=>loadoutSection(b.dataset.section||'skills'));
const talentBranchOpen:Record<string,string>={};
function renderTalents(p:any){
 const pr=p.profile,spent=talentSpent(pr,p.job),skillSpent=pr.upgrades.reduce((a:number,b:number)=>a+b,0)+kitExtraSpent(pr),isCamp=(mode==='camp'||partyCamp())&&state.wave===0;
 $('talentPointBadge').textContent='Lv.'+pr.level+'/'+MAX_LEVEL+' · 剩餘 '+pr.points+' 點';
 $('talentHint').textContent=mode==='multi'&&!state.partyKit?'天賦樹目前適用單人遠征。':!isCamp?'回到主選單「出發前整備」學習或重置天賦。':pr.level<5?'角色 Lv.5 開放天賦樹。每次投入 1 技能點，可與主動技能強化自由搭配。':'技能強化 '+skillSpent+' 點 · 天賦已投入 '+spent+'/'+(talentTrees[p.job]||[]).flatMap((b:any)=>b.nodes).reduce((n:number,v:any)=>n+(v.max||v.maxRank||1),0)+' 點 · 每職業 '+(talentTrees[p.job]||[]).flatMap((b:any)=>b.nodes).length+' 項天賦。Lv.5／15／30／45 分階解鎖；與主動技能共用點數，前置需點滿。';
 const tree=$('talentTree');tree.replaceChildren();
 const branchColors=['#efbd7e','#97d9ce','#c3b1ef'];
 for(const [i,branch] of (talentTrees[p.job]||[]).entries()){
  const box=document.createElement('article');box.className='talentBranch';box.style.setProperty('--branch',branchColors[i]);
  const header=document.createElement('button');header.type='button';header.className='talentBranchHead';const opened=(talentBranchOpen[p.job]??talentTrees[p.job][0].id)===branch.id;header.setAttribute('aria-expanded',String(opened));
  const icon=document.createElement('span');icon.className='branchIcon';icon.textContent=branch.icon;icon.setAttribute('aria-hidden','true');
  const headText=document.createElement('div'),name=document.createElement('b'),desc=document.createElement('small');name.textContent=branch.name+' · '+branch.nodes.reduce((a:number,n:any)=>a+(pr.talents?.[n.id]||0),0)+'/'+branch.nodes.reduce((a:number,n:any)=>a+(n.max||n.maxRank||1),0);desc.textContent=branch.description;headText.append(name,desc);const arrow=document.createElement('span');arrow.className='branchArrow';arrow.textContent=opened?'−':'＋';header.append(icon,headText,arrow);box.append(header);
  const list=document.createElement('div');list.className='talentNodes';list.hidden=!opened;list.id='talent-branch-'+branch.id;header.setAttribute('aria-controls',list.id);header.onclick=()=>{talentBranchOpen[p.job]=opened?'':branch.id;renderTalents(p);};
  if(kitEnabled(p)){
   const map=document.createElement('div');map.className='warriorTalentMap';map.setAttribute('aria-label',branch.name+' 技能樹');
   const layout=branch.nodes.length===7?[[0],[1],[2],[3],[4,5],[6]]:[[0],[1],[2],[3],[4,5,7],[6,8],[9]];
   for(const [r,indices] of layout.entries()){
    const line=document.createElement('div');line.className='warriorTreeLine';if(r)line.classList.add('linked');
    for(const i of indices){const node=branch.nodes[i];if(!node)continue;const t=talentState(pr,p.job,node.id),b=document.createElement('button');b.type='button';b.className='warriorTreeNode'+(t.rank===node.max?' full':t.rank?' learned':t.canBuy?' learnable':' unavailable')+(node.choiceGroup?' end':'');b.setAttribute('aria-label',node.name+' '+t.rank+'/'+t.max+'，查看效果與前置');const name=document.createElement('b');name.textContent=node.name;const rank=document.createElement('small');rank.textContent=t.rank+'/'+t.max+(node.choiceGroup?' ◆':'');b.append(name,rank);b.onclick=()=>{const target=document.getElementById('talent-detail-'+node.id);target?.scrollIntoView({block:'center'});target?.focus({preventScroll:true});};line.append(b);}
    map.append(line);
   }
   const legend=document.createElement('small');legend.textContent='金色：已點滿｜綠色：已習得／可學習'+(branch.nodes.some((n:any)=>n.choiceGroup)?'｜◆：三系終極擇一':'')+'。點節點查看效果。';map.append(legend);list.append(map);
  }
  for(const [step,node] of branch.nodes.entries()){
   const status=talentState(pr,p.job,node.id),row=document.createElement('div');row.id='talent-detail-'+node.id;row.tabIndex=-1;row.className='talentNode'+(status.rank>0?' active':'')+(!status.canBuy&&status.rank===0?' locked':'');
   const badge=document.createElement('span');badge.className='nodeIcon';badge.textContent=node.advanced?'Lv.'+node.level:['Ⅰ','Ⅱ','Ⅲ'][step]||String(step+1);if(node.advanced)row.classList.add('advancedTalent');if(node.level===45)row.classList.add('capstoneTalent');if(node.choiceGroup)row.classList.add('warriorKeystone');badge.setAttribute('aria-hidden','true');
   const info=document.createElement('div'),title=document.createElement('b'),details=document.createElement('small'),current=document.createElement('small'),next=document.createElement('small');
   title.textContent=node.name+' · '+status.rank+'/'+status.max;details.textContent=node.description+(node.advanced?'（Lv.'+node.level+' 開放）':'')+(node.choiceGroup?'｜終階流派擇一':'')+(node.requires?'｜前置：'+branch.nodes.find((n:any)=>n.id===node.requires)?.name+(node.requiresAlso?'＋'+branch.nodes.find((n:any)=>n.id===node.requiresAlso)?.name:''):'');current.className='talentCurrent';current.textContent='目前：'+status.current;next.className=status.canBuy?'talentNext':'talentLock';
   next.textContent=status.rank===status.max?'已滿級':status.canBuy?'下一級：'+status.next:status.reason||'尚未解鎖';
   info.append(title,details,current,next);
   const button=document.createElement('button');button.textContent=status.rank===status.max?'已滿':'學習 1 點';button.setAttribute('aria-label',node.name+' '+button.textContent);button.disabled=!isCamp||!status.canBuy||status.rank===status.max||node.kit&&!kitEnabled(p);button.onclick=()=>command({type:'talent',id:node.id});row.append(badge,info,button);list.append(row);
  }
  box.append(list);tree.append(box);
 }
 const reset=$<HTMLButtonElement>('talentReset');reset.textContent=spent?'免費重置 '+spent+' 點':'免費重置';reset.disabled=!isCamp||spent===0;
 reset.onclick=()=>{reset.textContent='確認退還 '+spent+' 點';reset.onclick=()=>command({type:'talentReset'});};
}
function renderBuildPresets(p:any){
 const box=$('buildPresets');show('buildPresets',mode==='camp');if(mode!=='camp')return;
 const status=$('presetStatus'),rows=$('presetRows');rows.replaceChildren();
 const current=readPresets(localStorage,p.job);
 for(let i=0;i<3;i++){
  const line=document.createElement('div');line.className='presetRow';
  const label=document.createElement('span');label.textContent='配置 '+(i+1)+(current[i]?' · 已保存':' · 尚未保存');
  const save=document.createElement('button');save.textContent='儲存';
  save.onclick=()=>{if(current[i]&&!window.confirm('覆蓋配置 '+(i+1)+'？'))return;const ok=writePreset(localStorage,p.job,i,capturePreset(p.profile,p.job));renderBuildPresets(p);status.textContent=ok?'配置 '+(i+1)+' 已儲存':'無法儲存配置'};
  const load=document.createElement('button');load.textContent='套用';load.disabled=!current[i];
  load.onclick=()=>{const result=applyPreset(p.profile,p.job,current[i]);if(!result.ok){status.textContent=result.reason;return;}if(!window.confirm('套用配置 '+(i+1)+'？切換配裝、卡片、專精、出戰技能、進化和天賦；劍士配置亦恢復技能強化點數分配。不改變裝備品質或材料。'))return;
   const newCamp=createGame(stageId,false,true);newCamp.camp=true;const actor=addPlayer(newCamp,id,p.job,result.profile);state=newCamp;saveProfile(actor);lastLoadout='';renderLoadout();status.textContent='配置 '+(i+1)+' 已套用';
  };
  line.append(label,save,load);rows.append(line);
 }
}
function renderLoadout(){const p=state?.players.find((p:any)=>p.id===id);if(!p?.profile)return;const pr=p.profile,signature=p.job+'|'+JSON.stringify(pr)+'|'+inventoryTab+'|'+state.wave+'|'+state.phase+'|'+JSON.stringify(p.boons)+'|'+mode;if(signature===lastLoadout)return;const portrait=$('heroPortrait');if(!portrait.classList.contains(p.job)){for(const key of ['evolutionList','talentTree','relicList','equippedList','inventory','setStatus','skillUpgrades'])$(key).replaceChildren();}renderBuildPresets(p);
 const ledger=skillPointLedger(pr,p.job);
 $('loadoutStats').textContent='Lv. '+pr.level+'/'+MAX_LEVEL+' · '+(pr.level>=MAX_LEVEL?'已達等級上限':'經驗 '+pr.xp+'/'+xpNeed(pr.level))+' · 鍛造石 '+pr.materials;
 $('pointLedger').textContent='技能點：剩餘 '+pr.points+'／'+ledger.earned+'　（技能 '+ledger.skill+' · 天賦 '+ledger.talent+'）';
 $('heroPortrait').className='jobPortrait '+p.job;$('heroStyle').textContent=specName(p);const itemNames=['weapon','armor','accessory'].map(slot=>pr.inventory.find((i:any)=>i.id===pr.equipped[slot])?.name||'初始裝備');$('heroEquipment').textContent=itemNames.join(' · ');
 show('foxGuide',p.job==='fox');show('catGuide',p.job==='cat');show('flowerGuide',p.job==='flower');const specList=$('specialtyList');specList.replaceChildren();
 for(const s of [{id:'none',name:jobs[p.job].name,icon:'◇',desc:'基礎職業'},...allSpecialties(p.job)]){const b=document.createElement('button');b.className='specialtyChoice';b.setAttribute('aria-pressed',String(pr.specialty===s.id));const title=document.createElement('b');if(p.job==='fox'){const icon=document.createElement('img');icon.className='foxClassMark';icon.src='/art/battle/fox-class-icon.webp';icon.alt='';title.append(icon,document.createTextNode(' '+s.name+(pr.specialty===s.id?' ✓':'')));}else title.textContent=s.icon+' '+s.name+(pr.specialty===s.id?' ✓':'');const desc=document.createElement('small');desc.textContent=(s.hidden&&!hiddenSpecialtyUnlocked(pr)?'🔒 深淵第 8 層或完成十王連戰｜':'')+s.desc;b.append(title,desc);b.disabled=pr.level<4||state.wave!==0||pr.specialty===s.id||!specialtyAllowed(pr,p.job,s.id);b.onclick=()=>command({type:'specialty',specialty:s.id});specList.append(b)}
 const bonuses=combatBonuses(p);$('combatStats').textContent='傷害 +'+Math.round((bonuses.damage-1)*100)+'% · 冷卻 −'+Math.round((1-bonuses.cooldown)*100)+'% · 承傷 −'+Math.round((1-bonuses.defense)*100)+'% · 暴擊 '+Math.round(bonuses.crit*100)+'% · 額外 MP/秒 '+bonuses.regen+' · 移速 +'+Math.round(bonuses.speed*100)+'%';
 show('warriorKitCamp',kitEnabled(p));if(kitEnabled(p))renderWarriorSlots($('warriorKitCamp'),pr,kitLoadout(p),false,mode==='camp'||partyCamp(),ids=>command({type:'classLoadout',skills:ids}),i=>skillGuide.open(p.job,i),p.job);
 $('skillUpgrades').replaceChildren(...(kitEnabled(p)?skillCatalog(p.job):skills[p.job]).map((s:any,i:number)=>{
  const rank=kitRank(pr,p.job,i),current=skillUpgradeStats(rank,p.balanceVersion??1),next=skillUpgradeStats(rank+1,p.balanceVersion??1);
  const row=document.createElement('div');row.className='skillUpgradeRow';
  const info=document.createElement('div'),title=document.createElement('b'),bonus=document.createElement('small'),preview=document.createElement('small');
  const label=(u:ReturnType<typeof skillUpgradeStats>)=>kitUpgradeLabel(s.kind,u.level-1)|| (SUMMONS[s.kind]?'新召喚傷害 +'+u.damagePercent+'% · HP +'+Math.round(u.damagePercent/2)+'%':s.kind==='summonResonance'?'共鳴增傷 '+Math.round(35*u.damageMultiplier)+'%':s.kind==='fenrirTransform'?'獸化時間 +'+((u.level-1)*.25).toFixed(2)+' 秒':s.kind==='foxRelease'?'解放時間 +'+(u.damagePercent/32).toFixed(2)+' 秒':s.kind==='lanceParry'?'反擊傷害 +'+u.damagePercent+'% · 護盾 +'+u.guardBonus.toFixed(2)+' 秒':['guard','warriorRally'].includes(s.kind)?'防護時間 +'+u.guardBonus.toFixed(2)+' 秒':s.kind==='healBloom'?'治癒效果 +'+u.damagePercent+'%':['bloomField','bloomBurst'].includes(s.kind)?'傷害／治癒效果 +'+u.damagePercent+'%':'技能傷害 +'+u.damagePercent+'%');
  title.textContent=s.icon+' '+s.name+' · Lv.'+current.level+'/4';bonus.textContent='目前 '+label(current);bonus.className='skillUpgradeBonus';
  preview.textContent=current.max?'已達最高等級':('升級至 Lv.'+next.level+'：'+label(next));info.append(title,bonus,preview);
  const button=document.createElement('button');button.textContent=current.max?'已滿級':'強化 · 1 點';button.disabled=!pr.points||current.max||i>=4&&((mode!=='camp'&&!partyCamp())||!kitLearned(pr,p.job,s.kind));if(i>=4&&!kitLearned(pr,p.job,s.kind))button.textContent='尚未習得';button.onclick=()=>command({type:i>=4?'warriorUpgrade':'upgrade',index:i});row.append(info,button);return row;
 }));
 const resetSkill=$<HTMLButtonElement>('warriorSkillReset'),spentSkill=pr.upgrades.reduce((a:number,b:number)=>a+b,0)+kitExtraSpent(pr);
 show('warriorSkillReset',kitEnabled(p));resetSkill.disabled=(mode!=='camp'&&!partyCamp())||!spentSkill;resetSkill.textContent=spentSkill?'免費重置技能強化 · 退還 '+spentSkill+' 點':'免費重置技能強化';resetSkill.onclick=()=>{if(window.confirm('重置全部八招的強化等級？退還 '+spentSkill+' 點，不影響天賦、進化及已習得技能。'))command({type:'warriorSkillReset'});};
 renderTalents(p);
 const evoList=$('evolutionList');evoList.replaceChildren(...evolutionOptions(p.job).slice(0,kitEnabled(p)?8:4).map((options:any[],i:number)=>{const row=document.createElement('div');row.className='evolutionRow';const title=document.createElement('b');const skill=skillCatalog(p.job)[i],unlocked=evolutionUnlocked(pr,p.job,i);title.textContent=skill.name+' · Lv.'+evolutionLevel(i)+(unlocked?'':' 🔒'+(i>=4&&!kitLearned(pr,p.job,skill.kind)?' 尚未習得':''));row.append(title);const choices=document.createElement('div');choices.className='evoChoices';for(const o of options){const b=document.createElement('button');b.setAttribute('aria-pressed',String(pr.evolutions[i]===o.id));b.disabled=!unlocked||i>=4&&mode!=='camp'&&!partyCamp()||state.wave!==0||(mode==='multi'&&!partyCamp())||pr.evolutions[i]===o.id;const h=document.createElement('b');h.textContent=o.name;const d=document.createElement('small');d.textContent=o.desc;b.append(h,d);b.onclick=()=>command({type:'evolution',index:i,evolution:o.id});choices.append(b);}row.append(choices);const base=document.createElement('button');base.className='evoBase';base.textContent=pr.evolutions[i]?'恢復原技能':'原技能已啟用';base.disabled=!unlocked||i>=4&&mode!=='camp'&&!partyCamp()||state.wave!==0||!pr.evolutions[i]||(mode==='multi'&&!partyCamp());base.onclick=()=>command({type:'evolution',index:i,evolution:''});row.append(base);return row;}));
 const set=classSets[p.job],count=setCount(p),setStatus=$('setStatus');setStatus.replaceChildren();const setTitle=document.createElement('b');setTitle.textContent=set.name+' · '+count+'/3 件';const set2=document.createElement('span');set2.textContent=(count>=2?'✓ ':'○ ')+'2件：'+set.two;const set3=document.createElement('span');set3.textContent=(count>=3?'✓ ':'○ ')+'3件：'+set.three;set2.className=count>=2?'setActive':'';set3.className=count>=3?'setActive':'';setStatus.append(setTitle,set2,set3);renderGearDepth(setStatus,p,state,partyCamp()?'camp':mode,command);for(const [key,set] of Object.entries(DUNGEON_SETS)){const n=treasureCount(p,key);if(n){const text=document.createElement('span');text.className=n>=2?'setActive':'';text.textContent=set.name+' '+n+'/3 · '+(n===3?set.three:n===2?set.two:'2件啟用');setStatus.append(text);}}
 const equipped=$('equippedList');equipped.replaceChildren();
 for(const slot of ['weapon','armor','accessory']){const item=pr.inventory.find((i:any)=>i.id===pr.equipped[slot]);const row=document.createElement('div');row.className='gearRow';const label=document.createElement('span');label.textContent=slotNames[slot]+'：'+(item?item.name+' +'+item.rank+' · '+affixLabel(item)+(weaponRune(pr,item)?' · '+WEAPON_RUNES[item.elementRune].name:'')+(item.set?' · 套裝':'')+(treasureForItem(item)?' · '+treasureForItem(item).effect:'')+(itemRelic(item,p.job)?' · '+RELICS[item.relic].title:''):'未裝備');row.append(label);if(item){const b=document.createElement('button');b.textContent=item.rank>=5?'已滿級':'強化 · '+upgradeCost(item)+' 石';b.disabled=item.rank>=5||pr.materials<upgradeCost(item);b.onclick=()=>command({type:'forge',item:item.id});row.append(b);}equipped.append(row);}
 renderInventory(p);renderElementRunes($('elementRunePanel'),p,state,command);

 renderRelicBook(p);$('treasureCount').textContent='地牢秘寶 '+Object.keys(pr.dungeonBook||{}).length+'/15';renderDungeonTreasures($('treasureList'),p,state,stages,command,()=>safeRelicEquip(state));
 $('cardCount').textContent='怪物卡冊 '+Object.keys(pr.cards).length+'/'+Object.keys(monsterCards).length;
 const cardSlots=$('cardSlots');cardSlots.replaceChildren();for(const slot of ['weapon','armor','accessory']){const row=document.createElement('div');row.className='cardSocket';const key=pr.cardSlots[slot],c=monsterCards[key],text=document.createElement('span');text.textContent=slotNames[slot]+'卡槽：'+(c?c.name+' '+(pr.cards[key]?.rank||1)+'★':'未鑲嵌');row.append(text);if(c){const b=document.createElement('button');b.textContent='卸下';b.onclick=()=>command({type:'cardRemove',slot});row.append(b)}cardSlots.append(row);}
 const cards=$('cardList');cards.replaceChildren();
 for(const [key,c] of Object.entries(monsterCards) as [string,any][]){const entry=pr.cards[key],owned=!!entry,socketed=pr.cardSlots[c.slot]===key,row=document.createElement('article');row.className='monsterCard '+(c.boss?'bossCard ':'')+(owned?'owned':'locked');const visual=document.createElement('div');visual.className='cardPortrait';if(owned){const img=document.createElement('img');img.src='/art/battle/'+key+'.webp';img.alt=c.name;img.loading='lazy';visual.append(img);}else visual.textContent='?';const body=document.createElement('div');body.className='cardBody';const h=document.createElement('b');h.textContent=c.name+(owned?' '+ '★'.repeat(entry.rank)+'☆'.repeat(3-entry.rank):' · 未取得');const desc=document.createElement('small');desc.textContent=slotNames[c.slot]+'卡槽 · '+cardLabel(key,entry?.rank||1)+' · '+c.location;const status=document.createElement('small');status.textContent=owned?(entry.rank>=3?'已滿星':'重複卡 '+entry.copies+'/'+cardCost(entry.rank)):'保底進度 '+(pr.cardPity[key]||0)+'/'+(c.boss?3:5);const special=document.createElement('small');special.className='cardPower';special.textContent=cardPowers[key];body.append(h,desc,status,special);
 if(owned){const actions=document.createElement('div');actions.className='cardActions';const eq=document.createElement('button');eq.textContent=socketed?'✓ 已鑲嵌':pr.equipped[c.slot]?'鑲嵌':'需裝備'+slotNames[c.slot];eq.disabled=socketed||!pr.equipped[c.slot];eq.onclick=()=>command({type:'cardEquip',card:key});const up=document.createElement('button');up.textContent=entry.rank>=3?'滿星':'升星 · '+cardCost(entry.rank)+' 張';up.disabled=entry.rank>=3||entry.copies<cardCost(entry.rank);up.onclick=()=>command({type:'cardUpgrade',card:key});actions.append(eq,up);body.append(actions);}
 row.append(visual,body);cards.append(row);}
 lastLoadout=signature;
}
function renderInventory(p:any){
 const pr=p.profile,info=$('inventorySummary'),bar=$('inventoryTools'),tabs=$('inventoryTabs'),inv=$('inventory');
 const pending=Object.keys(pr.pendingRelics||{}).length;
 info.textContent='背包 '+pr.inventory.length+'/'+BAG_LIMIT+' · 鎖定 '+pr.inventory.filter((i:any)=>i.locked).length+' · 收藏 '+pr.inventory.filter((i:any)=>i.favorite).length+' · 鍛造石 '+pr.materials+(pending?' · 待領取傳說 '+pending:'');
 info.classList.toggle('bagFull',pr.inventory.length>=BAG_LIMIT);
 const list=inventoryItems(pr,inventoryTab,inventoryFilter,inventorySort);
 const visible=new Set(list.map((i:any)=>i.id));if(!visible.has(compareGear))compareGear='';
 for(const id of selectedGear){const item=pr.inventory.find((i:any)=>i.id===id);if(!visible.has(id)||salvageReason(pr,item,false)||(valuableSalvageItem(item)&&!manualPreciousGear.has(id))){selectedGear.delete(id);manualPreciousGear.delete(id);}else if(!valuableSalvageItem(item))manualPreciousGear.delete(id);}
 const quote=salvageQuote(pr,[...selectedGear],true,[...manualPreciousGear]);
 const manualCount=quote?.valuableIds?.length||0;
 function toggleSelection(i:any){if(salvageReason(pr,i,false))return;if(selectedGear.has(i.id)){selectedGear.delete(i.id);manualPreciousGear.delete(i.id);}else{selectedGear.add(i.id);if(valuableSalvageItem(i))manualPreciousGear.add(i.id);}batchConfirm=false;rerenderGear();}
 if(!quote)batchConfirm=false;
 const filters=document.createElement('div');filters.className='inventoryFilters';
 function select(label:string,current:string,options:string[][],onChange:(v:string)=>void){const wrap=document.createElement('label');wrap.textContent=label;const input=document.createElement('select');input.setAttribute('aria-label',label);for(const [value,name] of options){const o=document.createElement('option');o.value=value;o.textContent=name;input.append(o);}input.value=current;input.onchange=()=>{onChange(input.value);clearGearSelection();batchConfirm=false;singleConfirm='';rerenderGear();};wrap.append(input);return wrap;}
 filters.append(select('篩選',inventoryFilter,[['all','全部'],['favorite','收藏'],['locked','鎖定'],['equipped','已裝備'],['salvageable','可全選分解'],['manualSalvage','可手動分解'],['0','普通'],['1','稀有'],['2','史詩'],['3','傳說']],v=>inventoryFilter=v),select('排序',inventorySort,[['power','收藏優先・強度'],['rarity','收藏優先・稀有度'],['new','最新取得']],v=>inventorySort=v));
 const actions=document.createElement('div');actions.className='inventoryBatch';
 function btn(text:string,fn:()=>void,disabled=false){const b=document.createElement('button');b.type='button';b.textContent=text;b.disabled=disabled;b.onclick=fn;return b;}
 const wasBatch=batchMode;const batch=btn(batchMode?'取消批量':'批量分解',()=>{resetGearSelection();batchMode=!wasBatch;rerenderGear();});batch.setAttribute('aria-pressed',String(batchMode));actions.append(batch);
 if(batchMode){
  actions.append(btn('全選可分解',()=>{clearGearSelection();for(const i of list)if(!salvageReason(pr,i,true))selectedGear.add(i.id);batchConfirm=false;rerenderGear();},!list.some((i:any)=>!salvageReason(pr,i,true))),btn('清除選取',()=>{clearGearSelection();batchConfirm=false;rerenderGear();},!selectedGear.size));
  actions.append(btn(quote?'預覽分解 '+quote.count+' 件':'選取裝備後分解',()=>{batchConfirm=true;rerenderGear();},!quote));
 }
 bar.replaceChildren(filters,actions);
 const note=document.createElement('p');note.className='inventoryNotice';note.textContent=(pr.inventory.length>=BAG_LIMIT?'背包已滿！新一般掉落轉鍛造石，傳說與秘寶保留待領。 ':'')+(batchMode?'點擊裝備即手動勾選；全選只勾一般裝備。珍貴裝備需手動選取與確認。已裝備、鎖定、收藏仍受保護。':'點擊裝備可先比較戰力，再確認換裝。鎖定、收藏防止分解。');bar.append(note);
 if(batchMode&&quote){const total=document.createElement('p');total.className='inventoryQuote';total.textContent='已選 '+quote.count+' 件'+(manualCount?'（含 '+manualCount+' 件珍貴）':'')+' · 預計獲得 '+quote.stones+' 鍛造石';bar.append(total);}
 if(batchConfirm&&quote){
  const confirm=document.createElement('div');confirm.className='inventoryConfirm';const names=document.createElement('p');names.textContent=quote.ids.map(id=>{const item=pr.inventory.find((i:any)=>i.id===id);return (valuableSalvageItem(item)?'【珍貴】':'')+item.name+' +'+item.rank;}).join('、');
  const heading=document.createElement('b');heading.textContent='確認永久分解 '+quote.count+' 件？';confirm.append(heading);
  if(manualCount){const caution=document.createElement('strong');caution.className='inventoryPreciousWarning';caution.textContent='包含 '+manualCount+' 件手動勾選的珍貴裝備，分解後無法還原。';confirm.append(caution);}
  confirm.append(names,btn('確認分解'+(manualCount?'（含珍貴）':'')+' · +'+quote.stones+' 石',()=>{const exact=salvageQuote(pr,quote.ids,true,quote.valuableIds||[]);if(!exact||exact.stones!==quote.stones){batchConfirm=false;rerenderGear();return;}resetGearSelection();command({type:'salvageBatch',items:exact.ids,valuableItems:exact.valuableIds||[]});}),btn('返回選取',()=>{batchConfirm=false;rerenderGear();}));bar.append(confirm);
 }
 tabs.replaceChildren(...['all','weapon','armor','accessory'].map(slot=>{const b=btn((slot==='all'?'全部':slotNames[slot])+' ('+pr.inventory.filter((i:any)=>slot==='all'||i.slot===slot).length+')',()=>{inventoryTab=slot;clearGearSelection();batchConfirm=false;singleConfirm='';rerenderGear();});b.setAttribute('aria-pressed',String(inventoryTab===slot));return b;}));
 inv.replaceChildren();if(!list.length){const n=document.createElement('small');n.textContent='目前沒有符合條件的裝備';inv.append(n);}
 for(const i of list){
  const slot=i.slot,current=pr.inventory.find((x:any)=>x.id===pr.equipped[slot]),equipped=pr.equipped[slot]===i.id,relic=RELICS[itemRelic(i,p.job)],treasure=treasureForItem(i);
  const row=document.createElement('article');row.className='inventoryCard'+(equipped?' equipped':'')+(selectedGear.has(i.id)?' selected':'');
  const b=btn('',()=>{if(batchMode){toggleSelection(i);return;}compareGear=compareGear===i.id?'':i.id;singleConfirm='';rerenderGear();if(compareGear)$('inventory').querySelector('.gearCompare')?.scrollIntoView({block:'start',behavior:'instant'});});b.className='inventoryItem rarity'+i.rarity;
  const title=document.createElement('b');title.textContent=(treasure?'地牢秘寶':relic?'專屬傳說':['普通','稀有','史詩','傳說'][i.rarity])+' · '+i.name+' +'+i.rank;
  const desc=document.createElement('small');const itemStat=equipmentContribution(p,i),delta=itemStat-equipmentContribution(p,current);
  desc.textContent=slotNames[slot]+' · '+(slot==='weapon'?'攻擊 ':slot==='armor'?'HP ':'MP ')+'+'+itemStat+(!equipped?'（差 '+(delta>0?'+':'')+delta+'）':'')+' · '+affixLabel(i)+(i.set?' · '+classSets[i.set].name:'')+(weaponRune(pr,i)?' · '+WEAPON_RUNES[i.elementRune].name:'');b.append(title,desc);
  if(treasure||relic){const t=document.createElement('small');t.className='relicPower';t.textContent=treasure?treasure.effect+'｜'+(stages.find(s=>s.id===treasure.stage)?.name||''):relic.title+'｜'+relic.desc;b.append(t);}
  const equipLocked=!!(slot==='weapon'&&(weaponRune(pr,i)||weaponRune(pr,current))&&!canManageRunes(state))||((slot==='weapon'&&(relic||itemRelic(current,p.job)))||treasure||treasureForItem(current))&&!safeRelicEquip(state);
  const reason=salvageReason(pr,i,false),valuable=valuableSalvageItem(i);b.disabled=batchMode&&!!reason;if(batchMode)b.setAttribute('aria-pressed',String(selectedGear.has(i.id)));else b.setAttribute('aria-expanded',String(compareGear===i.id));
  const badges=document.createElement('div');badges.className='gearBadges';badges.textContent=batchMode?(reason||(selectedGear.has(i.id)?'✓ 已選取':valuable?'珍貴 · 點擊手動選取':'點擊手動選取')):([equipped?'✓ 已裝備':'',i.locked?'🔒 已鎖定':'',i.favorite?'★ 收藏':'',equipLocked?'營地更換':''].filter(Boolean).join(' · ')||'點擊預覽換裝');b.append(badges);
  row.append(b);
  const controls=document.createElement('div');controls.className='inventoryItemActions';
  if(batchMode){const pick=btn(reason||(selectedGear.has(i.id)?(valuable?'✓ 已選取珍貴裝備':'✓ 已選取'):valuable?'手動選取・珍貴':'手動選取分解'),()=>toggleSelection(i),!!reason);if(valuable&&!reason)pick.classList.add('preciousSalvage');pick.setAttribute('aria-pressed',String(selectedGear.has(i.id)));controls.append(pick);}
  else {
   const lock=btn(i.locked?'🔒 解鎖':'🔓 鎖定',()=>{singleConfirm='';command({type:'gearLock',item:i.id,value:!i.locked});});lock.setAttribute('aria-pressed',String(!!i.locked));
   const favorite=btn(i.favorite?'★ 取消收藏':'☆ 收藏',()=>{singleConfirm='';command({type:'gearFavorite',item:i.id,value:!i.favorite});});favorite.setAttribute('aria-pressed',String(!!i.favorite));
   const reason=salvageReason(pr,i,false),armed=singleConfirm===i.id;
   const d=btn(reason|| (armed?'確認分解 +'+salvageValue(i)+' 石':'分解'),()=>{if(armed){singleConfirm='';command({type:'salvage',item:i.id});}else{singleConfirm=i.id;rerenderGear();}},!!reason);d.className='salvage';controls.append(lock,favorite,d);
   if(armed)controls.append(btn('取消',()=>{singleConfirm='';rerenderGear();}));
  }
  row.append(controls);if(!batchMode&&compareGear===i.id){const comparison=equipmentComparisonView(state,p,i.id,()=>{compareGear='';command({type:'equip',item:i.id});},()=>{compareGear='';rerenderGear();});if(comparison)row.append(comparison);}inv.append(row);
 }
}
function renderRelicBook(p:any){
 const keys=relicKeys(p.job),pr=p.profile,book=pr.relicBook||{},active=activeRelic(p)||activeVariant(p),list=$('relicList');$('relicCount').textContent='專屬傳說 '+keys.filter(k=>book[k]).length+'/'+keys.length;
 $('relicHint').textContent='困難以上星霜遺跡起／普通狐火神社起，首領有機會掉落（普通 6、困難 4、噩夢 3、深淵 2 次保底）；古印守衛必掉。優先取得未持有款，三款皆持有時重複轉 25 鍛造石。能力限單人遠征。'+(p.job==='fenrir'?' 芬里爾亦可於第16–19、21–25關首領取得專屬武器。':'');
 $('relicPity').textContent='保底累積 '+(pr.relicPity||0)+' 次 · 出發前工坊可指定鍛造（須完成月蝕神殿）';
 list.replaceChildren();
 for(const key of keys){const r=RELICS[key],item=pr.inventory.find((i:any)=>itemRelic(i,p.job)===key),row=document.createElement('article');row.className='relicCard'+(active===key?' active':'')+(book[key]?' discovered':'');
  const art=document.createElement('div');art.className='relicPortrait';art.style.backgroundPosition=(r.frame%4)*100/3+'% '+Math.floor(r.frame/4)*50+'%';if(r.art){art.style.backgroundImage='url(/art/battle/'+r.art+'.webp)';art.style.backgroundSize='contain';art.style.backgroundPosition='center';}art.setAttribute('role','img');art.setAttribute('aria-label',r.name);
  const body=document.createElement('div');body.className='relicBody';const title=document.createElement('b');title.textContent=r.name+(active===key?' · 已裝備':'');const power=document.createElement('strong');power.textContent=item?.variantMode&&p.gearKit?RELIC_VARIANTS[key]?.name||r.title:r.title;const desc=document.createElement('small');desc.textContent=item?.variantMode&&p.gearKit?RELIC_VARIANTS[key]?.description||r.desc:r.desc;
  const status=document.createElement('small');status.textContent=item?'持有 · +'+item.rank:pr.pendingRelics?.[key]?'背包已滿 · 已保留待領取':book[key]?'曾取得 · 未持有':'尚未取得';
  const button=document.createElement('button');if(item){button.textContent=active===key?'已裝備':safeRelicEquip(state)?'裝備':'營地更換';button.disabled=active===key||!safeRelicEquip(state);button.onclick=()=>command({type:'equip',item:item.id});}else if(pr.pendingRelics?.[key]){const reason=claimRelicReason(state,p,key);button.textContent=reason||'免費領取';button.disabled=!!reason;button.onclick=()=>command({type:'claimReservedRelic',relic:key});}else{const reason=craftRelicReason(state,p,key);button.textContent=reason||'鍛造 '+RELIC_COST+' 鍛造石';button.disabled=!!reason;button.onclick=()=>{if(button.textContent?.startsWith('確認'))command({type:'craftRelic',relic:key});else button.textContent='確認鍛造 '+RELIC_COST+' 鍛造石';};}
  body.append(title,power,desc,status,button);
  if(item&&p.gearKit&&RELIC_VARIANTS[key]){const v=RELIC_VARIANTS[key],hint=document.createElement('small');hint.textContent='互斥改造：'+v.name+'｜'+v.description+'（原式：'+r.desc+'）';const change=document.createElement('button');const reason=variantReason(state,p,item);change.disabled=!!reason;change.textContent=reason||(item.variantUnlocked?(item.variantMode?'切換原始能力':'切換改造能力'):'開放改造 '+VARIANT_COST+' 石');change.onclick=()=>{if(item.variantUnlocked)command({type:'switchVariant',item:item.id,value:!item.variantMode});else if(change.textContent?.startsWith('確認'))command({type:'unlockVariant',item:item.id});else change.textContent='確認開放 '+VARIANT_COST+' 石';};body.append(hint,change);}
  row.append(art,body);list.append(row);
 }
}
function lanToken(){try{let t=localStorage.getItem('forest-lan-token');if(!t){t=Array.from(crypto.getRandomValues(new Uint8Array(24)),x=>x.toString(16).padStart(2,'0')).join('');localStorage.setItem('forest-lan-token',t);}return t;}catch{return '';}}
const keys=new Set<string>();
let statTab='overview',statsTemporary:any=null,statsCache='';
const statGroupTabs=['overview','overview','overview','overview','overview','skills','gear','gear','run','skills'];
function renderStatsPanel(force=false){
 const g=statsTemporary||state,p=g?.players.find((q:any)=>q.id===(statsTemporary?'preview':id));if(!p)return;
 const view=characterStats(g,p);if(!view)return;
 const identity=$('statsIdentity'),identityKey=view.title+'|'+view.subtitle;
 if(identity.dataset.sig!==identityKey){identity.dataset.sig=identityKey;const b=document.createElement('b'),small=document.createElement('small');b.textContent=view.title;small.textContent=view.subtitle;identity.replaceChildren(b,small);}
 const summaryEl=$('statsSummary'),summaryKey=JSON.stringify(view.summary);
 if(summaryEl.dataset.sig!==summaryKey){summaryEl.dataset.sig=summaryKey;summaryEl.replaceChildren(...view.summary.map(([name,value])=>{const item=document.createElement('div'),small=document.createElement('small'),b=document.createElement('b');item.className='statTile';small.textContent=String(name);b.textContent=String(value);item.append(small,b);return item}));}
 const list=view.groups.filter((_,i)=>statGroupTabs[i]===statTab),sig=statTab+JSON.stringify(list);
 if(!force&&statsCache===sig)return;statsCache=sig;
 $('statsGroups').replaceChildren(...list.map(group=>{const section=document.createElement('section'),h=document.createElement('h3');section.className='statGroup';h.textContent=group.title;section.append(h);
  for(const [name,value,detail] of group.rows){const row=document.createElement('div'),label=document.createElement('span'),v=document.createElement('b');row.className='statRow';label.textContent=String(name);v.textContent=String(value);row.append(label,v);if(detail){const small=document.createElement('small');small.textContent=String(detail);row.append(small)}section.append(row)}
  if(group.note){const p=document.createElement('p');p.textContent=group.note;section.append(p)}return section;
 }));
}
function openCharacterStats(){
 stopMovement();statsTemporary=null;
 if(!state?.players?.some((p:any)=>p.id===id)){statsTemporary=createGame(stageId,false,true,()=>.99);statsTemporary.camp=true;const roster=readRoster();addPlayer(statsTemporary,'preview',job,withRosterUnlocks(roster[job],roster));}
 statTab='overview';statsCache='';document.querySelectorAll('[data-stat-tab]').forEach(b=>b.setAttribute('aria-pressed',String((b as HTMLElement).dataset.statTab===statTab)));show('characterStatsPanel',true);renderStatsPanel(true);$('characterStatsPanel').querySelector('.panel')?.scrollTo({top:0});
}
function closeCharacterStats(){show('characterStatsPanel',false);statsTemporary=null;statsCache='';stopMovement();}
for(const key of ['statMenu','statCamp','statBattle'])$(key).onclick=openCharacterStats;
$('statsClose').onclick=closeCharacterStats;document.querySelectorAll<HTMLButtonElement>('[data-stat-tab]').forEach(b=>b.onclick=()=>{statTab=b.dataset.statTab||'overview';document.querySelectorAll('[data-stat-tab]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));renderStatsPanel(true);$('characterStatsPanel').querySelector('.panel')?.scrollTo({top:0});});
let selectedSetupView='role';
function selectSetupView(value:string,scroll=true){
 selectedSetupView=setupView(value);
 for(const v of SETUP_VIEWS)show('setup'+v[0].toUpperCase()+v.slice(1),v===selectedSetupView);
 document.querySelectorAll<HTMLButtonElement>('[data-setup-view]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.setupView===selectedSetupView)));
 if(scroll)$('setupContent').scrollTop=0;
}
document.querySelectorAll<HTMLButtonElement>('[data-setup-view],[data-setup-go]').forEach(b=>b.onclick=()=>{selectSetupView(b.dataset.setupView||b.dataset.setupGo||'role');notice('');});
function menuPage(page:string){discardArmed=false;refreshResume();show('titleScreen',page==='title');show('setupScreen',page==='setup');if(page==='setup')selectSetupView(selectedSetupView);$('menu').querySelector('.panel')?.scrollTo({top:0});}
$('resumeTitle').onclick=resumeSavedExpedition;$('resumeSetup').onclick=resumeSavedExpedition;$('discardResume').onclick=discardSavedExpedition;$('enterGame').onclick=()=>{selectedSetupView='role';menuPage('setup');};$('setupBack').onclick=()=>menuPage('title');
function reflectControlPrefs(){
 const auto=controlPrefs.autoAttack,button=$('autoAttackQuick');
 for(const el of document.querySelectorAll<HTMLButtonElement>('[data-range-toggle]')){const key=el.dataset.rangeToggle as 'showBasicRange'|'showSkillRange'|'showDangerWarning',on=controlPrefs[key];el.setAttribute('aria-pressed',String(on));const text=el.querySelector('small');if(text)text.textContent=on?'開啟':'關閉';}

 for(const el of document.querySelectorAll<HTMLButtonElement>('[data-auto-attack]'))el.setAttribute('aria-pressed',String((el.dataset.autoAttack==='auto')===auto));
 button.setAttribute('aria-pressed',String(auto));button.setAttribute('aria-label','自動普攻'+(auto?'開啟':'關閉'));setText('autoAttackQuick','自動普攻：'+(auto?'開':'關'));
 setText('autoAttackHint',auto?'有敵人在普攻射程時自動出手；技能與閃避仍由你操作，攻擊方向依下方設定。':'點擊或長按普攻鍵出招；可在戰鬥中快速切換。');
 document.querySelector('[data-action="attack"]')?.classList.toggle('autoBasicOn',auto);

 for(const el of document.querySelectorAll<HTMLButtonElement>('[data-warrior-hold]'))el.setAttribute('aria-pressed',String(el.dataset.warriorHold===controlPrefs.warriorHold));
 for(const el of document.querySelectorAll<HTMLButtonElement>('[data-attack-mode]'))el.setAttribute('aria-pressed',String(el.dataset.attackMode===controlPrefs.attackMode));
 for(const el of document.querySelectorAll<HTMLButtonElement>('[data-joystick-mode]'))el.setAttribute('aria-pressed',String(el.dataset.joystickMode===controlPrefs.joystick));
 $('touch').dataset.joystick=controlPrefs.joystick;
 setText('attackModeHint',controlPrefs.attackMode==='direction'?'方向出招：普攻與點按技能沿地面箭頭，拖曳技能可手動改方向。':'自動鎖定：優先選擇附近可見魔物，保留技能拖曳瞄準。');
}
function changeControlPrefs(next:any){stopMovement();aim=null;target=null;controlPrefs=saveControls({setItem:(key,value)=>localStorage.setItem(key,value)}, {...controlPrefs,...next});reflectControlPrefs();}
for(const b of document.querySelectorAll<HTMLButtonElement>('[data-range-toggle]'))b.onclick=()=>{const key=b.dataset.rangeToggle as 'showBasicRange'|'showSkillRange'|'showDangerWarning';changeControlPrefs({[key]:!controlPrefs[key]});};
for(const b of document.querySelectorAll<HTMLButtonElement>('[data-auto-attack]'))b.onclick=()=>changeControlPrefs({autoAttack:b.dataset.autoAttack==='auto'});
$('autoAttackQuick').onclick=()=>{controlPrefs=saveControls({setItem:(key,value)=>localStorage.setItem(key,value)},{...controlPrefs,autoAttack:!controlPrefs.autoAttack});reflectControlPrefs();};
for(const b of document.querySelectorAll<HTMLButtonElement>('[data-warrior-hold]'))b.onclick=()=>changeControlPrefs({warriorHold:b.dataset.warriorHold});
for(const b of document.querySelectorAll<HTMLButtonElement>('[data-attack-mode]'))b.onclick=()=>changeControlPrefs({attackMode:b.dataset.attackMode});
for(const b of document.querySelectorAll<HTMLButtonElement>('[data-joystick-mode]'))b.onclick=()=>changeControlPrefs({joystick:b.dataset.joystickMode});
reflectControlPrefs();
function openSettings(){stopMovement();reflectControlPrefs();show('settingsPanel',true);$('performanceInfo').textContent='目前目標畫面更新率：'+quality.fps+' FPS（非實測值）｜'+(quality.cheap?'行動裝置低耗能特效':'標準特效品質');}
$('openSettings').onclick=openSettings;$('battleSettings').onclick=openSettings;$('settingsClose').onclick=()=>{show('settingsPanel',false);stopMovement()};

function notice(t:string){$('notice').textContent=t;}
let previousTrainingSelection:{job:string,stage:string}|null=null;
function start(next:string,prepare=true,resuming=false){
 if(riceTrial&&trialScene?.prepareTrialAssets(state,()=>start(next,prepare,resuming)))return;
 if(!riceTrial&&trialScene?.prepareChapterSixAssets(state,()=>start(next,prepare,resuming),true))return;
 mode=next;riceDialogueKey='';closeRiceMenu();show('riceDialogue',false);reportSignature='';autoLastSentAt=-Infinity;lastRoute='';mapMode=false;audioStart();audioDirector.reset();audioReset();audioScene(next==='solo',state?.stage||stageId);show('routePanel',false);readyUntil=next==='solo'&&prepare?performance.now()+2500:0;show('ready',next==='solo'&&prepare); aim=null; movementHeading={x:0,y:-1};stopMovement();inputRoom=null;target=null;
 controls();lastSaved='';show('loadout',false);show('characterStatsPanel',false);show('settingsPanel',false);show('audioBtn',true);show('gear',true);
 show('menu',false); show('result',false);show('chooseFox',false);show('foxPact',false);show('chooseCat',false);show('catPact',false);show('chooseFlower',false);show('flowerPact',false);show('chooseSummoner',false);show('summonerPact',false); show('hud',true);show('hudDetails',false);$('hudMore').setAttribute('aria-expanded','false');$('stage').classList.add('hudActive');$('stage').dataset.hudMode=state?.training?'training':next==='multi'||state?.fenrirBossPreview&&state?.party?'party':'solo'; show('touch',true); show('leave',true);
 $('modeLabel').textContent=state?.riceShopPreview?'飯香驛站・餐點試玩':state?.specialQuest?'旅途奇遇':state?.iceMobPreview?'第四章小怪測試':state?.fenrirBossPreview?(isFenrirOfficial(state)?'第20關・單人正式 '+difficultyInfo(state.difficulty).name:state.party?'第20關・AI 組隊試玩':'第20關・試玩'):state?.training?'實戰訓練場':next==='solo'?'單人冒險':'區網合作';show('trainingStats',!!state?.training);show('gear',!state?.riceShopPreview&&!state?.training&&(!state?.fenrirBossPreview||isFenrirOfficial(state))&&!state?.iceMobPreview);show('resultGear',!state?.training&&(!state?.fenrirBossPreview||isFenrirOfficial(state))&&!state?.iceMobPreview);setText('leave',next==='solo'&&!state?.riceShopPreview&&!state?.training&&(!state?.fenrirBossPreview||isFenrirOfficial(state))&&!state?.iceMobPreview?'暫存返回':'離開');if(next==='solo'&&!state?.training&&(!state?.fenrirBossPreview||isFenrirOfficial(state))&&!state?.iceMobPreview)beginCheckpoint(resuming);
}
function openRiceAdventure(){
 if(hasSuspendedRun()){refreshResume();notice('有一場暫存遠征，請先繼續或確認放棄。');return;}
 if(isSuspendedJob(job)||job==='water'&&!unlockedWater()||job==='fenrir'&&!unlockedFenrir()||job==='summoner'&&!unlockedSummoner()||job==='flower'&&!unlockedFlower()||job==='cat'&&!unlockedCat()||job==='fox'&&!unlockedFox()){notice('請先選擇已解鎖的角色。');return;}
 const roster=readRoster(),reason=riceAdventureReason(roster,riceTrial);if(reason){syncRiceEntry();notice(reason);return;}const p=withRosterUnlocks(roster[job],roster);id='solo';state=createRiceAdventure(job,p,'normal',Math.random,{roster,trial:riceTrial});start('solo',true);
}
$('riceStart').onclick=openRiceAdventure;
if(import.meta.env.MODE==='rice-trial'){
 const area=document.createElement('div');area.className='riceMenuDemo';
 const label=document.createElement('b');label.textContent='獨立試玩・直接測試菜單（不影響存檔）';area.append(label);
 for(const balance of [100,0]){
  const b=document.createElement('button');b.type='button';b.textContent=balance?'測試正常購買 · 100 鍛造石':'測試老闆請客 · 0 鍛造石';
  b.onclick=()=>{if(hasSuspendedRun()){notice('請先完成或放棄暫存遠征再試玩。');return;}runOwner='';checkpointConflict=false;id='solo';const current=readProfile(job);state=createRiceShopPreview(job,current,balance);start('solo',false);};area.append(b);
 }$('riceStart').insertAdjacentElement('afterend',area);
}
let riceDialogueKey='';
function syncRiceDialogue(){
 const q=state?.specialQuest?.dialogue,showing=!!q;show('riceDialogue',showing);if(!q){riceDialogueKey='';return;}
 const key=q.kind+':'+q.index;if(key===riceDialogueKey)return;riceDialogueKey=key;setText('riceDialogueKicker',q.kind==='thanks'?'✓ 護送成功 · 安全抵達':'迷途的飯香');stopMovement();clearPlayerInput(state,id);
 const [speaker,line]=RICE_DIALOGUE[q.kind][q.index];setText('riceSpeaker',speaker);setText('riceDialogueText',line);
 const portrait=$<HTMLImageElement>('ricePortrait'),asset=({'老闆':'father','老闆娘':'mother','小女兒':'child'} as Record<string,string>)[speaker];portrait.hidden=!asset;portrait.parentElement?.classList.toggle('noPortrait',!asset);if(asset)portrait.src='/art/battle/rice-portrait-'+asset+'.webp';
 setText('riceDialogueNext',q.index===RICE_DIALOGUE[q.kind].length-1?(q.kind==='request'?'答應協助':'完成奇遇'):'繼續');
}
$('riceDialogueNext').onclick=()=>{if(advanceRiceDialogue(state,id)){riceDialogueKey='';syncRiceDialogue();saveProfile(state.players[0],true);}};
let riceMenuSelection='';
function closeRiceMenu(){show('riceMenu',false);show('riceMenuOpen',false);riceMenuSelection='';}
function renderRiceMenu(){
 const p=state?.players.find((a:any)=>a.id===id);if(!riceMenuAvailable(state,p)){closeRiceMenu();return;}
 const balance=Math.max(0,p.profile.materials||0);
 setText('riceMenuBalance','鍛造石 '+balance+'　·　HP '+Math.ceil(p.hp)+'/'+p.maxHp+'　·　MP '+Math.ceil(p.mp)+'/'+p.maxMp);
 const items=$('riceMenuItems');items.replaceChildren();
 for(const meal of RICE_MENU){
  const btn=document.createElement('button');btn.type='button';btn.className='riceMenuItem';btn.setAttribute('aria-pressed',String(riceMenuSelection===meal.id));
  const img=document.createElement('img');img.src='/art/battle/'+meal.asset;img.alt=meal.name;
  const name=document.createElement('b');name.textContent=meal.name;
  const benefit=document.createElement('small');benefit.textContent=meal.detail;
  const price=document.createElement('span');price.className='riceMenuPrice';price.textContent=balance<meal.price?'老闆招待（原價 '+meal.price+'）':meal.price+' 鍛造石';
  btn.append(img,name,benefit,price);btn.onclick=()=>{riceMenuSelection=meal.id;renderRiceMenu();};items.append(btn);
 }
 const meal=RICE_MENU.find((m:any)=>m.id===riceMenuSelection);
 setText('riceMenuConfirmText',meal?(balance<meal.price?'老闆：今天我請客！':'支付 '+meal.price+' 鍛造石')+' · 選定 '+meal.name+'，完成後今日售完':'選擇一份餐點');
 $<HTMLButtonElement>('riceMenuBuy').disabled=!meal;
 setText('riceMenuBuy',meal?balance<meal.price?'接受招待':'確認購買':'確認選購');
}
function syncRiceMenu(p:any){
 const available=mode==='solo'&&riceMenuAvailable(state,p)&&!checkpointConflict;
 if(!available){if(!$('riceMenu').hidden)closeRiceMenu();show('riceMenuOpen',false);return;}
 show('riceMenuOpen',$('riceMenu').hidden&&$('loadout').hidden&&$('hudDetails').hidden&&$('settingsPanel').hidden&&$('riceDialogue').hidden&&$('characterStatsPanel').hidden);
}
$('riceMenuOpen').onclick=()=>{const p=state?.players.find((a:any)=>a.id===id);if(!riceMenuAvailable(state,p)||checkpointConflict)return;stopMovement();clearPlayerInput(state,id);riceMenuSelection='';show('riceMenu',true);show('riceMenuOpen',false);renderRiceMenu();};
$('riceMenuClose').onclick=()=>{closeRiceMenu();stopMovement();};
$('riceMenuBuy').onclick=()=>{
 const p=state?.players.find((a:any)=>a.id===id);if(!riceMenuSelection||checkpointConflict||!riceMenuAvailable(state,p)||!checkpointBeforeProfile(p,true))return;
 const r=purchaseRiceMeal(state,id,riceMenuSelection);if(!r)return;
 state.fx.push({kind:'blessing',x:p.x,y:p.y,radius:32,owner:p.id,ttl:1.5,text:r.free?'老闆請客！':r.text});
 closeRiceMenu();stopMovement();saveProfile(p,true);
};
function solo(prepare=true){if(job==='water'&&!unlockedWater()){notice('請先單人通關第30關。');return;}if(isSuspendedJob(job)){notice('該角色暫停開放，請選擇其他角色。');return;}if(hasSuspendedRun()){refreshResume();notice('有一場暫存遠征，請先繼續或確認放棄。');return;}if(job==='fenrir'&&!unlockedFenrir()){notice('需先完成第四章並擊敗芬里爾。');return;}if(job==='summoner'&&!unlockedSummoner()){notice('需先通關第15關黑薔薇王座。');return;}if(job==='flower'&&!unlockedFlower()){notice('需先通關森羅花境。');return;}if(job==='cat'&&!unlockedCat()){notice('需先通關鎖月幽牢。');return;}if(job==='fox'&&!unlockedFox()){notice('需先擊敗狐火神社的九尾狐。');return;}const roster=readRoster(),p=withRosterUnlocks(roster[job],roster),access=currentRosterAccess(roster);if(runMode==='story'&&!stageAvailable(p,stageId,difficulty,access)){notice(difficultyReason(p,stageId,difficulty,stages,access));return;}if(runMode!=='story'&&!endgameAvailable(p,runMode)){notice(endgameLockHint(runMode));return;}id='solo';state=createGame(runMode==='story'?stageId:'forest',runMode==='story'&&difficulty!=='normal',true,Math.random,{advanced:true,variation:true,mode:runMode,difficulty,graph:runMode==='story',combatFocus:runMode==='story',rosterAccess:access});addPlayer(state,id,job,p);start('solo',prepare);}
function openTraining(restart=false){
 if(restart&&state?.training)saveProfile(state.players[0],true);
 const chosen=restart?job:$<HTMLSelectElement>('trainingJob').value||job;
 const scenario=restart?state?.training?.scenario:$<HTMLSelectElement>('trainingScenario').value;
 if(chosen==='water'&&!unlockedWater())return;if(chosen==='fenrir'&&!unlockedFenrir())return;
 if(isSuspendedJob(chosen)||!TRAINING_JOBS.includes(chosen)||!Object.hasOwn(TRAINING_SCENARIOS,scenario))return;
 if(!restart)previousTrainingSelection={job,stage:stageId};
 job=chosen;id='solo';const available=job==='fox'?unlockedFox():job==='cat'?unlockedCat():job==='flower'?unlockedFlower():job==='summoner'?unlockedSummoner():job==='fenrir'?unlockedFenrir():job==='water'?unlockedWater():true;const pr=available?withRosterUnlocks(readProfile(job),readRoster()):freshProfile();const rune=restart?(state?.training?.runeTrial||''):$<HTMLSelectElement>('trainingElementRune').value;state=createTrainingGame(job,scenario,pr,classHasKit(job)?(restart?kitTrial(state?.players?.[0])||trainingSlots[job]:trainingSlots[job]):null,rune);lastTrainingBest=trainingBestRecorder.view(job,scenario);setText('trainingBest',state.training.runeTrial?'符文試用・不計入最高DPS':bestTrainingLabel(lastTrainingBest));start('solo',false);
}
$('trainingJob').addEventListener('change',refreshTrainingBestSetup);$('trainingScenario').addEventListener('change',refreshTrainingBestSetup);$('trainingElementRune').addEventListener('change',refreshTrainingBestSetup);$('trainingStart').onclick=()=>openTraining();$('trainingReset').onclick=()=>{if(state?.training)openTraining(true)};
function leave(reason=''){document.getElementById('fenrirBossDialogue')?.remove();
 selectedSetupView=state?.specialQuest||state?.riceShopPreview?'adventures':state?.training?'modes':'route';closeRiceMenu();show('riceDialogue',false);riceDialogueKey='';if(state?.fenrirBossPreview||state?.iceMobPreview)openChapter='chapter-4';
 if(state?.training&&previousTrainingSelection){job=previousTrainingSelection.job;stageId=previousTrainingSelection.stage;previousTrainingSelection=null;show('trainingStats',false);show('resultGear',true);}
 skillGuide.close();
 saveProfile(state?.players.find((p:any)=>p.id===id),true);audioScene(false,stageId);audioReset();audioDirector.reset();show('miniMap',false);show('doorLegend',false);const old=ws;if(mode==='multi'&&old?.readyState===WebSocket.OPEN)send({type:'leaveParty'});lanSession=null;lanConnecting=false;partyInterpolation.clear();ws=null;old?.close();sequence++;mode='';state=null;runOwner='';checkpointConflict=false;stopMovement();
 show('runeJournal',false);show('runeMechanismPanel',false);show('runeInteract',false);show('menu',true);menuPage('setup');show('audioBtn',false);show('characterStatsPanel',false);show('settingsPanel',false);show('partyLobby',false);show('partyStrip',false);show('rescueAction',false);show('hudDetails',false);$('hudMore').setAttribute('aria-expanded','false');$('stage').classList.remove('hudActive');delete $('stage').dataset.hudMode;show('routePanel',false);show('ready',false);show('loadout',false);show('gear',false);show('result',false);summary();show('hud',false);show('touch',false);show('leave',false);
 $('modeLabel').textContent='RC 1.0';notice(reason);$('join').removeAttribute('disabled');$('solo').removeAttribute('disabled');
}
function send(message:object){if(ws?.readyState===WebSocket.OPEN){const m:any=message;ws.send(JSON.stringify({...m,...(state?.partyKit?{runId:state.runId,...(m.type==='input'?{inputSeq:++lanInputSeq}:{})}:{})}));}}
function join(){
 if(job==='water'&&!unlockedWater()){notice('需先單人通關第30關解鎖水精靈。');return;}
 if(isSuspendedJob(job)){notice('該角色暫停開放，請選擇其他角色。');return;}
 audioStart();
 if(job==='fenrir'&&!unlockedFenrir()){notice('需先完成第四章並擊敗芬里爾。');return;}if(job==='summoner'&&!unlockedSummoner()){notice('需先在單人遠征通關第15關黑薔薇王座。');return;}
 if(job==='fox'&&!unlockedFox()){notice('需先在單人遠征擊敗狐火神社首領。');return;}if(job==='cat'&&!unlockedCat()){notice('需先在單人遠征通關鎖月幽牢。');return;}
 if(job==='flower'&&!unlockedFlower()){notice('需先在單人遠征通關森羅花境。');return;}
 const room=$<HTMLInputElement>('room').value.trim().toLowerCase();
 if(!/^[a-z0-9]{3,12}$/.test(room)){notice('房間碼請用 3～12 位英文字母或數字。');return;}
 const raw=$<HTMLInputElement>('endpoint').value.trim();
 let url:URL;
 try{url=new URL(raw||'/ws',location.href);if(url.protocol==='https:')url.protocol='wss:';if(url.protocol==='http:')url.protocol='ws:';if(url.pathname==='/')url.pathname='/ws';if(!['ws:','wss:'].includes(url.protocol)||url.username||url.password)throw 0;}catch{notice('請輸入有效的 WebSocket 伺服器網址。');return;}
 if(location.protocol==='https:'&&url.protocol==='ws:'){notice('HTTPS 試玩頁無法連線至未加密的 ws。請從區網主機開啟遊戲頁。');return;}
 $('join').setAttribute('disabled','');$('solo').setAttribute('disabled','');notice('正在連線…');
 lanSession={url:url.toString(),room,token:lanToken()};lanInputSeq=0;lanStateSeq=0;lanPrivate=null;connectLan(false);
}
function connectLan(resume:boolean){
 const session=lanSession;if(!session)return;const seq=++sequence;let socket:WebSocket;lanConnecting=true;
 try{socket=new WebSocket(session.url);}catch{if(resume)retryLan();else leave('無法開啟連線。');return;}ws=socket;
 const timer=setTimeout(()=>{if(seq===sequence&&lanConnecting)socket.close();},6000);
 socket.addEventListener('open',()=>{if(seq!==sequence)return;socket.send(JSON.stringify({type:'join',protocol:LAN_PROTOCOL,room:session.room,job,token:session.token,lobby:true,stage:stageId,difficulty,sync:true,...(resume?{resume:session.resume}:{})}));});
 socket.addEventListener('message',e=>{if(seq!==sequence)return;try{const m=JSON.parse(e.data);
  if(m.type==='joined'){clearTimeout(timer);lanConnecting=false;session.resume=m.resume||session.resume;session.until=undefined;id=m.id;lanInputSeq=Math.max(lanInputSeq,m.ackInput||0);if(!resume)start('multi');setText('modeLabel','房間 '+m.room);}
  if(m.type==='state'||m.type==='delta'){if(Number.isFinite(m.seq)&&m.seq<lanStateSeq&&!resume)return;if(m.type==='delta'&&(!state||m.baseSeq!==lanStateSeq)){send({type:'resync'});return;}lanStateSeq=m.seq||0;const previous=state,next=m.type==='state'?m.state:{...state,...m.patch},own=next.players.find((p:any)=>p.id===id);if(m.privateProfile)lanPrivate=m.privateProfile;if(own&&lanPrivate)own.profile=lanPrivate;state=next;partyInterpolation.receive(next,performance.now());stageId=state.lanStageId||state.stage;difficulty=difficultyId(state.difficulty);
   if(own&&(!previous||previous.runId!==state.runId||previous.partyLobby!==state.partyLobby||JSON.stringify(kitLoadout(previous.players?.find((p:any)=>p.id===id)))!==JSON.stringify(kitLoadout(own))))controls();
   if(m.saveBlocked)setText('modeLabel','主機存檔異常');
  }
  if(m.type==='error'&&(!mode||lanConnecting)){clearTimeout(timer);leave(m.message||'無法加入房間。');}
  else if(m.type==='error'){notice(m.message);setText('partyEligibility',m.message);}
 }catch{}});
 socket.addEventListener('close',()=>{clearTimeout(timer);if(seq!==sequence)return;ws=null;if(mode==='multi'&&session.resume&&state&&!state.partyLobby&&['playing','passage','explore'].includes(state.phase)){stopMovement();session.until??=Date.now()+RECONNECT_MS-1000;retryLan();}else leave('已和房間斷線，請重新加入。');});
 socket.addEventListener('error',()=>{if(seq===sequence&&socket.readyState!==WebSocket.CLOSED)socket.close();});
}
function retryLan(){const s=lanSession;if(!s||!s.until||Date.now()>=s.until){leave('重連期限已過，請等隊伍結算後加入。');return;}lanConnecting=true;setText('modeLabel','重新連線中…');setText('partyStrip','重新連線中 · 不會重置HP或冷卻');setTimeout(()=>{if(lanSession===s&&lanConnecting)connectLan(true);},1000);}
$('partyStage').replaceChildren(...[...stages.slice(0,19),FENRIR_STAGE,...stages.slice(19)].map((s:any)=>{const o=document.createElement('option');o.value=s.id;o.textContent=s.name;return o;}));
$('partyGear').onclick=()=>{if(partyCamp()){openGear();loadoutSection('skills');}};
$('partyReady').onclick=()=>{if(partyCamp())send({type:'ready',value:!state.lobbyStatus?.find((x:any)=>x.id===id)?.ready});};
$('partyConfigure').onclick=()=>{if(partyCamp()&&state.hostId===id)send({type:'configureParty',stage:$<HTMLSelectElement>('partyStage').value,difficulty:$<HTMLSelectElement>('partyDifficulty').value,sync:$<HTMLInputElement>('partySync').checked});};

document.querySelectorAll<HTMLButtonElement>('[data-job]').forEach(b=>b.onclick=()=>{if(isSuspendedJob(b.dataset.job))return;if((b.dataset.job==='fox'&&!unlockedFox())||(b.dataset.job==='cat'&&!unlockedCat())||(b.dataset.job==='flower'&&!unlockedFlower())||(b.dataset.job==='summoner'&&!unlockedSummoner())||(b.dataset.job==='fenrir'&&!unlockedFenrir())||(b.dataset.job==='water'&&!unlockedWater()))return;job=b.dataset.job!;runMode='story';document.querySelectorAll('[data-job]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));summary();});
$('sharedNormalAccess').addEventListener('change',summary);
document.querySelectorAll<HTMLButtonElement>('[data-run-mode]').forEach(b=>b.onclick=()=>{runMode=b.dataset.runMode||'story';if(runMode!=='story')difficulty='normal';summary();});
configurePublicRoster();summary();if(fenrirPactPending(readRoster())){const pendingJob=backupJobs.find(j=>readProfile(j).fenrirPactPending);if(pendingJob)showFenrirPact(pendingJob);}function openCamp(section:string){if(isSuspendedJob(job)){notice('該角色暫停開放。');return;}const saved=currentCheckpoint();if(saved.record?.job===job){notice('該角色有暫存遠征，請先繼續遠征，在戰鬥中可查看裝備。');refreshResume();return;}id='solo';state=createGame(stageId,false,true);state.camp=true;addPlayer(state,id,job,withRosterUnlocks(readProfile(job),readRoster()));mode='camp';lastSaved='';openGear();loadoutSection(section)}$('camp').onclick=()=>openCamp('skills');$('gearCamp').onclick=()=>openCamp('gear');$('cardCamp').onclick=()=>openCamp('cards');$('treasureCamp').onclick=()=>openCamp('treasures');$('nextStage').onclick=()=>{if(mode!=='solo'||isSuspendedJob(job))return;const old=state.players.find((p:any)=>p.id===id),next=nextStoryStage(state,old);if(next?.stage.id===FENRIR_STAGE.id){if(next.reason){setText('nextStageHint',next.reason);return;}saveProfile(old,true);leave();openFenrirBossPreview(job,false,{official:true,difficulty:next.difficulty});return;}const fresh=continueStory(state,id,Math.random,{combatFocus:true});if(!fresh){if(next?.reason)setText('nextStageHint',next.reason);return;}saveProfile(old);state=fresh;stageId=fresh.stage;difficulty=fresh.difficulty;runMode='story';start('solo',false);};$('chooseFox').onclick=()=>{if(!unlockedFox())return;leave();job='fox';stageId='forest';difficulty='normal';summary();notice('九尾狐已加入隊伍，從暮色森林開始養成。');};$('chooseCat').onclick=()=>{if(!unlockedCat())return;leave();job='cat';stageId='forest';difficulty='normal';summary();notice('月影貓靈已加入隊伍，從暮色森林開始養成。');};$('chooseFlower').onclick=()=>{if(!unlockedFlower())return;leave();job='flower';stageId='forest';difficulty='normal';runMode='story';summary();notice('森羅花神已加入隊伍，從暮色森林開始養成。');};$('chooseSummoner').onclick=()=>{if(!unlockedSummoner())return;leave();job='summoner';stageId='forest';difficulty='normal';runMode='story';summary();notice('御靈召喚師已加入隊伍，從暮色森林開始養成。');};$('gear').onclick=openGear;$('resultGear').onclick=openGear;$('resultBack').onclick=()=>{if(state&&['won','lost','retreated'].includes(state.phase))leave();};$('closeGear').onclick=()=>{show('loadout',false);if(mode==='camp'){saveProfile(state.players.find((p:any)=>p.id===id));mode='';state=null;summary()}};$('solo').onclick=()=>{if(hasSuspendedRun()){refreshResume();$('setupContent').scrollTop=0;notice('請繼續或處理上方已暫存遠征。');return;}try{if(!localStorage.getItem('forest-guide-seen')){show('guidePanel',true);return;}}catch{}solo();};$('join').onclick=join;$('leave').onclick=()=>{if(mode==='solo'&&isActiveRun(state)&&!checkpointConflict){stopMovement();saveProfile(state.players[0],true);if(!checkpointOK){notice('目前無法暫存；請保留畫面並匯出角色備份。');show('saveWarn',true);return;}leave('遠征已暫存，可從選單繼續。');}else leave();};
$('restart').onclick=()=>{if(mode==='multi'){send({type:'restart'});return;}if(state?.specialQuest){saveProfile(state.players[0],true);const next=retryRiceAdventure(state);if(next){state=next;start('solo',false);}return;}if(state?.iceMobPreview){openIceMobPreview(state.iceMobPreview,job);return;}if(state?.fenrirBossPreview){if(state.fenrirDevFixture)openFenrirBossPreview(job,true);else openFenrirPartyPicker(job,state.difficulty);return;}if(isSuspendedJob(job)){leave('該角色暫停開放，已保留進度。');return;}if(state?.training){openTraining(true);return;}if(mode==='solo'){saveProfile(state?.players.find((p:any)=>p.id===id));runMode=state.endgameMode||'story';stageId=state.stage;difficulty=difficultyId(state.difficulty??state.hard);solo();}else send({type:'restart'});};
const seenGuide=()=>{try{localStorage.setItem('forest-guide-seen','1')}catch{}};
$('help').onclick=()=>show('guidePanel',true);$('guideClose').onclick=()=>{seenGuide();show('guidePanel',false)};$('guideStart').onclick=()=>{seenGuide();show('guidePanel',false);solo();};
const audioButton=$('audioBtn');function reflectAudio(){audioButton.setAttribute('aria-pressed',String(audioEnabled()));audioButton.textContent=audioEnabled()?'♫':'靜音';$('settingsMute').setAttribute('aria-pressed',String(audioEnabled()));$('settingsMute').textContent=audioEnabled()?'音訊開啟':'音訊已靜音';}reflectAudio();const toggleAudio=()=>{audioSet(!audioEnabled());reflectAudio();};audioButton.onclick=toggleAudio;$('settingsMute').onclick=toggleAudio;
for(const channel of ['music','sfx'] as const){const slider=$<HTMLInputElement>(channel+'Volume');slider.value=String(Math.round(audioVolumes()[channel]*100));$(channel+'Level').textContent=slider.value+'%';slider.oninput=()=>{audioVolume(channel,Number(slider.value)/100);$(channel+'Level').textContent=slider.value+'%';};}
document.addEventListener('pointerdown',()=>{if(audioEnabled())audioStart()},{passive:true});
const saveCode=$<HTMLTextAreaElement>('saveCode'),restoreButton=$<HTMLButtonElement>('restoreSave'),saveFile=$<HTMLInputElement>('saveFile'),downloadLink=$<HTMLAnchorElement>('saveDownloadLink');let checkedSave='',exportUrl='',currentFile:File|null=null;
const backupText=()=>makeBackup(Object.fromEntries(backupJobs.map(j=>[j,readProfile(j)])));
function backupStatus(t:string){$('backupStatus').textContent=t;}
function invalidateBackup(){checkedSave='';restoreButton.disabled=true;}
function clearExport(){
 if(exportUrl){const old=exportUrl;setTimeout(()=>URL.revokeObjectURL(old),60000);exportUrl='';}
 downloadLink.removeAttribute('href');currentFile=null;show('exportReady',false);show('shareSave',false);
}
function prepareExport(){
 invalidateBackup();clearExport();saveCode.value=backupText();const file=backupFile(saveCode.value);
 exportUrl=setDownloadLink(downloadLink,file);
 $('exportDetails').textContent=file.name+' · '+(file.bytes/1024).toFixed(1)+' KB · '+backupJobs.length+' 個職業';
 show('exportReady',true);
 try{currentFile=new File([file.blob],file.name,{type:file.blob.type});show('shareSave',!!navigator.share&&!!navigator.canShare?.({files:[currentFile]}));}catch{currentFile=null;}
}
$('backup').onclick=()=>{invalidateBackup();clearExport();saveCode.value='';saveFile.value='';backupStatus('');show('backupPanel',true)};
$('backupClose').onclick=()=>{show('backupPanel',false);invalidateBackup();clearExport();};
downloadLink.onclick=()=>backupStatus('已要求瀏覽器下載。請確認下載清單；若未成功，可再次下載或複製備份碼。');
$('downloadSave').onclick=()=>{try{prepareExport();downloadLink.click();}catch{backupStatus('下載功能無法使用；備份碼仍可複製或另存。');}};
$('copySave').onclick=async()=>{try{if(!exportUrl)prepareExport();await navigator.clipboard.writeText(saveCode.value);backupStatus('已複製所有職業備份碼。');}catch{saveCode.focus();saveCode.select();backupStatus('備份碼已顯示，請手動複製。');}};
$('shareSave').onclick=async()=>{if(!currentFile)return;try{await navigator.share({files:[currentFile]});backupStatus('已開啟檔案分享，請確認是否已儲存。');}catch(e:any){backupStatus(e?.name==='AbortError'?'已取消分享，備份仍可下載。':'無法分享檔案，可改用下載或複製備份碼。');}};
saveCode.oninput=()=>{invalidateBackup();clearExport();};saveFile.onchange=async()=>{invalidateBackup();clearExport();const f=saveFile.files?.[0];if(!f)return;if(f.size>500000){backupStatus('檔案過大');return;}try{saveCode.value=await f.text();backupStatus('檔案已讀取，請點檢查備份。');}catch{backupStatus('無法讀取檔案');}};
$('validateSave').onclick=()=>{invalidateBackup();try{const result=parseBackup(saveCode.value.trim());checkedSave=saveCode.value.trim();restoreButton.disabled=false;backupStatus('備份有效：'+(result.version===1?backupJobs.slice(0,3):result.version===2?backupJobs.slice(0,4):result.version===3?backupJobs.slice(0,5):result.version===4?backupJobs.slice(0,6):backupJobs).map(j=>jobs[j].name+' Lv.'+result.profiles[j].level).join('、')+(result.version<4?'（舊版備份保留未包含的現有角色）':'')+'。確認後才會覆蓋原存檔。');}catch(e:any){backupStatus(e.message||'無效備份');}};
restoreButton.onclick=()=>{if(!checkedSave||checkedSave!==saveCode.value.trim())return;try{restoreBackup(localStorage,checkedSave);discardRunCheckpoint(localStorage);for(const j of backupJobs)delete volatileProfiles[j];show('saveWarn',false);summary();lastSaved='';invalidateBackup();backupStatus('備份已還原；原存檔存於上一次匯入備份。');}catch(e:any){backupStatus(e.message||'還原失敗');}};
$('undoSave').onclick=()=>{try{const text=localStorage.getItem('forest-previous-backup');if(!text){backupStatus('尚無上一次匯入備份');return;}clearExport();saveCode.value=text;$('validateSave').click();backupStatus('已載入匯入前備份，請確認還原備份。');$('restoreSave').scrollIntoView({block:'center',behavior:'instant'});}catch{backupStatus('無法讀取先前備份');}};
const audioDirector=createAudioDirector();
function soundTick(){
 if(!state||!['solo','multi'].includes(mode))return;
 const playing=!state.partyLobby&&['playing','passage','explore'].includes(state.phase);
 const paused=mode==='solo'&&(!$('hudDetails').hidden||!$('loadout').hidden||!$('runeJournal').hidden||!$('runeMechanismPanel').hidden);
 audioScene(playing&&!paused,state.stage,!!state.enemies?.some((e:any)=>e.kind==='boss'&&e.hp>0));
 for(const {cue,level} of audioDirector.collect(state,id,mode==='multi'))audioEffect(cue,level);
}
const mini=$<HTMLCanvasElement>('miniCanvas'),mctx=mini.getContext('2d')!,wideMap=$<HTMLCanvasElement>('graphCanvas');let mapMode=false;
const toggleGraphMap=()=>{if(!state?.graph)return;mapMode=!mapMode;const p=state.players.find((q:any)=>q.id===id);if(p)renderMinimap(p);};$('mapToggle').onclick=toggleGraphMap;mini.onclick=toggleGraphMap;
function drawGraphMap(ctx:CanvasRenderingContext2D,w:number,h:number,compact:boolean){
 const graph=state?.graph;if(!graph)return;const model=mapModel(graph),maxX=Math.max(4,(graph.waves-1)*2);
 ctx.clearRect(0,0,w,h);ctx.fillStyle='#152a28';ctx.fillRect(0,0,w,h);
 const mx=compact?12:23,top=compact?13:16,bottom=compact?13:25;const coord=(n:any)=>({x:mx+(w-2*mx)*n.x/maxX,y:top+(h-top-bottom)*n.y/2});
 const rooms=new Map(model.rooms.map((n:any)=>[n.id,n]));
 for(const e of model.links){const a=coord(rooms.get(e.a)),b=coord(rooms.get(e.b));ctx.strokeStyle=e.locked?'#caa66e':e.secret?'#c9a4ed':e.walked?'#80b29d':'#53615d';ctx.lineWidth=compact?1.5:2.4;ctx.setLineDash(e.secret||!e.walked?[3,3]:[]);ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();}
 ctx.setLineDash([]);const size=compact?8:15;
 for(const n of model.rooms){const p=coord(n);ctx.fillStyle=!n.visited?'#293633':n.current?'#f3e1a8':n.failed?'#985c60':n.cleared?'#6fa78c':n.type==='boss'?'#b96766':n.type==='event'?'#c59b6d':'#668298';ctx.strokeStyle=n.current?'#fff6d4':n.visited?'#b4cbbb':'#7b847c';ctx.lineWidth=n.current?2:1;ctx.beginPath();ctx.rect(p.x-size/2,p.y-size/2,size,size);ctx.fill();ctx.stroke();const rune=!graph.combatFocus&&n.visited&&(n.id==='battle1'&&n.cleared?graph.runeVault:n.route==='puzzle'?graph.runeEvent:null);if(rune){const rr=compact?3.5:5,xx=p.x+size/2+4,yy=p.y-size/2-3;ctx.strokeStyle=rune.solved?'#a3e1b2':rune.seen&&graph.runeLexicon?'#ffdf92':'#b3a07e';ctx.lineWidth=1.7;ctx.beginPath();ctx.moveTo(xx,yy-rr);ctx.lineTo(xx+rr,yy);ctx.lineTo(xx,yy+rr);ctx.lineTo(xx-rr,yy);ctx.closePath();ctx.stroke();}
 if(state.escort?.target===n.id&&!state.escort.completed){ctx.strokeStyle='#9ce4d2';ctx.lineWidth=2;ctx.strokeRect(p.x-size/2-3,p.y-size/2-3,size+6,size+6);}if(!compact){ctx.fillStyle=n.current?'#fff5d0':n.visited?'#d3e7d5':'#8e9b93';ctx.font='10px system-ui';ctx.textAlign='center';ctx.fillText(n.visited?(n.type==='battle'?'戰'+n.wave:n.type==='boss'?'首領':n.type==='corridor'?'回廊':n.type==='vault'?'密庫':n.id==='objective1'?'任務':n.type==='event'?'奇遇':n.type==='elite'?'菁英':'支線'):'?',p.x,p.y+17);}}
}
function corridorHint(state:any){const rest=state.room?.rest;if(state.room?.riceRest)return '旅途飯香驛站 · '+(rest?.choice?'今日售完 · '+rest.receipt:'靠近胖卡查看菜單 · 每次限一份');return (state.room.riceRest||state.combatFocus?state.room.name:'休整回廊')+' · '+(rest?.notice||(rest?.choice?rest.receipt+(rest.choice==='chest'?'':' · 已領取'):state.chest&&!state.chest.opened?'靠近領取寶箱':rest?.options?.[0]?'靠近停留 · '+rest.options[0].name:'可直接前往下一房'));}
function graphGates(){return state?.graph&&!state.detour?state.graph.gates||[]:[];}
function openRuneJournal(){
 stopMovement();
 const roster=readRoster(),self=state?.players?.find((p:any)=>p.id===id);
 const known=cleanLetters(Object.values(roster).map((p:any)=>p.runeLetters||'').join('')+(self?.profile?.runeLetters||''));
 renderRuneJournal($('runeJournalBody'),known,state);
 show('runeJournal',true);
}
$('runeMenu').onclick=openRuneJournal;$('runeBattle').onclick=openRuneJournal;$('runeQuick').onclick=openRuneJournal;$('runeClose').onclick=()=>{stopMovement();show('runeJournal',false);};
function graphRunes(){return state?.graph&&!state.detour?state.graph.runeObjects||[]:[];}
function currentRuneConsole(){return mode==='solo'||state?.partyKit?runeConsole(state,id):null;}
const knownRunes=()=>cleanLetters(Object.values(readRoster()).map((p:any)=>p.runeLetters||'').join('')+(state?.players?.find((p:any)=>p.id===id)?.profile?.runeLetters||''));
function closeMechanism(){stopMovement();show('runeMechanismPanel',false);if(!$('runeInteract').hidden)$('runeInteract').focus();}
const mechanismView=createRuneMechanismView($('runeMechanismPanel'),currentRuneConsole,(scope,action)=>mode==='solo'?applyRuneMechanism(state,id,scope,action):state?.partyKit?(send({type:'runeAction',scope,action}),true):false,knownRunes,closeMechanism);
$('runeInteract').onclick=()=>{const c=currentRuneConsole();if(!c?.near||c.q.solved)return;stopMovement();if(c.ready){mechanismView.open(c);show('runeInteract',false);}else openRuneJournal();};
function updateRuneButton(camera:Phaser.Cameras.Scene2D.Camera,canvas:HTMLCanvasElement){
 const c=currentRuneConsole(),allowed=!!(c?.near&&!c.q.solved&&['hudDetails','loadout','characterStatsPanel','settingsPanel','runeJournal','runeMechanismPanel','routePanel','menu','result'].every(k=>$(k).hidden));
 show('runeInteract',allowed);if(!allowed||!c)return;
 const b=$('runeInteract'),r=canvas.getBoundingClientRect(),st=$('stage').getBoundingClientRect();
 b.dataset.narrow=String(r.width<220);setText('runeInteract',r.width<220?(c.ready?'◇ 調查':'◇ 線索'):(c.ready?'◇ 調查機關':'◇ 查看線索'));
 const x=r.left-st.left+(c.o.x-camera.scrollX)*r.width/camera.width,y=r.top-st.top+(c.o.y-camera.scrollY-48)*r.height/camera.height;
 b.style.left=Math.min(st.width-76,Math.max(76,x+74))+'px';b.style.top=Math.max(82,Math.min(st.height-135,Math.max(108,y)))+'px';
}


function renderMinimap(p:any){const visible=mode==='solo'&&!!state?.room;show('miniMap',visible);if(!visible||!p)return;
 show('mapToggle',!!state.graph);show('graphMapPanel',!!state.graph);
 if(state.graph){$('mapToggle').textContent=mapMode?'房間':'地圖';$('mapToggle').setAttribute('aria-pressed',String(mapMode));if(!$('hudDetails').hidden){drawGraphMap(wideMap.getContext('2d')!,wideMap.width,wideMap.height,false);setText('graphSummary','已探索 '+Object.values(state.graph.nodes).filter((n:any)=>n.visited).length+' 間'+(state.detour?' · 目前在奇遇支線':'')+' · 戰鬥 '+graphProgress(state.graph)+'/'+state.totalWaves+(state.graph.vaultUnlocked?' · 精靈密庫已解封':''));}if(mapMode){drawGraphMap(mctx,144,96,true);$('miniText').textContent='地牢 '+graphProgress(state.graph)+'/'+state.totalWaves;return;}}
 const mapX=144/(state.arenaWidth||960);mctx.clearRect(0,0,144,96);mctx.fillStyle='#304a40';mctx.fillRect(0,0,144,96);mctx.strokeStyle='#8ca096';mctx.strokeRect(1,1,142,94);mctx.fillStyle='#cbbca0';for(const w of state.walls||[])if(!w.secret)mctx.fillRect(w.x*mapX,w.y*.15,w.w*mapX,w.h*.15);
 const dot=(o:any,col:string,r:number)=>{mctx.fillStyle=col;mctx.beginPath();mctx.arc(o.x*mapX,o.y*.15,r,0,Math.PI*2);mctx.fill();};for(const e of state.enemies||[])if(e.hp>0&&!fenrirBossHidden(e))dot(e,e.kind==='boss'?'#ea997e':'#d67c6a',e.kind==='boss'?4:2);
 for(const gate of [...(state.portals||[]),...(state.portal?[state.portal]:[]),...graphGates()])dot(gate,gate.color?'#'+gate.color.toString(16).padStart(6,'0'):gate.route?'#'+dungeonRoutes[gate.route].color.toString(16).padStart(6,'0'):'#9dece8',3.8);
 const diamond=(o:any,col:string)=>{mctx.strokeStyle=col;mctx.lineWidth=1.8;const x=o.x*mapX,y=o.y*.15;mctx.beginPath();mctx.moveTo(x,y-5);mctx.lineTo(x+5,y);mctx.lineTo(x,y+5);mctx.lineTo(x-5,y);mctx.closePath();mctx.stroke();};for(const o of graphRunes())if(o.kind==='mechanism')diamond(o,o.status==='solved'?'#9de0ac':o.status==='ready'?'#ffd982':'#af9871');else dot(o,'#ffdb80',3.5);const r=state.room,consoleInfo=currentRuneConsole();if(consoleInfo?.scope==='room')diamond(consoleInfo.o,consoleInfo.q.solved?'#9de0ac':consoleInfo.ready?'#ffd982':'#af9871');if(r?.graphEvent&&!r.claimed){if(r.npc&&!r.rescue?.started)dot(r.npc,'#c5e8aa',3);if(r.patrol&&!r.patrol.engaged)dot(r.patrol,'#ec9c72',3);}if(r?.type==='corridor'&&!r.rest?.choice)for(const o of r.rest?.options||[])dot(o,'#'+o.color.toString(16).padStart(6,'0'),3.5);if(state.escort&&!state.detour&&state.graph?.current===state.escort.room){dot(state.escort.npc,'#9ce4d2',3);if(state.escort.safe&&state.escort.room===state.escort.target)dot(state.escort.safe,'#b9ffe3',5);}if(state.graph?.eventClue)dot(state.graph.eventClue,'#e6d2a3',3);if(state.chest&&!state.chest.opened)dot(state.chest,'#f4ce86',3);if(state.room?.object&&!state.room.claimed)dot(state.room.object,'#f4ce86',3);for(const seal of state.room?.seals||[])if(!state.room.claimed)dot(seal,seal.lit?'#90d5bd':'#cdb0ff',2.8);if(state.discovery?.revealed)dot(state.discovery,'#edda9c',3.2);if(state.room?.tablet&&!state.room.puzzle?.seen)dot(state.room.tablet,'#edda9c',3);if(state.room?.chest&&!state.room.chest.opened)dot(state.room.chest,'#edda9c',3);for(const o of state.room?.options||[])if(!state.room.claimed)dot(o,'#cdb0ff',3);if(state.specialQuest?.vehicle)dot(state.specialQuest.vehicle,'#f5cf79',4);dot(p,'#fff3cf',3.5);$('miniText').textContent=state.room.name;
}
$('hudMore').onclick=()=>{ $('retreat').textContent='安全撤離（保留戰利品）';stopMovement();show('hudDetails',true);$('hudMore').setAttribute('aria-expanded','true');$('hudPauseHint').textContent=mode==='multi'?'多人連線不會暫停，請在安全位置查看。':'單人查看詳情時會暫停戰鬥。';};
$('retreat').onclick=()=>{if(mode!=='solo'||!canRetreat(state,id))return;const b=$('retreat');if(!b.textContent?.startsWith('確認')){b.textContent='確認撤離 · 不計通關';return;}if(retreatExpedition(state,id)){saveProfile(state.players.find((p:any)=>p.id===id));stopMovement();show('hudDetails',false);$('hudMore').setAttribute('aria-expanded','false');}};
$('hudClose').onclick=()=>{stopMovement();show('hudDetails',false);$('hudMore').setAttribute('aria-expanded','false');};
const map:Record<string,Action>={KeyV:'revive',Space:'attack',KeyQ:'skill',KeyE:'skill1',KeyR:'skill2',KeyF:'skill3',KeyH:'potion',ShiftLeft:'dash',ShiftRight:'dash'};
const move=['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'];
window.addEventListener('keydown',e=>{if(!mode||!$('loadout').hidden||!$('hudDetails').hidden||!$('characterStatsPanel').hidden||!$('settingsPanel').hidden||!$('routePanel').hidden||!$('runeJournal').hidden||!$('runeMechanismPanel').hidden||!(map[e.code]||move.includes(e.code)))return;e.preventDefault();keys.add(e.code);if(map[e.code]&&!e.repeat&&canInteract(map[e.code])){if(e.code==='Space'&&chargeEnabled())basicContact('basicStart','keyboard');else queueAction(map[e.code]);}});
window.addEventListener('keyup',e=>{keys.delete(e.code);if(e.code==='Space'&&chargeEnabled())basicContact('basicRelease','keyboard');});
function stopMovement(){keys.clear();contacts.reset();heldAttack=false;basicPress=null;basicEvents=[];resetStick();actions.reset();reflectBufferedInputs();if(mode==='multi')send({type:'input',dx:0,dy:0,aimX:0,aimY:0,action:'basicCancel'});else if(state&&mode==='solo'){const p=state.players?.find((p:any)=>p.id===id);if(p)p.basicCharge=null;setInput(state,id,{dx:0,dy:0,action:'basicCancel'});}}
window.addEventListener('blur',stopMovement);document.addEventListener('visibilitychange',()=>{if(document.hidden){stopMovement();saveProfile(state?.players.find((p:any)=>p.id===id),true);}});
const pad=$('stick'), knob=pad.querySelector('i')!;
const joystick=createJoystick(pad,window,document,(v:{x:number,y:number},travel:number)=>{stick=v;movementHeading=headingVector(v.x,v.y,movementHeading);knob.style.transform=travel?'translate('+v.x*travel+'px,'+v.y*travel+'px)':'';},{
 touchCapable:'ontouchstart' in window||navigator.maxTouchPoints>0,surface:$('stage'),
 floating:(kind:string,pointerType:string)=>controlPrefs.joystick==='floating'&&(kind==='touch'||pointerType==='touch'||pointerType==='pen'||controlPrefs.attackMode==='direction'),
 accept:(el:any,point:PointerEvent|Touch,_kind:string,pointerType:string)=>!!el&&canInteract('dash')&&!el.closest?.('button,input,textarea,select,#hud,#miniMap,#doorLegend,#menu,#result,#ready,#loadout,#routePanel,.overlay')&&(controlPrefs.joystick!=='floating'||movementStartAllowed($('stage').getBoundingClientRect(),point,pointerType)),
 onOrigin:(point:Point|null)=>{if(point){const r=$('stage').getBoundingClientRect();pad.classList.add('floatingActive');pad.style.left=(point.x-r.left)+'px';pad.style.top=(point.y-r.top)+'px';pad.style.bottom='auto';}else{pad.classList.remove('floatingActive');pad.style.removeProperty('left');pad.style.removeProperty('top');pad.style.removeProperty('bottom');}}
});
function resetStick(){joystick.reset();}
window.addEventListener('pagehide',()=>{stopMovement();saveProfile(state?.players.find((p:any)=>p.id===id),true)});window.addEventListener('orientationchange',stopMovement);
function canInteract(action:string){
 const p=state?.players.find((p:any)=>p.id===id);
 return !!(mode&&mode!=='camp'&&p?.hp>0&&!state?.partyLobby&&(action!=='revive'||state.party&&(mode==='multi'||state.fenrirBossPreview))&&$('loadout').hidden&&$('hudDetails').hidden&&$('characterStatsPanel').hidden&&$('settingsPanel').hidden&&$('routePanel').hidden&&$('riceMenu').hidden&&$('runeJournal').hidden&&$('runeMechanismPanel').hidden&&!document.hidden&&
   (state.phase==='playing'||(['passage','explore'].includes(state.phase)&&['dash','potion'].includes(action)))&&
   !(mode==='solo'&&state.phase==='playing'&&readyUntil>performance.now()));
}
function readyAction(action:string,p:any){return canInteract(action)&&actionWait(state,p,action)===0;}
function canBufferAction(action:string,p:any){return canInteract(action)&&bufferable(action,actionWait(state,p,action));}
const actionButtons=Array.from(document.querySelectorAll<HTMLButtonElement>('[data-action]'));
const contacts=createCombatContacts(actionButtons,window,document,{
 touchCapable:'ontouchstart' in window||navigator.maxTouchPoints>0,enabled:canInteract,
 onAttack:(held:boolean)=>{heldAttack=held},chargeAttack:chargeEnabled,onCharge:basicContact,
 onAction:(action:Action,delta?:Point,mouse?:Point)=>{const point=dragPoint(state?.players.find((p:any)=>p.id===id),delta,mouse);if(point!==null)queueAction(action,point);}
});

function lowHealthAlly(self:any,range=280){const dist=(p:any)=>Math.hypot(p.x-self.x,p.y-self.y);return (state?.players||[]).filter((p:any)=>p.hp>0&&dist(p)<=range&&sight(self.x,self.y,p.x,p.y,state.walls||[])).sort((a:any,b:any)=>a.hp/a.maxHp-b.hp/b.maxHp||dist(a)-dist(b))[0]||self;}
function supportPoint(self:any,kind:string,point?:Point){if(['healBloom','springWard','pureDew'].includes(kind)){const range=280+(kind==='pureDew'?(extraEvolutionMods(self,kind).reach||0):0);return point?(state.players.filter((p:any)=>p.hp>0&&Math.hypot(p.x-self.x,p.y-self.y)<=range&&sight(self.x,self.y,p.x,p.y,state.walls||[])).sort((a:any,b:any)=>Math.hypot(a.x-point.x,a.y-point.y)-Math.hypot(b.x-point.x,b.y-point.y))[0]||lowHealthAlly(self,range)):lowHealthAlly(self,range);}if(kind==='bloomField')return point&&Math.hypot(point.x-self.x,point.y-self.y)<=280&&sight(self.x,self.y,point.x,point.y,state.walls||[])?point:lowHealthAlly(self);if(kind==='bloomBurst')return self;return null;}

function partyMemberName(p:any){const index=(state?.players||[]).findIndex((a:any)=>a.id===p.id)+1;return (p.id===id?'自己':p.trialAI?'AI':'P'+index)+' '+(jobs[p.job]?.name||'隊友');}
function renderParty(self:any,boss:any){
 const active=(mode==='multi'||state?.fenrirBossPreview)&&!!state?.party,playing=active&&['playing','passage','explore'].includes(state.phase),lobby=playing&&!!state.partyLobby;
 show('partyLobby',lobby&&$('loadout').hidden);show('partyStrip',playing&&!lobby);show('partyStart',lobby&&id===state.hostId);show('partyLobbyWait',lobby&&id!==state.hostId);
 if(!active){show('rescueAction',false);$<HTMLButtonElement>('restart').disabled=false;return;}
 const names=state.players.map((p:any)=>partyMemberName(p)+(p.disconnected?'（離線）':'')+'・'+partyRole(p.job)+(p.id===state.hostId?'（房主）':''));
 if(lobby){const status=state.lobbyStatus||[];setText('partyLobbyMembers','隊伍 '+state.players.length+'/4 · '+names.map((n:string,i:number)=>n+(status.find((q:any)=>q.id===state.players[i].id)?.ready?' ✓':' 待準備')).join('／'));setText('task','集結中・等待房主');if(state.partyKit){const me=status.find((s:any)=>s.id===id);$('partyReady').textContent=me?.ready?'取消準備':'準備完成';$<HTMLButtonElement>('partyReady').disabled=!me?.allowed;$<HTMLButtonElement>('partyStart').disabled=status.some((q:any)=>!q.ready||!q.online||!q.allowed);show('partySetupControls',state.hostId===id);if($('partySetupControls').dataset.run!==state.runId){$('partySetupControls').dataset.run=state.runId;$<HTMLSelectElement>('partyStage').value=state.lanStageId||state.stage;$<HTMLSelectElement>('partyDifficulty').value=state.difficulty;$<HTMLInputElement>('partySync').checked=!!state.sync;}setText('partyEligibility',status.some((s:any)=>!s.allowed)?'有人尚未解鎖此關卡／難度；LAN進度與單人分開。':'關卡：'+stageInfo().name+' · '+difficultyInfo(state.difficulty).name+(state.sync?' · 同調':''));}}
 const bossTarget=state.players.find((p:any)=>p.id===(boss?.telegraph?.targetId||boss?.targetId));
 const statuses=state.players.map((p:any)=>partyMemberName(p)+' '+(p.disconnected?'離線':p.hp<=0?((p.rescues||0)>=RESCUE_LIMIT?'無法救援':'倒地'):p.rescueCast?'救援中':Math.ceil(p.hp/p.maxHp*100)+'%')).join('・');
 setText('partyStrip',lanConnecting?'重新連線中… · '+statuses:statuses+(state.linkCounts?' · 合作 '+Object.values(state.linkCounts).map(Number).reduce((n,v)=>n+v,0):''));
 if(boss&&bossTarget){setText('bossBar',$('bossBar').textContent+' · '+(boss.telegraph?'鎖定':'仇恨')+' '+partyMemberName(bossTarget)+(boss.tauntUntil>state.time?'（嘲諷）':''));const max=Math.max(1,...Object.values(boss.threat||{}).map(Number));setText('teamHealth',statuses+'｜首領仇恨：'+state.players.map((p:any)=>partyMemberName(p)+' '+Math.round(100*(boss.threat?.[p.id]||0)/max)+'%').join('／'));}
 else if(playing)setText('teamHealth',statuses);
 const target=self?rescueCandidate(state,self):null,cast=self?.rescueCast,showRescue=playing&&!lobby&&!!self?.hp&&(!!target||!!cast);show('rescueAction',showRescue);
 if(showRescue)setText('rescueAction',cast?'救援 '+Math.max(0,cast.remaining).toFixed(1)+'s（取消）':'✚ 救援隊友 · V');
 if(playing&&!lobby&&self?.hp<=0)setText('task',(self.rescues||0)>=RESCUE_LIMIT?'已達本次救援上限 · 觀戰中':'你已倒地 · 等待隊友救援');
 else if(playing&&!lobby&&cast)setText('task','援救進度 '+(RESCUE_SECONDS-cast.remaining).toFixed(1)+' / '+RESCUE_SECONDS+' 秒 · 不要移動或受傷');
 $<HTMLButtonElement>('restart').disabled=id!==state.hostId;if(id!==state.hostId&&['won','lost'].includes(state.phase))setText('restart','等待房主重新集結');
}
$('partyStart').onclick=()=>{if(mode==='multi'&&state?.partyLobby&&state.hostId===id)send({type:'startParty'})};
$('rescueAction').onclick=()=>{const p=state?.players.find((q:any)=>q.id===id);if(p&&readyAction('revive',p))queueAction('revive')};
function feed(t:number,dt:number){
 if (!state||!mode||mode==='camp')return;
 syncRiceDialogue();
 const self=state.players.find((p:any)=>p.id===id);syncRiceMenu(self);
 const roomKey=mode==='solo'?state.room:state.partyKit?state.runId+':'+(state.graph?.current||state.wave)+':'+state.phase:state.wave;if(inputRoom!==roomKey){if(inputRoom!==null){actions.reset();contacts.reset();basicPress=null;basicEvents=[];reflectBufferedInputs();}inputRoom=roomKey;if(self)movementHeading={x:Math.cos(self.facing||0),y:Math.sin(self.facing||0)};aim=null;}
 if(self&&$('riceMenu').hidden&&!state.specialQuest?.dialogue&&!state.partyLobby&&$('hudDetails').hidden&&$('loadout').hidden&&$('characterStatsPanel').hidden&&$('settingsPanel').hidden&&$('runeJournal').hidden&&$('runeMechanismPanel').hidden&&$('routePanel').hidden&&(state.phase==='playing'||state.phase==='passage'||state.phase==='explore')){const dx=stick.x+Number(keys.has('KeyD')||keys.has('ArrowRight'))-Number(keys.has('KeyA')||keys.has('ArrowLeft')),dy=stick.y+Number(keys.has('KeyS')||keys.has('ArrowDown'))-Number(keys.has('KeyW')||keys.has('ArrowUp')),n=Math.max(1,Math.hypot(dx,dy));
 movementHeading=headingVector(dx,dy,movementHeading);
 const directional=controlPrefs.attackMode==='direction';
 if(contacts.aim||actions.hasPriority()||!canInteract('attack')||self.disconnected||self.fenrirFrozen>0||self.amberFrozen>0||self.wardenBind>0)cancelBasicHold();
 if(self.fenrirFrozen>0)actions.reset();
 let q=actions.take(action=>readyAction(action,self)&&(action!=='attack'||!contacts.aim)),autoTarget:any=null;
 const chargeBusy=chargeEnabled()&&(basicPress||heldAttack||keys.has('Space')||basicEvents.length>0||!!self.basicCharge);
 if(!q&&!actions.hasPriority()&&!contacts.aim&&!self.rescueCast&&!chargeEnabled()&&(heldAttack||keys.has('Space'))&&readyAction('attack',self)&&(mode==='solo'||t-autoLastSentAt>140)){q={action:'attack',point:undefined};autoLastSentAt=t;}
 // Manual actions (including dodge, held attack, skill aim and rescue) take
 // precedence. A generated auto action is never buffered into another room.
 if(!q&&!chargeBusy&&controlPrefs.autoAttack&&!contacts.aim&&!actions.hasPriority()&&readyAction('attack',self)&&(mode==='solo'||t-autoLastSentAt>140)){
  autoTarget=autoBasicTarget(state,self,directional?movementHeading:null);
  if(autoTarget){q={action:'attack',point:undefined};autoLastSentAt=t;}
 }
 const kind=q?skillAtSlot(self,skillActions.indexOf(q.action))?.kind:'';
 target=directional?null:autoTarget||chooseCombatTarget(state.enemies,self,state.walls||[],aim);
 const a=target||aim||{x:self.x+movementHeading.x*100,y:self.y+movementHeading.y*100};
 const direct=combatDirection(self,movementHeading,kind,q?.action,directional,q?.point);
 const support=self.job==='flower'?supportPoint(self,kind,direct||q?.point):null;
 const point=support||direct||(q?.point?explicitAimPoint(self,kind,q.point):kind==='dreamDeploy'?{x:self.x+movementHeading.x*145,y:self.y+movementHeading.y*145}:a);
 const input={dx:dx/n,dy:dy/n,aimX:point.x,aimY:point.y,...(direct&&(!support||kind==='bloomField'&&support===direct)?{dirX:direct.dirX,dirY:direct.dirY,dirDistance:direct.dirDistance}:{})};
 if(mode==='solo'){if(state.fenrirIntro){actions.reset();basicEvents.splice(0);clearPlayerInput(state,id);}if(checkpointConflict){stopMovement();return;}const remaining=state.phase==='playing'?readyUntil-performance.now():0;show('ready',remaining>0);if(remaining>0){$('ready').textContent='準備出發 · '+Math.ceil(remaining/1000)+(state.variation?' · '+(CONTRACTS[state.variation.contract]?.name||''):'');actions.reset();}else{for(const a of basicEvents.splice(0))setInput(state,id,{...input,action:a});setInput(state,id,{...input,action:q?.action});if($('loadout').hidden&&!document.hidden)for(const delta of simulationSlices(dt))step(state,delta);if(!state.training&&runOwner){const key=state.phase+':'+state.wave+':'+(state.graph?.current||state.room?.name||'')+':'+!!state.detour;if(key!==lastCheckpointRoom){lastCheckpointRoom=key;saveProfile(self,true);}}}}
 else if (q||basicEvents.length||t-previousInput>45){for(const a of basicEvents.splice(0))send({type:'input',...input,action:a});send({type:'input',...input,action:q?.action});previousInput=t;}
 }
 reflectBufferedInputs();soundTick();if(t-previousHud<quality.hudMs)return;previousHud=t;show('autoAttackQuick',!!self&&self.hp>0&&state.phase==='playing'&&!state.partyLobby&&readyUntil<=performance.now());show('runeQuick',!state.combatFocus&&(mode==='solo'||state.partyKit)&&(state.phase==='passage'||state.phase==='explore')&&!!(state.graph||state.room?.puzzle));saveProfile(self);if(!$('loadout').hidden)renderLoadout();if(!$('characterStatsPanel').hidden)renderStatsPanel();
 const contract=CONTRACTS[state.variation?.contract],runPerk=RUN_PERKS[state.variation?.perk];setText('wave',String(endgameRounds(state.endgameMode)>0?ENDGAME_MODES[state.endgameMode]+' · '+state.wave+'/'+endgameRounds(state.endgameMode):state.endgameMode==='abyss'?'無盡深淵 · 第 '+state.wave+' 層':stageInfo().name+' · '+difficultyInfo(state.difficulty??state.hard).name+' · '+(state.graph?'已清 '+graphProgress(state.graph):state.wave)+'/'+(state.totalWaves||3))+(contract?' · '+contract.name:''));setText('runContract',contract?'契約：'+contract.name+' · '+contract.desc:'');setText('runPerk',runPerk?'遠征刻印：'+runPerk.name+' · '+runPerk.desc:'');const gate=state.portal;const dir=(o:any)=>o&&self?(Math.abs(o.x-self.x)<55?'':o.x<self.x?'←':'→')+(Math.abs(o.y-self.y)<55?'':o.y<self.y?'↑':'↓'):'';const branches=state.portals||[],room=state.room,exploring=state.phase==='explore';
 renderMinimap(self);show('retreat',mode==='solo'&&!state.riceShopPreview&&canRetreat(state,id));show('dungeonInfo',mode==='solo');setText('dungeonInfo',String(room?'房間 '+state.rooms.length+' · '+room.name:'地城入口'));
 setText('task',String(branches.length?'岔路：'+branches.map((b:any)=>dir(b)+dungeonRoutes[b.route].name).join('／'):room?.type==='corridor'?corridorHint(state):gate?'✓ '+(gate.kind==='victory'?'通關出口':gate.kind==='corridor'?'進入回廊':gate.kind==='return'?'返回原路':gate.kind==='endgame'?'下一挑戰':'下一間入口')+' '+dir(gate)+(state.chest&&!state.chest.opened?'（仍可找秘藏）':''):exploring?(room.type==='trap'&&!mechanismReady(room)?'解除封印 '+mechanismSealCount(room)+'/2 '+dir(room.seals.find((s:any)=>!s.lit))+' · 閃避機關':'靠近'+(room.type==='sanctuary'?room.name:'寶箱')+' '+dir(room.object)+(room.type==='trap'?' · 閃避機關':'') ):state.chest&&!state.chest.opened?'秘藏：'+((state.chest.x<480?'西側':'東側')+dir(state.chest))+'，靠近開啟':state.wave===(state.totalWaves||3)?(state.rescue&&!state.rescue.freed?(state.rescue.job==='flower'?'拯救森羅花神的故鄉 · ':'救援月影貓靈 · '):'首領：')+stageInfo().boss:'清除魔物 '+state.enemies.length+' 隻'));
 if(state.discovery){const d=state.discovery,def=discoveries[d.kind];setText('task',d.revealed?'可選奇遇：'+def.name+' '+dir(d)+' · 或繼續前進':def.hint+' · 靠近探查或前往出口');}
 else if(room?.objective){setText('task',objectiveText(state)+(state.phase==='explore'?' · 可返回主線':''));}
 else if(room?.type==='discovery'&&room.graphEvent){setText('task',room.claimed?(room.notice||'奇遇完成')+' · 可返回':room.patrol?.engaged?'擊退巡邏守衛 · 不計主關通關':(room.notice||'探索奇遇')+' · 可返回');}
 else if(room?.type==='discovery'){setText('task',room.claimed?(room.notice||'奇遇完成')+' · 返回原路':room.event==='secret'?(room.notice||'停留閱讀石碑 · 古文圖鑑') :'靠近並停留選擇 · 可直接返回');}
 else if(room?.type==='hiddenGuardian')setText('task','隱藏首領：古印守衛');
 else if(room?.type==='sanctuary'&&room.training&&!room.claimed)setText('task','靠近取得 '+room.name+' · '+RUN_PERKS[room.training]?.name);
 if(state.endgameMode){setText('task',gate?(gate.kind==='victory'?'連戰完成，前往出口':'前往下一挑戰')+' '+dir(gate):'擊敗 '+(state.enemies.some((e:any)=>e.kind==='boss')?stageInfo().boss:state.enemies.length+' 隻魔物'));}
 show('runeBattle',!state.combatFocus);setText('graphLegend',state.combatFocus?'金色＝目前位置　綠色＝已清除　灰色＝未探索':'金色＝目前位置　綠色＝已清除　灰色＝未探索｜金線＝鎖門　紫色虛線＝隱藏捷徑　◇＝精靈機關');if(state.phase==='retreated')setText('task','已結束遠征');
 if(state.graph&&!state.detour&&!state.discovery&&['explore','passage'].includes(state.phase)){
   const m=state.graph,props=graphRunes(),tablet=props.find((o:any)=>o.kind==='tablet'),nearLock=graphGates().find((o:any)=>o.locked&&self&&Math.hypot(o.x-self.x,o.y-self.y)<95);
   if(m.entryGuard?.blocked)setText('task','入口保護 · 鬆開搖桿並離開門邊，再返回');
   else if(room?.graphEvent){/* preserve event-specific instruction */}
   else if(tablet)setText('task',tablet.label+' '+dir(tablet)+' · 靠近停留閱讀'+(room?.type==='corridor'?' ｜ '+corridorHint(state):''));
   else if(nearLock||props.some((o:any)=>o.kind==='mechanism'))setText('task',m.runeVault.seen&&m.runeLexicon?(m.runeVault.notice||'靠近精靈機關 · 調查解謎'):'精靈密庫 · 回廊古籍 → 第二魔物廳石碑 → 返回精靈機關');
   else if(m.eventClue)setText('task','微弱鈴聲 '+dir(m.eventClue)+' · 可停留探查');
   else if(m.crack)setText('task','密庫裂縫 '+dir(m.crack)+' · 靠近停留探查');
   else if(room?.type==='corridor')setText('task',corridorHint(state));
   else if((room?.type==='treasure'||room?.type==='trap')&&room.claimed)setText('task','秘藏已領取 · 可返回原路');
   else if(room?.type==='sanctuary'&&room.claimed)setText('task','祝福已取得 · 可返回原路');
   else if((room?.type==='sanctuary'||room?.type==='treasure'||room?.type==='trap')&&!room.claimed){/* keep original collection guidance */}
   else if(state.portal?.kind==='victory')setText('task','✓ 通關出口 '+dir(state.portal)+' · 仍可返回探索');
   else setText('task','探索 '+m.nodes[m.current].name+' · '+graphGates().map((q:any)=>dir(q)+(q.locked?'鎖門':q.secret?'捷徑':q.label.startsWith('返回')?'返回':q.label.startsWith('探索')?'支線':'前進')).join('／'));
  }
  const legend=$('doorLegend');show('doorLegend',branches.length>0);if(branches.length){const sig=branches.map((b:any)=>b.route+':'+dir(b)).join('|');if(legend.dataset.sig!==sig){legend.dataset.sig=sig;legend.replaceChildren(...branches.map((b:any)=>{const o=dungeonRoutes[b.route];const e=document.createElement('span');e.style.borderColor='#'+o.color.toString(16).padStart(6,'0');e.textContent=dir(b)+' '+o.name+'｜'+o.desc+(b.training?'＋'+RUN_PERKS[b.training]?.name:'');return e;}));}}
 const tactic=state.enemies?.find((e:any)=>e.hp>0&&e.tactic==='healer')||state.enemies?.find((e:any)=>e.hp>0&&e.tactic==='summoner')||state.enemies?.find((e:any)=>e.hp>0&&e.tactic==='protector');if(tactic&&state.phase==='playing'&&!state.enemies.some((e:any)=>e.kind==='boss'))setText('task',tactic.tactic==='healer'?'優先擊倒治癒者':tactic.tactic==='summoner'?'打斷召喚者的施法':'擊倒護衛或破甲');
 const escort=state.escort;if(escort&&!escort.completed&&!state.detour&&state.phase!=='playing'){
  const next=escortNextRoom(state),gate=graphGates().find((q:any)=>q.to===next);
  if(escort.waiting)setText('task','護送旅人 · 等待旅人跟上再穿越門');
  else if(escort.safe&&state.graph.current===escort.target)setText('task','護送旅人 · '+dir(escort.safe)+' 安全撤離點 · 兩人一起抵達');
  else setText('task','護送旅人 · '+dir(gate)+' 前往 '+(state.graph.nodes[escort.target]?.name||'安全房間'));
 }else if(escort&&!escort.completed&&state.detour&&state.phase!=='playing')setText('task','旅人在主路等候 · 返回後繼續護送');
 const boss=state.enemies?.find((e:any)=>e.kind==='boss');if(state.fenrirBossPreview)setText('task',fenrirBossHidden(boss)?'連環踏碎 · 無法攻擊':boss?.fenrirForm==='wolf'?'頭部可受傷 · 雙防 +50%':boss?.fenrirForm==='transform'?'芬里爾正在獸化':'第一階段 · 擊敗孤狼');const mushroomPack=(state.enemies||[]).filter((e:any)=>e.mushroomChild&&e.hp>0),packHp=mushroomPack.length?mushroomPack.reduce((n:number,e:any)=>n+e.hp,0):0,packMax=mushroomPack.length?2*mushroomPack[0].maxHp:1;if(escort&&!escort.completed&&!state.detour&&state.phase==='playing'&&!boss?.ritual)setText('task','護送旅人 · 清除魔物 '+state.enemies.length+' 隻');if(boss?.ritual){const n=state.enemies.filter((e:any)=>boss.ritual.ids.includes(e.id)&&e.hp>0).length;setText('task',boss.ritual.type==='channel'?'打破雙核心 · '+Math.ceil(boss.ritual.remaining)+(boss.ritual.heal?' 秒內阻止治癒':' 秒內阻止環震'):'護盾核心 '+n+'/2 · 擊破解除');}show('bossBar',!!boss);if(mushroomPack.length)setText('bossBar','腐蕈王分身 '+mushroomPack.length+'/2 · '+Math.ceil(packHp/packMax*100)+'%');else if(boss)setText('bossBar',String((boss.secretGuardian?'古印守衛':stageInfo().boss)+' '+Math.ceil(boss.hp/boss.maxHp*100)+'%'+(boss.ritual?(boss.ritual.type==='channel'?' · 中斷儀式':' · 封印護盾'):boss.phase3?(state.stage==='rose'?' · 黑薔薇終焉':' · 深淵解放'):boss.phase2?' · 覺醒':'')+(boss.recovery>0&&!boss.ritual&&!boss.awakenTime?' · 破綻 +15%':'')));if(boss?.amberCocoon){const c=boss.amberCocoon;setText('task','擊碎聖繭 · '+c.hp+'/'+c.maxHp+' · '+c.remaining.toFixed(1)+' 秒');setText('bossBar',$('bossBar').textContent+' · 聖繭 '+Math.ceil(c.hp/c.maxHp*100)+'%');}setText('potionCount','×'+(self?.potions??0));const potion=$('potion'),potionLabel='補血藥水，剩餘 '+(self?.potions??0)+' 瓶'+((self?.potions??0)<=0?'，已用完':self?.hp>=self?.maxHp?'，生命已滿':'');if(potion.getAttribute('aria-label')!==potionLabel)potion.setAttribute('aria-label',potionLabel);const potionTitle=potionLabel+'（H）';if(potion.title!==potionTitle)potion.title=potionTitle;setText('health',String('HP '+Math.ceil(self?.hp??0)+'/'+(self?.maxHp??0)));setText('mana',String('MP '+Math.floor(self?.mp??0)+'/'+(self?.maxMp??0)));styleWidth('hpFill',Math.max(0,Math.min(100,(self?.hp||0)/(self?.maxHp||1)*100))+'%');styleWidth('mpFill',Math.max(0,Math.min(100,(self?.mp||0)/(self?.maxMp||1)*100))+'%');setText('party',String(mode==='multi'?state.players.length+' 人在線':specName(self||{job,profile:{}})));show('teamHealth',mode==='multi'&&state.players.length>1);if(mode==='multi'&&state.players.length>1)setText('teamHealth','隊友 HP · '+state.players.filter((p:any)=>p.id!==id).map((p:any)=>(jobs[p.job]?.name||'隊友')+' '+Math.ceil(100*p.hp/p.maxHp)+'%').join(' · '));
 show('summonMeter',self?.job==='summoner');if(self?.job==='summoner'){const pack=summonActors(self),boost=Math.max(0,...pack.map(s=>s.boost||0));setText('summonCount',boost>0?'共鳴 '+boost.toFixed(1)+'s':'召喚 '+pack.length+'/2');styleWidth('summonFill',pack.length*50+'%');setText('summonDetails',pack.length?pack.map(s=>SUMMONS[s.summonKind].name+' HP '+Math.ceil(s.hp/s.maxHp*100)+'%').join(' · '):'召喚獸尚未上場');}show('summonDetails',self?.job==='summoner');
 show('foxMeter',self?.job==='fox'||self?.job==='fenrir');if(self?.job==='fenrir'){const active=self.fenrirForm>0;setText('foxPower',active?'獸化 '+self.fenrirForm.toFixed(1)+'s':'獵意 '+Math.floor(self.fenrirPower||0)+'/100');styleWidth('foxFill',(active?self.fenrirForm/self.fenrirFormMax*100:self.fenrirPower||0)+'%');$('foxMeter').classList.toggle('released',active);}if(self?.job==='fox'){const active=self.foxRelease>0;setText('foxPower',active?'解放 '+self.foxRelease.toFixed(1)+'s':'妖力 '+Math.floor(self.foxPower||0)+'/100');styleWidth('foxFill',(active?Math.min(100,self.foxRelease/12*100):self.foxPower||0)+'%');$('foxMeter').classList.toggle('released',active);}
 setText('hudQuickStats',self?'Lv. '+(self.profile?.level??1)+' · 藥水 ×'+(self.potions??0):'');
 setText('level',String(self?.profile?'Lv. '+self.profile.level+' · XP '+self.profile.xp+'/'+xpNeed(self.profile.level):''));setText('loot',String(self?.lastLoot?'獲得 '+self.lastLoot:''));setText('cardLoot',String(self?.lastCard?'獲得卡片 '+self.lastCard:''));setText('boons',String(state.route?.length?'探索路線：'+state.route.join('／'):''));
 const blessings=$('activeBlessings'),b=self?.boons||{},buffs=[['altar',b.damage>0?'傷害 +'+Math.round(b.damage*100)+'%':''],['hunter',b.crit>0?'暴擊率 +'+Math.round(b.crit*100)+'%':''],['ward',b.defense>0?'承傷 −'+Math.round(b.defense*100)+'%':''],['flame',b.cooldown>0?'冷卻 −'+Math.round(b.cooldown*100)+'% · MP/秒 +'+b.regen:'']].filter((v)=>v[1]);
 show('activeBlessings',buffs.length>0);const bsig=buffs.map(v=>v.join(':')).join('|');if(blessings.dataset.sig!==bsig){blessings.dataset.sig=bsig;blessings.replaceChildren(...buffs.map(([key,desc])=>{const row=document.createElement('div'),img=document.createElement('img'),copy=document.createElement('div'),name=document.createElement('b'),detail=document.createElement('small');row.className='activeBoon';img.src='/art/battle/blessing-'+key+'.webp';img.alt='';name.textContent=dungeonRoutes[key].name;detail.textContent=desc;copy.append(name,detail);row.append(img,copy);return row;}));}
 if(state.specialQuest){
  setText('wave','旅途奇遇 · 第 '+state.specialQuest.room+'/3 間 · '+state.room.name);setText('task',riceTask(state));
  const v=state.specialQuest.vehicle;if(v){show('bossBar',true);setText('bossBar','胖卡 HP '+Math.ceil(v.hp)+'/'+v.maxHp);$('bossBar').style.setProperty('--boss-hp',Math.max(0,v.hp/v.maxHp*100)+'%');}
 }
 if(state.training){
  const tr=trainingSummary(state),scenario=TRAINING_SCENARIOS[state.training.scenario];
  setText('wave','訓練場 · '+scenario.name);if(!boss?.ritual)setText('task',scenario.hint);
  setText('trainingDamage','DPS '+tr.dps.toFixed(1)+' · 傷害 '+Math.round(tr.totalDamage)+' · 暴擊 '+tr.critRate.toFixed(1)+'%');setText('trainingBest',state.training.runeTrial?'符文試用・不計入最高DPS':bestTrainingLabel(lastTrainingBest)+(tr.seconds<TRAINING_BEST_MIN_SECONDS&&state.phase==='playing'?' · '+Math.max(0,Math.ceil(TRAINING_BEST_MIN_SECONDS-tr.seconds))+' 秒後列入':''));
  setText('trainingHealing','技能＋追加 '+tr.skillShare.toFixed(0)+'% · 非藥水治療 '+Math.round(tr.skillHealing)+' · 藥水 '+Math.round(tr.potionHealing));
 }
 const archivedRun=mode==='solo'&&isSuspendedJob(self?.job);show('restart',!archivedRun);const next=mode==='solo'&&!archivedRun?nextStoryStage(state,self):null;show('nextStage',!!next);show('nextStageHint',!!next);const nextButton=$<HTMLButtonElement>('nextStage');nextButton.disabled=!!next?.reason;if(next){setText('nextStage','前往'+next.stage.name+' · '+difficultyInfo(next.difficulty).name);setText('nextStageHint',next.reason?'🔒 '+next.reason+'，返回營地可改選難度。':'保留 HP、MP、藥水及難度；地圖祝福在接關時重置。');}setText('restart',String(mode==='multi'?'重新開始（全隊）':state.phase==='retreated'?'再次遠征':'再試一次'));const ended=state.phase==='won'||state.phase==='lost'||state.phase==='retreated',choosing=state.phase==='choice';
 if(ended&&$('result').hidden){stopMovement();show('hudDetails',false);$('hudMore').setAttribute('aria-expanded','false');audioScene(false,state.stage);}show('result',ended);renderParty(self,boss);
 show('routePanel',false);
 if(state.iceMobPreview)setText('task','清除小怪 · 剩餘 '+state.enemies.length+' 隻（獨立測試）');
 const summonerPact=mode==='solo'&&state.phase==='won'&&!!self?.newUnlocks?.summoner;show('chooseSummoner',summonerPact);show('summonerPact',summonerPact);const flowerPact=mode==='solo'&&state.phase==='won'&&!!self?.newUnlocks?.flower;show('chooseFlower',flowerPact);show('flowerPact',flowerPact);const catPact=mode==='solo'&&state.phase==='won'&&!!self?.newUnlocks?.cat;show('chooseCat',catPact);show('catPact',catPact);const foxPact=mode==='solo'&&state.phase==='won'&&!!self?.newUnlocks?.fox;show('chooseFox',foxPact);show('foxPact',foxPact);setText('resultText',String(state.phase==='won'?(endgameRounds(state.endgameMode)>0?ENDGAME_MODES[state.endgameMode]+'完成！':summonerPact?'第三章通關・夢貘御靈召喚師加入！':flowerPact?(state.combatFocus?'森羅花境通關・森羅花神加入！':'森羅花神的故鄉已拯救！'):catPact?(state.combatFocus?'鎖月幽牢通關・月影貓靈加入！':'月影貓靈已救出！'):foxPact?'九尾狐認可了你的實力，狐火之約已締結！':state.stage==='astral'?'第二章・異界深處已通關！':state.stage==='bloom'?'森羅花境・花之故鄉已甦醒！':state.stage==='rose'?'第三章・花境復甦已通關！':stageInfo().boss+'已擊退！'):state.phase==='retreated'?'已安全撤離 · 戰利品保留':'此次遠征結束'));
 if(state.specialQuest&&ended){setText('resultText',state.phase==='won'?'迷途的飯香・任務完成！':state.specialQuest.failure||'奇遇結束');show('nextStage',false);show('nextStageHint',false);show('resultGear',false);setText('restart',state.phase==='lost'&&state.specialQuest.room===3?'重試護送':'再次奇遇');}
 if(state.iceMobPreview&&ended){setText('resultText',state.phase==='won'?'小怪測試完成！':'小怪測試結束');show('nextStage',false);show('nextStageHint',false);show('resultGear',false);setText('restart','再次測試');}
 if(state.fenrirBossPreview&&ended){if(isFenrirOfficial(state)&&state.fenrirPactPending&&!state.fenrirPactPrompted){state.fenrirPactPrompted=true;if(fenrirPactPending(readRoster()))showFenrirPact(job);}setText('resultText',state.phase==='won'?'芬里爾挑戰成功！':'芬里爾挑戰結束');setText('restart',state.lanFenrir&&id!==state.hostId?'等待房主重新集結':'再次挑戰');show('nextStage',!!next&&isFenrirOfficial(state));show('nextStageHint',!!next&&isFenrirOfficial(state));show('resultGear',false);}
 if(state.training&&ended){const tr=trainingSummary(state);setText('resultText',state.phase==='won'?'訓練完成':'訓練結束');setText('restart','再訓練一次');show('nextStage',false);show('nextStageHint',false);show('resultGear',false);}
 const status=combatHudStatus(self,state);setText('hudStatus',boss?shortCombatStatus(status,2):status.map(v=>v.short).join(' · ')||'無特殊狀態');setText('hudStatusFull',status.map(v=>v.full).join(' · ')||'無特殊狀態');$('hudStatus').title=$('hudStatusFull').textContent||'';const bossSummary=bossHudSummary(boss,boss?.secretGuardian?'古印守衛':stageInfo().boss,dangerVisible(controlPrefs));const bossText=boss?.fenrirBoss&&bossSummary?bossSummary.full:boss?($('bossBar').textContent||'')+(bossSummary?.action?' · '+bossSummary.action:''):'';if(bossSummary&&!mushroomPack.length){setText('bossBar',bossSummary.compact);if(bossSummary.action&&!boss?.ritual&&!boss?.amberCocoon&&state.phase==='playing'&&!state.training)setText('task',bossSummary.action);}setText('hudBossFull',bossText);show('hudBossFull',!!boss);$('bossBar').title=bossText;$('bossBar').style.setProperty('--boss-hp',(mushroomPack.length?Math.max(0,Math.min(100,packHp/packMax*100)):boss?Math.max(0,Math.min(100,boss.hp/Math.max(1,boss.maxHp)*100)):0)+'%');
 if(boss?.c7Physical)setText('task',boss.c7Physical.pattern+(boss.c7Physical.kind==='gate'?'・倒數 '+(3-boss.c7Physical.part):'')+'・'+(boss.c7Physical.total-boss.c7Physical.elapsed).toFixed(1)+'s');else if(boss?.c7Guard)setText('task',boss.c7Guard.pattern+'・側背可攻擊');else if(boss?.c7Field)setText('task',boss.c7Field.pattern+'・'+(boss.c7Field.total-boss.c7Field.elapsed).toFixed(1)+'s');else if(boss?.c5Shield)setText('task',(boss.c5Shield.pattern||'黃金封棺')+' · '+boss.c5Shield.hp+'/'+boss.c5Shield.maxHp+' · '+boss.c5Shield.left.toFixed(1)+'s');else if(boss?.c5Transform>0)setText('task',chapterSevenStage(state.stage)?'阿斯特拉・天穹神機型態變化':chapterSixStage(state.stage)?'利維坦・巨龍型態變化':'永晝神翼・型態變化');else if(boss?.c5Resist?.left>0)setText('task',boss.c5Resist.type==='physical'?'日曜護體・抗物理':'日曜護體・抗魔法');else if(boss?.c4Armor)setText('task','擊破霜岩重甲 · '+boss.c4Armor.hp+'/'+boss.c4Armor.maxHp+' · '+boss.c4Armor.remaining.toFixed(1)+'s');else if(boss?.iceCover&&chapter4Boss(state.stage,boss))setText('task','玄冰橫掃 · 躲到冰塊後方');
 if(state.stage==='magnetcave'&&boss?.c8Polarity){const twins=state.enemies.filter((v:any)=>v.c8Polarity&&v.hp>0),total=boss.c8TotalHp||twins.reduce((n:number,v:any)=>n+v.maxHp,0),hp=twins.reduce((n:number,v:any)=>n+v.hp,0),summary='磁晶雙子 '+Math.ceil(hp/total*100)+'% · '+twins.map((v:any)=>(v.c8Polarity===1?'＋':'−')+Math.ceil(v.hp/v.maxHp*100)+'%').join(' / ');setText('bossBar','磁晶雙子 '+Math.ceil(hp/total*100)+'% · '+twins.length+'/2');setText('hudBossFull',summary);$('bossBar').style.setProperty('--boss-hp',Math.max(0,hp/total*100)+'%');}
 if(state.specialQuest){setText('task',riceTask(state));const v=state.specialQuest.vehicle;if(v){show('bossBar',true);$('bossBar').style.setProperty('--boss-hp',Math.max(0,v.hp/v.maxHp*100)+'%');setText('bossBar','胖卡 HP '+Math.ceil(v.hp)+'/'+v.maxHp);}}
 setText('hudTaskFull',$('task').textContent||'');setText('hudWaveFull',$('wave').textContent||'');$('task').title=$('task').textContent||'';$('wave').title=$('wave').textContent||'';show('hudTrainingHelp',!!state.training);
 if(ended){setText('leave','返回');renderResultReport(self,!!next&&!next.reason);}
 const preferredComboTarget=controlPrefs.attackMode==='direction'?null:target?.id;
 const comboHints=self?.job==='warrior'?warriorComboHints(self,state,preferredComboTarget):self?.job==='mage'?mageComboHints(self,state,preferredComboTarget):classComboHints(self,state,preferredComboTarget);
 for(const [kind,hint] of Object.entries(fenrirComboHints(self,state,preferredComboTarget))){const old=comboHints[kind];if(old&&old.targetId===hint.targetId)hint.also.push(old.name,...old.also);comboHints[kind]=hint;}
 actionButtons.forEach(b=>{const action=b.dataset.action!,i=skillActions.indexOf(action),cd=self?.cooldowns?.[action]??0,activeJob=self?.job||job,runtime=i>=0&&self?skillRuntime(state,self,i):null,cost=i>=0?(runtime?.cost??skills[activeJob][i].cost):0;if(b.disabled)b.disabled=false;const unavailable=String(!self||!canBufferAction(action,self));if(b.getAttribute('aria-disabled')!==unavailable)b.setAttribute('aria-disabled',unavailable);if(i>=0){const skill=self?skillAtSlot(self,i):skills[activeJob][i];if(skill.kind==='foxClone')b.dataset.skillName=(runtime?.fold?.left>0||runtime?.fold?.returning)?'狐影歸返':runtime?.evo?.name||skill.name;else if(self?.classKit&&SUMMONS[skill.kind])b.dataset.skillName=summonActors(self).some((q:any)=>q.summonKind===skill.kind)?({summonWolf:'狼・突襲',summonBird:'鳥・貫穿羽刃',summonGolem:'樹靈・震地'} as Record<string,string>)[skill.kind]:runtime?.evo?.name||skill.name;else b.dataset.skillName=activeJob==='fenrir'&&self?.fenrirForm>0&&FENRIR_WOLF_NAMES[skill.kind]?FENRIR_WOLF_NAMES[skill.kind]:runtime?.evo?.name||skill.name;
    updateSkillButton(b,skillButtonState({skill,player:self,index:i,cost,powerCost:runtime?.powerCost,fold:runtime?.fold,cooldown:cd,summonAvailable:summonReady(self,skill.kind)&&kitActionReady(self,skill.kind)}),comboHints[skill.kind]);}else if(action==='attack'){const label=b.querySelector('small')!;const elapsed=Number(self?.basicCharge?.elapsed||0);const tier=chargeTier(elapsed);b.classList.toggle('basicCharging',!!self?.basicCharge);b.dataset.chargeTier=String(tier);b.dataset.chargeJob=activeJob;b.style.setProperty('--basic-charge-angle',Math.min(elapsed,2)*180+'deg');label.textContent=self?.basicCharge?(tier===2?'二段就緒':tier===1?'一段 · '+elapsed.toFixed(1)+'s':elapsed.toFixed(1)+'s'):activeJob==='flower'&&self?.flowerChargeReadyAt>state.time?'花露 '+(self.flowerChargeReadyAt-state.time).toFixed(1)+'s':activeJob==='mage'&&self?.mageChargeReadyAt>state.time?'蓄力 '+(self.mageChargeReadyAt-state.time).toFixed(1)+'s':self?.cast?'準備中':self?.chargeBat?'夢靈 '+Math.max(0,self.chargeBat.until-state.time).toFixed(1)+'s':activeJob==='fox'&&self?.foxDecoyReadyAt>state.time?'幻影 '+(self.foxDecoyReadyAt-state.time).toFixed(1)+'s':controlPrefs.autoAttack?'AUTO':basicChargeJob(activeJob)&&chargeEnabled()?'長按蓄力':'Space';}else if(action==='dash'){const label=b.querySelector('small')!;label.textContent=self?.dodge?'滑步中':cd>.035?cd.toFixed(1)+'s':'Shift';}});
}
let reportSignature='';
function renderResultReport(p:any,hasNext:boolean){
 const record=isSuspendedJob(p?.job)?'此角色暫停開放；既有進度保留，請返回遠征準備。':state.endgameMode==='abyss'?'深淵最高 '+(p?.profile?.endgame?.abyssBest||0)+' 層':state.endgameMode==='rush'?'十王連戰最高 '+(p?.profile?.endgame?.rushBest||0)+'/'+RUSH_ROUNDS:state.endgameMode==='bloomRush'?'花境五王最高 '+(p?.profile?.endgame?.bloomBest||0)+'/'+BLOOM_RUSH_ROUNDS:state.hiddenPromotion?'隱藏轉職已解鎖！':'';
 const report=resultReport({phase:state.phase,profile:p?.profile,stageName:stageInfo().name,difficultyName:difficultyInfo(state.difficulty??state.hard).name,modeName:state.endgameMode?ENDGAME_MODES[state.endgameMode]:'',time:state.time,progress:state.graph?graphProgress(state.graph)+'/'+state.totalWaves:'',route:state.route||[],record,training:state.training?trainingSummary(state):null,best:state.training?(state.training.runeTrial?'符文試用・不計入最高DPS':bestTrainingLabel(lastTrainingBest)):'',bossTrial:!!state.fenrirBossPreview,officialBoss:isFenrirOfficial(state),lanBoss:!!state.lanFenrir,lanCredited:state.lanFenrirClearIds?.includes(p?.id),earnedXP:state.fenrirEarnedXP||0,mobTrial:!!state.iceMobPreview,specialQuest:state.specialQuest});
 const trial=state.fenrirBossPreview?trialSummary(state):null;if(state.fenrirBossPreview&&state.fenrirPactPending)report.notes=unlockedFenrir()?'銀狼之約已締結，芬里爾已解鎖。':'完成首次勝利對話後解鎖芬里爾。';const signature=JSON.stringify(report)+'|'+hasNext+'|'+JSON.stringify(trial);if(signature===reportSignature)return;reportSignature=signature;
 $('result').dataset.outcome=report.outcome;$('result').dataset.next=String(hasNext);
 setText('resultBadge',report.badge);setText('resultKicker',report.kicker);setText('resultStats',report.subtitle);setText('resultNotes',report.notes);show('resultNotes',!!report.notes);
 $('resultMetrics').replaceChildren(...report.metrics.map(([label,value])=>{const tile=document.createElement('div'),name=document.createElement('small'),n=document.createElement('b');name.textContent=label;n.textContent=value;tile.append(name,n);return tile;}));
 let team=document.getElementById('trialPartyReport');if(!team){team=document.createElement('section');team.id='trialPartyReport';$('resultMetrics').after(team);}
 team.hidden=!trial;if(!trial)return;
 const label=(tag:string,text:string)=>{const el=document.createElement(tag);el.textContent=text;return el;};
 const title=label('h3','隊伍實戰統計 · '+(isFenrirOfficial(state)?'單人正式・'+difficultyInfo(state.difficulty).name:state.lanFenrir?'區網真人組隊':trial.mode==='challenge'?'組隊挑戰':'練習模式')+' · 首領 HP '+trial.bossHP.toLocaleString('zh-TW')+(trial.phase1!==null?' · 一階 '+Math.round(trial.phase1)+'s':'')+(trial.phase2!==null?' · 二階 '+Math.round(trial.phase2)+'s':''));
 const rows=trial.players.map((v:any)=>{const card=document.createElement('div');card.className='trialReportCard';card.append(label('b',(v.ai?'AI・':v.id===id?'自己・':'隊友・')+jobs[v.job].name+' Lv.'+v.level),label('span','輸出 '+Math.round(v.damage||0)+'｜治療 '+Math.round(v.healing||0)+'｜承傷 '+Math.round(v.taken||0)+'｜藥水 '+Math.round(v.potion||0)),label('small','普攻 '+(v.basicAttacks||0)+'｜技能 '+(v.skillCasts||0)+'｜追擊鎖定 '+(v.targeted||0)+' · 聯攜：'+(v.links.length?v.links.map((l:any)=>l.name+' ×'+l.count).join('、'):'未觸發')+(v.assists.length?'｜起手：'+v.assists.map((l:any)=>l.name+' ×'+l.count).join('、'):'')));return card;});
 team.replaceChildren(title,...rows,label('p','全隊聯攜：'+(trial.links.length?trial.links.map((v:any)=>v.name+' ×'+v.count).join('、'):'未觸發')+(trial.unassigned?'｜未歸屬持續傷害 '+Math.round(trial.unassigned):'')),label('small',state.lanFenrir?'真人區網通關只記錄 LAN 關卡進度；不發經驗或單人角色解鎖。':'輸出為實際命中 HP 差值；治療為有效治療（不含藥水），承傷為實際首領命中。AI 協助試玩不發放一般角色進度。'));
}

let seed=1018;
function rng(){seed=(Math.imul(seed,1664525)+1013904223)|0;return (seed>>>0)/4294967296;}
function forest(g:Phaser.GameObjects.Graphics,theme='forest',painted=false){
 seed=1018;const marsh=theme==='marsh',ruins=theme==='ruins',temple=theme==='temple';g.clear();
 if(painted){return;}
 g.fillStyle(temple?0x26243d:marsh?0x213b43:ruins?0x343855:0x294a3a).fillRect(0,0,960,640);
 for(let i=0;i<22;i++){g.fillStyle(temple?0x726293:marsh?0x416e6b:ruins?0x626584:0x59734b,.1).fillEllipse(480,320,925-i*21,591-i*16);}
 for(let i=0;i<300;i++){const x=rng()*960,y=rng()*640,r=2+rng()*5;g.fillStyle(i%3===0?0xc8b87c:0x273a2e,.26).fillEllipse(x,y,r*2,r);if(i%23===0)g.lineStyle(1,0xa6a76d,.4).lineBetween(x,y,x+6,y-8);}
 for(let i=0;i<66;i++){
  const edge=i%4,u=rng(),b=rng()*16;const x=edge===0?10+b:edge===1?950-b:960*u;const y=edge===2?10+b:edge===3?630-b:640*u;const s=12+rng()*13;
  g.fillStyle(0x1b2e25,.8).fillEllipse(x,y+12,s*2.6,s*.85);g.fillStyle(0x483d2a).fillRect(x-3,y-19,7,26);g.fillStyle(0x274b37).fillEllipse(x,y-14,s*2.4,s*1.45);g.fillStyle(0x48744b).fillEllipse(x-6,y-21,s*1.9,s*1.27);g.fillStyle(0x77905a,.56).fillEllipse(x-12,y-26,s*.92,s*.52);
 }
 g.lineStyle(2,0xccbe83,.22).strokeEllipse(480,318,485,301);
 if(marsh){for(let k=0;k<22;k++){const x=rng()*960,y=rng()*640;g.fillStyle(0x122f38,.5).fillEllipse(x,y,65+rng()*60,25+rng()*30);g.lineStyle(1,0x79c9c4,.3).strokeEllipse(x,y,54,19);g.fillStyle(0xaac886,.6).fillCircle(x+12,y+2,5);}}
 if(ruins){for(let k=0;k<25;k++){const x=rng()*960,y=rng()*640;g.lineStyle(2,0x8f9cc2,.35).strokeRect(x-22,y-9,44,18);if(k%3===0){g.fillStyle(0x92bde7,.85).fillTriangle(x-9,y+10,x,y-26,x+9,y+10);g.lineStyle(2,0xd4ecff,.7).lineBetween(x,y-26,x,y+10);}}}

 if(temple){g.lineStyle(3,0xb49ad0,.35).strokeCircle(480,320,220).strokeCircle(480,320,178);for(let n=0;n<8;n++){const a=n*Math.PI/4,x=480+Math.cos(a)*230,y=320+Math.sin(a)*230;g.fillStyle(0x40354f).fillRoundedRect(x-16,y-30,32,40,4);g.fillStyle(0xcdb9e6,.75).fillCircle(x,y-24,7);g.lineStyle(2,0xbba5df,.5).strokeCircle(x,y-24,13);}g.fillStyle(0xc8b5db,.3).fillCircle(480,320,39);g.fillStyle(0x26243d,.8).fillCircle(494,312,35);}

}
function drawDungeonRoom(g:Phaser.GameObjects.Graphics,r:any){
 // Preserve the hand-painted floor rather than covering it with a translucent grid.
 const palette:Record<string,number>={sanctuary:0x42675b,treasure:0x65553e,trap:0x4b4161,elite:0x663e3c,curse:0x563552};const c=palette[r.type];
 if(c){g.lineStyle(2,c,.36).strokeRoundedRect(64,64,832,512,24);}
 if(r.type==='corridor'&&r.compact){
  g.fillStyle(0x172e28,.20).fillRoundedRect(320,160,320,365,38);
  g.lineStyle(2,0xa9d0b8,.33).strokeRoundedRect(320,160,320,365,38);
  g.lineStyle(2,0xe1d8a4,.43).lineBetween(340,320,620,320);
  for(let x=370;x<620;x+=55)g.fillStyle(0xc3d4b2,.32).fillCircle(x,320,3);
 }
 if(r.type==='sanctuary'){
  const colors:Record<string,number>={spring:0x92dcd5,altar:0xe7b776,hunter:0xb7d99a,ward:0xa1c6e5,flame:0xc2a6e4},accent=colors[r.route]||0xb9d4aa;
  // Baked only once per room: delicate inlaid circle rather than a translucent grid.
  g.fillStyle(0x182e26,.18).fillEllipse(480,320,390,310);
  g.lineStyle(3,accent,.36).strokeEllipse(480,320,365,285);g.lineStyle(1,accent,.48).strokeEllipse(480,320,339,261);
  for(let i=0;i<12;i++){const a=i*Math.PI/6,x=480+Math.cos(a)*176,y=320+Math.sin(a)*137,k=i%3===0?8:4;
   g.lineStyle(1,accent,.55).beginPath().moveTo(x,y-k).lineTo(x+k,y).lineTo(x,y+k).lineTo(x-k,y).closePath().strokePath();
   if(i%3===0){g.lineStyle(2,accent,.24).lineBetween(480+Math.cos(a)*120,320+Math.sin(a)*92,x,y);}
  }
  g.lineStyle(2,accent,.18).strokeEllipse(480,320,220,160);
 }

}
function creature(g:Phaser.GameObjects.Graphics,o:any,me:boolean,t:number,painted=false){
 const {x,y}=o;if(c5Hidden(o)&&!o.c5Transform||chapter4Hidden(o)||mushroomAirborne(o)||kingHidden(o)||venomHidden(o))return;if(o.hp<=0){g.fillStyle(0xe0ddac,.24).fillEllipse(x,y,24,10);return;}
 const player=!!o.job,boss=o.kind==='boss',dragon=isRoseDragon(state?.stage,o),summon=!!o.summonKind,r=dragon?58:boss?30:player?17:16,bodyScale=actorVisualScale(state?.stage,o);if(!painted){g.save();g.translateCanvas(x,y);g.scaleCanvas(bodyScale,bodyScale);g.translateCanvas(-x,-y);if(player)avatar(g,o,t);else if(summon){g.fillStyle(0x9b83d2,.8).fillCircle(x,y-15,17);}else if(o.kind==='treantFlower')treantFlower(g,o,t);else monster(g,o,t,state?.stage||'forest');g.restore();}
 const showcase=worldInkStage(state?.training?'training':state?.stage),artScale=forestActorScale(o,showcase);
 const w=(dragon?144:boss?70:o.kind==='treantFlower'?52:(o.bloomOwner||o.rootOwner)?50:36)*mushroomScale(o)*moonKnightScale(state?.stage,o)*(showcase?Math.min(1.4,artScale):1)*bodyScale,baseDy=(o.kind==='treantFlower'?79:painted?(player?60:summon?(o.summonKind==='summonGolem'?63:49):boss?(dragon?ROSE_DRAGON.height+4:state?.stage==='shrine'?105:89):52)+(o.hopHeight||0):player?57:o.kind==='treantFlower'?79:r*2.05+13+(o.hopHeight||0))*mushroomScale(o)*moonKnightScale(state?.stage,o),dy=showcase?Math.min(Math.max(20,y-12),worldActorHeight(o,state?.stage)+9):baseDy*bodyScale;if(!(showcase&&isPaintedTreant(o)&&!o.mushroomChild&&!state?.training)){g.fillStyle(0x172621,.95).fillRoundedRect(x-w/2,y-dy,w,6,3);g.fillStyle(player||summon?0xbddd91:o.kind==='treantFlower'?0xff8171:o.phase2?0xff726d:0xeab18a).fillRect(x-w/2+1,y-dy+1,(w-2)*Math.max(0,o.hp/o.maxHp),4);}
 if(o.recovery>0&&!o.awakenTime&&!o.ritual){g.lineStyle(3,0x9ae2c0,.92).strokeEllipse(x,y+9,(dragon?146:76)*bodyScale,(dragon?36:23)*bodyScale);g.fillStyle(0x9ae2c0,.28).fillRect(x-w/2,y-dy+8,w*Math.min(1,o.recovery/(o.roseOpening?ROSE_OPENING:o.rootOpening?ROOT_OPENING:o.amberOpening?AMBER_OPENING:o.venomOpening?VENOM_OPENING:o.bloomOpening?BLOOM_OPENING:o.starOpening?STAR_OPENING:o.wardenOpening?WARDEN_OPENING:o.foxBossOpening?FOX_OPENING:o.kingOpening?KING_OPENING:o.dragonOpening?DRAGON_OPENING:1.05)),3);}if(o.awakenTime>0)g.lineStyle(4,0xffab82,.85).strokeCircle(x,y-15*bodyScale,(dragon?86:44)*bodyScale);if(me)g.lineStyle(2,0xffe69b,.85).strokeEllipse(x,y+10,35*bodyScale,15*bodyScale);
}
class Arena extends Phaser.Scene{
 riceArt!:RiceAdventureArt;fenrirArt!:FenrirBossArt;chapter4Art!:Chapter4BossArt;chapter5Art!:Chapter5Art;
 treantVines!:TreantVineArt;moonCollapse!:MoonCollapseArt;inkFloats!:InkFloats;propLabels!:WorldPropLabels;
 labels:Phaser.GameObjects.Text[]=[];impactSeen=new WeakSet<object>();theme='';small=false;bossCameraBias=0;g!:Phaser.GameObjects.Graphics;bg!:Phaser.GameObjects.Graphics;bgImage!:Phaser.GameObjects.Image;bgCounter=0;over!:Phaser.GameObjects.Graphics;visuals!:BattleVisuals;paint!:PaintedVfx;roomArt!:RoomArt;mechanisms!:MechanismArt;discoveryArt!:DiscoveryArt;
 private trialCatalog:ReturnType<typeof collectTrialAssets>=[];private trialLoaded=new Set<string>();private trialPending=false;private chapterSixFailedStage:string|null=null;
 private declareAssets(){loadRiceAdventureArt(this);loadChapter4BossArt(this);loadFenrirBossArt(this);loadMoonCollapseArt(this);loadInkFloats(this);loadTreantVineArt(this);loadVisuals(this);loadPaintedVfx(this);loadRoomArt(this);loadDiscoveryArt(this);}
 preload(){const restore=trialMobile?configureTrialMobileLoader(this.load):()=>{};try{if(!riceTrial){this.trialCatalog=collectTrialAssets(this.load,()=>this.declareAssets());for(const a of this.trialCatalog.filter(a=>!deferredChapterSixAsset(a.key)&&!deferredBossMotionAsset(a.key)&&!a.key.startsWith("water-player-"))){a.enqueue();this.trialLoaded.add(a.key);}return;}this.load.on('progress',(p:number)=>trialLoadStatus('載入遊戲素材 '+Math.floor(p*100)+'%'));this.load.on('loaderror',(f:any)=>console.warn('Trial asset failed',f.key));this.trialCatalog=collectTrialAssets(this.load,()=>this.declareAssets());for(const a of this.trialCatalog.filter(a=>trialAssetWanted(a.key,'menu'))){a.enqueue();this.trialLoaded.add(a.key);}}finally{restore();}}
 prepareTrialAssets(g:any,done:()=>void){const scope=trialAssetScope(g),role=g?.players?.[0]?.job||job,pending=this.trialCatalog.filter(a=>!this.trialLoaded.has(a.key)&&trialAssetWanted(a.key,scope,role));if(!pending.length)return false;if(this.trialPending)return true;this.trialPending=true;trialLoadStatus(scope==='shop'?'載入飯香驛站…':scope==='rice'?'載入迷途的飯香…':'載入遠征素材…');clearTimeout(trialTimeout);trialTimeout=window.setTimeout(()=>trialLoadStatus('素材載入時間較長，請使用相容模式重新載入。',true),45000);for(const a of pending)a.enqueue();const auditStart=performance.now();this.load.once('complete',()=>{if(new URLSearchParams(location.search).has('audit')){const rows=performance.getEntriesByType('resource').filter((e:any)=>e.startTime>=auditStart-1&&(e.name.includes('/art/')||e.name.includes('/mobile-art/'))).map((e:any)=>({file:e.name.split('/').pop(),bytes:e.encodedBodySize,ms:Math.round(e.duration)}));console.info('RICE_ASSET_AUDIT '+JSON.stringify({scope,role,ms:Math.round(performance.now()-auditStart),files:rows.length,bytes:rows.reduce((n:number,e:any)=>n+e.bytes,0),largest:rows.sort((a:any,b:any)=>b.bytes-a.bytes).slice(0,8)}));}for(const a of pending)this.trialLoaded.add(a.key);this.trialPending=false;trialReady();done();});this.load.start();return true;}

 prepareChapterSixAssets(g:any,done:()=>void,starting=false){
  if(!g?.stage)return false;
  if(this.trialPending||this.chapterSixFailedStage===g.stage)return true;
  // A failed request must not poison every chapter VI stage.
  if(this.chapterSixFailedStage!==null){this.chapterSixFailedStage=null;trialReady();}
  const pending=this.trialCatalog.filter(a=>(a.key.startsWith("water-player-")&&g.players?.some(p=>p.job==="water")||chapterSixAssetWanted(a.key,g.stage)||bossMotionAssetWanted(a.key,g.stage)&&!this.trialLoaded.has(a.key))&&!this.textures.exists(a.key));
  if(!pending.length)return false;
  const stage=g.stage;this.trialPending=true;trialLoadStatus(chapterEightStage(stage)?'載入第八章素材…':chapterSevenStage(stage)?'載入第七章素材…':chapterSixStage(stage)?'載入第六章素材…':'載入首領動畫…',false,true);
  for(const a of pending)a.enqueue();
  this.load.once('complete',()=>{
   const failed=pending.filter(a=>!this.textures.exists(a.key));this.trialPending=false;
   for(const a of pending)if(this.textures.exists(a.key)||!deferredChapterSixAsset(a.key))this.trialLoaded.add(a.key);
   if(failed.some(a=>deferredChapterSixAsset(a.key)||a.key.startsWith("water-player-"))){
    this.chapterSixFailedStage=stage;
    const showRetry=()=>{
     trialLoadStatus('第六章素材未完整載入。請確認網路後重試。',false,true);
     const retry=document.createElement('button');retry.textContent='重試缺少素材';
     retry.onclick=()=>{if(this.trialPending)return;this.chapterSixFailedStage=null;
      // Existing textures are kept. Requeue only the absent files.
      if(!this.prepareChapterSixAssets(state,done,starting)){trialReady();done();}
     };
     const back=document.createElement('button');back.textContent=starting?'返回選單':'暫存／返回選單';
     back.onclick=()=>{
      trialReady();
      if(starting){
       // No battle has begun: keep the existing saved run untouched,
       // including a checkpoint opened with the resume button.
       state=null;leave('素材未載入，已返回選單。');
      }else $('leave').click();
      if(!state){this.chapterSixFailedStage=null;}else showRetry();
     };
     trialLoading?.append(retry,back);
    };showRetry();return;
   }
   trialReady();done();
  });this.load.start();return true;
 }
 bakeRoom(){const next='room-static-'+(this.bgCounter++%2),old=this.bgImage?.texture.key;if(this.textures.exists(next))this.textures.remove(next);this.bg.generateTexture(next,960,640);if(!this.bgImage)this.bgImage=this.add.image(0,0,next).setOrigin(0).setDepth(-1);else this.bgImage.setTexture(next);if(old&&old!==next&&this.textures.exists(old))this.textures.remove(old);this.bg.clear();}
 create(){this.riceArt=new RiceAdventureArt(this);this.chapter5Art=new Chapter5Art(this);this.chapter4Art=new Chapter4BossArt(this);this.fenrirArt=new FenrirBossArt(this);aimCamera=this.cameras.main;this.propLabels=new WorldPropLabels($('canvas'));this.treantVines=new TreantVineArt(this);this.moonCollapse=new MoonCollapseArt(this);this.roomArt=new RoomArt(this);this.mechanisms=new MechanismArt(this);this.discoveryArt=new DiscoveryArt(this);this.visuals=new BattleVisuals(this,quality);this.paint=new PaintedVfx(this,quality);this.inkFloats=new InkFloats(this,quality);this.bg=this.add.graphics().setVisible(false);forest(this.bg,'forest',this.visuals.stage('forest'));this.bakeRoom();this.g=this.add.graphics().setDepth(1);this.over=this.add.graphics().setDepth(4);const resize=()=>{const compact=portrait();if(this.small!==compact){this.small=compact;this.scale.setGameSize(compact?480:960,640);this.cameras.main.setBounds(0,0,state?.arenaWidth||960,640);}};resize();window.addEventListener('resize',resize);this.cameras.main.setBounds(0,0,960,640);this.input.on('pointerdown',(p:Phaser.Input.Pointer)=>{if(controlPrefs.attackMode==='direction'||p.wasTouch&&controlPrefs.joystick==='floating')return;aim=this.cameras.main.getWorldPoint(p.x,p.y);});trialScene=this;trialReady();}
 update(t:number,dt:number){
 if(this.trialPending)return;
 if(!riceTrial&&state&&this.prepareChapterSixAssets(state,()=>{}))return;
 feed(t,dt);this.riceArt.begin();this.chapter5Art.begin();this.chapter4Art.begin();this.fenrirArt.begin();this.propLabels.begin();if(!state)this.propLabels.clear();this.treantVines.begin();this.moonCollapse.begin();if(!state&&this.theme==='forest'){this.riceArt.end();this.inkFloats.draw([]);this.chapter5Art.end();this.chapter4Art.end();this.fenrirArt.end();return;}this.g.clear();this.over.clear();this.visuals.begin(visualMotionScope(state),t);this.paint.begin();this.mechanisms.begin();this.discoveryArt.begin();let labelIndex=0;let g=this.g;const particleBudget={left:quality.particles,burst:quality.burst,trail:quality.trail,cheap:quality.cheap};
 if(!state){this.riceArt.end();this.cameras.main.setBounds(0,0,960,640);this.bgImage.setVisible(true);this.inkFloats.draw([]);show('runeInteract',false);if(this.theme!=='forest'){this.roomArt.clear();forest(this.bg,'forest',this.visuals.stage('forest'));this.bakeRoom();this.theme='forest'}this.visuals.end();this.paint.end();this.riceArt.end();this.chapter5Art.end();this.chapter4Art.end();this.fenrirArt.end();this.mechanisms.end();this.discoveryArt.end();for(const l of this.labels)l.setVisible(false);this.cameras.main.centerOn(480,320);return;}
 const riceCustom=!!(state.room?.riceRest||state.specialQuest?.room===3);const roomKey=roomVisualKey(state),roomChanged=this.theme!==roomKey;if(roomChanged){forest(this.bg,state.stage,this.visuals.stage(state.training?'training':state.stage));if(state.room&&!riceCustom)drawDungeonRoom(this.bg,state.room);if(riceCustom)this.roomArt.clear();else this.roomArt.render(this.bg,state.stage,state.room,state.walls||[]);this.bakeRoom();this.theme=roomKey;}const showcase=worldInkStage(state.training?'training':state.stage)&&this.visuals.inkWorld;this.treantVines.showcase=this.visuals.forestShowcase;this.paint.inkWorld=showcase;const self=state.players.find((p:any)=>p.id===id);const width=state.arenaWidth||960;if(roomChanged)this.cameras.main.setBounds(0,0,width,640);this.bgImage.setVisible(!riceCustom);if(riceCustom)this.visuals.foreground?.setVisible(false);this.riceArt.render(g,state,t);if(width>960&&self){this.bossCameraBias=0;const half=this.cameras.main.width/2;this.cameras.main.centerOn(Math.max(half,Math.min(width-half,self.x)),320);}else if(this.small&&self){const boss=state.enemies.find((e:any)=>e.kind==='boss'&&e.hp>0&&!e.secretGuardian),ordinary=Math.max(240,Math.min(720,self.x)),target=(boss?.fenrirBoss?fenrirBossCameraCenter(self,boss):bossCameraCenter(self,boss,state.stage))-ordinary;this.bossCameraBias=roomChanged?target:this.bossCameraBias+(target-this.bossCameraBias)*Math.min(1,Math.max(0,dt)/150);if(!boss&&roomChanged)this.bossCameraBias=0;this.cameras.main.centerOn(ordinary+this.bossCameraBias,320);}else{this.bossCameraBias=0;this.cameras.main.centerOn(480,320);}
 this.visuals.ambient(g,t,state.stage);
 const battleTime=state.time*1000;
 if(self?.hp>0&&!state.partyLobby&&['playing','explore','passage'].includes(state.phase)){
  const manual=controlPrefs.attackMode==='direction',contact=contacts.aim,drag=dragPoint(self,contact?.delta,contact?.mouse),heading=manual&&drag?headingVector(drag.x-self.x,drag.y-self.y,movementHeading):movementHeading;
  const x=self.x,y=self.y+5,color=manual?0x99e8d1:0xf6ddaa;
  // Two low-alpha ground chevrons, clear even when the sprite faces an auto target.
  for(let j=0;j<3;j++){const at=21+j*18,cx=x+heading.x*at,cy=y+heading.y*at,px=-heading.y,py=heading.x,w=9-j;
   g.lineStyle(3,color,(manual?.69:.44)-j*.07).beginPath().moveTo(cx-heading.x*6+px*w,cy-heading.y*6+py*w).lineTo(cx+heading.x*7,cy+heading.y*7).lineTo(cx-heading.x*6-px*w,cy-heading.y*6-py*w).strokePath();
  }
 }

 for(const e of state.enemies)if(e.roseActive||e.roseHaste>0)roseMotion(g,e,this.paint.roseSprite,battleTime);
 for(const [i,h] of (state.stage==='pollen'?[...(state.hazards||[])].sort((a:any,b:any)=>Number(a.kind==='amberPool')-Number(b.kind==='amberPool')):state.stage==='toxin'?[...(state.hazards||[])].sort((a:any,b:any)=>Number(b.kind==='venomWave')-Number(a.kind==='venomWave')):state.stage==='bloom'?[...(state.hazards||[])].sort((a:any,b:any)=>Number(b.kind==='bloomWave')-Number(a.kind==='bloomWave')):(state.hazards||[])).entries()){if(!dangerVisible(controlPrefs)&&beforeImpactOnly(h))continue;if(h.kind==='treantPellet')treantPelletView(g,h,this.paint.worldBrush);else if(roseHazard(h))roseHazardView(g,h,this.paint.roseSprite,dangerVisible(controlPrefs));else if(rootHazard(h))rootHazardView(g,h,this.paint.rootSprite,this.paint.worldBrush);else if(amberHazard(h))amberHazardView(g,h,this.paint.amberSprite,dangerVisible(controlPrefs));else if(venomHazard(h))venomHazardView(g,h,this.paint.venomSprite);else if(bloomHazard(h))bloomHazardView(g,h,this.paint.bloomSprite,this.paint.worldBrush,dangerVisible(controlPrefs));else if(starHazard(h))starHazardView(g,h,state.enemies,this.paint.starSprite,battleTime,this.paint.worldBrush,dangerVisible(controlPrefs));else if(['wardenChain','wardenOrb','wardenPool'].includes(h.kind))wardenHazard(g,h,this.paint.wardenSprite,battleTime,this.paint.worldBrush);else if(['foxBossShot','foxBossPillar','foxBossFire','foxGhostVolley','foxGhostShot'].includes(h.kind))foxHazardView(g,h,this.paint.foxBossSprite,battleTime,this.paint.foxBossClone,this.paint.foxGhostSprite);else if(h.kind==='kingWave')kingWaveView(g,h,this.paint.kingSprite);else if(h.kind==='kingFog')kingFogView(g,h,this.paint.kingSprite,battleTime,this.paint.worldBrush);else if(isDragonHazard(h))dragonHazardView(g,h,state.enemies.find((e:any)=>e.id===h.owner),this.paint.dragonSprite,quality.cheap,this.paint.worldBrush,dangerVisible(controlPrefs));else if(h.dragonLava)dragonLavaView(g,h,this.paint.dragonSprite,battleTime);else if(moonHazard(h))moonHazardView(g,h,quality.cheap,this.moonCollapse.crescent);else if(crystalHazard(h))crystalGroundHazard(g,h,battleTime,quality.cheap,this.paint.worldBrush,dangerVisible(controlPrefs));else sustainedMotion(g,h.kind==='lava'?'lava':'poison',h.x,h.y,h.radius,h.ttl,battleTime,quality.cheap,i<(quality.cheap?4:8),this.paint.worldBrush);}
 const label=(x:number,y:number,txt:string,color='#fff0cb',size='19px')=>{let l=this.labels[labelIndex++];if(!l){l=this.add.text(0,0,'',{fontFamily:'system-ui',fontSize:size,fontStyle:'bold',color,stroke:'#17231c',strokeThickness:4}).setOrigin(.5).setDepth(10);this.labels.push(l);}l.setPosition(x,y).setVisible(true);if(l.text!==txt)l.setText(txt);if(l.style.fontSize!==size)l.setFontSize(size);if(l.style.color!==color)l.setColor(color);};
 for(const z of dangerVisible(controlPrefs)?state.terrain?.zones||[]:[]){const c=state.stage==='marsh'?0xafd46d:state.stage==='ruins'?0x9ad9ef:['temple','castle','moonprison'].includes(state.stage)?0xd9a0f6:state.stage==='volcano'?0xff8a49:state.stage==='frost'?0xaee6ff:state.stage==='astral'?0xebcd8c:state.stage==='bloom'?0xa3d784:state.stage==='toxin'?0xc1a1d4:state.stage==='pollen'?0xe9c574:state.stage==='roots'?0xa3b57c:state.stage==='rose'?0xe899c9:0xe8ae73;const opacity=.19+.15*Math.sin(t/100);if(!z.inner||z.inner/z.radius<=.42)this.paint.worldBrush(terrainBrush(state.stage,z.inner),z.x,z.y,z.radius*2,z.radius*2,.50+opacity*.34,0,true);if(z.inner){g.lineStyle(z.radius-z.inner,c,opacity).strokeCircle(z.x,z.y,(z.radius+z.inner)/2);g.lineStyle(3,c,.9).strokeCircle(z.x,z.y,z.inner).strokeCircle(z.x,z.y,z.radius);}else{g.fillStyle(c,opacity).fillCircle(z.x,z.y,z.radius);g.lineStyle(3,c,.85).strokeCircle(z.x,z.y,z.radius);}label(z.x,z.y-z.radius-8,z.kind,'#ffdcc0','15px');}
 const objectLabel=this.propLabels.add;
 const escortNext=escortNextRoom(state),gates=[...(state.portals||[]),...(state.portal?[state.portal]:[]),...graphGates()];for(const gate of gates){const opt=gate.route?dungeonRoutes[gate.route]:null,c=gate.color??opt?.color??0x9dece8,pulse=.5+.5*Math.sin(t/250),r=gate.radius;
 // Hand-painted portal with a route-colored entrance indicator.
 if(!this.visuals.gate(g,gate,c,t)){g.fillStyle(c,.10+pulse*.10).fillCircle(gate.x,gate.y,r+12);g.fillStyle(0x182b2d,.98).fillRoundedRect(gate.x-r,gate.y-r-16,r*2,r*2+18,18);g.lineStyle(8,0x77786c,.95).strokeRoundedRect(gate.x-r,gate.y-r-16,r*2,r*2+18,18);g.fillStyle(c,.14+pulse*.18).fillRoundedRect(gate.x-r+8,gate.y-r-8,r*2-16,r*2,14);g.lineStyle(3,c,.9).strokeRoundedRect(gate.x-r+7,gate.y-r-9,r*2-14,r*2,14);g.lineStyle(3,c,.65).strokeEllipse(gate.x,gate.y+10,2*r,32);
 for(let i=0;i<(quality.cheap?3:7);i++){const a=t/600+i*Math.PI/3.5;g.fillStyle(c,.85).fillCircle(gate.x+Math.cos(a)*r*.7,gate.y-10+Math.sin(a)*r*.78,2.5);}}
 if(gate.locked&&!this.visuals.hasSealedGateArt(gate)){this.over.fillStyle(0x302a21,.94).fillRoundedRect(gate.x-18,gate.y-41,36,28,5);this.over.lineStyle(4,0xe4c389,.9).strokeRoundedRect(gate.x-10,gate.y-57,20,24,9);this.over.fillStyle(0xe1bd78).fillCircle(gate.x,gate.y-27,4);}
 objectLabel(gate.x,gate.y,gate.to&&gate.to===escortNext?'護送路線 → '+(state.graph.nodes[gate.to]?.name||'下一房間'):gate.label??opt?.name??(gate.kind==='victory'?'通關出口':gate.kind==='corridor'?'回廊入口':gate.kind==='return'?'返回原路':gate.kind==='endgame'?'下一挑戰':'下一間入口'),'#'+c.toString(16).padStart(6,'0'),'20px',2);if(opt)objectLabel(gate.x,gate.y,opt.desc+(gate.training?'＋'+RUN_PERKS[gate.training]?.name:''),'#fff0cb','13px');if(gate.waitForExit?.length)objectLabel(gate.x,gate.y,'離開後再靠近','#ffd392','13px');
 }
 updateRuneButton(this.cameras.main,this.game.canvas);this.discoveryArt.render(g,state,self,t,objectLabel);if(state.graph&&!state.detour)this.discoveryArt.renderGraph(g,state.graph,self,t,objectLabel);this.discoveryArt.end();
 const room=state.room;
 if(room?.type==='corridor'&&room.rest&&!room.riceRest){
  const rest=room.rest;
  for(const o of rest.options){
   const claimed=!!rest.choice,chosen=rest.choice===o.id,color=o.color;
   if(!this.visuals.shrine(g,o,o.id,claimed,t)){g.fillStyle(color,claimed?.25:.50).fillEllipse(o.x,o.y-5,55,30);g.lineStyle(2,color,.78).strokeEllipse(o.x,o.y+6,80,26);}
   objectLabel(o.x,o.y,(chosen?'✓ ':'')+o.name,'#'+color.toString(16).padStart(6,'0'),'16px');
   objectLabel(o.x,o.y,chosen?rest.receipt:claimed?'已領取':o.detail,claimed?'#afbeb4':'#e4efdb','12px');
   if(rest.selected===o.id&&!claimed){g.fillStyle(0x142621,.9).fillRoundedRect(o.x-30,o.y+42,60,6,3);g.fillStyle(color,.95).fillRoundedRect(o.x-29,o.y+43,58*Math.min(1,rest.hold/CORRIDOR_HOLD),4,2);}
  }
 }
 if(state.phase==='explore'&&room&&!state.specialQuest&&!['corridor','discovery'].includes(room.type)){
  if(room.type==='trap'){
   for(const trap of room.traps||[]){const tr=room.claimed?{...trap,active:false,warning:false}:dangerVisible(controlPrefs)?trap:{...trap,warning:false};drawMechanism(g,tr,t,this.paint,this.mechanisms);if(tr.warning||tr.active)label(tr.x,tr.y-(tr.kind==='beam'?22:tr.radius+9),tr.name,tr.active?'#ff9c89':'#ffd392','13px');}
   for(const seal of room.seals||[]){drawSeal(g,seal,t,this.paint,this.mechanisms);objectLabel(seal.x,seal.y,seal.lit?'✓ 已解除':'靠近解除封印',seal.lit?'#b3e7cb':'#ffe0a7','15px');}
  }
  const o=room.object;if(room.type==='sanctuary'){
   if(!this.visuals.shrine(g,o,room.route,room.claimed,t)&&!room.claimed){g.fillStyle(0x566d65).fillRoundedRect(o.x-28,o.y-10,56,23,6);g.fillStyle(0xbedfd8).fillEllipse(o.x,o.y-11,45,15);g.fillStyle(0xafeee2,.9).fillCircle(o.x,o.y-28,10);}
   objectLabel(o.x,o.y,room.name+(room.claimed?'・已領取':''),room.claimed?'#b5c6ba':'#f3e8be','18px');
   if(!room.claimed)objectLabel(o.x,o.y,(dungeonRoutes[room.route]?.desc||'靠近取得祝福')+(room.training?'＋'+RUN_PERKS[room.training]?.name:''),'#d4f1da','14px');
  }else{
   if(!room.claimed){g.fillStyle(0xf4d58e,.16+.07*Math.sin(t/280)).fillCircle(o.x,o.y,45);g.lineStyle(2,0xf4d58e,.8).strokeCircle(o.x,o.y,40);}
   if(!this.visuals.chest(g,o,true,t,!!room.claimed)){g.fillStyle(room.claimed?0x4f4840:0x6a4129).fillRoundedRect(o.x-24,o.y-17,48,33,5);g.fillStyle(room.claimed?0x8a8170:0xe7ba62).fillRect(o.x-24,o.y-6,48,5).fillRect(o.x-4,o.y-6,8,15);}
   objectLabel(o.x,o.y,room.claimed?'✓ 秘藏已領取':mechanismReady(room)?'靠近開啟秘藏':'封印未解除 '+mechanismSealCount(room)+'/2',room.claimed?'#c7d5b6':mechanismReady(room)?'#fff0cb':'#d7bbff');
   if(room.claimed&&room.rewardText)objectLabel(o.x,o.y,room.rewardText,'#e0dfbf','14px');
  }

 }
  const chest=state.chest;if(chest&&!chest.opened){if(!this.visuals.chest(g,chest,false,t)){g.fillStyle(0xffd58a,.14).fillCircle(chest.x,chest.y,38);g.lineStyle(2,0xffd58a,.65).strokeCircle(chest.x,chest.y,34);g.fillStyle(0x5b3823).fillRoundedRect(chest.x-17,chest.y-12,34,24,4);g.fillStyle(0xdbb462).fillRect(chest.x-17,chest.y-4,34,4) .fillRect(chest.x-3,chest.y-4,6,11);}objectLabel(chest.x,chest.y,'寶箱・秘藏','#ffe1a3','17px');}
 const aiming=contacts.aim,rawAim=dragPoint(self,aiming?.delta,aiming?.mouse),aimKind=self?skillAtSlot(self,skillActions.indexOf(aiming?.action||''))?.kind:skills[job]?.[skillActions.indexOf(aiming?.action||'')]?.kind,supportAim=self&&job==='flower'&&aiming&&rawAim?supportPoint(self,aimKind,rawAim):null,ap=supportAim||explicitAimPoint(self,aimKind,rawAim);if(ap&&self&&aiming){if(rawAim?.absolute){const x=rawAim.x,y=rawAim.y;this.over.lineStyle(1.6,0x9de9da,.95).strokeCircle(x,y,9).lineBetween(x-14,y,x-5,y).lineBetween(x+5,y,x+14,y).lineBetween(x,y-14,x,y-5).lineBetween(x,y+5,x,y+14);}const check=kitAim(state,self,aimKind,ap,Math.max(0,kitRank(self.profile,self.job,kitIds(self.job).indexOf(aimKind))),skillRuntime(state,self,skillActions.indexOf(aiming.action))?.m||{});const aimPoint=check.loc||check.pet||check.enemy||ap;const aimColor=check.valid?(supportAim?0xbbedb1:0xffefad):0xf47d7d;if(!['warrior','mage','archer',...POLISHED_JOBS].includes(self.job))g.lineStyle(3,aimColor,.85).lineBetween(self.x,self.y,aimPoint.x,aimPoint.y);if(check.pet||check.enemy){g.lineStyle(3,aimColor,.92).strokeCircle(aimPoint.x,aimPoint.y,28);}const index=skillActions.indexOf(aiming.action),base=skillAtSlot(self,index),mods=skillRuntime(state,self,index)?.m||{},kind=base?.kind,spec=self.profile?.specialty;const radius=kind==='warriorRally'?base.r+(mods.r||0)+talentValue(self,'w_kit_rallytime'):kind==='healBloom'?base.r+talentValue(self,'b_reach'):kind==='bloomField'?base.r+talentValue(self,'b_fieldsize'):kind==='bloomBurst'?base.r:(base?.r||45)+(mods.r||0)+((spec==='pyromancer'&&kind==='fire')||(spec==='ranger'&&kind==='trap')?25:0)+(kind==='fire'?talentValue(self,'m_blast')+talentValue(self,'f_blast')+(spec==='foxfire'?20:0):kind==='trap'?talentValue(self,'a_trap'):0);if(!controlPrefs.showSkillRange){g.lineStyle(2,aimColor,.74).lineBetween(self.x,self.y,aimPoint.x,aimPoint.y);g.fillStyle(aimColor,.9).fillCircle(aimPoint.x,aimPoint.y,3);}else if(self.job==='warrior'){const rt=skillRuntime(state,self,index);for(const z of warriorAimGeometry(self,rt,ap,{chargeTalent:talentValue(self,'w_charge'),rallyTalent:talentValue(self,'w_kit_rallytime'),counter:(self.warriorCounterUntil||0)>state.time&&talentValue(self,'w_kit_guardian')>0,party:!!state.party,tauntRadius:TAUNT_RANGE,blocked:(x:number,y:number,r:number)=>blocked(x,y,state.walls||[],r),visible:(x:number,y:number,a:number,b:number)=>sight(x,y,a,b,state.walls||[])})){if((kind==='charge'||kind==='break')&&z.shape==='circle')g.lineStyle(2,aimColor,.6).lineBetween(self.x,self.y,z.x,z.y);warriorGround(g,z,1,true);}}else if(self.job==='mage'){
  const rt=skillRuntime(state,self,index),walls=state.walls||[];
  const firePoint=kind==='fire'?mageFirePreview(self,ap,{blocked:(x:number,y:number,r:number)=>blocked(x,y,walls,r),contact:(x:number,y:number)=>state.enemies.some((e:any)=>e.hp>0&&!e.ritual&&!mushroomAirborne(e)&&!kingHidden(e)&&!venomHidden(e)&&Math.hypot(e.x-x,e.y-y)<=(e.kind==='boss'?33:21)+roseHitAssist(state.stage,e)+(e.ritualAnchor?CORE_HIT_ASSIST:0)&&sight(x,y,e.x,e.y,walls))}):null;
  const guide=mageAimGeometry(self,rt,ap,{resolved:check.loc,valid:check.valid,wallTalent:10*talentValue(self,'m_kit_wall'),visible:(x:number,y:number,a:number,b:number)=>sight(x,y,a,b,walls),firePoint,markTarget:kind==='magmaMark'?mageMarkTarget(state,self,ap,mods):null});
  for(const z of guide.areas)mageGround(g,z,1,true);
  if(guide.target){g.lineStyle(2,aimColor,.6).lineBetween(self.x,self.y,guide.target.x,guide.target.y);if(kind==='magmaMark'||guide.move)g.lineStyle(2.8,0x9de9da,.92).strokeCircle(guide.target.x,guide.target.y,guide.move?14:22);}
  else if(kind==='magmaMark'||!check.valid)g.lineStyle(2,0xf47d7d,.8).strokeCircle(ap.x,ap.y,14);
 }else if(self.job==='archer'){
  const rt=skillRuntime(state,self,index),walls=state.walls||[],five=activeRelic(self)==='five_wind';
  for(const z of archerAimGeometry(self,rt,ap,{resolved:check.loc,valid:check.valid,windTalent:talentValue(self,'a_kit_wind'),briarTalent:talentValue(self,'a_kit_briar'),backTalent:talentValue(self,'a_back'),arrowCount:(five?5:3)+talentValue(self,'a_morearrow'),five,blocked:(x:number,y:number,r:number)=>blocked(x,y,walls,r),backPoint:(a:number,d:number)=>archerBackPoint(self,a,d,walls)}))archerGround(g,z,1,true);
  if(!check.valid)g.lineStyle(2,0xf47d7d,.8).strokeCircle(ap.x,ap.y,14);
 }else if(POLISHED_JOBS.includes(self.job)){
  const rt=skillRuntime(state,self,index),walls=state.walls||[];
  for(const z of classAimGeometry(self,rt,ap,{resolved:check.loc,valid:check.valid,pet:check.pet,enemy:check.enemy,supportPoint:supportAim,foxSoulTarget:kind==='foxSoul'?foxSoulTarget(state,self,ap,mods):null,talent:(k:string)=>talentValue(self,k),variant:(k:string)=>variantActive(self,k),now:state.time,walls,blocked:(x:number,y:number,r:number)=>blocked(x,y,walls,r),visible:(x:number,y:number,a:number,b:number)=>sight(x,y,a,b,walls)}))classGround(g,z,1,true);
  if(!check.valid)g.lineStyle(2,0xf47d7d,.8).strokeCircle(ap.x,ap.y,14);
 }else g.lineStyle(2,aimColor,.75).strokeCircle(aimPoint.x,aimPoint.y,Math.min(140,radius));}
 const persistent=persistentFx(state.players,state.enemies,battleTime,id);
 const drawPersistent=(layer:string)=>{for(const e of persistent)if(e.layer===layer){
  const painted=this.paint.persistent(e,battleTime)||this.paint.persistentFallback(e);
  if(controlPrefs.showSkillRange&&e.range>0)g.lineStyle(1.2,e.art==='archerTrapA'?0xe3cd8e:e.art==='bloomFieldA'?0xd3edb8:0xdcc7ff,.39).strokeCircle(e.x,e.y,e.range);
  if(!painted){
   if(e.art==='mageMagmaSigilA'){g.fillStyle(0xd85533,.93).fillTriangle(e.x,e.y-13,e.x+9,e.y+3,e.x-9,e.y+3);g.fillStyle(0xffd38e,.95).fillTriangle(e.x,e.y+11,e.x+5,e.y-2,e.x-5,e.y-2);}
   else if(e.art==='foxCharmMarkA'){/* the real charm label remains visible */}
   else if(e.art==='foxFire'){g.fillStyle(0xffb06b,.8).fillEllipse(e.x,e.y,9,14);g.fillStyle(0xfff0b9,.9).fillEllipse(e.x,e.y+1,4,7);}
   else {const kind=e.art==='archerTrapA'?'trap':e.art==='moonDomainA'?'moon':e.art==='bloomFieldA'?'bloom':['foxAuraA','foxReleaseRingA'].includes(e.art)?'fox':['foxCharm','foxBindV2A'].includes(e.art)?'charm':['foxClone','foxCloneBurstA'].includes(e.art)?'clone':'guard';sustainedMotion(g,kind,e.x,e.y,e.range||e.size*.34,e.ttl,battleTime,quality.cheap,true,undefined,controlPrefs.showSkillRange);}
  }
 }};
 for(const f of state.fx||[])if(f.water&&f.kind!=='waterShield')this.paint.waterEffect(f,state.time);for(const p of state.players){if(p.waterShield&&p.waterShield.hp>0)this.paint.waterEffect({kind:'waterShield',x:p.x,y:p.y,radius:48,ttl:Math.max(0,p.waterShield.until-state.time),field:true},state.time);}drawPersistent('ground');for(const p of state.players)if(p.id===id&&p.job==='summoner')for(const z of summonLinks(p,state.enemies,state.time)){
  const {from,to,color,alpha}=z;
  if(Math.hypot(to.x-from.x,to.y-from.y)>12){g.lineStyle(4,color,alpha*.27).lineBetween(from.x,from.y-6,to.x,to.y-6);g.lineStyle(1.4,color,alpha).lineBetween(from.x,from.y-6,to.x,to.y-6);}
 }for(const e of state.enemies){if(c5Boss(state.stage,e)||c5Mob(e.kind)){this.chapter5Art.actor(g,this.over,e,this.paint,dangerVisible(controlPrefs),state.time);if((e.c7PartName||e.c8PartName)&&e.hp>0)label(e.x,Math.min(610,e.y+27),e.c7PartName||e.c8PartName,'#ffe4a7','12px');if(e.telegraph&&dangerVisible(controlPrefs))label(e.x,Math.min(610,e.y+26),e.telegraph.pattern,'#ffe0ad','14px');continue;}if(chapter4Boss(state.stage,e)){this.chapter4Art.actor(g,this.over,e,dangerVisible(controlPrefs),state.time);if(e.telegraph&&dangerVisible(controlPrefs))label(e.x,Math.min(610,e.y+26),e.telegraph.pattern,'#d6f0ff','14px');continue;}if((e.wardenGlow||e.foxResonance)&&e.hp>0){g.lineStyle(2,0x7edfff,.85).strokeEllipse(e.x,e.y+5,40,16);g.fillStyle(0x67c4ff,.16).fillEllipse(e.x,e.y-10,44,42);}if(e.amberGlow&&e.hp>0){g.fillStyle(0xffc04d,.27).fillEllipse(e.x,e.y-9,42,34);g.lineStyle(2,0xffd46f,.9).strokeEllipse(e.x,e.y+3,34,17);}if(e.amberCharge||e.amberCocoon)amberMotion(g,e,this.paint.amberSprite,this.paint.worldBrush,dangerVisible(controlPrefs));if(e.venomRush)venomRushView(g,e,this.paint.worldBrush);if(e.kingCharge||e.kingOrder)kingGhostView(g,e,this.paint.kingSprite,dangerVisible(controlPrefs));if(e.crystalCharge)crystalChargeMotion(g,e,quality.cheap,this.paint.worldBrush);const a=e.telegraph||e.iceTravel?.q;if(e.fenrirBoss&&(e.fenrirRocks?.length||e.teamWarnings?.length||e.iceCover?.blocks?.some((b:any)=>!b.landed))&&!a&&dangerVisible(controlPrefs))this.fenrirArt.warning(g,e);if(a?.iceMob&&a.mobShot&&!dangerVisible(controlPrefs)){const shot=chapterMobShotPose(a);if(shot)this.paint.worldBrush(shot.frame,shot.x,shot.y,34,21,.95,shot.angle,false);}if(a&&a.radius&&dangerVisible(controlPrefs)){const shot=chapterMobShotPose(a);if(shot){const painted=this.paint.worldBrush(shot.frame,shot.x,shot.y,46,27,.95,shot.angle,false);if(!painted)g.fillStyle(0xffe8b2,.95).fillCircle(shot.x,shot.y,8);}const progress=Math.max(0,Math.min(1,1-a.remaining/Math.max(.01,a.total||a.remaining)));if(a.iceMob){if(a.shape){const points=attackOutline(a);g.fillStyle(0xd76675,.14).fillPoints(points,true);const filled=attackOutline({...a,radius:a.radius*progress});g.fillStyle(0xe46c73,.30).fillPoints(filled,true);this.over.lineStyle(2.4,0xffa1a0,.96).strokePoints(points,true);}else inkCircleWarning(g,this.over,a,progress);continue;}if(e.fenrirBoss&&fenrirBossPattern(a.pattern)){this.fenrirArt.warning(g,e);label(fenrirBossHidden(e)?a.x:e.x,Math.min(610,fenrirBossHidden(e)?a.y+32:e.y+(e.fenrirForm==='wolf'?105:30)),a.pattern,'#f9d9d0','16px');continue;}if(rosePattern(a.pattern)){roseWarning(g,e,a,progress,this.paint.roseSprite);label(e.x,Math.min(610,e.y+26),a.pattern+(a.strike?' '+a.strike+'/2':''),'#ffd2dc','15px');continue;}if(rootPattern(a.pattern)){rootWarning(g,e,a,progress,this.paint.rootSprite);label(e.x,Math.min(610,e.y+26),a.pattern,'#d8f4b0','15px');continue;}if(amberPattern(a.pattern)){amberWarning(g,e,a,progress,this.paint.amberSprite);label(e.x,Math.min(610,e.y+26),a.pattern+(a.segment?' '+a.segment+'/'+a.count:''),'#ffe4ae','15px');continue;}if(venomPattern(a.pattern)){venomWarning(g,e,a,progress,this.paint.venomSprite);label(venomHidden(e)?a.x:e.x,Math.min(610,(venomHidden(e)?a.y:e.y)+26),a.pattern+(a.locked?' · 鎖定':''),'#f4c5fc','15px');continue;}if(bloomPattern(a.pattern)){bloomWarning(g,e,a,progress,this.paint.bloomSprite);label(e.x,Math.min(610,e.y+26),a.pattern,'#ffd0e0','15px');continue;}if(starPattern(a.pattern)){starWarning(g,e,a,progress,this.paint.starSprite);label(e.x,Math.min(610,e.y+26),a.pattern,'#ffe4ae','15px');continue;}if(wardenPattern(a.pattern)){wardenWarning(g,this.over,e,a,progress,this.paint.wardenSprite);label(e.x,Math.min(610,e.y+26),a.pattern,'#e1caff','15px');continue;}if(foxBossPattern(a.pattern)){foxWarning(g,this.over,e,a,progress,this.paint.foxBossSprite,this.paint.foxBossClone,this.paint.foxGhostSprite);label(e.x,Math.min(610,e.y+26),a.pattern,'#ffddb2','15px');continue;}if(kingPattern(a.pattern)){kingWarning(g,this.over,e,a,progress,this.paint.kingSprite);if(e.kind==='boss')label(a.centerX??e.x,Math.min(610,(a.centerY??e.y)+(a.strike?112:28)),a.pattern+(a.strike?' '+a.strike+'/2':''),'#e7caff','15px');continue;}if(dragonPattern(a.pattern)){dragonWarning(g,this.over,e,a,progress,this.paint.dragonSprite,quality.cheap);label(e.x,Math.min(610,e.y+26),a.pattern+(a.shot?' '+a.shot+'/'+a.count:''),'#ffd2a0','15px');continue;}if(moonPattern(a.pattern)){moonWarning(g,this.over,e,a,progress,quality.cheap,this.moonCollapse,this.moonCollapse.crescent);enemyPreparation(g,e,battleTime);label(a.x,Math.max(24,a.y-(a.shape==='sector'?185:a.radius+12)),a.pattern+(a.strike&&a.pattern==='弦月地伏斬'?' '+a.strike+'/3':''),'#f2c9ff','15px');continue;}if(crystalPattern(a.pattern)){crystalWarning(g,this.over,e,a,progress,quality.cheap);enemyPreparation(g,e,battleTime);label(e.x,showcase?Math.min(610,e.y+26):Math.max(25,e.y-100),a.pattern,'#cbdfff','15px');continue;}if(treantPattern(a.pattern)){treantWarning(g,this.over,e,a,progress,quality.cheap,this.treantVines);enemyPreparation(g,e,battleTime);label(showcase&&e.kind==='boss'?Math.max(100,Math.min(860,e.x)):e.x,showcase&&e.kind==='boss'?Math.min(610,e.y+27):Math.max(25,e.y-(e.kind==='boss'?100:92)),a.pattern+(a.shot?' '+a.shot+'/4':''),'#ffe0aa','15px');continue;}if(mushroomAttack(a.pattern)){mushroomWarning(g,this.over,a,progress);if(!mushroomAirborne(e))enemyPreparation(g,e,battleTime);label(a.x,Math.max(25,a.y-a.radius-14),a.pattern,'#ffbca3','15px');continue;}if(frostBearPattern(a.pattern)){this.paint.frostBearWindup(e,a,progress);frostBearWarning(g,this.over,a,progress,(z:any,p:number)=>this.paint.frostBearFall(z,p));enemyPreparation(g,e,battleTime);label(e.x,showcase?Math.min(610,e.y+26):Math.max(25,e.y-100),a.pattern,'#c8edff','15px');continue;}enemyPreparation(g,e,battleTime);if(['彈跳撞擊','狼牙撲擊','菁英突擊','狐火追魂','九尾幻火・三重','九尾狐火環','熔岩蜥撲擊','餘燼落火','幽甲重斬','鏡光雙擊','熔龍火環','龍息熔流','幻鏡列陣','幻王月刃','影翼俯擊','月鎖束縛','鎖月囚籠','幽鎖追擊','古印震地','古印環震','雙重石印','荊棘刺擊','枯萎毒花','腐化藤環','枯花連爆','枯根侵蝕','交錯伏擊','毒孢噴灑','毒翼落粉','毒花護環','毒花蛇吐息','甲蟲衝撞','花粉星落','琥珀裁決','蜜晶碎爆','古根狼撲擊','根脈束縛','古根震環','薔薇斬擊','幽蘭雙爆','黑薔薇花環','花龍殞落','黑薔薇交錯'].includes(a.pattern))label(a.x,isRoseDragon(state.stage,e)?Math.max(30,a.y-a.radius-8):a.y-a.radius-8,a.pattern,'#ffbca3','14px');for(const z of [a,...(a.extra||[])]){inkCircleWarning(g,this.over,z,progress);if(/荊棘刺擊|枯萎毒花|腐化藤環|枯花連爆|枯根侵蝕/.test(a.pattern||'')){for(let j=0;j<(quality.cheap?4:6);j++){const theta=j*Math.PI*2/(quality.cheap?4:6),r=z.radius-5,x=z.x+Math.cos(theta)*r,y=z.y+Math.sin(theta)*r;g.fillStyle(0xe6ce9b,.65).fillTriangle(x-3,y+3,x+3,y+3,x,y-7);}}}}}
 for(const boss of state.enemies||[])if(boss.ritual&&boss.hp>0){const dragon=isRoseDragon(state.stage,boss),r=boss.ritual,cores=state.enemies.filter((e:any)=>r.ids.includes(e.id)&&e.hp>0);g.fillStyle(0xc0a8ef,.12).fillCircle(boss.x,boss.y-(dragon?55:20),dragon?103:48);g.lineStyle(3,0xcbb4ff,.83).strokeCircle(boss.x,boss.y-(dragon?55:20),dragon?103:48);
  for(const c of cores){g.lineStyle(2,0xcdb8ef,.78).lineBetween(boss.x,boss.y-(dragon?55:20),c.x,c.y-18);g.lineStyle(2,0xcdb8ef,.75).strokeEllipse(c.x,c.y+4,70,25);label(c.x,c.y-55,'封印核心','#e9caff','14px');}
  if(r.type==='channel'&&r.heal){label(boss.x,boss.y-104,'治癒儀式 '+Math.ceil(r.remaining)+'s','#d8efb5','18px');}else if(r.type==='channel'&&dangerVisible(controlPrefs)){const z=ritualZones(boss,state.stage)[0],pulse=.14+.10*Math.sin(t*.005);g.lineStyle(z.radius-z.inner,0xf08b74,pulse).strokeCircle(z.x,z.y,(z.radius+z.inner)/2);g.lineStyle(2.8,0xffae94,.8).strokeCircle(z.x,z.y,z.radius).strokeCircle(z.x,z.y,z.inner);label(boss.x,Math.max(24,boss.y-(dragon?ROSE_DRAGON.height+24:104)),'封印崩裂 '+Math.ceil(r.remaining)+'s','#ffe0a5','18px');}
 }
 for(const e of state.enemies){if(e.leap&&dangerVisible(controlPrefs)){const a=e.leap;g.fillStyle(0xe77b62,.16).fillCircle(a.tx,a.ty,a.radius);g.lineStyle(2,0xffb492,.75).strokeCircle(a.tx,a.ty,a.radius);g.lineStyle(1,0xf8bc98,.45).lineBetween(e.x,e.y,a.tx,a.ty);}}
 // Ground streaks age out quickly; the player itself moves continuously.
 for(const f of state.fx||[]){if(!['dodgeTrail','chargeTrail'].includes(f.kind))continue;if(f.fenrirPounce&&this.paint.fenrirShadow(f))continue;const charge=f.kind==='chargeTrail',back=f.style==='archerBack',a=Math.max(0,Math.min(1,f.ttl/(charge?.23:.20))),dx=f.dirX||0,dy=f.dirY||0;
  g.fillStyle(charge?0xf2d598:back?0x619c8a:0xc9e5d2,a*(back?.23:.14)).fillEllipse(f.x,f.y+8,back?39:32,back?14:12);g.lineStyle(charge?4:back?5:3,charge?0xffcc83:back?0x79c5ad:0xc9f0df,a*.65).lineBetween(f.x-dx*8,f.y+8-dy*8,f.toX,f.toY+8);
  for(const offset of (quality.cheap?[]:[-8,8]))g.lineStyle(2,back?0xd2fff0:0xf3e6c6,a*(back?.62:.42)).lineBetween(f.x-dy*offset-dx*11,f.y+4+dx*offset-dy*11,f.toX-dy*offset,f.toY+4+dx*offset);
 }
 // Moving projectiles reflect the actual engine coordinates. No impact before reaching their target.
 for(const q of state.projectiles||[]){if(q.delay>0)continue;if(q.type==='waterOrb'){if(playerRangeVisible(controlPrefs,q,state.players))g.lineStyle(1.2,0xc8faff,.65).strokeCircle(q.x,q.y,21);if(this.paint.waterEffect(q,state.time))continue;const s=q.chargeTier===2?13:q.chargeTier===1?10:7;const ink=waterOrbPosition(q);g.fillStyle(0x68d4e8,.9).fillCircle(ink.x,ink.y,s);g.fillStyle(0xe4ffff,.95).fillCircle(ink.x-2,ink.y-3,s*.45);continue;}

 const caster=state.players.find((p:any)=>p.id===q.owner);if(q.type==='fenrirTornado'){
  if(playerRangeVisible(controlPrefs,q,state.players))g.lineStyle(1.3,0xd7f5ed,.65).strokeCircle(q.x,q.y,q.radius);
  if(!this.paint.fenrirTornado(q))this.paint.worldBrush(3,q.x,q.y-q.radius*.38,q.radius*2,q.radius*1.65,.62,0,true);
  continue;
 }if(caster&&q.type!=='rain'&&playerRangeVisible(controlPrefs,q,state.players)){const r=21+(q.type==='warriorWave'?23:q.type==='moonBlade'?10:0);g.lineStyle(1.3,0xd7e9cf,.54).strokeCircle(q.x,q.y,r);}if(isMageSpiritOrb(q,caster?.job)){if(!this.paint.spiritOrb(q,battleTime))mageSpiritOrbFallback(g,q);continue;}if(isDreamSpiritBasic(q,caster?.job)){
  if(!this.paint.shot(q,caster?.job,battleTime)){const x=q.x,y=q.y-16,dx=q.dx||0,dy=q.dy||0;
   for(let i=3;i>=1;i--)g.fillStyle(0x9270b8,.16+i*.05).fillCircle(x-dx*i*7,y-dy*i*7,7-i);
   g.fillStyle(0x6c487f,.85).fillCircle(x,y,10);g.fillStyle(0xffdca0,.95).fillCircle(x,y,6);g.fillStyle(0xfff5cf).fillCircle(x,y,3);}
  continue;
 }if(this.paint.shot(q,caster?.job,battleTime)){if(q.type!=='rain'&&!archerShotLayout(q,caster?.job))projectileTrail(g,q,battleTime);continue;}projectileParticles(g,q,t,particleBudget);
  if(q.type==='rain'){rainMotion(g,q,quality.cheap);continue;}
  const x=q.x,y=q.y-15,dx=q.dx||0,dy=q.dy||0;
  if(q.type==='archerChargeArrow'){const color=q.chargeTier===2?0x83e7d8:0xffd38d;g.lineStyle(3,color,.85).lineBetween(x-dx*34,y-dy*34,x,y);g.fillStyle(0xfff0c5,.92).fillTriangle(x+dx*5,y+dy*5,x-dx*7-dy*4,y-dy*7+dx*4,x-dx*7+dy*4,y-dy*7-dx*4);}
  else if(q.type==='warriorWave'){const ang=Math.atan2(dy,dx),col=q.chargeTier===2?0xffbd65:0xd6eeed;g.lineStyle(5,col,.9).beginPath().arc(x,y,22,ang-1.25,ang+1.25).strokePath();}
  else if(q.type==='moonBlade'){const ang=Math.atan2(dy,dx);g.lineStyle(7,0xb39bff,.60).beginPath().arc(x,y,18,ang-1.25,ang+1.25).strokePath();g.lineStyle(3,0xf3e5ff,.98).beginPath().arc(x,y,19,ang-1.25,ang+1.25).strokePath();g.lineStyle(2,0xbe9cf0,.55).lineBetween(x-dx*26,y-dy*26,x,y);}
  else if(q.type==='fire'){g.fillStyle(0xf59b49,.18).fillCircle(x,y,22);g.fillStyle(0xf87a38,.9).fillCircle(x,y,12);g.fillStyle(0xffd08c).fillCircle(x,y,7);g.fillStyle(0xffefb8).fillCircle(x-dx*2,y-dy*2,3);for(let k=1;k<4;k++)g.fillStyle(0xff9964,.45/k).fillCircle(x-dx*k*9,y-dy*k*9,10-k*2);}
  else if(q.type==='foxfire'){g.fillStyle(0xffac69,.25).fillCircle(x,y,16);g.fillStyle(0xcda0ff,.85).fillCircle(x,y,10);g.fillStyle(0xffe0b3).fillCircle(x,y,5);g.lineStyle(3,0xffc888,.7).lineBetween(x-dx*22,y-dy*22,x,y);}
  else if(q.type==='vineBolt'||q.type==='vine'||(q.type==='bolt'&&caster?.job==='flower')){g.lineStyle(4,0x76b66f,.72).lineBetween(x-dx*27,y-dy*27,x,y);g.fillStyle(0xa7df91,.92).fillTriangle(x+dx*8,y+dy*8,x-dx*7-dy*4,y-dy*7+dx*4,x-dx*7+dy*4,y-dy*7-dx*4);g.lineStyle(2,0xf6d6b2,.86).lineBetween(x-dx*16,y-dy*16,x,y);}
  else if(q.type==='batChargeBolt'){g.fillStyle(0xcaa2f4,.95).fillCircle(x,y,8);g.fillStyle(0xfff0d1,.95).fillCircle(x,y,3);g.lineStyle(2,0xcaa2f4,.8).lineBetween(x-dx*20,y-dy*20,x,y);}
  else if(q.type==='summonFeather'){g.lineStyle(3,0xe4d0ff,.8).lineBetween(x-dx*19,y-dy*19,x,y);g.fillStyle(0xffe8bd).fillCircle(x,y,5);}
  else if(q.type==='bolt'){const fox=state.players.some((p:any)=>p.id===q.owner&&p.job==='fox');g.lineStyle(4,fox?0xffa46a:0xb5bcff,.55).lineBetween(x-dx*22,y-dy*22,x,y);g.fillStyle(fox?0xff8a52:0x888bdf,.65).fillCircle(x,y,9);g.fillStyle(fox?0xffe5a9:0xd9f4ff).fillCircle(x,y,5);}
  else {g.lineStyle(2,0xc49b67).lineBetween(x-dx*23,y-dy*23,x,y);g.fillStyle(0xf6e0a0).fillTriangle(x+dx*6,y+dy*6,x-dx*4-dy*4,y-dy*4+dx*4,x-dx*4+dy*4,y-dy*4-dx*4);g.lineStyle(2,0xf1d5a5,.45).lineBetween(x-dx*30,y-dy*30,x-dx*8,y-dy*8);}
 }
 drawPersistent('shot');drawPersistent('windup');
 for(const p of state.players){if(p.foxFold){const c=p.foxFold;label(c.x,c.y+22,c.until?'楓印 '+Math.max(0,c.until-state.time).toFixed(1)+'s':'楓印','#ffdc9b','11px');}if(p.foxClone){const c=p.foxClone,l=foxCaption(c,p,false);this.visuals.actor(g,{...c,job:'fox',hp:1,decoy:true},t,state.stage);label(l.x,l.y,l.text,'#debfff',l.font);}
  if(p.foxDouble?.hp>0){const c=p.foxDouble,l=foxCaption(c,p,true);this.visuals.actor(g,{...c,job:'fox',decoy:true,shadowDouble:true},t,state.stage);this.over.lineStyle(1.7,0x8fe0f6,.78).strokeEllipse(c.x,c.y+8,28,11);label(l.x,l.y,l.text,'#c3f1ff',l.font);}}

 const rescue=state.rescue;if(rescue){const flower=rescue.job==='flower',c=rescue.freed?0xd7edca:flower?0x91bf86:0xb9abff;
  g.fillStyle(c,.12).fillEllipse(rescue.x,rescue.y+6,82,34);g.lineStyle(2,c,.8).strokeEllipse(rescue.x,rescue.y+6,78,30);
  this.visuals.actor(g,{job:flower?'flower':'cat',x:rescue.x,y:rescue.y,hp:1,facing:0},t,state.stage);
  if(!rescue.freed){this.over.lineStyle(3,0xc3b6e8,.8).strokeRoundedRect(rescue.x-40,rescue.y-58,80,67,12);for(let k=-2;k<=2;k++)this.over.lineStyle(2,0xb4a4e1,.78).lineBetween(rescue.x+k*15,rescue.y-57,rescue.x+k*15,rescue.y+7);this.over.fillStyle(0xf1cd8d,.95).fillRoundedRect(rescue.x-6,rescue.y-25,12,16,3);}
  objectLabel(rescue.x,rescue.y,flower?(rescue.freed?'森羅花神・故鄉甦醒':'森羅花神・被荊棘封印'):(rescue.freed?'月影貓靈・已救出':'月影貓靈・封印中'),rescue.freed?'#e0ffce':'#e6d2ff','16px');
 }
 if(state.phase==='playing')for(const p of state.players)for(const f of (p.relicEffects||[])){
  if(f.shadow)this.visuals.actor(g,{job:'cat',x:f.x,y:f.y,hp:1,facing:f.facing,decoy:true},t,state.stage);
  sustainedMotion(g,f.field?'frost':f.shadow?'moon':f.kind==='foxClone'?'fox':f.kind==='trap'?'trap':'guard',f.x,f.y,f.r,f.field?(f.ticks-1)+f.delay:f.delay,battleTime,quality.cheap,true,this.paint.worldBrush,controlPrefs.showSkillRange);
 }
 for(const p of state.players){const b=p.chargeBat;if(p.hp>0&&b&&b.until>state.time){this.visuals.actor(g,{...b,id:p.id+'-charge-bat',kind:'shadowbat',hp:1,chargeBatVisual:true,hopHeight:5+Math.sin(b.age*14)*2},t,state.stage);g.lineStyle(1.5,b.tier===2?0xbdf4df:0xddb4ff,.7).strokeEllipse(b.x,b.y+7,30,12);label(b.x,b.y+19,'獨眼夢靈 '+Math.max(0,b.until-state.time).toFixed(1)+'s','#ddf1de','12px');}}
 for(const f of state.fx||[])if(f.kind==='iceMobDeath')this.visuals.actor(g,{...f,id:'death-'+f.owner,kind:f.monster,hp:1,iceDeath:true},t,state.stage);
 const all=[...state.enemies,...state.players,...state.players.flatMap((p:any)=>summonActors(p))].map((a:any)=>mode==='multi'&&state.partyKit?partyInterpolation.sample(a,performance.now(),a.id===id):a).sort((a,b)=>a.y-b.y);for(const o of all){if(o.fenrirBoss){this.fenrirArt.actor(g,o,state.time);continue;}const painted=(o.hp>0||!!o.job)&&this.visuals.actor(g,o,t,state.stage);creature(painted?this.over:g,o,o.id===id,t,painted);if(o.job&&o.hp>0&&o.fenrirFrozen>0)this.fenrirArt.freezeActor(o,state.time);if(o.hp>0&&iceMob(o.kind))objectLabel(o.x,Math.min(610,o.y+7),o.telegraph&&dangerVisible(controlPrefs)?iceMob(o.kind).pattern:iceMob(o.kind).name,'#ddedff','10px',1);if(o.hp>0&&o.objectiveKind)objectLabel(o.x,o.y,o.objectiveKind==='summoningNest'?'召喚巢穴':'首領力量封印',o.objectiveKind==='summoningNest'?'#ffcca4':'#dfc5ff','15px');}
 if(state.party&&state.phase==='playing'&&!state.partyLobby){
  const boss=state.enemies.find((e:any)=>e.kind==='boss'),target=boss&&state.players.find((p:any)=>p.id===(boss.telegraph?.targetId||boss.targetId));
  for(const p of state.players){if(p.hp<=0){const exhausted=(p.rescues||0)>=RESCUE_LIMIT;this.over.lineStyle(2,exhausted?0x9b8a80:0xffc582,.85).strokeEllipse(p.x,p.y,40,22);label(p.x,p.y-23,exhausted?'倒地・不可救援':'✚ 倒地','#ffd09b','14px');}else if(p.rescueCast){this.over.lineStyle(3,0xaff2ad,.85).beginPath().arc(p.x,p.y+3,22,-Math.PI/2,-Math.PI/2+Math.PI*2*(1-p.rescueCast.remaining/RESCUE_SECONDS)).strokePath();label(p.x,p.y-62,'救援 '+p.rescueCast.remaining.toFixed(1)+'s','#c1fac1','14px');}}
  if(target?.hp>0&&dangerVisible(controlPrefs)){this.over.lineStyle(3,0xf19e7b,.9).strokeEllipse(target.x,target.y+10,48,23);label(target.x,target.y-73,'◆ 首領目標','#ffd3a9','14px');}
 }

 for(const e of state.enemies){const marks=Object.values(e.waterMarks||{}).filter((m:any)=>m.until>state.time&&m.layers>0) as any[];if(marks.length&&e.hp>0){g.lineStyle(2,0x85e5f0,.85).strokeEllipse(e.x,e.y+10,45,18);label(e.x,e.y+25,'水紋 ×'+Math.max(...marks.map(m=>m.layers)),'#c6ffff','12px');}}
 for(const e of state.enemies)if(e.fenrirMark&&!fenrirBossHidden(e)&&!chapter4Hidden(e)&&!mushroomAirborne(e)&&!kingHidden(e)&&!venomHidden(e))this.paint.fenrirMark(e,state.players,state.time);
 this.visuals.defeated(g,state.stage);this.visuals.end();this.mechanisms.end();g=this.over;
 for(const p of state.players)if(p.job==='summoner'){
  for(const s of summonActors(p)){label(s.x,s.y+17,summonStatus(s,p,state.time)||SUMMONS[s.summonKind].name,'#d9ecc1','12px');}
  const e=state.enemies.find((e:any)=>e.hp>0&&e.id===p.summonTarget);if(e&&p.summonMark>0){g.lineStyle(2,0xd9a8ef,.85).strokeEllipse(e.x,e.y+13,49,18);label(e.x,e.y+26,'夢印','#dfc4f7','12px');}
 }
 for(const p of state.players)castPreparation(g,p,battleTime);
 if(state.phase==='playing')for(const p of state.players)if(mageWardActive(p,state.time)){
  const fade=Math.min(1,(p.mageWardUntil-state.time)*3),x=p.x,y=p.y;
  this.g.fillStyle(0x85d7ef,.12*fade).fillEllipse(x,y+7,48,18);
  for(const side of [-1,1]){
   const a=side<0?1.75:-1.20,b=side<0?4.45:1.38;
   g.lineStyle(5,0x80cbe8,.26*fade).beginPath().arc(x,y-10,29,a,b).strokePath();
   g.lineStyle(1.8,0xffe1a0,.88*fade).beginPath().arc(x,y-10,29,a,b).strokePath();
  }
  label(x,y+31,'靈甲 '+(p.mageWardUntil-state.time).toFixed(1)+'s','#ffe6ab','11px');
 }

 if(state.phase==='playing'&&!state.partyLobby)for(const p of state.players){
  const l=flowerChargeOrbVisual(p,battleTime,chargeMotionReduced());if(l&&!this.paint.flowerChargeOrb(p,battleTime)){
   g.fillStyle(l.color,.31).fillCircle(l.x,l.y,l.size*.35);g.fillStyle(l.color,.95).fillCircle(l.x,l.y,7);g.fillStyle(0xfff5be,.98).fillCircle(l.x,l.y,3);
   for(let i=0;i<3;i++){const a=i*2.1+l.age*5;g.fillStyle(l.color,.77).fillEllipse(l.x+Math.cos(a)*13,l.y+Math.sin(a)*10,6,3);}
  }
 }
 if(state.phase==='playing'&&!state.partyLobby)for(const p of state.players){
  const ready=state.fx.find((f:any)=>f.kind==='basicChargeReady'&&f.owner===p.id&&f.tier===chargeTier(p.basicCharge?.elapsed||0));
  const v=basicChargeVisual(p,battleTime,ready,chargeMotionReduced(),quality.cheap);if(!v)continue;
  basicChargeFloor(this.g,v);const painted=this.paint.basicCharge(v);basicChargeForeground(g,v,painted);
 }
 for(const e of state.enemies){if(e.difficultyAffix&&e.hp>0){const a=AFFIXES[e.difficultyAffix];if(a){g.lineStyle(2,a.color,.72).strokeEllipse(e.x,e.y+7,42,16);label(e.x,e.y-67,a.name,'#f5e1b0','13px');}}if(e.moonMarks>0){for(let j=0;j<e.moonMarks;j++){g.fillStyle(0xe0bdff,.95).fillCircle(e.x+(j-(e.moonMarks-1)/2)*10,e.y+16,3.4);} }if(e.foxCharm>0){label(e.x,e.y-62,'魅惑','#ffd0f8','14px');}if(e.foxVulnerable>0){g.lineStyle(3,0xf4a0e4,.85).strokeEllipse(e.x,e.y+8,78,18);label(e.x,e.y-110,'易傷 +25%','#ffd0f8','15px');}}

 enemyTacticsView(g,state,label,dangerVisible(controlPrefs));
 if(target?.hp>0&&!target.fenrirBoss&&!mushroomAirborne(target)&&!kingHidden(target)&&!venomHidden(target)){g.lineStyle(2,0xffe8a7,.68).strokeEllipse(target.x,target.y+8,target.ritualAnchor?70:isRoseDragon(state.stage,target)?146:target.kind==='boss'?76*moonKnightScale(state.stage,target):39,target.ritualAnchor?25:isRoseDragon(state.stage,target)?36:16);}
 this.inkFloats.draw(showcase?worldFloatEvents(state.fx||[],all,state.stage):state.fx||[],showcase?[]:state.enemies.filter((e:any)=>e.kind==='boss'&&e.telegraph),state.time,visualMotionScope(state));
 const effectPriority=(f:any)=>(f.kind==='enemy'&&(rosePattern(f.pattern)||rootPattern(f.pattern)||amberPattern(f.pattern)||venomPattern(f.pattern)||bloomPattern(f.pattern)||starPattern(f.pattern)||wardenPattern(f.pattern)||foxBossPattern(f.pattern)||dragonPattern(f.pattern)||kingPattern(f.pattern))||isMageComboArt(f.kind)||isClassComboArt(f.kind)||f.kind==='enemy'&&(moonPattern(f.pattern)||frostBearPattern(f.pattern)||crystalPattern(f.pattern)||treantPattern(f.pattern)||mushroomAttack(f.pattern)||f.pattern===MUSHROOM_SPLIT))?-1:['hitSpark','playerImpact'].includes(f.kind)?3:f.kind==='enemy'?2:f.owner&&state.players.some((p:any)=>p.id===f.owner)?0:1;
 for(const f of [...(state.fx||[])].sort((a,b)=>effectPriority(a)-effectPriority(b))){
 if(f.kind==='mageChargeRelease'){
  const p=state.players.find((p:any)=>p.id===f.owner),x=p?.x??f.x,y=p?.y??f.y,a=Math.min(1,f.ttl/.6),k=1-f.ttl/.85,c=f.tier===2?0xffd88c:0x9de7ff;
  for(let i=0;i<(quality.cheap?5:9);i++){
   const ang=i*2.39996+k*1.7,r=(1-k)*38+8,xx=x+Math.cos(ang)*r,yy=y-12+Math.sin(ang)*r*.85;
   g.lineStyle(3,c,a*.75).lineBetween(xx,yy,xx+Math.cos(ang)*6,yy+Math.sin(ang)*6);
   g.fillStyle(0xe8fcff,a*.9).fillCircle(xx,yy,2);
  }
  label(x,y-62,(f.tier===2?'靈甲':'聚靈')+(f.mp>0?' MP +'+Math.round(f.mp*10)/10:' MP 已滿／回魔上限'),f.tier===2?'#ffe2a5':'#c9f5ff','14px');
  continue;
 }
 if(f.kind==='flowerChargeLaunch')continue;
 if(f.kind==='flowerChargeLand'){
  const fade=Math.min(1,(1-effectProgress(f))*3.4);
  if(f.tier===2&&playerRangeVisible(controlPrefs,f,state.players))g.lineStyle(1.35,0xc4eec0,.65*fade).strokeCircle(f.x,f.y,FLOWER_CHARGE.burstRadius);
  if(!this.paint.flowerChargeLand(f))for(let i=0;i<(f.tier===2?7:4);i++){const a=i*2.39996,r=(f.tier===2?50:18)*Math.min(1,.3+effectProgress(f));g.fillStyle(i%2?0xffd4ae:0xbaf0c5,fade*.85).fillEllipse(f.x+Math.cos(a)*r,f.y+Math.sin(a)*r,11,5);}
  continue;
 }
 if(f.kind==='catChargeRelease'){
  const fade=Math.min(1,(1-effectProgress(f))*3.4);
  if(playerRangeVisible(controlPrefs,f,state.players)){
   const points=catChargeOutline(f);g.lineStyle(1.5,0xd7e9cf,fade*.75);g.beginPath();points.forEach((q:any,i:number)=>i?g.lineTo(q.x,q.y):g.moveTo(q.x,q.y));g.closePath();g.strokePath();
  }
  for(const l of this.paint.catCharge(f))for(const stroke of catChargeFallback(f,l)){g.lineStyle(stroke.width,stroke.color,l.opacity*.9);g.beginPath();stroke.points.forEach((q:any,i:number)=>i?g.lineTo(q.x,q.y):g.moveTo(q.x,q.y));g.strokePath();}
  continue;
 }
 const showRange=playerRangeVisible(controlPrefs,f,state.players),rangeKind=playerRangeKind(f,state.players);
 if(f.kind==='dodgeStart')this.paint.dodgeBrush(f);
 const numeric=combatFloat(f);if(numeric&&(f.kind==='damage'||f.kind==='hurt'||f.text==='MISS'))continue;
 if(showRange&&rangeKind==='basic'&&f.job==='lancer'&&f.kind==='lanceThrust')warriorGround(this.g,{shape:'strip',x:f.x,y:f.y,angle:f.facing||0,radius:f.radius,halfWidth:29,back:0,role:'damage'},Math.min(1,f.ttl/.25));
 if(showRange&&rangeKind==='basic'&&f.job==='fenrir'&&f.kind==='slash')warriorGround(this.g,{shape:'melee',x:f.x,y:f.y,angle:f.facing||0,radius:f.radius,halfWidth:70,back:8,role:'damage'},Math.min(1,f.ttl/.25));
 if(f.water){if(f.radius&&playerRangeVisible(controlPrefs,f,state.players)){g.lineStyle(1.3,0xb4f8ff,.63);if(f.shape)g.strokePoints(attackOutline(f),true);else if(!['waterShield','waterShieldHit'].includes(f.kind))g.strokeCircle(f.x,f.y,f.radius);}continue;}
 if(FENRIR_COMBO_KINDS.includes(f.kind)){this.paint.fenrirCombo(f);continue;}
 if(f.kind==='fenrirTornado'&&!f.wolfCast)continue;
 if(f.kind==='fenrirBloodReturn'){for(const q of fenrirBloodParticles(f,effectProgress(f))){g.fillStyle(0xc15d76,q.alpha).fillEllipse(q.x,q.y,q.size*1.7,q.size);g.fillStyle(0xf8c7ce,q.alpha*.70).fillCircle(q.x,q.y,q.size*.40);}continue;}
 const fenrirEffect=f.job==='fenrir'||state.players.some((p:any)=>p.id===f.owner&&p.job==='fenrir');
 if(fenrirEffect&&fenrirSkillFx(f,effectProgress(f))){
  const z=fenrirSkillGeometry(f);if(z&&showRange)warriorGround(this.g,z,Math.min(1,f.ttl/.25));
  this.paint.fenrirPlayerCast(f);if(f.text&&!numeric)label(f.x,f.y-25,f.text,'#c7e9ff','16px');continue;
 }
 const warriorEffect=f.job==='warrior'||state.players.some((p:any)=>p.id===f.owner&&p.job==='warrior');
 if(warriorEffect){
  const z=warriorImpactGeometry(f,'warrior'),contact=f.kind==='warriorCleave'||f.kind==='warriorCounterHit'||f.kind==='slash'&&f.text==='劍氣風暴';
  if(z||contact||warriorSkillFx(f,effectProgress(f))){
   const fade=Math.min(1,(1-effectProgress(f))*2.6);
   if(z&&showRange)warriorGround(g,z,fade);
   const painted=this.paint.warriorCast(f);
   if(!painted&&(contact||z&&!showRange)){const a=f.facing||0;g.lineStyle(4,0xffe5b4,fade).lineBetween(f.x,f.y-8,f.x+Math.cos(a)*32,f.y+Math.sin(a)*32-8);}
   if(f.text&&!numeric)label(f.x,f.y-25,f.text,'#ffe6ba','18px');
   continue;
  }
 }
 const mageEffect=f.job==='mage'||state.players.some((p:any)=>p.id===f.owner&&p.job==='mage');
 if(mageEffect){
  const z=mageImpactGeometry(f,'mage'),contact=mageContactKind(f);
  if(f.kind==='attack'&&Number.isFinite(f.toX)){const k=Math.min(1,effectProgress(f)*2.8),q={x:f.x+(f.toX-f.x)*k,y:f.y+(f.toY-f.y)*k,dx:Math.cos(f.facing||0),dy:Math.sin(f.facing||0)};if(!this.paint.spiritOrb(q,battleTime))mageSpiritOrbFallback(g,q);continue;}
  if(z||contact){
   const fade=Math.min(1,(1-effectProgress(f))*2.6);
   if(z&&showRange)mageGround(this.g,z,fade);
   if(f.kind==='starShift')mageShiftTrail(this.g,f);
   if(f.miss){label(f.x,f.y-15,'未鎖定目標','#d0c1ee','15px');continue;}
   const painted=this.paint.mageCast(f);
   if(f.kind==='lightning'&&z)animatedImpact(g,f,quality.cheap);
   if(!painted&&(contact||z&&!showRange)){g.fillStyle(0xe2c9ff,fade*.72).fillCircle(f.x,f.y-7,10);}
   if(f.text&&!numeric)label(f.x,f.y-25,f.text,'#e5d6ff','18px');
   continue;
  }
 }
 const otherClass=state.players.find((p:any)=>p.id===f.owner&&POLISHED_JOBS.includes(p.job))?.job||f.job;
 const classZone=classImpactGeometry(f,otherClass);
 if(otherClass==='cat'&&CAT_SLASH_KINDS.includes(f.kind)){
  if(showRange)classGround(this.g,classZone||{shape:'strip',x:f.x,y:f.y,angle:f.facing||0,radius:f.radius,halfWidth:f.halfWidth,back:0,role:'damage'},Math.min(1,(1-effectProgress(f))*2.6));
  for(const l of this.paint.catSlash(f,otherClass))for(const stroke of catSlashFallback(l)){
   g.lineStyle(stroke.width,stroke.color,l.opacity*stroke.alpha);
   g.beginPath();stroke.points.forEach((q:any,i:number)=>i?g.lineTo(q.x,q.y):g.moveTo(q.x,q.y));g.strokePath();
  }
  if(f.miss)label(f.x,f.y-22,'未鎖定目標','#d7c9e8','14px');continue;
 }
 // The marked contact has its own bounded burst; keep the combo caption but
 // do not paint the obsolete second overlapping combo sprite.
 if(otherClass==='cat'&&f.kind==='catReap'){if(f.text&&!numeric)label(f.x,f.y-25,f.text,'#ffe6ba','18px');continue;}
 if(otherClass==='fox'&&f.kind==='foxSoul'&&f.miss){label(f.x,f.y-22,'未鎖定目標','#d7c9e8','14px');continue;}
 if(otherClass==='fox'){
  const l=foxVisualLayout(f,'fox');
  if(l){const fade=Math.min(1,(1-effectProgress(f))*2.6);if(showRange&&l.outline&&classZone)classGround(this.g,classZone,fade*.7);
   const painted=this.paint.foxCast(f);
   if(f.kind==='foxfire'&&f.impact){for(const e of foxImpactEmbers(f,effectProgress(f),quality.cheap,!quality.animations))this.g.fillStyle(0xffcb91,e.alpha).fillCircle(e.x,e.y,e.radius);
    if(!painted)this.g.fillStyle(0xe5a9d5,.6*fade).fillEllipse(f.x,f.y,12,8);}

   // Keep a readable contact even in a full mobile effect pool; no fake area.
   if(!painted&&f.kind==='foxDoubleStrike'){const a=l.angle,dx=Math.cos(a)*l.width*.48,dy=Math.sin(a)*l.width*.48;g.lineStyle(2.5,0xb2e9ff,fade*.8).lineBetween(l.x-dx,l.y-dy,l.x+dx,l.y+dy);}
   if(!painted&&['foxSoul','foxDoubleImpact'].includes(f.kind)){g.fillStyle(f.kind==='foxSoul'?0xd2a1ff:0xc3f2ff,fade*.85).fillEllipse(f.x,f.y-14,13,9);}
   if(f.text&&!numeric)label(f.x,f.y-25,f.text,'#ffe6ba','18px');continue;
  }
 }
 if(otherClass==='summoner'&&summonVisual(f,effectProgress(f),otherClass)){
  const fade=Math.min(1,(1-effectProgress(f))*2.6);
  if(showRange){if(classZone)classGround(this.g,classZone,fade);else if(f.kind==='summonSmash'&&f.command)this.g.lineStyle(1.4,0xd9e5a1,fade*.75).strokeCircle(f.x,f.y,f.radius);}
  if(f.kind==='batChargeBeam'){if(showRange)warriorGround(this.g,{shape:'strip',x:f.x,y:f.y,angle:f.facing,radius:f.length,halfWidth:f.halfWidth,back:0,role:'damage'},fade);const painted=this.paint.summonCast(f,otherClass);g.lineStyle(painted?3:7,0xf6e2bd,fade*.92).lineBetween(f.x,f.y-9,f.toX,f.toY-9);}
  else if(!this.paint.summonCast(f,otherClass)){
   if(isDreamSpiritContact(f,otherClass)){const p=effectProgress(f),r=5+p*12,y=f.y-(f.kind==='hitSpark'?9:18);for(let i=0;i<5;i++){const a=i*2*Math.PI/5;g.fillStyle(i%2?0xeec1f4:0xffda9c,.76*fade).fillCircle(f.x+Math.cos(a)*r,y+Math.sin(a)*r,2);}}
   else g.fillStyle(0xc9d9f9,.78*fade).fillEllipse(f.x,f.y-8,14,8);}

  if(f.text&&!numeric)label(f.x,f.y-25,f.text,'#d2f8e7','16px');continue;
 }
 if(!classZone&&otherClass==='cat'&&f.kind==='moonReap'&&classPaintLayout(f,otherClass)){this.paint.classCast(f,otherClass);continue;}
 if(classZone){const fade=Math.min(1,(1-effectProgress(f))*2.6);if(showRange)classGround(this.g,classZone,fade);
  if(!['moonField','moonStepPath'].includes(f.kind)){const painted=this.paint.classCast(f,otherClass);if(!painted&&!showRange){g.fillStyle(0xd3c8ff,fade*.7).fillEllipse(f.x,f.y-9,16,9);}}
  if(f.text&&!numeric)label(f.x,f.y-25,f.text,'#ffe6ba','18px');continue;}
 const archerEffect=f.job==='archer'||state.players.some((p:any)=>p.id===f.owner&&p.job==='archer');
 if(archerEffect){
  if(!archerCastVisible(f,state.fx))continue;
  const z=archerImpactGeometry(f,'archer'),l=archerPaintLayout(f,'archer');
  if(l){const fade=Math.min(1,(1-effectProgress(f))*2.6);if(z&&showRange)archerGround(this.g,z,fade);else if(showRange&&f.kind==='windPierce'&&Number.isFinite(f.halfWidth))warriorGround(this.g,{shape:'strip',x:f.x,y:f.y,angle:f.facing||0,radius:f.pathRange||f.radius,halfWidth:f.halfWidth,back:0,role:'damage'},fade);
   const painted=this.paint.archerCast(f);
   if(!painted&&!z&&['snipe','windPierce'].includes(f.kind)){const a=l.angle;g.lineStyle(f.starLinked?5:3,f.starLinked?0xffce54:0xf7e6a8,fade*.8).lineBetween(f.x,f.y,l.x+Math.cos(a)*l.width*.48,l.y+Math.sin(a)*l.width*.48);}
   if(f.kind==='snipe'&&f.weakPoint){const x=f.toX,y=f.toY-10;for(let i=0;i<4;i++){const a=Math.PI/4+i*Math.PI/2;g.lineStyle(2.4,0xffe8a2,fade*.88).lineBetween(x+Math.cos(a)*5,y+Math.sin(a)*5,x+Math.cos(a)*19,y+Math.sin(a)*19);}if(!f.starLinked)label(x,y+24,'破綻狙擊','#ffe8b3','15px');}
   if(!painted&&f.kind==='archerStar'){for(let i=0;i<8;i++){const a=i*Math.PI/4;g.lineStyle(i%2?2:4,0xffdc78,fade*.9).lineBetween(l.x+Math.cos(a)*6,l.y+Math.sin(a)*6,l.x+Math.cos(a)*38,l.y+Math.sin(a)*38);}}
   if(f.text&&!numeric)label(f.x,f.y-25,f.text,'#ffe6ba','18px');continue;
  }
 }
 if(showcase&&['slash','attack','hitSpark','playerImpact'].includes(f.kind)){const caster=state.players.find((a:any)=>a.id===f.owner),near=state.enemies.find((a:any)=>Math.hypot(a.x-f.x,a.y-9-f.y)<24);if(this.paint.forestCast(f,caster?.job||f.job,near)){if(f.kind==='hitSpark'&&f.heavy&&!this.impactSeen.has(f)){this.impactSeen.add(f);if(mode==='solo'&&quality.shake&&Math.hypot((self?.x||0)-f.x,(self?.y||0)-f.y)<320)this.cameras.main.shake(65,.0015);}continue;}}
 // Give profession-specific paintings first refusal, with the existing graphics as pool fallback.
 if(f.kind==='chapter5Strike'){this.chapter5Art.impact(g,f,this.paint);continue;}if(f.kind==='chapter4Strike'){this.chapter4Art.impact(g,f);continue;}if(f.kind==='iceMobDeath')continue;
 if(f.kind==='enemy'&&iceMob(f.monster)){this.paint.iceMobImpact(f);continue;}
 if(f.kind==='fenrirStrike'||f.kind==='fenrirTransform'){this.fenrirArt.effect(f);continue;}if(f.kind==='enemy'&&rosePattern(f.pattern)){roseImpact(this.g,f,this.paint.roseSprite);continue;}if(f.kind==='rootHeal'){rootHealView(this.g,f,this.paint.rootSprite,this.paint.worldBrush);continue;}if(f.kind==='enemy'&&rootPattern(f.pattern)){rootImpact(this.g,f,this.paint.rootSprite);continue;}if(f.kind==='enemy'&&amberPattern(f.pattern)){amberImpact(g,f,this.paint.amberSprite);continue;}if(f.kind==='enemy'&&venomPattern(f.pattern)){venomImpact(g,f,this.paint.venomSprite);continue;}if(f.kind==='enemy'&&bloomPattern(f.pattern)){bloomImpact(g,f,this.paint.bloomSprite);continue;}if(f.kind==='enemy'&&starPattern(f.pattern)){starImpact(g,f,this.paint.starSprite);continue;}if(f.kind==='wardenTether'||f.kind==='enemy'&&wardenPattern(f.pattern)){wardenImpact(g,f,this.paint.wardenSprite,this.paint.worldBrush);continue;}if(f.kind==='enemy'&&foxBossPattern(f.pattern)){foxImpact(g,f,this.paint.foxBossSprite,this.paint.foxBossClone,this.paint.foxGhostSprite,this.paint.worldBrush);continue;}if(f.kind==='enemy'&&kingPattern(f.pattern)){kingImpact(g,f,this.paint.kingSprite,this.paint.kingAfterimage,147);continue;}if(f.kind==='enemy'&&dragonPattern(f.pattern)){dragonImpact(g,f,this.paint.dragonSprite,quality.cheap);continue;}if(f.kind==='enemy'&&moonPattern(f.pattern)){moonImpact(g,f,quality.cheap,this.g,this.moonCollapse,this.moonCollapse.crescent);continue;}if(f.kind==='enemy'&&crystalPattern(f.pattern)){crystalImpact(g,f,quality.cheap,this.paint.worldBrush)||this.paint.bossBrush(f);continue;}if(f.kind==='enemy'&&treantPattern(f.pattern)){treantImpact(g,f,quality.cheap,this.treantVines,state.enemies.find((e:any)=>e.id===f.owner));if(!['藤刺反擊','食人花種彈'].includes(f.pattern))this.paint.bossBrush(f,showcase);continue;}
 if(f.kind==='enemy'&&(mushroomAttack(f.pattern)||f.pattern===MUSHROOM_SPLIT)){mushroomImpact(g,f,quality.cheap,this.paint.worldBrush)||this.paint.bossBrush(f);if(f.text&&!numeric)label(f.x,f.y-50,f.text,'#e8d0ff','18px');continue;}if(f.kind==='enemy'&&frostBearPattern(f.pattern)){const painted=this.paint.frostBear(f,state.enemies.find((e:any)=>e.id===f.owner));frostBearImpact(g,f,quality.cheap,painted);continue;}
 if(['vineBolt','vineImpact','healBloom','bloomField','bloomBurst'].includes(f.kind)&&this.paint.cast(f,'flower')){
  if(showRange&&!['vineBolt','vineImpact'].includes(f.kind)){const p=Math.max(0,Math.min(1,1-f.ttl/(f.visualDuration||.7)));g.lineStyle(1.6,0xcaf0af,(1-p)*.66).strokeCircle(f.x,f.y,f.radius);}
  if(f.text&&!numeric)label(f.x,f.y-25,f.text,'#ddf4c1','18px');continue;
 }
 if(f.kind==='lightning'){const caster=state.players.find((p:any)=>p.id===f.owner);this.paint.cast(f,caster?.job||f.job);animatedImpact(g,f,quality.cheap);if(f.text&&!numeric)label(f.x,f.y-25,f.text,'#ffe6ba','18px');continue;}
 if(f.kind==='enemy'&&!f.text&&f.radius>0){const b=enemyImpactBrush(f,state.stage),p=effectProgress(f),r=f.radius;
  if(b&&this.paint.worldBrush(b.frame,f.x,f.y,b.ground?r*2:r*1.4,b.ground?r*2:r*1.4,Math.min(.95,(1-p)*1.7),0,true)){
   g.lineStyle(1.8,b.ground?0xead8b6:0xf2d4a7,(1-p)*.7).strokeCircle(f.x,f.y,r);if(f.inner)g.strokeCircle(f.x,f.y,f.inner);continue;
  }}
 if(f.kind==='enemy'&&animatedImpact(g,f,quality.cheap)){if(f.text&&!numeric)label(f.x,f.y-25,f.text,'#ffe6ba','18px');continue;}
 if(f.kind==='slash'&&f.chain){const a=f.facing||0,phase=Math.max(0,Math.min(1,1-f.ttl/(f.visualDuration||.42))),r=f.radius*(.67+.13*phase),alpha=(1-phase)*.85,side=f.chain===2?-1:1,start=a-side*1.1,end=start+side*(.6+1.6*phase);g.lineStyle(f.chain===3?5:2.4,f.job==='cat'?0xe8d3ff:0xffe1a0,alpha).beginPath().arc(f.x,f.y,r,Math.min(start,end),Math.max(start,end)).strokePath();if(f.chain===3)g.lineStyle(2,0xfff4d5,alpha).beginPath().arc(f.x,f.y,r+8,a-1.16,a+1.16).strokePath();}
 const caster=state.players.find((p:any)=>p.id===f.owner),painted=this.paint.cast(f,caster?.job||f.job);
 if(painted){if(f.kind==='enemy'&&f.radius){g.lineStyle(1.6,0xf4dbbb,.30).strokeCircle(f.x,f.y,f.radius);if(f.inner)g.strokeCircle(f.x,f.y,f.inner);}if(f.text&&!numeric)label(f.x,f.y-25,f.text,f.kind==='heal'?'#ccf2c0':'#ffe6ba','18px');if(f.kind==='hitSpark'&&f.heavy&&!this.impactSeen.has(f)){this.impactSeen.add(f);if(mode==='solo'&&quality.shake&&Math.hypot((self?.x||0)-f.x,(self?.y||0)-f.y)<320)this.cameras.main.shake(65,.0015);}continue;}
  if(f.kind==='enemy'&&!f.text&&f.radius>0){const b=enemyFallbackBrush(f,state.stage),p=effectProgress(f),r=f.radius,sz=r*(b?.ground?2:1.4);
  if(b&&this.paint.worldBrush(b.frame,f.x,f.y,sz,sz,Math.min(.95,(1-p)*1.6),0,true)){g.lineStyle(1.5,0xf2d9ba,(1-p)*.6).strokeCircle(f.x,f.y,r);if(f.inner)g.strokeCircle(f.x,f.y,f.inner);continue;}}
  if(isClassComboArt(f.kind)){const l=playerFxLayout(f,caster?.job),a=Math.max(0,1-effectProgress(f));if(l){for(let j=0;j<5;j++){const q=j*Math.PI*2/5,x=l.x+Math.cos(q)*l.size*.29*(1-a*.5),y=l.y+Math.sin(q)*l.size*.23*(1-a*.5);g.lineStyle(2,0xffefc9,a).lineBetween(x-5,y,x+5,y).lineBetween(x,y-5,x,y+5);}}if(f.text&&!numeric)label(f.x,f.y-25,f.text,'#ffe6ba','18px');continue;}
  if(isMageComboArt(f.kind)){
   const l=playerFxLayout(f,'mage'),a=Math.max(0,1-effectProgress(f));if(l){
    const fire=f.kind==='mageMagmaIgnition'||f.kind==='magePhoenixFlare',col=fire?0xffa04a:f.kind==='mageFrostFlame'?0xb9dce5:0xb6c8ff,r=l.size*.34*(1-.35*a);
    for(let j=0;j<(quality.cheap?5:8);j++){const q=j*Math.PI*2/(quality.cheap?5:8)+a,x=l.x+Math.cos(q)*r,y=l.y+Math.sin(q)*r;g.fillStyle(col,.85*a).fillTriangle(x,y,x-Math.cos(q)*14+Math.sin(q)*5,y-Math.sin(q)*14-Math.cos(q)*5,x-Math.cos(q)*14-Math.sin(q)*5,y-Math.sin(q)*14+Math.cos(q)*5);}
    if(f.kind==='magePhoenixFlare')for(const side of [-1,1]){g.fillStyle(0xffba50,.85*a).fillTriangle(l.x,l.y+8,l.x+side*r*1.55,l.y-r*.7,l.x+side*r*.5,l.y+r*.22);}
   }continue;
  }
  if(f.kind==='foxDoubleStrike'||f.kind==='foxDoubleImpact'){
   const l=playerFxLayout(f,'fox'),a=Math.max(0,1-effectProgress(f));if(l){
    if(f.kind==='foxDoubleStrike'){const dx=Math.cos(l.angle),dy=Math.sin(l.angle);g.fillStyle(0x9bbdff,a*.82).fillTriangle(l.x+dx*13,l.y+dy*13,l.x-dx*26+dy*9,l.y-dy*26-dx*9,l.x-dx*26-dy*9,l.y-dy*26+dx*9);g.lineStyle(3,0xe7fbff,a).lineBetween(l.x-dx*19,l.y-dy*19,l.x+dx*12,l.y+dy*12);}
    else for(let j=0;j<5;j++){const q=j*Math.PI*2/5+f.facing,x=l.x+Math.cos(q)*(7+18*(1-a)),y=l.y+Math.sin(q)*(7+18*(1-a));g.lineStyle(3,0xb9dbff,a).lineBetween(x,y,x+Math.cos(q)*13,y+Math.sin(q)*13);}
   }continue;
  }
  if(animatedImpact(g,f,quality.cheap)){if(f.text&&!numeric)label(f.x,f.y-25,f.text,'#ffe6ba','18px');continue;}
  if(f.kind.startsWith('lance')){const a=Math.min(1,f.ttl/.28),r=f.radius||35,ang=f.facing||0,c=0x9ef0cd;if(f.kind==='lanceSweep'){g.fillStyle(c,.10*a).fillCircle(f.x,f.y,r);for(let i=0;i<3;i++)g.lineStyle(5-i,c,a*.8).beginPath().arc(f.x,f.y,r*(.76+i*.1),ang+i*2.1,ang+i*2.1+2).strokePath();}else if(f.kind==='lanceParry'){g.lineStyle(4,c,a).strokeCircle(f.x,f.y,r);g.lineStyle(2,0xffe8ad,a).beginPath().arc(f.x,f.y,r+7,ang-1.4,ang+1.4).strokePath();}else{const dx=Math.cos(ang),dy=Math.sin(ang);g.fillStyle(c,.18*a).fillTriangle(f.x-dy*20,f.y+dx*20,f.x+dy*20,f.y-dx*20,f.x+dx*r,f.y+dy*r);g.lineStyle(5,c,a*.9).lineBetween(f.x,f.y,f.x+dx*r,f.y+dy*r);g.lineStyle(2,0xfff3c1,a).lineBetween(f.x,f.y,f.x+dx*r,f.y+dy*r);}if(f.text&&!numeric)label(f.x,f.y-25,f.text,'#e0ffdc','18px');continue;}
 if(f.kind==='blessing')blessingLight(g,f,t,particleBudget);else skillParticles(g,f,t,particleBudget);
 if(f.kind==='archerChargeContact'&&f.slowed){const fade=Math.min(1,(1-effectProgress(f))*2.6);g.lineStyle(2,0xb4e8f1,fade*.78).lineBetween(f.x-8,f.y+10,f.x+8,f.y+10);label(f.x,f.y+23,'緩速','#c5f1f3','13px');continue;}
 if(['dodgeStart','dodgeTrail','chargeStart','chargeTrail','fireLaunch','boltLaunch','arrowLaunch','basicChargeReady','warriorWaveLaunch','warriorWaveHit','archerChargeLaunch','archerChargeContact'].includes(f.kind))continue;
 if(f.kind==='hitSpark'||f.kind==='playerImpact'){const a=Math.max(0,f.ttl/.20),col=f.kind==='playerImpact'?0xff8d74:f.crit?0xffdb82:f.kindOfHit==='fire'?0xff975a:f.kindOfHit==='ice'?0xc6fbff:0xffead1;
  for(let k=0;k<(quality.cheap?3:f.heavy?8:5);k++){const angle=k*Math.PI*2/(quality.cheap?3:f.heavy?8:5),r=(f.radius||17)*(1.2-a*.4);const xx=f.x+Math.cos(angle)*r,yy=f.y+Math.sin(angle)*r;g.lineStyle(f.heavy?3:2,col,a*.85).lineBetween(xx,yy,xx+Math.cos(angle)*7,yy+Math.sin(angle)*7);}
  g.fillStyle(col,a*.28).fillCircle(f.x,f.y,8*a);if(f.heavy&&!this.impactSeen.has(f)){this.impactSeen.add(f);if(mode==='solo'&&quality.shake&&Math.hypot((self?.x||0)-f.x,(self?.y||0)-f.y)<320)this.cameras.main.shake(65,.0015);}continue;
 }
 if(f.kind==='slash'){const a=f.facing||0;g.lineStyle(8,f.job==='cat'?0xdac1ff:0xffe0a0,.76).beginPath().arc(f.x,f.y,f.radius*.65,a-1.05,a+1.05).strokePath();g.lineStyle(2,0xfff9e2,.95).beginPath().arc(f.x,f.y,f.radius*.76,a-1.15,a+1.15).strokePath();continue;}
 if(f.kind==='rainMark'){if(showRange)g.lineStyle(2,0xc5e6a5,.75).strokeCircle(f.x,f.y,f.radius);continue;}
 if(f.kind==='fire'&&f.impact){const a=Math.min(1,f.ttl/.42);g.fillStyle(0xf7793b,a*.15).fillCircle(f.x,f.y,f.radius);for(let k=0;k<9;k++){const angle=k*Math.PI/4.5,r=f.radius*(1-a*.45);g.fillStyle(k%2?0xffcb72:0xe66a39,.78*a).fillCircle(f.x+Math.cos(angle)*r,f.y+Math.sin(angle)*r,6+9*a);}continue;}
 const colors:Record<string,number>={dash:0xccf6eb,enemy:0xfa866b,fire:0xff9951,ice:0xa6dfff,lightning:0xe6c5ff,guard:0x9ce5f4,break:0xe98b85,rain:0xbce99c,trap:0xe8c577,combo:0xc6bbff};
 if(['moonBlade','moonStep','moonField','moonBurst'].includes(f.kind)){const a=Math.min(1,f.ttl/.45),r=f.radius||30;g.lineStyle(3,0xe9d9ff,.9*a).strokeCircle(f.x,f.y,r*(.65+.35*(1-a)));g.fillStyle(0xb0a2ff,.11*a).fillCircle(f.x,f.y,r);for(let j=0;j<(quality.cheap?3:6);j++){const ang=j*Math.PI*2/(quality.cheap?3:6)+(1-a)*1.6;g.lineStyle(3,0xcab8ff,.85*a).beginPath().arc(f.x,f.y,r*.83,ang,ang+.43).strokePath();}if(f.text&&!numeric)label(f.x,f.y-30,f.text,'#e8d7ff','18px');continue;}
 if(f.kind==='enemy'&&['幽鎖追擊','月鎖束縛','鎖月囚籠'].includes(f.pattern)){const a=Math.min(1,f.ttl/.42),cnt=quality.cheap?6:10;g.lineStyle(3,0xcab6f1,.75*a).strokeCircle(f.x,f.y,f.radius);if(f.inner)g.lineStyle(2,0xe5d0ff,.9*a).strokeCircle(f.x,f.y,f.inner);for(let j=0;j<cnt;j++){const q=j*Math.PI*2/cnt,rr=f.radius*(.55+.45*(1-a)),x=f.x+Math.cos(q)*rr,y=f.y+Math.sin(q)*rr;g.lineStyle(3,0xc2a7f0,.9*a).strokeEllipse(x,y,17,8);g.lineStyle(1,0xffe2b0,.9*a).strokeEllipse(x,y,12,5);}if(Number.isFinite(f.fromX))g.lineStyle(2,0xd4baef,.5*a).lineBetween(f.fromX,f.fromY,f.x,f.y);continue;}
 if(f.kind==='enemy'&&f.pattern&&!f.text){const a=Math.min(1,f.ttl/.42),r=f.radius||45,pattern=f.pattern;
  const poison=pattern==='毒霧'||pattern==='毒沼湧泉',ice=pattern==='連環冰爆'||pattern==='冰霜裂縫',fire=/火|熔|燼|龍息/.test(pattern),moon=/月|幻|影|鏡/.test(pattern),c=poison?0xa4df78:ice?0x9ddcff:fire?0xff9856:moon?0xc8b5fd:0xf3c39a;
  if(f.inner){g.lineStyle(r-f.inner,c,.22*a).strokeCircle(f.x,f.y,(r+f.inner)/2);g.lineStyle(3,c,.88*a).strokeCircle(f.x,f.y,r).strokeCircle(f.x,f.y,f.inner);}else{g.fillStyle(c,.19*a).fillCircle(f.x,f.y,r);g.lineStyle(3,c,.92*a).strokeCircle(f.x,f.y,r*(.55+.45*(1-a)));}
  const n=Math.min(particleBudget.left,quality.cheap?4:8);particleBudget.left-=n;
  if(!f.inner)for(let j=0;j<n;j++){const ang=j*Math.PI*2/Math.max(n,1)+.6,rr=r*(.26+.68*(1-a)),xx=f.x+Math.cos(ang)*rr,yy=f.y+Math.sin(ang)*rr;
   if(ice||fire){g.fillStyle(c,.8*a).fillTriangle(xx-5,yy+4,xx+5,yy+4,xx,yy-(ice?19:17)*a);g.lineStyle(1,0xffedc8,.65*a).lineBetween(xx,yy-12*a,xx,yy+2);}
   else if(poison){g.fillStyle(c,.68*a).fillCircle(xx,yy,4+4*a);}
   else {g.lineStyle(3,c,.9*a).beginPath().arc(f.x,f.y,rr,ang-.25,ang+.25).strokePath();}
  }
  if(!f.inner&&Number.isFinite(f.fromX)&&Math.hypot(f.x-f.fromX,f.y-f.fromY)>60){g.lineStyle(2,c,.6*a).lineBetween(f.fromX,f.fromY,f.x,f.y);g.fillStyle(c,.75*a).fillCircle(f.x,f.y,5);}
  continue;}
 if(['foxOrbit','foxClone','foxCharm','foxRelease','foxfire'].includes(f.kind)){const c=f.kind==='foxCharm'||f.kind==='foxClone'?0xd9a5fa:0xffc17a,alpha=Math.min(1,f.ttl/.45),r=f.radius||35;g.fillStyle(c,.13*alpha).fillCircle(f.x,f.y,r);if(showRange)g.lineStyle(3,c,.85*alpha).strokeCircle(f.x,f.y,r);if(f.kind==='foxRelease'){g.lineStyle(3,0xffead0,.9*alpha).strokeCircle(f.x,f.y,r*.65);}if(Number.isFinite(f.fromX))g.lineStyle(3,c,.8*alpha).lineBetween(f.fromX,f.fromY,f.x,f.y);continue;}
 const c=colors[f.kind]??0xffe09a,r=f.radius||18;
 if(f.text&&!numeric){const fontSize=f.kind==='damage'||f.kind==='hurt'?'25px':'18px',color=f.kind==='hurt'?'#ff9e8d':f.kind==='loot'?'#ffe6a4':f.kind==='blessing'||f.kind==='heal'?'#dff9d3':'#fff5c1';let l=this.labels[labelIndex++];if(!l){l=this.add.text(0,0,'',{fontFamily:'system-ui',fontSize,fontStyle:'bold',color,stroke:'#17231c',strokeThickness:4}).setOrigin(.5).setDepth(10);this.labels.push(l);}l.setPosition(f.x,f.y-(.7-Math.min(.7,f.ttl))*38).setVisible(true);if(l.text!==f.text)l.setText(f.text);if(l.style.fontSize!==fontSize)l.setFontSize(fontSize);if(l.style.color!==color)l.setColor(color);continue;}
 if(f.kind==='spin'){const a=Math.min(1,f.ttl/.33),angle=(f.facing||0)+(1-a)*Math.PI*2;g.fillStyle(0xeecd8e,a*.09).fillCircle(f.x,f.y,r);for(let k=0;k<3;k++){g.lineStyle(5-k,0xffe5ac,a*.85).beginPath().arc(f.x,f.y,r*(.60+k*.13),angle+k*.8,angle+2.4+k*.8).strokePath();}continue;}
 if(f.kind==='break'){const ang=f.facing||0,a=Math.min(1,f.ttl/.33);g.fillStyle(0xf07866,a*.13).fillTriangle(f.x,f.y,f.x+Math.cos(ang-.8)*r,f.y+Math.sin(ang-.8)*r,f.x+Math.cos(ang+.8)*r,f.y+Math.sin(ang+.8)*r);for(let k=-1;k<=1;k++)g.lineStyle(4,0xffa78e,a*.85).lineBetween(f.x-Math.sin(ang)*k*13,f.y+Math.cos(ang)*k*13,f.x+Math.cos(ang+k*.30)*r*.85,f.y+Math.sin(ang+k*.30)*r*.85);continue;}
 if(f.kind==='ice'){const a=Math.min(1,f.ttl/.33);g.fillStyle(0x99dbff,.10*a).fillCircle(f.x,f.y,r);for(let k=0;k<8;k++){const angle=k*Math.PI/4,xx=f.x+Math.cos(angle)*r*.66,yy=f.y+Math.sin(angle)*r*.66;g.fillStyle(0xabdfff,.72*a).fillTriangle(xx-8,yy,xx,yy-24*a,xx+8,yy);g.lineStyle(2,0xe1f6ff,a).lineBetween(xx,yy-24*a,xx,yy); }continue;}
 if(f.kind==='lightning'){const a=Math.min(1,f.ttl/.33);g.fillStyle(0xc2b1ff,.14*a).fillCircle(f.x,f.y,r);for(let k=0;k<4;k++){const angle=k*Math.PI/2,xx=f.x+Math.cos(angle)*r*.5,yy=f.y+Math.sin(angle)*r*.5;g.lineStyle(4,0xd8c8ff,a).lineBetween(xx-12,yy-72,xx+7,yy-41).lineBetween(xx+7,yy-41,xx-5,yy-25).lineBetween(xx-5,yy-25,xx,yy);g.lineStyle(1,0xffffff,a).lineBetween(xx-12,yy-72,xx+7,yy-41).lineBetween(xx+7,yy-41,xx-5,yy-25).lineBetween(xx-5,yy-25,xx,yy);}continue;}
 if(f.kind==='guard'){const a=Math.min(1,f.ttl/.33);g.fillStyle(0x9de5ef,.12*a).fillCircle(f.x,f.y-10,r);g.lineStyle(3,0xbaf5eb,a*.8).strokeCircle(f.x,f.y-10,r);for(let k=0;k<6;k++){const ang=k*Math.PI/3;const x=f.x+Math.cos(ang)*r*.8,y=f.y-10+Math.sin(ang)*r*.8;g.lineStyle(2,0xe2f6ea,a).lineBetween(x,y-4,x,y+4);}continue;}
 if(f.kind==='rain'&&f.impact){const a=Math.min(1,f.ttl/.42);g.fillStyle(0xc9e9a0,a*.13).fillCircle(f.x,f.y,r);for(let k=0;k<11;k++){const ang=k*Math.PI*2/11,rr=r*(.3+(k%3)*.26),x=f.x+Math.cos(ang)*rr,y=f.y+Math.sin(ang)*rr;g.lineStyle(2,0xffe3b0,a*.9).lineBetween(x-7,y-21,x,y);g.fillStyle(0xd3e9a9,a*.5).fillCircle(x,y,3);}continue;}
 if(f.kind==='charge'&&f.impact){const angle=f.facing||0;g.fillStyle(0xfce1a2,.14).fillCircle(f.x,f.y,r);g.lineStyle(7,0xffdda0,.9*Math.min(1,f.ttl/.20)).beginPath().arc(f.x,f.y,r*.72,angle-1.2,angle+1.2).strokePath();g.lineStyle(2,0xfff3d1,.75).beginPath().arc(f.x,f.y,r*.91,angle-1.15,angle+1.15).strokePath();continue;}
 if(showRange||!rangeKind){if(f.inner){g.lineStyle(r-f.inner,c,.22).strokeCircle(f.x,f.y,(r+f.inner)/2);g.lineStyle(3,c,.85).strokeCircle(f.x,f.y,r).strokeCircle(f.x,f.y,f.inner);}else{g.fillStyle(c,.19).fillCircle(f.x,f.y,r);g.lineStyle(3,c,.85).strokeCircle(f.x,f.y,r);}}else{g.fillStyle(c,.58).fillCircle(f.x,f.y-8,8);}
 if(Number.isFinite(f.fromX))g.lineStyle(5,c,.8).lineBetween(f.fromX,f.fromY,f.x,f.y);
 if(Number.isFinite(f.toX)&&f.kind==='attack')g.lineStyle(4,c,.86).lineBetween(f.x,f.y,f.toX,f.toY);
 if(f.kind==='rain'||f.kind==='lightning'||f.kind==='ice')for(let n=0;n<8;n++){const a=n*Math.PI/4;g.lineStyle(3,c,.85).lineBetween(f.x+Math.cos(a)*r*.75,f.y+Math.sin(a)*r*.75-22,f.x+Math.cos(a)*r*.75,f.y+Math.sin(a)*r*.75);}
 }
 this.paint.end();this.riceArt.end();this.chapter5Art.end();this.chapter4Art.end();this.fenrirArt.end();for(let i=labelIndex;i<this.labels.length;i++)this.labels[i].setVisible(false);
 const propSprites=[...this.visuals.gates.slice(0,this.visuals.gateUsed),...this.visuals.chests.slice(0,this.visuals.chestUsed),...this.visuals.shrines.slice(0,this.visuals.shrineUsed),...this.discoveryArt.props(),...this.mechanisms.props()];
 const propExtra=[...state.enemies.filter((e:any)=>e.hp>0&&iceMob(e.kind)).map((e:any)=>({x:e.x-30,y:e.y-63,w:60,h:72})),...this.discoveryArt.avoidRects(),...this.labels.slice(0,labelIndex).filter(l=>l.visible).map(l=>{const b=l.getBounds();return {x:b.x,y:b.y,w:b.width,h:b.height};}),...state.players.filter((p:any)=>p.hp>0).map((p:any)=>({x:p.x-18,y:p.y-55,w:36,h:67})),...state.enemies.filter((e:any)=>e.hp>0&&e.objectiveKind).map((e:any)=>({x:e.x-43,y:e.y-76,w:86,h:88})),...(state.rescue?[{x:state.rescue.x-42,y:state.rescue.y-110,w:84,h:122}]:[]),...(room?.type==='corridor'&&room.rest?.selected&&!room.rest.choice?room.rest.options.filter((o:any)=>o.id===room.rest.selected).map((o:any)=>({x:o.x-30,y:o.y+42,w:60,h:6})):[]),...propSprites.filter((s:any)=>s.texture.key==='rune-console').map((s:any)=>({x:s.x-22,y:s.y-122,w:44,h:42}))];
 this.propLabels.render(this.cameras.main,this.game.canvas,propSprites,propExtra,$('runeInteract'));

 }
}
if(riceTrial){trialLoadStatus('正在準備遊戲素材…');trialTimeout=window.setTimeout(()=>trialLoadStatus('素材載入時間較長，請使用相容模式重新載入。',true),45000);}
const game=new Phaser.Game({type:trialCanvas?Phaser.CANVAS:Phaser.AUTO,...(riceTrial?{loader:{maxParallelDownloads:6}}:{}),parent:'canvas',width:960,height:640,backgroundColor:'#294a3a',scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH,autoRound:true},scene:Arena,fps:{target:quality.fps,limit:quality.fps===30?0:61,forceSetTimeOut:quality.fps===30,smoothStep:false},render:{antialias:true,antialiasGL:!quality.cheap,powerPreference:quality.cheap?'low-power':'default'}});

// Refresh only when the actual play area changes (start/leave or viewport rotation).
// HUD content, Boss phases and resource labels never resize the arena.
const arenaResizer=new ResizeObserver(()=>{requestAnimationFrame(()=>{if(game.scale.canvas){game.scale.getParentBounds();game.scale.refresh();}});});
arenaResizer.observe($('canvas'));

let lastTrialSelection:{main:string,companions:string[],mode:string,difficulty:string}|null=null;
function trialAvailable(j:string){return TRIAL_JOBS.includes(j)&&!isSuspendedJob(j)&&(j==='fox'?unlockedFox():j==='cat'?unlockedCat():j==='flower'?unlockedFlower():j==='summoner'?unlockedSummoner():j==='fenrir'?unlockedFenrir():j==='water'?unlockedWater():true);}
function openFenrirPartyPicker(selected='warrior',selectedDifficulty='normal'){
 if(mode&&!(mode==='solo'&&state?.fenrirBossPreview&&['won','lost'].includes(state.phase)))return;
 document.getElementById('fenrirPartyPicker')?.remove();
 const available=TRIAL_JOBS.filter(trialAvailable),initial=available.includes(selected)?selected:available[0]||'warrior';
 let main=initial,companions=(lastTrialSelection?.companions||[]).filter(j=>available.includes(j)&&j!==main).slice(0,3),trialMode=lastTrialSelection?.mode||'practice',tier=difficultyId(selectedDifficulty||lastTrialSelection?.difficulty);
 // Disposable preview players are sanitized snapshots, not live profile objects.
 const profiles=Object.fromEntries(available.map(j=>[j,withRosterUnlocks(readProfile(j),readRoster())])), previews=Object.fromEntries(available.map(j=>[j,createFenrirBossPreview(j,profiles[j]).players[0]]));
 const overlay=document.createElement('div');overlay.id='fenrirPartyPicker';overlay.className='fenrirPartyPicker';overlay.setAttribute('role','dialog');overlay.setAttribute('aria-modal','true');overlay.setAttribute('aria-label','孤狼雪境・正式挑戰與AI試玩');
 const panel=document.createElement('div');panel.className='fenrirPartyPanel';
 const make=(tag:string,text='')=>{const e=document.createElement(tag);e.textContent=text;return e;};
 const title=make('h2','孤狼雪境・出戰編隊'),desc=make('p','須先通關第19關並符合所選難度解鎖條件。單人正式通關可取得經驗、通關紀錄並解鎖芬里爾；選擇 AI 隊友即為無獎勵試玩。');
 const mainSelect=document.createElement('select');mainSelect.setAttribute('aria-label','自己操控的職業');for(const j of available)mainSelect.append(new Option(jobs[j].name+' Lv.'+previews[j].profile.level,j));mainSelect.value=main;
 const modeRow=document.createElement('div');modeRow.className='fenrirTrialModes';const practice=make('button','練習・固定 HP') as HTMLButtonElement,challenge=make('button','組隊挑戰・人數 HP') as HTMLButtonElement;practice.type=challenge.type='button';modeRow.append(practice,challenge);
 const tierRow=document.createElement('div');tierRow.className='fenrirTrialModes fenrirDifficultyModes';const tierButtons=DIFFICULTY_IDS.map(d=>{const b=make('button',difficultyInfo(d).name) as HTMLButtonElement;b.type='button';b.dataset.fenrirDifficulty=d;b.onclick=()=>{tier=d;render();};tierRow.append(b);return b;});
 const list=document.createElement('div');list.className='fenrirPartyGrid';const info=make('p'),links=make('div');links.className='trialLinks';
 const footer=document.createElement('div');footer.className='fenrirPartyFooter';const cancel=make('button','返回') as HTMLButtonElement,go=make('button','開始試玩') as HTMLButtonElement;cancel.type=go.type='button';footer.append(cancel,go);
 const render=()=>{
  for(const b of tierButtons)b.setAttribute('aria-pressed',String(b.dataset.fenrirDifficulty===tier));modeRow.hidden=companions.length===0;
  practice.setAttribute('aria-pressed',String(trialMode==='practice'));challenge.setAttribute('aria-pressed',String(trialMode==='challenge'));
  list.replaceChildren(...TRIAL_JOBS.map(j=>{
   const selected=j===main,on=companions.includes(j),p=previews[j],b=make('button') as HTMLButtonElement;b.type='button';b.className='fenrirPartyCard';b.disabled=!p||selected||(!on&&companions.length>=3);b.setAttribute('aria-pressed',String(selected||on));b.dataset.job=j;
   const portrait=Object.assign(document.createElement('img'),{src:partyRoleArt(j),alt:''});portrait.setAttribute('aria-hidden','true');
   const data=make('div');data.append(make('b',jobs[j].name+(selected?'・自己':on?'・AI':'')),make('small',p?'Lv.'+p.profile.level+' · HP '+p.maxHp+' / MP '+p.maxMp:'尚未解鎖'),make('span',p?[0,1,2,3].map(i=>skillAtSlot(p,i)?.name).join('・'):'保留原解鎖條件'));
   b.append(portrait,data);b.onclick=()=>{companions=on?companions.filter(k=>k!==j):[...companions,j].slice(0,3);render();};return b;
  }));
  const people=[main,...companions].map(j=>previews[j]);const reason=fenrirStageReason(profiles[main],tier),blocked=!!reason;info.textContent='隊伍 '+people.length+'/4 · '+difficultyInfo(tier).name+' · 芬里爾 HP '+fenrirStageHP(trialBossHp(trialMode,people.length),tier).toLocaleString('zh-TW')+' · 傷害 ×'+fenrirStageDamage(tier)+(blocked?' · 🔒 '+reason:companions.length?' · AI協助無經驗／解鎖／正式紀錄':' · 通關經驗 '+(profiles[main].level>=MAX_LEVEL?'已滿等':fenrirStageXP(tier)));go.disabled=blocked||(!companions.length&&hasSuspendedRun());if(!companions.length&&hasSuspendedRun())info.textContent+=' · 請先繼續或放棄暫存遠征';
  const possible=trialLinkAvailability(people,skillAtSlot);links.replaceChildren(make('b','可測試聯攜'),...possible.map((l:any)=>make('div',l.ready?'✓ '+l.name:'○ '+l.name+'（需配置對應技能）')));
  if(!possible.length)links.append(make('small','目前組合沒有跨職業聯攜；仍可正常試玩。'));
  go.textContent=companions.length?'開始 '+people.length+' 人 AI 試玩':'開始單人正式挑戰';
 };
 mainSelect.onchange=()=>{main=mainSelect.value;companions=companions.filter(j=>j!==main);render();};
 practice.onclick=()=>{trialMode='practice';render();};challenge.onclick=()=>{trialMode='challenge';render();};
 cancel.onclick=()=>overlay.remove();go.onclick=()=>{if(go.disabled)return;lastTrialSelection={main,companions:[...companions],mode:trialMode,difficulty:tier};overlay.remove();openFenrirBossPreview(main,false,{official:!companions.length,difficulty:tier,mode:trialMode,companions:companions.map(j=>({job:j,profile:withRosterUnlocks(readProfile(j),readRoster())}))});};
 const mainLabel=make('label','自己操控的角色');mainLabel.append(mainSelect);const body=make('div');body.className='fenrirPartyBody';body.append(mainLabel,tierRow,modeRow,info,list,links);panel.append(title,desc,body,footer);overlay.append(panel);$('stage').append(overlay);render();mainSelect.focus();
}
function openIceMobPreview(stage:number,selected:string,dev=false){
 if(!FENRIR_PREVIEW)return;
 if(mode&&!(mode==='solo'&&state?.iceMobPreview))return;
 if(!TRAINING_JOBS.includes(selected)||isSuspendedJob(selected))return;
 job=selected;id='solo';runOwner='';checkpointConflict=false;checkpointOK=true;
 state=createIceMobPreview(stage,job,dev?{...freshProfile(),level:60}:readProfile(job));start('solo',false);
 if(FENRIR_PREVIEW)(window as any).__iceMobPreview=()=>state;
}
// Dev-only real story route or isolated final room, using a disposable profile.
function openChapter4DevPreview(stage:string,selected='warrior',bossOnly=false){
 if(!FENRIR_PREVIEW||!(CHAPTER_FOUR_IDS.includes(stage)||CHAPTER_ELEMENT_IDS.includes(stage))||!TRAINING_JOBS.includes(selected)||isSuspendedJob(selected))return;
 job=selected;id='solo';runOwner='';stageId=stage;difficulty='normal';checkpointConflict=false;checkpointOK=true;
 state=createGame(stage,false,true,Math.random,{advanced:true,difficulty:'normal',graph:!bossOnly,combatFocus:true});
 state.chapter4DevPreview=true;if(bossOnly)state.totalWaves=1;
 addPlayer(state,id,job,{...freshProfile(),level:60,fenrirUnlocked:job==='fenrir',waterUnlocked:job==='water',clears:{...Object.fromEntries(stages.map(s=>[s.id,1])),fenrir20:1}});start('solo',false);
 (window as any).__chapter4Preview=()=>state;
}
if(FENRIR_PREVIEW&&new URLSearchParams(location.search).has('chapter4Preview')){const q=new URLSearchParams(location.search);openChapter4DevPreview(q.get('chapter4Preview')||'frostwood',q.get('job')||'warrior',q.get('boss')==='1');}
if(FENRIR_PREVIEW&&new URLSearchParams(location.search).has('iceMobPreview'))openIceMobPreview(Number(new URLSearchParams(location.search).get('iceMobPreview')),new URLSearchParams(location.search).get('job')||'warrior',true);
function openFenrirBossPreview(selected='warrior',devFixture=false,options:any={}){
 if(devFixture&&!FENRIR_PREVIEW)return;
 if(!devFixture){const reason=fenrirStageReason(readProfile(selected),options.difficulty);if(reason||(options.official&&hasSuspendedRun())){notice(reason||'請先處理暫存遠征');return;}}
 if(!devFixture){
  if(!TRAINING_JOBS.includes(selected)||isSuspendedJob(selected)){notice('該角色目前無法挑戰。');return;}
  if(selected==='fox'&&!unlockedFox()||selected==='cat'&&!unlockedCat()||selected==='flower'&&!unlockedFlower()||selected==='summoner'&&!unlockedSummoner()||selected==='fenrir'&&!unlockedFenrir()){notice('請先解鎖該角色。');return;}
  if(mode&&!(mode==='solo'&&state?.fenrirBossPreview))return;
 }
 document.getElementById('fenrirBossDialogue')?.remove();
 job=['warrior','mage','archer','fox','cat','flower','summoner','fenrir','water'].includes(selected)?selected:'warrior';
 id='solo';if(options.official)stageId='permafrost';runOwner='';checkpointConflict=false;checkpointOK=true;state=createFenrirBossPreview(job,devFixture?{...freshProfile(),level:60,fenrirUnlocked:true}:withRosterUnlocks(readProfile(job),readRoster()),Math.random,{...options,devFixture,publicEntry:!devFixture});state.fenrirDevFixture=devFixture;start('solo',false);
 const overlay=document.createElement('div');overlay.id='fenrirBossDialogue';overlay.className='fenrirBossDialogue';
 const portrait=document.createElement('div');portrait.className='fenrirDialoguePortrait';
 const box=document.createElement('div'),speaker=document.createElement('b'),line=document.createElement('p'),next=document.createElement('button'),skip=document.createElement('button');next.textContent='繼續';skip.textContent='略過對話';
 box.className='fenrirDialogueText';box.append(speaker,line,next,skip);overlay.append(portrait,box);$('stage').append(overlay);
 let n=0;const update=()=>{const [name,text]=FENRIR_DIALOGUE[n];speaker.textContent=name==='旅人'?jobs[job].name:name;line.textContent=text;overlay.classList.toggle('playerSpeaking',name==='旅人');portrait.style.backgroundImage=name==='芬里爾'?'url(/art/fenrir-boss/human-atlas.webp)':'url('+dialogueRoleArt(job)+')';portrait.classList.toggle('fenrirPortrait',name==='芬里爾');next.textContent=n===FENRIR_DIALOGUE.length-1?'開始戰鬥':'繼續';};
 const done=()=>{overlay.remove();stopMovement();clearPlayerInput(state,id);state.fenrirIntro=false;};
 next.onclick=()=>{if(++n>=FENRIR_DIALOGUE.length)done();else update();};skip.onclick=done;update();
 if(FENRIR_PREVIEW)(window as any).__fenrirBossPreview=()=>state;
}
if(FENRIR_PREVIEW&&new URLSearchParams(location.search).get('fenrirBossPreview')==='1')openFenrirBossPreview(new URLSearchParams(location.search).get('job')||'warrior',true);

function persistFenrirPact(j:string,p:any){
 try{localStorage.setItem(profileKey(j),JSON.stringify(p));delete volatileProfiles[j];}catch{volatileProfiles[j]=p;notice('暫存芬里爾契約，請匯出備份以保存。');}
}
function showFenrirPact(j:string){
 if(document.getElementById('fenrirVictoryDialogue')||!fenrirPactPending(readRoster()))return;
 const overlay=document.createElement('div');overlay.id='fenrirVictoryDialogue';overlay.className='fenrirBossDialogue';
 const portrait=document.createElement('div');portrait.className='fenrirDialoguePortrait';
 const box=document.createElement('div'),speaker=document.createElement('b'),line=document.createElement('p'),next=document.createElement('button');box.className='fenrirDialogueText';box.append(speaker,line,next);overlay.append(portrait,box);$('stage').append(overlay);
 let n=0;
 const update=()=>{const [name,dialogue]=FENRIR_VICTORY_DIALOGUE[n];speaker.textContent=name==='旅人'?jobs[j].name:name;line.textContent=dialogue;portrait.style.backgroundImage=name==='芬里爾'?'url(/art/fenrir-boss/human-atlas.webp)':'url('+dialogueRoleArt(j)+')';portrait.classList.toggle('fenrirPortrait',name==='芬里爾');overlay.classList.toggle('playerSpeaking',name==='旅人');next.textContent=n===0?'繼續':'締結銀狼之約';};
 next.onclick=()=>{if(++n<FENRIR_VICTORY_DIALOGUE.length){update();return;}const roster=readRoster(),claimed=completeFenrirPact(roster[j],roster);if(claimed){persistFenrirPact(j,claimed);if(isFenrirOfficial(state)&&state.players[0]?.job===j){state.players[0].profile=claimed;lastSaved=JSON.stringify(claimed);}persistFenrirPact('fenrir',{...readProfile('fenrir'),fenrirUnlocked:true,fenrirPactSeen:true,fenrirPactPending:false});notice('已解鎖新角色：芬里爾！');}overlay.remove();summary();};update();
}
