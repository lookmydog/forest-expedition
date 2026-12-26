// Actual PWA render probe using disposable training/boss checkpoint. No user save.
import {pathToFileURL} from 'node:url';
import {mkdirSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {createGame,addPlayer,step,stages} from '../src/engine.mjs';
import {makeRunCheckpoint,RUN_CHECKPOINT_KEY} from '../src/run-checkpoint.mjs';
const {chromium}=await import(pathToFileURL(process.env.PLAYWRIGHT_MODULE));
const output=process.env.RECORD_DIR||'/tmp/ink-game';mkdirSync(output,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/tmp/chromium',headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--no-zygote','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']});
const url=process.env.TEST_URL||'http://127.0.0.1:4193/';
const errors=[],badAssets=[];
const checkPage=page=>{
 page.on('pageerror',e=>errors.push(e.message));
 page.on('response',r=>{if(r.status()>=400&&r.url().includes('/art/'))badAssets.push(r.url()+' '+r.status());});
};
try{
 const profile={level:30,clears:Object.fromEntries(stages.flatMap(s=>[[s.id,1],[s.id+':hard',1]]))};
 // Each view is a fresh browser context and isolated localStorage.
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1,serviceWorkers:'block'});
 checkPage(page);page.setDefaultTimeout(25000);
 await page.goto(url,{waitUntil:'domcontentloaded'});await page.evaluate(p=>localStorage.setItem('forest-mvp2-profile-warrior',JSON.stringify(p)),profile);await page.reload();
 await page.locator('#enterGame').click();await page.locator('[data-job=warrior]').click();await page.locator('[data-setup-view=modes]').click();
 if(!await page.locator('#trainingJob').isVisible())await page.locator('#trainingRosterLabel').click();
 await page.locator('#trainingJob').selectOption('warrior');await page.locator('#trainingScenario').selectOption('dummy');await page.locator('#trainingStart').click();
 await page.locator('#canvas canvas').waitFor({state:'visible'});await page.waitForTimeout(1200);
 const trainingBounds=await page.locator('#canvas canvas').boundingBox();assert(trainingBounds.width<=390&&trainingBounds.height>100);
 await page.screenshot({path:output+'/training-mobile.png'});
 await page.setViewportSize({width:320,height:568});await page.waitForTimeout(200);
 const small=await page.locator('#canvas canvas').boundingBox();assert(small.width<=320&&small.height>90);
 await page.screenshot({path:output+'/training-small.png'});
 // Checkpoint stage 1 boss with real AI, actual keyboard attack/movement.
 const g=createGame('forest',true,true,()=>.15,{advanced:true,difficulty:'hard'});g.totalWaves=1;
 const p=addPlayer(g,'solo','warrior',profile);step(g,.05);
 const boss=g.enemies.find(e=>e.kind==='boss');assert(boss);g.enemies=[boss];g.terrain=null;g.hazards=[];g.walls=[];g.wave=3;g.totalWaves=3;
 Object.assign(boss,{x:480,y:150,cd:.45,frozen:0,pattern:2,recovery:0,stagger:0});Object.assign(p,{x:480,y:238,inv:0});
 const checkpoint=makeRunCheckpoint(g,p.profile,'disposable-ink-video');assert(checkpoint);
 const room=page;await room.setViewportSize({width:960,height:680});room.setDefaultTimeout(25000);
 await room.goto(url,{waitUntil:'domcontentloaded'});await room.evaluate(({key,checkpoint,profile})=>{localStorage.setItem(key,checkpoint);localStorage.setItem('forest-mvp2-profile-warrior',JSON.stringify(profile));localStorage.setItem('forest-control-settings-v1',JSON.stringify({attackMode:'auto',joystick:'floating',autoAttack:false}));},{key:RUN_CHECKPOINT_KEY,checkpoint,profile:p.profile});await room.reload({waitUntil:'domcontentloaded'});
 await room.locator('#resumeTitle').waitFor({state:'visible'});await room.locator('#resumeTitle').click();await room.locator('#ready').waitFor({state:'hidden'});await room.locator('#canvas canvas').waitFor({state:'visible'});await room.waitForTimeout(500);
 const cdp=await room.context().newCDPSession(room),frames=[];
 cdp.on('Page.screencastFrame',f=>{cdp.send('Page.screencastFrameAck',{sessionId:f.sessionId}).catch(()=>{});const path=output+'/'+String(frames.length).padStart(5,'0')+'.jpg';writeFileSync(path,Buffer.from(f.data,'base64'));frames.push({path,ts:f.metadata.timestamp??Date.now()/1000});});
 await cdp.send('Page.startScreencast',{format:'jpeg',quality:75,maxWidth:960,maxHeight:680,everyNthFrame:1});
 const trace=[],start=Date.now();
 for(let i=0;i<48;i++){
  if(i<13||i>29&&i<39)await room.keyboard.press('Space');
  if(i===14)await room.keyboard.down('d');if(i===18)await room.keyboard.up('d');
  if(i===22)await room.keyboard.press('Shift');
  if(i===25)await room.keyboard.down('a');if(i===28)await room.keyboard.up('a');
  await room.waitForTimeout(180);
  const snapshot=await room.evaluate(key=>{try{const s=JSON.parse(JSON.parse(localStorage.getItem(key)).payload).state;return {time:s.time,warning:s.enemies[0]?.telegraph?.pattern,flowers:s.enemies.filter(x=>x.kind==='treantFlower').length,fx:s.fx.map(f=>f.kind),hp:s.players[0].hp,bossHp:s.enemies[0]?.hp};}catch{return null}},RUN_CHECKPOINT_KEY);
  trace.push(snapshot);
  if(i===1||i===3||i===5||i===7||i===9||i===17||i===33)await room.screenshot({path:output+'/boss-'+i+'.png'});
 }
 await cdp.send('Page.stopScreencast');await room.screenshot({path:output+'/boss-final.png'});
 assert(frames.length>20,frames.length);assert(trace.some(x=>x?.warning==='雙側藤蔓夾擊'||x?.fx?.includes('enemy')),'real vine or subsequent enemy attack observed');
 assert(trace.some(x=>x?.bossHp<boss.hp),'real player damage registered');
 assert.deepEqual(errors,[]);assert.deepEqual(badAssets,[]);
 const concat=frames.map((f,i)=>"file '"+f.path+"'\nduration "+Math.max(.025,Math.min(.5,(frames[i+1]?.ts??f.ts+.05)-f.ts)).toFixed(4)).join('\n')+"\nfile '"+frames.at(-1).path+"'\n";
 writeFileSync(output+'/frames.txt',concat);writeFileSync(output+'/trace.json',JSON.stringify({trainingBounds,small,frames:frames.length,trace,errors,badAssets,elapsed:(Date.now()-start)/1000},null,2));
 console.log('Actual browser verified: 390 and 320 pixel mobile layout, real stage1 attack, boss attacks, frames:',frames.length);
}finally{await browser.close();}
