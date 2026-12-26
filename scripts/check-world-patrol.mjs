import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {mkdirSync,writeFileSync} from 'node:fs';
import {createGame,addPlayer,step,stages} from '../src/engine.mjs';
import {graphEventRoom} from '../src/exploration.mjs';
import {makeRunCheckpoint,RUN_CHECKPOINT_KEY} from '../src/run-checkpoint.mjs';
const {chromium}=await import(pathToFileURL(process.env.PLAYWRIGHT_MODULE));
const output=process.env.RECORD_DIR||'/tmp/world-patrol-game';mkdirSync(output,{recursive:true});
const url=process.env.TEST_URL||'http://127.0.0.1:4198/',errors=[],badAssets=[];
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/tmp/chromium',headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--no-zygote','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']});
const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1,serviceWorkers:'block'});
function fixture(id){
 const profile={level:15,clears:Object.fromEntries(stages.map(s=>[s.id,1]))};
 const g=createGame(id,false,true,()=>.99,{advanced:true,difficulty:'normal',graph:true});const p=addPlayer(g,'solo','mage',profile);step(g,.05);
 const n=Object.values(g.graph.nodes).find(n=>n.route==='patrol');assert(n,id);g.graph.current=n.id;n.visited=true;g.graph.gates=[];
 g.phase='explore';g.room=graphEventRoom('patrol');g.room.patrol.kind=stages.find(s=>s.id===id).waves[1][0];
 Object.assign(g,{terrain:null,portal:null,chest:null,discovery:null,walls:[],enemies:[],projectiles:[],hazards:[],portals:[]});
 Object.assign(g.room.patrol,{x:480,y:80,points:[{x:480,y:80},{x:480,y:520},{x:680,y:520},{x:680,y:80}],next:1});
 Object.assign(p,{x:480,y:500,inv:0});
 const checkpoint=makeRunCheckpoint(g,p.profile,'world-patrol-'+id);assert(checkpoint);
 return {key:RUN_CHECKPOINT_KEY,checkpoint,profile:p.profile};
}
try{
 for(const stage of ['volcano','forest']){
  const page=await ctx.newPage();page.setDefaultTimeout(50000);
  page.on('pageerror',e=>errors.push(stage+': '+e.message));page.on('response',r=>{if(r.status()>=400&&r.url().includes('/art/'))badAssets.push(stage+': '+r.url());});
  await page.addInitScript(({key,checkpoint,profile})=>{localStorage.setItem(key,checkpoint);localStorage.setItem('forest-mvp2-profile-mage',JSON.stringify(profile));},fixture(stage));
  await page.goto(url,{waitUntil:'domcontentloaded'});
  await page.locator('#resumeTitle').waitFor({state:'visible'});await page.locator('#resumeTitle').click();await page.locator('#ready').waitFor({state:'hidden'});await page.locator('#canvas canvas').waitFor({state:'visible'});
  const cdp=await ctx.newCDPSession(page),frames=[];
  cdp.on('Page.screencastFrame',e=>{cdp.send('Page.screencastFrameAck',{sessionId:e.sessionId}).catch(()=>{});const path=output+'/'+stage+'-'+String(frames.length).padStart(4,'0')+'.jpg';writeFileSync(path,Buffer.from(e.data,'base64'));frames.push({path,ts:e.metadata.timestamp??Date.now()/1000});});
  if(stage==='volcano')await cdp.send('Page.startScreencast',{format:'jpeg',quality:85,maxWidth:960,maxHeight:680,everyNthFrame:1});
  await page.waitForFunction(()=>document.getElementById('task')?.textContent?.includes('巡邏'));
  await page.waitForTimeout(550);
  assert((await page.locator('#task').textContent()).includes('靠近 100 範圍'));
  await page.screenshot({path:output+'/'+stage+'-before.png'});
  await page.waitForFunction(()=>document.getElementById('task')?.textContent?.includes('擊退巡邏守衛'));
  await page.waitForTimeout(250);
  await page.screenshot({path:output+'/'+stage+'-after.png'});
  if(stage==='volcano'){
   await page.waitForTimeout(400);await cdp.send('Page.stopScreencast');assert(frames.length>7,'actual transition recorded');
   writeFileSync(output+'/frames.txt',frames.map((f,i)=>"file '"+f.path+"'\nduration "+Math.max(.025,Math.min(.5,(frames[i+1]?.ts??f.ts+.05)-f.ts)).toFixed(4)).join('\n')+"\nfile '"+frames.at(-1).path+"'\n");
  }
  console.log('Actual patrol transition',stage,frames.length);
  await page.close();
 }
 assert.deepEqual(errors,[]);assert.deepEqual(badAssets,[]);
 console.log('No page or asset errors.');
}finally{await browser.close()}
