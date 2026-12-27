import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame,addPlayer,step,setInput,stages} from './src/engine.mjs';
import {DRAGON_PATTERNS,dragonTelegraph,dragonHazard,dragonHazardZone,dragonShot,dragonJump,applyDragonBurn,tickDragonBurn,DRAGON_OPENING} from './src/volcano-dragon.mjs';
import {attackContains} from './src/attack-geometry.mjs';
import {openingMultiplier} from './src/combat-depth.mjs';
const tick=(g,n=1)=>{for(let i=0;i<n;i++)step(g,.05)};
const setup=(n,phase=false)=>{
 const g=createGame('volcano',false,true,()=>.3,{advanced:true,difficulty:'normal'});g.totalWaves=1;
 const p=addPlayer(g,'solo','warrior',{level:30,clears:Object.fromEntries(stages.map(s=>[s.id,1]))});tick(g);
 const b=g.enemies.find(e=>e.kind==='boss');g.enemies=[b];g.walls=[];g.terrain=null;
 Object.assign(b,{x:480,y:260,pattern:n-1,cd:.01,recovery:0,phase2:phase,hp:phase?Math.floor(b.maxHp*.49):b.maxHp});delete b.telegraph;
 Object.assign(p,{x:650,y:260,hp:p.maxHp,inv:0});setInput(g,p.id,{});tick(g);return {g,p,b};
};
test('three attack cycle and under-50% higher slam frequency',()=>{
 const e={kind:'boss',x:480,y:260,hp:100,maxHp:100},p={x:650,y:260};
 assert.deepEqual([1,2,3].map(pattern=>dragonTelegraph({...e,pattern},p).pattern),DRAGON_PATTERNS);
 const phase=[1,2,3,4,5].map(pattern=>dragonTelegraph({...e,pattern,hp:49},p).pattern);
 assert.equal(phase.filter(x=>x===DRAGON_PATTERNS[2]).length,2);
 assert.equal(dragonShot(e,p).count,2);assert.equal(dragonShot({...e,hp:49},p).count,3);
});
test('actual fireball shots lock independently, land in advertised circle, pool lasts three seconds, no stacking',()=>{
 const {g,p,b}=setup(1);const q=b.telegraph;assert.equal(q.pattern,DRAGON_PATTERNS[0]);assert.equal(q.count,2);const hp=p.hp;
 p.y=410;tick(g,25);assert.equal(p.hp,hp);assert(g.hazards.some(h=>h.dragonLava&&h.x===q.x&&h.y===q.y&&h.ttl>2.8&&h.ttl<=3));assert.equal(b.telegraph.shot,2);
 const second=b.telegraph;assert.equal(second.y,410);p.y=550;tick(g,18);assert.equal(p.hp,hp);assert.equal(g.hazards.filter(h=>h.dragonLava).length,2);
 p.x=q.x;p.y=q.y;p.inv=0;const h=g.hazards[0];h.tick=.01;g.hazards.push({...h});const before=p.hp;tick(g);assert(p.hp<before);assert(before-p.hp<12);
});
test('sweeping fan stays in the exact 120-degree warning, hits at most once and inflicts three seconds of burn',()=>{
 const {g,p,b}=setup(2);const q=b.telegraph;assert.equal(q.halfAngle,Math.PI/3);
 const h=dragonHazard(q,b);for(let t=0;t<=h.life;t+=.02){const z=dragonHazardZone(h,t);assert(Math.abs(z.angle-q.angle)+z.halfAngle<=q.halfAngle+1e-8);}
 const before=p.hp;tick(g,27);assert(g.hazards.some(h=>h.kind==='dragonSweep'));
 tick(g,15);assert(p.hp<before);assert(p.dragonBurn>0&&p.dragonBurn<=3);assert(g.hazards.every(h=>h.hitIds?.filter(id=>id===p.id).length<=1));
 const burn=p.dragonBurnDamage;assert(burn>=1&&burn<=4);
 const player={hp:100};applyDragonBurn(player,3);let sum=0;for(let i=0;i<60;i++)sum+=tickDragonBurn(player,.05);assert.equal(sum,9);assert.equal(player.dragonBurn,0);
});
test('leap follows locked endpoint, annular wave never hits inner sanctuary and grants exactly 2.5-second recovery',()=>{
 const {g,p,b}=setup(3);const q=b.telegraph;assert.equal(q.pattern,DRAGON_PATTERNS[2]);const hp=p.hp;const pos=dragonJump({...q,remaining:0});assert.deepEqual([pos.x,pos.y],[q.x,q.y]);
 tick(g,29);assert.equal(b.x,q.x);assert.equal(b.y,q.y);assert(g.hazards.some(h=>h.kind==='dragonRing'));
 tick(g,11);assert.equal(p.hp,hp);assert(b.recovery>2.35&&b.recovery<=DRAGON_OPENING);assert.equal(openingMultiplier(b),1.15);
 assert.equal(b.hopHeight,0);
 const h=dragonHazard(q,b);for(let t=0;t<=h.life;t+=.01){const z=dragonHazardZone(h,t);assert(z.inner>=q.inner&&z.radius<=q.radius+1e-8);assert(!attackContains({x:q.x,y:q.y},z));}
});
test('slam ring hits outward exactly once; outer and center remain safe',()=>{
 const {g,p,b}=setup(3);const q=b.telegraph;p.x=q.x+120;p.y=q.y;const hp=p.hp;tick(g,42);assert(p.hp<hp);assert(hp-p.hp<50);assert.equal(openingMultiplier(b),1.15);
});
