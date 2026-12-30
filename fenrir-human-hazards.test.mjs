import test from 'node:test';
import assert from 'node:assert/strict';
import {attackContains} from './src/attack-geometry.mjs';
import {moveOnFloor} from './src/dungeon.mjs';
import {
 TORNADO_PATTERN,PULL_PATTERN,TORNADO_COUNT,TORNADO_LIFE,TORNADO_RADIUS,TORNADO_HIT_COOLDOWN,TORNADO_SPEEDS,PULL_RADIUS,PULL_RATIO,PULL_WARNING,
 tornadoSpawnZones,spawnTornadoes,tickTornadoes,pullBurstZone,tickIcePull,humanHazardDanger,clearHumanHazards
} from './src/fenrir-human-hazards.mjs';
const boss=(x=480,y=230)=>({id:'fenrir',hp:12000,fenrirForm:'human',x,y});
const player=(id,x,y,hp=1000)=>({id,x,y,hp});
const warn=(e,p)=>{const [z,...extra]=tornadoSpawnZones(e,p);return {...z,extra,pattern:TORNADO_PATTERN,targetId:p.id};};
const strike=(players,events=[])=> (e,zones,pattern,opts)=>{
 assert.equal(pattern,TORNADO_PATTERN);assert(opts.secondary&&opts.noFx&&opts.persistent);
 let loss=0;
 for(const p of players)if(p.hp>0&&!opts.hitIds.includes(p.id)&&zones.some(z=>attackContains(p,z))){
  opts.hitIds.push(p.id);p.hp-=10;loss+=10;events.push(p.id);
 }
 return loss;
};
const move=(p,x,y)=>moveOnFloor(p,x,y,[]);
test('four exact and separated summon circles stay in bounds; cast reads exact locked warning',()=>{
 const e=boss(45,48),p=player('a',300,380),areas=tornadoSpawnZones(e,p);
 assert.equal(areas.length,TORNADO_COUNT);
 for(const q of areas){assert.equal(q.radius,TORNADO_RADIUS);assert(q.x-q.radius>=38-1e-8);assert(q.y-q.radius>=38-1e-8);}
 assert.equal(new Set(areas.map(q=>q.x+':'+q.y)).size,4);
 for(let i=0;i<4;i++)for(let j=i+1;j<4;j++)assert(Math.hypot(areas[i].x-areas[j].x,areas[i].y-areas[j].y)>2*TORNADO_RADIUS);
 const q={...areas[0],extra:areas.slice(1),pattern:TORNADO_PATTERN,targetId:p.id};
 // Moving the target and boss before release must not move the warnings.
 p.x=444;e.x=777;
 const flashes=[];const list=spawnTornadoes(e,q,[p],(...v)=>flashes.push(v));
 assert.equal(list.length,4);assert.equal(flashes.length,4);
 for(let i=0;i<4;i++){assert.equal(list[i].x,areas[i].x);assert.equal(list[i].y,areas[i].y);assert.equal(list[i].radius,areas[i].radius);assert.equal(list[i].remaining,TORNADO_LIFE);assert.equal(list[i].speed,TORNADO_SPEEDS[i]);}
});
test('four moving tornadoes independently chase living party members and retarget a downed target',()=>{
 const e=boss(),a=player('a',480,500),b=player('b',810,490),c=player('c',140,480),ps=[a,b,c];
 spawnTornadoes(e,warn(e,a),ps);
 assert.deepEqual(e.fenrirTornadoes.map(t=>t.targetId),['a','b','c','a']);
 const before=e.fenrirTornadoes.map(t=>({x:t.x,y:t.y}));
 b.hp=0;
 tickTornadoes(e,.25,ps,strike(ps));
 assert(e.fenrirTornadoes.every((t,i)=>Math.hypot(t.x-before[i].x,t.y-before[i].y)<=t.speed*.25+1e-7));
 assert(e.fenrirTornadoes.every(t=>t.targetId!=='b'&&t.age>0&&t.age<=.25+1e-7));
 const warning=humanHazardDanger(e);assert(warning.length>=4);assert(warning.some(v=>v.z.shape==='strip'));
});
test('four overlapping actual swept tornadoes apply one shared collision cooldown, not four attacks',()=>{
 const e=boss(),a=player('a',460,399),b=player('b',820,500),players=[a,b],events=[];
 spawnTornadoes(e,warn(e,a),[a,b]);
 // Force overlap on a player while a far player remains safe. All circles
 // will stay within collision radius of the stationary pursued player.
 for(const t of e.fenrirTornadoes){t.x=a.x;t.y=a.y;t.targetId='a';}
 const hit=strike(players,events);
 assert.equal(tickTornadoes(e,.05,players,hit),10);assert.deepEqual(events,['a']);assert.equal(a.hp,990);assert.equal(b.hp,1000);
 tickTornadoes(e,TORNADO_HIT_COOLDOWN-.1,players,hit);
 assert.deepEqual(events,['a']);assert.equal(a.hp,990);
 tickTornadoes(e,.15,players,hit);
 assert.deepEqual(events,['a','a']);assert.equal(a.hp,980);assert.equal(b.hp,1000);
});
test('moving circle collision uses actual path and expires exactly at five seconds',()=>{
 const e=boss(),a=player('a',900,350),cross=player('cross',476,350),ps=[a,cross];
 const zs=Array.from({length:4},()=>({x:400,y:350,radius:4}));
 spawnTornadoes(e,zs,ps);
 // Use very fast travel and a small circle to explicitly exercise substep
 // tunneling protection. It passes cross before the chase target.
 e.fenrirTornadoes=e.fenrirTornadoes.slice(0,1);const t=e.fenrirTornadoes[0];t.speed=2600;t.angle=0;t.targetId='a';
 tickTornadoes(e,.1,ps,strike(ps));
 assert.equal(cross.hp,990);assert.equal(a.hp,1000);
 tickTornadoes(e,4.89,ps,strike(ps));assert(e.fenrirTornadoes?.length);
 tickTornadoes(e,.01,ps,strike(ps));assert.equal(e.fenrirTornadoes,undefined);assert.equal(e.fenrirTornadoCooldowns,undefined);assert.deepEqual(humanHazardDanger(e),[]);
});
test('tornadoes reach boundary campers without allowing the center off the arena',()=>{
 const e=boss(),a=player('edge',38,320);
 spawnTornadoes(e,[{x:110,y:320,radius:34},...Array(3).fill({x:110,y:320,radius:34})],[a]);
 tickTornadoes(e,1,[a],strike([a]));
 assert(a.hp<1000);assert(e.fenrirTornadoes.every(t=>t.x>=38&&t.y>=38));
});
test('pull zone uses real fixed radius and scales with each actual running speed, without direct damage',()=>{
 const e=boss(500,200),target=player('target',500,430),z=pullBurstZone(e,target),q={...z,pattern:PULL_PATTERN,remaining:PULL_WARNING};
 assert.equal(z.radius,PULL_RADIUS);assert(Math.hypot(z.x-target.x,z.y-target.y)<=74+1e-8);
 const slow=player('slow',z.x+80,z.y),fast=player('fast',z.x-80,z.y),outside=player('outside',z.x+130,z.y),ps=[slow,fast,outside];
 const hp=ps.map(p=>p.hp);
 assert.equal(tickIcePull(e,q,.1,ps,move,p=>p.id==='fast'?250:200),2);
 assert(Math.abs(slow.x-(z.x+80-200*PULL_RATIO*.1))<1e-7);
 assert(Math.abs(fast.x-(z.x-80+250*PULL_RATIO*.1))<1e-7);
 assert.equal(outside.x,z.x+130);assert.deepEqual(ps.map(p=>p.hp),hp);
});
test('full ordinary run defeats suction and exits from center before explosion; dashes, downed and outside untouched',()=>{
 const e=boss(),q={x:480,y:320,radius:PULL_RADIUS,pattern:PULL_PATTERN,remaining:PULL_WARNING};
 const run=player('run',q.x,q.y),dash={...player('dash',q.x+80,q.y),dodge:{elapsed:.08}},timed={...player('timed',q.x-70,q.y),timedDodge:{left:.04}},dead=player('dead',q.x+50,q.y,0);
 for(let i=0;i<Math.ceil(PULL_WARNING/.02);i++){
  move(run,200*.02,0);
  const old=run.x;tickIcePull(e,q,.02,[run,dash,timed,dead],move,()=>200);q.remaining-=.02;
  assert(run.x>=q.x);assert(run.x<=old+1e-8);
 }
 assert(run.x>q.x+q.radius);assert.equal(dash.x,q.x+80);assert.equal(timed.x,q.x-70);assert.equal(dead.x,q.x+50);
 const expired=player('expired',q.x+40,q.y);assert.equal(tickIcePull(e,q,.1,[expired],move,()=>200),0);assert.equal(expired.x,q.x+40);
 // Last frame pulls only for actual remaining warning time.
 q.remaining=.01;const p=player('p',q.x+60,q.y);tickIcePull(e,q,.1,[p],move,()=>200);assert(Math.abs(p.x-(q.x+60-200*PULL_RATIO*.01))<1e-7);
});
test('transformation or death clears all persistent human hazards immediately',()=>{
 const e=boss(),p=player('a',480,420);
 spawnTornadoes(e,warn(e,p),[p]);e.fenrirForm='transform';assert.equal(tickTornadoes(e,.1,[p],()=>{throw Error('must not hit');}),0);assert(!e.fenrirTornadoes);
 e.fenrirForm='human';spawnTornadoes(e,warn(e,p),[p]);e.hp=0;tickTornadoes(e,.1,[p],()=>{throw Error('must not hit');});assert(!e.fenrirTornadoes);clearHumanHazards(e);clearHumanHazards(null);
});
