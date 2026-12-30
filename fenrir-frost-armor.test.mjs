import test from 'node:test';
import assert from 'node:assert/strict';
import {makeFenrirBoss,tickFenrirBoss,fenrirDamageType,fenrirFrostArmor,fenrirFrostBroken,fenrirReceivedDamage,fenrirDefenseMultiplier,FENRIR_FROST_ARMOR_TIME,FENRIR_FROST_BREAK_TIME,FENRIR_WOLF,FENRIR_WOLF_DEFENSE} from './src/fenrir-boss.mjs';
import {createFenrirBossPreview,step,setInput,stages} from './src/engine.mjs';
import {bossHudSummary} from './src/combat-hud.mjs';
const players=[{id:'a',job:'warrior',x:500,y:400,hp:300},{id:'b',job:'mage',x:320,y:350,hp:300}];
const ctx={players,teamChallenge:true},noop=()=>0;
const tick=(e,dt=.05,context=ctx)=>tickFenrirBoss(e,dt,context.players[0],noop,noop,()=>.31,null,context);
const wolf=()=>Object.assign(makeFenrirBoss(20400),{fenrirForm:'wolf',phase2:true,cd:999});
const armor=(type='physical',remaining=6,broken=0)=>({type,remaining,broken});
test('all seven published roles have documented damage lanes; resistance is multiplicative, never an extra HP or defense increase',()=>{
 const e=wolf();e.fenrirFrost=armor();for(const job of ['warrior','archer','cat'])assert.equal(fenrirDamageType({job}),'physical');for(const job of ['mage','fox','flower','summoner'])assert.equal(fenrirDamageType({job}),'magic');
 assert.equal(fenrirReceivedDamage(e,150,'physical'),60);assert.equal(fenrirReceivedDamage(e,150,'magic'),100);assert.equal(fenrirReceivedDamage(e,150),100);
 e.fenrirFrost.type='magic';assert.equal(fenrirReceivedDamage(e,150,'physical'),100);assert.equal(fenrirReceivedDamage(e,150,'magic'),60);assert.equal(fenrirDefenseMultiplier(e),1/FENRIR_WOLF_DEFENSE);
 e.fenrirFrost.broken=2;assert.equal(fenrirReceivedDamage(e,150,'magic'),100);assert.equal(fenrirFrostBroken(e),2);e.fenrirGuard={age:.5};assert.equal(fenrirReceivedDamage(e,150,'magic'),0);
 assert.equal(e.maxHp,20400);
});
test('only team challenge: alternates after six attackable seconds, pauses in stomp and active guard, disappears with one surviving member',()=>{
 const e=wolf();tick(e);assert(fenrirFrostArmor(e));e.fenrirFrost=armor('physical');for(let i=0;i<119;i++)tick(e);assert.equal(e.fenrirFrost.type,'physical');tick(e);assert.equal(e.fenrirFrost.type,'magic');assert.equal(e.fenrirFrost.remaining,FENRIR_FROST_ARMOR_TIME);
 e.fenrirGuard={age:.6};tick(e,.1);assert.equal(e.fenrirFrost.remaining,6);delete e.fenrirGuard;e.telegraph={pattern:FENRIR_WOLF[4],remaining:1,total:1,stompLocked:true};tick(e,.1);assert.equal(e.fenrirFrost.remaining,6);delete e.telegraph;
 tick(e,.1,{players,teamChallenge:false});assert(!e.fenrirFrost);tick(e);assert(e.fenrirFrost);tick(e,.1,{players:[players[0]],teamChallenge:true});assert(!e.fenrirFrost);
 const h=makeFenrirBoss();tick(h);assert(!h.fenrirFrost);assert.equal(fenrirReceivedDamage(h,150,'physical'),150);
});
test('major attack ends in a 2s crack, no resistance or guard, no stacked opening bonus, then the previous armor resumes',()=>{
 for(const pattern of [FENRIR_WOLF[3],FENRIR_WOLF[6],FENRIR_WOLF[7]]){
  const e=wolf();e.fenrirFrost=armor('magic',4);e.fenrirCycle=5;e.fenrirWolfAttacks=1;
  if(pattern===FENRIR_WOLF[6])e.fenrirHowl={x:480,y:200,radius:720,maxRadius:721,segment:2,segments:3,hitIds:[],age:1,pattern};else e.fenrirCast={pattern,left:.01,segment:1};
  tick(e);assert.equal(fenrirFrostBroken(e),FENRIR_FROST_BREAK_TIME);assert.equal(e.recovery,2);assert(!e.fenrirGuard);assert.equal(fenrirReceivedDamage(e,150,'magic'),100);assert(bossHudSummary(e,'芬里爾').compact.includes('霜核破綻'));
  for(let i=0;i<39;i++){tick(e);assert(!e.fenrirGuard);assert(fenrirFrostBroken(e)>0);}
  tick(e);assert(fenrirFrostBroken(e)<1e-8);assert.equal(fenrirFrostArmor(e).type,'magic');assert.equal(fenrirReceivedDamage(e,150,'magic'),60);
 }
});
const profile={level:60,clears:Object.fromEntries(stages.map(s=>[s.id,1])),upgrades:[3,2,1,0]};
function actual(job,type,mode='challenge',dot=false){
 const g=createFenrirBossPreview(job,profile,()=>.31,{mode,companions:[{job:job==='warrior'?'mage':'warrior',profile}]});g.fenrirIntro=false;
 const e=g.enemies[0],p=g.players[0];Object.assign(e,{fenrirForm:'wolf',phase2:true,maxHp:100000,hp:100000,x:480,y:155,cd:999});g.players[1].trialAI=false;p.x=480;p.y=210;
 e.fenrirFrost=armor(type);const old=Math.random;Math.random=()=>.99;
 try{
  if(dot){e.trialDotOwner=p.id;Object.assign(e,{dot:150,dotUntil:1,dotTick:.01});step(g,.05);}
  else{setInput(g,p.id,{action:'attack',aimX:e.x,aimY:e.y});for(let i=0;i<10;i++)step(g,.05);}
  return 100000-e.hp;
 }finally{Math.random=old;}
}
test('real engine basic hits use physical/magic lanes and persistent tick retains owner lane',()=>{
 for(const job of ['warrior','mage','archer','fox','cat','flower','summoner']){
  const same=fenrirDamageType({job}),other=same==='physical'?'magic':'physical';const normal=actual(job,other),reduced=actual(job,same);assert(normal>0,job);assert(Math.abs(reduced-normal*.6)<=2,`${job}: ${normal} vs ${reduced}`);
  assert.equal(actual(job,other,'challenge',true),100);assert.equal(actual(job,same,'challenge',true),60);
 }
});
