// Real endgame engine and renderer, disposable checkpoints. The only test
// setup is selecting the desired actual attack, or completing the parent phase.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {mkdirSync,writeFileSync} from 'node:fs';
import {createGame,addPlayer,step,setInput,stages} from '../src/engine.mjs';
import {makeRunCheckpoint,RUN_CHECKPOINT_KEY} from '../src/run-checkpoint.mjs';
import {MUSHROOM_JUMP} from '../src/mushroom-boss.mjs';
import {CRYSTAL_PATTERNS} from '../src/crystal-boss.mjs';
const {chromium}=await import(pathToFileURL(process.env.PLAYWRIGHT_MODULE));
const out=process.env.RECORD_DIR||'/tmp/rush-boss-review';mkdirSync(out,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/tmp/chromium',headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--no-zygote','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']});
const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1,serviceWorkers:'block'});
const url=process.env.TEST_URL||'http://127.0.0.1:4198/',errors=[],badAssets=[],results=[];
function fixture(kind){
 const wave=kind.startsWith('mushroom')?2:3,profile={level:60,clears:Object.fromEntries(stages.map(s=>[s.id,1]))};
 const g=createGame('forest',false,true,()=>.15,{advanced:true,mode:'rush'}),p=addPlayer(g,'solo','warrior',profile);step(g,.05);
 for(let i=1;i<wave;i++){for(const e of g.enemies)e.hp=0;step(g,.05);if(g.enemies.some(e=>e.mushroomChild)){for(const e of g.enemies)e.hp=0;step(g,.05);}assert(g.portal);Object.assign(p,{x:g.portal.x,y:g.portal.y});setInput(g,p.id,{});step(g,.05);}
 assert.equal(g.wave,wave);const boss=g.enemies.find(e=>e.kind==='boss');assert(boss);p.inv=99;
 if(kind==='mushroom-split'){boss.hp=0;step(g,.05);assert.equal(g.enemies.filter(e=>e.mushroomChild).length,2);assert.equal(g.phase,'playing');}
 else{boss.pattern=kind==='crystal-vortex'?2:1;boss.cd=.01;for(let i=0;i<80&&!boss.telegraph;i++)step(g,.05);assert.equal(boss.telegraph?.pattern,kind==='mushroom-jump'?MUSHROOM_JUMP:kind==='crystal-beam'?CRYSTAL_PATTERNS[1]:CRYSTAL_PATTERNS[2]);}
 const checkpoint=makeRunCheckpoint(g,p.profile,'rush-sync-'+kind);assert(checkpoint);
 return {checkpoint,profile:p.profile,expected:{kind,wave,stage:g.stage,pattern:boss.telegraph?.pattern||'split',budget:boss.mushroomHpBudget||boss.maxHp}};
}
const read=page=>page.evaluate(key=>{try{return JSON.parse(JSON.parse(localStorage.getItem(key)).payload).state}catch{return null}},RUN_CHECKPOINT_KEY);
try{
 for(const kind of ['mushroom-jump','mushroom-split','crystal-beam','crystal-vortex']){
  const f=fixture(kind),page=await ctx.newPage();page.setDefaultTimeout(45000);page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400&&r.url().includes('/art/'))badAssets.push(r.url());});
  await page.addInitScript(({key,checkpoint,profile})=>{localStorage.setItem(key,checkpoint);localStorage.setItem('forest-mvp2-profile-warrior',JSON.stringify(profile));localStorage.setItem('forest-control-settings-v1',JSON.stringify({attackMode:'auto',joystick:'floating',autoAttack:false}));},{key:RUN_CHECKPOINT_KEY,...f});
  await page.goto(url,{waitUntil:'domcontentloaded'});await page.locator('#resumeTitle').waitFor({state:'visible'});await page.locator('#resumeTitle').click();await page.locator('#ready').waitFor({state:'hidden'});await page.locator('#canvas canvas').waitFor({state:'visible'});
  const expected=f.expected;
  if(kind==='mushroom-split'){await page.waitForFunction(key=>{try{return JSON.parse(JSON.parse(localStorage.getItem(key)).payload).state.enemies.filter(e=>e.mushroomChild&&e.hp>0).length===2}catch{return false}},RUN_CHECKPOINT_KEY);}
  else if(kind==='crystal-vortex'){await page.waitForFunction(key=>{try{return JSON.parse(JSON.parse(localStorage.getItem(key)).payload).state.hazards.filter(h=>h.kind==='crystalShard').length===5}catch{return false}},RUN_CHECKPOINT_KEY,{timeout:25000});}
  else{await page.waitForFunction(({key,pattern})=>{try{const s=JSON.parse(JSON.parse(localStorage.getItem(key)).payload).state;return s.enemies.some(e=>e.telegraph?.pattern===pattern)||s.fx.some(f=>f.pattern===pattern)}catch{return false}},{key:RUN_CHECKPOINT_KEY,pattern:expected.pattern},{timeout:25000});}
  await page.screenshot({path:`${out}/${kind}.png`});const g=await read(page);results.push({...expected,actualWave:g.wave,actualMode:g.endgameMode,children:g.enemies.filter(e=>e.mushroomChild).length,crystals:g.hazards.filter(h=>h.kind==='crystalShard').length,warning:g.enemies.find(e=>e.kind==='boss')?.telegraph?.pattern||null});console.log(JSON.stringify(results.at(-1)));await page.close();
 }
 assert.deepEqual(errors,[]);assert.deepEqual(badAssets,[]);writeFileSync(out+'/trace.json',JSON.stringify({results,errors,badAssets},null,2));
}finally{await browser.close()}
