import test from 'node:test';
import assert from 'node:assert/strict';
import {foxVisualLayout,foxPostCastOutline,foxCaption} from './src/fox-visual.mjs';
import {classImpactGeometry,classPaintLayout} from './src/class-reach.mjs';
import {effectArt,effectPose,fxFrame,persistentFx,sustainPose} from './src/vfx.mjs';
import {createTrainingGame} from './src/training-room.mjs';
import {freshProfile,step,setInput} from './src/engine.mjs';
import {readFileSync} from 'node:fs';

test('fox new casts have distinct art, exact area boundaries and no shape for single-target links',()=>{
 const f={x:400,y:320,radius:100};
 for(const [kind,art] of [['foxClone','foxCloneBurstA'],['foxCharm','foxCharmEyeA'],['foxBind','foxBindV2A']]){
  const e={...f,kind,impact:true},l=foxVisualLayout(e,'fox'),z=classImpactGeometry(e,'fox');assert(z&&z.radius===f.radius);assert.equal(l.width,f.radius*2.04);assert.equal(l.art,art);assert(l.outline);
  assert.equal(effectArt(e,'fox'),art);assert.equal(foxVisualLayout(e,'mage'),null);
 }
 const indirect={...f,kind:'foxCharm',radius:26,fromX:300,fromY:320};
 assert.equal(classImpactGeometry(indirect,'fox'),null);assert.equal(foxVisualLayout(indirect,'fox').art,'hit');assert(!foxVisualLayout(indirect,'fox').outline);
 const pearl={...f,kind:'foxSoul',target:'e'};assert.equal(classImpactGeometry(pearl,'fox'),null);assert.equal(foxVisualLayout(pearl,'fox').art,'foxSoulPearlA');assert.equal(foxVisualLayout({...pearl,miss:true},'fox'),null);
 const tail={...f,kind:'foxTail',radius:165,halfWidth:87,facing:0};assert(!foxPostCastOutline(tail));assert.equal(classImpactGeometry(tail,'fox').radius,165);assert.equal(classPaintLayout(tail,'fox').height,174/.96);
});
test('release and binding use actual persistent expiry and do not obscure actor positions',()=>{
 const p={id:'p',job:'fox',hp:100,x:410,y:320,foxRelease:4,kitZones:[{kind:'foxBind',x:540,y:320,r:110,ttl:2.5}],foxClone:{x:395,y:320,r:92,ttl:2}};
 const e={id:'e',hp:10,x:540,y:320,foxCharm:2};const fx=persistentFx([p],[e],1000,p.id);
 const ring=fx.find(f=>f.art==='foxReleaseRingA');assert.equal(ring.ttl,4);assert.equal(ring.x,p.x);assert.equal(ring.layer,'ground');assert(ring.opacity<=.90);
 const bind=fx.find(f=>f.art==='foxBindV2A');assert.equal(bind.ttl,2.5);assert.equal(bind.range,110);
 const mark=fx.find(f=>f.art==='foxCharmMarkA');assert.equal(mark.range,0);assert.equal(mark.ttl,2);assert(mark.size<45);
 assert.equal(new Set([0,400,800].map(t=>sustainPose('foxReleaseRingA',t,4).key)).size,2);
 assert(!persistentFx([{...p,foxRelease:0,kitZones:[]}],[{...e,foxCharm:0}],1000,p.id).some(f=>['foxReleaseRingA','foxBindV2A','foxCharmMarkA'].includes(f.art)));
});
test('shadow clone labels remain independent from unchanged combat location; streak is actual source-to-contact',()=>{
 const p={x:420,y:320},c={x:394,y:338,hp:100,maxHp:100,ttl:5.2};
 const before=JSON.stringify(c),l=foxCaption(c,p,true);assert(l.y>c.y);assert(l.x<c.x);assert(l.text.includes('100%'));assert.equal(JSON.stringify(c),before);
 const f={kind:'foxDoubleStrike',x:610,y:320,fromX:c.x,fromY:c.y,facing:0};const s=foxVisualLayout(f,'fox');assert.equal(s.art,'foxShadowStreakA');assert(Math.abs(s.width*.96-Math.hypot(f.x-c.x,f.y-c.y))<1e-8);assert.equal(s.x,(c.x+f.x)/2);assert(!s.outline);
});
test('all thirty-two new atlas frames have bounded mobile files and no attack area additions',()=>{
 for(const art of ['foxCloneBurstA','foxCharmEyeA','foxReleaseRingA','foxBindV2A','foxSoulPearlA','foxShadowStreakA','foxShadowHitA','foxCharmMarkA']){
  assert.equal(new Set([.05,.30,.55,.80].map(t=>effectPose(art,t).key)).size,4);assert(fxFrame(art));
 }
 for(const i of [31,32]){const img=readFileSync('public/art/battle/vfx-'+i+'.webp');assert.equal(img.toString('ascii',8,12),'WEBP');assert(img.length<180000);}
});

test('fox pursuit impact core is reduced by 30 percent while exact damage contour and sparse embers remain',async()=>{
 const {foxImpactEmbers}=await import('./src/fox-visual.mjs');
 for(const radius of [30,48,64,100,148]){
  const f={kind:'foxfire',impact:true,x:480,y:320,radius},l=foxVisualLayout(f,'fox'),z=classImpactGeometry(f,'fox');
  assert.equal(l.width,classPaintLayout(f,'fox').width*.7);assert.equal(l.height,l.width);assert.equal(l.layer,'ground');assert.equal(l.art,'foxFire');assert(l.outline);assert.equal(z.radius,radius);assert.equal(z.x,f.x);assert.equal(z.y,f.y);
  for(const p of [0,.4,.99,1])for(const cheap of [false,true]){
   const sparks=foxImpactEmbers(f,p,cheap);assert.equal(sparks.length,cheap?3:6);
   for(const e of sparks){assert(Math.hypot(e.x-f.x,e.y-f.y)+e.radius<=radius+1e-8);assert(e.alpha<=.42&&e.alpha>=0);}
  }
 }
 assert.equal(foxVisualLayout({kind:'foxOrbit',x:480,y:320,radius:44},'fox'),null);
 assert.deepEqual(foxImpactEmbers({kind:'foxClone',impact:true,radius:50},.5),[]);
});
