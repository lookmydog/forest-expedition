import test from 'node:test';import assert from 'node:assert/strict';
import {createGame,addPlayer,step,setInput,stages} from './src/engine.mjs';
import {frostBearTelegraph,FROST_BEAR_PATTERNS} from './src/frost-bear.mjs';
import {attackContains,attackZones,attackOutline} from './src/attack-geometry.mjs';
import {rewardTimedDodge} from './src/combat-depth.mjs';
import {effectArt,effectPose,enemyArt} from './src/vfx.mjs';
import {readFileSync} from 'node:fs';
const e={kind:'boss',x:480,y:280,hp:1000,maxHp:1000,pattern:1},target={x:630,y:280};
const makeRng=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
test('three fixed attack types cycle, cone radius/angular limits and line width are real shapes',()=>{
 const a=frostBearTelegraph(e,target),b=frostBearTelegraph({...e,pattern:2},target),c=frostBearTelegraph({...e,pattern:3},target,makeRng(1));
 assert.deepEqual([a.pattern,b.pattern,c.pattern],FROST_BEAR_PATTERNS);
 assert.equal(a.shape,'sector');assert.equal(b.shape,'strip');assert.equal(c.shape,undefined);
 assert(attackContains({x:560,y:310},a));assert(!attackContains({x:500,y:400},a));assert(!attackContains({x:460,y:280},a));assert(!attackContains({x:741,y:280},a));
 assert(attackContains({x:800,y:320},b));assert(!attackContains({x:800,y:324},b));assert(!attackContains({x:840,y:280},b));assert(!attackContains({x:470,y:280},b));
 const rot=frostBearTelegraph(e,{x:480,y:430});assert(attackContains({x:480,y:400},rot));assert(!attackContains({x:600,y:280},rot));
 assert.equal(attackOutline(a).length,30);assert.equal(attackOutline(b).length,4);assert.deepEqual(attackOutline(c),[]);
 assert.deepEqual(attackZones(a)[0],{x:a.x,y:a.y,radius:a.radius,inner:undefined,shape:'sector',angle:a.angle,halfAngle:a.halfAngle});
});
test('random icicles occupy distinct map areas, stay fixed, never overlap or fill the map; phase count 6/8/9',()=>{
 const all=new Set();
 for(const [hp,phase3,count] of [[1000,false,6],[400,false,8],[150,true,9]])for(let seed=0;seed<100;seed++){
  const b={...e,hp,phase3,pattern:3},q=frostBearTelegraph(b,{x:seed%2?900:90,y:seed%3?560:80},makeRng(seed)),zones=attackZones(q);
  assert.equal(zones.length,count);assert(q.remaining>=1.6);assert.deepEqual(q,frostBearTelegraph(b,{x:seed%2?900:90,y:seed%3?560:80},makeRng(seed)));
  all.add(JSON.stringify(zones));
  for(let i=0;i<zones.length;i++){const z=zones[i];assert(z.x-z.radius>=40&&z.x+z.radius<=920&&z.y-z.radius>=40&&z.y+z.radius<=600);for(let j=0;j<i;j++){const a=zones[j];assert(Math.hypot(z.x-a.x,z.y-a.y)>=z.radius+a.radius+17.99);}}
  let unsafe=0,total=0;for(let x=50;x<920;x+=30)for(let y=50;y<600;y+=30){total++;unsafe+=zones.some(z=>attackContains({x,y},z));}assert(unsafe/total<.2,'map not escapable');
 }
 assert(all.size>250);
});
function arena(pattern,{party=false,job='warrior'}={}){
 const clears=Object.fromEntries(stages.map(s=>[s.id,1]));
 const g=createGame('frost',false,true,()=>.1,{advanced:true,difficulty:'normal',party,partyKit:party,partyLinks:party});g.totalWaves=1;
 const p=addPlayer(g,'solo',job,{level:28,clears});g.partyLobby=false;step(g,.05);
 const boss=g.enemies.find(e=>e.kind==='boss');assert(boss);g.enemies=[boss];g.walls=[];g.terrain=null;g.hazards=[];
 Object.assign(boss,{x:480,y:280,cd:.01,pattern,recovery:0,frozen:0,stagger:0});Object.assign(p,{x:630,y:280,inv:0});
 step(g,.05);assert(boss.telegraph);return {g,p,boss};
}
test('actual stage 9 boss: all three warnings and hits, unchanged single-hit slow; safe side/back unaffected',()=>{
 for(let i=0;i<3;i++){
  for(const hit of [false,true]){
   const {g,p,boss}=arena(i),q=boss.telegraph,zones=attackZones(q);
   assert.equal(q.pattern,FROST_BEAR_PATTERNS[i]);assert.equal(q.remaining,q.total);const fixed=JSON.stringify(zones);
   if(i===2){if(hit){p.x=zones[0].x;p.y=zones[0].y;}else{let found=false;for(let x=45;x<915&&!found;x+=20)for(let y=45;y<595;y+=20)if(!zones.some(z=>attackContains({x,y},z))){Object.assign(p,{x,y});found=true;break;}}}
   else Object.assign(p,hit?{x:630,y:280}:{x:460,y:420});
   assert.equal(zones.some(z=>attackContains(p,z)),hit);const hp=p.hp;
   q.remaining=.01;step(g,.05);
   const fx=g.fx.filter(f=>f.kind==='enemy'&&f.pattern===q.pattern);assert.equal(fx.length,zones.length);
   assert.equal(JSON.stringify(zones),fixed);assert(fx.every((f,j)=>f.x===zones[j].x&&f.y===zones[j].y&&f.radius===zones[j].radius));
   assert.equal(p.hp<hp,hit);assert.equal(p.terrainSlow>0,hit);if(i<2)assert.equal(fx[0].shape,i?'strip':'sector');assert(boss.recovery>0);
  }
 }
});
test('multiplayer hit, pet and clone follow exact shape; no invisible radial hits',()=>{
 const {g,p,boss}=arena(1,{party:true});assert.equal(boss.telegraph.shape,'strip');
 const other=addPlayer(g,'other','fox',{level:28}),petOwner=addPlayer(g,'pet','summoner',{level:28});
 Object.assign(p,{x:630,y:280,inv:0});Object.assign(other,{x:480,y:405,inv:0});Object.assign(petOwner,{x:480,y:405,inv:0});
 other.foxDouble={id:'clone',owner:other.id,job:'fox',x:500,y:400,hp:100,maxHp:100,ttl:5,damage:1,defense:1,follow:300,cd:999};
 petOwner.summons=[{id:'pet-bird',owner:petOwner.id,summonKind:'summonBird',x:620,y:280,hp:100,maxHp:100,damage:1,cd:999,inv:0,boost:0,mods:{},attackPose:0}];
 const hp=p.hp,oh=other.hp;boss.telegraph.remaining=.01;step(g,.05);assert(p.hp<hp);assert.equal(other.hp,oh);assert.equal(other.foxDouble.hp,100);assert(petOwner.summons[0].hp<100);
});
test('perfect dodge tests true directional warning not its bounding circle; legacy circle remains unchanged',()=>{
 const q=frostBearTelegraph({...e,pattern:2},target),p={x:630,y:345,hp:10,inv:0,cooldowns:{dash:2},timedDodge:{x:630,y:280,left:.3,used:false}};
 assert(rewardTimedDodge(p,[q]));assert.equal(p.cooldowns.dash,1.75);
 p.timedDodge={x:630,y:345,left:.3,used:false};assert(!rewardTimedDodge(p,[q]));
 assert(attackContains({x:5,y:0},{x:0,y:0,radius:10,inner:5}));assert(!attackContains({x:10,y:0},{x:0,y:0,radius:10}));
});
test('all three custom ice effects use four unique frames and existing 144px fixed GPU atlas',()=>{
 for(const pattern of FROST_BEAR_PATTERNS){const key=enemyArt(pattern,'boss');assert.equal(effectArt({kind:'enemy',pattern,monster:'boss'}),key);const poses=[0,.26,.51,.76].map(t=>effectPose(key,t));assert.equal(new Set(poses.map(p=>p.key)).size,4);assert(poses.every(p=>p.frame.atlas===29));}
 const b=readFileSync('public/art/battle/vfx-29.webp');assert.equal(b.toString('ascii',8,12),'WEBP');assert(b.length<180000);
});
