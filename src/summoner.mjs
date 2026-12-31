import {fenrirBossHidden,fenrirGuardActive} from './fenrir-boss.mjs';
import {resetSummonEvade,tickSummonEvade} from './summon-evade.mjs';
import {SUMMON_COMMAND_QUAKE_RADIUS} from './summoner-command.mjs';
import {venomHidden} from './venom-serpent.mjs';
import {variantActive} from './gear-variants.mjs';
import {interruptWindup} from './combat-depth.mjs';
import {refundMp,balanced,growth,LIMITS} from './combat-balance.mjs';
// Summons are live combat actors owned by the player, never saved as inventory.
import {chase,freePosition,sight,chooseCombatTarget} from './dungeon.mjs';
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
export const SUMMONS=Object.freeze({
 summonWolf:{name:'幻夢狼',hp:88,speed:158,range:78,interval:.82,body:19,damage:28},
 summonBird:{name:'星羽靈鳥',hp:68,speed:132,range:300,interval:1.05,body:14,damage:22},
 summonGolem:{name:'古森樹靈',hp:155,speed:94,range:83,interval:1.38,body:24,damage:19}
});
export const MAX_SUMMONS=2;
export const summonActors=p=>(p?.summons||[]).filter(s=>s.hp>0);
export const liveSummons=g=>g.players.filter(p=>p.hp>0).flatMap(p=>summonActors(p));
export function summonReady(p,kind){if(p?.job!=='summoner')return true;if(kind==='summonResonance')return summonActors(p).length>0;return !!p.classKit||!SUMMONS[kind]||!summonActors(p).some(s=>s.summonKind===kind)}
function distance(a,b){return Math.hypot(a.x-b.x,a.y-b.y)}
function position(p,i,walls){return freePosition(clamp(p.x+(i?58:-58),55,(p.arenaWidth||960)-55),clamp(p.y+40,55,585),walls||[],20)}
export function repositionSummons(p,walls){for(const [i,s] of summonActors(p).entries()){resetSummonEvade(s);Object.assign(s,position(p,i,walls),{walk:0,attackPose:0,cd:Math.max(s.cd,.35)});}}
export function addSummon(g,p,kind,damage,m={},rank=0,tv=()=>0,relic=''){
 if(!SUMMONS[kind]||!summonReady(p,kind))return null;
 const def=SUMMONS[kind],arr=summonActors(p);if(arr.length>=MAX_SUMMONS)arr.shift();
 const bonusHp=kind==='summonWolf'?tv(p,'s_wolfhp'):kind==='summonGolem'?tv(p,'s_golemhp'):0;
 const hp=Math.round(((balanced(p)?def.hp*growth(Math.min(p.profile.level,p.syncCap??60)):def.hp+p.profile.level*4)+(p.maxHp||0)*.12)*(1+bonusHp/100+rank*(balanced(p)?.03:.08))*(m.hp||1)*(relic==='dream_guard'?1.18:1));
 const id=p.id+'-spirit-'+(p.summonSerial=(p.summonSerial||0)+1);
 const s={id,owner:p.id,summonKind:kind,...(p.arenaWidth?{arenaWidth:p.arenaWidth}:{}),...position(p,arr.length,g.walls),hp,maxHp:hp,damage,cd:.30,attackPose:0,walk:0,facing:0,boost:0,boostValue:0,mods:{...m},inv:0};
 arr.push(s);p.summons=arr;return s;
}
export function resonance(p,duration,power,m,tv,relic){
 const alive=summonActors(p);if(!alive.length)return false;
 for(const s of alive){
  s.boost=Math.max(s.boost,duration+tv(p,'s_resonance')+(m.duration||0));
  s.boostValue=power+(p.profile.specialty==='dreamcaller'?.12:0)+(p.profile.specialty==='dream_sovereign'?.15:0)+(relic==='dream_command'?.12:0);if(balanced(p))s.boostValue=Math.min(.50,s.boostValue);
  s.cd=0;const heal=(m.heal||0)+tv(p,'s_resheal')/100;if(heal>0)s.hp=Math.min(s.maxHp,s.hp+Math.round(s.maxHp*heal));
 }
 p.shield=Math.max(p.shield,tv(p,'s_resguard'));
 return true;
}
export function markDream(p,e,tv){p.summonTarget=e.id;p.summonMark=5+tv(p,'s_marktime');}
export function summonTaunt(g,e){return liveSummons(g).filter(s=>s.summonKind==='summonGolem'&&distance(s,e)<(s.tauntRange||170)&&sight(s.x,s.y,e.x,e.y,g.walls)).sort((a,b)=>distance(a,e)-distance(b,e))[0]||null;}
export function hurtSummon(g,s,amount,tv,flash){
 if(s.hp<=0||s.inv>0)return 0;
 const owner=g.players.find(p=>p.id===s.owner);if(!owner)return 0;
 const reduction=s.summonKind==='summonGolem'?Math.max(.40,1-tv(owner,'s_golemguard')/100)*(s.mods.defense||1)*(owner.profile.specialty==='dreamwarden'?.82:1):1;
 const value=Math.max(1,Math.round(amount*(balanced(owner)?Math.max(.5,reduction):reduction)));s.hp=Math.max(0,s.hp-value);s.inv=.28;
 flash('hurt',s.x,s.y-20,0,s.id,{ttl:.55,text:'−'+value});
 if(s.hp<=0){refundMp(owner,tv(owner,'s_manaReturn'));flash('summonFade',s.x,s.y,32,owner.id,{ttl:.65,text:SUMMONS[s.summonKind].name+'退場'});}
 return value;
}
export function tickSummons(g,p,dt,{hit,flash,tv,relic,shoot,combat=true}){
 if(p.job!=='summoner')return;
 if(p.hp<=0){p.summons=[];return;}
 p.summonMark=Math.max(0,(p.summonMark||0)-dt);if(!p.summonMark)p.summonTarget='';
 p.summons=summonActors(p);
 for(const [i,s] of p.summons.entries()){
  const def=SUMMONS[s.summonKind];if(!def)continue;
  const wolf=s.summonKind==='summonWolf',bird=s.summonKind==='summonBird',golem=s.summonKind==='summonGolem';
  s.attackPose=Math.max(0,s.attackPose-dt);s.inv=Math.max(0,s.inv-dt);s.cd=Math.max(0,s.cd-dt);s.boost=Math.max(0,s.boost-dt);s.tauntRange=170+tv(p,'s_golemtaunt')+(s.mods.taunt||0);s.walk=0;
  const speed=def.speed*(wolf?1+tv(p,'s_wolfspeed')/100:1),range=def.range+(bird?tv(p,'s_birdreach')+(s.classCommand&&variantActive(p,'dream_vigil')?35:0):0),marked=g.enemies.find(e=>e.id===p.summonTarget&&e.hp>0&&!venomHidden(e)&&!fenrirBossHidden(e)&&!e.ritual);
  const evasion=combat&&tickSummonEvade(g,p,s,dt,speed,def.body,flash);
  if(evasion==='moving')continue;
  const hold=evasion==='hold';
  if(!combat&&s.evade)resetSummonEvade(s);
  // A paid active command takes precedence over moving to an assigned
  // formation. The original deployment expiry/hold clock never restarts.
  if(s.classCommand&&s.classCommand.until<g.time)delete s.classCommand;
  const commanded=combat&&s.classCommand&&g.enemies.find(e=>e.id===s.classCommand.target&&e.hp>0&&!venomHidden(e)&&!fenrirBossHidden(e)&&!e.ritual);
  if(s.classDeploy){const z=s.classDeploy;
   if(z.arriveBy<g.time&&!z.until||distance(p,z)>460||z.until&&z.until<g.time){delete s.classDeploy;}
   else if(!commanded&&!hold){
    const returnDistance=z.until?Math.max(35,z.r):35;
    if(distance(s,z)>returnDistance){const ox=s.x,oy=s.y;chase(s,z.x,z.y,speed*dt,g.walls,def.body);s.walk=distance(s,{x:ox,y:oy})>.1?1:0;s.facing=Math.atan2(z.y-s.y,z.x-s.x);continue;}
    if(!z.until){z.until=g.time+z.hold;p.kitDeployedUntil=z.until;}
   }
  }
  // Keep the pack near its master; use authoritative navigation, not teleport attacks.
  let target=combat?(commanded|| (marked&&distance(p,marked)<590?marked:chooseCombatTarget(g.enemies,s,g.walls))):null;
  if(s.classDeploy?.until&&target&&distance(s.classDeploy,target)>s.classDeploy.r+range&&!commanded)target=null;
  if(!target&&s.classDeploy?.until)continue;
  if(target&&distance(p,target)>590)target=null;
  if(!combat||distance(p,s)>500||!target){
   if(hold)continue;
   const x=p.x+(i?65:-65),y=p.y+40;if(Math.hypot(s.x-x,s.y-y)>45){const ox=s.x,oy=s.y;chase(s,x,y,speed*dt,g.walls,def.body);s.walk=Math.hypot(s.x-ox,s.y-oy)>.1?1:0;s.facing=Math.atan2(y-oy,x-ox);}continue;
  }
  const d=distance(s,target);s.facing=Math.atan2(target.y-s.y,target.x-s.x);
  if(d>range||!sight(s.x,s.y,target.x,target.y,g.walls)){if(hold)continue;const ox=s.x,oy=s.y;chase(s,target.x,target.y,speed*dt,g.walls,def.body);s.walk=Math.hypot(s.x-ox,s.y-oy)>.1?1:0;continue;}
  if(s.cd>0)continue;
  const bonus=(wolf?tv(p,'s_wolfdamage'):bird?tv(p,'s_birddmg'):0)/100;
  const command=commanded&&target===commanded?s.classCommand:null; if(command)delete s.classCommand;
  const value=(command?command.damage:s.damage)*(1+bonus+(s.boost>0?s.boostValue:0)+(wolf&&target===marked?tv(p,'s_wolfmark')/100:0)+(p.profile.specialty==='dreamcaller'?.10:0));
  s.attackPose=.28;
  s.cd=Math.max(balanced(p)?def.interval/(1+LIMITS.attackSpeed):.30,def.interval*(s.mods.interval||1)*(s.boost>0?.65:1)*(wolf?1-tv(p,'s_wolffury')/100:1));
  if(bird){shoot(p,s,target,value,command?3:Math.min(3,1+(s.mods.pierce||0)+tv(p,'s_birdpierce')),tv(p,'s_birdslow'),command?'summonCommandBird':undefined);flash('summonFeather',s.x,s.y-15,22,p.id,{ttl:.24,facing:s.facing,fromX:s.x,fromY:s.y});}
  else{
   const hpBefore=target.hp,bonusHit=s.classNextBonus||0;hit(target,p,value+bonusHit,command?(wolf?'summonCommandWolf':'summonCommandGolem'):(wolf?'summonBite':'summonSmash'),.40,s);if(bonusHit&&target.hp<hpBefore)flash('dreamPack',target.x,target.y,53,p.id,{ttl:.72,text:'雙影圍獵'});s.classNextBonus=0;
   if(command&&golem){if(target.kind!=='boss'&&!target.ritualAnchor)interruptWindup(target,'break');for(const e of g.enemies.filter(e=>e!==target&&e.hp>0&&distance(s,e)<SUMMON_COMMAND_QUAKE_RADIUS&&sight(s.x,s.y,e.x,e.y,g.walls)).slice(0,3)){hit(e,p,value*.65,'summonCommandGolem',.30,s);if(e.kind!=='boss'&&!e.ritualAnchor)interruptWindup(e,'break');}}
   if(wolf&&tv(p,'s_wolfbleed')&&!fenrirGuardActive(target)){target.dot=Math.max(target.dot||0,tv(p,'s_wolfbleed'));target.dotUntil=Math.max(target.dotUntil||0,3);target.dotTick=.8;}
   if(wolf&&tv(p,'s_packcleave'))for(const e of g.enemies.filter(e=>e!==target&&e.hp>0&&distance(target,e)<90&&sight(s.x,s.y,e.x,e.y,g.walls)).slice(0,2))hit(e,p,tv(p,'s_packcleave'),'summonBite',.15,s);
   flash(wolf?'summonBite':'summonSmash',command&&golem?s.x:target.x,command&&golem?s.y:target.y,wolf?52:command?SUMMON_COMMAND_QUAKE_RADIUS:65,p.id,{ttl:.40,facing:s.facing,fromX:s.x,fromY:s.y,source:s.id,target:target.id,command:!!command});
  }
 }
}
