import test from 'node:test';
import assert from 'node:assert/strict';
import {frostMouth,frostInkWarningZone,frostIciclePose,frostMistPose,frostPillarPoses,frostShatterPose,frostBreathPose,FROST_INK_FRAMES} from './src/frost-ink-motion.mjs';
import {worldBossBaseSize,worldBossSize} from './src/world-ink.mjs';
import {frostBearTelegraph} from './src/frost-bear.mjs';
import {attackContains,attackZones,attackOutline} from './src/attack-geometry.mjs';
const bear={x:480,y:240,hp:100,maxHp:100,pattern:1};
test('frost ink mouth mirrored with actual atlas frame, stationary floor geometry untouched',()=>{
 for(let frame=0;frame<4;frame++){
  const l=frostMouth(bear,frame,true),r=frostMouth(bear,frame,false);assert.equal(l.y,r.y);assert.ok(Math.abs(l.x+r.x-960)<1e-8);const base=frostMouth(bear,frame,false,worldBossBaseSize('frost',bear));assert.equal(worldBossSize('frost',bear),172.5);assert.ok(Math.abs((r.x-bear.x)-(base.x-bear.x)*.5)<1e-8);assert.ok(Math.abs((r.y-bear.y-8)-(base.y-bear.y-8)*.5)<1e-8);
 }
});
test('frost warning progress remains in authoritative sectors, strips and circles',()=>{
 for(let n=1;n<=3;n++)for(let angle=0;angle<Math.PI*2;angle+=.35){
  const q=frostBearTelegraph({...bear,pattern:n},{x:480+120*Math.cos(angle),y:240+120*Math.sin(angle)},()=>.32),before=JSON.stringify(q);
  for(const z of attackZones(q))for(const p of [.01,.3,.7,1]){
   const grow=frostInkWarningZone(z,p);assert.equal(grow.radius,z.radius*p);assert.equal(grow.x,z.x);assert.equal(grow.y,z.y);
   if(z.shape&&p<1)for(const point of attackOutline(grow))assert.ok(attackContains(point,z,.001));
  }assert.equal(JSON.stringify(q),before);
 }
});
test('ice spear falls to circle center exactly, then impact uses a separate shatter frame',()=>{
 const z={x:345,y:392,radius:44};const start=frostIciclePose(z,.57),end=frostIciclePose(z,1);assert.equal(end.y+end.height/2,z.y);assert.equal(start.y+start.height/2,z.y-145);assert.equal(start.x,end.x);assert.notEqual(FROST_INK_FRAMES.icicle,FROST_INK_FRAMES.shatter);
 assert.ok(frostShatterPose(z,.3).width<=z.radius*2.1);assert.equal(frostShatterPose(z,1).alpha,0);
});
test('fixed fan and rising pillar ground anchors follow actual direction and resolve visual fade',()=>{
 for(const angle of [0,Math.PI/2,Math.PI,3*Math.PI/2]){
  const f={x:480,y:320,radius:360,halfWidth:43,halfAngle:.84,angle};const poses=frostPillarPoses(f,.45);
  assert.equal(poses.length,6);assert.ok(poses.every(q=>attackContains({x:q.x,y:q.y+q.height/2},{...f,shape:'strip'})));
  assert.ok(frostPillarPoses(f,.09).length<poses.length);assert.ok(poses.every(q=>q.height>=100));
  const mist=frostMistPose(f,.3),mouth=frostMouth(f,2,Math.cos(angle)<-.15),breath=frostBreathPose(f,.15,mouth);
  assert.ok(Math.abs(mist.x-Math.cos(angle)*f.radius/2-f.x)<1e-8);assert.ok(Math.abs(mist.y-Math.sin(angle)*f.radius/2-f.y)<1e-8);
  assert.ok(Math.abs(breath.x-Math.cos(breath.angle)*breath.width/2-mouth.x)<1e-8);
  assert.ok(Math.abs(breath.y-Math.sin(breath.angle)*breath.width/2-mouth.y)<1e-8);
 }
});
