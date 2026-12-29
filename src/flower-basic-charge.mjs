// A free, slow utility release, not a new skill or ordinary damaging shot.
// All healing is direct, capped HP restoration; no gear/talent/party heal proc.
import {sight} from './dungeon.mjs';
export const FLOWER_CHARGE=Object.freeze({
 range:280,burstRadius:85,maxTargets:3,cooldown:6,speed:430,life:1.65,minFlight:.36,offset:52,
 first:.02,second:.03
});
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const live=p=>!!p&&p.hp>0&&!p.downed&&!p.disconnected;
const injured=p=>live(p)&&p.hp<p.maxHp;
const visible=(g,a,b)=>sight(a.x,a.y,b.x,b.y,g.walls||[]);
// Hidden or temporarily invulnerable bosses are still active combat; only a
// surviving hostile, not a ritual anchor or a corpse, permits free healing.
export const flowerChargeCombat=g=>g.phase==='playing'&&!g.partyLobby&&g.enemies.some(e=>e.hp>0&&!e.ritualAnchor);
const sortNear=(a,b,origin)=>a.hp/a.maxHp-b.hp/b.maxHp||distance(origin,a)-distance(origin,b)||String(a.id).localeCompare(String(b.id));
function valid(g,p,q){return injured(q)&&distance(p,q)<=FLOWER_CHARGE.range&&visible(g,p,q);}
export function flowerChargeTarget(g,p,origin=p){
 return g.players.filter(q=>valid(g,p,q)&&visible(g,origin,q)).sort((a,b)=>sortNear(a,b,p))[0]||null;
}
export function flowerChargeReady(g,p){return p.job==='flower'&&live(p)&&flowerChargeCombat(g)&&!p.flowerChargeOrb&&!(p.flowerChargeReadyAt>g.time);}
export function launchFlowerCharge(g,p,tier){
 if(![1,2].includes(tier)||!flowerChargeReady(g,p))return null;
 const q=flowerChargeTarget(g,p);if(!q)return null;
 const a=p.facing||0,point={x:Math.max(39,Math.min(921,p.x+Math.cos(a)*FLOWER_CHARGE.offset)),y:Math.max(39,Math.min(601,p.y+Math.sin(a)*FLOWER_CHARGE.offset))};
 const origin=visible(g,p,point)&&visible(g,point,q)?point:{x:p.x,y:p.y};
 p.flowerChargeReadyAt=g.time+FLOWER_CHARGE.cooldown;
 p.flowerChargeOrb={...origin,tier,target:q.id,born:g.time,age:0,until:g.time+FLOWER_CHARGE.life};
 return p.flowerChargeOrb;
}
export function flowerChargeAmount(q,tier){
 if(!injured(q))return 0;
 const fraction=tier===2?FLOWER_CHARGE.second:FLOWER_CHARGE.first;
 return Math.min(q.maxHp-q.hp,Math.floor(q.maxHp*fraction));
}
// Tick once at the end of combat processing (after enemy deaths and downed
// players). The caller records effective healing and emits the actual visual.
// Return a single landing event or null; a missed/expired orb never pays out.
export function tickFlowerCharge(g,p,dt){
 const o=p.flowerChargeOrb;if(!o)return null;
 const cancel=()=>{p.flowerChargeOrb=null;return null};
 if(!live(p)||!flowerChargeCombat(g)||g.time>=o.until-1e-8)return cancel();
 let q=g.players.find(q=>q.id===o.target);
 if(!valid(g,p,q)||!visible(g,o,q)){q=flowerChargeTarget(g,p,o);if(!q)return cancel();o.target=q.id;}
 o.age=Math.max(0,g.time-o.born);
 const dist=distance(o,q),move=Math.min(dist,FLOWER_CHARGE.speed*Math.max(0,dt));
 if(dist>1e-8){
  const next={x:o.x+(q.x-o.x)*move/dist,y:o.y+(q.y-o.y)*move/dist};
  if(!visible(g,o,next))return cancel();Object.assign(o,next);
 }
 // Minimum travel time also makes the self-target's small rising orb readable.
 if(distance(o,q)>3||o.age+1e-8<FLOWER_CHARGE.minFlight)return null;
 const tier=o.tier,origin={x:q.x,y:q.y};
 const candidates=tier===1?[q]:[q,...g.players.filter(a=>a!==q&&injured(a)&&distance(q,a)<=FLOWER_CHARGE.burstRadius&&visible(g,q,a)).sort((a,b)=>sortNear(a,b,q))].slice(0,FLOWER_CHARGE.maxTargets);
 const recipients=[];
 for(const a of candidates){const amount=flowerChargeAmount(a,tier);if(amount>0){a.hp+=amount;recipients.push({player:a,amount});}}
 p.flowerChargeOrb=null;
 return {tier,...origin,recipients};
}
// Shared render-only geometry. The flight uses the authoritative tracked
// position; its bob is a cosmetic elevation, not additional heal radius.
export function flowerChargeOrbVisual(p,time,reduced=false){
 const o=p?.flowerChargeOrb;if(!o||p.hp<=0||p.disconnected||!Number.isFinite(o.x)||!Number.isFinite(o.y))return null;
 const age=Math.max(0,o.age||0),i=reduced?1:Math.floor(age*9)%4,tier=o.tier===2?2:1;
 const lift=reduced?9:12+Math.sin(Math.PI*Math.min(1,age/FLOWER_CHARGE.minFlight))*18;
 return {art:(tier===2?'flowerChargeGold':'flowerChargePearl')+'ABCD'[i],x:o.x,y:o.y-lift,size:tier===2?56:48,opacity:.98,color:tier===2?0xffdc9b:0xb6efc8,age,tier};
}
export function flowerChargeLandingVisual(f,progress,reduced=false){
 if(f?.kind!=='flowerChargeLand'||!f.healed)return null;
 const i=reduced?1:Math.min(3,Math.floor(Math.max(0,Math.min(1,progress))*4)),tier=f.tier===2?2:1,fade=reduced?.85:Math.min(1,(1-progress)*3.4);
 return {art:(tier===2?'flowerChargeBloom':'flowerChargePetals')+'ABCD'[i],x:f.x,y:f.y,size:tier===2?FLOWER_CHARGE.burstRadius*2:56,opacity:fade,tier};
}
