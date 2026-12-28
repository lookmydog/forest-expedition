import {WARRIOR_REACH as WR} from './warrior-reach.mjs';
import {addMoonMarks} from './moon-marks.mjs';
import {kitAction} from './class-kits.mjs';
import {warriorAction,warriorKitEnabled,warriorRallyDefense} from './warrior-kit.mjs';
import {refundMp} from './combat-balance.mjs';
import {talentValue as v} from './talents.mjs';
import {sight} from './dungeon.mjs';
// These are runtime-only effects. No timers, targets or queued attacks enter the save.
// Advanced attacks use a separate pool from relics and cannot trigger another talent proc.
export const talentProc=(p,key,seconds)=>{if(p.procs[key]>0)return false;p.procs[key]=seconds;return true};
export const reduceCd=(p,key,amount)=>{if(key&&amount>0)p.cooldowns[key]=Math.max(0,(p.cooldowns[key]||0)-amount)};
const mana=(p,n)=>{refundMp(p,n)};
const heal=(p,n)=>{p.hp=Math.min(p.maxHp,p.hp+Math.max(0,Math.round(p.maxHp*n/100)))};
const burn=(e,n)=>{if(n>0){e.dot=Math.max(e.dot||0,n);e.dotUntil=Math.max(e.dotUntil||0,3);e.dotTick=.8;}};
export const moonMarkCap=p=>3+v(p,'c_markcap');
export function talentMoveBonus(p){return (p.procs.talentTailwind>0?v(p,'a_tailwind'):0)+(p.procs.talentRush>0?v(p,'w_windrush'):0)}
export function queueTalent(p,o){p.talentEffects??=[];if(p.talentEffects.length>=4)return false;p.talentEffects.push({...o});return true;}
const nearby=(g,x,y,r,exclude)=>g.enemies.filter(e=>e!==exclude&&!e.ritualAnchor&&e.hp>0&&Math.hypot(e.x-x,e.y-y)<r&&sight(x,y,e.x,e.y,g.walls)).sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y));
function spark(flash,p,e,name,visual='combo'){flash(visual,e.x,e.y,34,p.id,{ttl:.6,text:name,impact:true})}
function damageNear(g,p,e,amount,r,count,hit,flash,name,visual){
 if(amount<=0)return;
 for(const a of nearby(g,e.x,e.y,r,e).slice(0,count)){hit(a,p,amount,'talent',0,e);spark(flash,p,a,name,visual);}
}
// Direct extra damage is included in the original strike, before HP is applied.
export function talentFlatHit(p,e,kind,crit,time){
 if(kind==='talent')return 0;let n=0;
 if(kind==='attack'&&p.procs.talentDodgeCut>0){n+=v(p,'w_dodgecut');p.procs.talentDodgeCut=0;}
 if(p.procs.talentManaShot>0&&kind!=='guard'){n+=v(p,'m_manashot');p.procs.talentManaShot=0;}
 if(kind==='triple'&&crit)n+=v(p,'a_volley');
 if(['attack','triple'].includes(kind)&&e.talentHuntOwner===p.id&&time<e.talentHuntUntil){n+=v(p,'a_hunt');e.talentHuntUntil=0}
 return n;
}
export function afterTalentHit(g,p,e,kind,crit,hit,flash){
 if(kind==='talent'||!p.talentsEnabled||e.ritualAnchor)return;
 if(kind==='spin'){
  burn(e,v(p,'w_rend'));const n=v(p,'w_swordstorm');if(n&&talentProc(p,'talentSwordstorm',2))damageNear(g,p,e,n,145,3,hit,flash,'劍氣風暴','slash');
 }
 if(kind==='charge'&&v(p,'w_follow')&&talentProc(p,'talentFollow',1.2))reduceCd(p,warriorAction(p,'spin'),v(p,'w_follow'));
 if(kind==='fire'){
  burn(e,v(p,'m_ignite'));if(e.hp<=0)mana(p,v(p,'m_flamekill'));if(e.kind!=='boss'&&v(p,'m_flare'))e.frozen=Math.max(e.frozen||0,v(p,'m_flare'));
 }
 if(kind==='lightning'&&e.frozen>0){
  const n=v(p,'m_shatter');if(n&&talentProc(p,'talentShatter',1.5))damageNear(g,p,e,n,155,3,hit,flash,'冰晶連鎖','ice');
  const m=v(p,'m_coldshock');if(m&&talentProc(p,'talentColdshock',1.5))mana(p,m);
 }
 if(kind!=='attack'&&kind!=='guard'&&v(p,'m_flowcast')&&talentProc(p,'talentFlowcast',2))mana(p,v(p,'m_flowcast'));
 if(kind==='triple'&&v(p,'a_pin'))e.slow=Math.max(e.slow||0,v(p,'a_pin'));
 if(['attack','triple'].includes(kind)){
  const n=v(p,'a_ricochet');if(n&&talentProc(p,'talentRicochet',1.5))damageNear(g,p,e,n,170,1,hit,flash,'流星跳矢','arrow');
 }
 if(kind==='backshot'&&v(p,'a_backflow')&&talentProc(p,'talentBackflow',1))mana(p,v(p,'a_backflow'));
 if(kind==='trap'&&v(p,'a_hunt')){e.talentHuntOwner=p.id;e.talentHuntUntil=g.time+4}
 if(kind==='foxOrbit'){
  burn(e,v(p,'f_spiritburn'));const n=v(p,'f_foxecho');if(n&&talentProc(p,'talentFoxecho',1.5))damageNear(g,p,e,n,180,1,hit,flash,'焰蝶相連','foxfire');
 }
 if(kind==='foxCharm'&&v(p,'f_moonsip')&&talentProc(p,'talentMoonsip',2))mana(p,v(p,'f_moonsip'));
 if(kind==='moonBlade'){
  if(crit&&v(p,'c_markcrit'))addMoonMarks(e,p,v(p,'c_markcrit'),moonMarkCap(p),9);
  const n=v(p,'c_crescentecho');if(n&&talentProc(p,'talentCrescent',1.5))damageNear(g,p,e,n,160,1,hit,flash,'弦月分刃','moonBlade');
 }
 if(kind==='moonStep'&&v(p,'c_shadowcombo')&&talentProc(p,'talentShadowCombo',1.2))reduceCd(p,kitAction(p,'moonBurst'),v(p,'c_shadowcombo'));
}
export function afterTalentDamage(g,p,e,wasShielded,hit,flash){
 if(!p.talentsEnabled||p.hp<=0)return;
 if(wasShielded){
  if(v(p,'w_rebound')&&talentProc(p,'talentRebound',2))reduceCd(p,warriorAction(p,'charge'),v(p,'w_rebound'));
  const n=v(p,'w_guardnova');if(n&&talentProc(p,'talentGuardnova',4)){
   for(const x of nearby(g,p.x,p.y,WR.guardNova,null).slice(0,4))hit(x,p,n,'talent',0,p);
   flash('guard',p.x,p.y,WR.guardNova,p.id,{ttl:.55,text:'聖盾震波',impact:true,rangeEffect:'burst'});
  }
 }
 const shield=v(p,'w_aegis');if(shield&&p.hp<p.maxHp*.35&&talentProc(p,'talentAegis',12)){p.shield=Math.max(p.shield,shield);spark(flash,p,p,'絕境意志','guard')}
}
function aimedShot(g,p,origin,target,type,damage,delay,radius=0){
 if(!target)return;const dx=target.x-origin.x,dy=target.y-origin.y,d=Math.hypot(dx,dy)||1;
 g.projectiles.push({type,owner:p.id,x:origin.x,y:origin.y,dx:dx/d,dy:dy/d,angle:Math.atan2(dy,dx),speed:type==='foxfire'?510:940,left:410,delay,radius,damage,statScale:0,kind:'talent',mods:{},pierce:1,hitIds:[],target:target.id,fromX:origin.x,fromY:origin.y});
}
export function afterTalentDodge(g,p){
 if(g.phase!=='playing'||!p.talentsEnabled)return;
 if(v(p,'w_dodgecut'))p.procs.talentDodgeCut=3;
 mana(p,v(p,'w_footwork'));reduceCd(p,kitAction(p,'triple'),v(p,'a_evasive'));
 if(v(p,'a_tailwind'))p.procs.talentTailwind=3;
 const arrow=v(p,'a_windshot');if(arrow&&talentProc(p,'talentWindshot',2))aimedShot(g,p,p,nearby(g,p.x,p.y,360,null)[0],'arrow',arrow,.10);
 if(p.foxClone&&v(p,'f_shadowstep'))p.shield=Math.max(p.shield,v(p,'f_shadowstep'));
 const moon=v(p,'c_dodgemoon');if(moon)queueTalent(p,{visual:'moonStep',x:p.x,y:p.y,r:72,delay:.35,damage:moon});
}
export function afterTalentCharge(p,kind){
 if(kind==='charge'){reduceCd(p,warriorAction(p,'break'),v(p,'w_lunge'));if(v(p,'w_windrush'))p.procs.talentRush=3;}
 if(kind==='moonStep'&&v(p,'c_steparmor'))p.shield=Math.max(p.shield,v(p,'c_steparmor'));
}
export function afterTalentCast(g,p,kind,damage,flash){
 if(!p.talentsEnabled)return;
 const n=v(p,'m_overload');if(n){p.talentCastCount=(p.talentCastCount||0)+1;if(p.talentCastCount>=3){p.talentCastCount=0;reduceCd(p,kitAction(p,'guard'),n);spark(flash,p,p,'三重共鳴','guard');}}
 if(kind==='guard'){
  if(v(p,'w_bulwark'))heal(p,v(p,'w_bulwark'));mana(p,v(p,'m_barrier'));if(v(p,'m_manashot'))p.procs.talentManaShot=4;
 }
 if(kind==='foxOrbit'&&p.foxClone&&v(p,'f_cloneassist')){
  const c=p.foxClone,targets=nearby(g,c.x,c.y,330,null);
  for(let i=0;i<v(p,'f_cloneassist')&&targets.length;i++)aimedShot(g,p,c,targets[i%targets.length],'foxfire',damage*.55,i*.12,42);
  if(targets.length)spark(flash,p,c,'鏡火共鳴','foxClone');
 }
 if(kind==='foxCharm'&&p.foxClone&&v(p,'f_clonesync')){
  const c=p.foxClone;queueTalent(p,{visual:'foxCharm',x:c.x,y:c.y,r:c.r,delay:.12,damage:v(p,'f_clonesync'),slow:1});spark(flash,p,c,'雙身幻術','foxCharm');
 }
 if(kind==='foxRelease'){
  p.shield=Math.max(p.shield,v(p,'f_veil'));if(v(p,'f_releasesurge'))heal(p,v(p,'f_releasesurge'));
 }
 if(kind==='moonBurst'&&p.moonField&&Math.hypot(p.x-p.moonField.x,p.y-p.moonField.y)<p.moonField.r)reduceCd(p,kitAction(p,'moonField'),v(p,'c_sanctuary'));
}
export function afterTalentImpact(p,type,x,y,radius,hitCount){
 if(!p.talentsEnabled)return;
 let amount=type==='fire'&&hitCount?v(p,'m_phoenix'):type==='rain'?v(p,'a_rainfield'):0;if(!amount)return;
 queueTalent(p,{visual:type,x,y,r:radius*.83,delay:type==='fire'?.4:1,damage:amount,ticks:type==='rain'?2:1});
}
export function afterTalentArea(p,kind,x,y,radius,hitCount){
 if(!p.talentsEnabled||!hitCount)return;
 const amount=kind==='ice'?v(p,'m_blizzard'):kind==='trap'?v(p,'a_trapchain'):0;if(!amount)return;
 queueTalent(p,{visual:kind,x,y,r:radius*.85,delay:kind==='ice'?1:.5,damage:amount,ticks:kind==='ice'?3:1,slow:kind==='ice'?1.2:0});
}
export function talentFieldPulse(p){if(v(p,'c_fieldheal'))heal(p,v(p,'c_fieldheal'));mana(p,v(p,'c_moonguard'))}
export function releaseTalentOrbs(p){
 const n=v(p,'f_nineflame');if(!n)return;
 if(p.foxOrbs){p.foxOrbs.count+=n;p.foxOrbs.initial=Math.max(p.foxOrbs.initial,p.foxOrbs.count);p.foxOrbs.ttl=Math.max(p.foxOrbs.ttl,1+p.foxOrbs.count*.5);}
 else p.foxOrbs={count:n,initial:n,ttl:7,delay:.15,r:64,damage:25*(1+.16*(p.profile.upgrades[0]||0))*1.25,mods:{}};
}
