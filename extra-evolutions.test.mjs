import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame,addPlayer,changeLoadout,sanitizeProfile,skillRuntime,skillCatalog,actionWait,step,setInput,combatBonuses,freshProfile} from './src/engine.mjs';
import {EXTRA_EVOLUTIONS,FOX_DOUBLE_POWER_COST} from './src/extra-evolutions.mjs';
import {evolutions,evolutionLevel,evolutionUnlocked} from './src/builds.mjs';
import {kitIds,kitSetTrial,defaultKit} from './src/class-kits.mjs';
import {guideEntry,skillPreviewArena,tickSkillPreview} from './src/skill-guide.mjs';
import {capturePreset,applyPreset} from './src/build-presets.mjs';
import {makeBackup,parseBackup} from './src/save.mjs';
import {skillButtonState} from './src/skill-button.mjs';
import {kitAim} from './src/class-kit-combat.mjs';
import {summonActors} from './src/summoner.mjs';
const base=()=>({...freshProfile(),level:60,points:59,clears:{forest:1,marsh:1,ruins:1,temple:1}});
const jobs=Object.keys(EXTRA_EVOLUTIONS);
function profile(job,i,branch){const p=base();p.evolutions=Array(8).fill('');if(branch!==null)p.evolutions[i]=evolutions[job][i][branch].id;return p;}
function demo(job,i,branch){const d=skillPreviewArena(job,i,profile(job,i,branch));assert(d);return d;}
const near=(a,b)=>assert(Math.abs(a-b)<.0001,`${a} != ${b}`);
test('56 distinct functional branches, explicit level gates, no raw damage increase or cooldown override',()=>{
 const ids=jobs.flatMap(j=>EXTRA_EVOLUTIONS[j].flat().map(x=>x.id));assert.equal(ids.length,56);assert.equal(new Set(ids).size,56);
 for(const job of jobs)for(let i=4;i<8;i++){
  assert.equal(evolutions[job][i].length,2);
  for(const e of evolutions[job][i]){assert((e.mods.damage??1)<=1);assert(!('cd' in e.mods));assert(!('pierce' in e.mods));}
  const p=base();p.level=evolutionLevel(i)-1;assert(!evolutionUnlocked(p,job,i));p.level++;assert(evolutionUnlocked(p,job,i));p.clears={};assert(!evolutionUnlocked(p,job,i));
 }
});
for(const job of jobs)for(let i=4;i<8;i++)for(let branch=0;branch<2;branch++)test(job+' '+evolutions[job][i][branch].name+' actual guide cast, stable identity, save and value',()=>{
 const opt=evolutions[job][i][branch],d=demo(job,i,branch),b=demo(job,i,null);
 const runtime=skillRuntime(d.g,d.p,0),plain=skillRuntime(b.g,b.p,0);
 assert.equal(runtime.base.kind,kitIds(job)[i]);assert.equal(runtime.evo.id,opt.id);
 assert.equal(runtime.cd,plain.cd);
 near(runtime.r,plain.r+(opt.mods.r||0));near(runtime.damage,plain.damage*(opt.mods.damage??1));near(runtime.cost,plain.cost+(opt.mods.cost||0));near(runtime.powerCost,plain.powerCost+(opt.mods.powerCost||0));
 assert(guideEntry(job,i,d.p.profile).evolutions.some(e=>e.active&&e.available));
 for(let n=0;n<7;n++)tickSkillPreview(d,.05);
 assert(d.p.skillFloorUntil[d.action]>0,'actual cast missing');
 assert(d.g.fx.some(f=>f.kind===runtime.base.kind)||runtime.base.kind==='warriorRiposte','actual effect missing');
 // The slot may move, but the selection still follows the named technique.
 const ids=[...new Set([...defaultKit(job).slice(0,3),runtime.base.kind])];kitSetTrial(d.p,ids);
 assert.equal(skillRuntime(d.g,d.p,3).evo.id,opt.id);
 const g=createGame('forest',false,true,()=>.1);g.camp=true;const p=addPlayer(g,'p',job,base());
 assert(changeLoadout(g,p.id,{type:'evolution',index:i,evolution:opt.id}));
 assert.equal(p.profile.evolutions.length,8);assert.equal(p.profile.evolutions[i],opt.id);
 assert.deepEqual(sanitizeProfile(p.profile,job).evolutions,p.profile.evolutions);
 assert.deepEqual(parseBackup(makeBackup({[job]:p.profile})).profiles[job].evolutions,p.profile.evolutions);
 assert.equal(applyPreset(p.profile,job,capturePreset(p.profile,job)).profile.evolutions[i],opt.id);
 g.wave=1;assert(!changeLoadout(g,p.id,{type:'evolution',index:i,evolution:''}));g.wave=0;
 assert(changeLoadout(g,p.id,{type:'evolution',index:i,evolution:''}));
});
test('legacy 4-slot saves and presets unchanged; malformed, locked, wrong-role and outside camp rejected',()=>{
 for(const job of jobs){
  const p=base();p.evolutions[0]=evolutions[job][0][0].id;
  const clean=sanitizeProfile(p,job);assert.equal(clean.evolutions.length,4);assert.equal(clean.evolutions[0],p.evolutions[0]);assert(applyPreset(clean,job,capturePreset(clean,job)).ok);
  const malicious={...p,evolutions:[...p.evolutions,evolutions[job][4][0].id,'','','']};
  assert.equal(sanitizeProfile({...malicious,level:13},job).evolutions[4],'');
  assert.equal(sanitizeProfile({...malicious,clears:{}},job).evolutions[4],'');
  const other=jobs.find(j=>j!==job);assert.equal(sanitizeProfile(malicious,other).evolutions[4],'');
  const g=createGame('forest',false,true),q=addPlayer(g,'q',job,p);assert(!changeLoadout(g,q.id,{type:'evolution',index:4,evolution:malicious.evolutions[4]}));
 }
 assert.equal(sanitizeProfile({...base(),evolutions:Array(8).fill('')},'lancer').evolutions.length,4);
});
function castDemo(job,i,branch){const d=demo(job,i,branch);for(let n=0;n<5;n++)tickSkillPreview(d,.05);return d;}
test('actual mark and counter windows, field radius/duration, blindness and movement tradeoffs',()=>{
 for(const [job,i,key] of [['mage',4,'magma'],['fox',4,'foxTail']]){
  const branch=job==='mage'?0:1,a=castDemo(job,i,branch),b=castDemo(job,i,null);
  near(a.e.kitMarks[a.p.id][key]-b.e.kitMarks[b.p.id][key],1.5);
 }
 const w=castDemo('warrior',4,0),w0=castDemo('warrior',4,null);near(w.e.warriorWoundUntil-w0.e.warriorWoundUntil,1.5);
 const bash=castDemo('warrior',5,1),bash0=castDemo('warrior',5,null);near(bash.p.warriorCounterUntil-bash0.p.warriorCounterUntil,1.5);
 for(const j of ['warrior','mage','archer','fox','flower']){
  const i={warrior:7,mage:5,archer:7,fox:5,flower:4}[j];
  const a=castDemo(j,i,0),b=castDemo(j,i,null),za=j==='warrior'?a.p.warriorRally:a.p.kitZones[0],zb=j==='warrior'?b.p.warriorRally:b.p.kitZones[0];
  near(za.r-zb.r,evolutions[j][i][0].mods.r);near(za.ttl-zb.ttl,evolutions[j][i][0].mods.duration||0);
 }
 const a=castDemo('mage',6,1),b=castDemo('mage',6,null);near(a.e.blindUntil-b.e.blindUntil,.4);
 for(const i of [0,1]){
  const a=castDemo('mage',7,i),b=castDemo('mage',7,null);near(a.p.x-b.p.x,i===0?35:-35);
 }
});
test('focus and veil budgets, shadow power only, exact insufficient-resource rejection and original 100-power release',()=>{
 const a=castDemo('archer',5,0),b=castDemo('archer',5,1);assert(a.p.procs.eagleFocus>b.p.procs.eagleFocus);near(combatBonuses(a.p).damage,1.09);near(combatBonuses(b.p).damage,1.14);
 const c=castDemo('cat',7,0),d=castDemo('cat',7,1);near(combatBonuses(c.p).defense,.93);near(combatBonuses(d.p).defense,.95);near(combatBonuses(d.p).speed,.18);
 for(const branch of [null,0,1]){
  const {g,p,e}=demo('fox',7,branch),q=skillRuntime(g,p,0),cost=FOX_DOUBLE_POWER_COST+(q.m.powerCost||0);
  p.foxPower=cost-1;p.mp=0;assert.equal(actionWait(g,p,'skill'),Infinity);setInput(g,p.id,{action:'skill',aimX:e.x,aimY:e.y});step(g,.05);assert(!p.foxDouble);assert.equal(p.foxPower,cost-1);assert.equal(p.cooldowns.skill,0);
  const view=skillButtonState({skill:q.base,player:p,index:0,cost:q.cost,powerCost:q.powerCost});assert.equal(view.resource,cost+' 妖力');assert.equal(view.kind,'charge');
  p.foxPower=cost;p.mp=p.maxMp;const mp=p.mp;setInput(g,p.id,{action:'skill',aimX:e.x,aimY:e.y});step(g,.05);assert(p.foxDouble);assert.equal(p.foxPower,0);assert.equal(p.mp,mp);assert.equal(p.foxDouble.hp,Math.ceil(p.maxHp*.5));assert.equal(p.foxDouble.ttl,6);assert.equal(p.foxDouble.follow,300+(q.m.follow||0));assert(p.skillFloorUntil.skill-g.time>=14.99);
  for(let n=0;n<25;n++)step(g,.05);assert.equal(p.foxPower,0);assert.equal(actionWait(g,p,'skill'),Infinity);
 }
});
test('summon deployment, protected-hit window, and safe swap range actually change without extra pets',()=>{
 const a=castDemo('summoner',4,0),b=castDemo('summoner',4,null);const p=summonActors(a.p)[0],q=summonActors(b.p)[0];near(p.classDeploy.r-q.classDeploy.r,-20);near(p.classDeploy.hold-q.classDeploy.hold,1);
 const long=castDemo('summoner',6,0),short=castDemo('summoner',6,1);near(long.p.kitProtect.until-short.p.kitProtect.until,2);
 for(const branch of [0,1]){
  const {g,p}=demo('summoner',5,branch),pet=summonActors(p)[0];Object.assign(pet,{x:p.x+250,y:p.y});
  const r=skillRuntime(g,p,0);assert.equal(kitAim(g,p,'dreamSwap',pet,0,r.m).valid,branch===0);
 }
});
