import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createGame,addPlayer,step,stages} from './src/engine.mjs';
import {attackContains,attackZones,attackOutline} from './src/attack-geometry.mjs';
import {CRYSTAL_PATTERNS,CRYSTAL_MINE,CRYSTAL_SHARD,CRYSTAL_MINE_DELAY,CRYSTAL_MINE_SPACING,CRYSTAL_SHARD_LIFE,CRYSTAL_SHARD_RADIUS,CRYSTAL_BEAM_CONVERGE,CRYSTAL_BEAM_HOLD,CRYSTAL_SHARD_ANGULAR_SPEED,crystalBeamProgress,crystalTelegraph,crystalShardPosition,crystalShards} from './src/crystal-boss.mjs';
const clears=Object.fromEntries(stages.map(s=>[s.id,1]));
const close=(a,b,tol=.001)=>assert(Math.abs(a-b)<tol,a+' != '+b);
function arena(index,party=false){
 const g=createGame('ruins',false,true,()=>.15,{advanced:true,difficulty:'normal',party,partyKit:party});
 g.totalWaves=1;const p=addPlayer(g,'solo','warrior',{level:12,clears});
 g.partyLobby=false;step(g,.05);
 const boss=g.enemies.find(e=>e.kind==='boss');assert(boss);g.enemies=[boss];g.terrain=null;g.hazards=[];g.walls=[];
 Object.assign(boss,{x:300,y:280,cd:.01,pattern:index,recovery:0,frozen:0,stagger:0});
 Object.assign(p,{x:480,y:280,inv:0});step(g,.05);
 assert.equal(boss.telegraph.pattern,CRYSTAL_PATTERNS[index]);return {g,p,boss};
}
test('telegraphs cycle, exact strip geometry and wall/arena bound charge and beam',()=>{
 const e={x:300,y:280,pattern:1,facing:0},t={x:480,y:280},g={walls:[]};
 const a=crystalTelegraph(e,t,g),b=crystalTelegraph({...e,pattern:2},t,g),c=crystalTelegraph({...e,pattern:3},t,g);
 assert.deepEqual([a.pattern,b.pattern,c.pattern],CRYSTAL_PATTERNS);
 assert(a.shape==='strip'&&b.shape==='strip');assert(a.radius>=180);assert(b.radius>a.radius);
 assert(attackContains({x:480,y:280},a));assert.equal(a.halfWidth,90);assert.equal(a.remaining,.64);assert(attackContains({x:480,y:330},a));assert(!attackContains({x:480,y:375},a));assert.equal(b.radius,622);assert.equal(attackOutline(a).length,4);
 const wall={walls:[{x:500,y:190,w:30,h:200}]};const clipped=crystalTelegraph(e,t,wall);assert(clipped.radius<174);
 const edge=crystalTelegraph({...e,x:890}, {x:920,y:280},g);assert(edge.radius<=32);
});
test('actual charge moves along locked lane, hits only on traveled section once, places 1-second mines',()=>{
 const {g,p,boss}=arena(0);const q=boss.telegraph,ox=boss.x,oy=boss.y,firstHp=p.hp;
 q.remaining=.01;step(g,.05);
 assert(boss.crystalCharge);assert.equal(boss.x,ox);assert.equal(p.hp,firstHp);assert.equal(g.hazards.length,0);
 for(let i=0;i<3;i++)step(g,.05);assert(boss.x>ox);assert(boss.x<p.x);assert.equal(p.hp,firstHp);close(boss.y,oy);
 const mine=g.hazards.find(h=>h.kind==='crystalMine');assert(mine);const deadline=mine.detonateAt;close(deadline,g.time+mine.remaining);assert(mine.remaining<=1&&mine.remaining>.8);
 while(boss.crystalCharge){step(g,.05);}
 assert(p.hp<firstHp);const after=p.hp;
 assert(boss.x>p.x);close(boss.x,ox+q.radius);close(boss.y,oy);
 const mines=g.hazards.filter(h=>h.kind==='crystalMine');assert(mines.length>=3&&mines.length<=5);
 for(let i=1;i<mines.length;i++)close(mines[i].x-mines[i-1].x,CRYSTAL_MINE_SPACING);
 assert(mines.every(h=>h.x>=ox&&h.x<=boss.x&&h.y===oy));assert.equal(new Set(boss.crystalCharge?.hitIds||[]).size,0);
 // Clear charge immunity by waiting off the lane, then walk into a mine.
 Object.assign(p,{x:mine.x,y:mine.y,inv:0});boss.frozen=100;
 while(g.time+.05<deadline-1e-8)step(g,.05);
 assert.equal(p.hp,after);assert(g.hazards.includes(mine));
 while(g.time<deadline+1e-8)step(g,.05);
 assert(p.hp<after);assert(!g.hazards.includes(mine));assert(g.fx.some(f=>f.pattern===CRYSTAL_MINE&&f.x===mine.x&&f.y===mine.y));
});
test('actual charge does not hit perpendicular side and respects warning direction after player moves',()=>{
 const {g,p,boss}=arena(0),q=boss.telegraph,ox=boss.x;
 Object.assign(p,{x:480,y:375,inv:0});const hp=p.hp;q.remaining=.01;step(g,.05);
 while(boss.crystalCharge)step(g,.05);
 assert.equal(p.hp,hp);close(boss.x,ox+q.radius);close(boss.y,280);
});
test('beam tracks moving target, converges in 0.725 s and fires on the overlap tick without hold',()=>{
 for(const hit of [true,false]){
  const {g,p,boss}=arena(1),q=boss.telegraph,hp=p.hp;
  close(q.remaining,CRYSTAL_BEAM_CONVERGE);assert.equal(CRYSTAL_BEAM_HOLD,0);
  p.y=360;step(g,.05);assert(q.angle>0);assert(crystalBeamProgress(q)>0);
  p.y=280;p.inv=hit?0:10;
  while(boss.telegraph===q&&q.remaining>.05+1e-8){step(g,.05);assert.equal(p.hp,hp);}
  assert(boss.telegraph===q);step(g,.05);
  close(q.angle,0);close(q.radius,622);close(q.remaining,0);assert.equal(crystalBeamProgress(q),1);assert(!boss.telegraph);
  assert.equal(p.hp<hp,hit);const fx=g.fx.find(f=>f.pattern===CRYSTAL_PATTERNS[1]);assert(fx);assert.equal(fx.shape,'strip');close(fx.halfWidth,q.halfWidth);close(fx.angle,q.angle);
 }
});
test('five outward rotating crystals use actual individual positions, bounded life and one hit per crystal per player',()=>{
 const {g,p,boss}=arena(2),q=boss.telegraph,hp=p.hp;
 Object.assign(p,{x:boss.x,y:boss.y,inv:0});q.remaining=.01;step(g,.05);
 const shards=g.hazards.filter(h=>h.kind==='crystalShard');assert.equal(shards.length,5);assert.equal(p.hp,hp,'no invisible full-circle hit');
 assert.equal(CRYSTAL_SHARD_RADIUS,32);assert(shards.every(s=>s.radius===CRYSTAL_SHARD_RADIUS&&s.ttl<=CRYSTAL_SHARD_LIFE));
 const first=shards[0],a={x:first.x,y:first.y},r0=Math.hypot(a.x-boss.x,a.y-boss.y);
 const next=crystalShardPosition(first,first.age+.05);Object.assign(p,{x:next.x,y:next.y,inv:0});boss.frozen=100;
 step(g,.05);assert(p.hp<hp);assert(first.hitIds.includes(p.id));const after=p.hp;
 assert(Math.hypot(first.x-boss.x,first.y-boss.y)>r0);assert(Math.abs(first.y-a.y)>.001);
 // Follow same crystal with all invulnerability removed; it cannot damage twice.
 for(let i=0;i<5;i++){const next=crystalShardPosition(first,first.age+.05);Object.assign(p,{x:next.x,y:next.y,inv:0});step(g,.05);}
 assert.equal(p.hp,after);assert.equal(first.hitIds.filter(id=>id===p.id).length,1);
 Object.assign(p,{x:850,y:520,inv:0});
 for(let i=0;i<Math.ceil(CRYSTAL_SHARD_LIFE/.05)+2;i++)step(g,.05);
 assert.equal(g.hazards.filter(h=>h.kind==='crystalShard').length,0);
});
test('owner death cancels crystal hazards and no phantom post-clear damage',()=>{
 const {g,p,boss}=arena(2);boss.telegraph.remaining=.01;step(g,.05);assert.equal(g.hazards.filter(h=>h.kind==='crystalShard').length,5);boss.hp=0;const hp=p.hp;step(g,.05);assert.equal(g.hazards.filter(h=>h.kind==='crystalShard').length,0);assert(p.hp>=hp);
});

test('map-wide shards reach all quadrants and remain on the map after wall reflection at +30% angular speed',()=>{
 close(CRYSTAL_SHARD_ANGULAR_SPEED,1.755);
 for(const e of [{x:480,y:320,id:'c'},{x:100,y:100,id:'c'}]){
  const s=crystalShards(e,0),all=[];for(let age=0;age<=CRYSTAL_SHARD_LIFE;age+=.025)for(const h of s)all.push(crystalShardPosition(h,age));
  assert(all.every(p=>p.x>=54&&p.x<=906&&p.y>=54&&p.y<=586));
  for(const [x,y] of [[90,90],[870,90],[90,550],[870,550]])assert(all.some(p=>Math.hypot(p.x-x,p.y-y)<160));
 }
});
