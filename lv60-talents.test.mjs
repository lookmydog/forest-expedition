import {refillRefund} from './src/combat-balance.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame,addPlayer,step,setInput,changeLoadout,sanitizeProfile,freshProfile,xpNeed,combatBonuses} from './src/engine.mjs';
import {MAX_LEVEL,talentTrees,talentValue,talentState,talentSpent} from './src/talents.mjs';
import {makeBackup,parseBackup} from './src/save.mjs';
import {moonMarkCap,talentFlatHit,afterTalentHit,afterTalentDamage,afterTalentDodge,afterTalentCharge,afterTalentCast,afterTalentImpact,afterTalentArea,talentFieldPulse,releaseTalentOrbs,queueTalent} from './src/talent-combat.mjs';
const tick=(g,n=1)=>{for(let i=0;i<n;i++)step(g,.05)};
const doSkill=(g,p,action,x=p.x,y=p.y)=>{setInput(g,p.id,{action,aimX:x,aimY:y});tick(g);setInput(g,p.id,{})};
const full=job=>({...freshProfile(),level:60,points:2,talents:Object.fromEntries(talentTrees[job].flatMap(b=>b.nodes).filter(n=>!n.kit).map(n=>[n.id,n.max]))});
function arena(job){
 const g=createGame('forest',false,true,()=>.1),p=addPlayer(g,'p',job,full(job));tick(g);g.walls=[];g.terrain=null;p.x=480;p.y=400;
 for(const [i,e] of g.enemies.entries())Object.assign(e,{x:480+i*45,y:330,hp:1000,maxHp:1000,cd:999,frozen:999,slow:0});
 return {g,p,e:g.enemies[0],other:g.enemies[1]};
}
// Pure hook fixtures target each advanced mechanic individually with a fully valid build.
function hooks(job){
 const {g,p,e,other}=arena(job);const strikes=[],paints=[];
 const hit=(...args)=>strikes.push(args),flash=(...args)=>paints.push(args);
 p.mp=0;p.hp=Math.round(p.maxHp*.25);p.cooldowns={attack:3,skill:5,skill1:5,skill2:5,skill3:8,dash:2};p.procs={};p.talentEffects=[];
 return {g,p,e,other,strikes,paints,hit,flash};
}
test('Lv.30 continues leveling, Lv.60 is real cap, points and saves are preserved',()=>{
 assert.equal(MAX_LEVEL,60);assert.equal(sanitizeProfile({level:70,points:80}).level,60);assert.equal(sanitizeProfile({level:70,points:80}).points,59);
 const profile={...freshProfile(),level:30,xp:xpNeed(30)-1,points:17,upgrades:[3,3,3,3]};
 const g=createGame('forest',false,true),p=addPlayer(g,'p','warrior',profile);tick(g);g.enemies[0].hp=0;tick(g);assert.equal(p.profile.level,31);assert.equal(p.profile.points,18);
 const old=makeBackup({warrior:profile});assert.deepEqual(parseBackup(old).profiles.warrior.upgrades,profile.upgrades);assert.equal(parseBackup(old).profiles.warrior.points,17);
 const h=createGame('forest',false,true),q=addPlayer(h,'p','warrior',{level:59,xp:xpNeed(59)-1,points:58});tick(h);h.enemies[0].hp=0;tick(h);assert.equal(q.profile.level,60);assert.equal(q.profile.points,59);h.enemies[0].hp=0;tick(h);assert.equal(q.profile.level,60);assert.equal(q.profile.points,59);
});
test('all 84 advanced nodes gate at 15/30/45, require full parent, preserve all 147 node ranks across backup',()=>{
 for(const [job,branches] of Object.entries(talentTrees)){
  assert.equal(branches.length,3);assert.equal(branches.flatMap(b=>b.nodes).filter(n=>!n.kit).length,21);assert.equal(talentSpent(full(job),job),57);
  for(const b of branches){
   assert.deepEqual(b.nodes.filter(n=>!n.kit).slice(3).map(n=>n.level),[15,30,30,45]);
   for(const n of b.nodes.filter(n=>!n.kit).slice(3)){
    const lo={...full(job),level:n.level-1,points:59,talents:{[n.requires]:3}};assert.match(talentState(lo,job,n.id).reason,new RegExp('Lv.'+n.level));assert.equal(talentValue({job,talentsEnabled:true,profile:lo},n.id),0);
    const noParent={...full(job),talents:{},points:59};assert.match(talentState(noParent,job,n.id).reason,/先將/);
    assert.equal(talentValue({job,talentsEnabled:true,profile:full(job)},n.id),n.max*n.perRank);
   }
  }
  const copy=parseBackup(makeBackup({[job]:full(job)})).profiles[job];assert.equal(talentSpent(copy,job),57);assert.equal(copy.points,2);
  const g=createGame('forest',false,true);g.camp=true;const p=addPlayer(g,'p',job,copy);assert(changeLoadout(g,p.id,{type:'talentReset'}));assert.equal(p.profile.points,59);
 }
});
test('warrior advanced sword branch: actual bleed, break duration, charge cooldown and chained sword wave',()=>{
 const {g,p,e,other,strikes,hit,flash}=hooks('warrior');afterTalentHit(g,p,e,'spin',false,hit,flash);assert.equal(e.dot,18);assert.equal(e.dotUntil,3);assert(strikes.some(x=>x[0]===other&&x[2]===45&&x[3]==='talent'));
 const count=strikes.length;afterTalentHit(g,p,e,'spin',false,hit,flash);assert.equal(strikes.length,count);
 afterTalentHit(g,p,e,'charge',false,hit,flash);assert.equal(p.cooldowns.skill,3.8);
 const a=arena('warrior');a.e.x=a.p.x;a.e.y=a.p.y-45;doSkill(a.g,a.p,'skill2',a.e.x,a.e.y);assert(a.e.armor>=7);
});
test('warrior advanced shield branch: heals, counters, desperate guard and real area shock',()=>{
 const {g,p,e,strikes,hit,flash}=hooks('warrior');const hp=p.hp;afterTalentCast(g,p,'guard',0,flash);assert(p.hp>hp);
 afterTalentDamage(g,p,e,true,hit,flash);assert.equal(p.cooldowns.skill1,3.5);assert.equal(p.shield,1.5);assert(strikes.some(x=>x[2]===54));assert.equal(p.procs.talentAegis,12);
 const n=strikes.length;afterTalentDamage(g,p,e,true,hit,flash);assert.equal(strikes.length,n);
});
test('warrior advanced movement branch: dodge strike, MP, charge landing CD and speed',()=>{
 const {g,p,e}=hooks('warrior');afterTalentDodge(g,p);assert.equal(p.mp,8);assert.equal(talentFlatHit(p,e,'attack',false,0),42);assert.equal(talentFlatHit(p,e,'attack',false,0),0);
 afterTalentCharge(p,'charge');assert.equal(p.cooldowns.skill2,3.2);assert(p.procs.talentRush>0);assert(combatBonuses(p).speed>=.18);
});
test('mage advanced fire branch: burn, kill return, freeze, phoenix queued explosion',()=>{
 const {g,p,e,hit,flash}=hooks('mage');e.hp=0;e.frozen=0;afterTalentHit(g,p,e,'fire',false,hit,flash);assert.equal(e.dot,18);assert(e.frozen>.5);assert.equal(p.mp,8);
 afterTalentImpact(p,'fire',e.x,e.y,60,1);assert.equal(p.talentEffects[0].damage,54);assert.equal(p.talentEffects[0].delay,.4);
});
test('mage advanced frost branch: actual frozen target chain damage, MP and ice field',()=>{
 const {g,p,e,other}=arena('mage');const h=other.hp;p.mp=50;doSkill(g,p,'skill2',e.x,e.y);assert(other.hp<h);assert(g.fx.some(f=>f.text==='冰晶連鎖'));assert(p.procs.talentColdshock>0);
 p.cooldowns.skill1=0;e.frozen=0;doSkill(g,p,'skill1',e.x,e.y);assert(e.frozen>3.9);assert(p.talentEffects.some(a=>a.visual==='ice'&&a.ticks===3&&a.damage===36));
});
test('mage advanced mana branch: guard mana and one-shot magic, real cast count and hit refund',()=>{
 const {g,p,e,hit,flash}=hooks('mage');afterTalentCast(g,p,'guard',0,flash);assert.equal(p.mp,8);assert.equal(talentFlatHit(p,e,'attack',false,g.time),48);assert.equal(talentFlatHit(p,e,'attack',false,g.time),0);
 afterTalentCast(g,p,'fire',10,flash);afterTalentCast(g,p,'ice',10,flash);assert.equal(p.cooldowns.skill3,5);
 refillRefund(p,3);afterTalentHit(g,p,e,'ice',false,hit,flash);assert.equal(p.mp,16);
});
test('archer advanced precision branch: crit, slow, six real arrows and ricochet',()=>{
 const {g,p,e,other,strikes,hit,flash}=hooks('archer');assert.equal(talentFlatHit(p,e,'triple',true,0),36);afterTalentHit(g,p,e,'triple',true,hit,flash);assert(e.slow>=1.8-1e-8);assert(strikes.some(x=>x[0]===other&&x[2]===54));
 const a=arena('archer');for(const x of a.g.enemies)x.x+=200;doSkill(a.g,a.p,'skill',800,400);tick(a.g,3);assert.equal(a.g.projectiles.filter(q=>q.kind==='triple').length,6);
});
test('archer advanced wind branch: dodge CD, passive shot, movement buff and backshot MP',()=>{
 const {g,p,e,hit,flash}=hooks('archer');afterTalentDodge(g,p);assert.equal(p.cooldowns.skill,3.65);assert(p.procs.talentTailwind>0);assert(combatBonuses(p).speed>.15);assert(g.projectiles.some(q=>q.kind==='talent'&&q.type==='arrow'));
 afterTalentHit(g,p,e,'backshot',false,hit,flash);assert.equal(p.mp,8);
});
test('archer hunt: slow, single-use mark, actual rain/trap persistent effects',()=>{
 const {g,p,e,hit,flash}=hooks('archer');afterTalentHit(g,p,e,'trap',false,hit,flash);assert.equal(talentFlatHit(p,e,'attack',false,g.time),45);assert.equal(talentFlatHit(p,e,'attack',false,g.time),0);afterTalentImpact(p,'rain',e.x,e.y,80,1);afterTalentArea(p,'trap',e.x,e.y,80,1);assert.deepEqual(p.talentEffects.map(q=>[q.visual,q.damage,q.ticks||1]),[['rain',39,2],['trap',69,1]]);
 const a=arena('archer');a.e.x=a.p.x+10;a.e.y=a.p.y;doSkill(a.g,a.p,'skill2');tick(a.g);assert(a.e.slow>4);
});
test('fox fire branch: six normal orbs, burn, secondary hit and real release orbs',()=>{
 const {g,p,e,other,strikes,hit,flash}=hooks('fox');afterTalentHit(g,p,e,'foxOrbit',false,hit,flash);assert.equal(e.dot,18);assert(strikes.some(x=>x[0]===other&&x[2]===48));releaseTalentOrbs(p);assert.equal(p.foxOrbs.count,3);
 const a=arena('fox');doSkill(a.g,a.p,'skill',a.e.x,a.e.y);assert.equal(a.p.foxOrbs.count,6);
});
test('fox moon branch: release shield and health, charm duration, spell MP',()=>{
 const {g,p,e,hit,flash}=hooks('fox');const hp=p.hp;afterTalentCast(g,p,'foxRelease',0,flash);assert(p.shield>=1.8-1e-8);assert(p.hp>hp);afterTalentHit(g,p,e,'foxCharm',false,hit,flash);assert.equal(p.mp,8);
 const a=arena('fox');doSkill(a.g,a.p,'skill2',a.e.x,a.e.y);assert(a.e.foxCharm>=4.6);
});
test('fox clone: lasts longer, fires its own foxfires from the actual clone, mirrors charm and shields dodge',()=>{
 const {g,p,e}=arena('fox');doSkill(g,p,'skill1',e.x,e.y);assert(p.foxClone.ttl>4.4);const c=p.foxClone;tick(g,8);p.cooldowns.skill=0;doSkill(g,p,'skill',e.x,e.y);assert(g.projectiles.some(q=>q.kind==='talent'&&q.type==='foxfire'&&q.fromX===c.x&&q.fromY===c.y));
 p.cooldowns.skill2=0;doSkill(g,p,'skill2',e.x,e.y);assert(p.talentEffects.some(a=>a.visual==='foxCharm'&&a.x===c.x));const hp=e.hp;tick(g,5);assert(e.hp<hp);
 p.cooldowns.dash=0;doSkill(g,p,'dash');assert(p.shield>0);
});
test('cat blade: six maximum marks, critical extra marks, split blade and stronger detonation',()=>{
 const {g,p,e,strikes,hit,flash}=hooks('cat');assert.equal(moonMarkCap(p),6);e.moonOwner=p.id;e.moonMarks=1;afterTalentHit(g,p,e,'moonBlade',true,hit,flash);assert.equal(e.moonMarks,4);assert(strikes.some(x=>x[2]===54));
 const a=arena('cat');a.e.x=a.p.x;a.e.y=a.p.y-45;a.e.moonOwner=a.p.id;a.e.moonMarks=6;a.e.moonMarkTime=9;const before=a.e.hp;doSkill(a.g,a.p,'skill3',a.e.x,a.e.y);assert(before-a.e.hp>180&&before-a.e.hp<350);assert.equal(a.e.moonMarks,0);
});
test('cat field branch: duration, healing, MP and field cooldown when breaking marks within field',()=>{
 const {g,p,e,flash}=hooks('cat');const hp=p.hp;talentFieldPulse(p);assert(p.hp>hp);assert.equal(p.mp,6);p.moonField={x:p.x,y:p.y,r:100};afterTalentCast(g,p,'moonBurst',0,flash);assert(Math.abs(p.cooldowns.skill2-1.7)<1e-8);
 const a=arena('cat');doSkill(a.g,a.p,'skill2',a.p.x,a.p.y);assert(a.p.moonField.ttl>=6);
});
test('cat shadow: real dodge shadow, step shield, extra marks and moonburst cooldown',()=>{
 const {g,p,e,hit,flash}=hooks('cat');afterTalentDodge(g,p);assert.equal(p.talentEffects[0].damage,51);afterTalentCharge(p,'moonStep');assert(Math.abs(p.shield-1.2)<1e-8);afterTalentHit(g,p,e,'moonStep',false,hit,flash);assert.equal(p.cooldowns.skill3,6.2);
 const a=arena('cat');a.e.x=a.p.x;a.e.y=a.p.y-65;doSkill(a.g,a.p,'skill1',a.e.x,a.e.y);tick(a.g,8);assert.equal(a.e.moonMarks,5);
});
test('advanced attack queues bounded and clear with room transitions; LAN stays unchanged',()=>{
 const {g,p}=hooks('warrior');for(let i=0;i<10;i++)queueTalent(p,{x:0,y:0,r:1,delay:9,damage:1,visual:'guard'});assert.equal(p.talentEffects.length,4);
 const h=createGame(),q=addPlayer(h,'p','warrior',full('warrior'));q.mp=5;afterTalentDodge(h,q);assert.equal(q.mp,5);assert.equal(q.procs.talentDodgeCut,undefined);
});
