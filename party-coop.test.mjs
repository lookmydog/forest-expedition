import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame,addPlayer,step,setInput,freshProfile} from './src/engine.mjs';
import {RESCUE_LIMIT,rescueCandidate,TAUNT_SECONDS,partyThreatTarget} from './src/party-coop.mjs';
const tick=(g,n=1)=>{for(let i=0;i<n;i++)step(g,.05)};
const cast=(g,p,action,aimX=500,aimY=320)=>{setInput(g,p.id,{action,aimX,aimY});tick(g);setInput(g,p.id,{})};
function arena(party=true){
 const g=createGame('forest',false,false,Math.random,{party}),w=addPlayer(g,'tank','warrior',freshProfile()),m=addPlayer(g,'dps','mage',freshProfile()),h=addPlayer(g,'heal','flower',freshProfile());
 tick(g);w.x=410;w.y=320;m.x=420;m.y=340;h.x=425;h.y=365;g.walls=[];
 const boss={...g.enemies[0],kind:'boss',id:'boss',x:500,y:320,hp:5000,maxHp:5000,cd:999,frozen:999};
 g.enemies=[boss];return {g,w,m,h,boss};
}
test('actual damage accumulates threat; guard taunts boss and expires without altering current attack geometry',()=>{
 const {g,w,m,boss}=arena();
 cast(g,m,'skill2',boss.x,boss.y);
 assert(boss.threat[m.id]>0);assert.equal(boss.targetId,m.id);
 boss.telegraph={x:m.x,y:m.y,radius:70,pattern:'震地',remaining:1,total:1,targetId:m.id};
 cast(g,w,'skill3');assert.equal(boss.tauntId,w.id);assert.equal(boss.targetId,w.id);assert.equal(boss.telegraph.targetId,m.id);assert.equal(boss.telegraph.x,m.x);
 assert(boss.tauntUntil-g.time>TAUNT_SECONDS-.1);assert(w.shield>0);
 g.time+=TAUNT_SECONDS+.1;boss.threat[m.id]=10000;assert.equal(partyThreatTarget(g,boss,.05),m);assert.equal(boss.tauntId,'');
});
test('actual healing creates threat only on effective HP gain, not ordinary overheal',()=>{
 const {g,w,h,boss}=arena();
 w.hp=w.maxHp-35;const hpBefore=w.hp;cast(g,h,'skill1',w.x,w.y);assert(w.hp>hpBefore);assert(boss.threat[h.id]>0);const prev=boss.threat[h.id];
 h.cooldowns.skill1=0;w.hp=w.maxHp;h.hp=h.maxHp;cast(g,h,'skill1',w.x,w.y);assert(boss.threat[h.id]<=prev);
});
test('server simulation refuses remote rescue, cancels moving and enemy-hit channels, revives only after 2s',()=>{
 const {g,w,m,boss}=arena();m.hp=0;m.x=800;tick(g);assert(m.downed);assert(!rescueCandidate(g,w));cast(g,w,'revive');assert(!w.rescueCast);
 m.x=w.x+40;m.y=w.y;cast(g,w,'revive');assert(w.rescueCast);tick(g,8);assert.equal(m.hp,0);setInput(g,w.id,{dx:1});tick(g);assert(!w.rescueCast);
 setInput(g,w.id,{});cast(g,w,'revive');assert(w.rescueCast);tick(g,8);
 boss.telegraph={x:w.x,y:w.y,radius:90,remaining:.01,total:1,pattern:'震地'};w.inv=0;w.shield=0;tick(g);assert(!w.rescueCast);assert.equal(m.hp,0);
 tick(g,5);cast(g,w,'revive');tick(g,40);assert.equal(m.hp,Math.ceil(m.maxHp*.35));assert.equal(m.rescues,1);assert(m.inv>1);assert.equal(m.downed,false);
 // No third revival, even with proximity.
 m.hp=0;m.rescues=RESCUE_LIMIT;tick(g);cast(g,w,'revive');assert(!w.rescueCast);assert.equal(m.hp,0);
});
test('no automatic revival between waves, no revival during total wipe, and no solo taunt',()=>{
 const {g,w,m,h,boss}=arena();m.hp=0;boss.hp=0;tick(g);assert.equal(m.hp,0);assert(g.wave===2);
 w.hp=0;h.hp=0;tick(g);assert.equal(g.phase,'lost');cast(g,w,'revive');assert.equal(m.hp,0);
 const solo=arena(false);cast(solo.g,solo.w,'skill3');assert(!solo.boss.tauntId);assert(!solo.boss.threat);
});
test('squad roles preserve fox and mooncat unique combat on LAN',()=>{
 const g=createGame('forest',false,false,Math.random,{party:true}),f=addPlayer(g,'fox','fox',freshProfile()),c=addPlayer(g,'cat','cat',freshProfile());tick(g);
 const e=g.enemies[0];e.x=490;e.y=320;f.x=440;f.y=320;c.x=430;c.y=340;e.hp=e.maxHp=5000;e.frozen=999;g.enemies=[e];cast(g,f,'attack',e.x,e.y);tick(g,20);assert(f.foxPower>0);
 cast(g,c,'attack',e.x,e.y);tick(g,20);assert(e.moonMarks>0);
});
