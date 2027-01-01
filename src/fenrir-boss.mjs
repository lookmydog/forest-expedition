import {TORNADO_PATTERN,PULL_PATTERN,PULL_WARNING,tornadoSpawnZones,spawnTornadoes,tickTornadoes,pullBurstZone,tickIcePull,clearHumanHazards} from './fenrir-human-hazards.mjs';
import {prepareIceCover,tickIceCover,iceBreathZones,clearIceCover,iceCoverReady} from './fenrir-ice-cover.mjs';
import {attackContains} from './attack-geometry.mjs';
// Stage 20 public boss trial. No story unlock or rewards until stages 16–19 exist.
export const FENRIR_HUMAN=['霜狼突擊',TORNADO_PATTERN,'月弧狼爪','影步背刺','嗜血獵印',PULL_PATTERN,'逆霜環刃','狼影交鋒','冰脊崩裂','孤月斷界','寒月封獵','霜牙截退'];
// Open with Blood Hunt so the 12-second buff is relevant even in short fights,
// then interleave original and new strikes as before.
export const FENRIR_HUMAN_ORDER=[4,0,5,1,6,2,7,3,8,9,10,11];
export const FENRIR_WOLF=['巨爪直擊','霜息扇域','交錯裂爪','橫貫冰息','連環踏碎','巨牙噬擊','凍原狼嘯','極地崩界'];
// Skill IDs stay stable for fixtures. A full randomized rotation in live
// wolf form makes all eight possible even in a short, high-DPS fight.
export const FENRIR_WOLF_ORDER=[0,5,1,6,2,7,3,4];
export const FENRIR_BITE_RADIUS=96,FENRIR_BITE_LOCK=.90,FENRIR_BITE_LUNGE=.28,FENRIR_HOWL_SPEED=510,FENRIR_HOWL_WIDTH=56,FENRIR_HOWL_START=85;
export const FENRIR_DIALOGUE=[
 ['芬里爾','你也是途經此地的旅人嗎？這片雪原，不歡迎任何人。'],
 ['旅人','我無意打擾你，但我必須通過這裡。'],
 ['芬里爾','那就證明你有踏過冰雪的資格。打擾我的人……等著變成冰塊吧！']
];
export const FENRIR_THRESHOLD=.40,FENRIR_TRANSFORM=2.4,FENRIR_HEAD_ASSIST=32;
export const FENRIR_HUNT_DISTANCE=260,FENRIR_HUNT_DELAY=.85,FENRIR_HUNT_COOLDOWN=3.8,FENRIR_HUNT_LOCK=.45,FENRIR_SIPHON_DURATION=12,FENRIR_SIPHON_RATIO=1,FENRIR_SIPHON_CAP=.05;
export const FENRIR_COUNTER_COOLDOWN=5.5,FENRIR_COMBO_BREAK_COOLDOWN=3.5,FENRIR_COMBO_ESCAPE=105,FENRIR_COMBO_MARGIN=30;
export const FENRIR_ROCK='踏碎飛石',FENRIR_STOMP_LOCK=1.0,FENRIR_ROCK_MAX=3,FENRIR_ROCK_RADIUS=28,FENRIR_ROCK_FLIGHT=.55,FENRIR_BREATH_WARNING=1.90,FENRIR_BREATH_IMPACT=.34;
// During all three stomp warnings and impacts, only the descending paw exists.
export const fenrirBossHidden=e=>!!(e?.fenrirBoss&&e.fenrirForm==='wolf'&&(e.telegraph?.pattern===FENRIR_WOLF[4]||e.fenrirCast?.pattern===FENRIR_WOLF[4]));
export const FENRIR_HUMAN_ATTACK_SPEED=1.50;
export const fenrirHumanTime=seconds=>seconds/FENRIR_HUMAN_ATTACK_SPEED;
export const FENRIR_REACTIVE_COUNTER='霜步反擊',FENRIR_HUMAN_RANGE_SCALE=1.20,FENRIR_REACTIVE_WINDOW=fenrirHumanTime(.48),FENRIR_REACTIVE_COOLDOWN=9,FENRIR_REACTIVE_SLIDE=fenrirHumanTime(.26);
export const fenrirBossPattern=p=>FENRIR_HUMAN.includes(p)||FENRIR_WOLF.includes(p)||p===FENRIR_REACTIVE_COUNTER;
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),angle=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x);
const point=(x,y)=>({x:clamp(x,45,915),y:clamp(y,55,585)});
const circle=(x,y,radius)=>({x,y,radius});
const line=(a,b,halfWidth)=>({...a,shape:'strip',angle:angle(a,b),radius:Math.hypot(b.x-a.x,b.y-a.y),halfWidth});
const sector=(a,b,radius,halfAngle)=>({...a,shape:'sector',angle:angle(a,b),radius,halfAngle});
// Exactly the same enlarged world-space region feeds the warning,
// authoritative damage, and ink effect. Safe annulus centres remain empty.
export function fenrirHumanZone(z,pattern){
 if(pattern===TORNADO_PATTERN||pattern===PULL_PATTERN)return z;
 if(!FENRIR_HUMAN.includes(pattern)&&pattern!==FENRIR_REACTIVE_COUNTER)return z;
 if(z.shape==='strip')return {...z,halfWidth:z.halfWidth*FENRIR_HUMAN_RANGE_SCALE,radius:z.radius*([FENRIR_HUMAN[1],FENRIR_HUMAN[11]].includes(pattern)?1.15:1)};
 if(z.inner>0){const edge=(z.radius-z.inner)*(FENRIR_HUMAN_RANGE_SCALE-1)/2;return {...z,inner:Math.max(0,z.inner-edge),radius:z.radius+edge};}
 return {...z,radius:z.radius*FENRIR_HUMAN_RANGE_SCALE};
}
export const fenrirReactiveDodging=e=>!!(e?.fenrirBoss&&e.fenrirForm==='human'&&e.fenrirReactiveDodge);
export function tryFenrirReactiveDodge(e,attacker){
 if(!e?.fenrirBoss||e.fenrirForm!=='human'||!attacker)return false;
 if(fenrirReactiveDodging(e))return true;
 // Opening damage is always honored, but can arm a future neutral window.
 e.fenrirReactivePressure=2.4;
 if(!(e.fenrirReactiveWindow>0)||e.fenrirReactiveCooldown>1e-8||e.recovery>0||e.telegraph||e.fenrirCast||e.fenrirDash)return false;
 const team=e.fenrirTeamWolfSize>=3,a=angle(attacker,e),from={x:e.x,y:e.y},travel=team?165:108;
 const sides=[-1,1].map(sign=>point(e.x-Math.sin(a)*travel*sign,e.y+Math.cos(a)*travel*sign));
 const distance=p=>Math.hypot(p.x-from.x,p.y-from.y);
 const to=sides.sort((a,b)=>distance(b)-distance(a))[0];
 if(distance(to)<40)return false;
 e.fenrirReactiveWindow=0;e.fenrirReactivePressure=0;e.fenrirReactiveCooldown=team?5.4:FENRIR_REACTIVE_COOLDOWN;
 e.fenrirReactiveCount=(e.fenrirReactiveCount||0)+1;
 e.fenrirAfterimage={...from,ttl:fenrirHumanTime(.65)};e.fenrirReactiveDodge={from,to,age:0,total:team?.26:FENRIR_REACTIVE_SLIDE,...(team&&attacker.id?{targetId:attacker.id}:{})};
 return true;
}
// Enemy defense is a normalized effective-defense rating: 1.0 in human
// form, 1.5 after transforming. Physical and magical damage share this
// multiplier (including DOT and summons); +50% defense is not -50% damage.
export const FENRIR_BOSS_HP=12000,FENRIR_WOLF_DEFENSE=1.5;
export const FENRIR_GUARD='霜甲護首',FENRIR_GUARD_TOTAL=2.10,FENRIR_GUARD_RAISE=.35,FENRIR_GUARD_LOWER=.40,FENRIR_GUARD_MULTIPLIER=0;
// Four-person pressure uses the same visible paw pose, with 1.75 seconds
// of actual protection. Solo/practice retain their original 2.10s total.
export const FENRIR_TEAM_GUARD_TOTAL=2.50;
export const fenrirGuardTotal=e=>e?.fenrirGuard?.total??FENRIR_GUARD_TOTAL;
export const fenrirGuardActive=e=>!!(e?.fenrirBoss&&e.fenrirForm==='wolf'&&e.fenrirGuard&&e.fenrirGuard.age>=FENRIR_GUARD_RAISE-1e-8&&e.fenrirGuard.age<fenrirGuardTotal(e)-FENRIR_GUARD_LOWER-1e-8);
export function fenrirGuardAmount(e){
 if(!e?.fenrirGuard||e.fenrirForm!=='wolf')return 0;
 const a=e.fenrirGuard.age,t=clamp(Math.min(a/FENRIR_GUARD_RAISE,(fenrirGuardTotal(e)-a)/FENRIR_GUARD_LOWER),0,1);
 return t*t*(3-2*t);
}
// Stage-20 challenge-only damage lanes. The existing engine has no global
// elemental damage type; classify by the owning profession consistently,
// including projectiles, pets, chargeds, linked hits and persistent damage.
export const FENRIR_FROST_ARMOR_TIME=6,FENRIR_FROST_ARMOR_FACTOR=.60,FENRIR_FROST_BREAK_TIME=2;
export const fenrirDamageType=p=>['warrior','archer','cat','lancer','fenrir'].includes(p?.job)?'physical':['mage','fox','flower','summoner','water'].includes(p?.job)?'magic':null;
export const fenrirFrostArmor=e=>e?.fenrirBoss&&e.fenrirForm==='wolf'&&e.fenrirFrost?.broken<=0&&e.fenrirFrost.remaining>0?e.fenrirFrost:null;
export const fenrirFrostBroken=e=>e?.fenrirBoss&&e.fenrirForm==='wolf'&&e.fenrirFrost?.broken>0?e.fenrirFrost.broken:0;
export const fenrirFrostResists=(e,type)=>!!(type&&fenrirFrostArmor(e)?.type===type);
export const fenrirDefenseMultiplier=(e,type=null)=>e?.fenrirBoss&&e.fenrirForm==='wolf'?(fenrirGuardActive(e)?FENRIR_GUARD_MULTIPLIER:fenrirFrostResists(e,type)?FENRIR_FROST_ARMOR_FACTOR:1)/FENRIR_WOLF_DEFENSE:1;
export const fenrirReceivedDamage=(e,damage,type=null)=>{const factor=fenrirDefenseMultiplier(e,type);return factor===0?0:factor===1?damage:damage>0?Math.max(1,Math.round(damage*factor)):0;};
function frostArmorTick(e,dt){
 if(e.fenrirForm!=='wolf'||e.fenrirTeamWolfSize<2){delete e.fenrirFrost;return;}
 if(!e.fenrirFrost)e.fenrirFrost={type:(e.fenrirWolfOrder?.[1]??0)%2?'magic':'physical',remaining:FENRIR_FROST_ARMOR_TIME,broken:0};
 const f=e.fenrirFrost;
 // Six seconds of vulnerable head time, not wasted while the head is off
 // screen or fully shielded. The visible countdown pauses in those states.
 if(fenrirBossHidden(e)||fenrirGuardActive(e))return;
 if(f.broken>0){f.broken=Math.max(0,f.broken-dt);return;}
 f.remaining-=dt;if(f.remaining<=1e-8){f.type=f.type==='physical'?'magic':'physical';f.remaining=FENRIR_FROST_ARMOR_TIME;}
}
function breakFrostArmor(e,pattern){
 if(!e.fenrirFrost||![FENRIR_WOLF[3],FENRIR_WOLF[6],FENRIR_WOLF[7]].includes(pattern))return false;
 e.fenrirFrost.broken=FENRIR_FROST_BREAK_TIME;
 // Preserve the current resistance polarity/counter rather than restarting
 // six seconds at every opening. A broken core never grants stacked damage.
 return true;
}
export function makeFenrirBoss(hp=FENRIR_BOSS_HP){return {id:'fenrir-stage20',kind:'boss',fenrirBoss:true,fenrirForm:'human',x:480,y:150,hp,maxHp:hp,cd:fenrirHumanTime(1.1),slow:0,armor:0,frozen:0,pattern:0,fenrirCycle:0,fenrirHealed:0,facing:Math.PI/2};}
export const fenrirHpFloor=e=>e.fenrirBoss&&e.fenrirForm!=='wolf'?Math.ceil(e.maxHp*FENRIR_THRESHOLD):0;
export const fenrirDamageScale=p=>({'寒獵追封':.26,'巨冰落墜':.55,[FENRIR_HUMAN[0]]:.56,[FENRIR_HUMAN[1]]:.38,[FENRIR_HUMAN[2]]:.95,[FENRIR_HUMAN[3]]:.88,[FENRIR_HUMAN[4]]:.7,[FENRIR_HUMAN[5]]:1.02,[FENRIR_HUMAN[6]]:.66,[FENRIR_HUMAN[7]]:.62,[FENRIR_HUMAN[8]]:.60,[FENRIR_HUMAN[9]]:.68,[FENRIR_HUMAN[10]]:.68,[FENRIR_HUMAN[11]]:.72,[FENRIR_REACTIVE_COUNTER]:.70,[FENRIR_WOLF[0]]:.92,[FENRIR_WOLF[1]]:1.05,[FENRIR_WOLF[2]]:.88,[FENRIR_WOLF[3]]:1.1,[FENRIR_WOLF[4]]:.70,[FENRIR_WOLF[5]]:1.0,[FENRIR_WOLF[6]]:.65,[FENRIR_WOLF[7]]:.95,[FENRIR_ROCK]:.38}[p]??1);
function warning(e,pattern,zones,total,extra={}){zones=zones.map(z=>fenrirHumanZone(z,pattern));if(FENRIR_HUMAN.includes(pattern)||pattern===FENRIR_REACTIVE_COUNTER)total=fenrirHumanTime(total);e.telegraph={...zones[0],extra:zones.slice(1),pattern,remaining:total,total,...extra};e.facing=zones[0].angle??e.facing;}
const head=(e,side='top')=>{e.fenrirSide=side;Object.assign(e,side==='right'?{x:785,y:320}:side==='left'?{x:175,y:320}:{x:480,y:155});};
export const fenrirSideSign=e=>e?.fenrirSide==='right'?1:e?.fenrirSide==='left'?-1:0;
function pursuitDashTo(e,t,segment,sign){
 const a=angle(e,t),lateral=(segment===1?-sign:sign)*24;
 return point(t.x+Math.cos(a)*125-Math.sin(a)*lateral,t.y+Math.sin(a)*125+Math.cos(a)*lateral);
}
function backstabTo(e,t){const a=Number.isFinite(t.facing)?t.facing:angle(e,t);return point(t.x-Math.cos(a)*65,t.y-Math.sin(a)*65);}
function dashWarning(e,t,segment=0,sign=1,pursuit=false){
 // The original close-range Z stays unchanged. A pursuit tracks during
 // wind-up only, then freezes the actual lane with a fair dodge window.
 const to=pursuit?pursuitDashTo(e,t,segment,sign):point(t.x+(segment===0?sign*135:segment===1?-sign*170:sign*140),t.y+(segment===0?-80:segment===1?45:100));
 warning(e,FENRIR_HUMAN[0],[line({x:e.x,y:e.y},to,48)],segment===0?.92:.58,{segment,sign,to,pursuit,pursuitLocked:false});
}
function trackHumanHunt(e,q,t,dt){
 if(!q.pursuit||q.pursuitLocked)return;
 const locked=q.remaining-dt<=FENRIR_HUNT_LOCK+1e-8;
 if(q.pattern===FENRIR_HUMAN[0]){
  const to=pursuitDashTo(e,t,q.segment,q.sign);Object.assign(q,fenrirHumanZone(line({x:e.x,y:e.y},to,48),q.pattern),{to,pursuitLocked:locked});e.facing=q.angle;
 }else if(q.pattern===FENRIR_HUMAN[3]){
  const to=backstabTo(e,t);Object.assign(q,fenrirHumanZone(circle(to.x,to.y,88),q.pattern),{pursuitLocked:locked});
  if(locked){e.fenrirAfterimage={x:e.x,y:e.y,ttl:fenrirHumanTime(.8)};Object.assign(e,to);}
 }
}
const humanFar=(e,t)=>Math.hypot(t.x-e.x,t.y-e.y)>FENRIR_HUNT_DISTANCE;
const counterReady=e=>(e.fenrirFarTime||0)+1e-8>=.65&&!(e.fenrirCounterCooldown>1e-8)&&e.fenrirLastHunt!==undefined;
const pursuitReady=e=>e.fenrirForm==='human'&&e.fenrirCycle>0&&(counterReady(e)||((e.fenrirFarTime||0)+1e-8>=FENRIR_HUNT_DELAY&&!(e.fenrirHuntCooldown>1e-8)));
const fastRecovery=(e,t)=>e.fenrirForm==='human'&&humanFar(e,t)&&(e.fenrirFarTime||0)+1e-8>=FENRIR_HUNT_DELAY;
// Three discrete, separately telegraphed claw strikes per giant-wolf combo.
// Each new lane comes from the opposite or re-aimed paw, so the player
// must reposition rather than camp a single safe spot.
export const fenrirClawCombo=p=>p===FENRIR_WOLF[0]||p===FENRIR_WOLF[2];
// Each of the three strikes freshly targets the player. The red danger
// geometry tracks while charging, then freezes with enough time for the
// slowest base-speed class to walk sideways out of a 62-unit claw strip.
export const FENRIR_CLAW_LOCK=.60;
function directClawZones(t,segment,sequenceSide){
 const paw=segment===1?-sequenceSide:sequenceSide;
 // The third attack repositions the first paw slightly outward before
 // striking in a fresh direction. The actual aim always crosses the target.
 const origin={x:480+paw*(195+(segment===2?55:0)),y:75+(segment===2?20:0)};
 const a=angle(origin,t),d=Math.hypot(t.x-origin.x,t.y-origin.y);
 const r=Math.max(460,d+105),z=line(origin,{x:origin.x+Math.cos(a)*r,y:origin.y+Math.sin(a)*r},62);
 return {zones:[z],paw,clawAngle:z.angle,clawOriginX:origin.x,clawOriginY:origin.y};
}
function crossClawZones(t,segment,sequenceSide){
 // Translate the six-lane lattice as one rigid shape around the tracked
 // player. Rotation preserves the four genuine diamond safe pockets.
 const crossX=t.x,crossY=t.y,crossShift=crossX-480;
 const crossAngle=segment===0?0:segment===1?sequenceSide*Math.PI/12:-sequenceSide*Math.PI/10;
 const cos=Math.cos(crossAngle),sin=Math.sin(crossAngle);
 const turn=(x,y)=>({x:crossX+(x-480)*cos-(y-400)*sin,y:crossY+(x-480)*sin+(y-400)*cos});
 const zones=[];
 for(const side of [-1,1])for(const offset of [-160,0,160]){
  const x=480+side*(240+offset);zones.push(line(turn(x,160),turn(x-side*480,640),19));
 }
 return {zones,crossX,crossY,crossShift,crossAngle};
}
function clawGeometry(pattern,t,segment,sequenceSide){
 return pattern===FENRIR_WOLF[0]?directClawZones(t,segment,sequenceSide):crossClawZones(t,segment,sequenceSide);
}
function clawWarning(e,pattern,t,segment,sequenceSide){
 const {zones,...data}=clawGeometry(pattern,t,segment,sequenceSide);
 const total=pattern===FENRIR_WOLF[0]?(segment===0?1.08:1.0):(segment===0?1.18:1.05);
 warning(e,pattern,zones,total,{...data,segment,sequenceSide,clawLocked:false,aimX:t.x,aimY:t.y});
}
function trackClaw(e,q,target,dt){
 if(!fenrirClawCombo(q.pattern)||q.clawLocked)return;
 const {zones,...data}=clawGeometry(q.pattern,target,q.segment,q.sequenceSide);
 // Update the same authoritative red warning and collision zones, never
 // swap to another location at impact. Crossing the lock boundary samples
 // the current target exactly once; the final 0.6s stays completely still.
 Object.assign(q,zones[0],data,{extra:zones.slice(1),aimX:target.x,aimY:target.y,clawLocked:q.remaining-dt<=FENRIR_CLAW_LOCK+1e-8});
 e.facing=zones[0].angle??e.facing;
}
// Five human-only patterns. Every follow-up gets its own visible warning;
 // only the first tracking circle re-aims between stages, never at impact.
export const fenrirHumanCombo=p=>p!==PULL_PATTERN&&FENRIR_HUMAN.slice(5).includes(p);
function humanPattern(e){return FENRIR_HUMAN_ORDER[e.fenrirCycle%FENRIR_HUMAN_ORDER.length];}
function humanExtraWarning(e,pattern,t,segment=0,plan=null){
 const i=FENRIR_HUMAN.indexOf(pattern);
 if(i===5){warning(e,pattern,[pullBurstZone(e,t)],PULL_WARNING*FENRIR_HUMAN_ATTACK_SPEED,{segment:0,segments:1,pullBurst:true});return;}
 if(i===6){
  const c=plan||{x:e.x,y:e.y};
  warning(e,pattern,[segment===0?{...circle(c.x,c.y,218),inner:102}:circle(c.x,c.y,102)],segment===0?1.02:.82,{segment,segments:2,plan:c});return;
 }
 if(i===7){
  // A spectral pass from two orthogonal edges; the wolf is an effect,
  // not a summoned monster. Lock each lane independently before contact.
  const side=t.x>=480?45:915,edge=t.y>=320?55:585,from=segment===0?{x:side,y:t.y}:{x:t.x,y:edge},to=segment===0?{x:960-side,y:t.y}:{x:t.x,y:640-edge};
  warning(e,pattern,[line(from,to,39)],segment===0?1.00:.88,{segment,segments:2});return;
 }
 if(i===8){
  // Three ruptures advance along a fixed line; side-stepping beats the
  // whole chain. Clamp its centre once, not individual crystal positions.
  if(!plan){const a=angle(e,t),c={x:clamp(t.x,165,795),y:clamp(t.y,155,485)};plan={x:c.x,y:c.y,angle:a};}
  const d=(segment-1)*94,c={x:plan.x+Math.cos(plan.angle)*d,y:plan.y+Math.sin(plan.angle)*d};
  warning(e,pattern,[circle(c.x,c.y,66)],segment===0?.94:.78,{segment,segments:3,plan});return;
 }
 if(i===10){
  // Two outward-moving frost bands target the ranged orbit, not melee.
  // The inner area stays safe; the second band punishes retreating outward.
  if(!plan){const r=Math.max(300,Math.hypot(t.x-e.x,t.y-e.y));plan={x:e.x,y:e.y,inner:r-78,outer:r+52};}
  const d=Math.hypot(t.x-plan.x,t.y-plan.y);
  const inner=segment===0?plan.inner:Math.max(plan.inner,Math.min(plan.outer-12,d-65)),outer=segment===0?plan.outer:Math.max(plan.outer+145,d+105);
  warning(e,pattern,[{...circle(plan.x,plan.y,outer),inner}],segment===0?1.10:.85,{segment,segments:2,plan});return;
 }
 if(i===11){
  // Intercept the retreat rather than teleporting behind the aim direction.
  // Position is fixed before the warning; both attacks are independently dodgable.
  if(segment===0){
   const a=angle(e,t),far=humanFar(e,t),to=point(t.x+Math.cos(a)*125,t.y+Math.sin(a)*125);
   if(far){e.fenrirAfterimage={x:e.x,y:e.y,ttl:fenrirHumanTime(.8)};Object.assign(e,to);}
   const c=far?{x:e.x,y:e.y}:point(e.x+Math.cos(a)*270,e.y+Math.sin(a)*270);
   e.facing=angle(e,t);warning(e,pattern,[circle(c.x,c.y,far?clamp(Math.hypot(t.x-c.x,t.y-c.y)+65,85,170):170)],.90,{segment,segments:2,plan:{far}});return;
  }
  const a=angle(e,t),length=510;
  warning(e,pattern,[line({x:e.x,y:e.y},{x:e.x+Math.cos(a)*length,y:e.y+Math.sin(a)*length},65)],.80,{segment,segments:2,plan});return;
 }
 // Two parallel frost walls leave a central corridor. After the walls
 // disappear the centre becomes dangerous, with an independent warning.
 if(!plan){const vertical=Math.abs(t.y-e.y)>=Math.abs(t.x-e.x);plan={vertical,centre:vertical?clamp(t.x,150,810):clamp(t.y,150,490)};}
 const lane=offset=>plan.vertical?line({x:plan.centre+offset,y:30},{x:plan.centre+offset,y:610},45):line({x:25,y:plan.centre+offset},{x:935,y:plan.centre+offset},45);
 warning(e,pattern,segment===0?[lane(-120),lane(120)]:[lane(0)],segment===0?1.08:.90,{segment,segments:2,plan});
}
// A cancelled continuation never creates a strike or a new HP/defense
// modifier. A clean single close-range attack replaces it, then the boss
// gives its ordinary opening before resuming the scheduled rotation.
const comboEscaped=(e,t)=>e.fenrirForm==='human'&&e.fenrirComboOrigin&&
 !(e.fenrirComboBreakCooldown>1e-8)&&(e.fenrirTeamWolfSize>=3&&e.fenrirComboRetargeted||Math.hypot(t.x-e.fenrirComboOrigin.x,t.y-e.fenrirComboOrigin.y)>=(e.fenrirTeamWolfSize>=3?78:FENRIR_COMBO_ESCAPE));
function zoneCanReach(t,z){
 // Treat a margin at both annular edges as still potentially reachable.
 return attackContains(t,{...z,inner:z.inner?Math.max(0,z.inner-FENRIR_COMBO_MARGIN):z.inner},FENRIR_COMBO_MARGIN);
}
const warningCanReach=(t,q)=>[q,...(q.extra||[])].some(z=>zoneCanReach(t,z));
function breakHumanCombo(e,t,from){
 if(!comboEscaped(e,t))return false;
 delete e.telegraph;delete e.fenrirCast;delete e.fenrirDash;
 e.fenrirComboBreakCooldown=e.fenrirTeamWolfSize>=3?2.5:FENRIR_COMBO_BREAK_COOLDOWN;delete e.fenrirComboRetargeted;
 e.fenrirComboBreakCount=(e.fenrirComboBreakCount||0)+1;
 e.fenrirFarTime=0;e.fenrirHuntCooldown=Math.max(e.fenrirHuntCooldown||0,1.4);
 const d=Math.hypot(t.x-e.x,t.y-e.y);
 if(d>190){
  // The existing backstab telegraph tracks, then locks for 0.45 seconds.
  // Contact only occurs after that full warning, never on teleport.
  const to=backstabTo(e,t);warning(e,FENRIR_HUMAN[3],[circle(to.x,to.y,88)],.86,{pursuit:true,pursuitLocked:false,comboBreak:true,cancelledPattern:from});
 }else{
  e.facing=angle(e,t);warning(e,FENRIR_HUMAN[2],[sector({x:e.x,y:e.y},t,245,Math.PI*75/180)],1.03,{comboBreak:true,cancelledPattern:from});
 }
 return true;
}
function continueHumanCombo(e,t,q){
 // Preview the next authored zone without mutating the real boss.
 // Newly aimed ice spikes and ghost lanes still reach the target and
 // are preserved; fixed ring/ice/wall stages are cut when clearly useless.
 const draft={...e};humanExtraWarning(draft,q.pattern,t,q.segment+1,q.plan);
 if(comboEscaped(e,t)&&!warningCanReach(t,draft.telegraph)&&breakHumanCombo(e,t,q.pattern))return;
 e.telegraph=draft.telegraph;e.facing=draft.facing;
}
function stompWarning(e,t,segment,paw){
 const c=point(t.x,t.y);warning(e,FENRIR_WOLF[4],[circle(c.x,c.y,143)],segment===0?1.30:1.18,{paw,segment,stompLocked:false});
}
function trackStomp(q,t,dt){
 if(q.pattern!==FENRIR_WOLF[4]||q.stompLocked)return;
 Object.assign(q,point(t.x,t.y),{stompLocked:q.remaining-dt<=FENRIR_STOMP_LOCK+1e-8});
}
// Every individual stomp launches 1–3 independent rock trajectories.
// The first samples the player's position at launch; all others choose
// random radial angles. Ground circles freeze at launch and never home.
function launchStompRocks(e,q,t,flash,random){
 const count=clamp(1+Math.floor(random()*FENRIR_ROCK_MAX),1,FENRIR_ROCK_MAX);
 const target=point(t.x,t.y),landings=[target];
 for(let k=1;k<count;k++){
  const a=random()*Math.PI*2,d=150+random()*120;
  // At corners reject degenerate or overlapping landings; rotate a
  // randomized heading inward until a genuinely separate circle fits.
  const candidates=Array.from({length:24},(_,i)=>point(q.x+Math.cos(a+i*2.39996323)*d,q.y+Math.sin(a+i*2.39996323)*d));
  const separation=z=>Math.min(...landings.map(c=>Math.hypot(z.x-c.x,z.y-c.y)));
  const valid=candidates.find(z=>Math.hypot(z.x-q.x,z.y-q.y)>=85&&separation(z)>=FENRIR_ROCK_RADIUS*2+16);
  landings.push(valid||candidates.sort((a,b)=>separation(b)-separation(a))[0]);
 }
 const rocks=landings.map((to,i)=>{
  const a=Math.hypot(to.x-q.x,to.y-q.y)>1?angle(q,to):0,from=i===0?point(q.x-Math.cos(a)*70,q.y-Math.sin(a)*70):point(q.x,q.y);
  const r={...circle(to.x,to.y,FENRIR_ROCK_RADIUS),fromX:from.x,fromY:from.y,remaining:FENRIR_ROCK_FLIGHT,total:FENRIR_ROCK_FLIGHT,pattern:FENRIR_ROCK,targeted:i===0,stompSegment:q.segment,rockIndex:i};
  flash('fenrirStrike',to.x,to.y,r.radius,e.id,{...r,ttl:FENRIR_ROCK_FLIGHT,airborne:true});return r;
 });
 e.fenrirRocks=[...(e.fenrirRocks||[]),...rocks];
}
function tickStompRocks(e,dt,strike,flash){
 if(!e.fenrirRocks?.length)return;
 const landing=[];for(const r of e.fenrirRocks){r.remaining-=dt;if(r.remaining<=1e-8)landing.push(r);}
 e.fenrirRocks=e.fenrirRocks.filter(r=>r.remaining>1e-8);
 if(!e.fenrirRocks.length)delete e.fenrirRocks;
 if(!landing.length)return;
 // One authoritative hit per player for simultaneous overlapping circles,
 // so an edge contact cannot receive three unavoidable damage instances.
 strike(e,landing.map(r=>circle(r.x,r.y,r.radius)),FENRIR_ROCK,{secondary:true,noFx:true});
 for(const r of landing)flash('fenrirStrike',r.x,r.y,r.radius,e.id,{...r,ttl:.32});
}
function biteWarning(e,t){
 e.fenrirBiteAnchor={x:e.x,y:e.y};
 const c={x:clamp(t.x,115,845),y:clamp(t.y,110,550)};
 warning(e,FENRIR_WOLF[5],[circle(c.x,c.y,FENRIR_BITE_RADIUS)],1.38,{biteLocked:false});
}
function trackBite(e,q,t,dt){
 if(q.pattern!==FENRIR_WOLF[5])return;
 if(!q.biteLocked){Object.assign(q,{x:clamp(t.x,115,845),y:clamp(t.y,110,550)},{biteLocked:q.remaining-dt<=FENRIR_BITE_LOCK+1e-8});}
 const anchor=e.fenrirBiteAnchor;
 if(q.biteLocked&&anchor){
  const t=clamp(1-(q.remaining-dt)/FENRIR_BITE_LUNGE,0,1),f=t*t*(3-2*t);
  e.x=anchor.x+(q.x-anchor.x)*f;e.y=anchor.y+(q.y-anchor.y)*f;
 }
}
function howlWarning(e,segment=0){
 warning(e,FENRIR_WOLF[6],[{...circle(e.x,e.y,FENRIR_HOWL_START),inner:FENRIR_HOWL_START-FENRIR_HOWL_WIDTH}],segment===0?1.02:.78,{segment,segments:3});
}
export function fenrirHowlZone(w,advance=0){
 return {...circle(w.x,w.y,Math.min(w.maxRadius,w.radius+Math.max(0,advance)*FENRIR_HOWL_SPEED)),inner:Math.max(0,w.radius-FENRIR_HOWL_WIDTH)};
}
function launchHowl(e,q){
 const maxRadius=Math.max(...[[0,0],[960,0],[0,640],[960,640]].map(([x,y])=>Math.hypot(x-q.x,y-q.y)))+FENRIR_HOWL_WIDTH;
 e.fenrirHowl={x:q.x,y:q.y,radius:FENRIR_HOWL_START,maxRadius,segment:q.segment,segments:3,hitIds:[],age:0,pattern:q.pattern};
}
function wolfRecovery(e,random=Math.random,pattern=null){
 const broken=breakFrostArmor(e,pattern);
 // The ice impacts are the visibly separate last beat of the PREVIOUS
 // attack, rather than being hidden underneath a claw/howl/stomp effect.
 if(e.fenrirCycle===3&&!e.iceCover){
  prepareIceCover(e,e.fenrirCoverSide??(random()<.5?-1:1),random);
  delete e.fenrirCoverSide;
  e.recovery=1.16;
 }else e.recovery=1.55;
 if(broken)e.recovery=Math.max(e.recovery,FENRIR_FROST_BREAK_TIME);
 e.cd=e.recovery;
 // Each completed move still has its full damage/opening window. A larger
 // living party forces the wolf to guard more often, never mid-hit or
 // between cover and breath. A single surviving player gets solo cadence.
 if(e.fenrirTeamWolfSize>=4||(e.fenrirWolfAttacks||0)%2===1)e.fenrirGuardDue=true;
}
function tickHowl(e,dt,strike,random){
 const w=e.fenrirHowl;if(!w)return false;
 const z=fenrirHowlZone(w,dt);w.radius=z.radius;w.age+=dt;
 // Swept ring includes the previous trailing edge, eliminating tunnelling.
 // Shared hit IDs prevent repeated damage while a player is inside a wave.
 strike(e,[z],FENRIR_WOLF[6],{secondary:true,noFx:true,hitIds:w.hitIds});
 if(w.radius>=w.maxRadius-1e-8){delete e.fenrirHowl;if(w.segment<2)howlWarning(e,w.segment+1);else wolfRecovery(e,random,FENRIR_WOLF[6]);}
 return true;
}
function collapseWarning(e,t,random,segment=0,plan=null){
 if(!plan){
  const vertical=random()<.5,width=vertical?240:160,coordinate=vertical?t.x:t.y;
  const lane=clamp(Math.floor(coordinate/width),0,3);
  // Randomly select a reachable lane. A first warning never demands that
  // a player cross three full quadrants; the next safe lane is adjacent.
  const candidates=[lane];for(const i of [lane-1,lane+1])if(i>=0&&i<4)candidates.push(i);
  const first=candidates[Math.min(candidates.length-1,Math.floor(random()*candidates.length))];
  const next=[first-1,first+1].filter(i=>i>=0&&i<4);
  plan={vertical,width,first,second:next[Math.min(next.length-1,Math.floor(random()*next.length))]};
 }
 const safe=segment===0?plan.first:plan.second;
 const zones=[0,1,2,3].filter(i=>i!==safe).map(i=>{
  const c=(i+.5)*plan.width;
  return plan.vertical?line({x:c,y:0},{x:c,y:640},plan.width/2):line({x:0,y:c},{x:960,y:c},plan.width/2);
 });
 warning(e,FENRIR_WOLF[7],zones,segment===0?1.50:1.55,{segment,segments:2,plan,safeLane:safe});
}
// No pre-cast walking loop. If a melee attack genuinely cannot reach,
// a short frost step is part of its wind-up; the warning is drawn at
// the resulting position in the very same tick, with no damage on arrival.
function humanCastPosition(e,t,i){
 const reach=i===2?245*FENRIR_HUMAN_RANGE_SCALE:i===4?175*FENRIR_HUMAN_RANGE_SCALE:i===6?218+(218-102)*(FENRIR_HUMAN_RANGE_SCALE-1)/2:0;
 const d=Math.hypot(t.x-e.x,t.y-e.y);if(!reach||d<=reach)return;
 const a=angle(e,t),travel=Math.min(200,d-(reach-32));
 e.fenrirAfterimage={x:e.x,y:e.y,ttl:fenrirHumanTime(.65)};
 Object.assign(e,point(e.x+Math.cos(a)*travel,e.y+Math.sin(a)*travel));
}
export const fenrirHumanRecoveryTime=seconds=>Math.max(.32,fenrirHumanTime(seconds)*.90);
function humanRecovery(e,seconds){e.fenrirRecoveryTotal=fenrirHumanRecoveryTime(seconds);e.recovery=e.fenrirRecoveryTotal;e.cd=e.recovery;}
function start(e,t,random,players=[t],flash=()=>{}){
 const wolf=e.fenrirForm==='wolf',scheduled=wolf?e.fenrirCycle%FENRIR_WOLF.length:humanPattern(e);
 let i=scheduled,pursuit=false,teamHunt=false;
 // In the live rotation the preceding attack has already created cover.
 // A restored/forced side-breath state must first publish both ice drops.
 if(wolf&&i===3&&!iceCoverReady(e)){
  if(!e.iceCover){prepareIceCover(e,e.fenrirCoverSide??(random()<.5?-1:1),random);delete e.fenrirCoverSide;}
  e.cd=.06;return;
 }
 if(!wolf&&e.teamBurstCounterDue){
  delete e.teamBurstCounterDue;delete e.teamHumanHuntDue;
  // This is an existing, fully warned counterattack. It does not extend the
  // reactive invulnerability window or erase the following scheduled move.
  i=humanFar(e,t)?11:3;pursuit=true;
  e.fenrirHuntCooldown=Math.max(e.fenrirHuntCooldown||0,2);
 }else if(!wolf&&e.teamHumanHuntDue){
  const due=e.teamHumanHuntDue;delete e.teamHumanHuntDue;
  if(e.fenrirTeamWolfSize>=3&&t.id===due&&e.fenrirCycle>0&&e.fenrirCycle>(e.teamHumanHuntCycle??-1)&&Math.hypot(t.x-e.x,t.y-e.y)>180){
   teamHunt=pursuit=true;e.teamHumanHuntCycle=e.fenrirCycle;e.teamHumanHuntCount=(e.teamHumanHuntCount||0)+1;
   i=e.teamHumanHuntCount%2===1?0:3;e.fenrirHuntCooldown=Math.max(e.fenrirHuntCooldown||0,2.7);e.fenrirFarTime=0;
  }
 }else if(!wolf&&pursuitReady(e)&&humanFar(e,t)){
  // A priority attack never erases the next authored move. A shared
  // cooldown prevents indefinite pursuit loops and close-range punishment.
  pursuit=true;
  if(counterReady(e)){
   i=(e.fenrirCounterCount||0)%2===0?11:10;e.fenrirCounterCount=(e.fenrirCounterCount||0)+1;e.fenrirCounterCooldown=FENRIR_COUNTER_COOLDOWN;
  }else{
   i=[0,3].includes(scheduled)?scheduled:(e.fenrirLastHunt===3?0:3);
   e.fenrirLastHunt=i;e.fenrirHuntCooldown=FENRIR_HUNT_COOLDOWN;
  }
  e.fenrirFarTime=0;
 }
 if(i===scheduled){if(wolf){const order=e.fenrirWolfOrder||FENRIR_WOLF_ORDER;e.fenrirCycle=order[(order.indexOf(i)+1)%order.length];e.fenrirWolfAttacks=(e.fenrirWolfAttacks||0)+1;}else e.fenrirCycle++;}
 const pattern=(wolf?FENRIR_WOLF:FENRIR_HUMAN)[i];
 if(!wolf){
  if(!pursuit&&e.fenrirFarTime>=FENRIR_HUNT_DELAY&&!([0,3,10,11].includes(i))){
   const d=Math.hypot(t.x-e.x,t.y-e.y),a=angle(e,t);
   const travel=Math.min(175,Math.max(0,d-155));
   if(travel>0){e.fenrirAfterimage={x:e.x,y:e.y,ttl:fenrirHumanTime(.65)};Object.assign(e,point(e.x+Math.cos(a)*travel,e.y+Math.sin(a)*travel));}
   e.fenrirFarTime=0;
  }
  e.fenrirComboOrigin={x:t.x,y:t.y};delete e.fenrirComboRetargeted;
  humanCastPosition(e,t,i);
  if(i===0){dashWarning(e,t,0,t.x>=e.x?1:-1,pursuit);if(teamHunt)e.telegraph.teamHunt=true;return;}
  if(i===1){
   const [z,...extra]=tornadoSpawnZones(e,t,players),contact=fenrirHumanTime(.65);
   e.facing=angle(e,t);e.attackPose=contact;e.fenrirCast={pattern,left:contact,total:contact,x:e.x,y:e.y,segment:0,segments:1,direct:true};
   spawnTornadoes(e,{...z,extra,targetId:t.id},players,flash);return;
  }
  if(i===2){warning(e,pattern,[sector({x:e.x,y:e.y},t,245,Math.PI*75/180)],1.03);return;}
  if(i===3){const to=backstabTo(e,t);if(!pursuit){e.fenrirAfterimage={x:e.x,y:e.y,ttl:fenrirHumanTime(.8)};Object.assign(e,to);}warning(e,pattern,[circle(to.x,to.y,88)],.86,{pursuit,pursuitLocked:false,...(teamHunt?{teamHunt:true}:{})});return;}
  if(i>=5){humanExtraWarning(e,pattern,t);if(pursuit){e.telegraph.pursuit=true;e.telegraph.pursuitLocked=true;}return;}
  warning(e,pattern,[sector({x:e.x,y:e.y},t,175,Math.PI*.40)],.9);return;
 }
 // Select the side during the preceding attack; land both crystals in its
 // final recovery, when the player can see the separate drop cues.
 if(i!==3&&e.fenrirCycle===3&&!e.iceCover)e.fenrirCoverSide=random()<.5?-1:1;
 head(e,i===3?(e.iceCover.side<0?'left':'right'):'top');
 if(i===5){biteWarning(e,t);return;}
 if(i===6){howlWarning(e);return;}
 if(i===7){collapseWarning(e,t,random);return;}
 if(i===0){clawWarning(e,pattern,t,0,t.x>=480?1:-1);return;}
 if(i===1){warning(e,pattern,[sector({x:e.x,y:e.y+30},{x:e.x,y:610},490,Math.PI*54/180)],1.22);return;}
 if(i===2){clawWarning(e,pattern,t,0,t.x>=480?1:-1);return;}
 if(i===3){warning(e,pattern,iceBreathZones(e),FENRIR_BREATH_WARNING,{coverBreath:true});return;}
 delete e.fenrirRocks;stompWarning(e,t,0,t.x<480?-1:1);
}
// Enemy strike callback is the same authoritative damage and invulnerability
// path as every other boss. All warnings supply the exact zones to that callback.
function siphon(e,loss,flash){if(e.fenrirForm!=='human'||!(e.fenrirSiphon>0)||!(loss>0))return;const cap=Math.floor(e.maxHp*FENRIR_SIPHON_CAP),heal=Math.min(Math.max(0,cap-(e.fenrirHealed||0)),e.maxHp-e.hp,Math.floor(loss*FENRIR_SIPHON_RATIO));if(heal>0){e.hp+=heal;e.fenrirHealed=(e.fenrirHealed||0)+heal;flash('heal',e.x,e.y-30,35,e.id,{ttl:.75,text:'+'+heal});}}
export function tickFenrirBoss(e,dt,target,strike,flash,random=Math.random,retarget=null,combatContext=null){
 if(!e.fenrirBoss||e.hp<=0||!target)return;
 const players=combatContext?.players||[target];
 e.fenrirTeamWolfSize=combatContext?.teamChallenge?players.filter(p=>p.hp>0&&!p.disconnected).length:0;
 frostArmorTick(e,dt);
 for(const k of ['hit','attackPose','stagger','armor','frozen','slow','foxVulnerable','interruptLock'])e[k]=Math.max(0,(e[k]||0)-dt);e.fenrirSiphon=Math.max(0,(e.fenrirSiphon||0)-dt);
 if(e.fenrirForm==='human'){e.fenrirFarTime=humanFar(e,target)?Math.min(FENRIR_HUNT_DELAY,(e.fenrirFarTime||0)+dt):0;e.fenrirHuntCooldown=Math.max(0,(e.fenrirHuntCooldown||0)-dt);e.fenrirCounterCooldown=Math.max(0,(e.fenrirCounterCooldown||0)-dt);e.fenrirReactiveCooldown=Math.max(0,(e.fenrirReactiveCooldown||0)-dt);e.fenrirReactivePressure=Math.max(0,(e.fenrirReactivePressure||0)-dt);e.fenrirComboBreakCooldown=Math.max(0,(e.fenrirComboBreakCooldown||0)-dt);}
 if(e.fenrirAfterimage){e.fenrirAfterimage.ttl-=dt;if(e.fenrirAfterimage.ttl<=0)delete e.fenrirAfterimage;}
 if(e.fenrirForm==='human'&&e.hp<=fenrirHpFloor(e)){clearHumanHazards(e);clearIceCover(e);e.fenrirForm='transform';e.awakenTime=FENRIR_TRANSFORM;e.fenrirTransition=FENRIR_TRANSFORM;e.fenrirSiphon=0;e.fenrirFarTime=0;e.fenrirHuntCooldown=0;e.fenrirCounterCooldown=0;e.fenrirReactiveWindow=0;e.fenrirReactivePressure=0;delete e.fenrirReactiveDodge;delete e.fenrirComboOrigin;e.fenrirComboBreakCooldown=0;delete e.teamHumanHuntDue;delete e.fenrirComboRetargeted;e.recovery=0;e.dotUntil=0;delete e.elementBurn;delete e.elementShock;e.telegraph=null;e.fenrirDash=null;e.fenrirCast=null;flash('fenrirTransform',e.x,e.y,130,e.id,{ttl:FENRIR_TRANSFORM});return;}
 if(e.fenrirForm==='transform'){e.fenrirTransition=Math.max(0,e.fenrirTransition-dt);e.awakenTime=e.fenrirTransition;if(e.fenrirTransition<=1e-6){e.fenrirForm='wolf';e.phase2=true;e.fenrirWolfAttacks=0;const order=[...FENRIR_WOLF_ORDER];for(let i=order.length-1;i>0;i--){const j=clamp(Math.floor(random()*(i+1)),0,i);[order[i],order[j]]=[order[j],order[i]];}if(order[0]===3)[order[0],order[1]]=[order[1],order[0]];
 // Larger parties otherwise burst through the entire second phase before
 // seeing the cover or stomping mechanic. Keep all eight distinct moves,
 // but bring the two arena-scale patterns into the first four casts.
 // Never open with cover: a complete, normally telegraphed attack precedes it.
 if(e.fenrirTeamWolfSize>=4){const rest=order.filter(i=>i!==3&&i!==4);order.splice(0,order.length,4,rest[0],3,...rest.slice(1));}
 e.fenrirWolfOrder=order;e.fenrirCycle=order[0];delete e.fenrirGuard;delete e.fenrirGuardDue;head(e);e.cd=1.2;e.awakenTime=0;}return;}
 // Moving spells and falling cover persist during the other attacks.
 if(e.fenrirForm==='human')tickTornadoes(e,dt,players,(owner,z,pattern,opt)=>{const loss=strike(owner,z,pattern,opt);siphon(e,loss,flash);return loss;},flash);
 if(e.fenrirForm==='wolf'&&e.iceCover)tickIceCover(e,dt,strike,flash);
 if(e.fenrirReactiveDodge){
  const d=e.fenrirReactiveDodge;d.age=Math.min(d.total,d.age+dt);const t=d.age/d.total,f=t*t*(3-2*t);
  e.x=d.from.x+(d.to.x-d.from.x)*f;e.y=d.from.y+(d.to.y-d.from.y)*f;
  if(t>=1){delete e.fenrirReactiveDodge;const counter=players.find(p=>d.targetId&&p.id===d.targetId&&p.hp>0&&!p.disconnected)||target;if(counter.id)e.targetId=counter.id;const a=angle(e,counter),r=clamp(Math.hypot(counter.x-e.x,counter.y-e.y)+80,300,650);warning(e,FENRIR_REACTIVE_COUNTER,[line({x:e.x,y:e.y},{x:e.x+Math.cos(a)*r,y:e.y+Math.sin(a)*r},50)],.92);}
  return;
 }
 if(e.fenrirReactiveWindow>0){e.fenrirReactiveWindow=Math.max(0,e.fenrirReactiveWindow-dt);return;}
 if(e.fenrirDash){const d=e.fenrirDash;d.age=Math.min(d.total,d.age+dt);const f=d.age/d.total,old={x:e.x,y:e.y};e.x=d.from.x+(d.to.x-d.from.x)*f;e.y=d.from.y+(d.to.y-d.from.y)*f;
  if(Math.hypot(e.x-old.x,e.y-old.y)>0)siphon(e,strike(e,[line(old,{x:e.x,y:e.y},48),circle(e.x,e.y,35)].map(z=>fenrirHumanZone(z,FENRIR_HUMAN[0])),FENRIR_HUMAN[0],{secondary:true,noFx:true,hitIds:d.hitIds}),flash);
  if(f>=1){delete e.fenrirDash;if(d.segment<2){
   if(Math.hypot(target.x-e.x,target.y-e.y)>FENRIR_HUNT_DISTANCE&&breakHumanCombo(e,target,FENRIR_HUMAN[0]))return;
   dashWarning(e,retarget?.(target,FENRIR_HUMAN[0],d.segment+1)||target,d.segment+1,d.sign,d.pursuit);
  }else{const fast=fastRecovery(e,target);humanRecovery(e,fast?.60:.9);}}return;}
 tickStompRocks(e,dt,strike,flash);
 if(tickHowl(e,dt,strike,random))return;
 // Guard never interrupts a danger warning, paw strike, or the previous
 // attack's normal opening. The head remains a valid target throughout.
 if(e.fenrirGuard){
  const total=fenrirGuardTotal(e);
  e.fenrirGuard.age=Math.min(total,e.fenrirGuard.age+dt);
  if(e.fenrirGuard.age>=total-1e-8){const team=total>FENRIR_GUARD_TOTAL;delete e.fenrirGuard;e.recovery=team?1.0:.65;e.cd=e.recovery;}
  return;
 }
 if(e.fenrirCast){e.fenrirCast.left-=dt;if(e.fenrirCast.left<=0){const q=e.fenrirCast;delete e.fenrirCast;if(q.pattern===FENRIR_WOLF[3])clearIceCover(e);
  if(fenrirHumanCombo(q.pattern)&&q.segment<q.segments-1)continueHumanCombo(e,retarget?.(target,q.pattern,q.segment+1)||target,q);
  else if(q.pattern===FENRIR_WOLF[0]&&q.segment<2)clawWarning(e,q.pattern,retarget?.(target,q.pattern,q.segment+1)||target,q.segment+1,q.sequenceSide);
  else if(q.pattern===FENRIR_WOLF[2]&&q.segment<2)clawWarning(e,q.pattern,retarget?.(target,q.pattern,q.segment+1)||target,q.segment+1,q.sequenceSide);
  else if(q.pattern===FENRIR_WOLF[4]&&q.segment<2)stompWarning(e,retarget?.(target,q.pattern,q.segment+1)||target,q.segment+1,-q.paw);
  else if(q.pattern===FENRIR_WOLF[7]&&q.segment===0)collapseWarning(e,target,random,1,q.plan);
  else{if(e.fenrirForm==='wolf')wolfRecovery(e,random,q.pattern);else humanRecovery(e,q.comboBreak?.9:fastRecovery(e,target)?.55:.85);}
 }return;}
 if(e.recovery>0){
  if(e.fenrirBiteAnchor&&e.fenrirBiteLand){
   const anchor=e.fenrirBiteAnchor,land=e.fenrirBiteLand,t=clamp(1-(e.recovery-dt)/.40,0,1),f=t*t*(3-2*t);
   e.x=land.x+(anchor.x-land.x)*f;e.y=land.y+(anchor.y-land.y)*f;
   if(t>=1){delete e.fenrirBiteAnchor;delete e.fenrirBiteLand;}
  }
  e.recovery=Math.max(0,e.recovery-dt);e.cd=Math.max(0,e.cd-dt);
  if(e.recovery<=1e-8){e.recovery=0;if(e.fenrirForm==='human'&&e.fenrirCycle>0&&e.fenrirReactivePressure>0&&!(e.fenrirReactiveCooldown>1e-8))e.fenrirReactiveWindow=FENRIR_REACTIVE_WINDOW;}
  return;
 }
 if(!e.telegraph){e.cd=Math.max(0,(e.cd||0)-dt);if(e.cd>0)return;
  if(e.fenrirForm==='wolf'&&e.fenrirGuardDue&&!fenrirFrostBroken(e)&&e.fenrirCycle!==3&&!e.iceCover&&!e.fenrirRocks?.length){
   delete e.fenrirGuardDue;head(e);e.fenrirGuard={age:0,...(e.fenrirTeamWolfSize>=3?{total:FENRIR_TEAM_GUARD_TOTAL}:{})};return;
  }
  start(e,target,random,players,flash);return;}
 const q=e.telegraph;if(q.pattern===PULL_PATTERN&&combatContext)tickIcePull(e,q,dt,players,combatContext.move,combatContext.speed);trackClaw(e,q,target,dt);trackStomp(q,target,dt);trackBite(e,q,target,dt);trackHumanHunt(e,q,target,dt);
 if(e.fenrirForm==='human'&&(fenrirHumanCombo(q.pattern)||q.pattern===FENRIR_HUMAN[0])&&q.segment>0&&q.remaining>.13&&q.total-q.remaining>=.10&&
  (q.pattern!==FENRIR_HUMAN[0]||q.pursuitLocked||!q.pursuit)&&comboEscaped(e,target)&&!warningCanReach(target,q)&&breakHumanCombo(e,target,q.pattern))return;
 q.remaining=Math.max(0,q.remaining-dt);if(q.remaining>1e-6)return;
 const {extra,...z}=q,zones=[z,...(extra||[])];delete e.telegraph;
 if(q.pattern===FENRIR_WOLF[6]){launchHowl(e,q);return;}
 if(q.pattern===FENRIR_WOLF[5]){Object.assign(e,{x:q.x,y:q.y});e.fenrirBiteLand={x:q.x,y:q.y};}
 if(q.pattern===FENRIR_HUMAN[0]){e.fenrirDash={from:{x:e.x,y:e.y},to:q.to,age:0,total:fenrirHumanTime(.22),segment:q.segment,sign:q.sign,pursuit:q.pursuit,hitIds:[]};flash('fenrirStrike',z.x,z.y,z.radius,e.id,{...z,pattern:q.pattern,ttl:fenrirHumanTime(.40)});return;}
 // Publish the cast before contact, including any on-hit counterattacks.
 // No frame or synchronous callback may target the hidden head between
 // clearing the warning and starting its matching impact.
 const human=e.fenrirForm==='human',contact=human?fenrirHumanTime(fenrirHumanCombo(q.pattern)?.36:.65):q.pattern===FENRIR_WOLF[3]?FENRIR_BREATH_IMPACT:.65;
 e.attackPose=human?fenrirHumanTime(.65):.65;e.fenrirCast={pattern:q.pattern,comboBreak:q.comboBreak,left:contact,total:contact,x:q.x,y:q.y,segments:q.segments,plan:q.plan,paw:q.paw,segment:q.segment,sequenceSide:q.sequenceSide,clawAngle:q.clawAngle,clawOriginX:q.clawOriginX,clawOriginY:q.clawOriginY,crossAngle:q.crossAngle,crossShift:q.crossShift,crossX:q.crossX,crossY:q.crossY};
 // Blood Hunt activates on release, not during warning. Each new cast
 // replenishes its own bounded budget; misses and shields yield no free HP.
 if(q.pattern===FENRIR_HUMAN[4]){e.fenrirSiphon=FENRIR_SIPHON_DURATION;e.fenrirHealed=0;}
 if(q.pattern===TORNADO_PATTERN){spawnTornadoes(e,q,players,flash);return;}
 const loss=strike(e,zones,q.pattern,{secondary:true,noFx:true});
 siphon(e,loss,flash);
 for(const a of zones)flash('fenrirStrike',a.x,a.y,a.radius,e.id,{...a,pattern:q.pattern,ttl:human?fenrirHumanTime(.65):q.pattern===FENRIR_WOLF[3]?FENRIR_BREATH_IMPACT:.65});
 if(q.pattern===FENRIR_WOLF[4])launchStompRocks(e,q,target,flash,random);
}

// Select continuously from the existing 16 individually painted human
// poses, rather than holding one rigid pose for the entire warning/cast.
// Visual-only: no changes to gameplay wind-up, movement or recovery time.
export const FENRIR_INK_FRAMES=12;
export function fenrirHumanPoseSequence(e){
 const q=e.telegraph,c=e.fenrirCast,d=e.fenrirDash;
 const sequence=(frames,p)=>({frames,progress:clamp(p,0,1)});
 const pattern=q?.pattern||c?.pattern,i=pattern===FENRIR_REACTIVE_COUNTER?1:FENRIR_HUMAN.indexOf(pattern);
 const wind=[[0,1,2,3,4],[0,12,14,15],[0,1,2,4],[8,9,3,4],[0,12,14,15],[0,12,14,15],[0,1,2,4,5],[0,8,9,3],[0,1,8,10],[0,12,14,15],[0,12,14,15],[8,9,3,4]];
 const hit=[[9,3,9,13],[14,10,12,1],[5,6,7,13],[9,5,7,13],[14,5,6,12],[14,10,12,1],[5,6,7,13],[9,3,9,13],[10,11,12,1],[14,7,6,13],[14,10,12,1],[9,5,7,13]];
 if(e.fenrirReactiveDodge)return sequence([8,9,3,9,13],e.fenrirReactiveDodge.age/e.fenrirReactiveDodge.total);
 if(d)return sequence([9,3,9],d.age/d.total);
 if(q&&i>=0)return sequence(wind[i],1-q.remaining/q.total);
 if(c&&i>=0)return sequence(hit[i],1-c.left/c.total);
 if(e.recovery>0)return sequence([13,12,1,0],1-e.recovery/(e.fenrirRecoveryTotal||fenrirHumanTime(.9)));
 return sequence([0],0);
}
export function fenrirHumanPose(e,time=0){const {frames,progress}=fenrirHumanPoseSequence(e);return frames[Math.min(frames.length-1,Math.floor(progress*frames.length))];}
export const fenrirInkFrame=(row,progress)=>row*FENRIR_INK_FRAMES+Math.min(FENRIR_INK_FRAMES-1,Math.floor(clamp(progress,0,1)*FENRIR_INK_FRAMES));

// Preserve the ordinary portrait zoom; pan only when both the player and
// the giant head fit the viewport. Paws and shoulders deliberately extend
// outside the active camera, never the head at the start of phase two.
export function fenrirBossCameraCenter(player,boss,width=480){
 const half=width/2,usual=clamp(player.x,half,960-half);
 if(!boss?.fenrirBoss||boss.hp<=0||boss.fenrirForm!=='wolf'||fenrirBossHidden(boss))return usual;
 const x=boss.x+fenrirSideSign(boss)*35,margin=112,lo=Math.max(half,x+margin-half,player.x+24-half),hi=Math.min(960-half,x-margin+half,player.x-24+half);
 return lo<=hi?clamp(usual,lo,hi):usual;
}

// Visual-only rigid limb motion. The same painted paw, at the same uniform
// scale, rotates around its shoulder and translates; attacks never squash or
// stretch the sprite. Long-range damage is represented by the separate ice FX.
export function fenrirPawPose(e,paw){
 const side=fenrirSideSign(e),cast=e.fenrirCast,q=e.telegraph;
 const size=205,frame=paw===-1?0:1;
 let x=side?480+side*370:e.x+paw*195,y=side?e.y+paw*170:94+(e.fenrirBiteAnchor?e.y-e.fenrirBiteAnchor.y:0),angle=side*Math.PI/2;
 const p=cast?clamp(1-cast.left/cast.total,0,1):1;
 const returnT=clamp((p-.18)/.82,0,1);
 const reach=(1-returnT)**2*(1+2*returnT);
 if(!side){
  const guard=fenrirGuardAmount(e);
  // Rotate both intact front legs inward across the muzzle and eyes.
  // The rigid shoulder pivot is applied below, preserving limb proportions.
  if(guard){x-=paw*88*guard;y+=73*guard;angle=paw*1.12*guard;}
  if(cast?.pattern===FENRIR_WOLF[0]&&cast.paw===paw){
   const a=cast.clawAngle??Math.PI/2;x+=((cast.clawOriginX??x)-x+56*Math.cos(a))*reach;y+=((cast.clawOriginY??75)-75+56*Math.sin(a))*reach;angle=clamp(a-Math.PI/2,-.9,.9)*reach;
  }
  if(cast?.pattern===FENRIR_WOLF[2]){y+=32*reach;x-=paw*35*reach;angle=(paw*.24+(cast.crossAngle||0))*reach;}
  if(cast?.pattern===FENRIR_WOLF[4]&&cast.paw===paw){y+=65*reach;x+=paw*35*reach;angle=-paw*.10*reach;}
  if(q?.paw===paw){const lift=clamp(1-q.remaining/q.total,0,1);y-=18*lift;angle=paw*.09*lift;if(q.pattern===FENRIR_WOLF[0]){x+=((q.clawOriginX??x)-x)*lift;y+=((q.clawOriginY??75)-75)*lift;angle=clamp((q.clawAngle??Math.PI/2)-Math.PI/2,-.9,.9)*lift;}}
  if(q?.pattern===FENRIR_WOLF[2]){const lift=clamp(1-q.remaining/q.total,0,1);y-=11*lift;angle=-paw*.12*lift;}
 }
 // Apply the rotation about the upper third of the limb, not its claw tip.
 const pivot=size*.32;
 const turn=angle-side*Math.PI/2;
 x-=Math.sin(turn)*pivot;y+=(Math.cos(turn)-1)*pivot;
 return {x,y,angle:angle||0,frame,size};
}

// The re-painted weights are a compact raised pose and a broad planted pose,
// with distinct watercolor art rather than scaling a skinny leg. The same
// uniform scale is applied to each frame, and the center of the weight-bearing
// paw is aligned with the warning/impact circle. No damage timing changes.
export const FENRIR_STOMP_SIZE=320,FENRIR_STOMP_CONTACT=.26;
export function fenrirStompFootPose(e){
 if(!fenrirBossHidden(e))return null;
 const cast=e.fenrirCast,q=e.telegraph,paw=cast?.paw??q?.paw;
 const size=FENRIR_STOMP_SIZE;
 let reach=0,planted=false;
 if(cast){
  const p=clamp(1-cast.left/cast.total,0,1),r=clamp((p-.26)/.74,0,1);
  reach=1-r*r*(3-2*r);planted=p<=.26;
 }else{
  const p=clamp(1-q.remaining/.42,0,1);
  reach=p*p;
 }
 const cx=cast?.x??q?.x??480+paw*230,cy=cast?.y??q?.y??390;
 const y=cy-size*FENRIR_STOMP_CONTACT-(1-reach)*510;
 const frame=(paw===-1?0:1)+(planted?2:0);
 return {x:cx,y,size,frame,angle:0,visible:y+size/2>0,reach,planted,contactY:cy};
}
