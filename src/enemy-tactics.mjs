import {chapterMob} from './chapter-one-mobs.mjs';
// Per-room tactical roles layered onto existing painted monsters. No save fields,
// no infinite reinforcements, and no support through walls or on bosses.
import {sight,freePosition,chase} from './dungeon.mjs';
import {rangedMonster,armoredMonster} from './late-dungeons.mjs';
export const ENEMY_TACTICS=Object.freeze({
 healer:{name:'治癒者',color:0x9fd99b,hint:'優先擊倒治癒者'},
 protector:{name:'護衛',color:0x9ec9e5,hint:'擊倒護衛或破甲，解除守護'},
 summoner:{name:'召喚者',color:0xd5b3e9,hint:'打斷召喚，阻止援軍'},
 ambusher:{name:'伏擊射手',color:0xe9b77d,hint:'留意雙重落點，持續走位'}
});
const normal=e=>e.hp>0&&e.kind!=='boss'&&!e.ritualAnchor&&!e.summoned;
const between=(a,b,walls,r)=>Math.hypot(a.x-b.x,a.y-b.y)<=r&&sight(a.x,a.y,b.x,b.y,walls||[]);
const canSupport=e=>normal(e)&&!(e.frozen>0)&&!(e.foxCharm>0)&&!(e.awakenTime>0);
export function assignEnemyTactics(g,stageIndex){
 if(!g.expedition||!g.tiered||g.endgameMode||g.detour||g.wave>=g.totalWaves||(!g.hard&&stageIndex===0))return;
 const enemies=g.enemies.filter(normal);if(enemies.length<3)return;
 // Encounter roles cycle across stages and rooms. The first forest on normal
 // remains a tutorial; second rooms teach one role at a time.
 if(!g.hard&&g.wave===1&&stageIndex<3)return;
 const cycle=['healer','protector','summoner','ambusher'];
 const offset=stageIndex>=4?(g.room?.variant||0):0;
 const roles=[g.stage==='pollen'?'healer':cycle[(stageIndex+g.wave+1+offset)%4]];
 if(g.hard&&enemies.length>=4&&stageIndex>=2)roles.push(cycle[(stageIndex+g.wave+2+offset)%4]);
 // For the first chapter preview assign familiar support roles to compatible
 // existing species. Keep bounded old heal/guard behavior and rewards.
 if(!g.hard&&g.wave>=2&&enemies.some(e=>chapterMob(g,e))){
  if(g.stage==='marsh'||g.stage==='ruins')roles.splice(0,roles.length,'healer');
  if(g.stage==='temple')roles.splice(0,roles.length,'protector');
 }
 const candidates=[...enemies];
 for(let role of roles){
  if(role==='ambusher'&&!candidates.some(e=>rangedMonster(e.kind)))role=candidates.some(e=>armoredMonster(e.kind))?'protector':'summoner';
  const preferred=(g.stage==='pollen'&&role==='healer'?candidates.find(e=>e.kind==='pollen_priest'):null)||candidates.find(e=>role==='protector'?armoredMonster(e.kind):rangedMonster(e.kind));
  if(enemies.some(e=>e.tactic===role))continue;
  const e=preferred||candidates.at(-1);if(!e)break;
  candidates.splice(candidates.indexOf(e),1);
  e.tactic=role;e.tacticCooldown=role==='healer'?1.8:role==='summoner'?2.6:0;
  e.tacticUses=0;e.tacticCast=null;
 }
}
export function guardSource(g,target){
 if(!normal(target)||target.armor>0||target.foxCharm>0||target.tactic==='protector')return null;
 return g.enemies.find(e=>e!==target&&e.tactic==='protector'&&canSupport(e)&&!(e.armor>0)&&between(e,target,g.walls,205))||null;
}
export function guardMultiplier(g,e,kind){
 return kind==='break'||guardSource(g,e)===null?1:.65;
}
function healingTarget(g,e){
 return g.enemies.filter(a=>a!==e&&normal(a)&&!a.foxCharm&&a.hp<a.maxHp*.84&&between(e,a,g.walls,240))
 .sort((a,b)=>a.hp/a.maxHp-b.hp/b.maxHp)[0]||null;
}
const reset=(e,cooldown)=>{e.tacticCast=null;e.tacticCooldown=cooldown;};
export function interruptEnemyTactic(g,e){if(!e.tacticCast)return false;reset(e,2.2);flashSupport(g,'combo',e,e.x,e.y,28,'施法中斷');return true;}
function flashSupport(g,kind,e,x,y,r,text){g.fx.push({kind,x,y,radius:r,owner:e.id,text,ttl:.65,visualDuration:.65,enemySupport:true,fromX:e.x,fromY:e.y});}
// Returns true while the caster is channeling (the normal attack AI waits).
// The same tick handles interruption checks even while frozen/staggered.
export function tickEnemyTactic(g,e,dt){
 const role=e.tactic;if(!role||e.hp<=0)return false;
 const cast=e.tacticCast;
 if(!canSupport(e)||e.stagger>.045){
  if(cast)interruptEnemyTactic(g,e);
  return false;
 }
 if(role!=='healer'&&role!=='summoner')return false;
 e.tacticCooldown=Math.max(0,(e.tacticCooldown||0)-dt);
 if(cast){
  e.walk=0;cast.left-=dt;
  const target=cast.target?g.enemies.find(a=>a.id===cast.target):null;
  if(role==='healer'&&(!target||!normal(target)||target.foxCharm>0||!between(e,target,g.walls,240))){reset(e,2.4);return false;}
  if(cast.left>0)return true;
  e.tacticUses++;
  if(role==='healer'){
   const amount=Math.min(target.maxHp-target.hp,Math.max(1,Math.round(target.maxHp*.12)));
   target.hp+=amount;flashSupport(g,'heal',e,target.x,target.y,36,'敵方治癒 +'+amount);
   reset(e,6.8);
  }else{
   // Summoned monsters have no equipment, XP, material or card rewards.
   const n=freePosition(Math.max(55,Math.min(905,e.x+70)),Math.max(55,Math.min(585,e.y+45)),g.walls,17),hp=Math.max(12,Math.round(e.maxHp*.32));
   g.enemies.push({id:e.id+'-summon-'+e.tacticUses,kind:e.kind,...n,hp,maxHp:hp,cd:1.8,slow:0,armor:0,frozen:0,pattern:0,summoned:true});
   flashSupport(g,'combo',e,n.x,n.y,38,'援軍召喚');reset(e,8);
  }
  e.cd=Math.max(e.cd||0,.6);return true;
 }
 if(e.telegraph||e.leap||e.tacticCooldown>0)return false;
 if(role==='healer'){
  if(e.tacticUses>=3)return false;
  const target=healingTarget(g,e);
  if(target){e.tacticCast={target:target.id,left:1.05,total:1.05};e.walk=0;return true;}
  // Walk toward a wounded ally, rather than running off alone.
  const ally=g.enemies.filter(a=>a!==e&&normal(a)&&a.hp<a.maxHp*.84&&!a.foxCharm).sort((a,b)=>Math.hypot(e.x-a.x,e.y-a.y)-Math.hypot(e.x-b.x,e.y-b.y))[0];
  if(ally&&Math.hypot(e.x-ally.x,e.y-ally.y)>160){const x=e.x,y=e.y;chase(e,ally.x,ally.y,70*dt*(e.slow>0?.45:1),g.walls||[],16);e.walk=Math.hypot(e.x-x,e.y-y)>.1?1:0;if(e.walk)return true;}
 }else if(e.tacticUses<(g.hard?2:1)&&g.enemies.filter(x=>x.hp>0).length<7){
  e.tacticCast={left:1.35,total:1.35};e.walk=0;return true;
 }
 return false;
}
export function augmentAmbush(e,target,walls){
 if(e.tactic!=='ambusher'||e.pattern%2!==1||!e.telegraph)return;
 const a=e.telegraph;
 if(!sight(e.x,e.y,target.x,target.y,walls||[]))return;
 const side=(e.pattern%4===1?1:-1),dx=target.x-e.x,dy=target.y-e.y,len=Math.hypot(dx,dy)||1;
 const p=freePosition(target.x-dy/len*side*78,target.y+dx/len*side*78,walls||[],10);
 a.pattern='交錯伏擊';a.remaining=Math.max(a.remaining,1.05);a.radius=Math.max(a.radius,52);
 a.extra=[...(a.extra||[]),{x:p.x,y:p.y,radius:48}];
}
