import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame,addPlayer,step,setInput,freshProfile,retreatExpedition,changeLoadout,sanitizeProfile,allSpecialties,foxGain} from './src/engine.mjs';
import {runVariation,rule,perk,effectiveSkillCost,skillDamageFactor,dodgeCooldownFactor,enemyDamageFactor,endgameAvailable,hiddenSpecialtyUnlocked,HIDDEN_SPECIALTIES,endgameRound,bossRitual,ritualZones} from './src/advanced-expedition.mjs';
import {makeBackup,parseBackup,jobs} from './src/save.mjs';
const tick=(g,n=1)=>{for(let i=0;i<n;i++)step(g,.05)};
const clear=g=>{g.enemies.forEach(e=>e.hp=0);tick(g);if(g.enemies.some(e=>e.mushroomChild)){g.enemies.forEach(e=>e.hp=0);tick(g)}};
const at=(g,p,point)=>{Object.assign(p,{x:point.x,y:point.y});setInput(g,p.id,{});tick(g)};
function playerProfile(level=30){return {...freshProfile(),level,clears:{forest:1,marsh:1,ruins:1,temple:1,shrine:1,volcano:1,castle:1,moonprison:1,frost:1,astral:1}}}
function storyBoss(stage){const g=createGame(stage,false,true,()=>.99,{advanced:true}),p=addPlayer(g,'p','mage',playerProfile());tick(g);g.walls=[];g.terrain=null;g.enemies=[{...g.enemies[0],id:'boss',kind:'boss',x:480,y:260,hp:390,maxHp:1000,phase2:false,cd:999,frozen:0}];p.x=480;p.y=350;tick(g);return {g,p,b:g.enemies[0]};}
test('advanced shield puzzle uses two real damageable cores; boss immune until both broken, no core loot',()=>{
 const {g,p,b}=storyBoss('forest');assert.equal(b.ritual.type,'shield');assert.equal(g.enemies.filter(e=>e.ritualAnchor).length,2);
 const before=b.hp;setInput(g,p.id,{action:'skill2',aimX:b.x,aimY:b.y});tick(g);assert.equal(b.hp,before);
 const cores=g.enemies.filter(e=>e.ritualAnchor),kills=p.profile.kills;cores[0].hp=0;tick(g);assert(b.ritual);cores[1].hp=0;tick(g);assert(!b.ritual);assert.equal(p.profile.kills,kills);p.skillFloorUntil={};p.cooldowns.skill2=0;setInput(g,p.id,{action:'skill2',aimX:b.x,aimY:b.y});tick(g);assert(b.hp<before);
});
test('channel ritual countdown shock shares the actual warned annulus: center safe, outer ring hurts',()=>{
 const a=storyBoss('temple');assert.equal(a.b.ritual.type,'channel');const [z]=ritualZones(a.b);a.p.x=z.x;a.p.y=z.y;a.b.ritual.remaining=.01;const health=a.p.hp;tick(a.g);assert.equal(a.p.hp,health);assert(!a.b.ritual);assert(!a.g.enemies.some(e=>e.ritualAnchor&&e.hp>0));
 const b=storyBoss('volcano'),[zone]=ritualZones(b.b);b.p.x=zone.x+100;b.p.y=zone.y;b.b.ritual.remaining=.01;const hp=b.p.hp;tick(b.g);assert(b.p.hp<hp);
 const c=storyBoss('marsh');c.g.enemies.filter(e=>e.ritualAnchor).forEach(e=>e.hp=0);c.b.ritual.remaining=.01;const hp2=c.p.hp;tick(c.g);assert(c.p.hp===hp2);assert(!c.b.ritual);
});
test('contracts and temporary training modify actual costs and damage, reset between runs',()=>{
 const g=createGame('forest',false,true,()=>.99,{advanced:true,variation:true}),p=addPlayer(g,'p','mage',playerProfile());
 g.variation={contract:'arcane',offer:'amp',perk:'flow'};assert.equal(effectiveSkillCost(g,p,20),15);assert.equal(enemyDamageFactor(g),1.12);
 tick(g);g.walls=[];g.terrain=null;const e=g.enemies[0];e.hp=e.maxHp=10000;e.x=p.x;e.y=p.y-65;e.frozen=999;g.enemies=[e];p.mp=p.maxMp;setInput(g,p.id,{action:'skill1',aimX:e.x,aimY:e.y});tick(g);assert.equal(p.mp,p.maxMp-15);
 g.variation.perk='amp';assert.equal(skillDamageFactor(g,p),1.18);g.variation.contract='wind';assert.equal(dodgeCooldownFactor(g,p),.75);
 const next=createGame('forest',false,true,()=>0,{variation:true});assert.equal(next.variation.perk,'');assert.equal(next.variation.contract,'calm');
});
test('blessing route advertises and grants a once-per-run additional perk',()=>{
 const g=createGame('forest',false,true,()=>.9,{variation:true}),p=addPlayer(g,'p','warrior',playerProfile());g.variation={contract:'calm',offer:'quick',perk:''};g.discoveryPlan=null;tick(g);clear(g);
 const gate=g.portals.find(o=>o.training==='quick');assert(gate);at(g,p,gate);assert.equal(g.room.training,'quick');at(g,p,g.room.object);assert.equal(g.variation.perk,'quick');assert(g.room.claimed);
});
function end(mode){const g=createGame('forest',false,true,()=>.99,{advanced:true,variation:true,mode}),p=addPlayer(g,'p','warrior',playerProfile());tick(g);assert.equal(g.phase,'playing');return {g,p};}
test('locked endgame rejects entry; abyss scales and records each floor without main unlock or false clear',()=>{
 const lock=createGame('forest',false,true,()=>.9,{mode:'abyss'});addPlayer(lock,'p','warrior',freshProfile());tick(lock);assert.equal(lock.phase,'lost');
 const {g,p}=end('abyss'),prior=JSON.stringify(p.profile.clears);assert(endgameAvailable(p.profile));const first=g.enemies[0].maxHp;
 for(let i=1;i<=8;i++){assert.equal(g.wave,i);if(i%3===0)assert(g.enemies.some(e=>e.kind==='boss'));clear(g);assert.equal(p.profile.endgame.abyssBest,i);assert(g.portal.kind==='endgame');if(i<8)at(g,p,g.portal);}
 assert(endgameRound('abyss',8).factor>endgameRound('abyss',1).factor);assert.equal(JSON.stringify(p.profile.clears),prior);assert.equal(p.profile.wins,0);assert(hiddenSpecialtyUnlocked(p.profile));assert(g.hiddenPromotion);assert(retreatExpedition(g,p.id));assert.equal(p.profile.endgame.abyssBest,8);assert.equal(g.phase,'retreated');assert(first>0);
});
test('ten boss rush fights physically advance, awards full completion and record only at final, never story clears',()=>{
 const {g,p}=end('rush'),before=JSON.stringify(p.profile.clears);
 for(let i=1;i<=10;i++){assert.equal(g.wave,i);assert(g.enemies.some(e=>e.kind==='boss'));clear(g);assert.equal(p.profile.endgame.rushBest,i);assert.equal(p.profile.endgame.rushClears,i===10?1:0);assert.equal(g.portal.kind,i===10?'victory':'endgame');at(g,p,g.portal);}
 assert.equal(g.phase,'won');assert.equal(p.profile.wins,0);assert.equal(JSON.stringify(p.profile.clears),before);assert(p.profile.endgame.rushTime>0);assert(hiddenSpecialtyUnlocked(p.profile));assert(g.hiddenPromotion);
});
test('six hidden promotions are locked before milestone and persist through backup',()=>{
 const profiles={};
 for(const job of jobs.filter(job=>!['fenrir','water'].includes(job))){const p=playerProfile(),spec=HIDDEN_SPECIALTIES[job];assert(allSpecialties(job).some(s=>s.id===spec.id));const g=createGame('forest',false,true);g.camp=true;const q=addPlayer(g,'p',job,p);
  assert(!changeLoadout(g,'p',{type:'specialty',specialty:spec.id}));q.profile.endgame.abyssBest=8;assert(changeLoadout(g,'p',{type:'specialty',specialty:spec.id}));profiles[job]=q.profile;
 }
 const saved=parseBackup(makeBackup(profiles)).profiles;for(const job of jobs.filter(job=>!['fenrir','water'].includes(job))){assert.equal(saved[job].specialty,HIDDEN_SPECIALTIES[job].id);assert.equal(saved[job].endgame.abyssBest,8);}
 assert.equal(sanitizeProfile({...playerProfile(),specialty:'nine_seer'},'fox').specialty,'none');
 const fox=addPlayer(createGame('forest',false,true),'p','fox',profiles.fox);foxGain(fox,20);assert.equal(fox.foxPower,25);
});
test('hidden class effects have concrete distinct combat values',()=>{
 const g=createGame('forest',false,true),profile={...playerProfile(),endgame:{abyssBest:8,rushBest:0,rushClears:0,rushTime:0}};
 const mage=addPlayer(g,'m','mage',{...profile,specialty:'astral_archmage'});assert.equal(effectiveSkillCost(g,mage,25),22);assert.equal(skillDamageFactor(g,mage),1.10);
 const archer=addPlayer(g,'a','archer',{...profile,specialty:'windstalker'});assert.equal(dodgeCooldownFactor(g,archer),.85);
 const warrior=addPlayer(g,'w','warrior',{...profile,specialty:'seal_saint'});tick(g);g.walls=[];g.terrain=null;warrior.x=400;warrior.y=460;setInput(g,'w',{action:'skill1',aimX:480,aimY:460});tick(g,12);assert(warrior.shield>0);
});
