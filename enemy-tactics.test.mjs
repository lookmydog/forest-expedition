import test from 'node:test';
import assert from 'node:assert/strict';
import {assignEnemyTactics,guardSource,guardMultiplier,tickEnemyTactic,augmentAmbush} from './src/enemy-tactics.mjs';
const mob=(id,kind,x,y,hp=100)=>({id,kind,x,y,hp,maxHp:100,cd:0,armor:0,frozen:0,slow:0,pattern:0});
const game=(enemies)=>({enemies,walls:[],fx:[],expedition:true,tiered:true,wave:2,totalWaves:3,hard:false});
test('role distribution keeps normal forest introductory and never changes boss or monster art kind',()=>{
 const g=game([mob('a','spore',100,100),mob('b','wolf',200,100),mob('c','sentry',300,100)]);
 assignEnemyTactics(g,0);assert.equal(g.enemies.some(e=>e.tactic),false);
 assignEnemyTactics(g,1);assert.equal(g.enemies.filter(e=>e.tactic).length,1);
 assert.equal(g.enemies[0].kind,'spore');
 const h=game([mob('a','spore',100,100),mob('b','wolf',200,100),mob('c','sentry',300,100),mob('d','wisp',320,120)]);
 h.hard=true;assignEnemyTactics(h,2);assert.equal(h.enemies.filter(e=>e.tactic).length,2);
 h.wave=3;h.enemies.forEach(e=>delete e.tactic);assignEnemyTactics(h,2);assert.ok(!h.enemies.some(e=>e.tactic));
});
test('protector aura mitigates only nearby visible regular allies; break, freeze, charm disable it',()=>{
 const a=mob('a','sentry',100,100),b=mob('b','wolf',200,100),g=game([a,b]);a.tactic='protector';
 assert.equal(guardSource(g,b),a);assert.equal(guardMultiplier(g,b,'attack'),.65);assert.equal(guardMultiplier(g,b,'break'),1);assert.equal(guardMultiplier(g,a,'attack'),1);
 a.armor=2;assert.equal(guardMultiplier(g,b,'attack'),1);a.armor=0;a.frozen=1;assert.equal(guardMultiplier(g,b,'attack'),1);a.frozen=0;a.foxCharm=1;assert.equal(guardMultiplier(g,b,'attack'),1);
 a.foxCharm=0;b.x=350;assert.equal(guardMultiplier(g,b,'attack'),1);
 b.x=200;b.kind='boss';assert.equal(guardMultiplier(g,b,'attack'),1);
});
test('healer uses interruptible cast and restores only missing HP, never revives or heals boss',()=>{
 const a=mob('a','spore',100,100),b=mob('b','wolf',180,100,50),c=mob('c','boss',140,100,2),d=mob('d','wolf',120,100,0),g=game([a,b,c,d]);a.tactic='healer';a.tacticUses=0;
 assert.equal(tickEnemyTactic(g,a,.1),true);assert.equal(a.tacticCast.target,'b');
 for(let i=0;i<12;i++)tickEnemyTactic(g,a,.1);
 assert.equal(b.hp,62);assert.equal(c.hp,2);assert.equal(d.hp,0);assert.equal(a.tacticUses,1);
 a.tacticCooldown=0;tickEnemyTactic(g,a,.1);a.frozen=1;assert.equal(tickEnemyTactic(g,a,.1),false);assert.equal(a.tacticCast,null);assert.equal(b.hp,62);
 a.frozen=0;a.tacticCooldown=0;a.tacticUses=3;assert.equal(tickEnemyTactic(g,a,.1),false);
});
test('summon is bounded, uses same sprite, carries no reward tag, and can be interrupted',()=>{
 const a=mob('a','wisp',200,200),g=game([a]);a.tactic='summoner';a.tacticUses=0;
 tickEnemyTactic(g,a,.1);a.stagger=.1;tickEnemyTactic(g,a,.1);assert.equal(g.enemies.length,1);
 a.stagger=0;a.tacticCooldown=0;tickEnemyTactic(g,a,.1);for(let i=0;i<15;i++)tickEnemyTactic(g,a,.1);
 assert.equal(g.enemies.length,2);assert.equal(g.enemies[1].summoned,true);assert.equal(g.enemies[1].kind,a.kind);assert.equal(g.enemies[1].hp,32);
 a.tacticCooldown=0;assert.equal(tickEnemyTactic(g,a,.1),false);
});
test('ambusher creates predictable second attack location with advance warning',()=>{
 const e=mob('a','spore',100,100),target={x:200,y:100};e.tactic='ambusher';e.pattern=1;e.telegraph={x:200,y:100,radius:44,remaining:.5};
 augmentAmbush(e,target,[]);assert.equal(e.telegraph.pattern,'交錯伏擊');assert.ok(e.telegraph.remaining>=1);assert.equal(e.telegraph.extra.length,1);assert.ok(Math.abs(e.telegraph.extra[0].y-178)<1);
});
import {createGame,addPlayer,step,setInput,freshProfile} from './src/engine.mjs';
const tick=(g,n=1)=>{for(let i=0;i<n;i++)step(g,.05)};
test('real marsh battle assigns healer when entering wave two and support affects authoritative HP',()=>{
 const g=createGame('marsh',false,true,()=>.01,{difficulty:'normal',advanced:true,graph:true});
 const p=addPlayer(g,'p','warrior',{...freshProfile(),level:8,clears:{forest:1}});
 g.discoveryPlan=null;tick(g);g.enemies.forEach(e=>e.hp=0);tick(g);
 const pass=to=>{const gate=g.graph.gates.find(q=>q.to===to);assert(gate);p.x=gate.x;p.y=gate.y;setInput(g,p.id,{});tick(g);assert.equal(g.graph.current,to);};
 pass('hall');pass('battle2');
 const healer=g.enemies.find(e=>e.tactic==='healer');assert(healer);
 const ally=g.enemies.find(e=>e!==healer);g.walls=[];g.terrain=null;
 healer.x=250;healer.y=250;ally.x=320;ally.y=250;ally.hp=Math.round(ally.maxHp*.5);
 for(const e of g.enemies)e.cd=20;
 healer.tacticCooldown=0;p.x=850;p.y=550;p.inv=20;
 const initial=ally.hp;tick(g,26);assert(ally.hp>initial);assert.equal(healer.tacticUses,1);
});
test('authoritative damage honors guardian mitigation and summons do not pay XP/material/card rewards',()=>{
 function make(guardian){
  const g=createGame('forest',false,true,()=>.01,{difficulty:'normal'}),p=addPlayer(g,'p','warrior',freshProfile());g.wave=2;g.walls=[];g.terrain=null;
  p.x=580;p.y=320;p.inv=20;
  const t=mob('target','wolf',530,320,100),a=mob('guard','sentry',390,320,100);a.cd=t.cd=100;a.tactic=guardian?'protector':null;
  g.enemies=[t,a];setInput(g,p.id,{action:'skill',aimX:530,aimY:320});tick(g,2);
  return {g,p,t,a};
 }
 const clean=make(false),guarded=make(true);
 assert(clean.t.hp<100,'spin did not damage');assert(guarded.t.hp>clean.t.hp);
 const {g,p}=guarded;const before={xp:p.profile.xp,kills:p.profile.kills,materials:p.profile.materials,items:p.profile.inventory.length,cards:JSON.stringify(p.profile.cards)};
 g.enemies.push({...mob('summoned','wolf',200,200,0),summoned:true});tick(g);
 assert.deepEqual({xp:p.profile.xp,kills:p.profile.kills,materials:p.profile.materials,items:p.profile.inventory.length,cards:JSON.stringify(p.profile.cards)},before);
});
