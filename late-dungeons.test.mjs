import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame,addPlayer,step,setInput,stageAvailable,freshProfile,sanitizeProfile,monsterCards} from './src/engine.mjs';
import {cardPowers} from './src/builds.mjs';
import {lateTelegraph,lateGround} from './src/late-dungeons.mjs';
import {makeBackup,parseBackup} from './src/save.mjs';
const tick=(g,n=1)=>{for(let i=0;i<n;i++)step(g,.05)};
const clear=g=>{g.enemies.forEach(e=>e.hp=0);tick(g)};
const enter=(g,p,gate)=>{Object.assign(p,{x:gate.x,y:gate.y});setInput(g,p.id,{});tick(g)};
const finalRoom=(stage,profile={level:24})=>{
 const g=createGame(stage,false,true,()=>.1),p=addPlayer(g,'p','warrior',profile);tick(g);clear(g);enter(g,p,g.portal);enter(g,p,g.portal);clear(g);enter(g,p,g.portal);assert.equal(g.wave,3);return {g,p,boss:g.enemies.find(e=>e.kind==='boss')};
};
test('two late stages extend original unlock path, rewards and save compatibility',()=>{
 const old=sanitizeProfile({level:20,clears:{shrine:1},cards:{shrine_boss:{rank:3,copies:0}}});
 assert(stageAvailable(old,'volcano'));assert(!stageAvailable(old,'castle'));assert(!stageAvailable(freshProfile(),'volcano'));
 const first=finalRoom('volcano',old);first.p.profile.cardPity.volcano_boss=2;
 clear(first.g);assert.equal(first.p.profile.clears.volcano,1);assert.equal(first.p.profile.cards.volcano_boss.rank,1);assert(stageAvailable(first.p.profile,'castle'));assert(stageAvailable(first.p.profile,'volcano',true));enter(first.g,first.p,first.g.portal);
 const next=finalRoom('castle',first.p.profile);next.p.profile.cardPity.castle_boss=2;clear(next.g);assert.equal(next.p.profile.clears.castle,1);assert.equal(next.p.profile.cards.castle_boss.rank,1);assert(stageAvailable(next.p.profile,'castle',true));enter(next.g,next.p,next.g.portal);assert.equal(next.g.phase,'won');
 const restored=parseBackup(makeBackup({warrior:next.p.profile},123)).profiles.warrior;
 assert.equal(restored.clears.shrine,1);assert.equal(restored.clears.castle,1);assert.equal(restored.cards.castle_boss.rank,1);assert.equal(restored.cards.shrine_boss.rank,3);
 for(const key of ['lava_lizard','ember','volcano_boss','haunted','mirror','castle_boss']){assert(monsterCards[key]);assert(cardPowers[key]);}
});
test('lava warning then real damaging pool; outside radius safe',()=>{
 const g=createGame('volcano',false,true,()=>.1),p=addPlayer(g,'p','warrior',{level:20});tick(g);g.walls=[];for(const e of g.enemies){e.frozen=999;e.cd=999;}
 g.terrain.next=.02;const hp=p.hp;tick(g);assert.equal(g.terrain.zones[0].kind,'熔岩地裂');assert.equal(p.hp,hp);g.terrain.zones[0].remaining=.02;tick(g);assert(p.hp<hp);assert.equal(g.hazards[0].kind,'lava');
 p.inv=0;const after=p.hp;tick(g,16);assert(p.hp<after);p.x=100;p.y=100;const safe=p.hp;tick(g,14);assert.equal(p.hp,safe);
});
test('volcano boss and castle boss announce differentiated safe areas and phase two',()=>{
 for(const stage of ['volcano','castle']){
  const {g,p,boss}=finalRoom(stage);g.walls=[];g.enemies=[boss];boss.x=480;boss.y=240;p.x=480;p.y=360;boss.cd=.01;g.terrain.next=999;
  tick(g);assert.equal(boss.telegraph.pattern,stage==='volcano'?'連環熔火彈':'幻王月刃');assert(boss.telegraph.remaining>1);const hp=p.hp;
  p.x=850;p.y=500;tick(g,23);assert.equal(p.hp,hp);
  delete boss.telegraph;boss.hp=Math.floor(boss.maxHp*.4);tick(g);assert(boss.phase2);assert(g.enemies.some(e=>e.kind===(stage==='volcano'?'ember':'mirror')));
 }
 const e={kind:'boss',x:500,y:300,hp:10,maxHp:100,pattern:2},target={x:350,y:320};
 const molten=lateTelegraph('volcano',e,target),mirror=lateTelegraph('castle',e,target);
 assert.equal(molten.pattern,'熾焰掃射');assert.equal(molten.shape,'sector');assert.equal(mirror.pattern,'幻鏡列陣');assert.equal(mirror.extra.length,2);
 assert.equal(lateGround('castle',target,false)[0].inner,44);
});
test('new fully starred burn card applies damage only when socketed and equipped',()=>{
 const g=createGame('volcano',false,true),p=addPlayer(g,'p','warrior',{level:20,inventory:[{id:'w',rarity:2,slot:'weapon'}],equipped:{weapon:'w'},cards:{volcano_boss:{rank:3,copies:0}},cardSlots:{weapon:'volcano_boss'}});
 tick(g);g.walls=[];const e=g.enemies[0];e.x=p.x;e.y=p.y-60;e.hp=e.maxHp=1000;e.frozen=999;
 setInput(g,p.id,{action:'attack',aimX:e.x,aimY:e.y});tick(g,5);assert.equal(e.dot,22);assert(p.procs.bleed>0);
});
