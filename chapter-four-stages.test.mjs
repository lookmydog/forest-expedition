import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame,addPlayer,step,setInput,stages,nextStoryStage,stageAvailable,freshProfile,monsterCards} from './src/engine.mjs';
import {CHAPTER_FOUR_STAGES,CHAPTER_FOUR_IDS} from './src/chapter-four.mjs';
import {C4_PATTERNS,chapter4Start,chapter4Hidden,chapter4ArmorHit,chapter4BossArt} from './src/chapter-four-boss.mjs';
import {attackContains,attackZones} from './src/attack-geometry.mjs';
import {iceCoverSafePoint} from './src/fenrir-ice-cover.mjs';
import {makeBackup,parseBackup} from './src/save.mjs';
const clears=Object.fromEntries(stages.map(s=>[s.id,1]));
const tick=(g,n=1)=>{for(let i=0;i<n;i++)step(g,.05);};
function fixture(id){const g=createGame(id,false,true,()=>.25,{advanced:true,difficulty:'normal'});g.totalWaves=1;const p=addPlayer(g,'solo','warrior',{level:60,clears});tick(g);const e=g.enemies.find(e=>e.kind==='boss');g.enemies=[e];g.walls=[];g.terrain=null;Object.assign(e,{x:480,y:220,cd:999,c4Cycle:0,hp:e.maxHp});Object.assign(p,{x:480,y:350});return {g,p,e};}
test('16–19 normal route has distinct mobs, one chest, one pre-boss heal, no legacy puzzles and save progression',()=>{
 let profile={...freshProfile(),level:52,clears:{rose:1}};
 for(const s of CHAPTER_FOUR_STAGES){assert(stageAvailable(profile,s.id,'normal'));const g=createGame(s.id,false,true,()=>.27,{advanced:true,difficulty:'normal',graph:true}),p=addPlayer(g,'solo','warrior',profile);tick(g);assert(g.combatFocus);assert.equal(g.terrain,null);
  assert(g.enemies.every(e=>e.hp>0));assert.equal(g.enemies.length,3);
  const clear=()=>{for(const e of g.enemies)e.hp=0;tick(g);assert.equal(g.phase,'passage');},go=id=>{const gate=g.graph.gates.find(x=>x.to===id);assert(gate,id);Object.assign(p,{x:gate.x,y:gate.y});tick(g);assert.equal(g.graph.current,id);};
  clear();go('hall');assert(g.chest);go('battle2');clear();go('bossRest');assert.equal(g.room.rest.reward,'spring');go('battle3');assert(g.enemies.find(e=>e.kind==='boss'));p.profile.cardPity[s.id+'_boss']=2;clear();assert(p.profile.clears[s.id]);assert(p.profile.cards[s.id+'_boss']);Object.assign(p,{x:g.portal.x,y:g.portal.y});tick(g);assert.equal(g.phase,'won');profile=p.profile;
 }
 assert.equal(stages.length,34);assert(!stageAvailable(freshProfile(),'frostwood','normal'));const out=parseBackup(makeBackup({warrior:profile})).profiles.warrior;assert(CHAPTER_FOUR_IDS.every(id=>out.clears[id]&&out.cards[id+'_boss']));
});
for(const [id,patterns] of Object.entries(C4_PATTERNS))for(const [i,pattern] of patterns.entries()){
 test(id+' '+pattern+' actual engine telegraph/contact/render motion',()=>{
  const {g,p,e}=fixture(id);p.inv=99;chapter4Start(g,e,p,i,()=>.3);assert.equal(e.c4Pattern,pattern);
  const seen=new Set(),effects=[];let inAction=false;
  for(let j=0;j<150;j++){const a=chapter4BossArt(e,id,false,{moving:e.walk>0,distance:j*2});assert(a.frame>=0&&a.frame<103);seen.add(a.frame);for(const f of g.fx)if(f.kind==='chapter4Strike')effects.push(f.pattern);if(e.telegraph||e.c4Armor||e.c4Dash||e.c4CoverPreparing)inAction=true;tick(g);for(const f of g.fx)if(f.kind==='chapter4Strike')effects.push(f.pattern);if(e.recovery>0&&!e.telegraph&&!e.c4Dash&&!e.c4Armor&&!e.c4CoverPreparing&&pattern!=='追風雪旋')break;}
  assert(inAction);assert(seen.size>1);assert(e.hp>0);
  if(pattern!=='追風雪旋')assert(effects.includes(pattern)||effects.includes('巨冰落墜'),pattern);
 });
}
test('scorpion two separate falling ice blocks deal damage; both sides preserve a true shelter before full-map sweep',()=>{
 for(const random of [()=>.1,()=>.9]){const {g,p,e}=fixture('glacier');chapter4Start(g,e,p,3,random);const b=e.iceCover.blocks;assert.equal(b.length,2);assert(Math.hypot(b[0].x-b[1].x,b[0].y-b[1].y)>b[0].radius+b[1].radius);Object.assign(p,{x:b[0].x,y:b[0].y});const hp=p.hp;tick(g,22);assert(p.hp<hp);while(!e.telegraph)tick(g);const safe=iceCoverSafePoint(e,p);assert(safe);assert(attackZones(e.telegraph).every(z=>!attackContains(safe,z)));Object.assign(p,safe);p.inv=0;const after=p.hp;tick(g,Math.ceil(e.telegraph.remaining/.05)+1);assert.equal(p.hp,after);assert(!e.iceCover);}
});
test('golem breakable shield absorbs real hit and grants fixed opening without inflating HP',()=>{
 const {g,p,e}=fixture('permafrost');chapter4Start(g,e,p,3);const hp=e.hp,pool=e.c4Armor.hp;Object.assign(p,{x:e.x,y:e.y+55});p.cooldowns.attack=0;setInput(g,p.id,{action:'attack',aimX:e.x,aimY:e.y});tick(g,12);assert.equal(e.hp,hp);assert(e.c4Armor.hp<pool);chapter4ArmorHit(e,e.c4Armor.hp);tick(g);assert(!e.c4Armor);assert(e.recovery>=2);assert.equal(e.hp,hp);
});
test('boss dash ends in a monotonic recovery rather than replaying the attack',()=>{
 for(const [stage,index] of [['frostwood',0],['blizzard',0]]){
  const {g,e,p}=fixture(stage);p.inv=99;chapter4Start(g,e,p,index);
  let active=false,frames=[];
  for(let i=0;i<180;i++){step(g,1/60);if(e.c4Dash)active=true;if(active&&(e.c4Dash||e.c4VisualRelease))frames.push(chapter4BossArt(e,stage).frame);if(active&&!e.c4Dash&&!e.c4VisualRelease)break;}
  assert(frames.length>20);assert(frames.every((f,i)=>i===0||f>=frames[i-1]));assert(frames.includes(38));
 }
});
test('owl descent tracks its locked warning continuously and strikes only at its original endpoint',()=>{
 const {g,e,p}=fixture('blizzard');Object.assign(p,{x:830,y:480});p.inv=99;chapter4Start(g,e,p,4);
 let maxStep=0,previous={x:e.x,y:e.y},last;
 while(e.telegraph){last={x:e.telegraph.x,y:e.telegraph.y};step(g,1/60);maxStep=Math.max(maxStep,Math.hypot(e.x-previous.x,e.y-previous.y));previous={x:e.x,y:e.y};}
 assert(maxStep<45,'no single-frame teleport: '+maxStep);assert(Math.hypot(e.x-last.x,e.y-last.y)<.01);assert(g.fx.some(f=>f.kind==='chapter4Strike'&&f.pattern==='蒼穹墜擊'));
});
test('both two-stage attacks show contact and recover before the second warning pose',()=>{
 for(const [stage,index] of [['blizzard',3],['permafrost',2]]){
  const {g,e,p}=fixture(stage);p.inv=99;chapter4Start(g,e,p,index);
  while(e.telegraph?.segment===0)step(g,1/60);
  const base=23+index*16;assert.equal(e.telegraph.segment,1);assert(e.c4VisualRelease);assert.equal(chapter4BossArt(e,stage).frame,base+9);
  for(let i=0;i<35;i++)step(g,1/60);
  assert(!e.c4VisualRelease);assert(e.telegraph?.segment===1);assert(chapter4BossArt(e,stage).frame<base+6);
 }
});
