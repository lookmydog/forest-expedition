import {CLASS_COMBO_ART} from './class-combo-art.mjs';
import {ROSE_PATTERNS,ROSE_RETURN,ROSE_FEATHER} from './black-rose.mjs';
import {ROOT_PATTERNS,ROOT_SPORE} from './ancient-root.mjs';
import {AMBER_PATTERNS,AMBER_BURST,AMBER_BREAK,AMBER_PULSE} from './amber-beetle.mjs';
import {VENOM_PATTERNS,VENOM_BOLT,VENOM_GEYSER} from './venom-serpent.mjs';
import {BLOOM_PATTERNS,BLOOM_SEED} from './bloom-boss.mjs';
import {STAR_PATTERNS,STAR_METEOR,STAR_BURST} from './star-crown.mjs';
import {WARDEN_PATTERNS,WARDEN_ORB} from './moon-warden.mjs';
import {FOX_BOSS_PATTERNS,FOX_PILLAR,FOX_GHOST} from './shrine-fox.mjs';
import {KING_PATTERNS} from './phantom-king.mjs';
import {DRAGON_PATTERNS} from './volcano-dragon.mjs';
import {frostBearPattern} from './frost-bear.mjs';
// Convert actual simulation events into audio cues, independently of the renderer.
const basic={lancer:'sword',warrior:'sword',mage:'magic',archer:'bow',fox:'foxBolt',cat:'moonSlash',flower:'vine',summoner:'dreamBolt',fenrir:'fenrirSwipe'};
const direct={foxFoldOut:'dodge',foxFoldReturn:'dodge',foxFoldArrive:'foxClone',foxChargeAppear:'charge',foxChargeBurst:'foxClone',flowerMuzzle:'bow',lanceThrust:'sword',lanceSweep:'spin',lanceRetreat:'break',lanceParry:'guard',dodgeStart:'dodge',chargeStart:'charge',dash:'dodge',spin:'spin',charge:'heavy',break:'break',guard:'guard',warriorCounterHit:'guard',fireLaunch:'fireLaunch',fire:'fire',mageMagmaIgnition:'fire',magePhoenixFlare:'heavy',mageIceLightning:'lightning',mageFrostStorm:'lightning',mageFrostFlame:'ice',mageStarGate:'guard',ice:'ice',lightning:'lightning',rainMark:'bow',rain:'rain',trap:'trap',foxDoubleStrike:'foxBolt',foxOrbit:'foxOrbit',foxfire:'foxBolt',foxClone:'foxClone',foxCharm:'foxCharm',foxRelease:'foxRelease',moonBlade:'moonSlash',moonStep:'moonSlash',moonField:'moonField',moonBurst:'moonBurst',heal:'heal',healBloom:'heal',blessing:'heal',bloomField:'bloomField',bloomBurst:'bloomBurst',vineBolt:'vine',summonResonance:'summonResonance',summonBite:'bite',summonFeather:'feather',summonSmash:'summonGolem',summonFade:'summonFade',combo:'combo',level:'level',fenrirClaw:'fenrirClaw',fenrirPounce:'fenrirPounce',fenrirBite:'fenrirBite',fenrirTransform:'fenrirTransform',fenrirTornado:'fenrirTornado',fenrirRevert:'fenrirRevert',fenrirMarkClawCombo:'combo',fenrirMarkBiteCombo:'combo',fenrirBloodCombo:'fenrirBite',fenrirFrostLink:'ice',fenrirArrowLink:'bow'};
const advanced={magmaMark:'fireLaunch',iceWall:'ice',blindMist:'moonField',starShift:'dodge',snipe:'bow',eagleFocus:'guard',windPierce:'bow',thornVolley:'rain',foxTail:'foxBolt',foxBind:'foxCharm',foxSoul:'foxClone',foxDouble:'foxClone',moonTwin:'moonSlash',moonReturn:'moonSlash',moonReap:'moonBurst',moonVeil:'moonField',thornSeed:'vine',springWard:'heal',pureDew:'heal',spiritBloom:'bloomBurst',dreamDeploy:'summonResonance',dreamSwap:'dodge',dreamProtect:'guard',dreamBurst:'summonGolem',warriorRend:'break',warriorBash:'heavy',warriorRiposte:'sword',warriorRally:'guard',warriorCleave:'heavy',warriorCounter:'guard'};
const comboCues=Object.fromEntries(CLASS_COMBO_ART.flatMap((row,i)=>row.map(k=>[k,['combo','foxCombo','catCombo','flowerCombo','dreamCombo'][i]])));
export function cueForFx(f,job,stage){
 if(f.kind==='summonBite'&&f.command)return 'break';
 if(f.kind==='summonSmash'&&f.command)return 'heavy';
 if(f.kind==='dreamProtectHit')return 'guard';
 if(f.kind==='batChargeSpawn')return 'summonResonance';
 if(f.kind==='batChargeFire')return 'dreamBolt';
 if(f.kind==='batChargeBeam')return 'lightning';
 if(f.kind==='basicChargeReady')return f.tier===2?'combo':'charge';
 if(f.kind==='flowerChargeLaunch')return 'heal';
 if(f.kind==='flowerChargeLand')return f.tier===2?'bloomField':'heal';
 if(f.kind==='fenrirChargeRelease')return f.tier===2?'fenrirPounce':'fenrirClaw';
 if(f.kind==='catChargeRelease')return f.tier===2?'moonBurst':'moonSlash';
 if(f.kind==='warriorWaveLaunch')return f.tier===2?'heavy':'sword';
 if(f.kind==='archerChargeLaunch')return f.tier===2?'break':'bow';
 if(f.kind==='combo'&&f.text?.includes('完美閃避'))return 'perfectDodge';
 if(f.kind==='combo'&&f.text?.includes('精準格擋'))return 'perfectGuard';
 if(comboCues[f.kind])return comboCues[f.kind];
 if(advanced[f.kind])return advanced[f.kind];
 if(f.kind==='slash'&&f.chain===3)return 'heavy';
 if(f.kind==='hitSpark')return f.crit?'crit':f.heavy?'heavy':'hit';
 // 'damage' is floating text for the same strike (also poison DoT), not another hit.
 if(f.kind==='loot')return f.rarity>=3?'rare':'loot';
 if(f.kind==='hurt')return 'hurt';
 if(f.kind==='enemy'){
  if(f.text?.includes('階段'))return null; // separately tracked boss transition
  if(f.pattern===ROSE_PATTERNS[3]||f.pattern===ROSE_PATTERNS[2])return 'heavy';if(f.pattern===ROSE_RETURN||f.pattern===ROSE_FEATHER||ROSE_PATTERNS.includes(f.pattern))return 'enemyStrike';if(f.pattern===ROOT_PATTERNS[2])return 'heavy';if(f.pattern===ROOT_SPORE||ROOT_PATTERNS.includes(f.pattern))return 'enemyStrike';if(f.pattern===AMBER_BURST||f.pattern===AMBER_BREAK||f.pattern===AMBER_PATTERNS[2])return 'heavy';if(f.pattern===AMBER_PULSE||AMBER_PATTERNS.includes(f.pattern))return 'enemyStrike';if(f.pattern===VENOM_PATTERNS[1]||f.pattern===VENOM_PATTERNS[2])return 'heavy';if(f.pattern===VENOM_GEYSER||f.pattern===VENOM_BOLT||f.pattern===VENOM_PATTERNS[0])return 'enemyStrike';if(f.pattern===BLOOM_PATTERNS[2])return 'heavy';if(f.pattern===BLOOM_PATTERNS[1]||f.pattern===BLOOM_SEED)return 'enemyStrike';if(f.pattern===STAR_PATTERNS[3])return 'heavy';if(f.pattern===STAR_METEOR||f.pattern===STAR_BURST)return 'enemyStrike';
  if(f.pattern===WARDEN_PATTERNS[0])return 'enemyStrike';if(f.pattern===WARDEN_PATTERNS[1])return 'moonField';if(f.pattern===WARDEN_ORB)return 'ice';if(f.pattern===WARDEN_PATTERNS[2])return 'heavy';
  if(f.pattern===FOX_BOSS_PATTERNS[0])return 'foxOrbit';if(f.pattern===FOX_BOSS_PATTERNS[1])return 'foxCharm';if(f.pattern===FOX_PILLAR||f.pattern===FOX_GHOST)return 'fire';if(f.pattern===FOX_BOSS_PATTERNS[2])return 'heavy';
  if(frostBearPattern(f.pattern))return 'ice';
  if(f.pattern===KING_PATTERNS[2])return 'heavy';if(f.pattern===KING_PATTERNS[0])return 'moonSlash';if(f.pattern===KING_PATTERNS[1])return 'moonField';
  if(f.pattern===DRAGON_PATTERNS[2])return 'dragonStrike';if(DRAGON_PATTERNS.includes(f.pattern))return 'fire';
  return stage==='rose'&&f.monster==='boss'?'dragonStrike':'enemyStrike';
 }
 if(f.kind==='summonAppear')return f.text?.includes('狼')?'summonWolf':f.text?.includes('鳥')?'summonBird':'summonGolem';
 if(['attack','slash','boltLaunch','arrowLaunch'].includes(f.kind))return basic[f.job||job]||(f.kind==='arrowLaunch'?'bow':'sword');
 return direct[f.kind]||null;
}
const priority={bossOpen:4,perfectDodge:4,perfectGuard:4,foxCombo:3,catCombo:3,flowerCombo:3,dreamCombo:3,dragonWarn:5,bossWarn:5,bossEnter:5,bossPhase:5,ritual:5,victory:5,defeat:5,rare:4,level:4,hurt:4,dragonStrike:4,crit:3,enemyWarn:3,enemyStrike:3,gate:3};
export const cuePriority=cue=>priority[cue]||1;
export function createAudioDirector(){
 let seen=new WeakSet(),networkSeen=new Set(),room=null,phase=null,bosses=new Map(),warnings=new Map(),terrainWarning=false,run=null;
 function reset(){seen=new WeakSet();networkSeen=new Set();room=null;phase=null;bosses=new Map();warnings=new Map();terrainWarning=false;run=null;}
 function collect(state,selfId,network=false){
  if(!state||state.partyLobby){reset();return [];}
  if(run!==null&&run!==state.serial)reset();run=state.serial;
  const cues=[],add=(cue,level=1)=>{if(cue)cues.push({cue,level});};
  const self=state.players?.find(p=>p.id===selfId);
  const roomKey=state.graph?.current??state.rooms?.length??state.wave;
  const key=String(roomKey)+'/'+String(state.wave);
  if(room!==null&&key!==room)add('gate');room=key;
  const nextBosses=new Map(),nextWarnings=new Map();
  for(const e of state.enemies||[]){
   if(e.hp<=0)continue;
   if(e.kind==='boss'){
    const previous=bosses.get(e.id);const p=e.phase3?3:e.phase2?2:1;
    if(!previous)add('bossEnter');else if(p>previous.phase)add('bossPhase');
    if(e.ritual&&!previous?.ritual)add('ritual');
    const opening=!!(e.recovery>0&&!e.ritual&&!e.awakenTime&&(e.dragonOpening||e.kingOpening||e.foxBossOpening||e.wardenOpening||e.starOpening||e.bloomOpening||e.venomOpening||e.amberOpening||e.rootOpening||e.roseOpening));
    if(opening&&!previous?.opening)add('bossOpen');
    nextBosses.set(e.id,{phase:p,ritual:!!e.ritual,opening});
   }
   if(e.telegraph){
    const remaining=e.telegraph.remaining??0,old=warnings.get(e.id);
    if(old===undefined||remaining>old+.12){
     add(e.kind==='boss'?(['rose','volcano'].includes(state.stage)?'dragonWarn':'bossWarn'):'enemyWarn',e.kind==='boss'?1:.55);
    }
    nextWarnings.set(e.id,remaining);
   }
  }
  bosses=nextBosses;warnings=nextWarnings;
  const terrain=!!state.terrain?.zones?.length;
  if(terrain&&!terrainWarning)add('enemyWarn',.65);terrainWarning=terrain;
  // LAN broadcasts carry stable IDs; discard IDs no longer in the current snapshot.
  const currentIds=new Set();
  for(const f of state.fx||[]){
   if(network){if(f.audioId==null)continue;currentIds.add(f.audioId);if(networkSeen.has(f.audioId))continue;}
   else{if(seen.has(f))continue;seen.add(f);}
   const owner=state.players?.find(p=>p.id===f.owner);
   const cue=cueForFx(f,owner?.job,state.stage);
   if(cue==='hurt'&&f.owner!==selfId)continue;
   const distance=self&&Number.isFinite(f.x)?Math.hypot(f.x-self.x,f.y-self.y):0;
   add(cue,owner&&owner.id!==selfId ? .45:Math.max(.35,1-distance/1200));
  }
  if(network)networkSeen=currentIds;
  if(phase!==state.phase){if(state.phase==='won')add('victory');else if(state.phase==='lost')add('defeat');phase=state.phase;}
  // A multi-hit or simultaneous area impact can emit dozens of identical FX.
  // Pass only the strongest cue of each type to the mixer in this snapshot.
  const unique=new Map();for(const c of cues)if(!unique.has(c.cue)||unique.get(c.cue).level<c.level)unique.set(c.cue,c);
  return [...unique.values()].sort((a,b)=>cuePriority(b.cue)-cuePriority(a.cue));
 }
 return {reset,collect};
}
