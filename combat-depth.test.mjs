import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame,addPlayer,freshProfile,setInput,step} from './src/engine.mjs';
import {beginTimedDodge,rewardTimedDodge,beginTimedGuard,rewardTimedGuard,tickDefense,nextMeleeChain,bossOpening,openingMultiplier,interruptWindup,canWindup,rangedRetreat} from './src/combat-depth.mjs';
import {playerCastPose} from './src/vfx.mjs';
const mob=(kind,x,y,id='m')=>({id,kind,x,y,hp:2000,maxHp:2000,cd:100,slow:0,armor:0,frozen:0,pattern:0});
function setup(job='warrior',kind='wolf',party=false){
 const g=createGame('forest',false,!party,()=>.1,{party}),p=addPlayer(g,'p',job,{...freshProfile(),catUnlocked:true});
 step(g,.05);g.partyLobby=false;g.wave=1;g.walls=[];g.terrain=null;p.x=400;p.y=320;
 const e=mob(kind,460,320);g.enemies=[e];return {g,p,e};
}
const tick=(g,n=1)=>{for(let i=0;i<n;i++)step(g,.05)};
const hit=(g,p,e,action='attack')=>{setInput(g,p.id,{action,aimX:e.x,aimY:e.y});tick(g);};
const warn=(e,p,remaining=.05)=>{e.telegraph={x:p.x,y:p.y,radius:75,remaining,total:1,pattern:'石像重擊'};};
test('actual melee for sword and cat is instant; consecutive hits alternate chain without additional cooldown or movement lock',()=>{
 for(const job of ['warrior','cat'])for(const party of [false,true]){
  const {g,p,e}=setup(job,'wolf',party);e.frozen=60;
  const dmg=[];
  for(let i=1;i<=3;i++){
   p.cooldowns.attack=0;const before=e.hp;
   hit(g,p,e);assert(e.hp<before);assert.equal(p.cast,null);assert.equal(p.pose.chain,i);dmg.push(before-e.hp);
   assert(p.cooldowns.attack>0);tick(g,8);
  }
  assert.equal(dmg[0],dmg[1]);assert.equal(dmg[0],dmg[2]);assert(g.fx.some(f=>f.text==='三連斬'));
  e.x=850;p.cooldowns.attack=0;hit(g,p,e);assert.equal(p.meleeChain,0);
 }
 const p={};assert.equal(nextMeleeChain(p,0,true),1);assert.equal(nextMeleeChain(p,.5,true),2);assert.equal(nextMeleeChain(p,2,true),1);
 const pose=chain=>playerCastPose({job:'cat',pose:{kind:'slash',left:.12,duration:.24,windup:0,chain}});
 assert(pose(1).rotation>0&&pose(2).rotation<0&&pose(3).rotation>pose(1).rotation);assert.equal(pose(3).lean,0);
});
test('timed dodge grants one cooldown refund on a real attack, not idle dodging, unrelated invulnerability, or out-of-window attack',()=>{
 const {g,p,e}=setup();warn(e,p);const hp=p.hp;
 setInput(g,p.id,{action:'dash',dx:-1});tick(g);assert.equal(p.hp,hp);assert(g.fx.some(f=>f.text?.startsWith('完美閃避')));
 assert(p.cooldowns.dash<1.1);const before=p.cooldowns.dash;warn(e,p);tick(g);assert(Math.abs(p.cooldowns.dash-(before-.05))<.001);
 const a=setup();a.p.inv=2;warn(a.e,a.p);tick(a.g);assert(!a.g.fx.some(f=>f.text?.startsWith('完美閃避')));
 const b=setup();setInput(b.g,b.p.id,{action:'dash',dx:1});tick(b.g,9);warn(b.e,b.p);tick(b.g);assert(!b.g.fx.some(f=>f.text?.startsWith('完美閃避')));
 const c={x:100,y:100,hp:1,inv:1,cooldowns:{dash:1}};beginTimedDodge(c);assert(!rewardTimedDodge(c,[{x:900,y:900,radius:100}]));
 assert(!rewardTimedDodge(c,[{x:100,y:100,radius:100,inner:50}]));tickDefense(c,.4);assert(!rewardTimedDodge(c,[{x:100,y:100,radius:100}]));
});
test('precise guard only rewards first strike inside the timing window; passive shields still work normally',()=>{
 const normal=setup(),timed=setup(),passive=setup();for(const a of [normal,timed,passive])warn(a.e,a.p);
 passive.p.shield=2;const before=normal.p.hp;tick(normal.g);tick(passive.g);hit(timed.g,timed.p,timed.e,'skill3');
 assert(before-normal.p.hp>before-passive.p.hp);assert(timed.p.hp>passive.p.hp);assert(timed.g.fx.some(f=>f.text==='精準格擋'));assert.equal(timed.p.timedGuard,0);
 const p={job:'warrior',shield:1};beginTimedGuard(p);tickDefense(p,.4);assert(!rewardTimedGuard(p));
});
test('actual heavy interrupt removes visible windup and prevents strike, but not boss or already airborne enemy',()=>{
 const {g,p,e}=setup();warn(e,p,.3);hit(g,p,e,'skill2');assert(!e.telegraph);assert(e.interruptLock>0);assert(g.fx.some(f=>f.text==='攻擊中斷'));const hp=p.hp;tick(g,7);assert.equal(p.hp,hp);
 warn(e,p,.4);assert(!interruptWindup(e,'break'));assert(e.telegraph);
 for(const kind of ['boss','wolf']){const q=mob(kind,400,320);warn(q,p);if(kind==='wolf')q.leap={};assert(!interruptWindup(q,'charge'));assert(q.telegraph);}
});
test('boss strike creates a real punish window with +15% damage, no movement and no bypass of immunity',()=>{
 const {g,p,e}=setup('warrior','boss');warn(e,p);p.inv=3;tick(g);assert(e.recovery>0);
 const start=e.hp;hit(g,p,e);const opened=start-e.hp;
 tick(g,25);assert.equal(e.recovery,0);e.x=460;e.y=320;p.cooldowns.attack=0;const base=e.hp;hit(g,p,e);assert(opened>base-e.hp);assert(Math.abs(opened/(base-e.hp)-1.15)<.04);
 e.ritual={};e.recovery=1;assert.equal(openingMultiplier(e),1);assert.equal(bossOpening(e,'震地'),0);
 assert(bossOpening({kind:'boss'},'花龍殞落')>bossOpening({kind:'boss'},'突襲'));
});
test('chapter one normal controls overlapping melee windups; ranged and bosses stay distinct; hard mode unchanged',()=>{
 const {g,p,e}=setup();e.cd=0;g.difficulty='normal';g.enemies=[e,mob('sentry',410,380,'b'),mob('wolf',350,320,'c'),mob('slime',400,250,'d')];g.enemies.forEach(q=>q.cd=0);
 tick(g);assert.equal(g.enemies.filter(q=>q.telegraph).length,2);assert(g.enemies.some(q=>q.ai==='circle'));
 const pending=g.enemies.find(q=>!q.telegraph);assert(!canWindup(g,pending,p));assert(canWindup(g,{kind:'spore'},p));assert(canWindup(g,{kind:'boss'},p));g.hard=true;assert(canWindup(g,pending,p));
 const archer=mob('spore',200,200);const [x,y]=rangedRetreat({walls:[{x:160,y:170,w:20,h:60}]},archer,{x:250,y:200});assert(Math.abs(x)<.001&&Math.abs(y)>.9);
});
test('moving sword skill poses preserve body position and scale',()=>{
 for(const kind of ['spin','break','guard'])for(const left of [.29,.12,.01]){
 const p=playerCastPose({job:'warrior',walk:1,pose:{kind,left,duration:.32,windup:.05}});
 assert.equal(p.lean,0);assert.equal(p.squash,0);
 }
});
