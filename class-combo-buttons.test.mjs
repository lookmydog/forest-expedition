import test from 'node:test';
import assert from 'node:assert/strict';
import {createTrainingGame} from './src/training-room.mjs';
import {freshProfile,step,setInput} from './src/engine.mjs';
import {kitLoadout,kitSetTrial} from './src/class-kits.mjs';
import {classComboHints} from './src/class-combo-buttons.mjs';
import {CLASS_COMBO_ART} from './src/class-combo-art.mjs';
import {effectArt,effectPose,fxFrame,playerFxLayout} from './src/vfx.mjs';
import {addMoonMarks} from './src/moon-marks.mjs';
import {readFileSync} from 'node:fs';

const dt=.05;
const advance=(g,s=.2)=>{for(let i=0;i<Math.round(s/dt);i++)step(g,dt)};
function arena(job,slots,talents={},dist=75){
 const profile={...freshProfile(),level:60,points:59,clears:{forest:1,marsh:1,ruins:1,temple:1}};
 const g=createTrainingGame(job,'dummy',profile,slots),p=g.players[0],e=g.enemies[0];
 p.talentsEnabled=true;p.profile.talents=talents;p.x=480;p.y=450;
 Object.assign(e,{x:480,y:450-dist,hp:1e5,maxHp:1e5,frozen:999,cd:999});g.enemies=[e];
 return {g,p,e};
}
function cast(g,p,kind,point,wait=.2){
 const i=kitLoadout(p).indexOf(kind);assert(i>=0,kind);
 setInput(g,p.id,{action:i?'skill'+i:'skill',aimX:point.x,aimY:point.y});step(g,dt);setInput(g,p.id,{});advance(g,wait);
}
const hints=(p,g)=>classComboHints(p,g);
const emitted=(g,k)=>assert(g.fx.some(f=>f.kind===k),'missing FX '+k);
test('archer actual focus then long-range sniper produces star, close enemy and expiry do not qualify',()=>{
 const {g,p,e}=arena('archer',['eagleFocus','snipe','rain','triple'],{a_kit_star:1},320);
 assert(!hints(p,g).snipe);cast(g,p,'eagleFocus',e);
 assert.equal(hints(p,g).snipe?.key,'archerStar');e.y=p.y-100;assert(!hints(p,g).snipe);e.y=p.y-320;
 cast(g,p,'snipe',e);emitted(g,'archerStar');assert(!hints(p,g).snipe);
});
test('archer actual backshot, wind hit, and triple consume follow-up; casting wind into empty space does not qualify',()=>{
 const {g,p,e}=arena('archer',['backshot','windPierce','triple','rain'],{a_kit_chase:1},125);
 cast(g,p,'backshot',e,.4);assert.equal(hints(p,g).windPierce?.key,'archerChase');assert(!hints(p,g).triple);
 cast(g,p,'windPierce',e);assert.equal(hints(p,g).triple?.key,'archerChase');
 cast(g,p,'triple',e,.5);emitted(g,'archerChase');assert(!hints(p,g).triple);
});
test('archer real trap marks, thorn arrow pulse and rain hit transition; foreign trap never qualifies',()=>{
 const {g,p,e}=arena('archer',['trap','thornVolley','rain','snipe'],{a_kit_rain:1},40);
 cast(g,p,'trap',e,.3);assert.equal(hints(p,g).thornVolley?.key,'archerBriar');
 cast(g,p,'thornVolley',e,.3);assert.equal(hints(p,g).rain?.key,'archerBriar');assert(!hints(p,g).thornVolley);
 cast(g,p,'rain',e,.5);emitted(g,'archerBriar');assert(!hints(p,g).rain);
 e.kitMarks={foreign:{trap:g.time+4,thornRain:g.time+4}};assert(!hints(p,g).rain);assert(!hints(p,g).thornVolley);
});
test('fox tail actual hit, personal mark, ignition and release-based nine-tail variant',()=>{
 const a=arena('fox',['foxTail','foxSoul','foxRelease','foxDouble'],{f_kit_flame:1});
 cast(a.g,a.p,'foxTail',a.e);assert.equal(hints(a.p,a.g).foxSoul?.key,'foxIgnite');
 cast(a.g,a.p,'foxSoul',a.e);emitted(a.g,'foxIgnite');assert(!hints(a.p,a.g).foxSoul);
 const b=arena('fox',['foxTail','foxSoul','foxRelease','foxDouble'],{f_kit_flame:1});
 b.p.foxPower=100;cast(b.g,b.p,'foxRelease',b.p);cast(b.g,b.p,'foxTail',b.e);
 assert.equal(hints(b.p,b.g).foxSoul?.key,'foxNine');cast(b.g,b.p,'foxSoul',b.e);emitted(b.g,'foxNine');
});
test('fox double dance requires real tail contact during a fold and actual return',()=>{
 const {g,p,e}=arena('fox',['foxDouble','foxClone','foxTail','foxSoul'],{f_kit_dance:1,f_kit_mirror:1},155);
 p.foxPower=100;cast(g,p,'foxDouble',e);assert.equal(hints(p,g).foxClone?.key,'foxDuet');assert(!hints(p,g).foxTail);
 cast(g,p,'foxClone',e,.4);assert.equal(hints(p,g).foxTail?.key,'foxDuet');cast(g,p,'foxTail',e);assert.equal(hints(p,g).foxClone?.key,'foxDuet');
 cast(g,p,'foxClone',e,.3);emitted(g,'foxDuet');assert(!p.foxFold);
});
test('cat real twin marks are per owner; reaping consumes and triggers art',()=>{
 const {g,p,e}=arena('cat',['moonTwin','moonReap','moonBlade','moonBurst'],{c_kit_soul:1},60);
 cast(g,p,'moonTwin',e);assert.equal(hints(p,g).moonReap?.key,'catReap');assert.match(hints(p,g).moonReap.name,/殘月斷魂/);
 cast(g,p,'moonReap',e);emitted(g,'catReap');assert(!hints(p,g).moonReap);
 addMoonMarks(e,{id:'foreign',classKit:true},3,3);assert(!hints(p,g).moonReap);
});
test('cat moon step hit, twin hit and return: actual timed windows, independent of player pose',()=>{
 const {g,p,e}=arena('cat',['moonStep','moonTwin','moonReturn','moonBlade'],{c_kit_slash:1},70);
 cast(g,p,'moonStep',e,.45);assert.equal(hints(p,g).moonTwin?.key,'catChase');assert(!hints(p,g).moonReturn);
 e.x=p.x;e.y=p.y-60;cast(g,p,'moonTwin',e);assert.equal(hints(p,g).moonReturn?.key,'catChase');
 cast(g,p,'moonReturn',e);emitted(g,'catChase');assert(!hints(p,g).moonReturn);
});
test('cat veil + own field + own mark triggers twin-moon guard and removes mark opportunity',()=>{
 const {g,p,e}=arena('cat',['moonTwin','moonField','moonVeil','moonBurst'],{c_kit_moon:1},65);
 cast(g,p,'moonTwin',e);cast(g,p,'moonVeil',p);assert.equal(hints(p,g).moonField?.key,'catWard');cast(g,p,'moonField',p);
 assert.equal(hints(p,g).moonBurst?.key,'catWard');p.x+=400;assert(!hints(p,g).moonBurst);p.x-=400;
 cast(g,p,'moonBurst',e);emitted(g,'catWard');assert(!hints(p,g).moonBurst);
});
test('flower seed and vine must really land before capstone flower explosion; consumed zone clears readiness',()=>{
 const {g,p,e}=arena('flower',['vineBolt','thornSeed','spiritBloom','bloomBurst'],{b_kit_boom:1},75);
 cast(g,p,'vineBolt',e,.3);cast(g,p,'thornSeed',e,.3);
 assert.equal(hints(p,g).spiritBloom?.key,'flowerThorn');cast(g,p,'spiritBloom',e);
 emitted(g,'flowerThorn');emitted(g,'flowerSeed');assert(!hints(p,g).spiritBloom);
});
test('flower dew requires actual cleanse and real missing HP for life; garden requires field and ward',()=>{
 const a=arena('flower',['pureDew','healBloom','springWard','bloomField'],{b_kit_life:1});
 a.p.hp=1;a.p.cleansePoison=2;cast(a.g,a.p,'pureDew',a.p);assert.equal(hints(a.p,a.g).healBloom?.key,'flowerLife');
 cast(a.g,a.p,'healBloom',a.p);emitted(a.g,'flowerLife');assert(!hints(a.p,a.g).healBloom);
 const b=arena('flower',['bloomField','springWard','spiritBloom','thornSeed'],{b_kit_garden:1});
 cast(b.g,b.p,'bloomField',b.p);assert.equal(hints(b.p,b.g).springWard?.key,'flowerGarden');cast(b.g,b.p,'springWard',b.p);
 assert.equal(hints(b.p,b.g).spiritBloom?.key,'flowerGarden');cast(b.g,b.p,'spiritBloom',b.p);emitted(b.g,'flowerGarden');assert(!hints(b.p,b.g).spiritBloom);
});
test('summoner actual personal dream mark and pet hit; living wolf command + burst yields pack art',()=>{
 const {g,p,e}=arena('summoner',['summonWolf','summonBird','dreamBurst','dreamDeploy'],{s_kit_pack:1},65);
 setInput(g,p.id,{action:'attack',aimX:e.x,aimY:e.y});advance(g,.35);setInput(g,p.id,{});
 assert.equal(p.summonTarget,e.id);cast(g,p,'summonWolf',e,.6);const wolf=p.summons.find(s=>s.summonKind==='summonWolf');assert(wolf);
 advance(g,.8);assert.equal(hints(p,g).dreamBurst?.key,'dreamMark');
 // Existing command must obey its real cooldown; refresh the dream mark.
 advance(g,2.8);setInput(g,p.id,{action:'attack',aimX:e.x,aimY:e.y});advance(g,.4);setInput(g,p.id,{});
 assert.equal(hints(p,g).summonWolf?.key,'dreamPack');cast(g,p,'summonWolf',e,1.0);
 assert.equal(hints(p,g).dreamBurst?.key,'dreamPack');cast(g,p,'dreamBurst',e);emitted(g,'dreamPack');assert(!hints(p,g).dreamBurst);
});
test('summoner bird and forest windows tied to existing successful command and actual pet, not unrelated player',()=>{
 const a=arena('summoner',['summonBird','dreamSwap','dreamBurst','summonWolf'],{s_kit_star:1});
 cast(a.g,a.p,'summonBird',a.e,.5);const bird=a.p.summons[0];advance(a.g,4.9);cast(a.g,a.p,'dreamSwap',bird);
 assert.equal(hints(a.p,a.g).summonBird?.key,'dreamStar');assert(!hints(a.p,a.g).dreamBurst);
 cast(a.g,a.p,'summonBird',a.e,1.2);
 assert.equal(hints(a.p,a.g).dreamBurst?.key,'dreamStar');cast(a.g,a.p,'dreamBurst',a.e);emitted(a.g,'dreamStar');
 const b=arena('summoner',['summonGolem','dreamDeploy','dreamProtect','dreamBurst'],{s_kit_forest:1});cast(b.g,b.p,'summonGolem',b.e,.3);const tree=b.p.summons[0];advance(b.g,6);cast(b.g,b.p,'dreamDeploy',tree,.3);
 assert.equal(hints(b.p,b.g).summonGolem?.key,'dreamForest');cast(b.g,b.p,'summonGolem',b.e,1.5);
 assert.equal(hints(b.p,b.g).dreamProtect?.key,'dreamForest');cast(b.g,b.p,'dreamProtect',tree);
 b.e.trainingDummy=false;b.e.frozen=0;b.e.telegraph={remaining:.01,total:.5,x:b.p.x,y:b.p.y,radius:45,pattern:'突襲'};b.p.inv=0;advance(b.g,.1);emitted(b.g,'dreamForest');
});
test('read-only and valid target gating for all jobs; no stale cross-room, dead, disabled or foreign mark',()=>{
 const {g,p,e}=arena('fox',['foxTail','foxSoul','foxRelease','foxDouble']);cast(g,p,'foxTail',e);
 const before=JSON.stringify(g);assert(hints(p,g).foxSoul);assert.equal(JSON.stringify(g),before);
 e.hp=0;assert(!hints(p,g).foxSoul);e.hp=1e5;e.ritual={};assert(!hints(p,g).foxSoul);delete e.ritual;e.ritualAnchor=true;assert(!hints(p,g).foxSoul);delete e.ritualAnchor;
 e.kitMarks={other:{foxTail:g.time+4}};assert(!hints(p,g).foxSoul);e.kitMarks={[p.id]:{foxTail:g.time+4}};g.walls=[{x:430,y:410,w:120,h:10}];assert(!hints(p,g).foxSoul);
 g.walls=[];assert(hints(p,g).foxSoul);kitSetTrial(p,['foxTail','foxCharm','foxRelease','foxDouble']);assert(!hints(p,g).foxSoul);g.phase='passage';assert.deepEqual(hints(p,g),{});
});
test('all 19 dedicated derived effect rows contain four distinct addressable frames, proper assets and target-centered geometry',()=>{
 const keys=CLASS_COMBO_ART.flat();assert.equal(keys.length,19);
 for(const k of keys){const art=effectArt({kind:k});assert.equal(art,k+'A');const poses=[0,.26,.51,.76].map(t=>effectPose(art,t));assert.equal(new Set(poses.map(p=>p.key)).size,4);assert(poses.every(p=>p.frame?.atlas>=24));assert(fxFrame(art));const l=playerFxLayout({kind:k,x:100,y:200,radius:50});assert.equal(l.x,100);if(CLASS_COMBO_ART[0].includes(k)){assert.equal(l.y,182);assert(l.size<=180);}else{assert(l.y>=200&&l.y<=205);assert(l.size<=124);}}
 for(let i=24;i<=28;i++){const b=readFileSync(new URL('./public/art/battle/vfx-'+i+'.webp',import.meta.url));assert(b.length<180000);assert.equal(b.toString('ascii',8,12),'WEBP');}
});
test('real mark expires and restores the skill; cast and cooldown are unaffected by a HUD read',()=>{
 const {g,p,e}=arena('fox',['foxTail','foxSoul','foxRelease','foxDouble']);cast(g,p,'foxTail',e);
 const ready=hints(p,g).foxSoul;assert(ready&&ready.seconds>0);const mp=p.mp,cd=p.cooldowns.skill1;
 hints(p,g);assert.equal(p.mp,mp);assert.equal(p.cooldowns.skill1,cd);
 advance(g,4.1);assert(!hints(p,g).foxSoul);
});
test('fox release with a living double and talent emits actual empowerment, cannot extend its life',()=>{
 const {g,p,e}=arena('fox',['foxDouble','foxRelease','foxTail','foxSoul'],{f_kit_moon:1},80);
 p.foxPower=100;cast(g,p,'foxDouble',e);p.foxPower=100;assert.equal(hints(p,g).foxRelease?.name,'九尾映月');
 const ttl=p.foxDouble.ttl;cast(g,p,'foxRelease',e);emitted(g,'foxAwaken');assert(p.foxDouble.ttl<ttl);assert(!hints(p,g).foxRelease);
});
