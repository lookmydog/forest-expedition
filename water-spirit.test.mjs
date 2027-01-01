import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createGame,addPlayer,freshProfile,setInput,step,skillCatalog,skillRuntime,withRosterUnlocks,changeLoadout,combatBonuses,stages} from './src/engine.mjs';
import {kitSetTrial,kitIds,kitLearned} from './src/class-kits.mjs';
import {WATER_KINDS,WATER_TALENTS,WATER_EVOLUTIONS,waterMark,waterLayers,waterAbsorb,waterVulnerability,waterUnlocked,waterLink} from './src/water-spirit.mjs';
import {waterInk,waterPose,waterFlip,waterHandAnchor,waterOrbPosition} from './src/water-visual.mjs';
import {makeBackup,parseBackup} from './src/save.mjs';
import {talentState,talentSpent} from './src/talents.mjs';
import {skillPreviewArena,tickSkillPreview,waterChargePreview,comboPreviewArena} from './src/skill-guide.mjs';
import {attackContains} from './src/attack-geometry.mjs';
const profile=(level=60)=>({...freshProfile(),waterUnlocked:true,level});
const tick=(g,n=1,dt=.05)=>{for(let i=0;i<n;i++)step(g,dt)};
function setup(kind='waterWave',type='slime'){
 const g=createGame('forest',false,true,()=>.2,{advanced:true,difficulty:'normal'}),p=addPlayer(g,'water','water',profile());tick(g);g.walls=[];g.terrain=null;p.x=400;p.y=320;p.inv=100;const e=g.enemies[0];g.enemies=[e];Object.assign(e,{kind:type,x:525,y:320,hp:100000,maxHp:100000,cd:999,frozen:999});kitSetTrial(p,[kind,...WATER_KINDS.filter(k=>k!==kind).slice(0,3)]);return {g,p,e};
}
function cast(g,p,q,action='skill'){setInput(g,p.id,{action,aimX:q.x,aimY:q.y});tick(g);setInput(g,p.id,{});tick(g,4);}
test('ninth role unlock gated; original roster save migration and independent V8 points',()=>{
 assert.equal(addPlayer(createGame(),'a','water',freshProfile()).job,'warrior');
 const p=profile(),g=createGame('forest',false,true),q=addPlayer(g,'a','water',p);assert.equal(q.job,'water');assert.equal(q.maxHp,186);assert.equal(q.maxMp,144);
 assert.equal(skillCatalog('water').length,8);assert.deepEqual(kitIds('water'),WATER_KINDS);assert(!kitLearned(profile(13),'water','waterBlade'));assert(kitLearned(profile(14),'water','waterBlade'));
 const a=parseBackup(makeBackup({warrior:{level:17,waterUnlocked:true},water:p}));assert.equal(a.version,8);assert.equal(a.profiles.warrior.level,17);assert(waterUnlocked(a.profiles));assert(withRosterUnlocks(freshProfile(),a.profiles).waterUnlocked);
});
test('21 independent nodes, all sixteen evolutions, exclusive capstones and legal point ledger',()=>{
 const g=createGame('forest',false,true),p=addPlayer(g,'a','water',profile());g.camp=true;assert.equal(WATER_TALENTS.flatMap(b=>b.nodes).length,21);assert.equal(WATER_EVOLUTIONS.flat().length,16);
 for(const b of WATER_TALENTS)for(const n of b.nodes)while(talentState(p.profile,p.job,n.id).canBuy)assert(changeLoadout(g,p.id,{type:'talent',id:n.id}));
 assert.equal(p.profile.points+talentSpent(p.profile,p.job),59);assert.equal(WATER_TALENTS.filter(b=>p.profile.talents[b.nodes.at(-1).id]>0).length,1);
});
test('formal 30 clear unlocks water; AI and dev fixture never do',()=>{
 for(const opt of [{},{party:true},{chapter4DevPreview:true}]){const g=createGame('seathrone',false,true,()=>.2,{advanced:true,difficulty:'normal',...opt});g.totalWaves=1;const p=addPlayer(g,'solo','warrior',{level:60,clears:Object.fromEntries(stages.map(s=>[s.id,1]))});tick(g);if(opt.chapter4DevPreview)g.chapter4DevPreview=true;g.enemies.forEach(e=>{e.hp=0;e.c5Form=2});tick(g);assert.equal(!!p.profile.waterUnlocked,!opt.party&&!opt.chapter4DevPreview);}
});
test('mark layers cannot be farmed by alternating old pulses, expire and retain caster ownership',()=>{
 const p={id:'a'},q={id:'b'},e={};const tv=()=>0;
 assert.equal(waterMark(e,p,0,tv,1),1);assert.equal(waterMark(e,p,1,tv,2),2);assert.equal(waterMark(e,p,2,tv,1),2);assert.equal(waterMark(e,p,3,tv,3),3);assert.equal(waterMark(e,p,4,tv,4),3);assert.equal(waterLayers(e,q,4),0);assert.equal(waterLayers(e,p,10.1),0);
});
for(const k of WATER_KINDS)test('actual engine cast and independent animation '+k,()=>{
 const i=WATER_KINDS.indexOf(k),d=skillPreviewArena('water',i);assert.equal(d.p.job,'water');let visible=false;const frames=new Set(),effects=new Set();for(let n=0;n<330;n++){tickSkillPreview(d,1/60);if(d.p.pose?.kind===k&&!(d.p.hurtTime>0))frames.add(waterPose(d.p,null,false,d.g.time).frame);for(const f of d.g.fx)if(f.kind===k){visible=true;const a=waterInk(f,d.g.time);if(a)effects.add(a.frame);}}
 assert(visible,k+' no actual effect');assert(frames.size>=12,k+' insufficient live animation frames');assert(effects.size>=2,k+' static VFX');assert([...frames].every(v=>v>=88+i*28&&v<88+(i+1)*28));
});
test('vortex and rain refresh only one mark per cast, never push a boss',()=>{
 const {g,p,e}=setup('waterVortex','boss');const oldX=e.x;cast(g,p,e);tick(g,85);assert.equal(waterLayers(e,p,g.time),1);assert.equal(e.x,oldX);assert(!(e.waterSlowUntil>g.time));assert(e.hp<100000);
 const d=setup('waterRain');cast(d.g,d.p,d.e);tick(d.g,54);assert.equal(waterLayers(d.e,d.p,d.g.time),1);
});
test('actual shield finite absorption, no invulnerability or repeated reflection',()=>{
 const {g,p,e}=setup('waterShield');cast(g,p,p);assert.equal(p.waterShield.hp,Math.round(p.maxHp*.22));const before=p.waterShield.hp;let calls=0;const hit=()=>calls++;const tv=()=>0;
 assert.equal(waterAbsorb(g,p,e,12,hit,()=>{},tv),0);assert.equal(p.waterShield.hp,before-12);assert.equal(calls,1);assert.equal(waterAbsorb(g,p,e,12,hit,()=>{},tv),0);assert.equal(calls,1);const n=waterAbsorb(g,p,e,100,hit,()=>{},tv);assert(n>0&&!p.waterShield);assert(p.inv>99);
});
test('lotus restores at most 18% subject to integer rounding, no revival and one cleanse',()=>{
 const {g,p}=setup('waterLotus');p.hp=50;p.terrainSlow=3;p.cleansePoison=3;p.mushroomPoisonDamage=1;
 const before=p.hp;cast(g,p,p);assert.equal(p.terrainSlow,0);assert(p.cleansePoison>0);tick(g,82);assert(p.hp-before<=Math.round(p.maxHp*.18)+4);assert(p.hp>before);
});
test('cage and dragon consume only own water marks, Boss cannot be frozen or forcibly opened',()=>{
 const {g,p,e}=setup('waterDragon','boss');e.frozen=0;for(let i=0;i<3;i++)waterMark(e,p,g.time,()=>0,i+10);const other={id:'other'};waterMark(e,other,g.time,()=>0,1);cast(g,p,e);assert.equal(waterLayers(e,p,g.time),0);assert.equal(waterLayers(e,other,g.time),1);assert.equal(e.recovery||0,0);assert.equal(e.frozen,0);
});
test('normal basic and two held charge releases use engine projectile, cooldown and contact',()=>{
 for(const tier of [0,1,2]){const d=waterChargePreview(-1,tier);let shot=false;for(let i=0;i<180;i++){tickSkillPreview(d,.025);shot||=d.g.projectiles.some(q=>q.type==='waterOrb'&&q.chargeTier===tier);}assert(shot);assert(d.e.hp<100000);assert.equal(waterLayers(d.e,d.p,d.g.time),tier?1:0);if(tier)assert(d.p.waterChargeReadyAt>0);}
});
test('real team links trigger once and use marks, not a forced boss phase',()=>{
 for(const id of ['tidalFreeze','tidalConduct','tidalSpring','dragon']){const d=comboPreviewArena('water',id);for(let i=0;i<160;i++)tickSkillPreview(d,.05);assert(d.triggered,id);}
 const {g,p,e}=setup();g.party=true;g.partyLinks=true;const q=addPlayer(g,'mage','mage',{level:60});waterMark(e,p,g.time,()=>0,4);let hits=0;waterLink(g,q,e,'ice',()=>0,()=>hits++,()=>{});assert.equal(hits,1);waterLink(g,q,e,'ice',()=>0,()=>hits++,()=>{});assert.equal(hits,1);
});
test('actual VFX and motion sheets exist, water art does not modify existing atlas indices',()=>{
 for(const f of ['water-player-motion','water-player-fx','water-player-orbs','water-portrait','water_heart','water_tide','water_pearl',...Array.from({length:8},(_,i)=>'water-skill-'+i)])assert(fs.statSync('public/art/battle/'+f+'.webp').size>1000);
 const z={kind:'waterWave',x:200,y:300,radius:300,shape:'strip',angle:.3,halfWidth:55,ttl:.5,visualDuration:.5},a=waterInk(z);assert(attackContains(a,z));assert.equal(a.w,300);assert.equal(a.h,110);
});

test('water facing locks to cast direction, and both hands mirror consistently in every view',()=>{
 for(const layout of ['world','guide','gif']){
  const r=waterHandAnchor(400,320,0,0,false,layout),l=waterHandAnchor(400,320,Math.PI,0,false,layout);
  assert(r.x>400&&l.x<400&&r.y<320);assert(Math.abs(r.x+l.x-800)<1e-7);assert.equal(r.y,l.y);
  const up=waterHandAnchor(400,320,-Math.PI/2,0,false,layout);assert(Number.isFinite(up.x)&&up.y<320);
  for(const tier of [0,1,2]){
   const q={type:'waterOrb',x:400,y:320,fromX:400,fromY:320,angle:0,chargeTier:tier,delay:.08};
   assert.equal(waterInk(q,0,layout),null);
   q.delay=0;const before=JSON.stringify(q);const ink=waterInk(q,0,layout);
   assert.equal(ink.x,r.x);assert.equal(ink.y,r.y);assert.equal(JSON.stringify(q),before);
   q.x=725;const end=waterOrbPosition(q,layout);assert.equal(end.x,725);assert.equal(end.y,308);
  }
  for(const k of ['waterBasic','waterCharge',...WATER_KINDS])assert.equal(waterPose({hp:100,facing:0,pose:{kind:k,duration:.4,left:.25,facing:Math.PI}},null).flip,true,k);
  assert.equal(waterFlip(0),false);assert.equal(waterFlip(Math.PI),true);
 }
});
test('real water basic and both charge tiers release toward either side without changing damage or collision',()=>{
 for(const tier of [0,1,2]){
  const damages=[];
  for(const sign of [1,-1]){
   const d=waterChargePreview(-1,tier);d.p.x=480;d.e.x=480+sign*160;d.p.facing=sign===1?0:Math.PI;
   let released=false,launch=false;
   for(let i=0;i<220;i++){
    tickSkillPreview(d,.025);
    for(const q of d.g.projectiles.filter(q=>q.type==='waterOrb'&&q.delay<=0)){assert.equal(Math.sign(q.dx),sign);assert.equal(waterPose(d.p,null).flip,sign===-1);released=true;}
    for(const f of d.g.fx.filter(f=>f.kind==='waterOrbLaunch')){assert(f.water);const a=waterInk(f,d.g.time);if(a){assert.equal(Math.sign(a.x-f.x),sign);launch=true;}}
   }
   assert(released&&launch);assert(d.e.hp<100000);damages.push(100000-d.e.hp);
  }
  assert.equal(damages[0],damages[1]);
 }
});

test('water spirit occupies only the expedition group; Fenrir remains linked',()=>{
 const html=fs.readFileSync('index.html','utf8');
 const ids=id=>[...html.match(new RegExp('<details[^>]*id="'+id+'"[^>]*>([\\s\\S]*?)</details>'))[1].matchAll(/data-job="([^"]+)"/g)].map(m=>m[1]);
 assert.deepEqual(ids('expeditionJobGroup'),['water']);
 assert.deepEqual(ids('linkJobGroup'),['fox','cat','flower','summoner','fenrir']);
 assert(!ids('baseJobGroup').includes('water'));
});
test('all water orb tiers stay on one straight visual ray for the full range, all directions and views',()=>{
 for(const layout of ['world','guide','gif'])for(const angle of [0,Math.PI,Math.PI/2,-Math.PI/2,.71,-2.2])for(const tier of [0,1,2]){
  const fromX=400,fromY=320,reach=325,dx=Math.cos(angle),dy=Math.sin(angle),q={type:'waterOrb',fromX,fromY,angle,chargeTier:tier,launchRange:reach,left:reach,x:fromX,y:fromY,delay:0};
  const start=waterOrbPosition(q,layout),end={x:fromX+reach*dx,y:fromY+reach*dy-12};
  for(const d of [10,40,84,85,86,120,240,325]){
   q.x=fromX+dx*d;q.y=fromY+dy*d;q.left=reach-d;
   const a=waterInk(q,0,layout),t=d/reach;
   assert(Math.abs(a.x-(start.x+(end.x-start.x)*t))<1e-7);
   assert(Math.abs(a.y-(start.y+(end.y-start.y)*t))<1e-7);
   assert(Math.abs(a.angle-start.angle)<1e-7);
  }
 }
});
