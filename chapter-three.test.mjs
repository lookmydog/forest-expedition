import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createGame,addPlayer,step,setInput,stageAvailable,nextStoryStage,continueStory,monsterCards,stages,freshProfile,sanitizeProfile} from './src/engine.mjs';
import {CHAPTER_THREE_STAGES,CHAPTER_THREE_CARDS} from './src/chapter-three.mjs';
import {cardPowers} from './src/builds.mjs';
import {lateGround,lateTelegraph,rangedMonster,armoredMonster,leapingMonster} from './src/late-dungeons.mjs';
import {stageChapters} from './src/stage-chapters.mjs';
import {makeBackup,parseBackup} from './src/save.mjs';
import {enemyArt} from './src/vfx.mjs';
import {RUSH_ROUNDS} from './src/advanced-expedition.mjs';
const tick=(g,n=1)=>{for(let i=0;i<n;i++)step(g,.05)};
const previous=Object.fromEntries(stages.map(s=>[s.id,1]));
function entry(stage,difficulty='normal',graph=false){
 const profile={...freshProfile(),level:50,clears:{...previous,...Object.fromEntries(stages.map(s=>[s.id+':hard',1]))}};
 const g=createGame(stage,false,true,()=>.01,{advanced:true,difficulty,graph}),p=addPlayer(g,'p','mage',profile);tick(g);g.discoveryPlan=null;return {g,p};
}
function bossRoom(stage){
 const {g,p}=entry(stage);g.wave=g.totalWaves;g.walls=[];g.terrain=null;
 const b={id:'boss',kind:'boss',x:480,y:265,hp:470,maxHp:1000,cd:999,slow:0,armor:0,frozen:0,pattern:0,phase2:false,phase3:false};
 g.enemies=[b];p.x=480;p.y=390;return {g,p,b};
}
function navigate(g,p,id){const gate=g.graph.gates.find(x=>x.to===id);assert(gate,id);Object.assign(p,{x:gate.x,y:gate.y});setInput(g,p.id,{});tick(g);assert.equal(g.graph.current,id);}
const clear=(g)=>{g.enemies.forEach(e=>e.hp=0);tick(g);};
test('third chapter is exactly stage 11–15, sequential and old ten-boss challenge intact',()=>{
 assert.equal(stages.length,38);assert.deepEqual(stages.slice(11,15).map(s=>s.id),['toxin','pollen','roots','rose']);
 const profile=freshProfile();profile.clears.bloom=1;
 assert(stageAvailable(profile,'toxin','normal'));assert(!stageAvailable(profile,'pollen','normal'));
 const chapter=stageChapters(stages,profile,'toxin',stageAvailable)[2];assert.equal(chapter.first,11);assert.equal(chapter.last,15);assert.equal(chapter.entries.length,5);assert.equal(RUSH_ROUNDS,10);
});
test('actual graph clears and victory gates across all four stages, cards, XP, rewards and save',()=>{
 let carried={...freshProfile(),level:50,clears:{bloom:1}};
 for(const [i,s] of CHAPTER_THREE_STAGES.entries()){
  const g=createGame(s.id,false,true,()=>.01,{advanced:true,difficulty:'normal',graph:true}),p=addPlayer(g,'p','mage',carried);
  tick(g);g.discoveryPlan=null;assert(g.enemies.every(e=>Number.isFinite(e.hp)&&e.hp>0));const before=p.profile.xp;clear(g);
  assert(p.profile.xp>before||p.profile.level>50);navigate(g,p,'hall');navigate(g,p,'battle2');clear(g);navigate(g,p,'battle3');assert(g.enemies.every(e=>Number.isFinite(e.hp)&&e.hp>0));p.profile.cardPity[s.id+'_boss']=2;clear(g);
  assert.equal(p.profile.clears[s.id],1);assert.equal(p.profile.cards[s.id+'_boss'].rank,1);assert(p.profile.materials>=120);
  Object.assign(p,{x:g.portal.x,y:g.portal.y});tick(g);assert.equal(g.phase,'won');
  const next=nextStoryStage(g,p);if(i<3){assert.equal(next.stage.id,CHAPTER_THREE_STAGES[i+1].id);assert.equal(next.difficulty,'normal');assert.equal(continueStory(g,'p').stage,next.stage.id);}else assert.equal(next.stage.id,'frostwood');
  carried=p.profile;
 }
 const saved=parseBackup(makeBackup({mage:carried},123)).profiles.mage;
 for(const s of CHAPTER_THREE_STAGES){assert.equal(saved.clears[s.id],1);assert(saved.cards[s.id+'_boss']);}
});
test('all late-wave monster roles, telegraphs, maps, card effects and art are available',()=>{
 const specs=[['toxin','poisoncap','venom_moth','毒花蛇吐息'],['pollen','amber_beetle','pollen_priest','蜜晶碎爆'],['roots','root_wolf','seed_wisp','根脈束縛'],['rose','rose_knight','orchid_wisp','花龍殞落']];
 for(const [stage,a,b,pattern] of specs){
  const target={x:480,y:350},e={kind:'boss',pattern:1,hp:400,maxHp:1000,x:480,y:240};
  assert.equal(lateTelegraph(stage,e,target).pattern,pattern);assert.equal(lateGround(stage,target,true).length,2);
  for(const k of [a,b,stage+'_boss']){assert(monsterCards[k]);assert(cardPowers[k]);const bytes=readFileSync(new URL('./public/art/battle/'+k+'.webp',import.meta.url));assert.equal(bytes.toString('ascii',8,12),'WEBP');assert(bytes.length>1000);}
  const floor=readFileSync(new URL('./public/art/battle/floor-'+stage+'.webp',import.meta.url));assert.equal(floor.toString('ascii',8,12),'WEBP');
  assert(lateTelegraph(stage,{...e,kind:a},target));assert(lateTelegraph(stage,{...e,kind:b},target));
 }
 assert.equal(Object.keys(CHAPTER_THREE_CARDS).length,12);assert(rangedMonster('pollen_priest'));assert(armoredMonster('rose_knight'));assert(leapingMonster('root_wolf'));
 assert.equal(enemyArt('毒花蛇吐息','boss'),'enemyPoison');assert.equal(enemyArt('根脈束縛','boss'),'enemyChain');
});
test('toxin ground and venom attack leave real damage over time; root ground slows',()=>{
 const {g,p,b}=bossRoom('toxin');b.hp=900;b.phase2=false;b.cd=999;g.terrain={next:999,zones:[{x:p.x,y:p.y,radius:80,remaining:.01,kind:'毒瘴湧泉'}]};
 const hp=p.hp;tick(g);assert(p.hp<hp);assert(g.hazards.some(h=>h.kind==='poison'));const prev=p.hp;p.inv=0;tick(g,20);assert(p.hp<prev);
 const r=bossRoom('roots');r.b.hp=900;r.g.terrain={next:999,zones:[{x:r.p.x,y:r.p.y,radius:80,remaining:.01,kind:'深根束縛'}]};tick(r.g);assert(r.p.terrainSlow>0);
});
test('pollen normal guarantees a healer; boss channel fails to heal if cores destroyed; failure heals only once',()=>{
 const {g}=entry('pollen');assert(g.enemies.some(e=>e.kind==='pollen_priest'&&e.tactic==='healer'));
 const success=bossRoom('pollen');tick(success.g);assert.equal(success.b.ritual.type,'channel');assert(success.b.ritual.heal);assert.equal(success.g.enemies.filter(e=>e.ritualAnchor).length,2);
 success.g.enemies.filter(e=>e.ritualAnchor).forEach(e=>e.hp=0);tick(success.g);assert(!success.b.ritual);assert.equal(success.b.hp,470);
 const failed=bossRoom('pollen');tick(failed.g);tick(failed.g,122);assert(!failed.b.ritual);assert.equal(failed.b.hp,570);tick(failed.g,20);assert.equal(failed.b.hp,570);
});
test('roots regular phase shield and rose three phases on normal are mandatory and can be interrupted',()=>{
 const root=bossRoom('roots');tick(root.g);assert.equal(root.b.ritual.type,'shield');root.g.enemies.filter(e=>e.ritualAnchor).forEach(e=>e.hp=0);tick(root.g);assert(!root.b.ritual);
 const {g,p,b}=bossRoom('rose');tick(g);assert.equal(b.ritual.type,'shield');g.enemies.filter(e=>e.ritualAnchor).forEach(e=>e.hp=0);tick(g);assert(!b.ritual);
 b.hp=215;tick(g);assert(b.phase3);assert.equal(b.ritual.type,'channel');assert(!b.ritual.heal);
 g.enemies.filter(e=>e.ritualAnchor).forEach(e=>e.hp=0);tick(g);assert(!b.ritual);
 b.hp=0;tick(g);assert.equal(p.profile.clears.rose,2);assert(g.portal.kind==='victory');
});
test('hard continuation retains difficulty, old save unchanged',()=>{
 const {g,p}=entry('toxin','hard');g.phase='won';p.profile.clears['toxin:hard']=1;
 assert.equal(nextStoryStage(g,p).stage.id,'pollen');assert.equal(continueStory(g,'p').difficulty,'hard');
 const old=sanitizeProfile({level:60,clears:{bloom:1,astral:2},flowerUnlocked:true},'flower');assert.equal(old.level,60);assert.equal(old.clears.astral,2);assert(old.flowerUnlocked);assert(!old.clears.rose);
});
