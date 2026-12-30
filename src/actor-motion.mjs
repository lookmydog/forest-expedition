// Renderer-only painted frames. Movement uses observed world displacement, not
// animation time or button presses. A room/expedition change cannot animate a
// teleport or leave a corpse in a different room.
import {PATROL_MOTION,patrolPose} from './patrol-motion.mjs';
export const ACTOR_MOTION_CELL=144;
export const MOTION_SHEETS=[
 ['warrior','lancer'],['mage','archer'],['fox','cat'],['flower','summoner'],
 ['slime','spore','phantom','lava_lizard'],['haunted','shadowbat','frost_wolf','astrolabe'],
 ['thornling','poisoncap','amber_beetle','root_wolf'],['rose_knight','forest_boss','frost_boss','rose_boss']
];
export const motionCell=i=>i===7?192:ACTOR_MOTION_CELL;
const players=Object.fromEntries(MOTION_SHEETS.slice(0,4).flatMap((rows,i)=>rows.map((job,row)=>[job,{key:'actor-motion-'+i,walk:row*8,action:row*8+4,stride:job==='lancer'?124:job==='cat'?104:112}])));
const leftArt=new Set(['wolf','root_wolf','rose_knight','amber_beetle']);
// Base art and new non-patrol atlases for these kinds face screen-left.
export function nonBossFacingFlip(o,track){const dir=o.telegraph?Math.atan2(o.telegraph.y-o.y,o.telegraph.x-o.x):o.attackPose>0?o.attackFacing:null;return (Number.isFinite(dir)?Math.cos(dir)<-.15:!!track?.flip)!==leftArt.has(o.kind);}
const ground=new Set(['spore','lava_lizard','frost_wolf','thornling','poisoncap','amber_beetle','root_wolf','rose_knight']);
const newEnemies=Object.fromEntries(MOTION_SHEETS.slice(4).flatMap((rows,i)=>rows.map((kind,row)=>[kind,{key:'actor-motion-'+(i+4),walk:row*4,stride:kind==='slime'?34:kind==='shadowbat'?34:ground.has(kind)?42:48,airborne:!ground.has(kind)&&kind!=='slime'}])).filter(([k])=>!k.endsWith('_boss')));
const bosses=Object.fromEntries(MOTION_SHEETS[7].slice(1).map((kind,i)=>[kind,{key:'actor-motion-7',action:(i+1)*4}]));
export const PLAYER_MOTION=Object.freeze(players);
export const NORMAL_MOTION=Object.freeze({...PATROL_MOTION,...newEnemies});
export const BOSS_MOTION=Object.freeze(bosses);
export function visualMotionScope(g){return g?[g.serial,g.stage,g.wave,g.graph?.current||g.room?.name||'',!!g.detour,g.room?.type||''].join(':'):'menu'}
export function observeActorMotion(previous,o,now=null){
 const x=Number(o.x),y=Number(o.y),attackLeft=Math.max(0,Number(o.attackPose)||0);
 const attackSpan=attackLeft>0?(attackLeft>(previous?.attackLeft??0)+.001?attackLeft:Math.max(attackLeft,previous?.attackSpan||attackLeft)):0;
 if(!Number.isFinite(x)||!Number.isFinite(y))return {x:0,y:0,distance:0,flip:false,moving:false,lastMoved:null,attackLeft,attackSpan:attackLeft};
 const dx=previous?x-previous.x:0,dy=previous?y-previous.y:0,d=Math.hypot(dx,dy);
 if(!previous||d>120)return {x,y,distance:0,flip:Math.cos(o.facing||0)<-.15,moving:false,lastMoved:null,attackLeft,attackSpan:attackLeft};
 const allowed=!!(o.walk>0&&!o.dodge&&!o.chargeMotion&&!o.leap),advanced=allowed&&d>.002;
 // LAN snapshots may hold one position for multiple render frames. Keep the
 // same gait frame briefly rather than flicker between walking and idle; no
 // distance is added until a new real position arrives.
 const lastMoved=advanced?now:previous.lastMoved??null,held=allowed&&Number.isFinite(now)&&Number.isFinite(lastMoved)&&now-lastMoved<85;
 return {x,y,distance:previous.distance+(advanced?d:0),flip:advanced&&Math.abs(dx)>.01?dx<0:previous.flip,moving:advanced||held,lastMoved,attackLeft,attackSpan};
}
const frame=(distance,stride)=>Math.floor((Math.max(0,distance||0)%stride)/stride*4)%4;
const facingFlip=(o,track)=>Number.isFinite(o.pose?.facing)?Math.cos(o.pose.facing)<-.15:Number.isFinite(o.attackFacing)&&o.attackPose>0?Math.cos(o.attackFacing)<-.15:Number.isFinite(o.facing)?Math.cos(o.facing)<-.15:track.flip;
export function paintedActorMotion(o,stage,track,reduced=false){
 if(reduced||!track||(o.decoy&&!o.shadowDouble)||o.ritualAnchor||o.objectiveKind||o.secretGuardian||o.summonKind)return null;
 const def=players[o.job],direction=facingFlip(o,track);
 if(def){
  const action=(offset,kind)=>({key:def.key,frame:def.action+offset,flip:direction,bob:0,angle:0,kind});
  if(o.hp<=0)return action(3,'fallen');
  if(o.hurtTime>.035)return action(2,'hurt');
  // Existing lancer-specific thrust/sweep art is kept for active lance skills.
  const q=o.pose;if(o.job==='lancer'&&q&&q.kind.startsWith('lance'))return null;
  // Guard/transform visuals retain their established pose; short basic releases
  // are independently represented without imposing a gameplay movement lock.
  if(q&&q.left>0&&!['guard','foxRelease','moonField'].includes(q.kind)){
   const elapsed=Math.max(0,q.duration-q.left),wind=Math.max(0,q.windup||0);
   if(elapsed<wind&&!track.moving)return action(0,'windup');
   if(elapsed>=wind&&elapsed<wind+.13)return action(1,'strike');
   if(!track.moving&&elapsed>=wind&&elapsed<wind+.25)return action(1,'strike');
  }
  if(track.moving)return {key:def.key,frame:def.walk+frame(track.distance,def.stride),flip:track.flip,bob:0,angle:0,kind:'walk'};
  if(o.cast&&!o.dodge&&!o.chargeMotion)return action(0,'windup');
  return null;
 }
 if(o.hp<=0)return null;
 if(o.kind==='boss'){
  const b=bosses[stage+'_boss'];if(!b)return null;
  // Use exact engine warning/strike state; never anticipate impact or change hit
  // geometry. Idle and movement retain the original boss silhouette.
  const face=o.telegraph?Math.atan2(o.telegraph.y-o.y,o.telegraph.x-o.x):o.attackFacing;
  const flip=Number.isFinite(face)?Math.cos(face)<-.15:track.flip;
  const n=o.telegraph?1:o.attackPose>0?2:o.hit>.035?3:null;
  return n===null?null:{key:b.key,frame:b.action+n,flip,bob:0,angle:0,kind:n===1?'windup':n===2?'strike':'hurt'};
 }
 if(!track.moving||o.telegraph||o.leap||o.attackPose>0||o.frozen>0)return null;
 if(PATROL_MOTION[o.kind]){
  const v=patrolPose({kind:o.kind,patrolDistance:track.distance,patrolFlip:track.flip,patrolMoving:true},false,true);
  return {...v,kind:'walk'};
 }
 const e=newEnemies[o.kind];if(!e)return null;
 const cycle=(track.distance%e.stride)/e.stride*2*Math.PI;
 return {key:e.key,frame:e.walk+frame(track.distance,e.stride),flip:track.flip!==leftArt.has(o.kind),bob:e.airborne?Math.sin(cycle)*2.0:0,angle:e.airborne?Math.sin(cycle)*2:0,kind:'walk'};
}
export class ActorMotionTracker{
 constructor(){this.scope='';this.tracks=new Map();this.removed=new Map();this.frame=0;this.time=0;}
 begin(scope,t){if(this.scope!==scope){this.scope=scope;this.tracks.clear();this.removed.clear();}this.time=t;this.frame++;}
 observe(o){if(!o.id)return null;const old=this.tracks.get(o.id),pose=observeActorMotion(old?.pose,o,this.time);this.tracks.set(o.id,{pose,seen:this.frame,actor:o.kind&&!o.job&&!o.summonKind&&!o.objectiveKind&&!o.ritualAnchor&&o.hp>0?{id:o.id,kind:o.kind,x:o.x,y:o.y,hp:o.hp,maxHp:o.maxHp,secretGuardian:o.secretGuardian,elite:o.elite,moonKnightEnhanced:o.moonKnightEnhanced,mushroomChild:o.mushroomChild}:null});return pose;}
 // Removed enemies dissipate in the original room only. No NPC, summon or
 // objective leaves a lingering animation; an entity that reappears cancels it.
 departures(){for(const [id,v] of this.tracks){if(v.seen!==this.frame){if(v.actor)this.removed.set(id,{actor:v.actor,at:this.time,flip:v.pose.flip});this.tracks.delete(id);}else this.removed.delete(id);}
  for(const [id,v] of this.removed)if(this.time-v.at>=340)this.removed.delete(id);
  return [...this.removed.values()].slice(-8).map(v=>({...v.actor,flip:v.flip,progress:Math.max(0,(this.time-v.at)/340)}));
 }
}
