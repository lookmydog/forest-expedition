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
 for(let i=0;i<800;i++){const a=c5ActorArt(e,stage,null);assert(a.key.startsWith('chapter7-boss'));frames.add(a.frame);assert(Number.isFinite(a.frame));
 if(e.telegraph){active=true;for(const z of attackZones(e.telegraph))assert(Number.isFinite(z.radius)&&z.radius>0);}
 if(e.c5Shield||e.c5Dash||e.c5Rotate||e.c5Shots?.length||e.c5Visual)active=true;
 tick(g,1,1/60);if(i>40&&active&&!e.telegraph&&!e.c5Follow&&!e.c5Shield&&!e.c5Dash&&!e.c5Rotate&&!e.c5Visual&&!e.c5Shots?.length&&e.recovery>0)break;}
 assert(active);assert(frames.size>4);assert(Number.isFinite(p.hp));assert(C7_FX[names[n]]);
});
test('35 form at 40%, active effects cleared, both body forms distinct',()=>{const {g,e,p}=make('skythrone');chapter5Start(g,e,p,0);assert.equal(c5Floor(g.stage,e),8640);e.c7WardUsed=true;assert.equal(c5Floor(g.stage,e),4800);e.hp=4800;tick(g);assert.equal(e.c5Form,2);assert(e.c5Transform>0);assert(!e.telegraph);tick(g,40);assert.equal(c5ActorArt(e,g.stage,null).key,'chapter7-boss-35b');assert.equal(c5Floor(g.stage,e),2640);e.c7CoreUsed=true;assert.equal(c5Floor(g.stage,e),0);});
test('prism destroy interrupts boss attack; two cores can weaken and break armor',()=>{
 const {g,e,p}=make('mirrorhall');chapter5Start(g,e,p,4);const prism=g.enemies.find(x=>x.c6Part==='prism');assert(prism);prism.hp=0;tick(g);assert(!e.telegraph);assert(e.recovery>0);
 const a=make('skythrone',2);chapter5Start(a.g,a.e,a.p,3);const cores=a.g.enemies.filter(x=>x.c6Part==='core');assert.equal(cores.length,2);const hp=a.e.c5Shield.hp;cores[0].hp=0;tick(a.g);assert(a.e.c5Shield.hp<=Math.ceil(hp/2));cores[1].hp=0;tick(a.g);assert(!a.e.c5Shield);assert(a.e.recovery>=2.9);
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
test('V2 wind pushes within its cone; slow field clears when exiting',()=>{
 const a=make('cloudroad');Object.assign(a.p,{x:610,y:270,inv:0});chapter5Start(a.g,a.e,a.p,1);tick(a.g,18);const x=a.p.x;tick(a.g,8);assert(a.p.x>x);
 const b=make('clocktower');chapter5Start(b.g,b.e,b.p,1);b.p.inv=0;tick(b.g,24);assert(b.p.terrainSlow>0);b.p.x=100;tick(b.g,8);assert.equal(b.p.terrainSlow,0);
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
test('V2 moving wall preserves its gap and shadow protection widens behind pillar',()=>{
 const {g,e,p}=make('skytemple');chapter5Start(g,e,p,2);tick(g,27);const q=e.c7Field,x=q.current[0].x;assert(!q.current.some(z=>attackContains({x,y:q.gap},z)));assert(q.current.some(z=>attackContains({x,y:20},z)));tick(g,8);assert(q.current[0].x!==x);
 delete e.c7Field;delete e.telegraph;chapter5Start(g,e,p,4);const pillar=e.telegraph.c7Pillar,side=e.telegraph.c7Shadow.side,behind={x:pillar.x+side*250,y:pillar.y};
 assert(!attackZones(e.telegraph).some(z=>attackContains(behind,z)));assert(attackZones(e.telegraph).some(z=>attackContains({x:pillar.x-side*110,y:pillar.y},z)));
});
test('V2 directional guard blocks face only, triggers one warned counter',async()=>{
 const {c7GuardHit}=await import('./src/chapter-five-boss.mjs');const {g,e,p}=make('skythrone');
 Object.assign(p,{x:e.x+130,y:e.y,inv:0});chapter5Start(g,e,p,1);
 assert(!c7GuardHit(e,{x:e.x-80,y:e.y}));assert(c7GuardHit(e,p));assert(e.c7Guard.triggered);tick(g);
 assert.equal(e.telegraph.pattern,'格擋反擊');assert(e.telegraph.remaining>.7);assert(!e.c7Guard);
});
test('V2 feint never strikes and actual attack follows; three spear tracks',()=>{
 const {g,e,p}=make('skythrone');p.inv=0;chapter5Start(g,e,p,2);assert(e.telegraph.c7Harmless);const hp=p.hp;tick(g,15);assert.equal(p.hp,hp);tick(g,7);assert.equal(e.telegraph?.pattern,'真假蓄力斬');assert(!e.telegraph.c7Harmless);
 delete e.telegraph;delete e.c5Follow;chapter5Start(g,e,p,0);const parts=new Set();for(let i=0;i<110;i++){if(e.telegraph?.pattern==='天穹長槍')parts.add(e.telegraph.part);tick(g);}assert.deepEqual([...parts],[0,1,2]);
});
test('V2 wing lanes alternate; gravity reverses; final safe zones traverse left-centre-right',()=>{
 const {g,e,p}=make('skythrone',2);chapter5Start(g,e,p,0);const first=attackZones(e.telegraph).map(v=>v.x);tick(g,35);const second=attackZones(e.telegraph).map(v=>v.x);assert.notDeepEqual(first,second);
 delete e.telegraph;delete e.c5Follow;chapter5Start(g,e,p,2);p.inv=0;tick(g,21);const x=p.x;tick(g,10);assert(p.x>x);tick(g,34);const mid=p.x;tick(g,10);assert(p.x<mid);
 delete e.c7Field;delete e.telegraph;chapter5Start(g,e,p,4);const safe=[];for(let i=0;i<175;i++){if(e.telegraph?.pattern==='終焉天門'&&safe[e.telegraph.part]===undefined)safe[e.telegraph.part]=[180,480,780].find(x=>!attackZones(e.telegraph).some(z=>attackContains({x,y:320},z)));tick(g);}
 assert.equal(safe[1],480);assert.equal(safe[0]+safe[2],960);
});
