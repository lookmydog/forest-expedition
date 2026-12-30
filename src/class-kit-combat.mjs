import {fenrirBossHidden,fenrirGuardActive} from './fenrir-boss.mjs';
import {archerSnipeOpeningBonus} from './archer-role-balance.mjs';
import {SUMMON_COMMAND_COST} from './summoner-command.mjs';
import {ARCHER_REACH as AR,windGeometry,briarRadius,rainLanding,archerVisualTint} from './archer-reach.mjs';
import {MAGE_REACH as MR} from './mage-reach.mjs';
import {venomHidden} from './venom-serpent.mjs';
import {extraEvolutionMods} from './builds.mjs';
import {MAGE_FUSION} from './mage-fusion.mjs';
import {moonCount,addMoonMarks,consumeMoonMarks} from './moon-marks.mjs';
import {variantActive,variantZone} from './gear-variants.mjs';
// Phase 4: bounded skill interactions. All transient state belongs to the run.
import {kitEnabled,kitAction,extraKit,kitRank,kitLoadout} from './class-kits.mjs';
import {talentValue as v} from './talents.mjs';
import {refundMp} from './combat-balance.mjs';
import {sight,blocked,chase} from './dungeon.mjs';
import {summonActors,SUMMONS,hurtSummon} from './summoner.mjs';
import {interruptWindup} from './combat-depth.mjs';
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const canSee=(g,a,b)=>sight(a.x,a.y,b.x,b.y,g.walls||[]);
const normal=e=>e.kind!=='boss'&&!e.ritualAnchor;
const reduce=(p,kind,value)=>{const a=kitAction(p,kind);if(a&&value>0)p.cooldowns[a]=Math.max(0,(p.cooldowns[a]||0)-value);};
const per=(p,id)=>v(p,id);
const timed=(p,key,g)=>p.kitTimes?.[key]>g.time;
const stamp=(p,key,g,time=4)=>(p.kitTimes??={})[key]=g.time+time;
const clear=(p,key)=>{if(p.kitTimes)delete p.kitTimes[key];};
const seen=(e,p,key,g)=>e.kitMarks?.[p.id]?.[key]>g.time;
const mark=(e,p,key,g,seconds=4)=>{if(!e.ritualAnchor)((e.kitMarks??={})[p.id]??={})[key]=g.time+seconds;};
const consume=(e,p,key,g)=>{if(!seen(e,p,key,g))return false;delete e.kitMarks[p.id][key];return true;};
const note=(flash,p,e,text,art='combo')=>flash(art,e.x,e.y-15,art==='combo'?25:53,p.id,{text,ttl:.72,target:e.id,...(art==='archerChase'?{facing:Math.atan2(e.y-p.y,e.x-p.x)}:{})});
const hitList=(list,p,damage,kind,hit,source=p,scale=1)=>{let hits=[];for(const e of list){const hp=e.hp;hit(e,p,damage,kind,scale,source);if(e.hp<hp)hits.push(e);}return hits};
const targets=(g,p,point,range,r=80)=>g.enemies.filter(e=>e.hp>0&&!venomHidden(e)&&!fenrirBossHidden(e)&&!e.ritual&&distance(p,e)<=range&&distance(point,e)<=r&&canSee(g,p,e)).sort((a,b)=>distance(point,a)-distance(point,b));
export const foxSoulTarget=(g,p,point,m={})=>targets(g,p,point,430+(m.reach||0),170)[0]||null;
export const mageMarkTarget=(g,p,point,mods={})=>targets(g,p,point,MR.markRange+(mods.reach||0),MR.markSelect)[0]||null;
const zone=(p,kind,opt)=>{p.kitZones??=[];p.kitZones=p.kitZones.filter(z=>z.kind!==kind);p.kitZones.push({kind,seen:[],tick:0,...opt});};
const petAt=(p,q,r=Infinity)=>summonActors(p).filter(s=>distance(p,s)<=r).sort((a,b)=>distance(q,a)-distance(q,b))[0];
const eligible=(g,p,e)=>!!e&&e.hp>0&&!venomHidden(e)&&!fenrirBossHidden(e)&&!e.ritual&&canSee(g,p,e);
const ground=(g,p,q,max)=>{const d=distance(p,q),scale=Math.min(1,max/Math.max(1,d)),x=Math.max(44,Math.min(916,p.x+(q.x-p.x)*scale)),y=Math.max(44,Math.min(596,p.y+(q.y-p.y)*scale));return canSee(g,p,{x,y})&&!blocked(x,y,g.walls,12)?{x,y}:null;};
const live=p=>p.foxDouble?.hp>0&&p.foxDouble.ttl>0;
export const kitDamageBonus=p=>kitEnabled(p)&&p.procs?.eagleFocus>0?(extraEvolutionMods(p,'eagleFocus').focus??.12):0;
export const kitDefense=p=>kitEnabled(p)&&p.procs?.moonVeil>0?(extraEvolutionMods(p,'moonVeil').defense??.10):0;
export const kitSpeed=p=>kitEnabled(p)?Math.max(p.procs?.moonVeil>0?(extraEvolutionMods(p,'moonVeil').speed??.12):0,p.procs?.springWard>0?.15:0):0;
export function kitReset(p){p.kitZones=[];p.kitTimes={};p.foxDouble=null;p.kitProtect=null;p.kitDeployedUntil=0;for(const s of summonActors(p)){delete s.classCommand;delete s.classDeploy;}}
export function kitActionReady(p,kind){
 if(!kitEnabled(p))return true;
 if(kind==='foxDouble')return !live(p);
 if(['dreamDeploy','dreamSwap','dreamProtect'].includes(kind))return summonActors(p).length>0;
 return true;
}
export const commandCost=(p,kind,cost)=>kitEnabled(p)&&p.job==='summoner'&&summonActors(p).some(s=>s.summonKind===kind)?SUMMON_COMMAND_COST[kind]||cost:cost;
export function kitAim(g,p,kind,q,rank,m={}){
 if(!kitEnabled(p)||p.job==='warrior')return {valid:true};
 if(kind==='starShift'){const loc=ground(g,p,q,155+rank*8+10*per(p,'m_kit_shift')+(m.reach||0));return {valid:!!loc,loc};}
 if(['iceWall','blindMist','thornVolley','foxBind','thornSeed','spiritBloom','dreamDeploy'].includes(kind)){
  const loc=ground(g,p,q,kind==='dreamDeploy'?380+(m.reach||0):360);return {valid:!!loc,loc};
 }
 if(['dreamSwap','dreamProtect'].includes(kind)){
  const pet=petAt(p,q,kind==='dreamSwap'?240+rank*5+10*per(p,'s_kit_swap')+(m.reach||0):420);
  return {valid:!!pet&&canSee(g,p,pet)&&!blocked(pet.x,pet.y,g.walls,14)&&!blocked(p.x,p.y,g.walls,SUMMONS[pet.summonKind].body),pet};
 }
 if(SUMMONS[kind]&&summonActors(p).some(s=>s.summonKind===kind)){
  const pet=summonActors(p).find(s=>s.summonKind===kind),enemy=targets(g,p,q,500,220)[0];return {valid:!!enemy&&eligible(g,p,enemy)&&distance(pet,enemy)<=450,pet,enemy};
 }
 return {valid:true};
}
export function kitOldCast(g,p,kind,flash){
 if(!kitEnabled(p)||p.job==='warrior')return;
 if(kind==='guard')stamp(p,'guard',g);
 if(kind==='backshot')stamp(p,'backshot',g);
 if(kind==='foxRelease'){
  const partner=kitLoadout(p).some(k=>['foxOrbit','foxClone','foxCharm'].includes(k));if(!partner)stamp(p,'releaseNew',g,9);
  if(live(p)&&per(p,'f_kit_moon')){p.foxDouble.moonEmpower=true;note(flash,p,p.foxDouble,'九尾映月','foxAwaken');}
 }
 if(kind==='moonBurst'&&timed(p,'veil',g)&&p.moonField&&distance(p,p.moonField)<=p.moonField.r&&per(p,'c_kit_moon'))stamp(p,'moonWard',g,.35);
}
export function kitPreHit(g,p,e,kind,flash){
 if(!kitEnabled(p)||p.job==='warrior'||kind==='talent'||kind==='foxDoubleHit'||e.ritualAnchor)return 0;let n=0;
 if(kind==='fire'&&consume(e,p,'magma',g)){
  const phoenix=!!per(p,'m_kit_phoenix');n+=Math.min(28,16+3*per(p,'m_kit_flare')+(phoenix?6:0));
  flash(phoenix?'magePhoenixFlare':'mageMagmaIgnition',e.x,e.y,phoenix?83:56,p.id,{ttl:phoenix?.85:.65,target:e.id});note(flash,p,e,phoenix?'鳳凰爆炎':'熔印引爆');
  // A mark ignition takes precedence. No two additive fire fusions on one hit.
 }else if(p.job==='mage'&&kind==='fire'&&g.mageFusion!==false&&normal(e)&&e.frozen>0&&!p.procs.frostFlame&&seen(e,p,'fusionIce',g)&&kitAction(p,'ice')&&kitAction(p,'fire')){
  const f=MAGE_FUSION.frostFlame;consume(e,p,'fusionIce',g);e.frozen=0;p.procs.frostFlame=f.cooldown;n+=f.extra;
  // Ice is spent, so this target cannot additionally feed its same ice into lightning.
  // Steam blinds only normal enemies, bounded and sight-checked. Existing telegraphs still resolve.
  for(const a of g.enemies.filter(a=>a.hp>0&&normal(a)&&!a.ritual&&distance(a,e)<=f.radius&&canSee(g,e,a)).sort((a,b)=>distance(a,e)-distance(b,e)).slice(0,f.maxTargets))a.blindUntil=Math.max(a.blindUntil||0,g.time+f.blind);
  flash('mageFrostFlame',e.x,e.y,f.radius,p.id,{ttl:.8,target:e.id});note(flash,p,e,f.name);
 }
 if(kind==='lightning'&&e.frozen>0&&consume(e,p,'iceWall',g)){n+=3*per(p,'m_kit_conduct');if(per(p,'m_kit_storm')&&!p.procs.kitStorm){p.procs.kitStorm=1;stamp(p,'stormDamage',g,.2);}}
 if(kind==='snipe'&&distance(p,e)>=250-10*per(p,'a_kit_eye')&&timed(p,'focus',g)&&per(p,'a_kit_star')){clear(p,'focus');n+=14;note(flash,p,e,'星墜狙擊','archerStar');}
 if(kind==='triple'&&timed(p,'windCombo',g)&&per(p,'a_kit_chase')){clear(p,'windCombo');n+=10;note(flash,p,e,'追風連矢','archerChase');}
 if(kind==='rain'&&consume(e,p,'thornRain',g)&&per(p,'a_kit_rain')){n+=12;note(flash,p,e,'荊棘箭雨','archerBriar');}
 if(kind==='foxSoul'&&consume(e,p,'foxTail',g)){n+=Math.min(28,12+3*per(p,'f_kit_soul')+(p.foxRelease>0&&per(p,'f_kit_flame')?6:0));note(flash,p,e,p.foxRelease>0&&per(p,'f_kit_flame')?'九曜狐焰':'狐焰引爆',p.foxRelease>0&&per(p,'f_kit_flame')?'foxNine':'foxIgnite');}
 if(['foxTail','foxSoul','attack'].includes(kind)&&p.foxRelease>0&&timed(p,'releaseNew',g)){clear(p,'releaseNew');n+=12;note(flash,p,e,'解放連攜','foxAwaken');}
 if(kind==='moonReturn'&&timed(p,'moonChase',g)&&per(p,'c_kit_slash')){clear(p,'moonChase');n+=12;note(flash,p,e,'幻月三斬','catChase');}
 if(['fire','ice','lightning','magmaMark','iceWall','blindMist'].includes(kind)&&timed(p,'starGate',g)&&per(p,'m_kit_gate')){clear(p,'starGate');refundMp(p,4);flash('mageStarGate',p.x,p.y,48,p.id,{ttl:.68});note(flash,p,e,'星門');}
 return n;
}
export function kitAfterHit(g,p,e,kind,flash,hit){
 if(!kitEnabled(p)||p.job==='warrior'||kind==='talent'||kind==='foxDoubleHit'||e.ritualAnchor)return;
 if(kind==='lightning'&&timed(p,'stormDamage',g)){clear(p,'stormDamage');for(const a of g.enemies.filter(a=>a.hp>0&&distance(a,e)<=MR.frostStorm&&canSee(g,e,a)).slice(0,3))hit(a,p,8,'talent',0,e);flash('mageFrostStorm',e.x,e.y,MR.frostStorm,p.id,{ttl:.8,target:e.id});note(flash,p,e,'霜雷風暴');}
 if(kind==='magmaMark')mark(e,p,'magma',g,4+.5*per(p,'m_kit_mark')+(extraEvolutionMods(p,kind).markTime||0));
 if(p.job==='mage'&&kind==='ice'&&g.mageFusion!==false&&kitAction(p,'fire'))mark(e,p,'fusionIce',g,MAGE_FUSION.frostFlame.window);
 if(kind==='iceWall')mark(e,p,'iceWall',g,4);
 if(kind==='windPierce'){if(!p.procs.kitWindReduce){p.procs.kitWindReduce=.5;reduce(p,'triple',.2*per(p,'a_kit_flow'));}if(timed(p,'backshot',g))stamp(p,'windCombo',g);}
 if(kind==='trap')mark(e,p,'trap',g);
 if(kind==='thornVolley'&&consume(e,p,'trap',g))mark(e,p,'thornRain',g);
 if(kind==='foxTail'){mark(e,p,'foxTail',g,4+.5*per(p,'f_kit_mark')+(extraEvolutionMods(p,kind).markTime||0));if(live(p)&&p.foxFold?.until>g.time&&!p.foxFold.tailTarget)p.foxFold.tailTarget=e.id;}
 if(kind==='moonStep')stamp(p,'moonStep',g);
 if(kind==='moonTwin'){if(timed(p,'moonStep',g)){clear(p,'moonStep');stamp(p,'moonChase',g);reduce(p,'moonReturn',.2*per(p,'c_kit_ready'));}}
 if(kind==='vineBolt')mark(e,p,'vine',g,5);
 if(kind==='thornSeed')mark(e,p,'seed',g,5);
 if(kind==='summonCommandWolf')stamp(p,'wolfCommand',g);
 if(kind==='summonCommandBird'&&timed(p,'dreamSwap',g))stamp(p,'birdCommand',g);
 if(kind==='summonCommandGolem'&&p.kitDeployedUntil>g.time)stamp(p,'golemCommand',g);
 if(kind.startsWith('summon')&&kind!=='summonResonance')mark(e,p,'petHit',g,3);
}
export function kitFoxFoldReturned(g,p,anchor,flash){
 if(!kitEnabled(p)||!live(p)||!anchor.tailTarget)return;
 const e=g.enemies.find(e=>e.id===anchor.tailTarget&&e.hp>0&&!e.ritual&&!e.ritualAnchor);if(!e)return;
 const dance=!!per(p,'f_kit_dance'),bonus=dance?8:3*per(p,'f_kit_mirror');if(!bonus)return;
 p.foxDouble.target=e.id;p.foxDouble.bonus=Math.max(p.foxDouble.bonus||0,Math.min(8,bonus));
 if(dance)note(flash,p,e,'雙身狐舞','foxDuet');
}
export function kitCast(g,p,runtime,aim,ctx){
 if(!kitEnabled(p)||p.job==='warrior')return false;
 const {base,damage,up,m}=runtime,kind=base.kind,rank=up.level-1,{hit,flash,line,livingTargets,healTeam,lowestAlly,move,ax,ay,tx,ty,cloneDamage,cloneDefense}=ctx;
 const point=aim.loc||{x:tx,y:ty},single=(range,r=110)=>targets(g,p,point,range,r)[0];
 const show=(pos=p,r=base.r,extra={})=>flash(kind,pos.x,pos.y,r,p.id,{ttl:.64,facing:p.facing,...(p.job==='archer'?{archerTint:archerVisualTint(kind,m)}:{}),...extra});
 const attack=(e,d=damage)=>e&&hitList([e],p,d,kind,hit).length;
 if(kind==='magmaMark'){const e=mageMarkTarget(g,p,point,m);attack(e);if(e)show(e,40,{target:e.id});else show(point,20,{miss:true});return true;}
 if(kind==='iceWall'||kind==='thornSeed'||kind==='thornVolley'){
  const r=kind==='thornVolley'?briarRadius(runtime.r,per(p,'a_kit_briar')):runtime.r+(kind==='iceWall'?10*per(p,'m_kit_wall'):0);
  zone(p,kind,{...point,r,ttl:(kind==='iceWall'?4:kind==='thornSeed'?5+.3*per(p,'b_kit_seed'):3)+(m.duration||0),pulses:kind==='thornVolley'?3:0,slowBonus:variantZone(p)+(m.slow||0),damage,...(kind==='thornVolley'?{archerTint:archerVisualTint(kind,m)}:{})});show(point,r);return true;
 }
 if(kind==='blindMist'||kind==='foxBind'){
  const r=runtime.r+(kind==='foxBind'?8*per(p,'f_kit_bind'):0);const hits=hitList(livingTargets(point.x,point.y,r).slice(0,4),p,damage,kind,hit);
  for(const e of hits.filter(normal)){if(kind==='blindMist')e.blindUntil=g.time+1.2+.1*per(p,'m_kit_blind')+(m.blind||0);else e.slow=Math.max(e.slow||0,2+(m.slow||0)+(kind==='foxBind'&&variantActive(p,'fox_siren')?.5:0));}
  if(kind==='foxBind'){zone(p,kind,{...point,r,ttl:4+(m.duration||0),seen:hits.map(e=>e.id),slowBonus:variantZone(p)+(m.slow||0),damage:0});if(hits.length)p.foxPower=Math.min(100,p.foxPower+2*per(p,'f_kit_power'));}
  show(point,r);return true;
 }
 if(kind==='starShift'){const before={x:p.x,y:p.y};move(p,point.x-p.x,point.y-p.y);if(timed(p,'guard',g)&&per(p,'m_kit_gate')){clear(p,'guard');stamp(p,'starGate',g);}show(p,40,{fromX:before.x,fromY:before.y});return true;}
 if(kind==='snipe'){const fxBefore=g.fx.length,e=line(runtime.r,AR.snipeWidth).find(e=>!e.ritual),target=e?{x:e.x,y:e.y}:rainLanding(p,{x:p.x+ax*runtime.r,y:p.y+ay*runtime.r},(x,y,r)=>blocked(x,y,g.walls,r));let weakPoint=false;if(e){const threshold=250-10*per(p,'a_kit_eye')+(m.threshold||0)-(variantActive(p,'five_wind')&&p.procs.eagleFocus>0?15:0),factor=.7+.3*Math.max(0,Math.min(1,(distance(p,e)-100)/Math.max(1,threshold-100))),opening=archerSnipeOpeningBonus(e);const landed=attack(e,damage*(factor+opening));weakPoint=!!landed&&opening>0;}// Use the authoritative same-cast combo event, rather than guessing from a buff or
  // re-evaluating the talent's trigger. A miss or too-close snipe keeps standard art.
  const starLinked=!!e&&g.fx.slice(fxBefore).some(f=>f.kind==='archerStar'&&f.owner===p.id&&f.target===e.id);
  show(p,runtime.r,{toX:target.x,toY:target.y,pathRange:runtime.r,halfWidth:AR.snipeWidth,miss:!e,...(starLinked?{starLinked:true}:{}),...(weakPoint?{weakPoint:true}:{})});return true;}
 if(kind==='eagleFocus'){p.procs.eagleFocus=5+.15*rank+.2*per(p,'a_kit_focus')+(m.duration||0);stamp(p,'focus',g,p.procs.eagleFocus);p.archerFocusTint=archerVisualTint(kind,m);show(p,52);return true;}
 if(kind==='windPierce'){const {range,halfWidth}=windGeometry(per(p,'a_kit_wind'),m),es=line(range,halfWidth).slice(0,3);es.forEach((e,i)=>attack(e,damage*[1,.7,.5][i]));show(p,range,{pathRange:range,halfWidth});return true;}
 if(kind==='foxTail'){const halfWidth=87+(m.width||0)+(variantActive(p,'fox_split')?20:0);hitList(line(165,halfWidth).slice(0,3),p,damage,kind,hit);show(p,165,{halfWidth});return true;}
 if(kind==='foxSoul'){const e=foxSoulTarget(g,p,point,m),loc=e?{x:e.x,y:e.y}:point;attack(e);if(e&&live(p)&&variantActive(p,'fox_echo'))p.foxDouble.target=e.id;show(loc,48,{target:e?.id,miss:!e});return true;}
 if(kind==='foxDouble'){p.foxDouble={id:p.id+'-double',owner:p.id,job:'fox',x:p.x-26,y:p.y+18,hp:Math.ceil(p.maxHp*.5),maxHp:Math.ceil(p.maxHp*.5),damage:cloneDamage,defense:cloneDefense,facing:p.facing,walk:0,ttl:6,cd:.35,follow:300+10*rank+20*per(p,'f_kit_follow')+(m.follow||0)+(variantActive(p,'fox_echo')?25:0)};show(p.foxDouble,68);return true;}
 if(kind==='moonTwin'){const range=110+(m.r||0),halfWidth=60+(m.width||0),es=line(range,halfWidth).slice(0,2),moonContacts=[];for(const e of es){const point={x:e.x,y:e.y};if(attack(e,damage)){addMoonMarks(e,p,2,3+per(p,'c_markcap'),9+.5*per(p,'c_kit_mark'));moonContacts.push(point);}}show(p,range,{halfWidth,moonContacts});return true;}
 if(kind==='moonReturn'){const origin={x:p.x,y:p.y};hitList(line(125,58).slice(0,2),p,damage,kind,hit);move(p,-ax*(90+(m.back||0)+10*per(p,'c_kit_return')+(variantActive(p,'cat_shadow')?20:0)),-ay*(90+(m.back||0)+10*per(p,'c_kit_return')+(variantActive(p,'cat_shadow')?20:0)));show(origin,125,{halfWidth:58,toX:p.x,toY:p.y});return true;}
 if(kind==='moonReap'){const e=line(145+(m.r||0),75)[0],contact=e?{hitX:e.x,hitY:e.y}:{};if(e&&fenrirGuardActive(e))attack(e);else if(e){const marks=consumeMoonMarks(e,p);contact.moonConsumed=marks;const n=Math.min(75,Math.min(3,marks)*(18+(p.profile.specialty==='moonblade'?5:0)+Math.min(8,per(p,'c_silverburst')/3))+Math.max(0,marks-3)*6+(marks>=2&&per(p,'c_kit_soul')?10:0));p.partyMoonUsed=marks;p.partyMoonBonus=n;attack(e,damage+n);p.partyMoonUsed=0;p.partyMoonBonus=0;if(marks>=2){reduce(p,'moonTwin',.2*per(p,'c_kit_reap'));if(variantActive(p,'cat_eclipse'))refundMp(p,3);}if(marks)note(flash,p,e,(marks>=2&&per(p,'c_kit_soul')?'殘月斷魂':'弦月破印')+' ×'+marks,'catReap');}show(p,145+(m.r||0),{halfWidth:75,target:e?.id,...contact,miss:!e});return true;}
 if(kind==='moonVeil'){stamp(p,'veilRefund',g,4);p.procs.moonVeil=3+.15*rank+.2*per(p,'c_kit_veil')+(m.duration||0);if(variantActive(p,'cat_ward'))p.kitVeilUntil=g.time+Math.min(4.5,p.procs.moonVeil+1);stamp(p,'veil',g,p.procs.moonVeil);show(p,54);return true;}
 if(kind==='springWard'){const q=lowestAlly(p,280);q.shield=Math.max(q.shield||0,.8+(m.guard||0));q.procs.springWard=3+.15*rank+.2*per(p,'b_kit_spring')+(m.duration||0)+(variantActive(p,'flower_haven')?.6:0);if(p.bloomField&&distance(p,p.bloomField)<=p.bloomField.r)stamp(p,'springField',g);show(q,60);return true;}
 if(kind==='pureDew'){const q=lowestAlly(p,280+(m.reach||0)),poison=q.cleansePoison>0,clean=poison||q.terrainSlow>0;if(clean){if(poison)q.cleansePoison=0;if(!poison||variantActive(p,'flower_mercy'))q.terrainSlow=0;stamp(p,'dewClean',g);refundMp(p,per(p,'b_kit_clean'));}healTeam(p,q.x,q.y,45+(m.r||0),(.08+.01*per(p,'b_kit_dew'))*up.damageMultiplier*(m.heal||1),kind);show(q,45+(m.r||0),{healRadius:45+(m.r||0)});return true;}
 if(kind==='spiritBloom'){const seed=p.kitZones?.find(z=>z.kind==='thornSeed'&&distance(z,point)<z.r+runtime.r),enhanced=!!seed;
  if(seed)p.kitZones=p.kitZones.filter(z=>z!==seed);const held=timed(p,'springField',g),synergy=held&&per(p,'b_kit_garden');if(held)clear(p,'springField');const r=runtime.r+(held?8*per(p,'b_kit_field'):0)+(enhanced&&variantActive(p,'flower_seed')?20:0);
  for(const e of livingTargets(point.x,point.y,r).slice(0,4)){if(fenrirGuardActive(e)){attack(e);continue;}let n=damage+(enhanced?14:0);if(enhanced&&seen(e,p,'vine',g)&&consume(e,p,'seed',g)){n+=3*per(p,'b_kit_thorn')+10*per(p,'b_kit_boom');note(flash,p,e,per(p,'b_kit_boom')?'森羅花爆':per(p,'b_kit_thorn')?'棘刺共鳴':'種子綻放','flowerThorn');}attack(e,n);}
  zone(p,kind,{...point,r,ttl:(enhanced?3:2)+(synergy?1:0),pulses:(enhanced?3:2)+(synergy?1:0),heal:.04*up.damageMultiplier*(m.heal||1)});if(synergy||enhanced)flash(synergy?'flowerGarden':'flowerSeed',point.x,point.y,r,p.id,{ttl:.8,text:synergy?'四季花庭':'種子綻放'});show(point,r);return true;}
 if(SUMMONS[kind]&&aim.pet){aim.pet.classCommand={target:aim.enemy.id,until:g.time+3,damage:({summonWolf:32,summonBird:27,summonGolem:24})[kind]*up.damageMultiplier};show(aim.pet,58,{command:true,target:aim.enemy.id,source:aim.pet.id});return true;}
 if(kind==='dreamDeploy'){for(const pet of summonActors(p))pet.classDeploy={...point,r:72+8*rank+(m.r||0),arriveBy:g.time+4,hold:3+.3*per(p,'s_kit_deploy')+(m.duration||0)+(variantActive(p,'dream_command')?1:0)};show(point,72+8*rank+(m.r||0),{deployment:true});return true;}
 if(kind==='dreamSwap'){const pet=aim.pet;if(pet){const here={x:p.x,y:p.y};Object.assign(p,{x:pet.x,y:pet.y});Object.assign(pet,here);delete pet.evade;delete pet.path;delete pet.pathTarget;delete pet.pathTicks;stamp(p,'dreamSwap',g);show(p,55,{fromX:here.x,fromY:here.y});}return true;}
 if(kind==='dreamProtect'){p.kitProtect={id:aim.pet.id,until:g.time+3+.15*rank+.2*per(p,'s_kit_protect')+(m.duration||0)};show(aim.pet,55);return true;}
 if(kind==='dreamBurst'){const e=single(430,140);const marked=e&&p.summonTarget===e.id&&p.summonMark>0,focus=marked&&seen(e,p,'petHit',g);let starHit=false,markLanded=false;for(const a of livingTargets(point.x,point.y,runtime.r).slice(0,4)){const bonus=a===e&&focus?12+3*per(p,'s_kit_fang'):0;const star=timed(p,'birdCommand',g)&&per(p,'s_kit_star'),landed=attack(a,damage+bonus+(star?8:0));if(landed&&a===e&&marked)markLanded=true;if(landed&&bonus)note(flash,p,a,'夢印引爆','dreamMark');if(landed&&star)starHit=true;}if(starHit)flash('dreamStar',point.x,point.y,runtime.r,p.id,{ttl:.8,text:'星羽流光'});if(markLanded){p.summonMark=0;p.summonTarget='';if(timed(p,'wolfCommand',g)&&per(p,'s_kit_pack')){const wolf=summonActors(p).find(p=>p.summonKind==='summonWolf');if(wolf){wolf.classNextBonus=10;note(flash,p,wolf,'雙影圍獵','dreamPack');}clear(p,'wolfCommand');}clear(p,'birdCommand');}show(point,runtime.r);return true;}
 return false;
}
export function kitTick(g,p,dt,{hit,flash,livingTargets,healTeam}){
 if(!kitEnabled(p)||p.job==='warrior')return;
 if(variantActive(p,'cat_ward')&&p.kitVeilUntil>g.time&&p.moonField&&distance(p,p.moonField)<p.moonField.r&&p.procs.moonVeil>0)p.procs.moonVeil=Math.max(p.procs.moonVeil,Math.min(1,p.kitVeilUntil-g.time));
 if(p.procs.moonVeil>0&&timed(p,'veilRefund',g)&&p.moonField&&distance(p,p.moonField)<p.moonField.r&&per(p,'c_kit_ward')){clear(p,'veilRefund');refundMp(p,per(p,'c_kit_ward'));}
 for(const z of p.kitZones||[]){
  z.ttl-=dt;z.tick-=dt;
  if(z.kind==='thornVolley'||z.kind==='spiritBloom'){
   if(z.pulses>0&&z.tick<=0){z.pulses--;z.tick=1;
    if(z.kind==='spiritBloom')healTeam(p,z.x,z.y,z.r,z.heal,z.kind);
    else for(const e of livingTargets(z.x,z.y,z.r).slice(0,4)){const n=z.damage+(seen(e,p,'trap',g)?3*per(p,'a_kit_hunt'):0),hp=e.hp;hit(e,p,n,z.kind,.25,z);if(e.hp<hp&&normal(e))e.slow=Math.max(e.slow||0,1.3+(z.slowBonus||0));}
    flash(z.kind,z.x,z.y,z.r,p.id,{ttl:.45,...(z.kind==='thornVolley'?{archerTint:z.archerTint}:{})});}
  }else if(z.seen.length<4)for(const e of livingTargets(z.x,z.y,z.r).filter(e=>!z.seen.includes(e.id)).slice(0,4-z.seen.length)){
    z.seen.push(e.id);const hp=e.hp;if(z.damage>0)hit(e,p,z.damage,z.kind,.25,z);
    if((e.hp<hp||z.kind==='foxBind')&&normal(e))e.slow=Math.max(e.slow||0,2+(z.slowBonus||0)+(z.kind==='iceWall'&&variantActive(p,'frost_domain')?.5:0)+(z.kind==='foxBind'&&variantActive(p,'fox_siren')?.5:0));
    flash(z.kind,z.x,z.y,z.r,p.id,{ttl:.42});
  }
 }
 p.kitZones=(p.kitZones||[]).filter(z=>z.ttl>0);
 if(p.foxDouble){const c=p.foxDouble;c.ttl-=dt;c.cd-=dt;c.walk=0;if(c.pose){c.pose.left=Math.max(0,c.pose.left-dt);if(!c.pose.left)c.pose=null;}
  if(c.ttl<=0||c.hp<=0){p.foxDouble=null;return;}
  const e=g.enemies.filter(e=>e.hp>0&&!venomHidden(e)&&!fenrirBossHidden(e)&&!e.ritual&&distance(c,e)<450&&distance(p,e)<c.follow+100&&sight(c.x,c.y,e.x,e.y,g.walls)).sort((a,b)=>Number(b.id===c.target)-Number(a.id===c.target)||distance(c,a)-distance(c,b))[0];
  const goal=distance(c,p)>c.follow||!e?p:e;const d=distance(c,goal);c.facing=Math.atan2(goal.y-c.y,goal.x-c.x);
  if(d>(goal===p?55:230)){const ox=c.x,oy=c.y;chase(c,goal.x,goal.y,155*dt,g.walls,14);c.walk=distance(c,{x:ox,y:oy})>.1?1:0;}
  else if(goal===e&&c.cd<=0){const empowered=c.moonEmpower,duet=c.bonus===8,n=c.damage*(c.moonEmpower?1.2:1)+(c.bonus||0);c.bonus=0;c.moonEmpower=false;c.cd=.9;c.pose={kind:'foxDoubleStrike',duration:.38,left:.38,windup:0,facing:c.facing};const before=e.hp;hit(e,p,n,'foxDoubleHit',0,c);if(e.hp<before&&(empowered||duet))note(flash,p,e,empowered?'九尾映月':'雙身狐舞',empowered?'foxAwaken':'foxDuet');flash('foxDoubleStrike',e.x,e.y,38,p.id,{ttl:.42,fromX:c.x,fromY:c.y,facing:c.facing,source:c.id});flash('foxDoubleImpact',e.x,e.y,26,p.id,{ttl:.38,facing:c.facing,source:c.id});}
 }
}
export function kitRedirect(g,p,rawDamage,finalDamage,eligible,flash){
 const a=p.kitProtect;if(!eligible||!a||a.until<=g.time)return finalDamage;
 const pet=summonActors(p).find(s=>s.id===a.id&&s.inv<=0);if(!pet)return finalDamage;
 p.kitProtect=null;const hp=pet.hp,value=hurtSummon(g,pet,rawDamage*(variantActive(p,'dream_guard')?.9:1),v,flash);if(!value)return finalDamage;
 if(timed(p,'golemCommand',g)&&per(p,'s_kit_forest')){stamp(p,'forestWard',g,3);clear(p,'golemCommand');note(flash,p,p,'古森守陣','dreamForest');}
 flash('dreamProtectHit',pet.x,pet.y,55,p.id,{ttl:.48,fromX:p.x,fromY:p.y,source:pet.id,text:'靈契護主'});return Math.round(finalDamage*Math.max(0,value-hp)/Math.max(1,value));
}
export function kitGuardAfterRedirect(g,p,damage){if(timed(p,'forestWard',g)){clear(p,'forestWard');return Math.round(damage*.9)}return damage;}
