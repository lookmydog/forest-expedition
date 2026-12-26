import {pathToFileURL} from 'node:url';
import {mkdirSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {createGame,addPlayer,step,stages} from '../src/engine.mjs';
import {makeRunCheckpoint,RUN_CHECKPOINT_KEY} from '../src/run-checkpoint.mjs';
const {chromium}=await import(pathToFileURL(process.env.PLAYWRIGHT_MODULE));
const output=process.env.RECORD_DIR||'/tmp/world-ink-game';mkdirSync(output,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/tmp/chromium',headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--no-zygote','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']});
const url=process.env.TEST_URL||'http://127.0.0.1:4198/',errors=[],badAssets=[],screens=[];
const roles=['warrior','mage','archer','fox','cat','flower','summoner'];
const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1,serviceWorkers:'block'});
function fixture(stage,job){
 const profile={level:Math.max(30,stage.level),foxUnlocked:true,catUnlocked:true,flowerUnlocked:true,summonerUnlocked:true,clears:Object.fromEntries(stages.flatMap(s=>[[s.id,1],[s.id+':hard',1]]))};
 const g=createGame(stage.id,true,true,()=>.15,{advanced:true,difficulty:'hard'});g.totalWaves=1;
 const p=addPlayer(g,'solo',job,profile);step(g,.05);
 const boss=g.enemies.find(e=>e.kind==='boss');assert(boss,stage.id);g.terrain=null;g.hazards=[];g.walls=[];g.wave=3;g.totalWaves=3;
 Object.assign(boss,{x:480,y:280,cd:1.5,frozen:0,recovery:0,stagger:0});
 for(const [i,e] of g.enemies.filter(e=>e!==boss).entries())Object.assign(e,{x:570-i*170,y:430,cd:2.2,frozen:0});
 Object.assign(p,{x:480,y:400,inv:0,facing:0});
 const checkpoint=makeRunCheckpoint(g,p.profile,'world-ink-disposable-'+stage.id);assert(checkpoint,stage.id);
 return {checkpoint,profile:p.profile,job};
}
async function open(stage,job){
 const page=await context.newPage();page.setDefaultTimeout(45000);
 page.on('pageerror',e=>{errors.push(stage.id+': '+e.message);console.error('PAGE ERROR',stage.id,e.message);});page.on('response',r=>{if(r.status()>=400&&r.url().includes('/art/'))badAssets.push(stage.id+': '+r.url()+' '+r.status());});
 const f=fixture(stage,job);await page.addInitScript(({key,checkpoint,profile,job})=>{localStorage.setItem(key,checkpoint);localStorage.setItem('forest-mvp2-profile-'+job,JSON.stringify(profile));localStorage.setItem('forest-control-settings-v1',JSON.stringify({attackMode:'direction',joystick:'floating',autoAttack:false}));},{key:RUN_CHECKPOINT_KEY,...f});
 await page.goto(url,{waitUntil:'domcontentloaded'});await page.locator('#resumeTitle').waitFor({state:'visible'});await page.locator('#resumeTitle').click();await page.locator('#ready').waitFor({state:'hidden'});await page.locator('#canvas canvas').waitFor({state:'visible'});
 return page;
}
try{
 if(!process.env.WALK_ONLY)for(const [i,stage] of stages.entries()){
  const job=roles[i%roles.length],page=await open(stage,job);await page.waitForTimeout(120);
  const canvas=await page.locator('#canvas canvas').boundingBox();assert(canvas.width<=390&&canvas.height>220,stage.id);
  if(!process.env.FAST_STAGE)await page.screenshot({path:output+'/'+String(i+1).padStart(2,'0')+'-'+stage.id+'-'+job+'.png'});
  screens.push({stage:stage.id,job,canvas});console.log('Rendered',stage.id,job);await page.close();
 }
 assert.deepEqual(errors,[]);assert.deepEqual(badAssets,[]);
 writeFileSync(output+'/stage-trace.json',JSON.stringify({screens,errors,badAssets},null,2));
 if(!process.env.STAGES_ONLY){const page=await open(stages[0],'warrior');await page.waitForTimeout(150);
 const cdp=await context.newCDPSession(page),frames=[];
 cdp.on('Page.screencastFrame',e=>{cdp.send('Page.screencastFrameAck',{sessionId:e.sessionId}).catch(()=>{});const path=output+'/walk-'+String(frames.length).padStart(5,'0')+'.jpg';writeFileSync(path,Buffer.from(e.data,'base64'));frames.push({path,ts:e.metadata.timestamp??Date.now()/1000});});
 await cdp.send('Page.startScreencast',{format:'jpeg',quality:83,maxWidth:960,maxHeight:680,everyNthFrame:1});
 const positions=[];const snap=async()=>{const p=await page.evaluate(key=>{try{const s=JSON.parse(JSON.parse(localStorage.getItem(key)).payload).state;return {x:s.players[0].x,y:s.players[0].y,time:s.time};}catch{return null}},RUN_CHECKPOINT_KEY);positions.push(p);};
 await snap();for(const k of ['d','a','d','a']){await page.keyboard.down(k);await page.waitForTimeout(2250);await page.keyboard.up(k);await page.waitForTimeout(500);await snap();}
 await page.keyboard.press('Space');await page.waitForTimeout(500);
 await cdp.send('Page.stopScreencast');assert(frames.length>8,'actual walking video captured');assert(positions.some((p,i)=>i>0&&p&&positions[i-1]&&Math.abs(p.x-positions[i-1].x)>25),'actual movement recorded');
 writeFileSync(output+'/frames.txt',frames.map((f,i)=>"file '"+f.path+"'\nduration "+Math.max(.025,Math.min(.5,(frames[i+1]?.ts??f.ts+.05)-f.ts)).toFixed(4)).join('\n')+"\nfile '"+frames.at(-1).path+"'\n");
 assert.deepEqual(errors,[]);assert.deepEqual(badAssets,[]);
 writeFileSync(output+'/trace.json',JSON.stringify({screens,frames:frames.length,errors,badAssets},null,2));
 console.log('Actual Chromium: '+screens.length+' stages, '+frames.length+' walk frames, positions',positions,'no page or asset errors.');}
 else console.log('All '+screens.length+' stages rendered without page or asset errors.');
}finally{await browser.close()}
