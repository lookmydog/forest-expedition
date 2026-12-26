import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame,addPlayer,step,setInput,stageAvailable,freshProfile,sanitizeProfile,monsterCards,stages} from './src/engine.mjs';
import {cardPowers} from './src/builds.mjs';
import {lateTelegraph,lateGround} from './src/late-dungeons.mjs';
import {endgameAvailable,RUSH_ROUNDS,endgameRound} from './src/advanced-expedition.mjs';
import {makeBackup,parseBackup} from './src/save.mjs';
import {enemyArt} from './src/vfx.mjs';
import {readFileSync} from 'node:fs';
const tick=(g,n=1)=>{for(let i=0;i<n;i++)step(g,.05)};
const clear=g=>{g.enemies.forEach(e=>e.hp=0);tick(g)};
const at=(g,p)=>{const gate=g.portal;assert(gate);Object.assign(p,{x:gate.x,y:gate.y});setInput(g,p.id,{});tick(g)};
function enter(stage,profile){
 const g=createGame(stage,false,true,()=>.1,{advanced:true}),p=addPlayer(g,'p','warrior',profile);tick(g);g.discoveryPlan=null;
 assert(g.enemies.every(e=>Number.isFinite(e.hp)&&e.hp>0));clear(g);at(g,p);at(g,p);clear(g);at(g,p);assert.equal(g.wave,3);return {g,p};
}
test('stage eight unlocks nine, ten finishes chapter two and unlocks advanced challenges only then',()=>{
 const old=sanitizeProfile({...freshProfile(),level:30,clears:{moonprison:1},catUnlocked:true,cards:{moonprison_boss:{rank:3,copies:0}}},'warrior');
 assert(stageAvailable(old,'frost'));assert(!stageAvailable(old,'astral'));assert(!endgameAvailable(old));
 const ninth=enter('frost',old);ninth.p.profile.cardPity.frost_boss=2;
 clear(ninth.g);assert.equal(ninth.p.profile.clears.frost,1);assert.equal(ninth.p.profile.cards.frost_boss.rank,1);assert(stageAvailable(ninth.p.profile,'astral'));assert(!endgameAvailable(ninth.p.profile));at(ninth.g,ninth.p);
 const tenth=enter('astral',ninth.p.profile);tenth.p.profile.cardPity.astral_boss=2;
 clear(tenth.g);assert.equal(tenth.p.profile.clears.astral,1);assert.equal(tenth.p.profile.cards.astral_boss.rank,1);assert(endgameAvailable(tenth.p.profile));assert(!tenth.p.newUnlocks.cat);at(tenth.g,tenth.p);assert.equal(tenth.g.phase,'won');
 const restored=parseBackup(makeBackup({warrior:tenth.p.profile},123)).profiles.warrior;
 assert.equal(restored.clears.moonprison,1);assert.equal(restored.cards.moonprison_boss.rank,3);assert.equal(restored.clears.frost,1);assert.equal(restored.clears.astral,1);assert(endgameAvailable(restored));
});
test('distinct late-stage monster attacks, real status damage, appropriate visual route',()=>{
 const {g,p}=enter('frost',{level:30,clears:{moonprison:1}});g.walls=[];g.terrain.next=999;
 const boss=g.enemies.find(e=>e.kind==='boss');g.enemies=[boss];boss.x=480;boss.y=240;p.x=480;p.y=365;boss.cd=.01;tick(g);
 assert.equal(boss.telegraph.pattern,'寒霧扇息');assert.equal(enemyArt(boss.telegraph.pattern,'boss'), 'frostBearMistA');
 const hp=p.hp;boss.telegraph.remaining=.01;tick(g);assert(p.hp<hp);assert(p.terrainSlow>0);
 const e={kind:'boss',x:480,y:320,hp:400,maxHp:1000,pattern:1};const target={x:480,y:320};const star=lateTelegraph('astral',e,target);
 assert.equal(star.pattern,'星墜交錯');assert.equal(star.extra.length,4);assert.equal(enemyArt(star.pattern,'boss'),'enemyGhost');
 e.pattern=2;const ring=lateTelegraph('astral',e,target);assert.equal(ring.inner,78);assert.equal(lateGround('astral',target,true).length,2);
});
test('all six new card/actor art entries are production assets; ten rush rounds cover ten stages',()=>{
 for(const key of ['frost_wolf','ice_sprite','frost_boss','astrolabe','star_knight','astral_boss']){
  assert(monsterCards[key]);assert(cardPowers[key]);const art=readFileSync(new URL('./public/art/battle/'+key+'.webp',import.meta.url));assert(art.length>1000);assert.equal(art.toString('ascii',8,12),'WEBP');
 }
 for(const stage of ['frost','astral']){const art=readFileSync(new URL('./public/art/battle/floor-'+stage+'.webp',import.meta.url));assert(art.length>1000);}
 assert.equal(RUSH_ROUNDS,10);assert.equal(stages.length,15);assert.equal(stages[endgameRound('rush',9).index].id,'frost');assert.equal(stages[endgameRound('rush',10).index].id,'astral');
});
