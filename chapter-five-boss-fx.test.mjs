import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {attackContains} from './src/attack-geometry.mjs';
import {C5_PATTERNS} from './src/chapter-five-boss.mjs';
import {C5_FX,c5ImpactInk,c5ShotInk,c5PoolInk,c5BossActorInk,C5_BOSS_FX_KEY} from './src/chapter-five-boss-fx.mjs';
const manifest=JSON.parse(fs.readFileSync('src/chapter-five-boss-fx-art.json','utf8'));
test('30 boss skills own individual hand-painted cells with annulus and eclipse-mask variants',()=>{
 const names=Object.values(C5_PATTERNS).flat(); assert.equal(names.length,30);
 assert.deepEqual(names.map(n=>C5_FX[n].frame),Array.from({length:30},(_,i)=>i));
 assert.equal(new Set(names.map(n=>C5_FX[n].style)).size,30);
 assert.equal(manifest.key,C5_BOSS_FX_KEY);assert.equal(manifest.frames,36);
 assert.equal(new Set(manifest.cells.map(c=>c.sha256)).size,36);
 assert(manifest.cells.every(c=>c.alphaPixels>350));
 assert.equal(createHash('sha256').update(fs.readFileSync('public/art/battle/'+C5_BOSS_FX_KEY+'.webp')).digest('hex'),manifest.sha256);
});
test('All 30 skills dispatch their own visible ink commands through impact, projectile, and guard paths',()=>{
 for(const [name,p] of Object.entries(C5_FX)){
  const z={x:480,y:285,radius:155,pattern:name,ttl:.52,visualDuration:.52};
  const out=c5ImpactInk(z,.25);assert(out.length>0);assert(out.every(s=>s.frame===p.frame&&s.alpha>0&&s.w>0&&s.h>0));
  const q=c5ShotInk({...z,radius:16,angle:.3});assert(q.every(s=>s.frame===p.frame));
 }
 assert.equal(c5BossActorInk({x:480,y:285,c5Shield:{hp:1}})[0].frame,18);
 assert.equal(c5BossActorInk({x:480,y:285,c5Resist:{left:2}})[0].frame,24);
 assert.equal(c5PoolInk({x:480,y:285,radius:31,pattern:'蝕砂毒潭'})[0].frame,5);
 assert.equal(c5PoolInk({x:480,y:285,radius:105,inner:65,pattern:'炎鬃火痕'}).length,12);
});
test('Painted footprint stays in strip, cone and circle including safe wedges',()=>{
 const names=Object.keys(C5_FX),shapes=[{x:0,y:0,radius:150},{x:0,y:0,radius:350,shape:'strip',angle:.6,halfWidth:21},{x:0,y:0,radius:450,shape:'sector',angle:-.4,halfAngle:.55},{x:0,y:0,radius:155,inner:80}];
 for(const name of names)for(const z of shapes)for(const u of [0,.25,.5,.9]){
  if(name==='日珥環爆'&&z.inner)continue; // dedicated radial-mapped art mask, checked by asset packer
  let stamps=c5ImpactInk({...z,pattern:name},u);assert(stamps.length);
  for(const s of stamps)for(let k=0;k<36;k++){const a=k*Math.PI/18,x=Math.cos(a)*s.w*.48,y=Math.sin(a)*s.h*.48,p={x:s.x+x*Math.cos(s.angle)-y*Math.sin(s.angle),y:s.y+x*Math.sin(s.angle)+y*Math.cos(s.angle)};assert(attackContains(p,z,1.5),name+' '+JSON.stringify(z)+' '+JSON.stringify(s));}
 }
});
test('Continuous rotating beams remain visible through final active damage tick',()=>{
 for(const name of ['日輪光束','日冕旋光'])assert(c5ImpactInk({x:0,y:0,radius:650,shape:'strip',angle:0,halfWidth:23,pattern:name,active:true},1).length>0);
 for(const [name,frame] of [['日蝕審判',32],['日蝕終焉',33]])assert.equal(c5ImpactInk({x:0,y:0,radius:255,shape:'sector',halfAngle:Math.PI/4,angle:0,pattern:name},.2)[0].frame,frame);
 const rings=[{radius:159,inner:85,frame:30},{radius:241,inner:165,frame:31}];
 for(const z of rings)assert.equal(c5ImpactInk({...z,x:0,y:0,pattern:'日珥環爆'},.2)[0].frame,z.frame);
});
