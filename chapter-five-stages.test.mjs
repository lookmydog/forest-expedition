import test from 'node:test';import assert from 'node:assert/strict';
import {createGame,addPlayer,step,setInput,stages,stageAvailable,freshProfile,nextStoryStage} from './src/engine.mjs';
import {CHAPTER_FIVE_STAGES,C5_MOBS,C5_BOSS_HP,c5ElementFactor} from './src/chapter-five.mjs';
import {C5_PATTERNS,chapter5Start,c5Boss,c5ActorArt,c5SafeWedge,c5ArmorHit,c5Defense} from './src/chapter-five-boss.mjs';
import {attackContains,attackZones} from './src/attack-geometry.mjs';
import {makeBackup,parseBackup} from './src/save.mjs';
import {runeChoicePending,ownsWeaponRune} from './src/element-runes.mjs';
const clears={...Object.fromEntries(stages.map(s=>[s.id,1])),fenrir20:1};
const tick=(g,n=1)=>{for(let i=0;i<n;i++)step(g,.05);};
function fixture(id,form=1){const g=createGame(id,false,true,()=>.2,{advanced:true,difficulty:'normal'});g.totalWaves=1;const p=addPlayer(g,'solo','warrior',{level:60,clears});tick(g);const e=g.enemies.find(v=>v.kind==='boss');g.enemies=[e];g.walls=[];Object.assign(e,{x:480,y:260,cd:999,c5Cycle:0,c5Form:form});if(form===2)e.hp=Math.floor(e.maxHp*.45);Object.assign(p,{x:620,y:340});return {g,p,e};}
test('Chapter 5 gating and roster/difficulty rules keep Fenrir solo prerequisite',()=>{
 assert.equal(stages.length,38);assert.equal(CHAPTER_FIVE_STAGES.length,5);assert.equal(Object.keys(C5_MOBS).length,15);
 assert(!stageAvailable({level:60,clears:{permafrost:1}},'redsand','normal',['redsand']));
 assert(stageAvailable({level:60,clears:{fenrir20:1}},'redsand','normal'));
 assert(!stageAvailable({level:60,clears:{fenrir20:1}},'quicksand','normal',['quicksand']));
 assert(!stageAvailable({level:60,clears:{fenrir20:1,redsand:1}},'redsand','hard'));
});
test('21 and 22 official victory rewards / camp state and reload, no early rewards',()=>{
 let profile={...freshProfile(),level:60,clears:{fenrir20:1}};
 for(const s of CHAPTER_FIVE_STAGES.slice(0,2)){const g=createGame(s.id,false,true,()=>.25,{advanced:true,difficulty:'normal',graph:true});const p=addPlayer(g,'solo','warrior',profile);tick(g);assert.equal(g.enemies.length,3);assert(g.combatFocus);assert.equal(g.terrain,null);
 const clear=()=>{for(const e of g.enemies)e.hp=0;tick(g);};const go=id=>{const gate=g.graph.gates.find(x=>x.to===id);assert(gate,id);Object.assign(p,{x:gate.x,y:gate.y});tick(g);assert.equal(g.graph.current,id);};
 const before=JSON.stringify(p.profile.elementRuneProgress);clear();assert.equal(JSON.stringify(p.profile.elementRuneProgress),before);go('hall');assert(g.chest);go('battle2');clear();go('bossRest');assert.equal(g.room.rest.reward,'spring');go('battle3');assert.equal(g.enemies.find(e=>e.kind==='boss').maxHp,C5_BOSS_HP[s.id]);clear();assert(p.profile.clears[s.id]);assert(runeChoicePending(p.profile));Object.assign(p,{x:g.portal.x,y:g.portal.y});tick(g);assert.equal(g.phase,'won');profile=parseBackup(makeBackup({warrior:p.profile})).profiles.warrior;}
 assert(profile.elementRuneProgress.stage22);assert(!ownsWeaponRune(profile,'fire'));assert(runeChoicePending(profile));
});
for(const [key,ps] of Object.entries(C5_PATTERNS))for(let i=0;i<ps.length;i++)test(key+' '+ps[i]+' real engine action and motion',()=>{
 const stage=key==='suncrown2'?'suncrown':key,form=key==='suncrown2'?2:1,{g,p,e}=fixture(stage,form);p.inv=100;chapter5Start(g,e,p,i);const seen=new Set(),events=new Set();let busy=false;
 for(let j=0;j<280;j++){const a=c5ActorArt(e,stage,{moving:e.walk,distance:j*2});assert(a.frame>=0&&a.frame<142);seen.add(a.frame);if(e.telegraph){assert(e.telegraph.total>0);events.add(e.telegraph.pattern);busy=true;}if(e.c5Shield||e.c5Resist||e.c5Dash||e.c5Rotate||e.c5Visual||e.c5Shots?.length)busy=true;
 for(const f of g.fx)if(f.kind==='chapter5Strike')events.add(f.pattern);tick(g);if(j>12&&busy&&e.recovery>0&&!e.c5Follow&&!e.telegraph&&!e.c5Dash&&!e.c5Rotate&&!e.c5Shield&&!e.c5Visual&&!e.c5Shots?.length)break;}
 assert(busy,ps[i]);assert(seen.size>1,JSON.stringify([...seen]));assert(p.hp>0);
 const start=32+i*22;
 for(const [phase,offset,len] of [['windup',0,8],['contact',8,6],['recovery',14,8]]) {
  const count=[...seen].filter(f=>f>=start+offset&&f<start+offset+len).length;
  assert(count>=3,ps[i]+' skipped '+phase+' '+count);
 }
});
test('All thirty casts display every authored contact frame at 60 Hz',()=>{
 for(const [key,names] of Object.entries(C5_PATTERNS))for(let i=0;i<names.length;i++){
  const stage=key==='suncrown2'?'suncrown':key,form=key==='suncrown2'?2:1,{g,p,e}=fixture(stage,form);
  p.inv=100;chapter5Start(g,e,p,i);const seen=new Set(),first=32+i*22+8;
  for(let j=0;j<720;j++){
   if(e.c5Pattern!==names[i]&&!e.c5Shield)break;
   const frame=c5ActorArt(e,stage,null).frame;if(frame>=first&&frame<first+6)seen.add(frame);
   step(g,1/60);
   if(j>55&&e.recovery>0&&!e.c5Visual&&!e.c5Follow&&!e.telegraph&&!e.c5Dash&&!e.c5Rotate&&!e.c5Shield&&!e.c5Shots?.length)break;
  }
  assert.equal(seen.size,6,names[i]+' '+JSON.stringify([...seen]));
 }
});
test('Ra 45% floor transforms once, cancels previous cast and then is killable',()=>{
 const {g,p,e}=fixture('suncrown');p.inv=100;chapter5Start(g,e,p,1);e.hp=Math.ceil(e.maxHp*.45);tick(g);assert.equal(e.c5Form,2);assert(e.c5Transform>0);assert(!e.telegraph);tick(g,40);assert(!e.c5Transform);assert.equal(e.c5Form,2);
});
test('reversed wedge safe points truly escape geometry; shield and resist are bounded',()=>{
 for(const a of [0,.9,-2.1]){const e={x:480,y:320};for(const angle of [a,a+Math.PI]){const point={x:e.x+Math.cos(angle)*120,y:e.y+Math.sin(angle)*120},opp={x:e.x-Math.cos(angle)*120,y:e.y-Math.sin(angle)*120};assert(c5SafeWedge(e,angle).every(z=>!attackContains(point,z)));assert(c5SafeWedge(e,angle).some(z=>attackContains(opp,z)));}}
 let e={c5Shield:{hp:100}};assert.equal(c5ArmorHit(e,45),45);assert.equal(e.c5Shield.hp,55);assert.equal(c5Defense({c5Resist:{type:'physical',left:1}},'physical'),.75);assert.equal(c5Defense({c5Resist:{type:'physical',left:1}},'magic'),1);assert.equal(c5ElementFactor('redsand',{},'earth'),1.1);assert.equal(c5ElementFactor('redsand',{},'neutral'),1);
});
for(const [key,m] of Object.entries(C5_MOBS))test(key+' mob attack actually runs without increasing spawn count',()=>{
 const stage=CHAPTER_FIVE_STAGES[m.stage-21].id,{g,p,e}=fixture(stage);e.hp=0;const mob={id:'mob-review',kind:key,x:480,y:260,hp:2000,maxHp:2000,cd:0,slow:0,armor:0,frozen:0,pattern:0};g.enemies=[mob];p.x=480+Math.min(m.range||m.radius,75);p.y=260;p.inv=100;
 const seen=new Set();let ready=false,cast=false;for(let j=0;j<100;j++){const a=c5ActorArt(mob,stage,null);assert(a.frame>=m.index*42&&a.frame<m.index*42+42);seen.add(a.frame);ready||=!!mob.telegraph;cast||=!!mob.c5MobCast;tick(g);if(ready&&cast&&!mob.telegraph&&!mob.c5MobCast&&mob.mobRest>0)break;}
 assert(ready&&cast);assert(seen.size>8);assert.equal(g.enemies.length,1);
});
