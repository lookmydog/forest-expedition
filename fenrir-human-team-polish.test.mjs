import test from 'node:test';
import assert from 'node:assert/strict';
import {createFenrirBossPreview,step,stages} from './src/engine.mjs';
import {makeFenrirBoss,tickFenrirBoss,tryFenrirReactiveDodge,fenrirReactiveDodging,FENRIR_HUMAN,FENRIR_HUMAN_ORDER,FENRIR_REACTIVE_COUNTER,FENRIR_HUNT_LOCK,FENRIR_REACTIVE_COOLDOWN} from './src/fenrir-boss.mjs';
import {TORNADO_SPEEDS,tornadoSpawnZones,spawnTornadoes,TORNADO_LIFE} from './src/fenrir-human-hazards.mjs';
import {teamChallenge,selectTeamPrimary,selectTeamContinuation,sampleTeamBurst,teamPressureSafe,tickTeamPressure} from './src/fenrir-team-pressure.mjs';
import {bossHudSummary} from './src/combat-hud.mjs';
import {attackContains} from './src/attack-geometry.mjs';
const profile={level:60,clears:Object.fromEntries(stages.map(s=>[s.id,1]))};
const make=(mode='challenge',n=4)=>{const g=createFenrirBossPreview('warrior',profile,()=>.31,{mode,companions:['mage','archer','flower'].slice(0,n-1).map(job=>({job,profile}))});g.fenrirIntro=false;const e=g.enemies[0];Object.assign(e,{x:480,y:180,cd:0,fenrirCycle:2});g.players.forEach((p,i)=>{p.x=[480,800,200,480][i];p.y=[300,410,410,520][i];p.trialAI=false;});g.time=10;return {g,e};};
const noop=()=>0;
const tick=(g,e,p,dt=.05,strike=noop)=>tickFenrirBoss(e,dt,p,strike,noop,()=>.31,null,{players:g.players,teamChallenge:teamChallenge(g)});
test('large team hunts the real recent high-output target without removing scheduled attacks, always preserves tank taunt',()=>{
 const {g,e}=make(),[tank,mage,archer]=g.players;g.trialStats={[tank.id]:{damage:500},[mage.id]:{damage:2500},[archer.id]:{damage:700}};
 e.teamBurstSamples=[{at:8,sum:2800,damageById:{[tank.id]:400,[mage.id]:1800,[archer.id]:600}}];
 const target=selectTeamPrimary(g,e,tank,.05);assert.equal(target.id,mage.id);assert.equal(e.teamHumanHuntDue,mage.id);assert(e.teamPursuitAt>g.time);
 tick(g,e,target);assert.equal(e.telegraph.pattern,FENRIR_HUMAN[0]);assert(e.telegraph.teamHunt);assert(e.telegraph.pursuit);assert.equal(e.fenrirCycle,2,'priority rush does not erase ice nucleus');assert(bossHudSummary(e,'芬里爾').action.includes('主動追獵'));
 delete e.telegraph;delete e.fenrirCast;e.cd=0;g.time+=10;e.tauntUntil=g.time+2;assert.equal(selectTeamPrimary(g,e,tank,.05).id,tank.id);assert(!e.teamHumanHuntDue);delete e.tauntUntil;
 selectTeamPrimary(g,e,tank,.05);assert(!e.teamHumanHuntDue,'at least one scheduled skill must complete');
});
test('reactive step targets the actual attacker, has a bounded slide, never damages during lateral shift, then has a frozen dodgeable warning',()=>{
 const {g,e}=make(),[tank,mage]=g.players;e.fenrirTeamWolfSize=4;e.fenrirReactiveWindow=.3;const before={x:e.x,y:e.y};assert(tryFenrirReactiveDodge(e,mage));assert.equal(e.fenrirReactiveDodge.targetId,mage.id);assert(e.fenrirReactiveCooldown<FENRIR_REACTIVE_COOLDOWN);assert(e.fenrirReactiveDodge.total<.3);
 let hits=0;while(fenrirReactiveDodging(e)){tick(g,e,tank,.05,()=>{hits++;return 0});}
 assert.equal(hits,0);assert(Math.hypot(e.x-before.x,e.y-before.y)>100);assert.equal(e.targetId,mage.id);assert.equal(e.telegraph.pattern,FENRIR_REACTIVE_COUNTER);assert(attackContains(mage,e.telegraph));assert(e.telegraph.remaining>=FENRIR_HUNT_LOCK);
 const q={x:e.telegraph.x,y:e.telegraph.y,angle:e.telegraph.angle,radius:e.telegraph.radius};mage.x=120;mage.y=450;tick(g,e,tank);assert.deepEqual({x:e.telegraph.x,y:e.telegraph.y,angle:e.telegraph.angle,radius:e.telegraph.radius},q);
 assert(!tryFenrirReactiveDodge(e,mage));
});
test('large team tornado speed remains below base running speed and does not change count, lifetime or solo/practice',()=>{
 for(const n of [1,2,3,4]){const e=makeFenrirBoss();e.fenrirTeamWolfSize=n;const target={id:'p',x:480,y:350,hp:100};const q=tornadoSpawnZones(e,target);const t=spawnTornadoes(e,q,[target]);assert.equal(t.length,2);for(const [i,a] of t.entries()){assert.equal(a.remaining,TORNADO_LIFE);assert.equal(a.speed,n>=3?Math.round(TORNADO_SPEEDS[i]*1.23):TORNADO_SPEEDS[i]);assert(a.speed<200);assert.equal(a.x,q[i].x);assert.equal(a.y,q[i].y);}}
});
test('retargeted combo can discard an unreachable continuation only once per bounded cooldown, while fixed safe-lane geometry remains',()=>{
 const {g,e}=make(),[tank,mage]=g.players;e.fenrirTeamWolfSize=4;
 const q=selectTeamContinuation(g,e,tank,FENRIR_HUMAN[11],1);assert.notEqual(q.id,tank.id);assert(e.fenrirComboRetargeted);
 const old=q.id;assert.equal(selectTeamContinuation(g,e,q,FENRIR_HUMAN[9],1).id,old);
 // Existing fixed ice rupture forecast misses moved target; replacement is a real warning, no damage at cancellation.
 e.fenrirComboOrigin={x:q.x,y:q.y};e.fenrirComboRetargeted=true;e.telegraph={pattern:FENRIR_HUMAN[8],x:90,y:90,radius:35,remaining:.45,total:.75,segment:1,segments:3};let hits=0;tick(g,e,q,.05,()=>{hits++;return 0;});assert.equal(hits,0);assert(e.telegraph.comboBreak);assert(e.fenrirComboBreakCooldown>=2.45);assert(!e.fenrirComboRetargeted);
});
test('solo, two players and practice do not receive extra pursuit rule; transformation clears pending hunt',()=>{
 for(const [mode,n] of [['practice',4],['challenge',2],['challenge',1]]){const {g,e}=make(mode,n);g.trialStats=Object.fromEntries(g.players.map(p=>[p.id,{damage:2500}]));selectTeamPrimary(g,e,g.players[0],.05);assert(!e.teamHumanHuntDue);}
 const {g,e}=make();e.teamHumanHuntDue=g.players[1].id;e.hp=Math.ceil(e.maxHp*.4);tick(g,e,g.players[0]);assert.equal(e.fenrirForm,'transform');assert(!e.teamHumanHuntDue);
});
