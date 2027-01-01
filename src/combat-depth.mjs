import {KING_PATTERNS,KING_OPENING} from './phantom-king.mjs';
import {DRAGON_PATTERNS,DRAGON_OPENING} from './volcano-dragon.mjs';
import {CRYSTAL_PATTERNS} from './crystal-boss.mjs';
import {MUSHROOM_JUMP,MUSHROOM_POISON} from './mushroom-boss.mjs';
import {attackContains} from './attack-geometry.mjs';
import {frostBearPattern} from './frost-bear.mjs';
import {balanced} from './combat-balance.mjs';
// Encounter rhythm and defensive timing are authoritative, independent of FPS.
// All timers belong to the current battle (never to the saved profile).
import {rangedMonster,armoredMonster} from './late-dungeons.mjs';
import {sight} from './dungeon.mjs';
export const inZone=attackContains;
export function beginTimedDodge(p){p.timedDodge={x:p.x,y:p.y,left:.36,used:false};}
export function rewardTimedDodge(p,zones){
 const d=p.timedDodge;if(!d||d.used||d.left<=0||p.hp<=0)return false;
 const inside=zones.some(z=>inZone(p,z)),origin=zones.some(z=>inZone(d,z));
 if((inside&&p.inv<=0)||(!inside&&!origin))return false;
 d.used=true;p.cooldowns.dash=Math.max(0,p.cooldowns.dash-.25);return true;
}
export function beginTimedGuard(p){p.timedGuard=.32;}
export function rewardTimedGuard(p){
 if(p.job!=='warrior'||!(p.timedGuard>0)||(!balanced(p)&&p.shield<=0))return false;
 p.timedGuard=0;return true;
}
export function tickDefense(p,dt){
 if(p.timedDodge){p.timedDodge.left-=dt;if(p.timedDodge.left<=0)p.timedDodge=null;}
 p.timedGuard=Math.max(0,(p.timedGuard||0)-dt);
}
export function clearCombatDepth(p){p.waterPending=null;p.waterFields=[];p.waterShield=null;p.waterFlowUntil=0;p.waterChargeReadyAt=0;p.foxFold=null;p.foxFoldReturning=null;p.basicCharge=null;p.flowerChargeOrb=null;p.mageWardUntil=0;p.timedDodge=null;p.timedGuard=0;p.lanceParry=null;p.meleeChain=0;p.meleeChainUntil=0;}
export function nextMeleeChain(p,time,landed){
 // A miss resets the chain; ordinary attacks retain exactly the same DPS.
 p.meleeChain=landed?(p.meleeChainUntil>=time?(p.meleeChain||0)%3+1:1):0;
 p.meleeChainUntil=landed?time+1.05:0;return p.meleeChain;
}
export function bossOpening(e,pattern){
 if(e.kind!=='boss'||e.ritual||pattern==='封印崩裂')return 0;
 if(pattern===KING_PATTERNS[2])return KING_OPENING;
 if(pattern===DRAGON_PATTERNS[2])return DRAGON_OPENING;if(pattern===DRAGON_PATTERNS[1])return .95;
 if(pattern===CRYSTAL_PATTERNS[1])return 1.08;
 if(pattern===MUSHROOM_JUMP)return 1.2;if(pattern===MUSHROOM_POISON)return .9;
 if(frostBearPattern(pattern))return pattern==='冰錐亂降'?1.05:.92;
 return /環|震|龍息|殞落|裁決|連爆|列陣|囚籠|追擊/.test(pattern||'')?1.05:.72;
}
export const openingMultiplier=e=>e.recovery>0&&!e.ritual&&!e.awakenTime?1.15:1;
const interrupts=new Set(['break','charge','spin','ice','moonStep','bloomBurst','fenrirPounce']);
export function interruptWindup(e,kind){
 if(!interrupts.has(kind)||e.kind==='boss'||e.ritualAnchor||e.awakenTime>0||e.leap||!e.telegraph||e.telegraph.remaining<=0||e.interruptLock>0)return false;
 delete e.telegraph;e.interruptLock=2.6;e.stagger=Math.max(e.stagger||0,.24);e.cd=Math.max(e.cd||0,.85);return true;
}
export function tickEnemyDepth(e,dt){
 e.interruptLock=Math.max(0,(e.interruptLock||0)-dt);
 e.recovery=Math.max(0,(e.recovery||0)-dt);if(!e.recovery)e.waterOpeningExtended=false;
}
// Preserve original attacks on hard modes; on chapter-one normal, two nearby
// melee attackers can wind up at once, others circle/stage their attack.
export function canWindup(g,e,target){
 if(!g.expedition||g.hard||g.endgameMode||!['forest','marsh','ruins','temple'].includes(g.stage)||e.kind==='boss'||rangedMonster(e.kind))return true;
 return g.enemies.filter(a=>a!==e&&a.hp>0&&a.kind!=='boss'&&!rangedMonster(a.kind)&&!a.foxCharm&&(a.telegraph||a.leap)&&Math.hypot(a.x-target.x,a.y-target.y)<230).length<2;
}
export function meleeOrbit(g,e,target){
 const dx=e.x-target.x,dy=e.y-target.y,d=Math.hypot(dx,dy)||1;
 const sign=String(e.id).charCodeAt(String(e.id).length-1)%2?1:-1;
 const radius=armoredMonster(e.kind)?92:128;
 return {x:target.x+(dx/d*.82-dy/d*.57*sign)*radius,y:target.y+(dy/d*.82+dx/d*.57*sign)*radius};
}
export function rangedRetreat(g,e,target){
 const dx=e.x-target.x,dy=e.y-target.y,d=Math.hypot(dx,dy)||1;
 // Prefer direct retreat; if a wall blocks it, try an open lateral lane.
 const candidates=[[dx/d,dy/d],[-dy/d,dx/d],[dy/d,-dx/d]];
 return candidates.find(([x,y])=>sight(e.x,e.y,e.x+x*38,e.y+y*38,g.walls||[]))||candidates[0];
}
