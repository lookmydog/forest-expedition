import {test} from 'node:test';
import assert from 'node:assert/strict';
import {attackContains,attackZones,attackOutline} from './src/attack-geometry.mjs';
import {prepareIceCover,tickIceCover,clearIceCover,iceBreathZones,iceCoverReady,iceCoverSafePoint,iceCoverShelters,iceCoverVisiblePosition,FENRIR_ICE_DROP,FENRIR_ICE_COVER_DROP_TIME,FENRIR_ICE_COVER_RADIUS} from './src/fenrir-ice-cover.mjs';
const hit=(p,z,pad=0)=>z.some(a=>attackContains(p,a,pad));
const seeded=seed=>()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
const create=(side,seed=41)=>{const e={id:'boss',fenrirSide:side===1?'right':'left'};prepareIceCover(e,side,seeded(seed));return e;};
const ready=side=>{const e=create(side);tickIceCover(e,1.2,()=>{},()=>{});return e;};
test('two clearly warned and progressively falling ice blocks strike independently exactly once and remain',()=>{
 for(const side of [1,-1]){
  const e=create(side),hits=[],fx=[],strike=(...a)=>hits.push(a),flash=(...a)=>fx.push(a);
  assert.equal(e.iceCover.side,side);assert.equal(e.iceCover.blocks.length,2);assert(!iceCoverReady(e));
  assert(e.iceCover.blocks.every(b=>b.phase==='warning'&&!b.landed&&b.fallProgress===0));
  tickIceCover(e,.7,strike,flash);assert(e.iceCover.blocks.every(b=>b.phase==='falling'&&b.fallProgress>0&&b.fallProgress<1));assert.equal(hits.length,0);
  tickIceCover(e,FENRIR_ICE_COVER_DROP_TIME-.7,strike,flash);assert.equal(hits.length,1);assert(!iceCoverReady(e));
  tickIceCover(e,.1,strike,flash);assert.equal(hits.length,2);assert.equal(fx.length,2);assert(iceCoverReady(e));
  for(let i=0;i<10;i++)tickIceCover(e,.1,strike,flash);
  assert.equal(hits.length,2);assert.equal(fx.length,2);assert(e.iceCover.blocks.every(b=>b.landed&&b.phase==='landed'&&b.remaining===0));
  assert.deepEqual(hits.map(h=>h[2]),[FENRIR_ICE_DROP,FENRIR_ICE_DROP]);assert(hits.every(h=>h[3].secondary&&h[3].noFx));
  assert(hits.every(h=>h[1][0].radius===FENRIR_ICE_COVER_RADIUS));
  assert(fx.every(f=>f[0]==='fenrirStrike'&&f[5].pattern===FENRIR_ICE_DROP));
 }
});
test('full-map strip union omits exactly the two real landed shadows; forward side and ice itself are unsafe',()=>{
 for(const side of [1,-1]){
  const e=ready(side),z=iceBreathZones(e),sh=iceCoverShelters(e);
  assert.equal(z.length,5);assert(z.every(a=>a.shape==='strip'&&attackOutline(a).length===4));
  for(let x=38;x<=922;x+=4)for(let y=38;y<=602;y+=4){
   const p={x,y},expectedSafe=sh.some(r=>y>r.y+.002&&y<r.y+r.height-.002&&(side===1?x<=r.rear:x>=r.rear));
   assert.equal(!hit(p,z),expectedSafe,`side=${side} x=${x} y=${y}`);
  }
  for(const b of e.iceCover.blocks){
   assert(hit({x:b.x,y:b.y},z),'ice itself is not a rear shadow');
   assert(hit({x:b.x+side*30,y:b.y},z),'front side not shielded');
   assert(!hit({x:b.x-side*90,y:b.y},z),'behind ice is safe');
  }
  // Engine telegraph serialization reconstructs every strip.
  const q={...z[0],extra:z.slice(1)};assert.deepEqual(attackZones(q).map(a=>[a.x,a.y,a.radius,a.angle,a.halfWidth]),z.map(a=>[a.x,a.y,a.radius,a.angle,a.halfWidth]));
 }
});
test('left and right layouts mirror exactly across the arena center',()=>{
 const a=ready(1),b=ready(-1),za=iceBreathZones(a),zb=iceBreathZones(b);
 assert.deepEqual(a.iceCover.blocks.map(x=>[960-x.x,x.y]),b.iceCover.blocks.map(x=>[x.x,x.y]));
 for(let x=38;x<=922;x+=13)for(let y=38;y<=602;y+=9)assert.equal(hit({x,y},za),hit({x:960-x,y},zb));
});
test('nearest padded AI shelter is walk reachable everywhere in 1.80s, including corners and edges',()=>{
 for(const side of [1,-1]){
  const e=ready(side),z=iceBreathZones(e);let maxDistance=0;
  const xs=[38,922,...Array.from({length:45},(_,i)=>38+i*20)],ys=[38,602,...Array.from({length:29},(_,i)=>38+i*20)];
  for(const x of xs)for(const y of ys){
   const p={x,y},safe=iceCoverSafePoint(e,p);assert(safe);assert(safe.x>=38&&safe.x<=922&&safe.y>=38&&safe.y<=602);
   assert(!hit(safe,z,9),'AI target is truly safe with collision padding');
   maxDistance=Math.max(maxDistance,Math.hypot(safe.x-x,safe.y-y));
  }
  assert(maxDistance<=200*1.80,`farthest ${maxDistance}`);
 }
});
test('only landed blocks provide cover; clearing drops and a new cast never retains old safe holes',()=>{
 const e=create(1);assert.equal(iceBreathZones(e).length,1);assert(iceCoverSafePoint(e,{x:480,y:320}),'planning can use anticipated shadow');
 tickIceCover(e,FENRIR_ICE_COVER_DROP_TIME,()=>{},()=>{});assert.equal(iceCoverShelters(e).length,1);assert.equal(iceBreathZones(e).length,3);
 clearIceCover(e);assert(!e.iceCover);assert(!iceCoverReady(e));assert.equal(iceCoverSafePoint(e,{x:480,y:320}),null);assert.equal(iceBreathZones(e).length,1);
 prepareIceCover(e,-1);assert.equal(e.iceCover.side,-1);assert.equal(iceCoverShelters(e).length,0);
});

test('random covers vary both coordinates across casts, never overlap, and every generated shelter is reachable',()=>{
 const unique=new Set(),xs=new Set(),ys=new Set();let farthest=0;
 for(let seed=0;seed<300;seed++)for(const side of [-1,1]){
  const e=create(side,seed),[a,b]=e.iceCover.blocks;
  unique.add(JSON.stringify([a.x,a.y,b.x,b.y]));for(const z of [a,b]){xs.add(Math.round(z.x));ys.add(Math.round(z.y));assert(iceCoverVisiblePosition(side,z));assert(z.x-z.radius>=0&&z.x+z.radius<=960&&z.y-z.radius>=0&&z.y+z.radius<=640);}
  assert(Math.hypot(a.x-b.x,a.y-b.y)>=a.radius+b.radius+24);
  assert(a.shadow.y+a.shadow.height<b.shadow.y);
  for(let y=38;y<=602;y+=4)for(const x of [38,922]){
   const q=iceCoverSafePoint(e,{x,y});const dist=Math.hypot(q.x-x,q.y-y);farthest=Math.max(farthest,dist);
   assert(dist<=354,'reachable even at minimum walking speed');
  }
 }
 assert(unique.size>500);assert(xs.size>100&&ys.size>100);
});
test('constant RNG fallback stays separated and reachable, and every new cast produces a fresh layout',()=>{
 for(const r of [0,.5,1])for(const side of [-1,1]){
  const e={id:'boss'};prepareIceCover(e,side,()=>r);const [a,b]=e.iceCover.blocks;
  assert(iceCoverVisiblePosition(side,a)&&iceCoverVisiblePosition(side,b));assert(Math.hypot(a.x-b.x,a.y-b.y)>=148);assert(a.shadow.y+a.shadow.height<b.shadow.y);
  for(let y=38;y<=602;y+=4){
   const p={x:side===1?922:38,y},q=iceCoverSafePoint(e,p);
   assert(Math.hypot(q.x-p.x,q.y-p.y)<=354);
  }
 }
 const e={id:'boss'},rng=seeded(31),a=prepareIceCover(e,1,rng).blocks.map(b=>[b.x,b.y]);
 clearIceCover(e);const b=prepareIceCover(e,1,rng).blocks.map(b=>[b.x,b.y]);assert.notDeepEqual(a,b);
});
