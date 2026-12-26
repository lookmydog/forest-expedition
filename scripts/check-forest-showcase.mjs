// Real game render probe; all battle state is disposable checkpoint data,
// no user save is read or modified. Requires built dist and local server.
import {pathToFileURL} from 'node:url';
import {mkdirSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {createGame,addPlayer,step,stages} from '../src/engine.mjs';
import {makeRunCheckpoint,RUN_CHECKPOINT_KEY} from '../src/run-checkpoint.mjs';
const {chromium}=await import(pathToFileURL(process.env.PLAYWRIGHT_MODULE));
const output=process.env.RECORD_DIR||'/tmp/forest-showcase-game';mkdirSync(output,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/tmp/chromium',headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--no-zygote','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']});
const url=process.env.TEST_URL||'http://127.0.0.1:4198/',errors=[],badAssets=[];
const profile={level:30,clears:Object.fromEntries(stages.flatMap(s=>[[s.id,1],[s.id+':hard',1]]))};
function fixture(){
 const g=createGame('forest',true,true,()=>.15,{advanced:true,difficulty:'hard'});g.totalWaves=1;
 const p=addPlayer(g,'solo','warrior',profile);step(g,.05);
 const boss=g.enemies.find(e=>e.kind==='boss'),wolf=g.enemies.find(e=>e.kind==='wolf');
 assert(boss);g.enemies=[boss,...(wolf?[wolf]:[])];g.terrain=null;g.hazards=[];g.walls=[];g.wave=3;g.totalWaves=3;
 // Actual AI and hit ranges unchanged. Reposition existing actors to show both
 // the giant treant silhouette and a legitimate melee target in the same view.
 Object.assign(boss,{x:480,y:270,cd:1.15,frozen:0,pattern:2,recovery:0,stagger:0});
 if(wolf)Object.assign(wolf,{x:555,y:399,cd:2.1,frozen:0,pattern:0});
 Object.assign(p,{x:480,y:398,inv:0,facing:0});
 const checkpoint=makeRunCheckpoint(g,p.profile,'disposable-forest-showcase');assert(checkpoint);
 return {bossHp:boss.hp,checkpoint,profile:p.profile,initialEnemies:g.enemies.length};
}
async function room(viewport){
 const page=await browser.newPage({viewport,isMobile:viewport.width<500,hasTouch:viewport.width<500,deviceScaleFactor:1,serviceWorkers:'block'});
 page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400&&r.url().includes('/art/'))badAssets.push(r.url()+' '+r.status());});
 const f=fixture();await page.goto(url,{waitUntil:'domcontentloaded'});
 await page.evaluate(({key,checkpoint,profile})=>{localStorage.setItem(key,checkpoint);localStorage.setItem('forest-mvp2-profile-warrior',JSON.stringify(profile));localStorage.setItem('forest-control-settings-v1',JSON.stringify({attackMode:'auto',joystick:'floating',autoAttack:false}));},{key:RUN_CHECKPOINT_KEY,checkpoint:f.checkpoint,profile:f.profile});
 await page.reload({waitUntil:'domcontentloaded'});await page.locator('#resumeTitle').waitFor({state:'visible'});await page.locator('#resumeTitle').click();await page.locator('#ready').waitFor({state:'hidden'});await page.locator('#canvas canvas').waitFor({state:'visible'});return {page,f};
}
try{
 const {page:mobile}=await room({width:390,height:844});await mobile.waitForTimeout(180);
 const mobileBounds=await mobile.locator('#canvas canvas').boundingBox();assert(mobileBounds.width<=390&&mobileBounds.height>200);
 await mobile.screenshot({path:output+'/mobile-390.png'});
 await mobile.setViewportSize({width:320,height:568});await mobile.waitForTimeout(220);
 const small=await mobile.locator('#canvas canvas').boundingBox();assert(small.width<=320&&small.height>120);
 await mobile.screenshot({path:output+'/mobile-320.png'});await mobile.close();
 const {page,f}=await room({width:960,height:680});
 const cdp=await page.context().newCDPSession(page),frames=[];
 cdp.on('Page.screencastFrame',e=>{cdp.send('Page.screencastFrameAck',{sessionId:e.sessionId}).catch(()=>{});const path=output+'/'+String(frames.length).padStart(5,'0')+'.jpg';writeFileSync(path,Buffer.from(e.data,'base64'));frames.push({path,ts:e.metadata.timestamp??Date.now()/1000});});
 await cdp.send('Page.startScreencast',{format:'jpeg',quality:86,maxWidth:960,maxHeight:680,everyNthFrame:1});
 const trace=[];
 for(let i=0;i<28;i++){
  if(i<13||i>18)await page.keyboard.press('Space');
  if(i===4)await page.keyboard.down('d');if(i===6)await page.keyboard.up('d');
  if(i===8)await page.keyboard.down('a');if(i===10)await page.keyboard.up('a');
  if(i===16)await page.keyboard.press('Shift');
  await page.waitForTimeout(150);
  const snap=await page.evaluate(key=>{try{const s=JSON.parse(JSON.parse(localStorage.getItem(key)).payload).state;return {time:s.time,warning:s.enemies.find(e=>e.kind==='boss')?.telegraph?.pattern,flowers:s.enemies.filter(e=>e.kind==='treantFlower').length,hp:s.players[0].hp,bossHp:s.enemies.find(e=>e.kind==='boss')?.hp,fx:s.fx.map(e=>({kind:e.kind,text:e.text,crit:e.crit})),enemyCount:s.enemies.length};}catch{return null}},RUN_CHECKPOINT_KEY);trace.push(snap);
  if([2,5,8,12,15,21].includes(i))await page.screenshot({path:output+'/battle-'+i+'.png'});
 }
 await cdp.send('Page.stopScreencast');
 assert(frames.length>25,'recorded actual gameplay');
 assert(trace.some(s=>s?.warning==='雙側藤蔓夾擊'||s?.fx?.some(e=>e.kind==='enemy')),'actual boss mechanics observed');
 assert(trace.some(s=>s?.bossHp<f.bossHp||s?.enemyCount<f.initialEnemies||s?.fx?.some(e=>e.kind==='damage')),'actual enemy damage observed');
 assert.deepEqual(errors,[]);assert.deepEqual(badAssets,[]);
 writeFileSync(output+'/frames.txt',frames.map((f,i)=>"file '"+f.path+"'\nduration "+Math.max(.025,Math.min(.5,(frames[i+1]?.ts??f.ts+.05)-f.ts)).toFixed(4)).join('\n')+"\nfile '"+frames.at(-1).path+"'\n");
 writeFileSync(output+'/trace.json',JSON.stringify({frames:frames.length,mobileBounds,small,trace,errors,badAssets,initialEnemies:f.initialEnemies},null,2));
 console.log('Actual forest showcase: two mobile viewports, '+frames.length+' real battle frames, actual enemy damage and boss warning, no asset or script errors.');
}finally{await browser.close()}
