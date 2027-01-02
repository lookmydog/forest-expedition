import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createGame,addPlayer,step,stages,stageAvailable,freshProfile,changeLoadout} from './src/engine.mjs';
import {CHAPTER_SIX_STAGES,C6_MOBS,C6_PATTERNS,C6_BOSS_HP,C6_FX} from './src/chapter-six.mjs';
import {chapter5Start,c5ActorArt,c5Floor,c5ArmorHit} from './src/chapter-five-boss.mjs';
import {c5ElementFactor} from './src/chapter-five.mjs';
import {attackContains,attackZones} from './src/attack-geometry.mjs';
import {c6ImpactInk} from './src/chapter-six-fx.mjs';
import {awardElementRuneClear,ownsWeaponRune,runeChoicePending} from './src/element-runes.mjs';
import {effectiveHitElement} from './src/native-elements.mjs';
import {makeBackup,parseBackup} from './src/save.mjs';
import {stageChapters} from './src/stage-chapters.mjs';
const tick=(g,n=1,dt=.05)=>{for(let j=0;j<n;j++)step(g,dt);};
function fixture(stage,form=1){const g=createGame(stage,false,true,()=>.3,{advanced:true,difficulty:'normal'});g.totalWaves=1;const p=addPlayer(g,'solo','warrior',{...freshProfile(),level:60,clears:{...Object.fromEntries(stages.map(s=>[s.id,1])),fenrir20:1}});tick(g);const e=g.enemies.find(v=>v.kind==='boss');g.enemies=[e];g.walls=[];Object.assign(e,{x:480,y:270,cd:999,c5Form:form,c5Cycle:0});if(form===2)e.hp=Math.ceil(e.maxHp*.45);Object.assign(p,{x:620,y:340,inv:100});return {g,e,p};}
test('sixth chapter is numbered 26–30, five bosses and fifteen mobs; actual same-difficulty progression',()=>{
 assert.equal(stages.length,38);assert.deepEqual(CHAPTER_SIX_STAGES.map(s=>s.number),[26,27,28,29,30]);assert.equal(Object.keys(C6_MOBS).length,15);
 assert(!stageAvailable({level:60,clears:{fenrir20:1}},'tidecoast','normal',['tidecoast']));
 assert(stageAvailable({level:60,clears:{fenrir20:1,suncrown:1}},'tidecoast','normal'));
 assert(!stageAvailable({level:60,clears:{fenrir20:1,suncrown:1}},'shipgrave','normal'));
 const groups=stageChapters(stages,freshProfile(),'seathrone',stageAvailable);assert.equal(groups[5].title,'深海沉沒之城');assert.equal(groups[5].first,26);assert.equal(groups[5].last,30);
 for(const s of CHAPTER_SIX_STAGES){const {e}=fixture(s.id);assert.equal(e.maxHp,C6_BOSS_HP[s.id]);assert(c5ElementFactor(s.id,e,'neutral')===1);}
});
for(const [key,names] of Object.entries(C6_PATTERNS))for(let n=0;n<5;n++)test(key+' '+names[n]+' actual engine cast and visual frames',()=>{
 const stage=key==='seathrone2'?'seathrone':key,{g,e,p}=fixture(stage,key==='seathrone2'?2:1);chapter5Start(g,e,p,n);const frames=new Set(),patterns=new Set();let active=false;
 for(let i=0;i<800;i++){const art=c5ActorArt(e,stage,null);assert(art.key.startsWith('chapter6-boss'));frames.add(art.frame);if(e.telegraph){active=true;patterns.add(e.telegraph.pattern);assert(e.telegraph.total>0);}
 if(e.c5Shield||e.c5Dash||e.c5Rotate||e.c5Shots?.length||e.c5Visual)active=true;
 for(const f of g.fx)if(f.kind==='chapter5Strike')patterns.add(f.pattern);tick(g,1,1/60);
 if(i>60&&active&&!e.telegraph&&!e.c5Follow&&!e.c5Shield&&!e.c5Dash&&!e.c5Rotate&&!e.c5Visual&&!e.c5Shots?.length&&e.recovery>0)break;}
 assert(active);assert(frames.size>4);assert(Number.isFinite(p.hp));assert(C6_FX[names[n]]);
 const start=32+n*28+10;assert([...frames].filter(x=>x>=start&&x<start+8).length>=4,names[n]+' contact frames');
});
test('Leviathan phase at 45% cancels old hazards, remains normally damageable after transform',()=>{
 const {g,e,p}=fixture('seathrone');chapter5Start(g,e,p,0);e.hp=c5Floor(g.stage,e);tick(g);assert.equal(e.c5Form,2);assert(e.c5Transform>0);assert(!e.telegraph);assert.equal(e.c5Shots.length,0);tick(g,40);assert(!e.c5Transform);assert.equal(c5Floor(g.stage,e),0);
});
test('crab shield is breakable and claws separately targetable without additional loot',()=>{
 const {g,e,p}=fixture('tidecoast');chapter5Start(g,e,p,4);assert(e.c5Shield.hp>0);assert.equal(g.enemies.filter(x=>x.c6Part==='claw').length,2);for(const x of g.enemies.filter(x=>x.c6Part==='claw')){assert(x.summoned);x.hp=0;}tick(g);assert(!e.c5Shield);assert(e.recovery>0);
 const f=fixture('seathrone');chapter5Start(f.g,f.e,f.p,3);assert(c5ArmorHit(f.e,99999)>0);tick(f.g);assert(!f.e.c5Shield);
});
test('both milestone pairs are independent and persist through backup',()=>{
 const p0={...freshProfile(),elementRuneProgress:{stage21:true,stage22:true,choice:'fire'},inventory:[{slot:'weapon',id:'w',rarity:1,rank:0}],equipped:{weapon:'w'}};
 const {g,p}=fixture('tidecoast');p.profile=p0;g.phase='won';assert(awardElementRuneClear(g,p,CHAPTER_SIX_STAGES[0]));assert(!awardElementRuneClear(g,p,CHAPTER_SIX_STAGES[0]));assert(runeChoicePending(p.profile,'ice'));assert(!runeChoicePending(p.profile,'fire'));
 g.stage='shipgrave';assert(awardElementRuneClear(g,p,CHAPTER_SIX_STAGES[1]));g.stage='tidecoast';g.phase='ready';g.camp=true;g.wave=0;assert(changeLoadout(g,p.id,{type:'elementRuneClaim',rune:'lightning'}));for(const r of ['fire','earth','ice','lightning'])assert(ownsWeaponRune(p.profile,r));
 assert(changeLoadout(g,p.id,{type:'elementRuneSocket',item:'w',rune:'ice',from:'',previous:''}));assert.equal(effectiveHitElement(p,'attack'),'ice');assert.equal(effectiveHitElement({...p,job:'mage'},'fire'),'fire');const saved=parseBackup(makeBackup({warrior:p.profile})).profiles.warrior;assert(ownsWeaponRune(saved,'lightning'));assert.equal(saved.inventory.find(i=>i.id==='w').elementRune,'ice');
});
test('all thirty FX use unique cells and respect safe geometry',()=>{
 const names=Object.values(C6_PATTERNS).flat();assert.equal(new Set(names.map(n=>C6_FX[n].frame)).size,30);
 for(const n of names)for(const z of [{x:480,y:320,radius:140},{x:200,y:320,radius:400,shape:'strip',angle:.2,halfWidth:35},{x:480,y:320,radius:180,shape:'sector',angle:.5,halfAngle:.7},{x:480,y:320,radius:200,inner:90}]){
  const outs=c6ImpactInk({...z,pattern:n,active:true},.4);assert(outs.length);for(const s of outs){assert(s.frame===C6_FX[n].frame||n==='深淵祭儀'&&s.key==='chapter6-ritual-wave'&&s.frame>=0&&s.frame<6||['潮流逆轉','海域裁決','雷霆落海'].includes(n)&&s.key==='chapter6-leviathan-vfx'||['雷海環流','海嘯','終末沉潮'].includes(n)&&s.key==='chapter6-leviathan-deep-vfx');assert(attackContains(s.elevated?{x:s.groundX,y:s.groundY}:s,z));}
 }
});
test('all stage direction art files actually exist and have proper frame contracts',()=>{
 const m=JSON.parse(fs.readFileSync('src/chapter-six-art.json','utf8'));assert.equal(Object.keys(m.bosses).length,6);assert.equal(Object.keys(m.mobs).length,5);
 for(const b of Object.values(m.bosses))assert.equal(b.frames,172);for(const a of Object.values(m.mobs))assert.equal(a.frames,126);
 for(const a of [...Object.values(m.bosses),...Object.values(m.mobs),...Object.values(m.effects),m.bossEffects,m.ritualWave,m.leviathanEffects,m.leviathanDeepEffects])assert(fs.existsSync(a.file),a.file);
});
for(const [kind,m] of Object.entries(C6_MOBS))test(kind+' actual attack windup, hit and recovery frames',()=>{
 const {g,p,e}=fixture(CHAPTER_SIX_STAGES[m.stage-26].id);e.hp=0;const mob={id:'small',kind,x:470,y:270,hp:500,maxHp:500,cd:0,slow:0,armor:0,frozen:0,pattern:0};g.enemies=[mob];Object.assign(p,{x:530,y:270,inv:100});const seen=new Set;let ready=false,cast=false;
 for(let i=0;i<130;i++){const a=c5ActorArt(mob,g.stage,null);assert(a.key.startsWith('chapter6-mobs-'));seen.add(a.frame);ready||=!!mob.telegraph;cast||=!!mob.c5MobCast;tick(g);if(ready&&cast&&!mob.telegraph&&!mob.c5MobCast&&mob.mobRest>0)break;}
 assert(ready&&cast);assert(seen.size>=8);
});
test('chapter VI actual stage one-time rune reward only at formal victory, and not in practice',()=>{
 const old={...freshProfile(),level:60,clears:{fenrir20:1,suncrown:1}};
 let profile=old;for(const s of CHAPTER_SIX_STAGES.slice(0,2)){
  const g=createGame(s.id,false,true,()=>.25,{advanced:true,difficulty:'normal',graph:true});const p=addPlayer(g,'solo','warrior',profile);tick(g);
  const clear=()=>{for(const e of g.enemies)e.hp=0;tick(g);};
  const go=id=>{const gate=g.graph.gates.find(x=>x.to===id);assert(gate,id);Object.assign(p,{x:gate.x,y:gate.y});tick(g);assert.equal(g.graph.current,id);};
  const before=JSON.stringify(p.profile.elementRuneProgress);clear();assert.equal(JSON.stringify(p.profile.elementRuneProgress),before);go('hall');assert(g.chest);go('battle2');clear();go('bossRest');assert.equal(g.room.rest.reward,'spring');go('battle3');assert.equal(g.enemies.find(e=>e.kind==='boss').maxHp,C6_BOSS_HP[s.id]);clear();assert(p.profile.clears[s.id]);assert(runeChoicePending(p.profile,'ice'));profile=parseBackup(makeBackup({warrior:p.profile})).profiles.warrior;
 }
 assert(profile.elementRuneProgress.stage27);
});
test('C6 stage-specific atlas gate excludes later-stage art and normal startup',async()=>{
 const {deferredChapterSixAsset,chapterSixAssetWanted}=await import('./src/trial-asset-plan.mjs');
 for(const a of ['chapter6-boss-26','chapter6-mob-attack-26','chapter6-mobs-26','world-floor-tidecoast','chapter6-boss-ink']){assert(deferredChapterSixAsset(a));assert(chapterSixAssetWanted(a,'tidecoast'));}
 assert(deferredChapterSixAsset('chapter6-ritual-wave'));assert(chapterSixAssetWanted('chapter6-ritual-wave','abysscity'));assert(!chapterSixAssetWanted('chapter6-ritual-wave','tidecoast'));assert(chapterSixAssetWanted('chapter6-leviathan-vfx','seathrone'));assert(!chapterSixAssetWanted('chapter6-leviathan-vfx','abysscity'));assert(chapterSixAssetWanted('chapter6-leviathan-deep-vfx','seathrone'));assert(!chapterSixAssetWanted('chapter6-leviathan-deep-vfx','abysscity'));
 assert(!deferredChapterSixAsset('chapter5-boss-25a'));assert(!chapterSixAssetWanted('chapter6-boss-30a','tidecoast'));assert(chapterSixAssetWanted('chapter6-boss-30b','seathrone'));
});

test('crab and eel charge directly through a stationary player, then relock each segment',()=>{
 for(const stage of ['tidecoast','thundertrench']){
  const index=stage==='tidecoast'?1:0;
  for(const target of [{x:650,y:410},{x:285,y:110},{x:922,y:38},{x:38,y:602}]){
   const {g,e,p}=fixture(stage);Object.assign(p,target,{inv:0});const hp=p.hp;
   chapter5Start(g,e,p,index);assert(attackContains(p,e.telegraph,1),stage+' initial charge misses target');
   assert.equal(e.telegraph.part,0);
   for(let i=0;i<100&&!e.c5Follow;i++)tick(g,1,.025);
   assert(p.hp<hp,stage+' stationary player takes a hit');
   // The next segment targets the player's new position, not a stale offset.
   assert(e.c5Follow);Object.assign(p,{x:480,y:450,inv:100});while(e.c5Follow)tick(g,1,.025);assert.equal(e.c5Part,1);assert(attackContains(p,e.telegraph,1));
  }
  const {g,e,p}=fixture(stage);p.inv=0;chapter5Start(g,e,p,index);
  const q=e.telegraph,hp=p.hp;Object.assign(p,{x:p.x+Math.sin(q.angle)*125,y:p.y-Math.cos(q.angle)*125});
  while(e.telegraph||e.c5Dash)tick(g,1,.025);
  assert.equal(p.hp,hp,stage+' telegraphed side-step remains safe');
 }
});
test('two real pincer lanes preserve a central escape gap and use only two large claws',()=>{
 const {g,e,p}=fixture('tidecoast');chapter5Start(g,e,p,0);const zones=attackZones(e.telegraph);
 assert.equal(zones.length,2);assert(!zones.some(z=>attackContains(p,z)));
 for(const z of zones){assert.equal(z.shape,'strip');const ink=c6ImpactInk({...z,pattern:e.telegraph.pattern,active:true},.3);assert.equal(ink.length,1);assert(ink[0].w>190);}
});
test('eel orb, water pool and storm retain clear geometry and bounded visuals',async()=>{
 const {c6ShotInk,c6PoolInk,c6ActorInk}=await import('./src/chapter-six-fx.mjs');
 const {g,e,p}=fixture('thundertrench');chapter5Start(g,e,p,1);assert.equal(e.telegraph.halfWidth,22);
 while(e.telegraph)tick(g,1,.025);assert.equal(e.c5Shots.length,3);
 assert(e.c5Shots.every(s=>s.radius===22&&c6ShotInk(s)[0].w===44));
 const pool={pattern:'導電水窪',x:480,y:320,radius:73};for(const s of c6PoolInk(pool,1))for(const dx of [-.499,.499])for(const dy of [-.499,.499])assert(attackContains({x:s.x+dx*s.w,y:s.y+dy*s.h},pool));
 chapter5Start(g,e,p,4);const zones=attackZones(e.telegraph);assert.equal(zones.length,2);const ink=zones.flatMap(z=>c6ImpactInk({...z,pattern:e.telegraph.pattern,active:true},.4));assert.equal(ink.length,4);assert(ink.every(s=>s.w>=300));
 const crab=fixture('tidecoast');chapter5Start(crab.g,crab.e,crab.p,4);const shield=c6ActorInk(crab.e,1);assert(shield[0].w>230&&shield[0].alpha===1);assert(crab.g.enemies.filter(v=>v.c6Part==='claw').every(v=>c5ActorArt(v,'tidecoast',null).frame===0));
});

test('abyss priest tide blade and mark enlarge their actual warning and damage geometry',async()=>{
 const {c6PoolInk}=await import('./src/chapter-six-fx.mjs');
 const {g,e,p}=fixture('abysscity');chapter5Start(g,e,p,0);const zones=attackZones(e.telegraph);
 assert.equal(zones.length,2);for(const z of zones){assert.equal(z.radius,410);assert.equal(z.halfWidth,36);const poses=c6ImpactInk({...z,pattern:'潮汐法輪',active:true},.2);assert.equal(poses.length,2);assert(poses.every(s=>s.w>200&&s.h>70));}
 chapter5Start(g,e,p,2);assert.equal(e.telegraph.radius,105);while(e.telegraph)tick(g,1,.025);const pool=e.c5Pools.find(x=>x.pattern==='潮痕印記');assert.equal(pool.radius,105);assert(c6PoolInk(pool,.3)[0].alpha>=.9);
});
test('abyss ritual uses exactly one inward crest per strip and preserves the safe opening',()=>{
 for(const px of [40,480,920]){
  const {g,e,p}=fixture('abysscity');p.x=px;chapter5Start(g,e,p,4);
  const verify=(count)=>{
   const q=e.telegraph,zones=attackZones(q),frames=new Set();assert.equal(zones.length,count);
   for(let i=0;i<12;i++){
    const stamps=zones.flatMap(z=>{
     const list=c6ImpactInk({...z,pattern:q.pattern,active:true},i/12);assert.equal(list.length,1);
     for(const stamp of list){
      assert.equal(stamp.key,'chapter6-ritual-wave');frames.add(stamp.frame);
      assert((480-stamp.x)*(-Math.sin(stamp.angle))+(320-stamp.y)*Math.cos(stamp.angle)>=-1e-6);
      for(const dx of [-.499,.499])for(const dy of [-.499,.499]){
       const x=stamp.x+dx*stamp.w*Math.cos(stamp.angle)-dy*stamp.h*Math.sin(stamp.angle),y=stamp.y+dx*stamp.w*Math.sin(stamp.angle)+dy*stamp.h*Math.cos(stamp.angle);
       assert(attackContains({x,y},z));
      }
     }return list;
    });assert.equal(stamps.length,count);
   }assert.equal(frames.size,6);return zones;
  };
  const zs=verify(5);assert(!zs.some(z=>attackContains({x:e.c6Gap,y:560},z)));
  assert(!zs.some(z=>attackContains({x:e.c6Gap,y:320},z)));
  while(e.telegraph||e.c5Follow){tick(g,1,.025);if(e.telegraph?.part===1)break;}
  assert.equal(e.telegraph.part,1);assert(!verify(2).some(z=>attackContains({x:e.c6Gap,y:320},z)));
 }
});

test('Leviathan five distinct spears track five actual projectile directions and share hit ownership',async()=>{
 const {c6ShotInk}=await import('./src/chapter-six-fx.mjs');
 const {g,e,p}=fixture('seathrone');chapter5Start(g,e,p,0);
 const zones=attackZones(e.telegraph);assert.equal(zones.length,5);assert.equal(new Set(zones.map(z=>z.angle)).size,5);
 while(e.telegraph)tick(g,1,.025);
 assert.equal(e.c5Shots.length,5);
 for(const q of e.c5Shots){assert(q.hitIds===e.c5Shots[0].hitIds);assert.equal(q.radius,20);assert.equal(q.remaining*q.speed+q.radius,610);assert.equal(c6ShotInk(q).length,1);assert.equal(c6ShotInk(q)[0].key,'chapter6-leviathan-vfx');}
});
test('Leviathan two currents are actual separate lanes with a safe middle gap and one continuous artwork each',()=>{
 for(const y of [40,320,600]){
  const {g,e,p}=fixture('seathrone');p.y=y;chapter5Start(g,e,p,1);
  const q=e.telegraph,zs=attackZones(q);assert.equal(zs.length,2);assert(Math.abs(zs[0].y-zs[1].y)>150);
  assert(!zs.some(z=>attackContains({x:480,y:(zs[0].y+zs[1].y)/2},z)));
  for(const z of zs){const a=c6ImpactInk({...z,pattern:q.pattern,visualDirection:q.push,active:true},.4);assert.equal(a.length,1);assert(a[0].w>=800);}
 }
});
test('Leviathan lightning retains radius 83 for exactly two seconds, pulses actual damage, overlapping pools do not stack',async()=>{
 const {c6PoolInk}=await import('./src/chapter-six-fx.mjs');
 const simulate=(overlap,inside)=>{
  const {g,e,p}=fixture('seathrone');chapter5Start(g,e,p,2);assert.equal(e.telegraph.radius,83);
  while(e.telegraph)tick(g,1,.025);const pool=e.c5Pools[0];assert.equal(pool.remaining,2);assert.equal(pool.radius,83);
  assert(c6PoolInk(pool,.4)[0].key==='chapter6-leviathan-vfx');
  if(overlap)e.c5Pools.push({...pool});delete e.c5Follow;e.cd=9999;e.recovery=6;
  Object.assign(p,{x:pool.x+(inside?0:84),y:pool.y,inv:0});const before=p.hp;
  tick(g,79,.025);assert(e.c5Pools.length>0);const after=p.hp;
  tick(g,1,.025);assert.equal(e.c5Pools.length,0);tick(g,30,.025);assert.equal(p.hp,after);
  return before-after;
 };
 const single=simulate(false,true);assert(single>0);assert.equal(simulate(true,true),single);assert.equal(simulate(false,false),0);
});
test('Leviathan shield visible hollow rim and two giant verdict waves preserve actual safe corridor',async()=>{
 const {c6ActorInk}=await import('./src/chapter-six-fx.mjs');
 const {g,e,p}=fixture('seathrone');chapter5Start(g,e,p,3);assert.equal(e.c5Shield.maxHp,720);
 const rim=c6ActorInk(e,.3)[0];assert.equal(rim.key,'chapter6-leviathan-vfx');assert.equal(rim.frame,2);assert(rim.w>240&&rim.alpha===1);
 delete e.c5Shield;chapter5Start(g,e,p,4);const zs=attackZones(e.telegraph);
 const stamps=zs.flatMap(z=>c6ImpactInk({...z,pattern:e.telegraph.pattern,active:true},.4));assert.equal(stamps.length,2);assert(stamps.every(s=>s.w>630&&s.key==='chapter6-leviathan-vfx'));
 const gap=(zs[0].x+zs[0].halfWidth+zs[1].x-zs[1].halfWidth)/2;
 assert(!zs.some(z=>attackContains({x:gap,y:320},z)));
});

test('Leviathan dragon form three attacks use one large continuous effect per real danger region',()=>{
 for(const index of [2,3,4]){
  const {g,e,p}=fixture('seathrone',2);chapter5Start(g,e,p,index);
  const parts=new Set(),pattern=e.c5Pattern;
  for(let i=0;i<1200;i++){
   const zones=e.c5Rotate?.current||e.c5Rotate?.zones||(e.telegraph?attackZones(e.telegraph):[]);
   if(zones.length){parts.add(e.c5Part);
    for(const z of zones)for(const u of [.05,.3,.7,.95]){
     const stamps=c6ImpactInk({...z,pattern,active:true},u);assert.equal(stamps.length,1,pattern);
     const a=stamps[0];assert.equal(a.key,'chapter6-leviathan-deep-vfx');
     assert.equal(a.frame,index===2?0:index===3?1:z.shape?3:2);
     assert(a.w>=z.radius*(z.shape?.985:1.85));
     assert(a.h>=(z.shape?z.halfWidth*1.6:z.radius*1.3));
     if(a.disk){assert(!z.shape&&!z.inner&&a.w<=z.radius*2&&a.w===a.h);continue;}
     for(const dx of [-.499,.499])for(const dy of [-.499,.499]){
      assert(attackContains({x:a.x+dx*a.w*Math.cos(a.angle)-dy*a.h*Math.sin(a.angle),y:a.y+dx*a.w*Math.sin(a.angle)+dy*a.h*Math.cos(a.angle)},z),pattern);
     }
    }
   }
   tick(g,1,1/60);
   if(i>120&&!e.telegraph&&!e.c5Rotate&&!e.c5Follow&&!e.c5Visual)break;
  }
  assert.equal(parts.size,index===2?1:3);
 }
});
