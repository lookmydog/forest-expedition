import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {summonShot,summonVisual,isDreamSpiritBasic,isDreamSpiritContact} from './src/summoner-visual.mjs';
import {effectArt,effectPose,projectileArt,projectilePose,fxFrame} from './src/vfx.mjs';
import {inkFrame} from './src/ink-feedback.mjs';
import {createTrainingGame} from './src/training-room.mjs';
import {freshProfile,step,setInput,basicAttackInfo} from './src/engine.mjs';

test('only ordinary summoner bolt selects the new independently animated dream spirit atlas',()=>{
 const q={type:'bolt',kind:'attack',x:470,y:320,dx:1,dy:0,delay:0};
 for(const job of ['mage','fox','flower','archer','warrior','cat'])assert(!isDreamSpiritBasic(q,job));
 for(const type of ['batChargeBolt','summonFeather','fire','arrow'])assert(!isDreamSpiritBasic({...q,type},'summoner'));
 assert(!isDreamSpiritBasic({...q,kind:'talent'},'summoner'));
 assert.equal(projectileArt(q,'summoner'),'dreamSpiritShotA');assert.equal(effectArt({kind:'attack'},'summoner'),'dreamSpiritShotA');
 assert.equal(projectileArt(q,'mage'),'bolt');assert.equal(inkFrame('dreamSpiritShotA'),null);
 assert.equal(new Set([0,90,180,270].map(t=>projectilePose('dreamSpiritShotA',t).key)).size,4);
 assert.equal(projectilePose('dreamSpiritShotA',0,true).key,projectilePose('dreamSpiritShotA',200,true).key);
 assert.equal(summonShot({...q,delay:.1},'summoner'),null);
 for(const a of [0,Math.PI/2,Math.PI,-1]){
  const v={...q,dx:Math.cos(a),dy:Math.sin(a)},l=summonShot(v,'summoner'),off=l.width*(104/144-.5);
  assert(Math.abs(l.x+v.dx*off-v.x)<1e-8);assert(Math.abs(l.y+16+v.dy*off-v.y)<1e-8);assert(l.width<=65);
 }
 for(const type of ['batChargeBolt','summonFeather'])assert.notEqual(summonShot({...q,type},'summoner').art,'dreamSpiritShotA');
});
test('dust is attached to real normal attack launch/contact, never summons or unrelated magic',()=>{
 const hit={kind:'hitSpark',kindOfHit:'attack',x:500,y:320,radius:13,ttl:.2};
 const launch={kind:'boltLaunch',skillKind:'attack',x:400,y:320,radius:12,ttl:.15};
 for(const f of [hit,launch]){
  assert(isDreamSpiritContact(f,'summoner'));const l=summonVisual(f,0,'summoner')[0];assert.equal(l.art,'dreamSpiritDustA');assert(l.width<=42);assert.equal(l.layer,'impact');
  for(const job of ['mage','fox','flower','archer','warrior','cat'])assert(!isDreamSpiritContact(f,job));
 }
 assert(!isDreamSpiritContact({...hit,kindOfHit:'summonBite'},'summoner'));
 assert(!isDreamSpiritContact({...launch,skillKind:'dreamBurst'},'summoner'));
 assert.equal(new Set([.03,.27,.52,.77].map(p=>effectPose('dreamSpiritDustA',p).key)).size,4);
 const atlas=readFileSync('public/art/battle/vfx-35.webp');assert.equal(atlas.toString('ascii',8,12),'WEBP');assert(atlas.length<100000);assert.equal(fxFrame('dreamSpiritDustD').atlas,35);
});
test('live engine ordinary tap retains one bolt, one target, true dream mark, zero MP and original range',()=>{
 const g=createTrainingGame('summoner','dummy',{...freshProfile(),level:60}),p=g.players[0];g.walls=[];g.terrain=null;
 Object.assign(p,{x:400,y:320,facing:0});const e=g.enemies[0];g.enemies=[440,480,550].map((x,i)=>({...e,id:'t'+i,x,y:320,hp:10000,maxHp:10000,cd:999,frozen:999,trainingDummy:true}));
 const hp=g.enemies.map(e=>e.hp),mp=p.mp;setInput(g,p.id,{action:'attack',aimX:650,aimY:320});step(g,.025);setInput(g,p.id,{});
 const shots=new Set(),hits=new Set();for(let i=0;i<30;i++){step(g,.025);for(const q of g.projectiles)if(isDreamSpiritBasic(q,'summoner'))shots.add(q);for(const f of g.fx)if(f.kind==='hitSpark'&&isDreamSpiritContact(f,'summoner'))hits.add(f);}
 // Close target may be contacted in same frame as launch; check actual hit.
 assert(hits.size===1);assert(g.enemies[0].hp<hp[0]);assert.equal(g.enemies[1].hp,hp[1]);assert.equal(g.enemies[2].hp,hp[2]);assert.equal(p.summonTarget,'t0');assert(p.summonMark>0);assert.equal(p.mp,mp);assert.equal(basicAttackInfo('summoner').range,350);
});
