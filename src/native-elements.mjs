import {playerWeaponRune} from './element-runes.mjs';
// Element identities are separate from the physical/magic damage formula.
// No equipment, resistance table, elemental reactions or save migration in V1.
export const ELEMENTS=Object.freeze({none:'無屬性',fire:'火',ice:'冰',lightning:'雷',earth:'地',light:'光',dark:'暗',utility:'功能'});
const groups={
 none:['spin','charge','break','warriorRend','warriorBash','warriorRiposte','triple','rain','trap','backshot','snipe','windPierce','moonStep','moonTwin','moonReturn','fenrirPounce','fenrirBite','fenrirMark','summonWolf','summonBite','summonCommandWolf','lanceThrust','lanceSweep','lanceRetreat','lanceParry'],
 fire:['fire','magmaMark','foxOrbit','foxTail','foxDoubleHit','foxDouble'],
 ice:['waterBlade','ice','iceWall','fenrirClaw','fenrirFang','fenrirTornado','fenrirSweep'],
 lightning:['lightning'],
 earth:['thornVolley','foxBind','vineBolt','bloomField','bloomBurst','thornSeed','spiritBloom','summonGolem','summonSmash','summonCommandGolem'],
 light:['summonBird','summonFeather','summonCommandBird'],
 dark:['blindMist','foxCharm','foxSoul','moonBlade','moonField','moonBurst','moonReap','dreamBurst','foxChargeBurst','batChargeHit'],
 utility:['waterShield','waterLotus','waterCage','guard','warriorRally','starShift','eagleFocus','foxClone','foxRelease','moonVeil','healBloom','springWard','pureDew','summonResonance','dreamDeploy','dreamSwap','dreamProtect','fenrirTransform']
};
export const SKILL_ELEMENTS=Object.freeze(Object.fromEntries(Object.entries(groups).flatMap(([el,ids])=>ids.map(id=>[id,el]))));
export function basicElement(job,tier=0){
 if(job==='fox')return tier===1?'utility':tier===2?'dark':'fire';
 if(job==='flower'&&tier)return 'utility';
 if(job==='summoner'&&tier)return 'dark';
 if(job==='cat'&&tier===2)return 'dark';
 if(job==='fenrir'&&tier===1)return 'ice';
 return 'none';
}
export const skillElement=(job,kind)=>kind==='attack'?basicElement(job):kind==='foxDouble'?'fire':SKILL_ELEMENTS[kind]||'none';
export function hitElement(job,kind,source={},rune=''){
 const base=kind==='attack'?basicElement(job,source.elementChargeTier||0):skillElement(job,kind);
 // Only normal basic attacks and neutral weapon attacks inherit a socket.
 // Native skills, native charged releases, pet attacks, utility, and derived
 // procs keep their own identity. Fox's normal basic is the explicit exception.
 if(!(job==='water'&&kind!=='attack')&&(['fire','earth','ice','lightning','light','dark'].includes(rune))&&!source.derived&&kind!=='talent'){
  if(kind==='attack'&&(!source.elementChargeTier||base==='none'))return rune;
  if(base==='none'&&kind!=='attack'&&!kind.startsWith('summon'))return rune;
 }
 return base;
}
export const effectiveHitElement=(p,kind,source={})=>hitElement(p.job,kind,source,playerWeaponRune(p));
// Existing skills with an intrinsic same-type control or mark do not gain a
// duplicate elemental status. These keep the original duration and immunity.
const nativeFire=new Set(['magmaMark','foxTail']);
const nativeIce=new Set(['waterBlade','ice','iceWall','fenrirTornado','fenrirSweep']);
const nativeEarth=new Set(['thornVolley','foxBind','vineBolt','bloomField','thornSeed','summonCommandGolem','trap','warriorBash','charge','break','moonStep','fenrirPounce']);
const nativeDark=new Set(['blindMist','foxCharm','foxSoul','moonBlade','moonField','moonBurst','moonReap','dreamBurst']);
export const ELEMENT_LIMITS=Object.freeze({burnTicks:3,burnInterval:1,burnCooldown:5,burnRatio:.02,burnCap:5,shockDelay:.35,shockCooldown:5,shockRatio:.04,shockCap:6,controlCooldown:4,iceSlow:.55,earthStagger:.16,lightBlind:.3,darkWeak:.08,darkDuration:1.5});
export const nativeStatusText=(job,kind,tier=0)=>{
 const el=kind==='attack'?basicElement(job,tier):skillElement(job,kind);
 if(el==='utility')return '功能效果，不套用元素傷害';
 if(el==='none')return '無屬性傷害';
 if(kind==='foxDouble'||kind==='foxDoubleHit')return '分身狐火維持原有傷害，不複製附加效果';
 if(el==='fire'&&nativeFire.has(kind))return '保留原有火焰印記與引爆，不再添加一組燃燒。';
 if(el==='fire')return '燃燒：每秒一次，共3次；每跳為命中傷害2%（1～5），同敵5秒內限一次；已有持續傷害或融合連攜時不追加。';
 if(el==='ice')return nativeIce.has(kind)?'沿用原本冰凍／緩速，不重複疊加。':'霜寒：普通敵人緩速0.55秒；首領免疫新增控制。';
 if(el==='lightning')return '感電：0.35秒後一次命中傷害4%（1～6）；同敵5秒內限一次，冰雷連攜、連鎖雷擊不重複追加。';
 if(el==='earth')return nativeEarth.has(kind)?'沿用原本控場，不重複疊加。':'地震：普通敵人停頓0.16秒，首領免疫。';
 if(el==='light')return '眩光：普通敵人0.3秒無法重新鎖定，不中斷已開始的攻擊。';
 if(el==='dark')return nativeDark.has(kind)||job==='cat'?'沿用原有暗系印記／異常，不重複疊加。':'暗蝕：1.5秒內降低普通敵人直接攻擊傷害8%。';
 return '';
};
const normal=e=>e.kind!=='boss'&&!e.ritualAnchor&&!e.trainingDummy;
const oldDot=e=>e.dotUntil>0||!!(e.fenrirBleed?.remaining>0);
export function applyNativeStatus(g,p,e,kind,amount,source={},opts={}){
 if(g.nativeElements===false||!g.expedition&&!g.party&&!g.training||amount<=0||e.hp<=0||e.ritualAnchor||kind==='talent'||kind==='foxDoubleHit'||source.derived||opts.derived&&!source.elementChargeTier)return null;
 const el=effectiveHitElement(p,kind,source),L=ELEMENT_LIMITS,now=g.time;
 if(el==='utility'||el==='none')return null;
 if(el==='fire'){
  if(nativeFire.has(kind)||opts.combo||opts.existingDot||oldDot(e)||e.elementBurn||e.elementBurnReady>now)return null;
  const damage=Math.min(L.burnCap,Math.max(1,Math.floor(amount*L.burnRatio)));
  e.elementBurn={owner:p.id,damage,ticks:L.burnTicks,next:now+L.burnInterval,damageType:opts.damageType};
  e.elementBurnReady=now+L.burnCooldown;return '燃燒';
 }
 if(el==='lightning'){
  if(opts.combo||opts.chain||e.elementShock||e.elementShockReady>now)return null;
  e.elementShock={owner:p.id,damage:Math.min(L.shockCap,Math.max(1,Math.floor(amount*L.shockRatio))),ticks:1,next:now+L.shockDelay,damageType:opts.damageType};
  e.elementShockReady=now+L.shockCooldown;return '感電';
 }
 if(!normal(e)||e.elementControlReady>now||e.frozen>0||e.foxCharm>0)return null;
 let label;
 if(el==='ice'&&!nativeIce.has(kind)&&!(e.slow>0)){
  e.slow=L.iceSlow;label='霜寒';
 }else if(el==='earth'&&!nativeEarth.has(kind)&&!source.existingControl&&!e.telegraph&&!(e.slow>0)&&!(e.stagger>=L.earthStagger)){
  e.stagger=L.earthStagger;label='地震';
 }else if(el==='light'&&!e.telegraph&&!e.leap&&!(e.blindUntil>now)){
  e.blindUntil=now+L.lightBlind;label='眩光';
 }else if(el==='dark'&&!nativeDark.has(kind)&&p.job!=='cat'&&!(e.elementWeakUntil>now)){
  e.elementWeakUntil=now+L.darkDuration;label='暗蝕';
 }
 if(label)e.elementControlReady=now+L.controlCooldown;
 return label||null;
}
// Consume each scheduled pulse even if the target is hidden/guarded. No
// banking, refresh or recursion; existing DOT always wins over native burn.
export function nativePulses(e,now){
 const pulses=[];
 for(const [key,label,interval] of [['elementBurn','燃燒',ELEMENT_LIMITS.burnInterval],['elementShock','感電',0]]){
  const s=e[key];if(!s)continue;
  if(key==='elementBurn'&&oldDot(e)){delete e[key];continue;}
  if(now+1e-8<s.next)continue;
  s.ticks--;s.next+=interval;pulses.push({...s,label});
  if(s.ticks<=0)delete e[key];
 }
 return pulses;
}
export const nativeWeakness=(e,now)=>normal(e)&&e.elementWeakUntil>now?1-ELEMENT_LIMITS.darkWeak:1;
