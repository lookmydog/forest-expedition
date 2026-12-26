import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {mkdirSync,writeFileSync} from 'node:fs';
import {createGame,addPlayer,step} from '../src/engine.mjs';
import {graphEventRoom} from '../src/exploration.mjs';
import {makeRunCheckpoint,RUN_CHECKPOINT_KEY} from '../src/run-checkpoint.mjs';
const {chromium}=await import(pathToFileURL(process.env.PLAYWRIGHT_MODULE));
const output=process.env.RECORD_DIR||'/tmp/portal-escort';mkdirSync(output,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/tmp/chromium',headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--no-zygote','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']});
const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1,serviceWorkers:'block'});
const url=process.env.TEST_URL||'http://127.0.0.1:4198/',errors=[],badAssets=[];
const profile={level:2};
function fixture(kind){
 const g=createGame('forest',false,true,()=>.01,{advanced:true,difficulty:'normal',graph:true});
 const p=addPlayer(g,'solo','archer',profile);step(g,.05);
 if(kind==='escort'){
  const n=Object.values(g.graph.nodes).find(n=>n.route==='rescue');assert(n);g.graph.current=n.id;n.visited=true;g.graph.gates=[];g.phase='explore';g.room=graphEventRoom('rescue');g.enemies=[];g.terrain=null;g.hazards=[];g.projectiles=[];g.walls=[];g.portals=[];g.portal=null;
  Object.assign(p,{x:430,y:120,inv:5,facing:0});
 }else{
  Object.assign(p,{x:870,y:320,inv:5,walk:0});g.enemies.forEach(e=>e.hp=0);
 }
 const checkpoint=makeRunCheckpoint(g,p.profile,'portal-escort-disposable-'+kind);assert(checkpoint);
 return {key:RUN_CHECKPOINT_KEY,checkpoint,profile:p.profile};
}
async function open(kind){
 const page=await ctx.newPage();page.setDefaultTimeout(45000);page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400&&r.url().includes('/art/'))badAssets.push(r.url());});
 await page.addInitScript(({key,checkpoint,profile})=>{localStorage.setItem(key,checkpoint);localStorage.setItem('forest-mvp2-profile-archer',JSON.stringify(profile));},fixture(kind));
 await page.goto(url,{waitUntil:'domcontentloaded'});await page.locator('#resumeTitle').waitFor({state:'visible'});await page.locator('#resumeTitle').click();await page.locator('#ready').waitFor({state:'hidden'});await page.locator('#canvas canvas').waitFor({state:'visible'});
 return page;
}
const read=page=>page.evaluate(key=>{const raw=localStorage.getItem(key);return raw?JSON.parse(JSON.parse(raw).payload).state:null},RUN_CHECKPOINT_KEY);
try{
 const escort=await open('escort');await escort.waitForTimeout(300);await escort.screenshot({path:output+'/escort-waiting.png'});
 await escort.keyboard.down('d');await escort.waitForTimeout(250);await escort.keyboard.up('d');
 await escort.waitForFunction(key=>{try{return !!JSON.parse(JSON.parse(localStorage.getItem(key)).payload).state.escort}catch{return false}},RUN_CHECKPOINT_KEY);
 await escort.keyboard.down('s');await escort.waitForTimeout(500);await escort.keyboard.up('s');await escort.screenshot({path:output+'/escort-following.png'});await escort.close();
 const portal=await open('portal');
 await portal.waitForFunction(key=>{try{const g=JSON.parse(JSON.parse(localStorage.getItem(key)).payload).state;return g.phase==='passage'&&g.graph.gates.some(q=>q.to==='hall')}catch{return false}},RUN_CHECKPOINT_KEY);
 const g=await read(portal),p=g.players[0],q=g.graph.gates.find(q=>q.to==='hall'),d=Math.hypot(q.x-p.x,q.y-p.y);assert(d>=q.radius+58);await portal.waitForTimeout(450);assert.equal((await read(portal)).graph.current,'battle1');await portal.screenshot({path:output+'/portal-clear.png'});
 const k=q.y>p.y?'s':'w';await portal.keyboard.down(k);await portal.waitForFunction(key=>{try{return JSON.parse(JSON.parse(localStorage.getItem(key)).payload).state.graph.current==='hall'}catch{return false}},RUN_CHECKPOINT_KEY);await portal.keyboard.up(k);await portal.screenshot({path:output+'/portal-entered.png'});await portal.close();
 assert.deepEqual(errors,[]);assert.deepEqual(badAssets,[]);writeFileSync(output+'/trace.json',JSON.stringify({player:{x:p.x,y:p.y},gate:{x:q.x,y:q.y,radius:q.radius},distance:d,errors,badAssets},null,2));
 console.log('Actual escort started, gate placed '+d+' units away, remained in room until walking to gate; no page or asset errors.');
}finally{await browser.close()}
