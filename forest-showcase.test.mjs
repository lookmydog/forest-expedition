import assert from 'node:assert/strict';
import test from 'node:test';
import {forestShowcase,forestActorScale,forestBossFrame,forestHeroFrame,forestHand,forestFloatEvents,FOREST_BOSS_SIZE,FOREST_HERO_SIZE} from './src/forest-showcase.mjs';
import {treantVinePath} from './src/treant-vine-visual.mjs';
import {treantTelegraph,treantVineSweep} from './src/treant-boss.mjs';
import {attackZones} from './src/attack-geometry.mjs';
test('forest presentation is confined to first stage and excludes training, side guardians and mechanisms',()=>{
 assert(forestShowcase('forest'));assert(!forestShowcase('forest',true));assert(!forestShowcase('marsh'));assert(!forestShowcase('training'));
 assert.equal(forestActorScale({job:'warrior'},true),1.78);
 assert.equal(forestActorScale({kind:'boss'},false),1);
 assert.equal(forestActorScale({kind:'boss',secretGuardian:true},true),1);
 assert(FOREST_BOSS_SIZE>FOREST_HERO_SIZE*1.7);
});
test('real boss warning and recovery select separate poses; moving hero never enters synthetic attack',()=>{
 assert.equal(forestBossFrame({telegraph:{remaining:.83,total:.86}}),1);
 assert.equal(forestBossFrame({telegraph:{remaining:.2,total:.86}}),2);
 assert.equal(forestBossFrame({attackPose:.2}),2);
 assert.equal(forestBossFrame({recovery:1}),3);
 assert.equal(forestHeroFrame({hp:1},{moving:true,distance:12}),1);
 assert.equal(forestHeroFrame({hp:1},{moving:true,distance:28}),2);
 assert.equal(forestHeroFrame({hp:1},{moving:false,distance:56}),0);
 assert.equal(forestHeroFrame({dodge:{}},{moving:true}),7);
 assert.equal(forestHeroFrame({pose:{left:.24,duration:.26,windup:.08}},{moving:false}),4);
 assert.equal(forestHeroFrame({pose:{left:.12,duration:.26,windup:.08}},{moving:true}),5);
 assert.equal(forestHeroFrame({pose:{left:.12,duration:.26,windup:.08}},{moving:true},true),0);
});
test('two projected hands are distinct; vine paths meet existing true lanes without moving them',()=>{
 const boss={x:480,y:300,pattern:3,kind:'boss'},target={x:480,y:420};
 const q=treantTelegraph(boss,target,{players:[target],enemies:[boss],walls:[]}),zones=attackZones(q),before=structuredClone(q);
 const roots=zones.map((z,i)=>{
  const side=i===0?-1:1,hand=forestHand(boss,side,z.angle,2),moving=treantVineSweep(z,side,1);
  const path=treantVinePath(moving,boss,side,z.angle,1,0,20,hand);
  assert.deepEqual(path[0],hand);assert(Math.hypot(path.at(-1).x-(z.x+Math.cos(z.angle)*z.radius),path.at(-1).y-(z.y+Math.sin(z.angle)*z.radius))<.0001);
  return hand;
 });
 assert(Math.abs(roots[0].x-roots[1].x)>160);assert.deepEqual(q,before);
});
test('damage number placement is display-only and keeps actual reported values and timing',()=>{
 const f={kind:'damage',text:'爆擊 248',x:480,y:280,ttl:.6,visualDuration:.7,crit:true};
 const actors=[{kind:'boss',x:480,y:300,hp:900}],before=structuredClone(f),[out]=forestFloatEvents([f],actors);
 assert.equal(out.text,f.text);assert.equal(out.ttl,f.ttl);assert.equal(out.crit,true);assert(out.y<f.y);assert.deepEqual(f,before);
});
test('all seven new scene/animation assets exist with deliberate atlases and mobile texture bounds',async()=>{
 const {readFileSync}=await import('node:fs');
 for(const [name,w,h] of [['floor',1152,768],['front',1152,768],['boss',768,768],['hero',1152,576],['mobs',896,448],['effects',512,512],['vine',200,880]]){
  const b=readFileSync('public/art/battle/forest-showcase-'+name+'.webp');assert.equal(b.toString('ascii',8,12),'WEBP');
  const actual=b.toString('ascii',12,16)==='VP8X'?[b.readUIntLE(24,3)+1,b.readUIntLE(27,3)+1]:[b.readUInt16LE(26)&0x3fff,b.readUInt16LE(28)&0x3fff];assert.deepEqual(actual,[w,h]);
 }
});
