import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame,addPlayer,step,setInput,stages} from './src/engine.mjs';
import {WARDEN_PATTERNS,WARDEN_ORB,WARDEN_OPENING,wardenTelegraph,wardenCageLimit,wardenCage,wardenChainZone,wardenChainReach,wardenChains,tickWardenOrb,isMoonWarden} from './src/moon-warden.mjs';
import {attackZones,attackContains,attackExit} from './src/attack-geometry.mjs';
import {openingMultiplier} from './src/combat-depth.mjs';
const tick=(g,n=1)=>{for(let i=0;i<n;i++)step(g,.05)};
function setup(n){
 const g=createGame('moonprison',false,true,()=>.2,{advanced:true,difficulty:'normal'});g.totalWaves=1;
 const p=addPlayer(g,'solo','warrior',{level:40,clears:Object.fromEntries(stages.map(s=>[s.id,1]))});tick(g);
 const b=g.enemies.find(e=>e.kind==='boss');assert(b);g.enemies=[b];g.walls=[];g.terrain=null;
 Object.assign(b,{x:480,y:240,pattern:n-1,cd:.01,recovery:0,phase2:false,hp:b.maxHp});delete b.telegraph;
 Object.assign(p,{x:480,y:390,hp:p.maxHp,inv:0});setInput(g,p.id,{});tick(g);return {g,p,b};
}
test('normal two, enraged three narrow chains, swept real hits pull then root while leaving gaps',()=>{
 const {g,p,b}=setup(1);const q=b.telegraph,z=attackZones(q);assert.equal(q.pattern,WARDEN_PATTERNS[0]);assert.equal(z.length,2);assert.equal(attackZones(wardenTelegraph({...b,hp:1},p)).length,3);
 const gap={x:b.x,y:b.y+180};assert(!z.some(s=>attackContains(gap,s)));
 Object.assign(p,{x:b.x+Math.cos(q.angle)*140,y:b.y+Math.sin(q.angle)*140,inv:0});const before=Math.hypot(p.x-b.x,p.y-b.y),hp=p.hp;
 tick(g,24);assert.equal(g.hazards.filter(h=>h.kind==='wardenChain').length,2);tick(g,5);
 assert(p.hp<hp);assert(Math.hypot(p.x-b.x,p.y-b.y)<before-20);assert(p.wardenBind>0);
 const px=p.x,py=p.y;setInput(g,p.id,{dx:1,dy:0});tick(g,4);assert.deepEqual([p.x,p.y],[px,py]);
 setInput(g,p.id,{dx:1,dy:0,action:'dash'});tick(g,2);assert(p.x>px);
});
test('slow-steering blue orbs explode at tracked proximity and leave genuine cold slowing fields',()=>{
 const {g,p,b}=setup(2);assert.equal(b.telegraph.pattern,WARDEN_PATTERNS[1]);assert.equal(b.telegraph.spots.length,4);tick(g,25);
 const shots=g.hazards.filter(h=>h.kind==='wardenOrb');assert.equal(shots.length,4);
 const h=shots[0],old={x:h.x,y:h.y};p.x=810;p.y=530;tick(g,10);assert(Math.hypot(h.x-old.x,h.y-old.y)>25);
 Object.assign(p,{x:h.x,y:h.y,inv:0});const hp=p.hp;tick(g,2);assert(p.hp<hp);const pool=g.hazards.find(a=>a.kind==='wardenPool');assert(pool);assert(p.wardenChill>0);
 Object.assign(p,{x:pool.x,y:pool.y,inv:0});tick(g,6);assert(p.wardenChill>0);assert(pool.ttl>0);
 p.x=900;p.y=600;tick(g,58);assert(!g.hazards.includes(pool));
});
test('cage geometry leaves exactly the marked gap passable, checks crossing, preserves invincible dodges, 2 second opening',()=>{
 const {g,p,b}=setup(3);const q=b.telegraph;assert.equal(q.pattern,WARDEN_PATTERNS[2]);assert.equal(attackZones(q)[0].shape,'wardenCage');assert(attackContains(p,q));const forward=attackExit(p,q);assert(Math.abs(forward.x-Math.cos(q.angle))<1e-12);
 const pos=a=>({x:q.x+Math.cos(a)*(q.radius+35),y:q.y+Math.sin(a)*(q.radius+35)});
 const good=pos(q.angle),bad=pos(q.angle+Math.PI/2);assert.deepEqual(wardenCageLimit(p,good,q),good);
 assert(Math.hypot(wardenCageLimit(p,bad,q).x-q.x,wardenCageLimit(p,bad,q).y-q.y)<q.radius);
 // walk to the wrong wall, then choose the real gap with a dodge.
 setInput(g,p.id,{dx:Math.cos(q.angle+Math.PI/2),dy:Math.sin(q.angle+Math.PI/2)});tick(g,17);assert(Math.hypot(p.x-q.x,p.y-q.y)<q.radius);
 Object.assign(p,{x:q.x+Math.cos(q.angle)*(q.radius-40),y:q.y+Math.sin(q.angle)*(q.radius-40)});setInput(g,p.id,{dx:forward.x,dy:forward.y,action:'dash'});tick(g,8);assert(Math.hypot(p.x-q.x,p.y-q.y)>q.radius);
 setInput(g,p.id,{});const hp=p.hp;tick(g,13);assert.equal(p.hp,hp);assert(b.wardenOpening);assert(b.recovery>1.80&&b.recovery<=WARDEN_OPENING);assert.equal(openingMultiplier(b),1.15);
});
test('staying in prison takes one central hit, arena-edge gap is reachable, temporary hazards are removed with boss',()=>{
 const {g,p,b}=setup(3);const hp=p.hp;tick(g,39);assert(p.hp<hp);assert(b.wardenOpening);
 for(const target of [{x:46,y:46},{x:910,y:590},{x:48,y:580}]){const q=wardenCage(b,target),x=q.x+Math.cos(q.angle)*(q.radius+32),y=q.y+Math.sin(q.angle)*(q.radius+32);assert(x>40&&x<920&&y>40&&y<600);}
 const a=setup(2);tick(a.g,25);assert(a.g.hazards.some(h=>h.kind==='wardenOrb'));a.b.hp=0;tick(a.g);assert(!a.g.hazards.some(h=>h.owner===a.b.id));assert(!isMoonWarden('moonprison',{kind:'boss',secretGuardian:true}));
});
test('Ten Kings round eight and Abyss floor eighteen use the current boss and retain HP budget',()=>{
 for(const [mode,wave] of [['rush',8],['abyss',18]]){
  const g=createGame('forest',false,true,()=>.15,{advanced:true,mode}),p=addPlayer(g,'solo','warrior',{level:60,clears:Object.fromEntries(stages.map(s=>[s.id,1]))});tick(g);
  for(let i=1;i<wave;i++){for(const e of g.enemies)e.hp=0;tick(g);if(g.enemies.some(e=>e.mushroomChild)){for(const e of g.enemies)e.hp=0;tick(g);}assert.equal(g.phase,'passage');Object.assign(p,{x:g.portal.x,y:g.portal.y});setInput(g,p.id,{});tick(g);}
  assert.equal(g.stage,'moonprison');const b=g.enemies.find(e=>e.kind==='boss');g.enemies=[b];g.walls=[];g.terrain=null;const hp=b.maxHp;
  Object.assign(b,{x:480,y:240,pattern:2,cd:.01,recovery:0,stagger:0,frozen:0});Object.assign(p,{x:480,y:390,inv:99});tick(g);assert.equal(b.telegraph.pattern,WARDEN_PATTERNS[2]);tick(g,39);assert(b.wardenOpening);assert.equal(b.maxHp,hp);
 }
});
