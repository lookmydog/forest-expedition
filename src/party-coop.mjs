import {trialStat} from './fenrir-party-stats.mjs';
// Server-authoritative LAN-only combat cooperation. State is per expedition, not a saved profile.
import {sight} from './dungeon.mjs';
export const RESCUE_RANGE=96,RESCUE_SECONDS=2,RESCUE_LIMIT=2,TAUNT_RANGE=260,TAUNT_SECONDS=4;
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const visible=(g,a,b)=>sight(a.x,a.y,b.x,b.y,g.walls||[]);
export const partyRole=job=>job==='warrior'?'坦克':job==='flower'?'補師':job==='water'?'輔助／輸出':'輸出';
function addThreat(e,p,n){
 if(!Number.isFinite(n)||n<=0||!p.id)return;
 e.threat||={};
 e.threat[p.id]=Math.min(1000000,(e.threat[p.id]||0)+n);
}
export function damageThreat(g,e,p,actual){
 if(e?.fenrirBoss)trialStat(g,p.id,'damage',actual);
 if(g.party&&p.hp>0&&!e.ritualAnchor)addThreat(e,p,actual*(p.job==='warrior'?1.65:1));
}
export function healingThreat(g,p,ally,amount){
 trialStat(g,p.id,'healing',amount);
 if(!g.party||p.hp<=0||amount<=0)return;
 // Only effective healing creates threat; nearby enemies hear the spell.
 for(const e of g.enemies)if(e.hp>0&&!e.ritualAnchor&&distance(e,ally)<=420&&visible(g,e,ally))
  addThreat(e,p,amount*.65);
}
export function warriorTaunt(g,p){
 if(!g.party||p.job!=='warrior'||p.hp<=0)return [];
 const targets=g.enemies.filter(e=>e.hp>0&&!e.ritualAnchor&&distance(e,p)<=TAUNT_RANGE&&visible(g,p,e));
 for(const e of targets){
  e.threat||={};const high=Math.max(0,...Object.values(e.threat));
  e.threat[p.id]=Math.min(1000000,high+40);
  e.tauntId=p.id;e.tauntUntil=g.time+TAUNT_SECONDS;
 }
 return targets;
}
export function partyThreatTarget(g,e,dt){
 if(!g.party)return null;
 const alive=g.players.filter(p=>p.hp>0&&!p.disconnected);
 if(!alive.length){e.targetId='';return null;}
 e.threat||={};
 const ids=new Set(alive.map(p=>p.id));
 for(const id of Object.keys(e.threat)){
  if(!ids.has(id))delete e.threat[id];
  else e.threat[id]=Math.max(0,e.threat[id]*(1-.025*dt));
 }
 const forced=alive.find(p=>p.id===e.tauntId&&e.tauntUntil>g.time);
 if(!forced){e.tauntId='';e.tauntUntil=0;}
 const nearest=()=>[...alive].sort((a,b)=>distance(a,e)-distance(b,e))[0];
 const preferred=[...alive].sort((a,b)=>(e.threat[b.id]||0)-(e.threat[a.id]||0)||distance(a,e)-distance(b,e))[0];
 const old=alive.find(p=>p.id===e.targetId),high=e.threat[preferred.id]||0;
 // 10% hysteresis avoids rapidly switching between similarly performing players.
 return forced||(!high?nearest():old&&((e.threat[old.id]||0)>high/1.1)?old:preferred);
}
export function rescueCandidate(g,p){
 if(!g?.party||(g.phase!=='playing'&&!(g.partyKit&&['passage','explore'].includes(g.phase)))||g.partyLobby||!p||p.hp<=0)return null;
 return g.players.filter(q=>q!==p&&q.hp<=0&&(q.rescues||0)<RESCUE_LIMIT&&distance(q,p)<=RESCUE_RANGE&&visible(g,p,q)
   &&!g.players.some(a=>a!==p&&a.hp>0&&a.rescueCast?.target===q.id))
  .sort((a,b)=>distance(a,p)-distance(b,p))[0]||null;
}
export function cancelRescue(p,flash,reason='救援中斷'){
 if(!p.rescueCast)return false;
 p.rescueCast=null;if(flash)flash('combo',p.x,p.y,0,p.id,{ttl:.8,text:reason});return true;
}
export function beginRescue(g,p,flash){
 if(p.rescueCast)return cancelRescue(p,flash);
 if(p.cast||p.dodge||p.chargeMotion)return false;
 const q=rescueCandidate(g,p);if(!q)return false;
 p.rescueCast={target:q.id,remaining:RESCUE_SECONDS,total:RESCUE_SECONDS,hp:p.hp};
 if(flash)flash('heal',p.x,p.y,26,p.id,{ttl:.6,text:'開始救援'});return true;
}
export function rescueInput(g,p,actions,mag,flash){
 if(!g.party)return false;
 const request=actions.some(a=>a.action==='revive');
 const interruption=mag>.08||actions.some(a=>a.action!=='revive');
 if(p.rescueCast&&interruption)cancelRescue(p,flash);
 if(request&&!interruption){beginRescue(g,p,flash);return true;}
 return false;
}
export function markDowned(g,clearInput,flash){
 if(!g.party)return;
 for(const p of g.players)if(p.hp<=0&&!p.downed){
  p.downed=true;p.basicCharge=null;p.flowerChargeOrb=null;p.mageWardUntil=0;p.chargeBat=null;p.foxFold=null;p.foxFoldReturning=null;p.walk=0;p.dodge=null;p.chargeMotion=null;p.cast=null;p.pose=null;p.rescueCast=null;p.traps=[];p.foxClone=null;p.foxDouble=null;p.kitZones=[];p.kitProtect=null;p.foxOrbs=null;p.foxRelease=0;p.moonField=null;p.bloomField=null;p.relicEffects=[];p.talentEffects=[];p.shield=0;p.inv=0;p.summons=[];
  clearInput(p.id);if(flash)flash('combo',p.x,p.y,0,p.id,{ttl:1.1,text:(p.rescues||0)>=RESCUE_LIMIT?'救援次數已用完':'倒地・等待救援'});
 }
}
export function tickRescues(g,dt,clearInput,flash){
 if(!g.party)return;
 // Resolve after enemy attacks, so a hit on the completion frame interrupts too.
 for(const p of g.players)if(p.rescueCast){
  const c=p.rescueCast,q=g.players.find(a=>a.id===c.target);
  if(p.hp<=0||p.disconnected||!q||q.hp>0||(q.rescues||0)>=RESCUE_LIMIT||p.hp<c.hp||p.hurtTime>0||distance(p,q)>RESCUE_RANGE||!visible(g,p,q)){
   cancelRescue(p,flash);continue;
  }
  c.hp=p.hp;c.remaining=Math.max(0,c.remaining-dt);
  if(c.remaining>1e-6)continue;
  q.rescues=(q.rescues||0)+1;q.downed=false;q.hp=Math.max(1,Math.ceil(q.maxHp*.35));q.mp=Math.max(q.mp,q.maxMp*.20);q.inv=2;q.hurtTime=0;q.walk=0;clearInput(q.id);p.rescueCast=null;
  if(flash)flash('heal',q.x,q.y,38,p.id,{ttl:1.1,text:'救援成功'});
 }
}
