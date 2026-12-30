import {summonThreats} from './src/summon-evade.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {createFenrirBossPreview,step,setInput,stages,characterEngineStats} from './src/engine.mjs';
import {FENRIR_HUMAN,FENRIR_WOLF,makeFenrirBoss,fenrirDamageScale,FENRIR_GUARD_TOTAL} from './src/fenrir-boss.mjs';
import {TEAM_HUNT,TEAM_FROST,TEAM_HUNT_RULES,teamChallenge,selectTeamPrimary,selectTeamContinuation,teamPressureSafe,tickTeamPressure,sampleTeamBurst,teamPressureDanger} from './src/fenrir-team-pressure.mjs';
import {attackContains} from './src/attack-geometry.mjs';
import {trialBossHp,trialStat} from './src/fenrir-party-ai.mjs';
const profile={level:60,clears:Object.fromEntries(stages.map(s=>[s.id,1])),upgrades:[3,2,1,0]};
const setup=(mode='challenge',jobs=['warrior','mage','archer','flower'])=>{const g=createFenrirBossPreview(jobs[0],profile,()=>.15,{mode,companions:jobs.slice(1).map(job=>({job,profile}))});g.fenrirIntro=false;g.time=10;const e=g.enemies[0];e.x=480;e.y=180;e.targetId='solo';e.cd=0;g.players.forEach((p,i)=>{p.x=[480,260,700,480][i];p.y=[330,410,410,550][i];p.trialDecisionAt=999;});return {g,e};};
test('new pressure applies only to multi-person scaled challenge; boss HP levels unchanged and practice has original mechanics',()=>{
 for(const [mode,jobs] of [['practice',['mage','cat']],['challenge',['mage']]]){
  const {g,e}=setup(mode,jobs);e.telegraph={x:480,y:330,radius:30,pattern:FENRIR_HUMAN[2],remaining:1,total:1};
  tickTeamPressure(g,e,.05,()=>assert.fail('not enabled'),()=>{});assert(!teamChallenge(g));assert.equal(e.teamWarnings,undefined);assert.equal(e.hp,trialBossHp(mode,jobs.length));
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
test('additional warnings track before lock, then remain fixed and create matching real impact plus limited frost field',()=>{
 const {g,e}=setup();const targets=[];const fx=[];const strike=(owner,z,pattern)=>{targets.push({pattern,z:structuredClone(z)});return 0;},flash=(...a)=>fx.push(a);
 e.telegraph={x:480,y:330,radius:40,remaining:.95,total:1.1,pattern:FENRIR_HUMAN[2]};
 tickTeamPressure(g,e,.05,strike,flash);
 assert(e.teamWarnings.length>=2&&e.teamWarnings.length<=3);assert(e.teamWarnings.every(z=>z.targetId!==e.targetId));assert.deepEqual(targets,[]);
 const z=e.teamWarnings[0],p=g.players.find(p=>p.id===z.targetId),firstX=z.x;p.x+=35;
 g.time+=.1;tickTeamPressure(g,e,.1,strike,flash);assert.notEqual(z.x,firstX);assert(!z.locked);
 while(!z.locked){g.time+=.05;tickTeamPressure(g,e,.05,strike,flash);}
 const locked={x:z.x,y:z.y,radius:z.radius};p.x+=35;g.time+=.05;tickTeamPressure(g,e,.05,strike,flash);assert.deepEqual({x:z.x,y:z.y,radius:z.radius},locked);
 // Original danger is over by impact. No untelegraphed retarget at contact.
 delete e.telegraph;
 while(!targets.some(r=>r.pattern===TEAM_HUNT)){g.time+=.05;tickTeamPressure(g,e,.05,strike,flash);}
 const hit=targets.find(r=>r.pattern===TEAM_HUNT).z[0];assert.deepEqual({x:hit.x,y:hit.y,radius:hit.radius},locked);assert(fx.some(a=>a[0]==='fenrirStrike'&&a[6]?.pattern===TEAM_HUNT||a[0]==='fenrirStrike'&&a[5]?.pattern===TEAM_HUNT));
 assert(e.teamFrostFields.length>0);assert(teamPressureDanger(e).length>0);
 for(let i=0;i<65;i++){g.time+=.05;tickTeamPressure(g,e,.05,strike,flash);}
 assert(e.teamWarnings.length===0&&e.teamFrostFields.length===0);assert(targets.some(r=>r.pattern===TEAM_FROST));
});
test('secondary warnings never erase a required safe corridor; large full-map patterns are preserved and transform clears pressure',()=>{
 const {g,e}=setup();const players=g.players;
 assert(!teamPressureSafe(players,[{x:480,y:320,radius:1500}]));
 for(const pattern of [FENRIR_HUMAN[9],FENRIR_HUMAN[10],FENRIR_WOLF[4],FENRIR_WOLF[6],FENRIR_WOLF[7]]){
  e.telegraph={x:480,y:330,radius:40,remaining:1,total:1,pattern};tickTeamPressure(g,e,.05,()=>{},()=>{});assert.equal(e.teamWarnings.length,0,pattern);
 }
 e.teamWarnings=[{x:480,y:300,radius:80,remaining:.3,total:1,targetId:g.players[0].id}];e.teamFrostFields=[{x:500,y:300,radius:70,remaining:1,total:1,tick:.1}];e.fenrirForm='transform';tickTeamPressure(g,e,.05,()=>assert.fail('transform strike'),()=>{});assert.equal(e.teamWarnings,undefined);assert.equal(e.teamFrostFields,undefined);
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
test('engine actually damages secondary target only inside the frozen warning; unaffected player remains safe',()=>{
 const {g,e}=setup('challenge',['warrior','mage']);e.cd=999;e.telegraph=null;e.targetId='solo';const [a,b]=g.players;a.x=150;a.y=500;b.x=700;b.y=400;b.trialDecisionAt=999;
 const hp=a.hp,hpB=b.hp;e.teamWarnings=[{x:b.x,y:b.y,radius:83,targetId:b.id,remaining:.05,total:1.15,locked:true}];step(g,.05);
 assert.equal(a.hp,hp);assert(b.hp<hpB);assert(g.trialStats[b.id].taken>0);assert.equal(e.teamWarnings.length,0);assert(e.teamFrostFields.length);
 assert(attackContains(b,{x:700,y:400,radius:83}));
});
test('full-map warning removes pre-existing secondary fields so original safe lanes stay traversable',()=>{
 const {g,e}=setup();e.teamWarnings=[{x:480,y:350,radius:80,targetId:g.players[1].id,remaining:.1,total:1,locked:true}];e.teamFrostFields=[{x:480,y:350,radius:70,remaining:1,total:1,tick:.1}];
 e.telegraph={pattern:FENRIR_WOLF[7],x:240,y:0,radius:640,shape:'strip',angle:Math.PI/2,halfWidth:120,remaining:1.4,total:1.5};
 tickTeamPressure(g,e,.05,()=>assert.fail('secondary hazard must disperse'),()=>{});
 assert.equal(e.teamWarnings.length,0);assert.equal(e.teamFrostFields.length,0);assert.equal(e.telegraph.remaining,1.4);
});

test('summon avoidance sees visible team warning and next frost field tick through its existing movement rules',()=>{
 const {g,e}=setup(),pet={id:'pet',x:330,y:425,hp:20};
 e.teamWarnings=[{x:320,y:420,radius:88,remaining:.7,total:1.24,targetId:g.players[1].id}];
 e.teamFrostFields=[{x:370,y:400,radius:71,remaining:1.8,tick:.4,total:2.1},{x:470,y:400,radius:71,remaining:.1,tick:.4,total:2.1}];
 const threats=summonThreats(g,pet);assert(threats.some(t=>t.source===e.teamWarnings[0]));assert(threats.some(t=>t.source===e.teamFrostFields[0]));assert(!threats.some(t=>t.source===e.teamFrostFields[1]));
});
