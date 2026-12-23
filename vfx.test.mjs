import test from 'node:test';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {skills,createGame,addPlayer,step,setInput} from './src/engine.mjs';
import {FX_ATLASES,fxFrame,fxLimits,claimFx,enemyArt,effectArt,projectileArt,effectPose,effectProgress,actorAttackPose} from './src/vfx.mjs';
test('five classes have artwork routes for all active skills, basic attacks and actual projectiles',()=>{
 const all=FX_ATLASES.flat();assert.equal(new Set(all).size,54);
 for(const [job,list] of Object.entries(skills)){
  for(const skill of list){const key=effectArt({kind:skill.kind},job);assert(fxFrame(key),job+' '+skill.kind);}
  assert(fxFrame(effectArt({kind:'attack'},job)));
 }
 for(const q of [{type:'fire'},{type:'foxfire'},{type:'bolt'},{type:'arrow'},{type:'rain'},{type:'moonBlade'}])assert(fxFrame(projectileArt(q,'mage')));
 assert.notEqual(effectArt({kind:'guard'},'warrior'),effectArt({kind:'guard'},'mage'));
});
test('boss and ordinary monster attacks route to distinctive art, retaining safety ring semantics',()=>{
 for(const [pattern,kind,ring,expected] of [
 ['龍息熔流','boss',false,'enemyFire'],['毒霧','spore',false,'enemyPoison'],['連環冰爆','boss',false,'enemyIce'],['狼牙撲擊','wolf',false,'enemyClaw'],['月鎖束縛','locksentinel',false,'enemyChain'],['幻王月刃','boss',true,'enemyRing'],['影翼俯擊','shadowbat',false,'enemyWing'],['幽甲重斬','haunted',false,'enemyHeavy'],['幻鏡列陣','boss',false,'enemyGhost']]){
  assert.equal(enemyArt(pattern,kind,ring),expected);assert(fxFrame(expected));
 }
});
test('hand-painted keyframes advance in sequence and reduced motion selects one steady frame',()=>{
 for(const art of ['spin','fireBlast','moonBurst','rain','foxRelease','enemyChain']){
  const keys=[0,.5,.95].map(p=>effectPose(art,p).key);assert.equal(new Set(keys).size,3);
  assert.equal(effectPose(art,0,true).key,effectPose(art,.95,true).key);
  assert(effectPose(art,0).alpha>effectPose(art,.95).alpha);
 }
 assert.equal(effectProgress({kind:'slash',ttl:.13,visualDuration:.26}),.5);
 assert.equal(actorAttackPose({telegraph:{remaining:.3,total:1}},true).lean,0);
 assert(actorAttackPose({telegraph:{remaining:.1,total:1}}).lean<0);
 assert(actorAttackPose({attackPose:.25}).lean>0);
});
test('mobile pools cannot exceed per layer and aggregate limits regardless of number of effects',()=>{
 const m=fxLimits({cheap:true}),desktop=fxLimits(),counts={shot:0,ground:0,impact:0,windup:0,total:0};
 for(let n=0;n<500;n++)for(const layer of ['shot','ground','impact','windup'])claimFx(counts,m,layer);
 assert.equal(counts.total,22);assert(counts.total<desktop.total);for(const key of ['shot','ground','impact','windup'])assert.equal(counts[key],m[key]);
});
test('enemy visual preparation and strike remain aligned to authoritative damage',()=>{
 const g=createGame('forest',false,true,()=>.5),p=addPlayer(g,'p','warrior');step(g,.05);g.walls=[];g.terrain=null;const e=g.enemies[0];g.enemies=[e];e.kind='sentry';e.x=p.x;e.y=p.y-55;e.cd=0;
 const hp=p.hp;step(g,.05);assert(e.telegraph&&e.telegraph.total===e.telegraph.remaining);assert.equal(p.hp,hp);
 e.telegraph.remaining=.01;step(g,.05);assert(p.hp<hp);assert(e.attackPose>0);const fx=g.fx.find(f=>f.kind==='enemy');assert(fx&&fx.visualDuration===.60&&fx.monster==='sentry');
});

test('all six packed atlases are present as sub-1MB combined WebP assets',()=>{
 let bytes=0;for(let i=0;i<FX_ATLASES.length;i++){const b=readFileSync(new URL('./public/art/battle/vfx-'+i+'.webp',import.meta.url));assert.equal(b.toString('ascii',0,4),'RIFF');assert.equal(b.toString('ascii',8,12),'WEBP');bytes+=b.length;}assert(bytes<1_000_000);
});
