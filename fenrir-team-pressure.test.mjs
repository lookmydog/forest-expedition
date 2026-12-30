import {TORNADO_RADIUS,TORNADO_SPEEDS,TORNADO_LIFE,TORNADO_HIT_COOLDOWN} from './src/fenrir-human-hazards.mjs';
import {summonThreats} from './src/summon-evade.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {createFenrirBossPreview,step,setInput,stages,characterEngineStats} from './src/engine.mjs';
import {FENRIR_HUMAN,FENRIR_WOLF,makeFenrirBoss,fenrirDamageScale,FENRIR_GUARD_TOTAL} from './src/fenrir-boss.mjs';
import {TEAM_HUNT,TEAM_HUNT_RULES,teamChallenge,selectTeamPrimary,selectTeamContinuation,teamPressureSafe,tickTeamPressure,sampleTeamBurst,teamPressureDanger} from './src/fenrir-team-pressure.mjs';
import {attackContains} from './src/attack-geometry.mjs';
import {trialBossHp,trialStat} from './src/fenrir-party-ai.mjs';
const profile={level:60,clears:Object.fromEntries(stages.map(s=>[s.id,1])),upgrades:[3,2,1,0]};
const setup=(mode='challenge',jobs=['warrior','mage','archer','flower'])=>{const g=createFenrirBossPreview(jobs[0],profile,()=>.15,{mode,companions:jobs.slice(1).map(job=>({job,profile}))});g.fenrirIntro=false;g.time=10;const e=g.enemies[0];e.x=480;e.y=180;e.targetId='solo';e.cd=0;g.players.forEach((p,i)=>{p.x=[480,260,700,480][i];p.y=[330,410,410,550][i];p.trialDecisionAt=999;});return {g,e};};
test('new pressure applies only to multi-person scaled challenge; boss HP levels unchanged and practice has original mechanics',()=>{
 for(const [mode,jobs] of [['practice',['mage','cat']],['challenge',['mage']]]){
  const {g,e}=setup(mode,jobs);e.telegraph={x:480,y:330,radius:30,pattern:FENRIR_HUMAN[2],remaining:1,total:1};
  tickTeamPressure(g,e,.05,()=>assert.fail('not enabled'),()=>{});assert(!teamChallenge(g));assert.equal(e.teamTornadoes,undefined);assert.equal(e.hp,trialBossHp(mode,jobs.length));
 }
 const {g,e}=setup();assert(teamChallenge(g));assert.equal(e.maxHp,37200);
});
test('human hunting selects actual high-output participant, honors an active taunt; consecutive paw attacks rotate targets',()=>{
 const {g,e}=setup();const [tank,mage,archer,flower]=g.players;trialStat(g,mage.id,'damage',1300);trialStat(g,archer.id,'damage',800);
 assert.equal(selectTeamPrimary(g,e,tank,.05).id,mage.id);assert.equal(selectTeamPrimary(g,e,tank,.05).id,tank.id,'bounded priority cooldown');
 g.time+=6;e.tauntUntil=g.time+4;e.tauntId=tank.id;assert.equal(selectTeamPrimary(g,e,tank,.05).id,tank.id);
 let t=tank;const chosen=new Set([t.id]);for(let i=1;i<=3;i++){const n=selectTeamContinuation(g,e,t,FENRIR_WOLF[0],i);assert.notEqual(n.id,t.id);chosen.add(n.id);t=n;}
 assert(chosen.size>=3);assert.equal(selectTeamContinuation(g,e,t,FENRIR_HUMAN[6],1).id,t.id,'fixed-plan annulus not redirected');
});
test('two giant tornadoes in both phases: exact size, speed, safe launches, tracking and lifetime',()=>{
 for(const form of ['human','wolf'])for(const n of [2,3,4]){
  const {g,e}=setup('challenge',['warrior','mage','archer','flower'].slice(0,n));
  e.fenrirForm=form;e.telegraph={x:480,y:330,radius:40,remaining:.95,total:1.1,pattern:form==='human'?FENRIR_HUMAN[2]:FENRIR_WOLF[0]};
  const fx=[],hits=[],strike=(owner,z,pattern,opt)=>{hits.push({z,pattern,opt});return 0;};
  tickTeamPressure(g,e,.05,strike,(...a)=>fx.push(a));assert.equal(e.teamTornadoes.length,2);assert.equal(new Set(e.teamTornadoes.map(t=>t.targetId)).size,2);
  assert.equal(e.teamWarnings,undefined);assert.equal(e.teamFrostFields,undefined);assert.equal(hits.length,0);
  const [a,b]=e.teamTornadoes;assert(Math.hypot(a.x-b.x,a.y-b.y)>=2*a.radius+12);
  for(const [i,t] of e.teamTornadoes.entries()){
   assert.equal(t.radius,3*TORNADO_RADIUS);assert.equal(t.speed,(n>=3?Math.round(TORNADO_SPEEDS[i]*1.23):TORNADO_SPEEDS[i])*.60);assert.equal(t.remaining,TORNADO_LIFE);assert(g.players.every(p=>Math.hypot(p.x-t.x,p.y-t.y)>=t.radius+30));
  }
  const before={x:a.x,y:a.y};delete e.telegraph;g.time+=.1;tickTeamPressure(g,e,.1,strike,()=>{});
  assert(Math.hypot(a.x-before.x,a.y-before.y)>0&&Math.hypot(a.x-before.x,a.y-before.y)<=a.speed*.1+1e-6);
  assert(hits.every(h=>h.pattern===TEAM_HUNT&&h.opt.persistent&&h.opt.hitIds));assert(teamPressureDanger(e).length>0);
  for(let i=0;i<99;i++){g.time+=.05;tickTeamPressure(g,e,.05,strike,()=>{});}
  assert(!e.teamTornadoes?.length);assert.equal(teamPressureDanger(e).length,0);
 }
});
test('protected arena attacks and phase transformation dissipate giant tornadoes',()=>{
 const {g,e}=setup();assert(!teamPressureSafe(g.players,[{x:480,y:320,radius:1500}]));
 for(const pattern of [FENRIR_HUMAN[1],FENRIR_HUMAN[9],FENRIR_HUMAN[10],FENRIR_WOLF[3],FENRIR_WOLF[4],FENRIR_WOLF[6],FENRIR_WOLF[7]]){
  e.teamTornadoes=[{radius:102,x:480,y:320}];e.telegraph={x:480,y:330,radius:40,remaining:1,total:1,pattern};
  tickTeamPressure(g,e,.05,()=>assert.fail('no overlapping secondary hazard'),()=>{});assert.equal(e.teamTornadoes,undefined);assert.equal(e.telegraph.remaining,1);
 }
 e.teamTornadoes=[{radius:102,x:480,y:320}];e.fenrirForm='transform';tickTeamPressure(g,e,.05,()=>assert.fail('transform strike'),()=>{});assert.equal(e.teamTornadoes,undefined);
});
test('burst response is based on a real rolling HP-damage tally and uses a bounded queued counter or the original wolf guard',()=>{
 const {g,e}=setup();let triggered=false;for(let i=0;i<10;i++){g.time+=.23;trialStat(g,g.players[1].id,'damage',300);triggered=sampleTeamBurst(g,e)||triggered;}
 assert(triggered);assert(e.teamBurstCounterDue);assert.equal(e.teamBurstCount,1);assert(e.teamBurstCooldown>g.time);
 delete e.teamBurstCounterDue;e.fenrirForm='wolf';g.time+=1;assert(!sampleTeamBurst(g,e));g.time+=9;e.teamBurstSamples=[];delete e.teamBurstSampleAt;
 for(let i=0;i<10;i++){g.time+=.23;trialStat(g,g.players[1].id,'damage',300);sampleTeamBurst(g,e);}
 assert(e.fenrirGuardDue);assert.equal(FENRIR_GUARD_TOTAL,2.10);assert.equal(e.maxHp,37200);
});
test('identical saved role/profile and action have identical effective stats and HP damage in practice and challenge, human or AI',()=>{
 const a=setup('practice',['mage','archer']),b=setup('challenge',['mage','archer']);a.g.players[1].trialAI=false;const original=Math.random;Math.random=()=>.99;
 try{
  for(const {g,e} of [a,b]){e.cd=999;e.hp=e.maxHp=50000;const p=g.players[1];p.x=480;p.y=350;e.x=480;e.y=210;setInput(g,p.id,{action:'attack',aimX:e.x,aimY:e.y});for(let i=0;i<35;i++)step(g,.05);}
  assert.equal(a.g.trialStats['trial-ai-archer'].damage,b.g.trialStats['trial-ai-archer'].damage);
  assert.equal(characterEngineStats(a.g,a.g.players[1]).attack,characterEngineStats(b.g,b.g.players[1]).attack);
  assert.equal(characterEngineStats(a.g,a.g.players[1]).cd,characterEngineStats(b.g,b.g.players[1]).cd);
  assert.deepEqual(a.g.players[1].profile,b.g.players[1].profile);
 }finally{Math.random=original;}
});
test('engine giant tornado damages without freeze or movement/skill lock in either phase; safe player unaffected',()=>{
 for(const form of ['human','wolf']){
 const {g,e}=setup('challenge',['warrior','mage']);e.fenrirForm=form;e.cd=999;e.telegraph=null;const [a,b]=g.players;a.x=150;a.y=500;b.x=700;b.y=400;b.trialDecisionAt=999;b.trialAI=false;
 const hp=a.hp,hpB=b.hp;
 e.teamTornadoes=[0,1].map(i=>({id:'team-tornado-'+i,x:b.x,y:b.y,radius:102,speed:0,angle:0,targetId:b.id,total:5,age:0,remaining:5,spawnGrace:0}));
 step(g,.05);assert.equal(a.hp,hp);assert(b.hp<hpB);assert(!b.fenrirFrozen);assert(characterEngineStats(g,b).currentMove>0);assert(g.trialStats[b.id].taken>0);
 const from=b.x;setInput(g,b.id,{dx:1,dy:0});step(g,.05);assert(b.x>from,'can move immediately after contact');setInput(g,b.id,{dx:0,dy:0});
 const hitHp=b.hp;for(let i=0;i<20;i++)step(g,.05);assert.equal(b.hp,hitHp);assert(!b.fenrirFrozen);
 for(let i=0;i<12;i++)step(g,.05);assert(b.hp<hitHp);
 }
});
test('summon avoidance sees the giant live moving geometry and its extrapolated path',()=>{
 const {g,e}=setup(),pet={id:'pet',x:330,y:425,hp:20};
 e.teamTornadoes=[{id:'team-tornado-0',x:320,y:420,radius:102,vx:80,vy:0,age:.5,remaining:4.5}];
 const threats=summonThreats(g,pet);assert(threats.some(t=>t.zones.some(z=>attackContains(pet,z))));assert(teamPressureDanger(e).some(t=>t.z.shape==='strip'));
});
test('normal tornado arrival and downed party cleanup do not leave duplicate pressure or fields',()=>{
 const {g,e}=setup('challenge',['warrior','mage']);e.telegraph={x:480,y:330,radius:40,remaining:.95,total:1.1,pattern:FENRIR_HUMAN[2]};
 tickTeamPressure(g,e,.05,()=>0,()=>{});assert.equal(e.teamTornadoes.length,2);
 e.fenrirTornadoes=[{radius:TORNADO_RADIUS,x:480,y:300}];tickTeamPressure(g,e,.05,()=>assert.fail('overlap'),()=>{});assert(!e.teamTornadoes);assert.equal(e.fenrirTornadoes.length,1);
 delete e.fenrirTornadoes;e.telegraph.teamPressureChecked=false;g.time+=20;tickTeamPressure(g,e,.05,()=>0,()=>{});assert.equal(e.teamTornadoes.length,2);g.players[1].hp=0;tickTeamPressure(g,e,.05,()=>assert.fail('solo'),()=>{});assert(!e.teamTornadoes);
});
