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
