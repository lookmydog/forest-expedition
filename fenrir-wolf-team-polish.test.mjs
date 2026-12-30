import test from 'node:test';
import assert from 'node:assert/strict';
import {createFenrirBossPreview,step,setInput,stages,skillRuntime,actionWait,basicAttackInfo,autoBasicTarget} from './src/engine.mjs';
import {makeFenrirBoss,tickFenrirBoss,FENRIR_WOLF,FENRIR_GUARD_TOTAL,FENRIR_TEAM_GUARD_TOTAL,FENRIR_GUARD_RAISE,FENRIR_GUARD_LOWER,fenrirGuardTotal,fenrirGuardActive,fenrirReceivedDamage,fenrirGuardAmount,fenrirBossHidden} from './src/fenrir-boss.mjs';
import {selectTeamPrimary,selectTeamContinuation} from './src/fenrir-team-pressure.mjs';
import {prepareIceCover,tickIceCover,iceCoverSafePoint} from './src/fenrir-ice-cover.mjs';
import {trialAiCommand} from './src/fenrir-party-ai.mjs';
import {bossHudSummary} from './src/combat-hud.mjs';
const profile={level:60,clears:Object.fromEntries(stages.map(s=>[s.id,1]))};
const api={input:setInput,wait:actionWait,runtime:skillRuntime,reach:basicAttackInfo,basicTarget:autoBasicTarget};
const team=()=>['warrior','mage','archer','flower'].map((job,i)=>({id:String(i),job,x:200+i*160,y:400,hp:300}));
const rng=seed=>()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
const noop=()=>0;
const setup=(mode='challenge')=>{const g=createFenrirBossPreview('warrior',profile,()=>.31,{mode,companions:['mage','archer','flower'].map(job=>({job,profile}))});g.fenrirIntro=false;return g;};
test('large-party rotation introduces stomps and ice shelter early, still includes every one of the eight moves',()=>{
 for(let seed=1;seed<=40;seed++){
  const e=makeFenrirBoss(37200),players=team();e.hp=Math.ceil(e.maxHp*.4);const random=rng(seed),ctx={players,teamChallenge:true};
  for(let n=0;n<55&&e.fenrirForm!=='wolf';n++)tickFenrirBoss(e,.05,players[0],noop,noop,random,null,ctx);
  assert.equal(e.fenrirForm,'wolf');assert.equal(e.fenrirCycle,4);assert(e.fenrirWolfOrder.indexOf(3)<=3);assert.equal(new Set(e.fenrirWolfOrder).size,8);assert.equal(e.hp,Math.ceil(37200*.4));
 }
});
test('team head guard timing matches blocking, posture and timer; practice and solo remain original',()=>{
 for(const [mode,n,total] of [[true,4,FENRIR_TEAM_GUARD_TOTAL],[true,3,FENRIR_TEAM_GUARD_TOTAL],[true,2,FENRIR_GUARD_TOTAL],[false,4,FENRIR_GUARD_TOTAL],[true,1,FENRIR_GUARD_TOTAL]]){
  const e=makeFenrirBoss(),players=team().slice(0,n),ctx={players,teamChallenge:mode};Object.assign(e,{fenrirForm:'wolf',fenrirCycle:5,fenrirGuardDue:true,cd:0});
  const tick=()=>tickFenrirBoss(e,.05,players[0],noop,noop,()=>.4,null,ctx);
  tick();assert.equal(fenrirGuardTotal(e),total);assert(!fenrirGuardActive(e));assert.equal(fenrirReceivedDamage(e,120),80);
  for(let i=0;i<7;i++)tick();assert(fenrirGuardActive(e));assert.equal(fenrirGuardAmount(e),1);assert.equal(fenrirReceivedDamage(e,120),0);assert(!fenrirBossHidden(e));assert(bossHudSummary(e,'芬里爾').action.includes((total-FENRIR_GUARD_RAISE-FENRIR_GUARD_LOWER).toFixed(1)+' 秒'));
  for(let i=0;i<60&&e.fenrirGuard;i++)tick();assert(!e.fenrirGuard);assert(e.recovery>=.65);assert.equal(fenrirReceivedDamage(e,120),80);assert.equal(e.fenrirCycle,5);
 }
});
test('guard cannot interrupt the two landed covers and full-map breath; first phase and practice untouched',()=>{
 const e=makeFenrirBoss(37200),players=team(),ctx={players,teamChallenge:true};Object.assign(e,{fenrirForm:'wolf',fenrirCycle:3,fenrirGuardDue:true,cd:0});let drops=0;
 for(let i=0;i<90;i++){
  tickFenrirBoss(e,.05,players[0],(owner,z,pattern)=>{if(pattern==='巨冰落墜')drops++;return 0;},noop,rng(9),null,ctx);
  if(e.iceCover)assert(!e.fenrirGuard);
  if(e.telegraph?.pattern===FENRIR_WOLF[3]){assert.equal(drops,2);assert(e.iceCover.ready);return;}
 }
 assert.fail('breath did not start');
});
test('tracked opening and three claw segments rotate through living members without breaking taunt or fixed geometry',()=>{
 const g=setup(),e=g.enemies[0];g.time=10;Object.assign(e,{fenrirForm:'wolf',fenrirCycle:0,cd:0,recovery:0});
 const first=selectTeamPrimary(g,e,g.players[0],.05);assert.notEqual(first.id,g.players[0].id);
 const second=selectTeamContinuation(g,e,first,FENRIR_WOLF[0],1),third=selectTeamContinuation(g,e,second,FENRIR_WOLF[0],2);assert.equal(new Set([first.id,second.id,third.id]).size,3);
 g.time=20;e.tauntUntil=25;e.fenrirCycle=2;assert.equal(selectTeamPrimary(g,e,g.players[0],.05),g.players[0]);
 delete e.tauntUntil;e.fenrirCycle=3;assert.equal(selectTeamPrimary(g,e,g.players[0],.05),g.players[0]);
});
test('AI starts shelter movement after ice lands, before breath, and reserves attack during guard raise',()=>{
 for(const side of [-1,1]){
  const g=setup(),e=g.enemies[0],p=g.players[1];Object.assign(e,{fenrirForm:'wolf',x:480,y:155,cd:999});Object.assign(p,{x:side===1?870:90,y:320});prepareIceCover(e,side,rng(123));tickIceCover(e,1.2,noop,noop);
  const shelter=iceCoverSafePoint(e,p);const cmd=trialAiCommand(g,p,api);assert(!cmd.action);assert((shelter.x-p.x)*cmd.dx+(shelter.y-p.y)*cmd.dy>0);
  delete e.iceCover;Object.assign(p,{x:480,y:250});e.fenrirGuard={age:.1,total:FENRIR_TEAM_GUARD_TOTAL};const guarding=trialAiCommand(g,p,api);assert(!['attack','skill','skill1','skill2','skill3','basicStart','basicRelease'].includes(guarding.action));
 }
});
