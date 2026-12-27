// Actual game renderer and production engine. Isolated disposable checkpoint:
// fix the attack order/starting positions only, then let both real strikes run.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {mkdirSync,writeFileSync} from 'node:fs';
import {createGame,addPlayer,setInput,step,stages} from '../src/engine.mjs';
import {makeRunCheckpoint,RUN_CHECKPOINT_KEY} from '../src/run-checkpoint.mjs';
import {MOON_PATTERNS,MOON_COLLAPSE_RETURN} from '../src/moon-knight.mjs';
const {chromium}=await import(pathToFileURL(process.env.PLAYWRIGHT_MODULE));
const out=process.env.RECORD_DIR||'/tmp/moon-record';mkdirSync(out,{recursive:true});
const viewport=process.env.PORTRAIT?{width:390,height:844}:{width:960,height:720};
const g=createGame('temple',false,true,()=>.15,{advanced:true,difficulty:'normal',graph:true,combatFocus:true});
const profile={level:60,clears:Object.fromEntries(stages.map(s=>[s.id,1]))};
const p=addPlayer(g,'solo','warrior',profile);
const tick=at=>{if(at)Object.assign(p,{x:at.x,y:at.y});setInput(g,p.id,{});step(g,.05);};
const clear=()=>{for(const e of g.enemies)e.hp=0;tick();assert.equal(g.phase,'passage')};
const go=id=>{const gate=g.graph.gates.find(q=>q.to===id);assert(gate);tick(gate);assert.equal(g.graph.current,id)};
tick();clear();go('hall');tick(g.chest);go('battle2');clear();go('bossRest');go('battle3');
const boss=g.enemies.find(e=>e.kind==='boss');assert(boss);g.enemies=[boss];g.terrain=null;g.hazards=[];g.walls=[];
Object.assign(boss,{x:460,y:115,cd:.75,frozen:0,pattern:3,recovery:0,stagger:0});delete boss.telegraph;
Object.assign(p,{x:480,y:340,inv:0});
const checkpoint=makeRunCheckpoint(g,p.profile,'disposable-moon-collapse');assert(checkpoint);
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/tmp/chromium',headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--no-zygote','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const ctx=await browser.newContext({viewport,deviceScaleFactor:1,hasTouch:!!process.env.PORTRAIT,serviceWorkers:'block'});const page=await ctx.newPage();
const errors=[],missing=[],frames=[],traces=[];page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400&&r.url().includes('/art/'))missing.push(r.url())});
try{
 await page.addInitScript(({key,checkpoint,profile})=>{localStorage.setItem(key,checkpoint);localStorage.setItem('forest-mvp2-profile-warrior',JSON.stringify(profile));localStorage.setItem('forest-control-settings-v1',JSON.stringify({attackMode:'auto',joystick:'floating',autoAttack:false}));Math.random=()=>.51;},{key:RUN_CHECKPOINT_KEY,checkpoint,profile:p.profile});
 await page.goto(process.env.TEST_URL||'http://127.0.0.1:4198/',{waitUntil:'domcontentloaded'});
 await page.locator('#resumeTitle').waitFor({state:'visible'});
 let first=false,second=false;
 if(process.env.FRAME_STEP){
  // Control browser time rather than altering game timers. Each captured frame
  // is the actual Phaser renderer after one fixed virtual-clock interval.
  await page.clock.install({time:new Date()});
  await page.clock.pauseAt(new Date(Date.now()+100));
  await page.locator('#resumeTitle').click({force:true,timeout:10000});
  const start=Date.now();
  for(let i=0;i<175;i++){
   await page.clock.runFor(50);
   const s=await page.evaluate(key=>{try{const s=JSON.parse(JSON.parse(localStorage.getItem(key)).payload).state;return {time:s.time,hp:s.players[0].hp,pattern:s.enemies.find(e=>e.kind==='boss')?.telegraph?.pattern,fx:s.fx.filter(f=>f.kind==='enemy').map(f=>({pattern:f.pattern,remaining:f.ttl})),phase:s.phase}}catch{return null}},RUN_CHECKPOINT_KEY);
   if(i<60)continue;
   const path=out+'/'+String(frames.length).padStart(5,'0')+'.jpg';await page.screenshot({path,type:'jpeg',quality:92,timeout:20000});frames.push({path,ts:i*.05});
   if(s){traces.push({...s,frame:frames.length-1,elapsed:i*.05});if(s.pattern===MOON_PATTERNS[3]||s.fx.some(f=>f.pattern===MOON_PATTERNS[3]))first=true;if(s.pattern===MOON_COLLAPSE_RETURN||s.fx.some(f=>f.pattern===MOON_COLLAPSE_RETURN))second=true;if(i%5===0)console.log(JSON.stringify(traces.at(-1)));}
   if(i>143&&first&&second)break;
  }
 }else{
 const cdp=await page.context().newCDPSession(page);
 cdp.on('Page.screencastFrame',f=>{cdp.send('Page.screencastFrameAck',{sessionId:f.sessionId}).catch(()=>{});const path=out+'/'+String(frames.length).padStart(5,'0')+'.jpg';writeFileSync(path,Buffer.from(f.data,'base64'));frames.push({path,ts:f.metadata.timestamp??Date.now()/1000});});
 await cdp.send('Page.startScreencast',{format:'jpeg',quality:88,maxWidth:viewport.width,maxHeight:viewport.height,everyNthFrame:1});
 await page.locator('#resumeTitle').click();await page.locator('#ready').waitFor({state:'hidden'});await page.locator('#canvas canvas').waitFor({state:'visible'});
 let last='';const start=Date.now();let after=0;
 for(let i=0;i<160;i++){
  await page.waitForTimeout(110);
  const s=await page.evaluate(key=>{try{const s=JSON.parse(JSON.parse(localStorage.getItem(key)).payload).state;return {time:s.time,hp:s.players[0].hp,pattern:s.enemies.find(e=>e.kind==='boss')?.telegraph?.pattern,fx:s.fx.filter(f=>f.kind==='enemy').map(f=>({pattern:f.pattern,remaining:f.ttl})),phase:s.phase}}catch{return null}},RUN_CHECKPOINT_KEY);
  if(!s)continue;
  if(JSON.stringify(s)!==last){traces.push({...s,frame:frames.length-1,elapsed:(Date.now()-start)/1000});last=JSON.stringify(s);console.log(JSON.stringify(traces.at(-1)));}
  if(s.pattern===MOON_PATTERNS[3]||s.fx.some(f=>f.pattern===MOON_PATTERNS[3]))first=true;
  if(s.pattern===MOON_COLLAPSE_RETURN||s.fx.some(f=>f.pattern===MOON_COLLAPSE_RETURN))second=true;
  if(second&&!after)after=Date.now();
  if(after&&Date.now()-after>8000)break;
 }
 await cdp.send('Page.stopScreencast');
 }
 assert(first&&second,'both engine phases observed');assert(frames.length>18);assert.deepEqual(errors,[]);assert.deepEqual(missing,[]);
 const concat=frames.map((f,i)=>"file '"+f.path+"'\nduration "+Math.max(.025,Math.min(.5,(frames[i+1]?.ts??f.ts+.05)-f.ts)).toFixed(4)).join('\n')+"\nfile '"+frames.at(-1).path+"'\n";
 writeFileSync(out+'/frames.txt',concat);writeFileSync(out+'/trace.json',JSON.stringify({viewport,frames:frames.length,traces,errors,missing},null,2));console.log('actual game frames',frames.length);
}finally{await browser.close();}
