import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame,addPlayer,step,setInput,skillCatalog,skillRuntime,changeLoadout,actionWait,sanitizeProfile} from './src/engine.mjs';
import {CLASS_EXTRA,CLASS_PRESETS,kitIds,kitLoadout,kitSetTrial,validKitLoadout,kitRank,kitExtraSpent,kitAction} from './src/class-kits.mjs';
import {talentTrees,talentSpent,talentState} from './src/talents.mjs';
import {skillPreviewArena,tickSkillPreview,guideEntry} from './src/skill-guide.mjs';
import {capturePreset,applyPreset} from './src/build-presets.mjs';
import {fxFrame,effectArt} from './src/vfx.mjs';
import {summonActors} from './src/summoner.mjs';
const dt=.05,all=Object.keys(CLASS_EXTRA).filter(j=>!['fenrir','water'].includes(j)),base={level:60,points:59,clears:{forest:1,marsh:1,ruins:1,temple:1}};
const comb=(a,n)=>n?a.flatMap((v,i)=>comb(a.slice(i+1),n-1).map(x=>[v,...x])):[[]];
const arena=(job,loadout,profile=base)=>{let g=createGame('forest',false,true,()=>.1),p=addPlayer(g,'p',job,profile);kitSetTrial(p,loadout);step(g,dt);g.walls=[];g.terrain=null;g.discoveryPlan=null;p.x=480;p.y=400;const e=g.enemies[0];Object.assign(e,{x:480,y:320,hp:100000,maxHp:100000,cd:999,frozen:999});g.enemies=[e];return {g,p,e};};
const cast=(g,p,kind,point)=>{const a=kitAction(p,kind);assert(a,kind);setInput(g,p.id,{action:a,aimX:point.x,aimY:point.y});step(g,dt);return a};
test('all six class skill catalogs, loadouts, legacy default, capstone and 415 valid combinations',()=>{
 let count=0;
 for(const j of all){
  assert.equal(skillCatalog(j).length,8);assert.equal(talentTrees[j].flatMap(b=>b.nodes).length,30);
  for(const b of talentTrees[j])assert.equal(b.nodes.reduce((s,n)=>s+n.max,0),24);
  count+=comb(kitIds(j),4).filter(l=>validKitLoadout(l,base,j)).length;
  const g=createGame('forest',false,true),p=addPlayer(g,'p',j,base);g.camp=true;
  const loadout=CLASS_PRESETS[j][0].ids;assert(changeLoadout(g,p.id,{type:'classLoadout',skills:loadout}));assert.deepEqual(kitLoadout(p),loadout);
  for(const i of [4,5,6,7])assert(changeLoadout(g,p.id,{type:'classUpgrade',index:i}));
  const preset=capturePreset(p.profile,j),old=p.profile.points;
  assert(applyPreset(p.profile,j,preset).ok);assert.equal(p.profile.points,old);
  for(const n of talentTrees[j][0].nodes)while(talentState(p.profile,j,n.id).canBuy)assert(changeLoadout(g,p.id,{type:'talent',id:n.id}));
  assert(talentSpent(p.profile,j)+kitExtraSpent(p.profile)+p.profile.points<=59);
  assert.equal(talentState(p.profile,j,talentTrees[j][1].nodes[9].id).canBuy,false);
  const oldGame=createGame('forest',false,true,Math.random,{classKit:false}),q=addPlayer(oldGame,'p',j,p.profile);assert.equal(skillRuntime(oldGame,q,0).base.kind,kitIds(j)[0]);
 }
 assert.equal(count,415);
});
for(const j of all)for(let index=4;index<8;index++)test(j+' '+skillCatalog(j)[index].name+' true guide cast and dedicated atlas',()=>{
 const d=skillPreviewArena(j,index);assert(d);for(let i=0;i<180;i++){tickSkillPreview(d,.05);if(d.elapsed>=d.duration)break;}
 assert(d.started);assert(d.p.skillFloorUntil?.skill>0,'actually cast '+d.kind);assert(fxFrame(effectArt({kind:d.kind},j)));assert(guideEntry(j,index).description.includes('習得條件'));
});
test('fox release follows actual equipped identities, not slot indexes, spending only 100 power',()=>{
 const {g,p,e}=arena('fox',['foxRelease','foxTail','foxSoul','foxOrbit']);p.foxPower=99;p.cooldowns.skill1=8;p.cooldowns.skill2=8;p.cooldowns.skill3=8;assert.equal(actionWait(g,p,'skill'),Infinity);p.foxPower=100;const mp=p.mp;cast(g,p,'foxRelease',e);assert.equal(p.foxPower,0);assert(p.cooldowns.skill1>7);assert(p.cooldowns.skill2>7);assert(p.cooldowns.skill3<1);assert(p.mp>=mp);
});
test('shadow copy snapshots 50% hp and fixed lifetime, no resource gain from its attacks',()=>{
 const {g,p,e}=arena('fox',['foxDouble','foxTail','foxSoul','foxOrbit']);p.foxPower=100;cast(g,p,'foxDouble',e);assert.equal(p.foxDouble.maxHp,Math.ceil(p.maxHp*.5));assert(p.skillFloorUntil.skill-g.time>=14.99);const power=p.foxPower;for(let i=0;i<100;i++)step(g,dt);assert.equal(p.foxPower,power);assert(e.hp<e.maxHp);for(let i=0;i<30;i++)step(g,dt);assert.equal(p.foxDouble,null);
});
test('flower bloom has standalone heals without a seed',()=>{
 const {g,p}=arena('flower',['spiritBloom','springWard','pureDew','healBloom']);p.hp=Math.floor(p.maxHp*.5);const before=p.hp;cast(g,p,'spiritBloom',p);for(let i=0;i<35;i++)step(g,dt);assert(p.hp>before);
});
test('summon button second press orders existing wolf for 8MP and no duplicate',()=>{
 const {g,p,e}=arena('summoner',['summonWolf','dreamBurst','dreamDeploy','dreamProtect']);cast(g,p,'summonWolf',e);assert.equal(summonActors(p).length,1);const pet=summonActors(p)[0];p.cooldowns.skill=0;p.skillFloorUntil.skill=0;p.mp=p.maxMp;assert.equal(skillRuntime(g,p,0).cost,8);cast(g,p,'summonWolf',e);assert.equal(summonActors(p).length,1);assert.equal(p.summons[0].id,pet.id);assert(pet.classCommand||pet.attackPose>0);assert(p.mp<p.maxMp);
});
test('shadow copy has independent painted attack poses and directional effects per real hit, not decoy or another damage source',async()=>{
 const {paintedActorMotion}=await import('./src/actor-motion.mjs');
 const {effectPose,playerFxLayout,effectProgress}=await import('./src/vfx.mjs');
 const {cueForFx}=await import('./src/audio-events.mjs');
 const {g,p,e}=arena('fox',['foxDouble','foxTail','foxSoul','foxOrbit']);
 p.foxPower=100;cast(g,p,'foxDouble',e);const c=p.foxDouble;
 assert(c);assert.equal(c.pose,undefined);const ownPower=p.foxPower,seen=new Set();let hits=0;
 for(let i=0;i<100;i++){
  const before=e.hp;step(g,dt);
  if(e.hp<before){
   hits++;const strike=g.fx.find(f=>f.kind==='foxDoubleStrike'&&!seen.has(f)),impact=g.fx.find(f=>f.kind==='foxDoubleImpact'&&!seen.has(f));
   assert(strike&&impact);seen.add(strike);seen.add(impact);
   assert.equal(strike.source,c.id);assert.equal(impact.source,c.id);assert.equal(strike.owner,p.id);
   assert.equal(strike.fromX,c.x);assert.equal(strike.fromY,c.y);assert.equal(impact.x,e.x);assert.equal(impact.y,e.y);
   assert.equal(c.pose.kind,'foxDoubleStrike');assert.notEqual(p.pose?.kind,'foxDoubleStrike');
   const track={moving:false,flip:false,distance:0};
   assert.equal(paintedActorMotion({...c,decoy:true,shadowDouble:true},g.stage,track).kind,'strike');
   assert.equal(paintedActorMotion({...c,decoy:true},g.stage,track),null);
   for(const f of [strike,impact]){
    const art=effectArt(f,'fox');assert(fxFrame(art));assert.equal(new Set([0,.26,.51,.76].map(x=>effectPose(art,x).key)).size,4);
    assert(playerFxLayout(f,'fox'));assert.equal(effectProgress(f),0);
   }
   const start=playerFxLayout(strike,'fox'),end=playerFxLayout({...strike,ttl:.1},'fox');
   assert(Math.hypot(end.x-e.x,end.y-(e.y-22))<Math.hypot(start.x-e.x,start.y-(e.y-22)));
   assert.equal(cueForFx(strike,'fox','forest'),'foxBolt');assert.equal(cueForFx(impact,'fox','forest'),null);
  }
 }
 assert(hits>=5);assert.equal(p.foxPower,ownPower);assert(c.pose===null||c.pose.left<=.38);
});
test('shadow copy skill guide runs the same source and target attack sequence',()=>{
 const d=skillPreviewArena('fox',7);let hits=0,pose=false;
 for(let i=0;i<120;i++){tickSkillPreview(d,.05);if(d.g.fx.some(f=>f.kind==='foxDoubleStrike'))hits++;if(d.p.foxDouble?.pose?.kind==='foxDoubleStrike')pose=true;}
 assert(hits>0);assert(pose);assert(d.e.hp<d.e.maxHp);
});
