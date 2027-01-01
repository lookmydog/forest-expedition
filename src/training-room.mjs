import {isWeaponRune} from './element-runes.mjs';
import {classHasKit,kitSetTrial} from './class-kits.mjs';
import {sanitizeWarriorLoadout} from './warrior-kit.mjs';
import {growth} from './combat-balance.mjs';
import {createGame,addPlayer,freshProfile} from './engine.mjs';
import {freshTrainingMetrics} from './training-telemetry.mjs';
export const TRAINING_JOBS=['warrior','mage','archer','lancer','fox','cat','flower','summoner','fenrir','water'];
export const TRAINING_SCENARIOS={
 dummy:{name:'固定木樁',hint:'三個固定木樁 · 起始半血，可測試治療'},
 moving:{name:'移動魔物',hint:'練習走位與實戰命中 · 狼、史萊姆與孢子射手'},
 boss:{name:'首領試煉',hint:'暮林守衛 · 完整攻擊、覺醒及封印核心'}
};
function target(id,kind,x,y,hp,extra={}){
 return {id,kind,x,y,hp,maxHp:hp,cd:1.2,slow:0,armor:0,frozen:0,pattern:0,phase2:false,dot:0,dotTick:0,...extra};
}
// The same engine, inputs, skills, loadout and battle rendering used by story.
// No graph, no dungeon reward or persistent save, and no roster unlock.
export function createTrainingGame(job='warrior',scenario='dummy',profile=freshProfile(),trialLoadout=null,trialRune=''){
 if(job==='water'&&!profile?.waterUnlocked)throw new Error('Water spirit is locked');
 if(job==='fenrir'&&!profile?.fenrirUnlocked)throw new Error('Fenrir is locked');
 if(!TRAINING_JOBS.includes(job))throw new Error('Unknown training job');
 if(!Object.hasOwn(TRAINING_SCENARIOS,scenario))throw new Error('Unknown training scenario');
 const g=createGame('forest',false,true,()=>.01,{advanced:true});
 g.training={scenario,metrics:freshTrainingMetrics()};
 g.wave=1;g.totalWaves=1;g.room={type:'normal',name:'訓練場・'+TRAINING_SCENARIOS[scenario].name,variant:0};
 g.rooms=[g.room.name];g.walls=[];g.terrain=null;g.discoveryPlan=null;g.graph=null;
 const p=addPlayer(g,'solo',job,profile);if(isWeaponRune(trialRune)){g.training.runeTrial=trialRune;p.trialElementRune=trialRune;}if(classHasKit(job)&&trialLoadout)kitSetTrial(p,trialLoadout);p.x=480;p.y=448;p.facing=-Math.PI/2;
 if(scenario==='dummy'){
  p.hp=Math.max(1,Math.floor(p.maxHp*.5));
  const dummy={frozen:999999,cd:999999,trainingDummy:true};
  g.enemies=[target('dummy1','sentry',480,338,100000,dummy),target('dummy2','sentry',375,310,100000,dummy),target('dummy3','sentry',585,310,100000,dummy)];
 }else if(scenario==='moving'){
  const hp=Math.round(180*growth(p.profile.level));
  g.enemies=[target('moving1','wolf',480,190,hp),target('moving2','slime',300,225,hp),target('moving3','spore',660,225,hp)];
 }else{
  g.enemies=[target('trainingBoss','boss',480,205,Math.round(800*growth(p.profile.level)))];
 }
 return g;
}
