import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createGame,addPlayer,step,stages,stageAvailable,freshProfile,changeLoadout} from './src/engine.mjs';
import {CHAPTER_SEVEN_STAGES,C7_MOBS,C7_PATTERNS,C7_BOSS_HP,C7_FX,c7BossCel} from './src/chapter-seven.mjs';
import {chapter5Start,c5ActorArt,c5Floor} from './src/chapter-five-boss.mjs';
import {c5ElementFactor} from './src/chapter-five.mjs';
import {attackContains,attackZones} from './src/attack-geometry.mjs';
import {c7ImpactInk} from './src/chapter-seven-fx.mjs';
import {awardElementRuneClear,ownsWeaponRune,runeChoicePending} from './src/element-runes.mjs';
import {effectiveHitElement} from './src/native-elements.mjs';
import {makeBackup,parseBackup} from './src/save.mjs';
import {chapterSixAssetWanted,deferredChapterSixAsset} from './src/trial-asset-plan.mjs';
const tick=(g,n=1,dt=.05)=>{for(let i=0;i<n;i++)step(g,dt);};
function make(stage,form=1){const g=createGame(stage,false,true,()=>.3,{advanced:true,difficulty:'normal'});g.totalWaves=1;const p=addPlayer(g,'solo','warrior',{...freshProfile(),level:60,clears:{...Object.fromEntries(stages.map(s=>[s.id,1])),fenrir20:1}});tick(g);const e=g.enemies.find(v=>v.kind==='boss');g.enemies=[e];g.walls=[];Object.assign(e,{x:480,y:270,cd:999,c5Form:form,c5Cycle:0});if(form===2)e.hp=Math.ceil(e.maxHp*.40);Object.assign(p,{x:620,y:340,inv:100});return {g,e,p};}
test('chapter VII gating, bounded HP, six rune set and deferred selected stage',()=>{
 assert.deepEqual(CHAPTER_SEVEN_STAGES.map(s=>s.number),[31,32,33,34,35]);assert.equal(Object.keys(C7_MOBS).length,15);
 assert(!stageAvailable({level:60,clears:{}},'cloudroad','normal'));
 assert(stageAvailable({level:60,clears:{seathrone:1,fenrir20:1}},'cloudroad','normal'));assert(!stageAvailable({level:60,clears:{seathrone:1,fenrir20:1}},'mirrorhall','normal'));
 for(const s of CHAPTER_SEVEN_STAGES){const {e}=make(s.id);assert.equal(e.maxHp,C7_BOSS_HP[s.id]);assert.equal(c5ElementFactor(s.id,e,'neutral'),1);assert(fs.existsSync('public/art/battle/world-floor-'+s.id+'.webp'));assert(chapterSixAssetWanted('chapter7-boss-'+s.number+(s.number===35?'a':''),s.id));}
 assert(deferredChapterSixAsset('chapter7-boss-35b'));assert(!chapterSixAssetWanted('chapter7-boss-35b','cloudroad'));
});
for(const [key,names] of Object.entries(C7_PATTERNS))for(let n=0;n<5;n++)test(key+' '+names[n]+' real cast and art',()=>{
 const stage=key==='skythrone2'?'skythrone':key,{g,e,p}=make(stage,key==='skythrone2'?2:1);chapter5Start(g,e,p,n);const frames=new Set();let active=false;
 for(let i=0;i<800;i++){const a=c5ActorArt(e,stage,null);assert(a.key.startsWith('chapter7-boss')||a.key==='chapter7-v3-parts');frames.add(a.frame);assert(Number.isFinite(a.frame));
 if(e.telegraph){active=true;for(const z of attackZones(e.telegraph))assert(Number.isFinite(z.radius)&&z.radius>0);}
 if(e.c5Shield||e.c5Dash||e.c5Rotate||e.c7Physical||e.c5Shots?.length||e.c5Visual)active=true;
 tick(g,1,1/60);if(i>40&&active&&!e.telegraph&&!e.c5Follow&&!e.c5Shield&&!e.c5Dash&&!e.c5Rotate&&!e.c7Physical&&!e.c5Visual&&!e.c5Shots?.length&&e.recovery>0)break;}
 assert(active);assert(frames.size>4);assert(Number.isFinite(p.hp));assert(C7_FX[names[n]]);
});
test('35 form at 40%, active effects cleared, both body forms distinct',()=>{const {g,e,p}=make('skythrone');chapter5Start(g,e,p,0);assert.equal(c5Floor(g.stage,e),8640);e.c7WardUsed=true;assert.equal(c5Floor(g.stage,e),4800);e.hp=4800;tick(g);assert.equal(e.c5Form,2);assert(e.c5Transform>0);assert(!e.telegraph);tick(g,40);assert.equal(c5ActorArt(e,g.stage,null).key,'chapter7-boss-35b');assert.equal(c5Floor(g.stage,e),2640);e.c7CoreUsed=true;assert.equal(c5Floor(g.stage,e),0);});
test('31/32 retained: prism destroy interrupts boss attack',()=>{
 const {g,e,p}=make('mirrorhall');chapter5Start(g,e,p,4);const prism=g.enemies.find(x=>x.c6Part==='prism');assert(prism);prism.hp=0;tick(g);assert(!e.telegraph);assert(e.recovery>0);
});
test('light/dark choice, ownership and native status preserve older progress and socket backup',()=>{
 const {g,p}=make('cloudroad');g.phase='won';g.wave=g.totalWaves;assert(awardElementRuneClear(g,p,CHAPTER_SEVEN_STAGES[0]));assert(runeChoicePending(p.profile,'light'));assert(!ownsWeaponRune(p.profile,'light'));g.stage='mirrorhall';assert(awardElementRuneClear(g,p,CHAPTER_SEVEN_STAGES[1]));
 g.camp=true;g.wave=0;assert(changeLoadout(g,p.id,{type:'elementRuneClaim',rune:'dark'}));assert(ownsWeaponRune(p.profile,'light'));assert(ownsWeaponRune(p.profile,'dark'));
 const a=parseBackup(makeBackup({warrior:p.profile})).profiles.warrior;assert(ownsWeaponRune(a,'light'));assert.equal(effectiveHitElement({...p,trialElementRune:'light'},'attack'),'light');assert.equal(effectiveHitElement({...p,job:'mage',trialElementRune:'dark'},'fire'),'fire');
});
test('all C7 impact stamps are contained within the actual damage geometry',()=>{
 for(const pattern of Object.values(C7_PATTERNS).flat())for(const z of [{x:480,y:320,radius:200},{x:480,y:320,radius:250,inner:90},{x:480,y:320,radius:650,shape:'strip',halfWidth:30,angle:1.4},{x:480,y:320,radius:250,shape:'sector',halfAngle:.8,angle:-1.2}]){
 for(const stamp of c7ImpactInk({...z,pattern,active:true},.5))for(const [dx,dy] of [[-.499,-.499],[.499,-.499],[.499,.499],[-.499,.499]]){
  assert(attackContains({x:stamp.x+dx*stamp.w*Math.cos(stamp.angle)-dy*stamp.h*Math.sin(stamp.angle),y:stamp.y+dx*stamp.w*Math.sin(stamp.angle)+dy*stamp.h*Math.cos(stamp.angle)},z),pattern);
 }}
});
for(const [kind,m] of Object.entries(C7_MOBS))test(kind+' real windup/contact/recovery and atlas cells',()=>{
 const {g,p,e}=make(CHAPTER_SEVEN_STAGES[m.stage-31].id);e.hp=0;const mob={id:'small',kind,x:470,y:270,hp:500,maxHp:500,cd:0,slow:0,armor:0,frozen:0,pattern:0};g.enemies=[mob];Object.assign(p,{x:530,y:270,inv:100});const seen=new Set();let ready=false,cast=false,recovery=false;
 for(let i=0;i<150;i++){const a=c5ActorArt(mob,g.stage,null);assert(a.key.startsWith('chapter7-mobs-'));seen.add(a.frame);ready||=!!mob.telegraph;cast||=!!mob.c5MobCast;recovery||=!!mob.c5Visual;tick(g);if(recovery)break;}
 assert(ready&&cast&&recovery);assert(seen.size>=5);
});

test('V2 moving eye travels, stays safe inside and actually damages outside',()=>{
 const {g,e,p}=make('cloudroad');chapter5Start(g,e,p,3);tick(g,34);assert.equal(e.c7Field.kind,'eye');
 const z=e.c7Field.current[0],x=z.x;assert(!attackContains({x:z.x,y:z.y},z));assert(attackContains({x:z.x+130,y:z.y},z));
 p.inv=0;Object.assign(p,{x:z.x-170,y:z.y});const hp=p.hp;tick(g,18);assert(e.c7Field.current[0].x!==x);assert(p.hp<hp);
});
test('31 retained: wind pushes within its cone',()=>{
 const a=make('cloudroad');Object.assign(a.p,{x:610,y:270,inv:0});chapter5Start(a.g,a.e,a.p,1);tick(a.g,18);const x=a.p.x;tick(a.g,8);assert(a.p.x>x);

});
test('V2 returned projectile follows planned bends, and revisits origin',()=>{
 const {g,e,p}=make('cloudroad');chapter5Start(g,e,p,2);tick(g,24);assert.equal(e.c5Shots.length,2);
 const a=e.c5Shots[0],origin=a.path[0];assert.equal(a.path.length,5);const before=a.x;tick(g,11);assert(a.x!==before);assert(a.pathIndex>0);assert.deepEqual(a.path.at(-1),origin);
});
test('V2 mirror trail uses recorded positions; breaking a clone cancels only its wave',()=>{
 const {g,e,p}=make('mirrorhall');for(let i=0;i<6;i++){p.x=350+25*i;p.y=230+i*18;tick(g,8);}chapter5Start(g,e,p,1);
 assert(attackZones(e.telegraph).some(z=>attackContains({x:375,y:248},z)));assert(!attackZones(e.telegraph).some(z=>attackContains({x:820,y:555},z)));
 delete e.telegraph;e.recovery=0;chapter5Start(g,e,p,2);const clones=g.enemies.filter(v=>v.c6Part==='mirror');assert.equal(clones.length,2);clones[0].hp=0;tick(g,34);assert.equal(e.telegraph?.c7Caster,clones[1].id);
});
function until(g,fn,max=400){for(let n=0;n<max;n++){if(fn())return;tick(g);}assert(fn(),'state not reached');}
function active(stage,i,form=1){const a=make(stage,form);chapter5Start(a.g,a.e,a.p,i);until(a.g,()=>!!a.e.c7Physical);return a;}
test('V3 parts have independent lazy loaded art, never loaded in 31/32',()=>{
 assert(fs.existsSync('public/art/battle/chapter7-v3-parts.webp'));
 assert(chapterSixAssetWanted('chapter7-v3-parts','clocktower'));assert(!chapterSixAssetWanted('chapter7-v3-parts','cloudroad'));assert(!chapterSixAssetWanted('chapter7-v3-parts','mirrorhall'));
});
test('V3 pendulum: high passes harmless, low pass has swept collision, then high harmless',()=>{
 const {g,e,p}=active('clocktower',0);tick(g,9);assert.equal(e.c7Physical.current.length,0);assert(e.c7Physical.objects.length);
 until(g,()=>e.c7Physical?.phase===1);assert(e.c7Physical.current.length);const z=e.c7Physical.current.at(-1);Object.assign(p,{x:z.x,y:z.y,inv:0});const hp=p.hp;tick(g,3);assert(p.hp<hp);
 until(g,()=>e.c7Physical?.phase===2);assert.equal(e.c7Physical.current.length,0);
});
test('V3 two crossing gears move on independent actual paths',()=>{
 const {g,e}=active('clocktower',1);tick(g,2);const x=e.c7Physical.objects.map(o=>o.x);assert.equal(x.length,2);tick(g,12);assert(e.c7Physical.objects.every((o,i)=>o.x>x[i]));assert.equal(e.c7Physical.current.length,4);
});
test('V3 arms are destructible; intact arm grabs only on hit',()=>{
 const {g,e,p}=make('clocktower');chapter5Start(g,e,p,2);const arms=g.enemies.filter(v=>v.c6Part==='v3arm');assert.equal(arms.length,2);arms[0].hp=0;
 until(g,()=>e.c7Physical);Object.assign(p,{x:arms[1].x,y:arms[1].y,inv:0});const dist=Math.hypot(p.x-e.x,p.y-e.y),hp=p.hp;until(g,()=>e.c7Physical?.hit1);assert(p.hp<hp);assert(Math.hypot(p.x-e.x,p.y-e.y)<dist);
});
test('V3 three gates close sequentially and initially leave a traversable gap',()=>{
 const {g,e}=make('clocktower');chapter5Start(g,e,g.players[0],3);const xs=[];
 for(let i=0;i<3;i++){until(g,()=>e.c7Physical?.part===i);tick(g,2);const q=e.c7Physical;xs.push(q.x);assert(!q.current.some(z=>attackContains({x:q.x,y:q.y},z)));}
 assert.equal(new Set(xs).size,3);
});
test('V3 clock core destruction interrupts active projectile burst',()=>{
 const {g,e}=active('clocktower',4);const core=g.enemies.find(v=>v.c6Part==='v3clockcore');assert(core);core.hp=0;tick(g);assert(!e.c7Physical);assert(e.recovery>=2.7);
});
test('V3 clap has different inward and outward paths and actual wing stamps',()=>{
 const {g,e}=active('skytemple',0);const first=e.c7Physical.paths;tick(g,2);assert(e.c7Physical.objects.every(o=>o.frame===4));
 until(g,()=>e.c7Physical?.part===1);assert.notDeepEqual(e.c7Physical.paths,first);
});
test('V3 feathers launch in sequence after real landing strike, not just circles',()=>{
 const {g,e}=active('skytemple',1);tick(g,2);assert.equal(e.c7Physical.objects.length,3);until(g,()=>e.c7Physical?.warnings.length>0);const old=e.c7Physical.warnings[0];until(g,()=>e.c7Physical?.current.length>0);assert(e.c7Physical.objects.some(o=>o.frame===5));assert(old.radius>0);
});
test('V3 angel travels along curved flight path and damages actual swept body',()=>{
 const {g,e}=active('skytemple',2);const o={x:e.x,y:e.y};tick(g,12);assert(Math.hypot(e.x-o.x,e.y-o.y)>30);assert(e.hopHeight>0);assert(e.c7Physical.current.length);
});
test('V3 cage six pillars, destroy any to open and stop attack',()=>{
 const {g,e}=active('skytemple',3);const p=g.enemies.filter(v=>v.c6Part==='v3cage');assert.equal(p.length,6);tick(g,2);assert.equal(e.c7Physical.current.length,6);p[2].hp=0;tick(g);assert(!e.c7Physical);assert(e.recovery>=2);assert(p.every(v=>v.hp===0));
});
test('V3 sweeping divine wing changes boss position and leaves side lanes',()=>{
 const {g,e}=active('skytemple',4);tick(g,13);const q=e.c7Physical;assert.equal(q.objects.length,2);tick(g,5);assert(q.current.length);assert(q.current.every(z=>!attackContains({x:e.x,y:40},z)));
});
test('V3 spear thrust then curved sweep, distinct actual path',()=>{
 const {g,e}=active('skythrone',0),first=e.c7Physical.paths[0];assert.equal(first.length,2);until(g,()=>e.c7Physical?.part===1);assert(e.c7Physical.paths[0].length>4);
});
test('V3 missed grab gives longer recovery; actual hit pulls player',()=>{
 const a=active('skythrone',1);Object.assign(a.p,{x:100,y:80,inv:0});until(a.g,()=>!a.e.c7Physical);assert(a.e.recovery>=1.6);
 const b=active('skythrone',1);const to=b.e.c7Physical.to;Object.assign(b.p,{x:to.x,y:to.y,inv:0});const hp=b.p.hp,dist=Math.hypot(b.p.x-b.e.x,b.p.y-b.e.y);until(b.g,()=>b.e.c7Physical?.didHit);assert(b.p.hp<hp);assert(Math.hypot(b.p.x-b.e.x,b.p.y-b.e.y)<dist);
});
test('V3 three chase slashes retarget independently',()=>{
 const {g,e,p}=active('skythrone',2);const a=e.c7Physical.paths[0].at(-1);p.x=280;p.y=490;until(g,()=>e.c7Physical?.part===1);assert.notDeepEqual(e.c7Physical.paths[0].at(-1),a);until(g,()=>e.c7Physical?.part===2);assert(e.c7Physical.moveBoss);
});
test('V3 lance flies to ground and boss runs to reclaim, no dangling prop',()=>{
 const {g,e}=active('skythrone',3);const q=e.c7Physical.throwTo;until(g,()=>e.c7Physical?.part===1);assert.deepEqual(e.v3Lance,q);until(g,()=>!e.c7Physical);assert(!e.v3Lance);assert(Math.hypot(e.x-q.x,e.y-q.y)<2);
});
test('V3 fissures extend in three successive outward stages',()=>{
 const {g,e}=active('skythrone',4);const first=e.c7Physical.points.map(p=>Math.hypot(p.x-e.x,p.y-e.y));until(g,()=>e.c7Physical?.part===2);assert(e.c7Physical.points.every((p,i)=>Math.hypot(p.x-e.x,p.y-e.y)>=first[i]));
});
test('V3 detached wings three pairs go and return, central body remains visible',()=>{
 const {g,e}=active('skythrone',0,2);tick(g,2);assert(e.c7Detached);assert.equal(e.c7Physical.objects.length,2);assert.equal(c5ActorArt(e,g.stage,null).key,'chapter7-v3-parts');until(g,()=>e.c7Physical?.part===2);until(g,()=>!e.c7Physical);assert(!e.c7Detached);
});
test('V3 giant palms alternate sides and each has a locked damage landing',()=>{
 const {g,e,p}=active('skythrone',1,2),side=e.c7Physical.side;Object.assign(p,{...e.c7Physical.to,inv:0});const hp=p.hp;until(g,()=>e.c7Physical?.didHit);assert(p.hp<hp);until(g,()=>e.c7Physical?.part===1);assert.notEqual(e.c7Physical.side,side);
});
test('V3 star core path reflects at actual map wall limits',()=>{
 const {g,e}=active('skythrone',2,2);const path=e.c7Physical.paths[0];assert(path.length>=4);for(const p of path.slice(1))assert([75,885].some(x=>Math.abs(p.x-x)<1)||[75,565].some(y=>Math.abs(p.y-y)<1));tick(g,8);assert(e.c7Physical.objects.some(o=>o.frame===12));assert(e.c7Physical.current.length);
});
test('V3 rocks nonoverlap, real temporary collision and owner cleanup',async()=>{
 const {v3ExpireWalls}=await import('./src/chapter-seven-v3.mjs'),{g,e,p}=make('skythrone',2);chapter5Start(g,e,p,3);const pts=e.v3RockPlan;assert.equal(pts.length,3);assert(pts.every((a,i)=>pts.slice(i+1).every(b=>Math.hypot(a.x-b.x,a.y-b.y)>188)));
 p.x=60;p.y=60;until(g,()=>g.walls.some(w=>w.c7RockOwner));const wall=g.walls.find(w=>w.c7RockOwner);assert.equal(wall.w,104);e.hp=0;v3ExpireWalls(g);assert(!g.walls.some(w=>w.c7RockOwner));
});
test('V3 separated wing/arm/core each attack only while alive; all broken opens boss',()=>{
 const {g,e}=active('skythrone',4,2);const parts=g.enemies.filter(v=>v.c6Part==='v3assembly');assert.equal(parts.length,3);assert(e.c7AssemblyPending);parts[0].hp=0;tick(g,5);assert.equal(e.c7Physical.warnings.length,0);
 parts[1].hp=0;parts[2].hp=0;tick(g);assert(!e.c7Physical);assert(!e.c7AssemblyPending);assert(e.recovery>=2.9);assert(!e.c7Detached);
});
