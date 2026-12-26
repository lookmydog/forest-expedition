// Opens real game rendering from isolated engine-created room-entry snapshots.
// The boss's spawn position is NOT overridden. No player save is accessed.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {mkdirSync,writeFileSync} from 'node:fs';
import {createGame,addPlayer,step,setInput,stages} from '../src/engine.mjs';
import {makeRunCheckpoint,RUN_CHECKPOINT_KEY} from '../src/run-checkpoint.mjs';
import {bossEntryTop,bossCameraCenter} from '../src/boss-framing.mjs';
import {worldBossSize} from '../src/world-ink.mjs';
const {chromium}=await import(pathToFileURL(process.env.PLAYWRIGHT_MODULE));
const out=process.env.RECORD_DIR||'/tmp/boss-framing-review';mkdirSync(out,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/tmp/chromium',headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--no-zygote','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']});
const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1,serviceWorkers:'block'});
const url=process.env.TEST_URL||'http://127.0.0.1:4198/',errors=[],badAssets=[],results=[];
function fixture(stage,mode){
 const profile={level:60,clears:Object.fromEntries(stages.map(s=>[s.id,1]))};
 const g=createGame(mode==='rush'?'forest':stage,false,true,()=>.15,mode==='rush'?{advanced:true,mode}:{advanced:true,difficulty:'normal'});
 if(mode!=='rush')g.totalWaves=1;
 const p=addPlayer(g,'solo','warrior',profile);step(g,.05);
 if(mode==='rush')for(let i=1;i<4;i++){for(const e of g.enemies)e.hp=0;step(g,.05);if(g.enemies.some(e=>e.mushroomChild)){for(const e of g.enemies)e.hp=0;step(g,.05);}assert(g.portal);Object.assign(p,{x:g.portal.x,y:g.portal.y});setInput(g,p.id,{});step(g,.05);}
 assert.equal(g.stage,stage);const boss=g.enemies.find(e=>e.kind==='boss');assert(boss);assert(boss.y>=bossEntryTop(stage,boss)-4);
 // Only protect the disposable test player from damage while observing attacks.
 // No transform or position edits to the boss, player, or camera.
 p.inv=15;
 const checkpoint=makeRunCheckpoint(g,p.profile,'boss-framing-'+stage+'-'+mode);assert(checkpoint);
 const expected={stage,mode,bossX:boss.x,bossY:boss.y,playerX:p.x,playerY:p.y,top:bossEntryTop(stage,boss),size:worldBossSize(stage,boss),cameraX:bossCameraCenter(p,boss,stage),wave:g.wave};
 return {checkpoint,profile:p.profile,expected};
}
const read=page=>page.evaluate(key=>{try{return JSON.parse(JSON.parse(localStorage.getItem(key)).payload).state}catch{return null}},RUN_CHECKPOINT_KEY);
try{
 for(const [stage,mode] of [['forest','story'],['frost','story'],['rose','story'],['temple','rush']]){
  const f=fixture(stage,mode),page=await ctx.newPage();page.setDefaultTimeout(45000);
  page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400&&r.url().includes('/art/'))badAssets.push(r.url());});
  await page.addInitScript(({key,checkpoint,profile})=>{localStorage.setItem(key,checkpoint);localStorage.setItem('forest-mvp2-profile-warrior',JSON.stringify(profile));localStorage.setItem('forest-control-settings-v1',JSON.stringify({attackMode:'auto',joystick:'floating',autoAttack:false}));},{key:RUN_CHECKPOINT_KEY,...f});
  await page.goto(url,{waitUntil:'domcontentloaded'});await page.locator('#resumeTitle').waitFor({state:'visible'});await page.locator('#resumeTitle').click();await page.locator('#ready').waitFor({state:'hidden'});await page.locator('#canvas canvas').waitFor({state:'visible'});
  const canvas=await page.locator('#canvas canvas').boundingBox();await page.screenshot({path:`${out}/${stage}-${mode}-entry.png`});
  const state=await read(page),boss=state.enemies.find(e=>e.kind==='boss');results.push({...f.expected,canvas,actualBoss:{x:boss.x,y:boss.y,hp:boss.hp,maxHp:boss.maxHp,enhanced:!!boss.moonKnightEnhanced}});console.log(JSON.stringify(results.at(-1)));
  if(mode==='rush'){
   assert(boss.moonKnightEnhanced);assert.equal(state.wave,4);
   await page.waitForFunction(key=>{try{const g=JSON.parse(JSON.parse(localStorage.getItem(key)).payload).state;return g.enemies.some(e=>e.telegraph?.pattern==='半月斬')||g.hazards.some(h=>h.pattern==='半月斬')}catch{return false}},RUN_CHECKPOINT_KEY,{timeout:18000});
   await page.screenshot({path:`${out}/temple-rush-half-moon.png`});
   const q=await read(page);results.at(-1).observedAttack=q.enemies.find(e=>e.kind==='boss')?.telegraph?.pattern||q.hazards.find(h=>h.kind==='moonWave')?.pattern||'半月斬 observed';
  }
  await page.close();
 }
 assert.deepEqual(errors,[]);assert.deepEqual(badAssets,[]);writeFileSync(out+'/trace.json',JSON.stringify({results,errors,badAssets},null,2));console.log('Verified real 390×844 game entry, 4 encounters, rush Moon Knight kit.');
}finally{await browser.close();}
