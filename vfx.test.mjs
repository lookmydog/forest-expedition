import test from 'node:test';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {skills,createGame,addPlayer,step,setInput} from './src/engine.mjs';
import {FX_ATLASES,atlasCellSize,sustainPose,projectilePose,playerCastPose,fxFrame,fxLimits,claimFx,enemyArt,effectArt,projectileArt,effectPose,effectProgress,actorAttackPose,lancerFxLayout,flowerFxLayout} from './src/vfx.mjs';
test('eight classes have artwork routes for all active skills, basic attacks and actual projectiles',()=>{
 const all=FX_ATLASES.flat();assert.equal(new Set(FX_ATLASES.slice(0,40).flat()).size,650);assert.equal(all.length,new Set(all).size);
 for(const [job,list] of Object.entries(skills).filter(([job])=>!['fenrir','water'].includes(job))){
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

test('original eight atlases remain under 1MB and each new atlas stays bounded',()=>{
 let bytes=0;for(let i=0;i<FX_ATLASES.length;i++){const b=readFileSync(new URL('./public/art/battle/vfx-'+i+'.webp',import.meta.url));assert.equal(b.toString('ascii',0,4),'RIFF');assert.equal(b.toString('ascii',8,12),'WEBP');if(i<8)bytes+=b.length;else assert(b.length<(i>=40?1_100_000:i===39?850_000:i>=10?180_000:i===9?160_000:120_000));}assert(bytes<1_000_000);
});

test('new hand-painted four-frame movement sequences show distinct brush poses',()=>{
 for(const art of ['slash','charge','enemyClaw','ice','enemyIce','moonField']){
  const seq=[.05,.30,.55,.80].map(p=>effectPose(art,p));
  assert.equal(new Set(seq.map(s=>s.key)).size,4);
  assert(seq.every(s=>s.frame.atlas===6));
  assert.equal(effectPose(art,.05,true).key,effectPose(art,.80,true).key);
 }
 assert.equal(atlasCellSize(6),160);
 assert.equal(atlasCellSize(5),192);
});
test('persistent field cycles throughout its lifespan, expires smoothly, and reduced motion stays steady',()=>{
 const frames=[0,200,400,600,800].map(t=>sustainPose('moonField',t,4));
 assert.equal(new Set(frames.slice(0,4).map(p=>p.key)).size,4);
 assert.equal(frames[0].key,frames[4].key);
 assert(sustainPose('moonField',100,4).alpha>sustainPose('moonField',100,.1).alpha);
 for(const art of ['trap','guardMage','foxRelease','poison','enemyFire','moonField']){
  assert.equal(sustainPose(art,250,0).alpha,0);
  assert.equal(sustainPose(art,0,4,true).key,sustainPose(art,567,4,true).key);
  assert.equal(sustainPose(art,567,4,true).angle,0);
 }
});
test('player windup and follow-through, enemy lean use their actual aim angles',()=>{
 const base={pose:{kind:'slash',duration:.3,windup:.1,left:.25,facing:Math.PI/2}};
 assert(playerCastPose(base).lean<0);
 assert(playerCastPose({...base,pose:{...base.pose,left:.19}}).lean>0);
 assert.equal(playerCastPose(base).facing,Math.PI/2);
 assert.equal(playerCastPose(base,true).lean,0);
 const e={x:20,y:30,telegraph:{x:20,y:80,total:1,remaining:.2}};
 assert.equal(actorAttackPose(e).facing,Math.PI/2);
 assert.equal(actorAttackPose({attackPose:.26,attackFacing:-Math.PI/2}).facing,-Math.PI/2);
});

test('foxfire, charm, clone burst and moonblade use actual moving hand-painted wisps, not emblems',()=>{
 for(const art of ['foxFire','foxCharm','foxClone','moonBlade','moonStep']){
  const seq=[.05,.30,.55,.80].map(p=>effectPose(art,p));
  assert.equal(new Set(seq.map(s=>s.key)).size,4);assert(seq.every(s=>s.frame.atlas===7));
 }
 for(const art of ['foxFire','moonBlade']){
  assert.notEqual(projectilePose(art,0).key,projectilePose(art,120).key);
  assert.equal(projectilePose(art,0,true).key,projectilePose(art,120,true).key);
 }
 assert.equal(atlasCellSize(7),112);
});

test('lancer uses four genuinely distinct 4-frame dedicated atlas sequences, reduced motion steady',()=>{
 for(const kind of ['lanceThrust','lanceSweep','lanceRetreat','lanceParry']){
  const art=effectArt({kind},'lancer'),frames=[.05,.30,.55,.80].map(p=>effectPose(art,p));
  assert.equal(new Set(frames.map(s=>s.key)).size,4);
  assert(frames.every(f=>f.frame.atlas===8));
  assert.equal(effectPose(art,.05,true).key,effectPose(art,.80,true).key);
 }
 assert.equal(atlasCellSize(8),128);
});
test('lancer placement respects forward aim and centered circular skills in both screens',()=>{
 const orig={x:200,y:200,radius:155,facing:Math.PI/2};
 const a=lancerFxLayout({...orig,kind:'lanceThrust'}),b=lancerFxLayout({...orig,kind:'lanceSweep'});
 assert(Math.abs(a.x-200)<.001&&a.y>250);assert.equal(a.angle,Math.PI/2);
 assert.equal(b.x,200);assert.equal(b.angle,0);
 const c=lancerFxLayout({...orig,kind:'lanceRetreat',facing:Math.PI});
 assert(c.x<200&&c.y<201);assert.equal(lancerFxLayout({kind:'fire'}),null);
});
test('lancer visual fallback belongs to effects loop, never projectile loop',()=>{
 const source=readFileSync(new URL('./src/main.ts',import.meta.url),'utf8');
 const shot=source.indexOf('for(const q of state.projectiles||[])'),end=source.indexOf('for(const p of state.players)castPreparation',shot);
 assert(shot>=0&&end>shot);assert(!source.slice(shot,end).includes("f.kind.startsWith('lance')"));
 const paint=source.indexOf('painted=this.paint.cast(f');assert(source.indexOf("f.kind.startsWith('lance')")>paint);
});

test('flower goddess has four individually animated painted skills, dedicated vine shots and looped field',()=>{
 const kinds=['vineBolt','healBloom','bloomField','bloomBurst'],keys=kinds.map(kind=>effectArt({kind},'flower'));
 assert.equal(new Set(keys).size,4);
 for(const art of keys){
  const frames=[.05,.30,.55,.80].map(p=>effectPose(art,p));
  assert.equal(new Set(frames.map(f=>f.key)).size,4);assert(frames.every(f=>f.frame.atlas===9));
  assert.equal(effectPose(art,.05,true).key,effectPose(art,.80,true).key);
 }
 assert.equal(projectileArt({type:'vineBolt'},'flower'),'vineA');
 assert.equal(projectileArt({type:'bolt'},'flower'),'vineA');
 assert.equal(projectileArt({type:'bolt'},'mage'),'bolt');
 assert.equal(new Set([0,115,230,345].map(t=>projectilePose('vineA',t).key)).size,4);
 assert.equal(new Set([0,290,580,870].map(t=>sustainPose('bloomFieldA',t,4).key)).size,4);
 assert.equal(sustainPose('bloomFieldA',0,0).alpha,0);
 assert.equal(sustainPose('bloomFieldA',0,4,true).key,sustainPose('bloomFieldA',650,4,true).key);
 assert.equal(atlasCellSize(9),144);
});
test('flower art placement respects vine direction, true support centers and distinct ultimate scale',()=>{
 const f={x:280,y:310,radius:120,facing:Math.PI/2};
 const vine=flowerFxLayout({...f,kind:'vineBolt'}),heal=flowerFxLayout({...f,kind:'healBloom'}),field=flowerFxLayout({...f,kind:'bloomField'}),burst=flowerFxLayout({...f,kind:'bloomBurst',radius:175});
 assert.equal(vine.angle,Math.PI/2);assert(vine.y>f.y);assert.equal(heal.x,f.x);assert.equal(heal.y,f.y);
 assert.equal(field.x,f.x);assert.equal(field.y,f.y);assert(burst.size>heal.size);assert(field.opacity<heal.opacity);
 assert.equal(flowerFxLayout({kind:'attack'}),null);
});

test('vine impact appears at an actual projectile hit, not before contact',()=>{
 const g=createGame('forest',false,true,()=>.5),p=addPlayer(g,'p','flower');step(g,.05);g.walls=[];g.terrain=null;
 const e=g.enemies[0];g.enemies=[e];Object.assign(e,{x:p.x+170,y:p.y,hp:10000,maxHp:10000,cd:999,frozen:999});
 setInput(g,p.id,{action:'skill',aimX:e.x,aimY:e.y});step(g,.05);setInput(g,p.id,{});
 assert.equal(e.hp,10000);assert(!g.fx.some(f=>f.kind==='vineImpact'));
 for(let i=0;i<32&&!g.fx.some(f=>f.kind==='vineImpact');i++)step(g,.05);
 assert(e.hp<10000);assert(g.fx.some(f=>f.kind==='vineImpact'&&Math.hypot(f.x-e.x,f.y-e.y)<6));
});

test('all eight playable professions use real painted cast or projectile effects in engine-driven preview',async()=>{
 const {GUIDE_JOBS,skillPreviewArena,tickSkillPreview}=await import('./src/skill-guide.mjs');
 const {persistentFx,rainPose}=await import('./src/vfx.mjs');
 let passed=0;
 for(const job of Object.keys(GUIDE_JOBS).filter(j=>!['fenrir','water'].includes(j)))for(let i=-1;i<4;i++){
  const d=skillPreviewArena(job,i);let hasPaint=false;
  for(let n=0;n<Math.ceil(d.duration/.05);n++){
   tickSkillPreview(d,.05);
   for(const f of d.g.fx){if(['damage','hurt','heal','hitSpark','playerImpact','combo','enemy','level'].includes(f.kind))continue;if(fxFrame(effectArt(f,job)))hasPaint=true;}
   for(const q of d.g.projectiles)if(q.delay<=0&&fxFrame(projectileArt(q,job)))hasPaint=true;
   for(const e of persistentFx([d.p],d.g.enemies,d.g.time*1000,d.p.id))if(fxFrame(e.art))hasPaint=true;
  }
  assert(hasPaint,job+' '+i);passed++;
 }
 assert.equal(passed,40);
 assert.notEqual(rainPose({left:.28}).key,rainPose({left:.01}).key);
});
test('new visual sequences have 4 distinct frames, persistent active variations and deterministic reduced motion',async()=>{
 const {persistentFx,playerFxLayout}=await import('./src/vfx.mjs');
 for(const [kind,job,atlas] of [
  ['break','warrior',10],['charge','warrior',10],['guard','warrior',10],['guard','mage',10],
  ['triple','archer',11],['rain','archer',11],['trap','archer',11],['backshot','archer',11],
  ['summonWolf','summoner',12],['summonBird','summoner',12],['summonGolem','summoner',12],['summonResonance','summoner',12],
  ['moonStep','cat',13],['moonField','cat',13]]){
  const a=effectArt({kind},job),frames=[.05,.30,.55,.80].map(p=>effectPose(a,p));
  assert.equal(new Set(frames.map(f=>f.key)).size,4,kind);assert(frames.every(f=>f.frame.atlas===atlas),kind);
  assert.equal(effectPose(a,.05,true).key,effectPose(a,.80,true).key);
 }
 for(const art of ['warriorWardA','mageWardA','thornVolleyA','foxAuraA','moonDomainA','dreamResonanceA','bloomFieldA']){
  assert(new Set([0,200,400,600,800,1000].map(t=>sustainPose(art,t,4).key)).size>1,art);
  assert.equal(sustainPose(art,0,0).alpha,0);
  assert.equal(sustainPose(art,0,4,true).key,sustainPose(art,800,4,true).key);
 }
 const data={id:'p',hp:100,job:'warrior',x:100,y:100,facing:Math.PI/2,shield:2,traps:[{x:400,y:400,r:80,ttl:5}],summons:[{hp:1,x:200,y:100,boost:3}],foxRelease:5,foxOrbs:{count:3,initial:3,ttl:5},foxClone:{x:80,y:80,r:92,ttl:2}};
 const enemies=[{hp:4,x:500,y:300,foxCharm:2}];
 let effects=persistentFx([data],enemies,1000,'p');
 assert.equal(effects.filter(e=>e.art==='foxFire').length,3);assert(effects.some(e=>e.art==='warriorSkillWard0'&&e.y===91));assert(effects.some(e=>e.art==='archerTrapA'&&e.range===80));assert(effects.some(e=>e.art==='foxCharmMarkA'));assert(effects.some(e=>e.art==='dreamResonanceA'));
 assert(!persistentFx([{...data,hp:0}],[],1000,'p').length);
 const layout=playerFxLayout({kind:'break',x:100,y:100,radius:120,facing:Math.PI/2},'warrior');assert(layout.y>100&&Math.abs(layout.x-100)<.001);
});
test('real summon appearances use distinct spirit material and trap actually triggers after the visible placement',async()=>{
 const {skillPreviewArena,tickSkillPreview}=await import('./src/skill-guide.mjs');
 const keys=new Set();
 for(let i=0;i<3;i++){
  // Sample while the short summon entrance is visible.
  const e=skillPreviewArena('summoner',i);for(let n=0;n<6;n++)tickSkillPreview(e,.05);
  const cast=e.g.fx.find(f=>f.kind==='summonAppear');assert(cast);keys.add(effectArt(cast,'summoner'));
 }
 assert.equal(keys.size,3);
 const t=skillPreviewArena('archer',2);for(let n=0;n<15;n++)tickSkillPreview(t,.05);
 assert(t.p.traps.length===1);assert(!t.g.fx.some(f=>f.kind==='trap'&&f.impact));
 for(let n=0;n<15;n++)tickSkillPreview(t,.05);
 assert(!t.p.traps.length);assert(t.g.fx.some(f=>f.kind==='trap'&&f.impact));
});
test('actual battle dispatch gives painted guard, rain and fox effects priority, both screens use shared live status model',()=>{
 const main=readFileSync(new URL('./src/main.ts',import.meta.url),'utf8'),guide=readFileSync(new URL('./src/skill-guide-view.ts',import.meta.url),'utf8');
 const start=main.indexOf('const effectPriority='),fx=main.indexOf('painted=this.paint.cast(f',start),fallback=main.indexOf('if(animatedImpact(g,f,quality.cheap))',start);
 assert(start>=0&&fx>start&&fallback>fx);
 assert(main.includes('persistentFx(state.players,state.enemies,battleTime,id)'));assert(guide.includes('persistentFx([p],g.enemies,t,p.id)'));
 assert(main.includes("drawPersistent('ground')"));assert(main.includes("drawPersistent('shot');drawPersistent('windup')"));
 const lab=readFileSync(new URL('./src/fenrir-lab.ts',import.meta.url),'utf8');assert(lab.includes('/art/fenrir-lab/claw-vfx.webp'));
});
