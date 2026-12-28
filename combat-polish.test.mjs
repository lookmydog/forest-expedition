import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame,addPlayer,step,setInput,freshProfile,skillRuntime,skillCatalog,actionWait} from './src/engine.mjs';
import {classImpactGeometry,classAimGeometry,POLISHED_JOBS,classPaintLayout} from './src/class-reach.mjs';
import {skillPreviewArena,tickSkillPreview,comboPreviews,comboPreviewArena} from './src/skill-guide.mjs';
import {createTrainingGame} from './src/training-room.mjs';
import {evolutions} from './src/builds.mjs';
import {kitAim,foxSoulTarget} from './src/class-kit-combat.mjs';
import {talentValue} from './src/talents.mjs';
import {blocked,sight} from './src/dungeon.mjs';
import {chapterMob,chapterMobLimit,chapterMobShot,chapterMobShotPose,chapterMobRest} from './src/chapter-one-mobs.mjs';
import {persistentFx} from './src/vfx.mjs';
const profile=()=>({...freshProfile(),level:60,points:59,clears:{forest:1,marsh:1,ruins:1,temple:1},evolutions:Array(8).fill('')});
const jobs=['warrior','mage','archer',...POLISHED_JOBS];
test('all 63 public basic and active skill demos remain executable; every linked recipe uses its real engine sequence',()=>{
 for(const job of jobs)for(let i=-1;i<8;i++){
  const d=skillPreviewArena(job,i);assert(d);
  for(let k=0;k<450&&tickSkillPreview(d,.025);k++)assert(d.p.hp>=0&&Number.isFinite(d.p.mp));
  assert(d.started,job+' '+i);
 }
 for(const job of jobs)for(const c of comboPreviews(job)){const d=comboPreviewArena(job,c.id);for(let i=0;i<450&&tickSkillPreview(d,.025);i++){}assert(d.triggered,job+' '+c.id);}
});
function scene(job,kind,branch=null,off=[65,0],point=[190,0]){
 const pr=profile(),cat=skillCatalog(job),idx=cat.findIndex(k=>k.kind===kind);if(branch!==null)pr.evolutions[idx]=evolutions[job][idx][branch].id;
 const load=[kind,...cat.map(k=>k.kind).filter(k=>k!==kind)].slice(0,4),g=createTrainingGame(job,'dummy',pr,load),p=g.players[0],e=g.enemies[0];
 Object.assign(p,{x:400,y:320,facing:0,mp:p.maxMp,foxPower:100});Object.assign(e,{x:400+off[0],y:320+off[1],hp:100000,maxHp:100000});g.enemies=[e];g.walls=[];
 const aim={x:400+point[0],y:320+point[1]},rt=skillRuntime(g,p,0),check=kitAim(g,p,kind,aim,rt.up.level-1,rt.m),guide=classAimGeometry(p,rt,aim,{...check,resolved:check.loc,foxSoulTarget:foxSoulTarget(g,p,aim,rt.m),supportPoint:p,talent:k=>talentValue(p,k),now:g.time,visible:(x,y,a,b)=>sight(x,y,a,b,g.walls),blocked:(x,y,r)=>blocked(x,y,g.walls,r),walls:g.walls});
 setInput(g,p.id,{action:'skill',aimX:aim.x,aimY:aim.y});step(g,.025);setInput(g,p.id,{});const fx=[],seen=new Set();for(let i=0;i<45;i++){for(const f of g.fx)if(!seen.has(f)){seen.add(f);fx.push({...f});}step(g,.025);}
 return {p,e,g,rt,guide,fx};
}
test('fox tail, moon twin, return and reaping use actual forward shape, and return does not move the strike origin',()=>{
 for(const [job,k] of [['fox','foxTail'],['cat','moonTwin'],['cat','moonReturn'],['cat','moonReap']])for(const branch of [null,0,1]){
  const d=scene(job,k,branch),f=d.fx.find(f=>f.kind===k),z=classImpactGeometry(f,job);assert(d.e.hp<100000);if(k==='moonReap'){assert.equal(z,null);assert.equal(d.guide[0].shape,'strip');assert.equal(f.hitX,465);assert.equal(classPaintLayout(f,job).x,465);continue;}assert(z&&z.shape==='strip');assert.equal(z.x,400);assert.equal(z.y,320);assert.equal(d.guide[0].radius,z.radius);assert.equal(d.guide[0].halfWidth,z.halfWidth);
  if(k==='moonReturn')assert(d.p.x<400&&f.toX===d.p.x);
  const l=classPaintLayout(f,job);assert(Math.abs(l.width*.96-z.radius)<1e-7);
 }
});
test('actual expanded circles and hit locations are authoritative with both evolutions',()=>{
 for(const [job,k] of [['fox','foxCharm'],['fox','foxBind'],['cat','moonField'],['cat','moonBurst'],['flower','healBloom'],['flower','bloomField'],['flower','bloomBurst'],['flower','thornSeed'],['flower','pureDew'],['flower','spiritBloom'],['summoner','dreamBurst']])for(const branch of [null,0,1]){
  const pt=k==='healBloom'||k==='pureDew'||k==='bloomField'?[0,0]:[190,0],d=scene(job,k,branch,[65,0],pt);
  const f=d.fx.find(f=>f.kind===k),g=d.guide.find(q=>q.shape==='circle');assert(f&&g,job+' '+k+' '+branch);
  const z=classImpactGeometry(f,job);assert(z,job+' '+k);assert.equal(g.x,z.x);assert.equal(g.y,z.y);assert.equal(g.radius,z.radius);
 }
});
test('single-target fox soul and non-damaging buffs are not presented as circle attacks',()=>{
 const d=scene('fox','foxSoul',null,[180,0],[190,0]),f=d.fx.find(f=>f.kind==='foxSoul');assert(f.target);assert.equal(d.guide[0].shape,'target');assert.equal(f.x,580);assert.equal(classImpactGeometry(f,'fox'),null);
 for(const [job,k] of [['fox','foxOrbit'],['fox','foxDouble'],['fox','foxRelease'],['cat','moonVeil'],['summoner','summonResonance']])assert.equal(scene(job,k).guide.length,0);
 const veil=scene('cat','moonVeil');assert(persistentFx([veil.p],[],veil.g.time*1000,veil.p.id).some(e=>e.art==='moonVeilA'));
});
test('moon step can cancel into dash, retaining already-paid MP cooldown and no landing damage',()=>{
 const g=createTrainingGame('cat','dummy',profile(),['moonStep','moonBlade','moonField','moonBurst']),p=g.players[0],e=g.enemies[0];p.x=300;p.y=320;e.x=480;e.y=320;e.hp=100000;e.maxHp=100000;g.enemies=[e];
 setInput(g,p.id,{action:'skill',aimX:470,aimY:320});step(g,.025);assert(p.chargeMotion);const cd=p.cooldowns.skill;assert(actionWait(g,p,'dash')<=.001);const hp=e.hp;
 setInput(g,p.id,{action:'dash',dx:0,dy:1});step(g,.025);assert(p.dodge);assert(!p.chargeMotion);assert(p.cooldowns.skill>cd-.1);assert.equal(e.hp,hp);
});
test('chapter-one trial has bounded simultaneous threats and shot arrival, never changes bosses or other modes',()=>{
 const g={expedition:true,tiered:true,stage:'ruins',wave:1,totalWaves:3,hard:false,enemies:[]},e={id:'e1',kind:'wisp',x:200,y:240,hp:50},q={id:'e2',kind:'wolf',hp:50,x:400,y:260,telegraph:{x:440,y:320}},r={id:'e3',kind:'slime',hp:50,x:430,y:250,telegraph:{x:440,y:320}},target={x:440,y:320};g.enemies=[e,q,r];assert(!chapterMobLimit(g,e,target));g.hard=true;assert(chapterMobLimit(g,e,target));const a={x:440,y:320,remaining:1};a.mobShot=chapterMobShot(g,e,a);assert(!chapterMobShotPose(a));a.remaining=0;assert.deepEqual([chapterMobShotPose(a).x,chapterMobShotPose(a).y],[440,320]);chapterMobRest(g,e);assert(e.mobRest>0);
 for(const extra of [{wave:3},{training:true},{endgameMode:'rush'},{stage:'training'}])assert.equal(chapterMob({...g,...extra},e),null);assert.equal(chapterMob(g,{kind:'boss'}),null);
});
