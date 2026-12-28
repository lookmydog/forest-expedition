import assert from 'node:assert/strict';
import {mkdirSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {createGame,addPlayer,step,freshProfile,stages} from '../src/engine.mjs';
import {makeRunCheckpoint,RUN_CHECKPOINT_KEY} from '../src/run-checkpoint.mjs';
import {crystalShards,crystalShardPosition,crystalMine} from '../src/crystal-boss.mjs';
import {moonWaves,moonWaveZone,MOON_PATTERNS} from '../src/moon-knight.mjs';
const {chromium}=await import(pathToFileURL(process.env.PLAYWRIGHT_MODULE));
const browser=await chromium.launch({executablePath:process.env.CHROMIUM,headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--no-zygote','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
// Staged rendering fixtures, not a human playthrough or live save.
const out=process.env.RECORD_DIR||'/tmp/world-ink-v2-audit';mkdirSync(out,{recursive:true});
function arena(stage,job='mage'){
 const g=createGame(stage,false,true,()=>.15,{advanced:true,difficulty:'normal',graph:true,combatFocus:true}),p=addPlayer(g,'solo',job,{...freshProfile(),level:60,points:59,clears:Object.fromEntries(stages.map(s=>[s.id,1]))});
 step(g,.05);g.walls=[];g.hazards=[];g.terrain=null;Object.assign(p,{x:480,y:460,facing:-Math.PI/2,inv:999});for(const e of g.enemies)Object.assign(e,{x:110+g.enemies.indexOf(e)*80,y:140,cd:999,frozen:999});return {g,p};
}
const zone=(kind,x,y,r=72)=>({kind,x,y,r,ttl:8,damage:0,tick:99,pulses:0,seen:[]});
const h=(kind,x,y,radius=65)=>({kind,x,y,radius,ttl:8,tick:99});
const cases=[
 ['player-fields','forest','warrior',(g,p)=>{p.warriorRally={x:225,y:230,r:84,ttl:8};p.kitZones=[zone('thornVolley',480,230,75),zone('foxBind',735,230,75),zone('thornSeed',225,480,75),zone('spiritBloom',735,480,75)];}],
 ['common-poison','toxin','mage',(g,p)=>{g.hazards=[h('poison',250,260,82),h('poison',680,320,65)];g.terrain={next:999,zones:[{x:490,y:240,radius:75,inner:0,remaining:8,kind:'毒瘴湧泉'}]};}],
 ['common-lava','volcano','mage',(g,p)=>{g.hazards=[h('lava',260,260,82),h('lava',700,310,65)];g.terrain={next:999,zones:[{x:480,y:240,radius:75,inner:0,remaining:8,kind:'熔岩地裂'}]};}],
 ['generic-mob','bloom','mage',(g,p)=>{g.fx=[{kind:'enemy',x:220,y:300,radius:70,pattern:'荊棘刺擊',owner:g.enemies[0].id,ttl:7.8,visualDuration:8},{kind:'enemy',x:710,y:340,radius:80,pattern:'枯萎毒花',owner:g.enemies[0].id,ttl:7.8,visualDuration:8}];}],
 ['crystal','ruins','mage',(g,p)=>{const e=g.enemies[0];Object.assign(e,{x:490,y:270,kind:'boss',hp:10000,maxHp:10000,pattern:0,cd:999,frozen:999});g.hazards=crystalShards(e,0).map(o=>({...o,age:.65,...crystalShardPosition(o,.65),ttl:7}));g.hazards.push({...crystalMine(e,720,470,g.time),remaining:8,ttl:8,detonateAt:g.time+8});}],
 ['moon','temple','mage',(g,p)=>{const e=g.enemies[0];Object.assign(e,{x:480,y:170,kind:'boss',hp:10000,maxHp:10000,pattern:0,cd:999,frozen:999});g.hazards=moonWaves(e,{pattern:MOON_PATTERNS[1],angle:Math.PI/2}).map(o=>({...o,age:.55,...moonWaveZone(o,.55),ttl:7}));}],
 ['mushroom','marsh','mage',(g,p)=>{const e=g.enemies[0];Object.assign(e,{x:490,y:170,kind:'boss',hp:10000,maxHp:10000,pattern:0,cd:999,frozen:999});g.hazards=[h('poison',210,290,77)];g.fx=[{kind:'enemy',owner:e.id,x:650,y:310,radius:77,pattern:'腐蕈毒霧',ttl:6,visualDuration:8},{kind:'enemy',owner:e.id,x:440,y:400,radius:110,pattern:'腐蕈跳砸',ttl:6,visualDuration:8}];}],
 ['treant','forest','mage',(g,p)=>{const e=g.enemies[0];Object.assign(e,{x:480,y:190,kind:'boss',hp:10000,maxHp:10000,pattern:0,cd:999,frozen:999});g.enemies.push({id:'flower-audit',kind:'treantFlower',summoned:true,plantOwner:e.id,plantAge:1,x:250,y:270,hp:500,maxHp:500,cd:999,slow:0,armor:0,frozen:999,pattern:0,walk:0});g.hazards=[{kind:'treantPellet',owner:'flower-audit',bossOwner:e.id,x:365,y:330,angle:.5,dx:Math.cos(.5),dy:Math.sin(.5),radius:8,ttl:7,hitIds:[]}];g.fx=[{kind:'enemy',owner:e.id,x:690,y:320,radius:96,pattern:'種子砲彈',ttl:6,visualDuration:8}];}],
 ['star','astral','mage',(g,p)=>{const e=g.enemies[0];Object.assign(e,{x:480,y:250,kind:'boss',hp:10000,maxHp:10000,pattern:0,cd:999,frozen:999});g.hazards=[{kind:'starRay',owner:e.id,pattern:'星軌射線',x:480,y:250,angle:.3,age:.4,life:2.45,ttl:7,hitIds:[],tick:99}];}],
 ['fox-ring','shrine','mage',(g,p)=>{const e=g.enemies[0];Object.assign(e,{x:480,y:260,kind:'boss',hp:10000,maxHp:10000,pattern:0,cd:999,frozen:999});g.fx=[{kind:'enemy',owner:e.id,x:480,y:290,radius:330,inner:230,pattern:'九尾天火祭',ringIndex:0,ttl:6,visualDuration:8}];}]
];
try{
 for(const [name,stage,job,setup] of cases.filter(c=>!process.env.ONLY||process.env.ONLY.split(',').includes(c[0]))){
  const {g,p}=arena(stage,job);setup(g,p);const cp=makeRunCheckpoint(g,p.profile,'audit-'+name);assert(cp);
  const mobile=process.env.MOBILE==='1',ctx=await browser.newContext({viewport:mobile?{width:390,height:844}:{width:1114,height:785},deviceScaleFactor:1,hasTouch:mobile,serviceWorkers:'block'}),page=await ctx.newPage(),errors=[],newArts=new Set();
  page.on('response',r=>{if(r.status()<400&&/world-ink-(ground|attack)-v2.webp$/.test(r.url()))newArts.add(r.url());});
  page.on('pageerror',e=>errors.push(e.message));await page.addInitScript(({key,cp,profile,job})=>{localStorage.setItem(key,cp);localStorage.setItem('forest-mvp2-profile-'+job,JSON.stringify(profile));localStorage.setItem('forest-control-settings-v1',JSON.stringify({attackMode:'auto',autoAttack:false}));},{key:RUN_CHECKPOINT_KEY,cp,profile:p.profile,job});
  await page.goto(process.env.TEST_URL);await page.locator('#resumeTitle').waitFor({state:'visible'});await page.clock.install({time:new Date('2026-12-28T07:30:00Z')});await page.clock.pauseAt(new Date('2026-12-28T07:30:30Z'));await page.locator('#resumeTitle').click({force:true});
  // A short paused-time rendering fixture captures the original geometry/art.
  await page.clock.runFor(2650);
  await page.locator('#canvas canvas').screenshot({path:out+'/'+name+'.png'});
  console.log(name,errors,newArts.size);assert.equal(errors.length,0,errors.join(' | '));assert.equal(newArts.size,2,'Both ink atlases must load');await ctx.close();
 }
}finally{await browser.close()}
