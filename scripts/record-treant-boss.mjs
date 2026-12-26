// Record the real game renderer at a disposable isolated stage-1 boss checkpoint.
// No fake animation, no alternate attack implementation, no production save.
import {pathToFileURL} from 'node:url';
import {mkdirSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {createGame,addPlayer,step,stages} from '../src/engine.mjs';
import {makeRunCheckpoint,RUN_CHECKPOINT_KEY} from '../src/run-checkpoint.mjs';
import {TREANT_PATTERNS} from '../src/treant-boss.mjs';
const {chromium}=await import(pathToFileURL(process.env.PLAYWRIGHT_MODULE));
const viewer=process.argv[2]==='portrait'?{width:430,height:932}:{width:960,height:640};
const recordDir=process.env.RECORD_DIR||'/tmp/treant-record';mkdirSync(recordDir,{recursive:true});
const g=createGame('forest',true,true,()=>.15,{advanced:true,difficulty:'hard'});g.totalWaves=1;
const profile={level:45,clears:Object.fromEntries(stages.flatMap(s=>[[s.id,1],[s.id+':hard',1]]))};
const p=addPlayer(g,'solo','warrior',profile);step(g,.05);
const boss=g.enemies.find(e=>e.kind==='boss');assert(boss);g.enemies=[boss];g.terrain=null;g.hazards=[];g.walls=[];g.wave=3;g.totalWaves=3;
Object.assign(boss,{x:480,y:240,cd:1.1,frozen:0,pattern:0,recovery:0,stagger:0});Object.assign(p,{x:480,y:420,inv:0});
const checkpoint=makeRunCheckpoint(g,p.profile,'disposable-treant-video');assert(checkpoint);
const browser=await chromium.launch({executablePath:process.env.CHROMIUM,headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--no-zygote','--single-process','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:viewer,deviceScaleFactor:1,isMobile:viewer.width<600,hasTouch:viewer.width<600});
page.setDefaultTimeout(120000);
const errors=[];page.on('pageerror',e=>errors.push(e.message));const frames=[],traces=[];
try{
 await page.goto(process.env.TEST_URL||'http://127.0.0.1:4193/',{waitUntil:'domcontentloaded',timeout:120000});
 await page.evaluate(({key,checkpoint,profile})=>{localStorage.setItem(key,checkpoint);localStorage.setItem('forest-mvp2-profile-warrior',JSON.stringify(profile));localStorage.setItem('forest-control-settings-v1',JSON.stringify({attackMode:'auto',joystick:'floating',autoAttack:false}));},{key:RUN_CHECKPOINT_KEY,checkpoint,profile:p.profile});
 await page.reload({waitUntil:'domcontentloaded',timeout:120000});await page.locator('#resumeTitle').waitFor({state:'visible',timeout:120000});await page.locator('#resumeTitle').evaluate(el=>el.click());await page.locator('#ready').waitFor({state:'hidden'});await page.locator('#canvas canvas').waitFor({state:'visible'});
 const cdp=await page.context().newCDPSession(page);
 cdp.on('Page.screencastFrame',f=>{cdp.send('Page.screencastFrameAck',{sessionId:f.sessionId}).catch(()=>{});const path=recordDir+'/'+String(frames.length).padStart(5,'0')+'.jpg';writeFileSync(path,Buffer.from(f.data,'base64'));frames.push({path,ts:f.metadata.timestamp??Date.now()/1000});});
 await cdp.send('Page.startScreencast',{format:'jpeg',quality:77,maxWidth:Math.min(800,viewer.width),maxHeight:Math.min(600,viewer.height),everyNthFrame:1});
 console.log('resumed game; recording');let saw=new Set(),last='',lastImpact=-1;const start=Date.now();
 for(let i=0;i<170;i++){
  await page.waitForTimeout(230);
  const snapshot=await page.evaluate(key=>{try{const entry=JSON.parse(localStorage.getItem(key));const s=JSON.parse(entry.payload).state,e=s.enemies.find(x=>x.kind==='boss');return {time:s.time,pattern:e?.pattern,shot:e?.telegraph?.shot??null,flowers:s.enemies.filter(a=>a.kind==='treantFlower').length,warning:e?.telegraph?.pattern??null,fx:s.fx.filter(f=>f.kind==='enemy').map(f=>f.pattern),hp:s.players[0].hp,phase:s.phase};}catch{return null}},RUN_CHECKPOINT_KEY);
  if(!snapshot)continue;const state={...snapshot,elapsed:(Date.now()-start)/1000,frame:frames.length-1};if(JSON.stringify(snapshot)!==last){traces.push(state);console.log(JSON.stringify(state));last=JSON.stringify(snapshot);}
  if(snapshot.warning)saw.add(snapshot.warning);for(const type of snapshot.fx)saw.add(type);
  if(snapshot.pattern>=3&&!snapshot.warning&&saw.has(TREANT_PATTERNS[2])&&lastImpact<0)lastImpact=Date.now();
  // Let the low-power renderer/screencast queue catch up through the third impact.
  if(lastImpact>0&&Date.now()-lastImpact>4200)break;
 }
 await cdp.send('Page.stopScreencast');assert(frames.length>40,'video frames');assert(TREANT_PATTERNS.every(k=>saw.has(k)),JSON.stringify([...saw]));assert(lastImpact>0,'third attack resolved');assert.deepEqual(errors,[]);
 const concat=frames.map((f,i)=>"file '"+f.path+"'\nduration "+Math.max(.025,Math.min(.5,(frames[i+1]?.ts??f.ts+.05)-f.ts)).toFixed(4)).join('\n')+"\nfile '"+frames.at(-1).path+"'\n";
 writeFileSync(recordDir+'/frames.txt',concat);writeFileSync(recordDir+'/trace.json',JSON.stringify({viewer,frames:frames.length,traces,errors},null,2));console.log('recorded',frames.length,'frames');
}finally{await browser.close();}
