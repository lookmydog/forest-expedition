import {waterPose} from "./water-visual.mjs";
import {CHAPTER_ELEMENT_IDS,c5Mob} from './chapter-five.mjs';
import {c5ActorArt} from './chapter-five-boss.mjs';
import {CHAPTER_FOUR_IDS} from './chapter-four.mjs';
import {chapter4BossArt} from './chapter-four-boss.mjs';
import {iceMob,iceMobArt} from './chapter-four-mobs.mjs';
import {mobSmoothPose} from './monster-smooth-motion.mjs';
import {rangedHeroPose} from './ranged-smooth-motion.mjs';
import {warriorSkillPose} from './warrior-skill-motion.mjs';
import {warriorSmoothPose} from './warrior-smooth-motion.mjs';
import {actorVisualScale} from './actor-visual-size.mjs';
import {FOREST_BOSS_SIZE,FOREST_HERO_SIZE,FOREST_MOB_SIZE,forestBossFrame,forestHeroFrame,forestMobFrame,isPaintedTreant} from './forest-showcase.mjs';
import {moonKnightScale} from './moon-knight.mjs';
import {mushroomScale} from './mushroom-boss.mjs';
export const WORLD_STAGES=Object.freeze(['forest','marsh','ruins','temple','shrine','volcano','castle','moonprison','frost','astral','bloom','toxin','pollen','roots','rose',...CHAPTER_FOUR_IDS,...CHAPTER_ELEMENT_IDS,'training']);
export const WORLD_HEROES=Object.freeze(['mage','archer','fox','cat','flower','summoner','lancer']);
export const WORLD_MOBS=Object.freeze(['spore','wisp','sentry','phantom','lava_lizard','ember','haunted','mirror','shadowbat','locksentinel','frost_wolf','ice_sprite','astrolabe','star_knight','thornling','blight_sprite','poisoncap','venom_moth','amber_beetle','pollen_priest','root_wolf','seed_wisp','rose_knight','orchid_wisp','summonWolf','summonBird','summonGolem']);
export const WORLD_HERO_CELL=256,WORLD_BOSS_CELL=320,WORLD_MOB_CELL=176;
export const worldInkStage=key=>WORLD_STAGES.includes(key);
export const inkFloorKey=key=>key==='forest'?'forest-showcase-floor':'world-floor-'+key;
export const inkFloorFile=key=>inkFloorKey(key)+'.webp';
export function worldBossBaseSize(stage,o){
 if(stage==='deepchasm')return 270;
 if(CHAPTER_ELEMENT_IDS.includes(stage))return ['suncrown','seathrone','skythrone'].includes(stage)?(o.c5Form===2?322:stage==='skythrone'?310:274):332;
 if(CHAPTER_FOUR_IDS.includes(stage))return stage==='permafrost'?348:316;
 if(stage==='forest')return FOREST_BOSS_SIZE;
 if(stage==='marsh')return 270*mushroomScale(o);
 if(stage==='temple')return 174*moonKnightScale(stage,o);
 if(stage==='rose')return 390;
 if(stage==='volcano'||stage==='frost')return 345;
 if(['shrine','astral','bloom','roots'].includes(stage))return 320;
 return 294;
}
export const worldBossSize=(stage,o)=>worldBossBaseSize(stage,o)*actorVisualScale(stage,{...o,kind:'boss'});
export function worldMobBaseSize(kind){
 if(c5Mob(kind))return 148;
 if(iceMob(kind))return iceMob(kind).role==='guard'?160:144;
 if(kind==='summonGolem')return 148;
 if(kind==='summonBird'||kind==='summonWolf')return 123;
 if(['wolf','slime'].includes(kind))return FOREST_MOB_SIZE;
 return ['sentry','haunted','star_knight','rose_knight','locksentinel','root_wolf','frost_wolf','amber_beetle'].includes(kind)?148:132;
}
export const worldMobSize=kind=>worldMobBaseSize(kind)*.5;
export function worldActorHeight(o,stage){
 if(o.job)return 110*actorVisualScale(stage,o);
 if(isPaintedTreant(o))return worldBossSize(stage,o)*.74;
 if(o.kind==='treantFlower')return 95*actorVisualScale(stage,o);
 if(o.rootOwner)return 55;if(o.bloomOwner)return 58;
 if(o.summonKind)return worldMobSize(o.summonKind)*.57;
 if(o.objectiveKind||o.ritualAnchor)return 76;
 if(o.secretGuardian)return 76*actorVisualScale(stage,o);
 return worldMobSize(o.kind)*.54;
}
export function worldMobFrame(o,track,reduced=false){
 if(reduced)return 0;
 if(o.attackPose>0||o.leap||o.pose)return 3;
 if(o.telegraph)return 1;
 return track?.moving?1+Math.floor(track.distance/17)%2:0;
}
export function worldActorArt(o,stage,track,reduced=false,originalMotion=false){
 const c5=c5ActorArt(o,stage,track,reduced);if(c5)return c5;
 const iceBoss=chapter4BossArt(o,stage,reduced,track);if(iceBoss)return iceBoss;
 const ice=iceMobArt(o,track,reduced);if(ice)return ice;
 const smoothMob=originalMotion?null:mobSmoothPose(o,track,reduced);
 if(o.chargeBatVisual)return {key:'world-mob-shadowbat',frame:reduced?0:o.attackPose>0?3:Math.floor((o.age||0)*7)%3,...smoothMob,size:81,type:'mob'};
 if(o.secretGuardian||o.ritualAnchor||o.objectiveKind)return null;
 if(o.job==='water'){const a=waterPose(o,track,reduced);return {...a,size:FOREST_HERO_SIZE*actorVisualScale(stage,o),cell:176,type:'hero'};}
 if(o.job){
  if(o.job==='warrior'){
   const motion=warriorSkillPose(o,track,reduced)||warriorSmoothPose(o,track,reduced);
   if(motion)return {...motion,size:FOREST_HERO_SIZE*actorVisualScale(stage,o),type:'hero'};
   return {key:'forest-showcase-hero',frame:forestHeroFrame(o,track,reduced),size:FOREST_HERO_SIZE*actorVisualScale(stage,o),type:'hero'};
  }
  const ranged=rangedHeroPose(o,track,reduced);
  if(ranged)return {...ranged,size:FOREST_HERO_SIZE*actorVisualScale(stage,o),type:'hero'};
  if(WORLD_HEROES.includes(o.job))return {key:'world-hero-'+o.job,frame:forestHeroFrame(o,track,reduced),size:FOREST_HERO_SIZE*actorVisualScale(stage,o),type:'hero'};
 }
 if(isPaintedTreant(o)&&worldInkStage(stage)&&stage!=='training')return {key:stage==='forest'?'forest-showcase-boss':'world-boss-'+stage,frame:forestBossFrame(o),size:worldBossSize(stage,o),type:'boss'};
 if(['slime','wolf'].includes(o.kind))return {key:'forest-showcase-mobs',frame:forestMobFrame(o,track,reduced),...smoothMob,size:FOREST_MOB_SIZE*actorVisualScale(stage,o),type:'mob'};
 const kind=o.summonKind||o.kind;
 if(WORLD_MOBS.includes(kind))return {key:'world-mob-'+kind,frame:worldMobFrame(o,track,reduced),...smoothMob,size:worldMobSize(kind),type:o.summonKind?'summon':'mob'};
 return null;
}
// Same V3 atlas, foot pivot, size and travel cadence before and after
// a patrol event engages. Patrol distance is maintained by the engine.
export const WORLD_MOB_ORIGIN_Y=.94,WORLD_MOB_FOOT_OFFSET=8;
export function worldPatrolArt(q,stage,track=null,reduced=false,originalMotion=false){
 if(!q||!worldInkStage(stage))return null;
 const t={
  ...track,
  distance:Number.isFinite(q.patrolDistance)?q.patrolDistance:track?.distance||0,
  moving:typeof q.patrolMoving==='boolean'?q.patrolMoving:!!track?.moving,
  flip:typeof q.patrolFlip==='boolean'?q.patrolFlip:!!track?.flip
 };
 const art=worldActorArt(q,stage,t,reduced,originalMotion);
 if(!art)return null;
 const attackFacing=q.telegraph?Math.atan2(q.telegraph.y-q.y,q.telegraph.x-q.x):q.attackPose>0?q.attackFacing:undefined;
 return {...art,flip:Number.isFinite(attackFacing)?Math.cos(attackFacing)<-.15:t.flip};
}
export function worldFloatEvents(events,actors,stage){
 const enemies=actors.filter(o=>!o.job&&!o.summonKind),players=actors.filter(o=>!!o.job);
 return events.map(f=>{
  if(!['damage','hurt','heal'].includes(f.kind))return f;
  const eligible=f.kind==='damage'?enemies:players;let best=f.target?eligible.find(o=>o.id===f.target)||null:null,d=best?0:Infinity;
  for(const o of eligible){const dist=Math.hypot(f.x-o.x,f.y-(o.y-20));if(dist<d&&dist<70){best=o;d=dist}}
  if(!best)return f;
  if(isPaintedTreant(best)){const scale=worldBossSize(stage,best)/FOREST_BOSS_SIZE,offset=105*scale;return {...f,floatOriginX:f.x,floatOriginY:f.y,x:best.x+(best.x>790?-1:1)*offset,y:Math.max(78,best.y-112*scale)};}
  return {...f,floatOriginX:f.x,floatOriginY:f.y,y:Math.max(56,f.y-(best.job?41:best.kind==='treantFlower'?21:18)*actorVisualScale(stage,best))};
 });
}
