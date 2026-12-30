import {FENRIR_ICE_DROP,iceCoverSafePoint,iceCoverShelters,iceCoverReady} from './src/fenrir-ice-cover.mjs';
import {PULL_PATTERN,PULL_RADIUS,PULL_WARNING,TORNADO_PATTERN,TORNADO_RADIUS,TORNADO_LIFE} from './src/fenrir-human-hazards.mjs';
import {fenrirHumanRecoveryTime,FENRIR_THRESHOLD} from './src/fenrir-boss.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {createFenrirBossPreview,step,setInput,stages,autoBasicTarget,freshProfile,nextStoryStage} from './src/engine.mjs';
import {chooseCombatTarget} from './src/dungeon.mjs';
import {isActiveRun,makeRunCheckpoint} from './src/run-checkpoint.mjs';
import {resultReport} from './src/ui-flow.mjs';
import {bossHudSummary} from './src/combat-hud.mjs';
import {attackContains} from './src/attack-geometry.mjs';
import {FENRIR_HUMAN,FENRIR_HUMAN_ORDER,FENRIR_WOLF,FENRIR_TRANSFORM,makeFenrirBoss,tickFenrirBoss,fenrirBossCameraCenter,fenrirPawPose,fenrirBossHidden,fenrirStompFootPose,FENRIR_STOMP_SIZE,FENRIR_STOMP_CONTACT,FENRIR_CLAW_LOCK,FENRIR_BOSS_HP,FENRIR_WOLF_DEFENSE,fenrirDefenseMultiplier,fenrirReceivedDamage,fenrirHumanPose,fenrirInkFrame,FENRIR_INK_FRAMES,FENRIR_ROCK,FENRIR_STOMP_LOCK,FENRIR_ROCK_MAX,FENRIR_ROCK_RADIUS,FENRIR_ROCK_FLIGHT,FENRIR_BREATH_WARNING,FENRIR_BREATH_IMPACT,fenrirSideSign,FENRIR_HUNT_DISTANCE,FENRIR_HUNT_DELAY,FENRIR_HUNT_COOLDOWN,FENRIR_COUNTER_COOLDOWN,FENRIR_COMBO_BREAK_COOLDOWN,FENRIR_HUNT_LOCK,FENRIR_SIPHON_DURATION,FENRIR_GUARD_TOTAL,FENRIR_GUARD_RAISE,FENRIR_GUARD_LOWER,FENRIR_GUARD_MULTIPLIER,fenrirGuardActive,fenrirGuardAmount,FENRIR_HUMAN_RANGE_SCALE,fenrirHumanZone,FENRIR_REACTIVE_COUNTER,FENRIR_REACTIVE_WINDOW,FENRIR_REACTIVE_COOLDOWN,FENRIR_REACTIVE_SLIDE,fenrirReactiveDodging,tryFenrirReactiveDodge,FENRIR_HUMAN_ATTACK_SPEED,fenrirHumanTime,FENRIR_WOLF_ORDER,FENRIR_BITE_RADIUS,FENRIR_BITE_LOCK,FENRIR_HOWL_SPEED,FENRIR_HOWL_WIDTH,fenrirHowlZone} from './src/fenrir-boss.mjs';
const tick=(g,n=1)=>{for(let i=0;i<n;i++)step(g,.05);};
const jobs=['warrior','mage','archer','fox','cat','flower','summoner'];
test('independent trial does not add a story stage or reinforcements; intro truly pauses',()=>{
 const g=createFenrirBossPreview();assert.equal(stages.length,19);assert.equal(g.enemies.length,1);assert.equal(g.wave,1);assert.equal(g.terrain,null);
 const before=JSON.stringify(g);tick(g,20);assert.equal(JSON.stringify(g),before);
 g.fenrirIntro=false;g.players[0].inv=100;tick(g,400);assert.equal(g.enemies.length,1);
});
test('all twelve human patterns and eight giant wolf patterns scheduled, exact strike zones',()=>{
 const e=makeFenrirBoss(),p={x:480,y:420,facing:-Math.PI/2};const observed=new Set(),strikes=[];const flash=()=>{};const strike=(boss,z,p,opt)=>{strikes.push({p,z,opt,cover:p===FENRIR_WOLF[3]?iceCoverShelters(boss):null,side:boss.iceCover?.side});return 0;};
 for(let i=0;i<1500;i++){tickFenrirBoss(e,.05,p,strike,flash);if(e.telegraph)observed.add(e.telegraph.pattern);if(e.fenrirCast?.pattern===TORNADO_PATTERN)observed.add(TORNADO_PATTERN);}
 for(const a of FENRIR_HUMAN){assert(observed.has(a),a);assert(strikes.some(s=>s.p===a),a);}
 e.hp=Math.ceil(e.maxHp*FENRIR_THRESHOLD);tickFenrirBoss(e,.05,p,strike,flash);assert.equal(e.fenrirForm,'transform');assert.equal(e.fenrirSiphon,0);assert.equal(e.telegraph,null);
 const hp=e.hp;for(let i=0;i<Math.ceil(FENRIR_TRANSFORM/.05)+1;i++)tickFenrirBoss(e,.05,p,strike,flash);assert.equal(e.fenrirForm,'wolf');assert.equal(e.hp,hp);assert.equal(e.phase2,true);
 for(let i=0;i<1700;i++){tickFenrirBoss(e,.05,p,strike,flash);if(e.telegraph)observed.add(e.telegraph.pattern);}
 for(const a of FENRIR_WOLF){assert(observed.has(a),a);assert(strikes.some(s=>s.p===a),a);}
 const x=strikes.find(s=>s.p===FENRIR_WOLF[2]);assert.equal(x.z.length,6);assert(x.z.every(z=>z.shape==='strip'));
 const breath=strikes.find(s=>s.p===FENRIR_WOLF[3]),horizontal=breath.z;assert.equal(breath.cover.length,2);assert(horizontal.some(z=>attackContains({x:breath.side===1?922:38,y:320},z)));for(const sh of breath.cover)assert(!horizontal.some(z=>attackContains({x:sh.rear-breath.side*30,y:sh.y+sh.height/2},z)));
 const stomp=strikes.filter(s=>s.p===FENRIR_WOLF[4]).slice(0,3);assert.equal(stomp.length,3);assert(stomp.every(s=>s.z[0].x===p.x&&s.z[0].y===p.y));
});
test('phase threshold cannot be skipped, no healing on transform, all 7 roles hit head not paws',()=>{
 for(const job of jobs){const g=createFenrirBossPreview(job);g.fenrirIntro=false;const p=g.players[0],e=g.enemies[0];Object.assign(e,{hp:Math.ceil(e.maxHp*FENRIR_THRESHOLD)+1,x:480,y:155,cd:999});Object.assign(p,{x:480,y:235,facing:-Math.PI/2});
  setInput(g,p.id,{action:'attack',aimX:480,aimY:155});tick(g,20);assert.equal(e.hp,Math.ceil(FENRIR_BOSS_HP*FENRIR_THRESHOLD),job);assert.equal(e.fenrirForm,'transform',job);
  const hp=e.hp;tick(g,55);assert.equal(e.fenrirForm,'wolf');assert.equal(e.hp,hp);
  Object.assign(e,{cd:999,telegraph:null,fenrirCast:null,fenrirHowl:null,fenrirBiteAnchor:null,fenrirBiteLand:null,fenrirRocks:null,fenrirGuard:null,recovery:0,x:480,y:155,fenrirSide:'top'});Object.assign(p,{x:675,y:200,facing:-Math.PI/2});p.cooldowns.attack=0;setInput(g,p.id,{action:'attack',aimX:675,aimY:100});tick(g,20);assert.equal(e.hp,hp,job+' paw');
  Object.assign(p,{x:480,y:235,facing:-Math.PI/2});p.cooldowns.attack=0;setInput(g,p.id,{action:'attack',aimX:480,aimY:155});tick(g,20);assert(e.hp<hp,job+' head');
 }
});
test('blood hunt becomes a 12-second on-hit buff, begins on release, capped per cast and expires',()=>{
 const e=makeFenrirBoss(1000),p={x:480,y:230};e.hp=700;let loss=0;
 const step=()=>tickFenrirBoss(e,.05,p,()=>loss,()=>{});
 const cast=i=>{Object.assign(e,{fenrirCycle:FENRIR_HUMAN_ORDER.indexOf(i),cd:0,recovery:0,telegraph:null,fenrirCast:null,fenrirDash:null});step();assert(e.telegraph);while(e.telegraph)step();};
 e.fenrirCycle=FENRIR_HUMAN_ORDER.indexOf(4);e.cd=0;step();assert.equal(e.fenrirSiphon,0);
 while(e.telegraph)step();assert.equal(e.fenrirSiphon,FENRIR_SIPHON_DURATION);assert.equal(e.hp,700);assert(bossHudSummary(e,'芬里爾').compact.includes('嗜血 12s'));
 loss=20;cast(3);assert.equal(e.hp,720);assert(e.fenrirSiphon>10);
 loss=200;cast(2);assert.equal(e.hp,750);assert.equal(e.fenrirHealed,50);
 loss=200;cast(3);assert.equal(e.hp,750);
 loss=0;cast(4);assert.equal(e.fenrirSiphon,FENRIR_SIPHON_DURATION);assert.equal(e.fenrirHealed,0);
 loss=30;cast(3);assert.equal(e.hp,780);assert.equal(e.fenrirHealed,30);
 Object.assign(e,{cd:999,fenrirCast:null,recovery:0});
 for(let i=0;i<Math.ceil(FENRIR_SIPHON_DURATION/.05)+1;i++)step();
 assert.equal(e.fenrirSiphon,0);loss=200;cast(3);assert.equal(e.hp,780);
});
test('persistent blood hunt heals only actual player HP loss, not avoided strikes',()=>{
 for(const inv of [0,10]){
  const g=createFenrirBossPreview(),p=g.players[0],e=g.enemies[0];g.fenrirIntro=false;
  Object.assign(e,{hp:9000,x:480,y:220,fenrirSiphon:12,fenrirCycle:FENRIR_HUMAN_ORDER.indexOf(2),cd:0});Object.assign(p,{x:480,y:350,inv,shield:0,hp:p.maxHp});
  const hp=p.hp,bhp=e.hp;tick(g);while(e.telegraph)tick(g);
  assert.equal(e.hp-bhp,hp-p.hp);if(inv===0)assert(p.hp<hp);else assert.equal(p.hp,hp);
 }
});
test('defeating the development preview gives no story credit or loot',()=>{
 const g=createFenrirBossPreview();g.fenrirIntro=false;const p=g.players[0],profile=JSON.stringify(p.profile);g.enemies[0].hp=0;tick(g);assert.equal(g.phase,'won');assert.equal(JSON.stringify(p.profile),profile);assert.deepEqual(g.enemies,[]);
});
test('status timers expire; recovery lasts its authored time',()=>{
 const g=createFenrirBossPreview();g.fenrirIntro=false;const e=g.enemies[0];Object.assign(e,{recovery:1.5,cd:1.5,armor:.5,frozen:.5,slow:.5,foxVulnerable:.5,hit:.1});tick(g,10);
 assert(e.recovery>.98&&e.recovery<1.02);assert(e.armor<1e-8);assert(e.frozen<1e-8);assert(e.slow<1e-8);assert(e.foxVulnerable<1e-8);assert.equal(e.hit,0);
});

test('portrait: fixed camera zoom fits giant head at entry and during a side breath when player is nearby',()=>{
 const e=makeFenrirBoss();e.fenrirForm='wolf';e.x=480;e.y=155;assert.equal(fenrirBossCameraCenter({x:480},e),480);
 e.fenrirSide='right';e.x=785;e.y=320;const x=fenrirBossCameraCenter({x:480},e);
 assert(x+240>=820+112);assert(x-240<=480-24);assert(x<=720);
});

test('giant wolf claw attacks preserve the same rigid paw artwork and uniform size throughout all poses',()=>{
 const e=makeFenrirBoss();Object.assign(e,{fenrirForm:'wolf',fenrirSide:'top',x:480,y:155});
 for(const paw of [-1,1]){
  const idle=fenrirPawPose(e,paw);
  for(const pattern of FENRIR_WOLF){
   for(const attackPaw of [-1,1]){
    for(let i=0;i<=65;i++){
     e.fenrirCast={pattern,paw:attackPaw,left:.65-i*.01,total:.65};
     const pose=fenrirPawPose(e,paw);
     assert.equal(pose.size,idle.size);assert.equal(pose.frame,idle.frame);
     assert(Number.isFinite(pose.angle));assert(Math.abs(pose.y-idle.y)<=66);
     if(i===65)assert.deepEqual(pose,idle);
    }
    delete e.fenrirCast;
    e.telegraph={pattern,paw:attackPaw,remaining:.2,total:1};
    const lifted=fenrirPawPose(e,paw);assert.equal(lifted.size,idle.size);assert.equal(lifted.frame,idle.frame);
    delete e.telegraph;
   }
  }
 }
});

test('crossing claw locks onto its target then preserves four actual diamond safe pockets',()=>{
 const pockets=[{x:480,y:320},{x:400,y:400},{x:560,y:400},{x:480,y:480}];
 const danger={x:480,y:400};
 for(const [i,point] of [...pockets,danger].entries()){
  const g=createFenrirBossPreview();g.fenrirIntro=false;
  const e=g.enemies[0],p=g.players[0];
  Object.assign(e,{fenrirForm:'wolf',fenrirSide:'top',phase2:true,hp:1260,x:480,y:155,fenrirCycle:2,cd:0,recovery:0});
  Object.assign(p,{...danger,inv:0,hp:p.maxHp,shield:0,dodge:null});
  tick(g);while(!e.telegraph.clawLocked)tick(g);
  assert.equal(e.telegraph.pattern,FENRIR_WOLF[2]);const q=e.telegraph,zones=[q,...q.extra];
  assert.equal(zones.length,6);
  for(const pocket of pockets)assert(zones.every(z=>!attackContains(pocket,z,35)),JSON.stringify(pocket));
  assert(zones.some(z=>attackContains(danger,z)));
  // The fixture places the player at a geometric probe after lock. Actual
  // reachable walking paths are verified separately below.
  Object.assign(p,point);const before=p.hp;while(e.telegraph)tick(g);
  assert.equal(e.fenrirCast?.pattern,FENRIR_WOLF[2]);
  if(i<4)assert.equal(p.hp,before,'safe pocket '+i);else assert(p.hp<before,'claw lane deals actual damage');
  assert.equal(p.x,point.x);assert.equal(p.y,point.y);
 }
});

test('all three stomp warnings and impacts hide the head continuously; paw stays fixed-size at the actual landing point',()=>{
 const e=makeFenrirBoss(),p={x:600,y:400};Object.assign(e,{fenrirForm:'wolf',fenrirCycle:4,cd:0,phase2:true});
 const stamps=[];let hidden=false,ended=false;
 for(let i=0;i<160;i++){
  tickFenrirBoss(e,.05,p,(boss,z,pattern)=>{
   assert(fenrirBossHidden(boss),'counterattack during impact must see hidden boss');
   if(pattern===FENRIR_ROCK)return 0;
   assert.equal(pattern,FENRIR_WOLF[4]);
   const pose=fenrirStompFootPose(boss);assert.equal(pose.x,z[0].x);assert(Math.abs(pose.y+pose.size*FENRIR_STOMP_CONTACT-z[0].y)<1e-7);assert.equal(pose.size,FENRIR_STOMP_SIZE);assert(pose.planted);assert(pose.frame>=2);
   stamps.push(z[0].x);return 0;
  },()=>{});
  if(fenrirBossHidden(e)){hidden=true;const foot=fenrirStompFootPose(e);assert.equal(foot.size,FENRIR_STOMP_SIZE);if(e.telegraph)assert(foot.frame<2);
   assert.equal(fenrirBossCameraCenter({x:100},e),240);assert(bossHudSummary(e,'芬里爾',false).compact.includes('無法攻擊'));
  }else if(hidden){ended=true;assert.equal(stamps.length,3);assert.equal(fenrirStompFootPose(e),null);assert(e.recovery>0);break;}
 }
 assert(ended);assert(stamps.every(x=>x===p.x));
});
test('stomp hides target from all seven classes, attacks and skills cannot damage it, then head takes damage again',()=>{
 for(const job of jobs){
  const g=createFenrirBossPreview(job),p=g.players[0],e=g.enemies[0];g.fenrirIntro=false;
  Object.assign(e,{fenrirForm:'wolf',phase2:true,hp:1260,x:480,y:155,fenrirCycle:4,cd:0,recovery:0});
  Object.assign(p,{x:480,y:235,facing:-Math.PI/2,inv:100});
  tick(g);assert(fenrirBossHidden(e));
  const hp=e.hp;let ticks=0;
  while(fenrirBossHidden(e)&&ticks<160){
   assert.equal(autoBasicTarget(g,p),null,job);assert.equal(chooseCombatTarget(g.enemies,p,g.walls),null,job);
   const action=['attack','skill','skill1','skill2','skill3'][Math.floor(ticks/4)%5];
   p.cooldowns[action]=0;p.mp=p.maxMp;
   setInput(g,p.id,{action,aimX:480,aimY:155});tick(g);
   assert.equal(e.hp,hp,job+' '+action+' frame '+ticks);
   ticks++;
  }
  assert(ticks>50&&ticks<160,job);assert(!fenrirBossHidden(e));
  // The recovery window restores the real head target, not only its artwork.
  g.projectiles=[];p.cast=null;p.chargeMotion=null;
  Object.assign(p,{x:480,y:235,facing:-Math.PI/2});p.cooldowns.attack=0;
  assert.equal(chooseCombatTarget(g.enemies,p,g.walls),e);
  setInput(g,p.id,{action:'attack',aimX:480,aimY:155});tick(g,18);assert(e.hp<hp,job);
 }
});
test('stomp itself continues hitting players normally while the head is hidden',()=>{
 const g=createFenrirBossPreview(),p=g.players[0],e=g.enemies[0];g.fenrirIntro=false;
 Object.assign(e,{fenrirForm:'wolf',phase2:true,hp:1260,x:480,y:155,fenrirCycle:4,cd:0,recovery:0});
 Object.assign(p,{x:710,y:390,hp:p.maxHp,inv:0});
 const hp=p.hp;tick(g,30);assert(fenrirBossHidden(e));assert(p.hp<hp);assert.equal(e.hp,1260);
});

test('stomp atlas uses separately painted planted and raised poses, with uniform scale and true contact pivot',()=>{
 const e=makeFenrirBoss();Object.assign(e,{fenrirForm:'wolf',telegraph:{pattern:FENRIR_WOLF[4],paw:1,remaining:.14,total:.65}});
 const raised=fenrirStompFootPose(e);assert.equal(raised.frame,1);assert(raised.reach>0&&raised.reach<1);
 e.telegraph=null;e.fenrirCast={pattern:FENRIR_WOLF[4],paw:1,left:.65,total:.65};
 const planted=fenrirStompFootPose(e);assert.equal(planted.frame,3);assert.equal(planted.size,raised.size);assert.equal(planted.y+planted.size*FENRIR_STOMP_CONTACT,390);
 e.fenrirCast.left=.03;const lift=fenrirStompFootPose(e);assert.equal(lift.frame,1);assert.equal(lift.size,planted.size);assert(lift.y<planted.y);
});

test('both giant claw attacks have exactly three separately warned, differently aimed strikes and only then recovery',()=>{
 for(const patternIndex of [0,2])for(const side of [-1,1]){
  const e=makeFenrirBoss();Object.assign(e,{fenrirForm:'wolf',phase2:true,hp:1260,fenrirCycle:patternIndex,cd:0});
  const p={x:480+side*100,y:400},strikes=[],warnings=new Map();
  for(let i=0;i<180;i++){
   tickFenrirBoss(e,.05,p,(boss,z,pattern)=>{
    assert.equal(pattern,FENRIR_WOLF[patternIndex]);assert(!fenrirBossHidden(boss));strikes.push({z,segment:boss.fenrirCast.segment});
    assert.deepEqual(z,warnings.get(boss.fenrirCast.segment));return 0;
   },()=>{});
   const q=e.telegraph;
   if(q?.clawLocked&&!warnings.has(q.segment)){
    const {extra,...z}=q;z.remaining=0;warnings.set(q.segment,[z,...extra]);
    assert(q.total>=1);assert(bossHudSummary(e,'芬里爾').action.includes((q.segment+1)+'/3'));
    if(patternIndex===2){
     const cos=Math.cos(q.crossAngle),sin=Math.sin(q.crossAngle);
     for(const [dx,dy] of [[0,-80],[-80,0],[80,0],[0,80]]){
      const pocket={x:q.crossX+dx*cos-dy*sin,y:q.crossY+dx*sin+dy*cos};
      assert([q,...q.extra].every(z=>!attackContains(pocket,z,35)),JSON.stringify(pocket));
     }
    }
   }
   if(e.recovery>0)break;
  }
  assert.deepEqual(strikes.map(s=>s.segment),[0,1,2]);
  const allDirections=new Set(strikes.map(s=>s.z[0].angle.toFixed(5)));assert.equal(allDirections.size,3);
  const allEnds=new Set(strikes.map(s=>{const z=s.z[0];return [Math.round(z.x+Math.cos(z.angle)*z.radius),Math.round(z.y+Math.sin(z.angle)*z.radius)].join(',');}));assert.equal(allEnds.size,3);
  assert(e.recovery>0);
 }
});

test('seven roles can walk, without dodge or immunity, to fresh safe positions on all three claw strikes',()=>{
 for(const job of jobs)for(const cycle of [0,2])for(const initial of [{x:480,y:235},{x:610,y:400},{x:60,y:65},{x:900,y:575}]){
  const g=createFenrirBossPreview(job);g.fenrirIntro=false;const e=g.enemies[0],p=g.players[0];
  Object.assign(e,{fenrirForm:'wolf',phase2:true,fenrirSide:'top',hp:1260,x:480,y:155,fenrirCycle:cycle,cd:0,recovery:0});
  Object.assign(p,{...initial,inv:0,shield:0,hp:p.maxHp});
  const hp=p.hp;let seen=new Set(),target=null;
  for(let t=0;t<160;t++){
   const q=e.telegraph;
   if(q&&!q.clawLocked)target=null;
   if(q?.clawLocked&&!seen.has(q.segment)){
    seen.add(q.segment);
    const zones=[q,...q.extra];let best=Infinity;target=null;
    for(let y=45;y<=595;y+=5)for(let x=45;x<=915;x+=5){
     const d=Math.hypot(x-p.x,y-p.y);
     if(d>=best||zones.some(z=>attackContains({x,y},z,22)))continue;
     target={x,y};best=d;
    }
    assert(target&&best<110,job+' safe point distance '+best+' at '+JSON.stringify(initial));
   }
   // No dodges, no teleporting: actual normal movement along the nearest exit.
   const d=target?Math.hypot(target.x-p.x,target.y-p.y):0;
   setInput(g,p.id,{dx:d>5?(target.x-p.x)/d:0,dy:d>5?(target.y-p.y)/d:0});
   tick(g);assert.equal(p.hp,hp,job+' cycle '+cycle+' frame '+t);
   if(e.recovery>0)break;
  }
  assert.equal(seen.size,3,job);assert(e.recovery>0);
 }
});

test('each of the three claw warnings produces one real hit even where six lanes intersect',()=>{
 for(const cycle of [0,2]){
  const g=createFenrirBossPreview(),p=g.players[0],e=g.enemies[0];g.fenrirIntro=false;
  Object.assign(e,{fenrirForm:'wolf',phase2:true,fenrirSide:'top',hp:1260,fenrirCycle:cycle,cd:0,recovery:0});
  Object.assign(p,{x:480,y:235,inv:0,shield:0,hp:p.maxHp});
  const losses=[];let hp=p.hp,seen=new Set();
  for(let t=0;t<160;t++){
   const q=e.telegraph;
   if(q?.clawLocked&&!seen.has(q.segment)){seen.add(q.segment);assert([q,...q.extra].some(z=>attackContains(p,z)));}
   tick(g);if(p.hp<hp){losses.push(hp-p.hp);hp=p.hp;}
   if(e.recovery>0)break;
  }
  assert.equal(losses.length,3);assert(losses.every(n=>n===losses[0]));assert(hp>0);
 }
});

test('standing beside the wolf head no longer avoids either claw for any playable role',()=>{
 for(const job of jobs)for(const cycle of [0,2])for(const point of [{x:480,y:220},{x:408,y:155},{x:552,y:155}]){
  const g=createFenrirBossPreview(job,{...freshProfile(),level:60});g.fenrirIntro=false;
  const p=g.players[0],e=g.enemies[0];Object.assign(e,{fenrirForm:'wolf',phase2:true,hp:1260,fenrirCycle:cycle,cd:0,recovery:0,x:480,y:155,fenrirSide:'top'});
  Object.assign(p,{...point,inv:0,shield:0,hp:p.maxHp});
  const hp=p.hp;tick(g);while(e.telegraph)tick(g);
  assert(p.hp<hp,job+' '+cycle+' '+JSON.stringify(point));
 }
});

test('each tracked claw follows the moving player, locks once, and hits exactly the last visible zone',()=>{
 for(const cycle of [0,2]){
  const e=makeFenrirBoss();Object.assign(e,{fenrirForm:'wolf',phase2:true,hp:1260,fenrirCycle:cycle,cd:0});
  const p={x:480,y:235};let locked=new Map(),first=new Map(),strikes=[];
  const geometry=q=>[q,...q.extra].map(({x,y,shape,angle,radius,halfWidth})=>({x,y,shape,angle,radius,halfWidth}));
  for(let i=0;i<180;i++){
   const old=e.telegraph;
   // Change the aim continuously during the windup, then move even after lock.
   if(old&&!old.clawLocked){p.x+=old.segment===1?-10:10;p.y+=3;}
   else if(old?.clawLocked){p.x+=1;p.y+=2;}
   tickFenrirBoss(e,.05,p,(boss,z,pattern)=>{
    assert.deepEqual(geometry({...z[0],extra:z.slice(1)}),locked.get(boss.fenrirCast.segment));
    strikes.push(boss.fenrirCast.segment);return 0;
   },()=>{});
   const q=e.telegraph;
   if(q){
    if(!first.has(q.segment))first.set(q.segment,geometry(q));
    if(!q.clawLocked){
     assert.equal(q.aimX,p.x);assert.equal(q.aimY,p.y);assert([q,...q.extra].some(z=>attackContains(p,z)));
    }else if(!locked.has(q.segment)){
     assert(q.remaining<=FENRIR_CLAW_LOCK&&q.remaining>FENRIR_CLAW_LOCK-.051);
     assert.notDeepEqual(geometry(q),first.get(q.segment));
     assert([q,...q.extra].some(z=>attackContains({x:q.aimX,y:q.aimY},z)));
     locked.set(q.segment,geometry(q));
    }else assert.deepEqual(geometry(q),locked.get(q.segment),'no retarget after lock');
    assert(bossHudSummary(e,'芬里爾').action.includes(q.clawLocked?'鎖定':'追蹤'));
   }
   if(e.recovery>0)break;
  }
  assert.deepEqual(strikes,[0,1,2]);assert.equal(locked.size,3);
 }
});

test('public stage-20 trial uses the supplied character level and build, without experience, loot, story credit or checkpoint',()=>{
 for(const outcome of ['won','lost']){
  const original={...freshProfile(),level:27,xp:19,materials:206,wins:9,kills:140,clears:{forest:1,marsh:1},upgrades:[2,1,0,0]};
  const snapshot=JSON.stringify(original),g=createFenrirBossPreview('mage',original),p=g.players[0];
  assert.equal(p.profile.level,27);assert.equal(p.profile.xp,19);assert.equal(p.profile.materials,206);assert.deepEqual(p.profile.upgrades,[2,1,0,0]);assert.equal(g.enemies.length,1);assert.equal(g.discoveryPlan,null);
  assert.equal(isActiveRun(g),false);assert.equal(makeRunCheckpoint(g,original,'trial'),null);
  const profile=JSON.stringify(p.profile);g.fenrirIntro=false;
  if(outcome==='won')g.enemies[0].hp=0;else p.hp=0;tick(g);
  assert.equal(g.phase,outcome);assert.equal(JSON.stringify(p.profile),profile);assert.equal(JSON.stringify(original),snapshot);assert.equal(nextStoryStage(g,p),null);
  const report=resultReport({phase:g.phase,profile:p.profile,bossTrial:true,time:g.time});assert(report.metrics.some(([label,value])=>label==='本次經驗'&&value==='0'));assert(report.metrics.some(([label,value])=>label==='正式通關紀錄'&&value==='不計入'));
 }
});

test('stage 20 uses a 12000 HP pool and +50% normalized defenses only in wolf form',()=>{
 const e=makeFenrirBoss();assert.equal(e.hp,12000);assert.equal(e.maxHp,FENRIR_BOSS_HP);
 assert.equal(FENRIR_WOLF_DEFENSE,1.5);assert.equal(fenrirDefenseMultiplier(e),1);
 assert.equal(fenrirReceivedDamage(e,120),120);
 e.fenrirForm='transform';assert.equal(fenrirDefenseMultiplier(e),1);
 e.fenrirForm='wolf';assert.equal(fenrirDefenseMultiplier(e),2/3);
 assert.equal(fenrirReceivedDamage(e,120),80);assert.equal(fenrirReceivedDamage(e,1),1);assert.equal(fenrirReceivedDamage(e,0),0);
 assert.equal(fenrirDefenseMultiplier({kind:'boss',fenrirForm:'wolf'}),1);
 assert.match(bossHudSummary(e,'芬里爾').full,/物防\/魔防 \+50%/);
});

test('actual attacks and first skill from all seven public classes respect wolf defense',async()=>{
 const {fixture,seeded}=await import('./scripts/balance-harness.mjs');
 for(const job of jobs)for(const action of ['attack','skill']){
  const [human,wolf]=['human','wolf'].map(form=>seeded(123,()=>{
   const g=createFenrirBossPreview(job,fixture(job,60,'regular')),p=g.players[0],e=g.enemies[0];g.fenrirIntro=false;
   Object.assign(e,{fenrirForm:form,x:480,y:155,hp:8000,cd:999,fenrirSide:'top',phase2:form==='wolf'});
   Object.assign(p,{x:480,y:231,facing:-Math.PI/2});
   setInput(g,p.id,{action,aimX:480,aimY:155});tick(g,60);return 8000-e.hp;
  }));
  assert(human>0,job+' '+action);assert(Math.abs(wolf-human*2/3)<=3,job+' '+action+' '+human+'→'+wolf);
 }
});
test('wolf defense mitigates real DOT ticks without reducing human-form damage',()=>{
 for(const form of ['human','wolf']){
  const g=createFenrirBossPreview(),e=g.enemies[0];g.fenrirIntro=false;
  Object.assign(e,{hp:8000,fenrirForm:form,cd:999,dot:90,dotTick:.01,dotUntil:2});
  tick(g);assert.equal(8000-e.hp,form==='wolf'?60:90);
 }
});
test('precomputed summon bat beam and fox charge burst cannot bypass beast defense',async()=>{
 const {fixture,seeded}=await import('./scripts/balance-harness.mjs');
 for(const job of ['summoner','fox']){
  const [human,wolf]=['human','wolf'].map(form=>seeded(123,()=>{
   const g=createFenrirBossPreview(job,fixture(job,60,'regular')),p=g.players[0],e=g.enemies[0];g.fenrirIntro=false;
   Object.assign(e,{fenrirForm:form,x:480,y:155,hp:8000,cd:999,fenrirSide:'top',phase2:form==='wolf'});
   Object.assign(p,{x:480,y:215,facing:-Math.PI/2});
   setInput(g,p.id,{action:'basicStart',aimX:e.x,aimY:e.y});tick(g,41);
   setInput(g,p.id,{action:'basicRelease',aimX:e.x,aimY:e.y});tick(g,85);
   return 8000-e.hp;
  }));
  assert(human>0,job);assert(Math.abs(wolf-human*2/3)<=2,job+' '+human+'→'+wolf);
 }
});

test('five additional human patterns produce independently warned, exact impact regions in a complete alternating rotation',()=>{
 const cases=[1,2,2,3,2];
 for(let index=5;index<10;index++){
  const e=makeFenrirBoss(),p={x:480,y:350,facing:0};Object.assign(e,{fenrirCycle:FENRIR_HUMAN_ORDER.indexOf(index),cd:0,x:480,y:230});
  const got=[],warnings=[];let prior=null;const pattern=FENRIR_HUMAN[index];
  const coords=z=>({x:z.x,y:z.y,radius:z.radius,inner:z.inner,shape:z.shape,angle:z.angle,halfWidth:z.halfWidth,halfAngle:z.halfAngle});
  for(let i=0;i<250;i++){
   tickFenrirBoss(e,.05,p,(boss,z,pat)=>{assert.equal(pat,pattern);got.push(z.map(coords));return 0;},()=>{});
   if(e.telegraph&&e.telegraph!==prior){const q=e.telegraph;prior=q;
    assert.equal(q.pattern,pattern);assert.equal(q.segment,warnings.length);assert.equal(q.segments,cases[index-5]);assert(q.total>=fenrirHumanTime(.78));
    warnings.push([q,...q.extra].map(coords));if(index!==5)assert(bossHudSummary(e,'芬里爾').action.includes((q.segment+1)+'/'+q.segments));else assert.equal(q.total,PULL_WARNING);
   }
   if(e.recovery>0)break;
  }
  assert.equal(got.length,cases[index-5]);assert.deepEqual(got,warnings);
  // Every damage segment has a genuine safe region as well as a hit region.
  for(const zones of got){
   assert(zones.some(z=>attackContains(z.shape==='strip'?{x:z.x+Math.cos(z.angle)*z.radius/2,y:z.y+Math.sin(z.angle)*z.radius/2}: {x:z.x+(z.inner||0)+5,y:z.y},z)));
   assert(Array.from({length:9},(_,i)=>Array.from({length:5},(_,j)=>({x:80+i*100,y:100+j*100}))).flat().some(pos=>zones.every(z=>!attackContains(pos,z,10))));
  }
  if(index===6){assert(!attackContains({x:e.x,y:e.y},got[0][0]));assert(attackContains({x:e.x,y:e.y},got[1][0]));}
  if(index===9){assert.equal(got[0].length,2);assert.equal(got[1].length,1);assert(got[0].every(z=>!attackContains(p,z)));assert(attackContains(p,got[1][0]));}
 }
});
test('new human attacks stop on transformation; wolf skills, threshold and defense stay unchanged',()=>{
 const e=makeFenrirBoss(),p={x:480,y:350};e.fenrirCycle=FENRIR_HUMAN_ORDER.indexOf(5);e.cd=0;
 tickFenrirBoss(e,.05,p,()=>0,()=>{});assert.equal(e.telegraph.pattern,FENRIR_HUMAN[5]);e.hp=3600;
 tickFenrirBoss(e,.05,p,()=>{throw Error('no hit during transform');},()=>{});
 assert.equal(e.fenrirForm,'transform');assert.equal(e.telegraph,null);
 for(let i=0;i<49;i++)tickFenrirBoss(e,.05,p,()=>0,()=>{});
 assert.equal(e.fenrirForm,'wolf');assert.equal(e.fenrirCycle,e.fenrirWolfOrder[0]);assert.equal(fenrirDefenseMultiplier(e),2/3);assert.equal(e.hp,3600);
});

test('all five new skills hit inside and miss outside their actual displayed regions in the live engine',()=>{
 for(let index=5;index<10;index++)for(const danger of [true,false]){
  const g=createFenrirBossPreview('warrior'),e=g.enemies[0],p=g.players[0];g.fenrirIntro=false;
  Object.assign(e,{fenrirCycle:FENRIR_HUMAN_ORDER.indexOf(index),cd:0,x:480,y:230});Object.assign(p,{x:480,y:350,inv:0,shield:0});
  tick(g);assert.equal(e.telegraph.pattern,FENRIR_HUMAN[index]);
  const z=[e.telegraph,...e.telegraph.extra];
  const positions=Array.from({length:17},(_,i)=>Array.from({length:10},(_,j)=>({x:55+i*53,y:55+j*54}))).flat();
  const pos=positions.find(pos=>z.some(q=>attackContains(pos,q))===danger);assert(pos);
  Object.assign(p,pos);const hp=p.hp;
  tick(g,Math.ceil(e.telegraph.remaining/.05)+1);
  assert.equal(p.hp<hp,danger,FENRIR_HUMAN[index]+' '+danger);
  assert(g.fx.some(f=>f.kind==='fenrirStrike'&&f.pattern===FENRIR_HUMAN[index]));
 }
});

test('all 12 human attacks advance through multiple authored windup, impact and recovery poses without altering timing',()=>{
 for(const pattern of FENRIR_HUMAN){
  const e=makeFenrirBoss();const wind=new Set(),impact=new Set();
  for(let i=0;i<=100;i++){e.telegraph={pattern,total:1,remaining:1-i/100};wind.add(fenrirHumanPose(e));}
  delete e.telegraph;
  for(let i=0;i<=100;i++){e.fenrirCast={pattern,total:.65,left:.65*(1-i/100)};impact.add(fenrirHumanPose(e));}
  assert(wind.size>=4,pattern+' windup');assert(impact.size>=3,pattern+' impact');
  assert([...wind,...impact].every(x=>x>=0&&x<16));
 }
 for(let row=0;row<4;row++){
  const frames=new Set(Array.from({length:101},(_,i)=>fenrirInkFrame(row,i/100)));
  assert.equal(frames.size,FENRIR_INK_FRAMES);assert.equal(Math.min(...frames),row*12);assert.equal(Math.max(...frames),row*12+11);
 }
});

test('side breath randomly selects either edge, drops two cover blocks before the full-map warning, and only shadows are safe',()=>{
 for(const [roll,side] of [[.49,-1],[.5,1]]){
  const e=makeFenrirBoss();Object.assign(e,{fenrirForm:'wolf',phase2:true,hp:4800,fenrirCycle:3,cd:0});const p={x:480,y:320};let zones,iceHits=0;
  const next=()=>tickFenrirBoss(e,.05,p,(_,z,pattern)=>{if(pattern===FENRIR_ICE_DROP)iceHits++;else if(pattern===FENRIR_WOLF[3])zones=z;return 0;},()=>{},()=>roll);
  next();assert(e.iceCover);assert(!e.telegraph);while(!e.telegraph)next();
  assert.equal(iceHits,2);assert(iceCoverReady(e));assert.equal(fenrirSideSign(e),side);assert.equal(e.telegraph.total,FENRIR_BREATH_WARNING);
  assert.equal(Math.sign(Math.cos(e.telegraph.angle)),-side);
  const warnings=[e.telegraph,...e.telegraph.extra];assert(warnings.some(z=>attackContains(p,z)));
  for(const safe of iceCoverShelters(e)){const loc={x:side===1?safe.rear-30:safe.rear+30,y:safe.y+safe.height/2};assert(warnings.every(z=>!attackContains(loc,z)));}
  assert.equal(fenrirPawPose(e,1).y,490);
  const camera=fenrirBossCameraCenter(p,e);assert(Math.abs(camera-(e.x+side*35))+112<=240);
  while(e.telegraph)next();
  assert.equal(zones.length,5);assert.equal(e.fenrirCast.total,FENRIR_BREATH_IMPACT);assert(e.iceCover);
  while(e.fenrirCast)next();assert(!e.iceCover);
 }
});
test('stomp follows moving player until each lock, then three true contact footprints match the final warnings',()=>{
 const e=makeFenrirBoss();Object.assign(e,{fenrirForm:'wolf',phase2:true,hp:3600,fenrirCycle:4,cd:0});
 const p={x:480,y:320},locked=new Map(),impact=[];
 for(let n=0;n<180;n++){
  p.x=300+n*3;p.y=200+n*2;
  tickFenrirBoss(e,.05,p,(boss,z,pattern)=>{if(pattern===FENRIR_ROCK)return 0;assert.equal(pattern,FENRIR_WOLF[4]);const q=locked.get(boss.fenrirCast.segment);assert.deepEqual([z[0].x,z[0].y],[q.x,q.y]);const paw=fenrirStompFootPose(boss);assert.equal(paw.x,q.x);assert.equal(paw.contactY,q.y);impact.push(boss.fenrirCast.segment);return 0;},()=>{},()=>.99);
  const q=e.telegraph;if(q){if(!q.stompLocked){assert.equal(q.x,p.x);assert.equal(q.y,p.y);}else if(!locked.has(q.segment)){assert(q.remaining<=FENRIR_STOMP_LOCK+1e-8);locked.set(q.segment,{x:q.x,y:q.y});}else assert.deepEqual({x:q.x,y:q.y},locked.get(q.segment));}
  if(e.recovery>0)break;
 }
 assert.deepEqual(impact,[0,1,2]);assert.equal(new Set([...locked.values()].map(q=>q.x)).size,3);
});
test('each of the three stomps always launches one to three independently aimed shards and group impact uses their exact frozen zones',()=>{
 for(const [roll,count] of [[0,1],[.34,2],[.999,3]])for(const initial of [{x:480,y:320},{x:50,y:60},{x:910,y:580}]){
  const e=makeFenrirBoss();Object.assign(e,{fenrirForm:'wolf',phase2:true,hp:3600,fenrirCycle:4,cd:0});const p={...initial},hits=[],fx=[],groups=[];
  let last=-1;const positions=new Map();
  for(let n=0;n<180;n++){
   tickFenrirBoss(e,.05,p,(boss,z,k)=>{hits.push({k,z,n});return 0;},(kind,x,y,r,id,a)=>fx.push({kind,x,y,r,a,n}),()=>roll);
   if(e.fenrirRocks?.length){
    const rocks=e.fenrirRocks,seg=rocks[0].stompSegment;
    if(seg!==last){
     last=seg;assert.equal(rocks.length,count);
     assert.equal(rocks.filter(r=>r.targeted).length,1);
     assert.equal(rocks[0].x,p.x);assert.equal(rocks[0].y,p.y);
     const coords=rocks.map(({x,y,radius})=>({x,y,radius}));groups.push({n,coords});positions.set(seg,coords);
     for(const [i,r] of rocks.entries()){
      assert.equal(r.radius,FENRIR_ROCK_RADIUS);
      assert(r.x>=45&&r.x<=915&&r.y>=55&&r.y<=585);
      for(const other of rocks.slice(0,i))assert(Math.hypot(r.x-other.x,r.y-other.y)>=2*FENRIR_ROCK_RADIUS+16);
     }
     p.x=Math.min(910,p.x+7);p.y=Math.min(580,p.y+3); // cannot redirect existing rocks
    }else assert.deepEqual(rocks.map(({x,y,radius})=>({x,y,radius})),positions.get(seg));
   }
   if(e.recovery>0)break;
  }
  assert.equal(hits.filter(h=>h.k===FENRIR_WOLF[4]).length,3);
  const shards=hits.filter(h=>h.k===FENRIR_ROCK);
  assert.equal(shards.length,3);assert.equal(groups.length,3);
  for(const [i,hit] of shards.entries()){assert.deepEqual(hit.z,groups[i].coords);assert(hit.n-groups[i].n>=10);}
  assert.equal(fx.filter(f=>f.a?.airborne).length,3*count);assert.equal(e.fenrirRocks,undefined);
 }
 assert.equal(FENRIR_ROCK_MAX,3);assert.equal(FENRIR_ROCK_FLIGHT,.55);
});
test('actual engine targeted and random shard damage lands after flight and can be avoided independently',()=>{
 for(const mode of ['target','random','safe']){
  const g=createFenrirBossPreview(),p=g.players[0],e=g.enemies[0];g.fenrirIntro=false;
  Object.assign(e,{fenrirForm:'wolf',phase2:true,hp:3600,fenrirCycle:4,cd:0});Object.assign(p,{x:480,y:320,inv:0,shield:0,hp:p.maxHp});
  const old=Math.random;Math.random=()=>.99;
  try{
   for(let i=0;i<40&&!e.fenrirRocks?.length;i++)tick(g);
   assert.equal(e.fenrirRocks.length,3);const hp=p.hp;
   if(mode==='random')Object.assign(p,{x:e.fenrirRocks[1].x,y:e.fenrirRocks[1].y});
   if(mode==='safe'){
    const safe=Array.from({length:9},(_,i)=>Array.from({length:5},(_,j)=>({x:80+i*100,y:110+j*100}))).flat().find(z=>e.fenrirRocks.every(r=>!attackContains(z,r,15)));
    assert(safe);Object.assign(p,safe);
   }
   for(let i=0;i<8;i++)tick(g);assert.equal(p.hp,hp,'must not hit before landing');
   for(let i=0;i<4;i++)tick(g);assert(!e.fenrirRocks);
   if(mode==='safe')assert.equal(p.hp,hp);else assert(p.hp<hp,mode);
  }finally{Math.random=old;}
 }
});
test('all seven classes can walk out of tracked stomp on all three hits, including arena edges',()=>{
 for(const job of jobs)for(const initial of [{x:480,y:320},{x:50,y:60},{x:910,y:580}]){
  const g=createFenrirBossPreview(job);g.fenrirIntro=false;const e=g.enemies[0],p=g.players[0];Object.assign(e,{fenrirForm:'wolf',phase2:true,hp:3600,fenrirCycle:4,cd:0});Object.assign(p,{...initial,inv:0,shield:0,hp:p.maxHp});
  const hp=p.hp,seen=new Set(),rockSeen=new Set();let goal=null;
  const old=Math.random;Math.random=()=>.99;
  try{for(let t=0;t<180;t++){
   const q=e.telegraph;
   if(q?.stompLocked&&!seen.has(q.segment)){
    seen.add(q.segment);let best=Infinity;goal=null;
    for(let y=45;y<=595;y+=5)for(let x=45;x<=915;x+=5){const d=Math.hypot(x-p.x,y-p.y);if(d<best&&!attackContains({x,y},q,12)){goal={x,y};best=d;}}
    assert(goal&&best<165,job+' '+best);
   }else if(q&&!q.stompLocked)goal=null;
   const rocks=e.fenrirRocks||[],seg=rocks[0]?.stompSegment;
   if(rocks.length&&!rockSeen.has(seg)){
    rockSeen.add(seg);let best=Infinity;goal=null;
    for(let y=45;y<=595;y+=5)for(let x=45;x<=915;x+=5){
     const d=Math.hypot(x-p.x,y-p.y);if(d<best&&rocks.every(r=>!attackContains({x,y},r,12))){goal={x,y};best=d;}
    }
    assert(goal&&best<80,job+' rock '+best);
   }
   const d=goal?Math.hypot(goal.x-p.x,goal.y-p.y):0;
   setInput(g,p.id,{dx:d>5?(goal.x-p.x)/d:0,dy:d>5?(goal.y-p.y)/d:0});
   tick(g);assert.equal(p.hp,hp,job+' '+t);
   if(e.recovery>0)break;
  }}finally{Math.random=old;}
  assert.equal(seen.size,3);assert.equal(rockSeen.size,3);assert(e.recovery>0);
 }
});

test('human pursuit requires sustained far distance, prioritizes mobility without skipping scheduled moves',()=>{
 const e=makeFenrirBoss(),p={x:480,y:505,facing:-Math.PI/2};Object.assign(e,{x:480,y:150,fenrirCycle:FENRIR_HUMAN_ORDER.indexOf(5),cd:999});
 const next=()=>tickFenrirBoss(e,.05,p,()=>0,()=>{});
 for(let n=0;n<Math.ceil(FENRIR_HUNT_DELAY/.05)-1;n++)next();assert(e.fenrirFarTime<FENRIR_HUNT_DELAY);
 p.y=200;next();assert.equal(e.fenrirFarTime,0);
 p.y=505;for(let n=0;n<Math.ceil(FENRIR_HUNT_DELAY/.05)+1;n++)next();assert.equal(e.fenrirFarTime,FENRIR_HUNT_DELAY);
 e.cd=0;next();assert.equal(e.telegraph.pattern,FENRIR_HUMAN[3]);assert.equal(e.telegraph.pursuit,true);assert.equal(e.fenrirCycle,FENRIR_HUMAN_ORDER.indexOf(5));assert(e.fenrirHuntCooldown<=FENRIR_HUNT_COOLDOWN);
 assert(Math.hypot(p.x-e.x,p.y-e.y)>300);while(!e.telegraph.pursuitLocked)next();assert(Math.hypot(p.x-e.x,p.y-e.y)<100);
 // A near player does not retrigger the priority, even after time passes.
 while(e.telegraph||e.fenrirCast||e.recovery>0)next();
 e.cd=0;next();assert.equal(e.telegraph.pattern,FENRIR_HUMAN[5]);assert(!e.telegraph.pursuit);assert.equal(e.fenrirCycle,FENRIR_HUMAN_ORDER.indexOf(5)+1);
});
test('priority dash locks three newly aimed lanes and does not move the warning after it is placed',()=>{
 const e=makeFenrirBoss(),p={x:480,y:520};Object.assign(e,{x:480,y:150,fenrirCycle:FENRIR_HUMAN_ORDER.indexOf(5),cd:0,fenrirFarTime:2,fenrirLastHunt:3,fenrirCounterCooldown:999});
 const next=()=>tickFenrirBoss(e,.05,p,()=>0,()=>{});
 next();assert.equal(e.telegraph.pattern,FENRIR_HUMAN[0]);assert(e.telegraph.pursuit);
 for(let i=0;i<3;i++){
  const q=e.telegraph;assert.equal(q.segment,i);assert(attackContains(p,q,5));const first={...q.to};
  while(!q.pursuitLocked){p.x+=8;p.y-=3;next();}assert(q.remaining<=FENRIR_HUNT_LOCK+1e-8);assert.notDeepEqual(q.to,first);
  const endpoint={...q.to},a=q.angle;p.x+=12;p.y-=8;while(e.telegraph){assert.deepEqual(e.telegraph.to,endpoint);assert.equal(e.telegraph.angle,a);next();}
  while(e.fenrirDash)next();
 }
 assert(e.recovery>0);assert.equal(e.fenrirCycle,FENRIR_HUMAN_ORDER.indexOf(5));
});
test('medium ice collapse locks one circle, slowly pulls ordinary characters, then explodes exactly once',()=>{
 for(const far of [false,true]){
  const e=makeFenrirBoss(),p={id:'p',hp:100,x:480,y:far?530:300};Object.assign(e,{x:480,y:150,fenrirCycle:FENRIR_HUMAN_ORDER.indexOf(5),cd:0});
  const hits=[],move=(q,dx,dy)=>{q.x+=dx;q.y+=dy;};
  const next=()=>tickFenrirBoss(e,.05,p,(_,z,pattern)=>{hits.push({z,pattern});return 0;},()=>{},()=>.2,null,{players:[p],move,speed:()=>200});
  next();const q=e.telegraph;assert.equal(q.pattern,PULL_PATTERN);assert.equal(q.total,PULL_WARNING);assert.equal(q.radius,PULL_RADIUS);
  const original={x:q.x,y:q.y},d=Math.hypot(p.x-q.x,p.y-q.y);
  next();assert(Math.hypot(p.x-q.x,p.y-q.y)<=d);assert.equal(q.x,original.x);assert.equal(q.y,original.y);assert.equal(hits.length,0);
  while(e.telegraph)next();assert.equal(hits.length,1);assert.equal(hits[0].pattern,PULL_PATTERN);
  while(e.fenrirCast)next();assert(!e.telegraph);assert(e.recovery>0);
 }
});
test('human opens with visible Blood Hunt before the first dash, including far starts',()=>{
 for(const p of [{x:480,y:230},{x:480,y:505}]){
  const e=makeFenrirBoss();e.cd=0;let seen=false;
  for(let i=0;i<100;i++){
   tickFenrirBoss(e,.05,p,()=>0,()=>{});
   if(e.telegraph){assert.equal(e.telegraph.pattern,FENRIR_HUMAN[4]);seen=true;}
   if(e.fenrirSiphon>0)break;
  }
  assert(seen);assert.equal(e.fenrirSiphon,FENRIR_SIPHON_DURATION);
 }
});

test('ranged counters are first two priority choices, never erase the scheduled rotation or trigger at close range',()=>{
 for(const [count,index] of [[0,11],[1,10]]){
  const e=makeFenrirBoss(),p={x:480,y:510};Object.assign(e,{cd:0,fenrirCycle:2,fenrirFarTime:2,fenrirCounterCount:count,fenrirHuntCooldown:4,fenrirLastHunt:3});
  tickFenrirBoss(e,.05,p,()=>0,()=>{});
  assert.equal(e.telegraph.pattern,FENRIR_HUMAN[index]);
  assert(e.telegraph.pursuit&&e.telegraph.pursuitLocked);assert.equal(e.fenrirCycle,2);assert(e.fenrirHuntCooldown>3.9);assert.equal(e.fenrirCounterCooldown,FENRIR_COUNTER_COOLDOWN);
  if(index===11){assert(e.fenrirAfterimage);assert(e.y>p.y);assert(Math.hypot(e.x-p.x,e.y-p.y)<=125);}
  else{assert(attackContains(p,e.telegraph));assert(!attackContains(e,e.telegraph));}
  const close=makeFenrirBoss();Object.assign(close,{cd:0,fenrirCycle:2,fenrirFarTime:2,fenrirCounterCount:count,fenrirHuntCooldown:4,fenrirLastHunt:3});
  tickFenrirBoss(close,.05,{x:480,y:220},()=>0,()=>{});
  assert.equal(close.telegraph.pattern,FENRIR_HUMAN[5]);assert(!close.telegraph.pursuit);
 }
});
test('both ranged counters use the exact two visible impact zones and hit a stationary ranged player',()=>{
 for(const index of [10,11]){
  const g=createFenrirBossPreview('archer'),e=g.enemies[0],p=g.players[0];g.fenrirIntro=false;
  Object.assign(e,{cd:0,x:480,y:150,fenrirCycle:FENRIR_HUMAN_ORDER.indexOf(index)});
  Object.assign(p,{x:480,y:510,inv:0,shield:0,hp:p.maxHp});
  let phases=0;const hp=p.hp;
  for(let t=0;t<100;t++){
   const q=e.telegraph;
   if(q&&q.segment===phases){
    assert(attackContains(p,q)||index===10&&phases===1);
    const coords={x:q.x,y:q.y,radius:q.radius,inner:q.inner,shape:q.shape,angle:q.angle,halfWidth:q.halfWidth};
    while(e.telegraph){assert.deepEqual({x:q.x,y:q.y,radius:q.radius,inner:q.inner,shape:q.shape,angle:q.angle,halfWidth:q.halfWidth},coords);tick(g);}
    const f=g.fx.find(f=>f.kind==='fenrirStrike'&&f.pattern===q.pattern&&f.segment===q.segment);
    assert(f);for(const k of Object.keys(coords))assert.equal(f[k],coords[k],k);
    phases++;
   }else tick(g);
   if(e.recovery>0)break;
  }
  assert.equal(phases,2);assert(p.hp<hp);
 }
});
test('seven roles can walk to safe ground on both stages of each ranged counter, including arena edges',()=>{
 for(const job of jobs)for(const index of [10,11])for(const initial of [{x:480,y:510},{x:60,y:580},{x:900,y:70}]){
  const g=createFenrirBossPreview(job);g.fenrirIntro=false;const e=g.enemies[0],p=g.players[0];
  Object.assign(e,{cd:0,x:480,y:150,fenrirCycle:FENRIR_HUMAN_ORDER.indexOf(index)});
  Object.assign(p,{...initial,inv:0,shield:0,hp:p.maxHp});
  const hp=p.hp;let goal=null,seen=new Set();
  for(let t=0;t<130;t++){
   const q=e.telegraph;
   if(q&&!seen.has(q.segment)){
    seen.add(q.segment);let best=Infinity;goal=null;
    for(let y=45;y<=595;y+=5)for(let x=45;x<=915;x+=5){
     const d=Math.hypot(x-p.x,y-p.y);
     if(d<best&&!attackContains({x,y},q,12)&&(!q.inner||Math.hypot(x-q.x,y-q.y)<q.inner-12)){goal={x,y};best=d;}
    }
    assert(goal&&best<145,job+' '+index+' '+JSON.stringify(initial)+' '+best);
   }
   const d=goal?Math.hypot(goal.x-p.x,goal.y-p.y):0;
   setInput(g,p.id,{dx:d>5?(goal.x-p.x)/d:0,dy:d>5?(goal.y-p.y)/d:0});
   tick(g);assert.equal(p.hp,hp,job+' '+index+' '+JSON.stringify(initial)+' '+t);
   if(e.recovery>0)break;
  }
  assert.equal(seen.size,2);
 }
});

test('wolf guards only after a completed first attack and its opening, then resumes the untouched next skill',()=>{
 const e=makeFenrirBoss(),p={x:480,y:400};Object.assign(e,{fenrirForm:'wolf',phase2:true,hp:3600,cd:0});
 let hits=0;const tick=()=>tickFenrirBoss(e,.05,p,()=>{hits++;return 0;},()=>{});
 let sawRecovery=false;
 for(let t=0;t<300&&!e.fenrirGuard;t++){
  tick();if(e.recovery>0)sawRecovery=true;
  if(e.telegraph||e.fenrirCast)assert(!e.fenrirGuard);
 }
 assert(sawRecovery);assert.equal(hits,3);assert.equal(e.fenrirCycle,5);assert(e.fenrirGuard);
 assert(!fenrirBossHidden(e));assert.equal(e.fenrirGuard.age,0);assert.equal(fenrirGuardAmount(e),0);
 const idle=fenrirPawPose(e,-1);
 for(let i=0;i<8;i++)tick();
 assert(fenrirGuardActive(e));assert.equal(fenrirDefenseMultiplier(e),0);assert.equal(fenrirGuardAmount(e),1);
 assert(bossHudSummary(e,'芬里爾',false).full.includes('攻擊無效'));assert.equal(fenrirPawPose(e,-1).size,idle.size);assert(fenrirPawPose(e,-1).x>idle.x);assert(!fenrirBossHidden(e));
 while(e.fenrirGuard) {assert.equal(hits,3);assert.equal(e.fenrirCycle,5);assert(!e.telegraph&&!e.fenrirCast);tick();}
 assert.equal(fenrirDefenseMultiplier(e),2/3);assert(e.recovery>0);
 while(!e.telegraph)tick();assert.equal(e.telegraph.pattern,FENRIR_WOLF[5]);assert.equal(e.fenrirCycle,1);
});
test('guard blocks all incoming wolf-form damage only while both paws are raised',()=>{
 const e=makeFenrirBoss();Object.assign(e,{fenrirForm:'wolf',fenrirGuard:{age:0}});
 for(const [age,active,damage] of [[0,false,80],[.20,false,80],[FENRIR_GUARD_RAISE,true,0],[1,true,0],[FENRIR_GUARD_TOTAL-FENRIR_GUARD_LOWER,false,80],[FENRIR_GUARD_TOTAL,false,80]]){
  e.fenrirGuard.age=age;assert.equal(fenrirGuardActive(e),active);assert.equal(fenrirReceivedDamage(e,120),damage);assert(!fenrirBossHidden(e));
 }
 assert.equal(FENRIR_GUARD_MULTIPLIER,0);assert.equal(fenrirGuardAmount(e),0);e.fenrirForm='human';assert.equal(fenrirReceivedDamage(e,120),120);
});
test('all seven roles deal zero basic and skill damage to a fully guarded head',async()=>{
 const {fixture,seeded}=await import('./scripts/balance-harness.mjs');
 for(const job of jobs)for(const action of ['attack','skill']){
  const [normal,guarded]=[false,true].map(guard=>seeded(123,()=>{
   const g=createFenrirBossPreview(job,fixture(job,60,'regular')),p=g.players[0],e=g.enemies[0];g.fenrirIntro=false;
   Object.assign(e,{fenrirForm:'wolf',x:480,y:155,hp:8000,cd:999,fenrirSide:'top',phase2:true,...(guard?{fenrirGuard:{age:.35}}:{})});
   Object.assign(p,{x:480,y:231,facing:-Math.PI/2});setInput(g,p.id,{action,aimX:480,aimY:155});tick(g,20);if(guard)assert(g.fx.some(f=>f.fenrirBlocked)||e.hp===8000,job+' blocked');return 8000-e.hp;
  }));
  assert(normal>0,job+' '+action);assert.equal(guarded,0,job+' '+action);
 }
});
test('guard immunity also applies to damage over time',()=>{
 for(const guard of [false,true]){
  const g=createFenrirBossPreview(),e=g.enemies[0];g.fenrirIntro=false;
  Object.assign(e,{hp:8000,fenrirForm:'wolf',cd:999,dot:120,dotTick:.01,dotUntil:2,...(guard?{fenrirGuard:{age:.5}}:{})});
  tick(g);assert.equal(8000-e.hp,guard?0:80);
 }
});

test('head guard crosses two rigid forelegs over the face and restores their original stance',()=>{
 const e=makeFenrirBoss();Object.assign(e,{fenrirForm:'wolf',fenrirSide:'top',x:480,y:155});
 const idle=[-1,1].map(paw=>fenrirPawPose(e,paw));
 e.fenrirGuard={age:FENRIR_GUARD_RAISE};
 const closed=[-1,1].map(paw=>fenrirPawPose(e,paw));
 for(const [i,paw] of [-1,1].entries()){
  const p=closed[i];assert.equal(p.size,idle[i].size);assert.equal(p.frame,idle[i].frame);
  assert(Math.abs(p.x-e.x)<60);assert(Math.abs(p.y-(e.y-34))<20);assert.equal(Math.sign(p.angle),paw);
  // Lower end of each intact limb crosses the centreline in front of the face.
  assert((p.x-Math.sin(p.angle)*p.size*.43-e.x)*paw<0);
 }
 e.fenrirGuard.age=FENRIR_GUARD_TOTAL;assert.deepEqual([-1,1].map(paw=>fenrirPawPose(e,paw)),idle);
});

test('guarded head absorbs even 1 point and ongoing DOT ticks without banking them, then damage resumes',()=>{
 const g=createFenrirBossPreview('warrior'),p=g.players[0],e=g.enemies[0];g.fenrirIntro=false;
 Object.assign(e,{hp:8000,fenrirForm:'wolf',phase2:true,cd:999,fenrirGuard:{age:.4},x:480,y:155,dot:1,dotTick:.01,dotUntil:2});
 Object.assign(p,{x:480,y:231,facing:-Math.PI/2});
 assert.equal(fenrirReceivedDamage(e,1),0);tick(g,17);assert.equal(e.hp,8000);
 assert(g.fx.some(f=>f.fenrirBlocked&&f.text==='攻擊無效'));assert(!g.fx.some(f=>f.kind==='damage'&&f.text==='0'));
 tick(g,29);assert(!e.fenrirGuard);e.cd=999;e.recovery=0;
 const hp=e.hp;setInput(g,p.id,{action:'attack',aimX:480,aimY:155});tick(g,12);assert(e.hp<hp);
});
test('guard immunity blocks real fully charged sword and piercing arrow attacks, with valid hit feedback',async()=>{
 const {fixture,seeded}=await import('./scripts/balance-harness.mjs');
 for(const job of ['warrior','archer','cat']){
  const out=[false,true].map(guard=>seeded(321,()=>{
   const g=createFenrirBossPreview(job,fixture(job,60,'regular')),p=g.players[0],e=g.enemies[0];g.fenrirIntro=false;
   Object.assign(e,{fenrirForm:'wolf',phase2:true,x:480,y:155,hp:8000,cd:999,fenrirSide:'top'});
   Object.assign(p,{x:480,y:225,facing:-Math.PI/2});setInput(g,p.id,{action:'basicStart',aimX:480,aimY:155});tick(g,41);
   if(guard)e.fenrirGuard={age:.35};
   setInput(g,p.id,{action:'basicRelease',aimX:480,aimY:155});let blocked=false;for(let i=0;i<15;i++){tick(g);blocked||=g.fx.some(f=>f.fenrirBlocked);}
   return {lost:8000-e.hp,blocked,marks:e.moonMarks||0};
  }));
  assert(out[0].lost>0,job);assert.equal(out[1].lost,0,job);assert(out[1].blocked,job);assert.equal(out[1].marks,0);
 }
});

test('delayed fox decoy explosion and summoned bat beams are also blocked before the minimum-one damage path',async()=>{
 const {fixture,seeded}=await import('./scripts/balance-harness.mjs');
 for(const job of ['fox','summoner']){
  const out=[false,true].map(guard=>seeded(123,()=>{
   const g=createFenrirBossPreview(job,fixture(job,60,'regular')),p=g.players[0],e=g.enemies[0];g.fenrirIntro=false;
   Object.assign(e,{fenrirForm:'wolf',phase2:true,x:480,y:155,hp:8000,cd:999,fenrirSide:'top'});
   Object.assign(p,{x:480,y:215,facing:-Math.PI/2});
   setInput(g,p.id,{action:'basicStart',aimX:e.x,aimY:e.y});tick(g,41);
   setInput(g,p.id,{action:'basicRelease',aimX:e.x,aimY:e.y});tick(g);
   if(job==='fox'){assert(p.foxClone);while(p.foxClone.ttl>.3)tick(g);}
   else{assert(p.chargeBat);while(p.chargeBat.shotAt-g.time>.2)tick(g);}
   if(guard)e.fenrirGuard={age:.35};const before=e.hp;
   let blocked=false;for(let i=0;i<12;i++){tick(g);blocked||=g.fx.some(f=>f.fenrirBlocked);}
   return {loss:before-e.hp,blocked};
  }));
  assert(out[0].loss>0,job);assert.equal(out[1].loss,0,job);assert(out[1].blocked,job);
 }
});
test('existing bleed and poison expire normally during full guard, with no deferred damage or new status',()=>{
 const g=createFenrirBossPreview('mage'),e=g.enemies[0],p=g.players[0];g.fenrirIntro=false;
 Object.assign(e,{hp:8000,fenrirForm:'wolf',phase2:true,x:480,y:155,cd:999,fenrirGuard:{age:.4},dot:999,dotTick:.01,dotUntil:.1,fenrirBleed:{owner:p.id,damage:999,remaining:.1,tick:.01}});
 Object.assign(p,{x:480,y:231,facing:-Math.PI/2});tick(g,3);
 assert.equal(e.hp,8000);assert(!e.fenrirBleed);assert(e.dotUntil<=0);assert(g.fx.some(f=>f.fenrirBlocked));
 setInput(g,p.id,{action:'skill1',aimX:480,aimY:155});tick(g,8);assert.equal(e.hp,8000);assert(!(e.frozen>0));assert(!(e.slow>0));
});

test('all human regions enlarge identically for warnings and hits while every wolf region stays untouched',()=>{
 for(const pattern of FENRIR_HUMAN){
  const strip={x:480,y:200,shape:'strip',radius:400,angle:Math.PI/2,halfWidth:50};
  const circ={x:480,y:200,radius:100},ring={...circ,inner:60};
  const a=fenrirHumanZone(strip,pattern),b=fenrirHumanZone(circ,pattern),c=fenrirHumanZone(ring,pattern);
  if([TORNADO_PATTERN,PULL_PATTERN].includes(pattern)){assert.equal(a,strip);assert.equal(b,circ);assert.equal(c,ring);continue;}
  assert.equal(a.halfWidth,60);assert.equal(b.radius,120);assert(Math.abs((c.radius-c.inner)-48)<1e-8);
  assert(attackContains({x:535,y:350},a));assert(!attackContains({x:535,y:350},strip));assert(!attackContains({x:480,y:200},c));
 }
 for(const pattern of FENRIR_WOLF){const z={x:480,y:155,radius:100,inner:40};assert.equal(fenrirHumanZone(z,pattern),z);}
 assert.equal(FENRIR_HUMAN_RANGE_SCALE,1.2);
});
test('new reactive dodge is armed after the opening, evades one incoming hit, slides sideways and then telegraphs the exact counter lane',()=>{
 const e=makeFenrirBoss(),p={x:480,y:380};Object.assign(e,{x:480,y:240,fenrirCycle:2,recovery:.1,cd:.1});
 assert.equal(tryFenrirReactiveDodge(e,p),false); // never deny an opening hit
 const got=[];const next=()=>tickFenrirBoss(e,.05,p,(boss,z,pat)=>{got.push({z,pat});return 0;},()=>{});
 next();next();assert.equal(e.recovery,0);assert.equal(e.fenrirReactiveWindow,FENRIR_REACTIVE_WINDOW);
 assert(tryFenrirReactiveDodge(e,p));assert(fenrirReactiveDodging(e));assert.equal(e.fenrirReactiveCooldown,FENRIR_REACTIVE_COOLDOWN);
 assert(tryFenrirReactiveDodge(e,p));assert.equal(e.fenrirCycle,2);assert(e.fenrirAfterimage);
 while(e.fenrirReactiveDodge){assert.equal(got.length,0);assert(!e.telegraph);next();}
 assert(Math.abs(e.x-480)>100);assert(e.telegraph);assert.equal(e.telegraph.pattern,FENRIR_REACTIVE_COUNTER);assert.equal(e.telegraph.total,fenrirHumanTime(.92));
 assert(attackContains(p,e.telegraph));const z={...e.telegraph,remaining:0};delete z.extra;
 while(e.telegraph){assert(!tryFenrirReactiveDodge(e,p));next();}
 assert.equal(got.length,1);assert.equal(got[0].pat,FENRIR_REACTIVE_COUNTER);assert.deepEqual(got[0].z,[z]);assert.equal(e.fenrirCycle,2);
 assert(!tryFenrirReactiveDodge(e,p));
});
test('counter reaction blocks actual incoming player attack after recovery but never during the opening or cooldown',()=>{
 for(const job of ['warrior','mage','archer']){
  const g=createFenrirBossPreview(job),e=g.enemies[0],p=g.players[0];g.fenrirIntro=false;
  Object.assign(e,{x:480,y:230,hp:9000,fenrirCycle:1,cd:0,fenrirReactiveWindow:.48});Object.assign(p,{x:480,y:300,facing:-Math.PI/2});
  const hp=e.hp;setInput(g,p.id,{action:'attack',aimX:480,aimY:230});
  let evaded=false;
  for(let i=0;i<10;i++){tick(g);evaded||=g.fx.some(f=>f.fenrirEvaded);}
  assert(evaded,job);assert.equal(e.hp,hp,job);assert(e.fenrirReactiveCooldown>0);assert.equal(e.fenrirCycle,1);
  assert(e.fenrirReactiveDodge||e.telegraph?.pattern===FENRIR_REACTIVE_COUNTER);
  Object.assign(e,{fenrirReactiveDodge:null,telegraph:null,fenrirCast:null,recovery:.65,cd:.65,x:480,y:230});
  Object.assign(p,{x:480,y:300,facing:-Math.PI/2});p.cooldowns.attack=0;p.cast=null;p.basicCharge=null;
  setInput(g,p.id,{action:'attack',aimX:480,aimY:230});tick(g,10);assert(e.hp<hp,job+' opening');
 }
});
test('counter warning can be dodged by ordinary movement on every playable role and still hurts a stationary player',()=>{
 for(const job of jobs)for(const moveAway of [false,true]){
  const g=createFenrirBossPreview(job),p=g.players[0],e=g.enemies[0];g.fenrirIntro=false;
  Object.assign(e,{x:480,y:220,hp:9000,fenrirCycle:1,cd:0,fenrirReactiveWindow:.48});Object.assign(p,{x:480,y:360,inv:0,shield:0,hp:p.maxHp});
  assert(tryFenrirReactiveDodge(e,p));while(e.fenrirReactiveDodge)tick(g);const q=e.telegraph;
  assert(q&&attackContains(p,q));const hp=p.hp;
  if(moveAway)setInput(g,p.id,{dx:-Math.sin(q.angle),dy:Math.cos(q.angle)});
  while(e.telegraph)tick(g);
  assert.equal(p.hp<hp,!moveAway,job+' '+moveAway);
 }
});
test('human dodge/counter cancels immediately on transformation; wolf guard unchanged',()=>{
 const e=makeFenrirBoss(),p={x:480,y:400};Object.assign(e,{fenrirReactiveWindow:.48,fenrirCycle:1});assert(tryFenrirReactiveDodge(e,p));e.hp=3600;
 tickFenrirBoss(e,.05,p,()=>{throw Error('unexpected strike');},()=>{});
 assert.equal(e.fenrirForm,'transform');assert(!fenrirReactiveDodging(e));assert(!e.telegraph);assert.equal(e.fenrirReactiveWindow,0);
});

test('human attacks run at 1.50x authored speed except the independently timed suction escape',()=>{
 const old=[[.92,.58,.58],[.86],[1.03],[.86],[.90],[PULL_WARNING*FENRIR_HUMAN_ATTACK_SPEED],[1.02,.82],[1,.88],[.94,.78,.78],[1.08,.90],[1.10,.85],[.90,.80]];
 assert.equal(FENRIR_HUMAN_ATTACK_SPEED,1.50);
 for(const [i,base] of old.entries()){
  const e=makeFenrirBoss(),p={x:480,y:360,facing:-Math.PI/2};
  Object.assign(e,{x:480,y:230,cd:0,fenrirCycle:FENRIR_HUMAN_ORDER.indexOf(i),fenrirHuntCooldown:999,fenrirCounterCooldown:999});
  let lastQ=null,lastCast=null,lastDash=null;const timings=[],contacts=[],motions=[],fx=[];
  for(let k=0;k<900;k++){
   tickFenrirBoss(e,.01,p,()=>0,(...args)=>fx.push(args));
   if(e.telegraph&&e.telegraph!==lastQ)timings.push(e.telegraph.total);
   if(e.fenrirCast&&e.fenrirCast!==lastCast)contacts.push(e.fenrirCast.total);
   if(e.fenrirDash&&e.fenrirDash!==lastDash)motions.push(e.fenrirDash.total);
   lastQ=e.telegraph;lastCast=e.fenrirCast;lastDash=e.fenrirDash;
   if(e.recovery>0)break;
  }
  assert.deepEqual(timings,i===1?[]:base.map(fenrirHumanTime),FENRIR_HUMAN[i]);
  if(i===0)assert.deepEqual(motions,[.22,.22,.22].map(fenrirHumanTime));
  else assert.deepEqual(contacts,base.map(()=>fenrirHumanTime(i>=6?.36:.65)));
  assert(e.recovery>0);assert.equal(e.recovery,e.cd);assert.equal(e.recovery,e.fenrirRecoveryTotal);
  for(const f of fx.filter(f=>f[0]==='fenrirStrike'))assert.equal(f[5].ttl,i===1?.36:fenrirHumanTime(i===0?.40:.65));
 }
});
test('human melee attacks start their real warning immediately, only stepping if out of reach and never dealing damage before the warning',()=>{
 for(const index of [2,4,6])for(const far of [false,true]){
  const e=makeFenrirBoss(),p={x:far?850:550,y:230};Object.assign(e,{x:480,y:230,cd:0,fenrirCycle:FENRIR_HUMAN_ORDER.indexOf(index)});
  tickFenrirBoss(e,.01,p,()=>{throw Error('damage before warning');},()=>{});
  assert.equal(e.telegraph.pattern,FENRIR_HUMAN[index]);assert.equal(e.fenrirApproach,undefined);
  assert.equal(e.telegraph.x,e.x);assert.equal(e.telegraph.y,e.y);
  if(far){assert(e.fenrirAfterimage);assert(e.x>480);}else{assert.equal(e.x,480);assert(!e.fenrirAfterimage);}
 }
});

test('each individual stomp rolls its own count and random shards choose distinct radial angles',()=>{
 const e=makeFenrirBoss(),p={x:480,y:350};Object.assign(e,{fenrirForm:'wolf',phase2:true,hp:3600,fenrirCycle:4,cd:0});
 // roll count 1, then 3 (two random headings/distances), then 2.
 const rolls=[.1,.9,.10,.30,.63,.40,.45,.80,.50];let i=0;
 const seen=[];
 for(let k=0;k<180;k++){
  tickFenrirBoss(e,.05,p,()=>0,()=>{},()=>rolls[i++]??0);
  const rocks=e.fenrirRocks||[];
  if(rocks.length&&seen.length===rocks[0].stompSegment){
   seen.push(rocks.length);if(rocks.length===3){
    const a=rocks.slice(1).map(r=>Math.atan2(r.y-r.fromY,r.x-r.fromX));assert(Math.abs(a[0]-a[1])>.3);
   }
  }
  if(e.recovery>0)break;
 }
 assert.deepEqual(seen,[1,3,2]);assert.equal(i,rolls.length);
});
test('many randomized scatter headings at arena corners remain valid, separated and exactly one is aimed',()=>{
 for(const initial of [{x:45,y:55},{x:915,y:55},{x:45,y:585},{x:915,y:585},{x:480,y:320}])for(let seed=1;seed<=24;seed++){
  const e=makeFenrirBoss(),p={...initial};Object.assign(e,{fenrirForm:'wolf',phase2:true,hp:3600,fenrirCycle:4,cd:0});
  let n=seed,samples=0;const random=()=>{if(samples++===0)return .99;n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};
  for(let k=0;k<40&&!e.fenrirRocks?.length;k++)tickFenrirBoss(e,.05,p,()=>0,()=>{},random);
  const rocks=e.fenrirRocks;assert.equal(rocks.length,3);assert.equal(rocks.filter(r=>r.targeted).length,1);
  for(const [i,r] of rocks.entries())for(const b of rocks.slice(0,i))assert(Math.hypot(r.x-b.x,r.y-b.y)>=2*FENRIR_ROCK_RADIUS+16);
 }
});

test('巨牙噬擊 tracks until its lock, moves the intact head to the exact bite, holds it attackable, then retracts',()=>{
 const e=makeFenrirBoss(),p={x:480,y:420};Object.assign(e,{fenrirForm:'wolf',phase2:true,hp:3600,fenrirCycle:5,cd:0});
 let locked=null,hit=null,peak=null;const origin={x:480,y:155};
 for(let i=0;i<160;i++){
  if(!locked){p.x+=3;p.y-=1;}else{p.x+=2;p.y-=1;}
  tickFenrirBoss(e,.05,p,(boss,z,pat)=>{assert.equal(pat,FENRIR_WOLF[5]);hit=z[0];assert.deepEqual([boss.x,boss.y],[hit.x,hit.y]);assert(!fenrirBossHidden(boss));return 0;},()=>{});
  const q=e.telegraph;if(q){if(q.biteLocked){if(!locked){locked={x:q.x,y:q.y,radius:q.radius};assert(q.remaining<=FENRIR_BITE_LOCK+1e-8);}else assert.deepEqual({x:q.x,y:q.y,radius:q.radius},locked);}else assert.deepEqual([q.x,q.y],[p.x,p.y]);}
  if(e.recovery>1&&hit){peak={x:e.x,y:e.y};assert(!fenrirBossHidden(e));}
  if(hit&&!e.fenrirBiteAnchor&&e.recovery>0)break;
 }
 assert(locked&&hit&&peak);assert.equal(hit.radius,FENRIR_BITE_RADIUS);assert.deepEqual({x:hit.x,y:hit.y,radius:hit.radius},locked);
 assert.deepEqual(peak,{x:hit.x,y:hit.y});assert.deepEqual({x:e.x,y:e.y},origin);
});
test('all seven jobs can walk out of the tracked giant mouth strike at center and corners',()=>{
 for(const job of jobs)for(const initial of [{x:480,y:420},{x:50,y:60},{x:910,y:580}]){
  const g=createFenrirBossPreview(job),p=g.players[0],e=g.enemies[0];g.fenrirIntro=false;
  Object.assign(e,{fenrirForm:'wolf',phase2:true,hp:3600,fenrirCycle:5,cd:0});Object.assign(p,{...initial,inv:0,shield:0,hp:p.maxHp});
  const hp=p.hp;let goal=null;
  for(let k=0;k<100;k++){
   const q=e.telegraph;if(q?.biteLocked&&!goal){let best=Infinity;
    for(let y=45;y<=595;y+=5)for(let x=45;x<=915;x+=5){const d=Math.hypot(x-p.x,y-p.y);if(d<best&&!attackContains({x,y},q,12)){goal={x,y};best=d;}}
    assert(goal&&best<150,job+' '+best);
   }
   const d=goal?Math.hypot(goal.x-p.x,goal.y-p.y):0;
   setInput(g,p.id,{dx:d>5?(goal.x-p.x)/d:0,dy:d>5?(goal.y-p.y)/d:0});tick(g);
   assert.equal(p.hp,hp,job+' '+JSON.stringify(initial)+' '+k);if(e.recovery>0)break;
  }
  assert(goal&&e.recovery>0);
 }
});
test('three howl waves use a continuously expanding swept ring and separate hit-once ledgers',()=>{
 const e=makeFenrirBoss(),p={x:480,y:420};Object.assign(e,{fenrirForm:'wolf',phase2:true,hp:3600,fenrirCycle:6,cd:0});
 const ids=new Set(),hits=[],radii=new Map();const warnings=new Set();
 for(let k=0;k<260;k++){
  tickFenrirBoss(e,.05,p,(boss,z,pat,opt)=>{
   assert.equal(pat,FENRIR_WOLF[6]);const w=boss.fenrirHowl,zone=z[0];assert(w&&zone.inner>=0&&zone.radius>zone.inner);ids.add(opt.hitIds);
   assert.equal(zone.radius,w.radius);assert(zone.radius-zone.inner<=FENRIR_HOWL_WIDTH+FENRIR_HOWL_SPEED*.05+1e-8);
   const prior=radii.get(w.segment)||0;assert(zone.radius>prior);radii.set(w.segment,zone.radius);
   if(attackContains(p,zone)&&!opt.hitIds.includes('p')){opt.hitIds.push('p');hits.push(w.segment);}
   return 0;
  },()=>{});
  if(e.telegraph)warnings.add(e.telegraph.segment);
  if(e.recovery>0)break;
 }
 assert.deepEqual([...warnings],[0,1,2]);assert.equal(ids.size,3);assert.deepEqual(hits,[0,1,2]);assert.equal(radii.size,3);assert(!e.fenrirHowl);assert(e.recovery>0);
});
test('actual howl hurts once per wave and a real timed dash crosses the first wave for all seven jobs',()=>{
 for(const job of jobs)for(const dodge of [false,true]){
  const g=createFenrirBossPreview(job),p=g.players[0],e=g.enemies[0];g.fenrirIntro=false;
  Object.assign(e,{fenrirForm:'wolf',phase2:true,hp:3600,fenrirCycle:6,cd:0});Object.assign(p,{x:480,y:430,inv:0,shield:0,hp:p.maxHp});
  const hp=p.hp;let used=false,seen=false;
  for(let k=0;k<150;k++){
   const w=e.fenrirHowl;
   if(w){seen=true;if(dodge&&!used&&w.radius+FENRIR_HOWL_SPEED*.15>=Math.hypot(p.x-w.x,p.y-w.y)){
    setInput(g,p.id,{action:'dash',dx:0,dy:-1});used=true;
   }}
   else if(seen)break;
   tick(g);
  }
  assert(seen);assert.equal(p.hp<hp,!dodge,job+' '+dodge);if(dodge)assert(used);
 }
});
test('極地崩界 independently warns two different adjacent safe lanes; every other region is a true damaging strip',()=>{
 for(const roll of [.1,.9]){
  const e=makeFenrirBoss(),p={x:450,y:350};Object.assign(e,{fenrirForm:'wolf',phase2:true,hp:3600,fenrirCycle:7,cd:0});
  const warns=[],hits=[];let last=null;
  for(let k=0;k<200;k++){
   tickFenrirBoss(e,.05,p,(boss,z,pat)=>{if(pat===FENRIR_ICE_DROP)return 0;assert.equal(pat,FENRIR_WOLF[7]);hits.push(z.map(({x,y,shape,angle,radius,halfWidth})=>({x,y,shape,angle,radius,halfWidth})));return 0;},()=>{},()=>roll);
   const q=e.telegraph;if(q&&q!==last){last=q;const zones=[q,...q.extra];assert.equal(zones.length,3);
    for(let i=0;i<4;i++){const c=(i+.5)*q.plan.width,loc=q.plan.vertical?{x:c,y:320}:{x:480,y:c};assert.equal(zones.some(z=>attackContains(loc,z)),i!==q.safeLane);}
    warns.push({safe:q.safeLane,zones:zones.map(({x,y,shape,angle,radius,halfWidth})=>({x,y,shape,angle,radius,halfWidth}))});
   }
   if(e.recovery>0)break;
  }
  assert.equal(warns.length,2);assert.equal(Math.abs(warns[0].safe-warns[1].safe),1);assert.deepEqual(hits,warns.map(w=>w.zones));
 }
});
test('each job can walk to both collapse safe lanes and actual unsafe lanes deal damage',()=>{
 for(const job of jobs)for(const roll of [.1,.9]){
  const g=createFenrirBossPreview(job),p=g.players[0],e=g.enemies[0];g.fenrirIntro=false;
  Object.assign(e,{fenrirForm:'wolf',phase2:true,hp:3600,fenrirCycle:7,cd:0});Object.assign(p,{x:480,y:320,inv:0,shield:0,hp:p.maxHp});
  const hp=p.hp,seen=new Set();let target=null;const old=Math.random;Math.random=()=>roll;
  try{for(let k=0;k<180;k++){
   const q=e.telegraph;if(q&&!seen.has(q.segment)){
    seen.add(q.segment);const lo=q.safeLane*q.plan.width+15,hi=(q.safeLane+1)*q.plan.width-15;
    const c=q.plan.vertical?p.x:p.y,v=Math.min(hi,Math.max(lo,c));target=q.plan.vertical?{x:v,y:p.y}:{x:p.x,y:v};
   }
   const d=target?Math.hypot(target.x-p.x,target.y-p.y):0;setInput(g,p.id,{dx:d>4?(target.x-p.x)/d:0,dy:d>4?(target.y-p.y)/d:0});tick(g);
   assert.equal(p.hp,hp,job+' '+roll+' '+k);if(e.recovery>0)break;
  }}finally{Math.random=old;}
  assert.equal(seen.size,2);
 }
 const g=createFenrirBossPreview(),p=g.players[0],e=g.enemies[0];g.fenrirIntro=false;Object.assign(e,{fenrirForm:'wolf',phase2:true,hp:3600,fenrirCycle:7,cd:0});tick(g);
 const q=e.telegraph,safe=q.safeLane,lane=(safe+1)%4,c=(lane+.5)*q.plan.width;Object.assign(p,q.plan.vertical?{x:c,y:320}:{x:480,y:c});const hp=p.hp;while(e.telegraph)tick(g);assert(p.hp<hp);
});

test('live beast rotation randomizes all eight attacks without dropping or repeating a skill within the round',()=>{
 const openings=new Set();
 for(let seed=1;seed<=24;seed++){
  const e=makeFenrirBoss(),p={x:480,y:400};e.hp=3600;
  let n=seed;const random=()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};
  tickFenrirBoss(e,.05,p,()=>0,()=>{},random);while(e.fenrirForm==='transform')tickFenrirBoss(e,.05,p,()=>0,()=>{},random);
  assert.deepEqual([...e.fenrirWolfOrder].sort((a,b)=>a-b),[0,1,2,3,4,5,6,7]);assert.equal(e.fenrirCycle,e.fenrirWolfOrder[0]);openings.add(e.fenrirCycle);
 }
 assert(openings.size>=5);
});

test('sustained retreat during a fixed ice chain immediately discards unreachable stages and telegraphs a single close attack',()=>{
 const e=makeFenrirBoss(),p={x:480,y:350,facing:Math.PI/2};Object.assign(e,{x:480,y:150,cd:0,fenrirCycle:FENRIR_HUMAN_ORDER.indexOf(8)});
 const strikes=[],flashes=[];const next=()=>tickFenrirBoss(e,.05,p,(b,z,pattern)=>{strikes.push({pattern,z});return 0;},(...f)=>flashes.push(f));
 next();assert.equal(e.telegraph.pattern,FENRIR_HUMAN[8]);const scheduled=e.fenrirCycle;
 while(e.telegraph)next();assert.equal(strikes.length,1);
 Object.assign(p,{x:880,y:520});
 while(e.fenrirCast)next();
 const q=e.telegraph;assert(q.comboBreak);assert.equal(q.cancelledPattern,FENRIR_HUMAN[8]);assert.equal(q.pattern,FENRIR_HUMAN[3]);assert.equal(q.total,fenrirHumanTime(.86));assert.equal(strikes.length,1);
 assert.equal(e.fenrirCycle,scheduled);assert.equal(e.fenrirComboBreakCount,1);assert.equal(e.fenrirComboBreakCooldown,FENRIR_COMBO_BREAK_COOLDOWN);
 assert(bossHudSummary(e,'芬里爾').action.includes('斷招追擊'));
 while(!q.pursuitLocked){next();assert.equal(strikes.length,1);}
 assert(Math.hypot(p.x-e.x,p.y-e.y)<100);
 while(e.telegraph)next();assert.equal(strikes.length,2);assert.deepEqual(strikes.map(s=>s.pattern),[FENRIR_HUMAN[8],FENRIR_HUMAN[3]]);
 while(e.fenrirCast)next();assert.equal(e.recovery,fenrirHumanRecoveryTime(.9));
 assert.equal(flashes.filter(f=>f[0]==='fenrirStrike'&&f[5].pattern===FENRIR_HUMAN[8]).length,1);
});

test('a clearly abandoned follow-up warning stops before impact and close-range escape uses the normal warned crescent',()=>{
 const e=makeFenrirBoss(),p={x:480,y:350};Object.assign(e,{x:480,y:230,cd:0,fenrirCycle:FENRIR_HUMAN_ORDER.indexOf(8)});
 let hits=0;const next=()=>tickFenrirBoss(e,.05,p,()=>{hits++;return 0;},()=>{});
 next();while(e.telegraph||e.fenrirCast){next();if(e.telegraph?.segment===1)break;}
 assert.equal(hits,1);const original=e.telegraph;
 // The player crosses to the opposite side of Fenrir, far from the
 // fixed chain but close enough for the sweeping claws.
 Object.assign(p,{x:365,y:200});
 for(let i=0;i<5&&e.telegraph===original;i++)next();
 assert.equal(e.telegraph.pattern,FENRIR_HUMAN[2]);assert(e.telegraph.comboBreak);assert.equal(hits,1);
 assert(attackContains(p,e.telegraph));assert(e.telegraph.total===fenrirHumanTime(1.03));
 while(e.telegraph)next();assert.equal(hits,2);
});

test('continued attacks that can still reach, brief sidesteps, and cooldown do not cause a cancel loop',()=>{
 for(const [i,moved,cooldown] of [[7,true,0],[8,false,0],[8,true,99]]){
  const e=makeFenrirBoss(),p={x:480,y:350};Object.assign(e,{x:480,y:230,cd:0,fenrirCycle:FENRIR_HUMAN_ORDER.indexOf(i),fenrirComboBreakCooldown:cooldown});
  const next=()=>tickFenrirBoss(e,.05,p,()=>0,()=>{});
  next();while(e.telegraph)next();if(moved)Object.assign(p,{x:870,y:530});else p.x+=35;
  while(e.fenrirCast)next();
  assert.equal(e.telegraph.pattern,FENRIR_HUMAN[i]);assert.equal(e.telegraph.segment,1);assert(!e.telegraph.comboBreak);
 }
});

test('all seven jobs can avoid the replacement backstab once it locks; the cancelled stage causes no delayed damage',()=>{
 for(const job of jobs){
  const g=createFenrirBossPreview(job),p=g.players[0],e=g.enemies[0];g.fenrirIntro=false;
  Object.assign(e,{x:480,y:150,cd:0,fenrirCycle:FENRIR_HUMAN_ORDER.indexOf(8)});Object.assign(p,{x:480,y:350,inv:0,shield:0,hp:p.maxHp});
  tick(g);Object.assign(p,{x:870,y:520});
  let goal=null,seen=false,locked=false;const hp=p.hp;
  for(let i=0;i<160;i++){
   const q=e.telegraph;
   if(q?.comboBreak&&!seen)seen=true;
   if(q?.comboBreak&&q.pursuitLocked&&!locked){
    locked=true;let best=Infinity;
    for(let x=45;x<=915;x+=5)for(let y=55;y<=585;y+=5){const d=Math.hypot(x-p.x,y-p.y);if(d<best&&!attackContains({x,y},q,12)){goal={x,y};best=d;}}
    assert(goal&&best<145,job);
   }
   const d=goal?Math.hypot(goal.x-p.x,goal.y-p.y):0;setInput(g,p.id,{dx:d>4?(goal.x-p.x)/d:0,dy:d>4?(goal.y-p.y)/d:0});
   tick(g);assert.equal(p.hp,hp,job+' '+i);
   if(e.recovery>0)break;
  }
  assert(seen&&locked&&e.recovery>0,job);
 }
});

test('when the mobility cooldown is active Fenrir still closes distance while beginning the next attack, without contact damage',()=>{
 const e=makeFenrirBoss(),p={x:900,y:520};Object.assign(e,{x:180,y:140,cd:0,fenrirCycle:FENRIR_HUMAN_ORDER.indexOf(5),fenrirFarTime:FENRIR_HUNT_DELAY,fenrirHuntCooldown:3,fenrirCounterCooldown:4,fenrirLastHunt:3});
 const before=Math.hypot(p.x-e.x,p.y-e.y);
 tickFenrirBoss(e,.05,p,()=>{throw Error('unexpected contact on frost step');},()=>{});
 assert.equal(e.telegraph.pattern,FENRIR_HUMAN[5]);assert(e.fenrirAfterimage);
 assert(Math.hypot(p.x-e.x,p.y-e.y)<before-170);
 assert(attackContains(p,e.telegraph)||Math.hypot(p.x-e.telegraph.x,p.y-e.telegraph.y)<e.telegraph.radius+20);assert.equal(e.telegraph.radius,PULL_RADIUS);
});

test('an evasive player beyond the landed dash endpoint cancels the remaining Z passes without a ghost hit',()=>{
 const e=makeFenrirBoss(),p={x:480,y:350};Object.assign(e,{x:480,y:150,cd:0,fenrirCycle:FENRIR_HUMAN_ORDER.indexOf(0)});
 const hits=[];const next=()=>tickFenrirBoss(e,.05,p,(b,z,pattern)=>{hits.push(pattern);return 0;},()=>{});
 next();while(e.telegraph)next();assert(e.fenrirDash);Object.assign(p,{x:70,y:570});
 while(e.fenrirDash)next();assert(e.telegraph.comboBreak);assert.equal(e.telegraph.pattern,FENRIR_HUMAN[3]);assert.equal(e.fenrirComboBreakCount,1);assert(!hits.includes(FENRIR_HUMAN[3]));
 const count=hits.length;while(e.telegraph)next();assert.equal(hits.length,count+1);assert.equal(hits.at(-1),FENRIR_HUMAN[3]);
});
