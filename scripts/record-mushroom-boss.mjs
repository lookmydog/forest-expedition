// Real game renderer, disposable checkpoint. No simulated art or user save.
import {pathToFileURL} from 'node:url';
import {mkdirSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {createGame,addPlayer,step,stages} from '../src/engine.mjs';
import {makeRunCheckpoint,RUN_CHECKPOINT_KEY} from '../src/run-checkpoint.mjs';
import {MUSHROOM_POISON,MUSHROOM_JUMP,MUSHROOM_SPLIT} from '../src/mushroom-boss.mjs';
const {chromium}=await import(pathToFileURL(process.env.PLAYWRIGHT_MODULE));
const viewer={width:960,height:720};
const recordDir=process.env.RECORD_DIR||'/tmp/mushroom-record';mkdirSync(recordDir,{recursive:true});
const g=createGame('marsh',false,true,()=>.15,{advanced:true,difficulty:'normal'});g.totalWaves=1;
const profile={level:60,clears:Object.fromEntries(stages.map(s=>[s.id,1]))};
const p=addPlayer(g,'solo','warrior',profile);step(g,.05);
const boss=g.enemies.find(e=>e.kind==='boss');assert(boss);g.enemies=[boss];g.terrain=null;g.hazards=[];g.walls=[];g.wave=3;g.totalWaves=3;
// Start near end of the original boss's health bar; battle player attacks
// produce the actual split event. Do not alter timers or graphics.
Object.assign(boss,{x:480,y:245,cd:1.1,frozen:0,pattern:0,recovery:0,stagger:0,hp:35,phase2:true});
Object.assign(p,{x:480,y:395,inv:0});
const checkpoint=makeRunCheckpoint(g,p.profile,'disposable-mushroom-video');assert(checkpoint);
const browser=await chromium.launch({executablePath:process.env.CHROMIUM,headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--no-zygote','--single-process','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:viewer,deviceScaleFactor:1});
const errors=[];page.on('pageerror',e=>errors.push(e.message));const frames=[],traces=[];
try{
 await page.goto(process.env.TEST_URL||'http://127.0.0.1:4192/');
 await page.evaluate(({key,checkpoint,profile})=>{localStorage.setItem(key,checkpoint);localStorage.setItem('forest-mvp2-profile-warrior',JSON.stringify(profile));localStorage.setItem('forest-control-settings-v1',JSON.stringify({attackMode:'auto',joystick:'floating',autoAttack:false}));},{key:RUN_CHECKPOINT_KEY,checkpoint,profile:p.profile});
 await page.reload();await page.locator('#resumeTitle').click();await page.locator('#ready').waitFor({state:'hidden'});await page.locator('#canvas canvas').waitFor({state:'visible'});
 const cdp=await page.context().newCDPSession(page);
 cdp.on('Page.screencastFrame',f=>{cdp.send('Page.screencastFrameAck',{sessionId:f.sessionId}).catch(()=>{});const path=recordDir+'/'+String(frames.length).padStart(5,'0')+'.jpg';writeFileSync(path,Buffer.from(f.data,'base64'));frames.push({path,ts:f.metadata.timestamp??Date.now()/1000});});
 await cdp.send('Page.startScreencast',{format:'jpeg',quality:83,maxWidth:800,maxHeight:600,everyNthFrame:1});
 let saw=new Set(),last='',splitAt=-1,attackAfterJump=false;const start=Date.now();
 for(let i=0;i<180;i++){
  await page.waitForTimeout(190);
  const snapshot=await page.evaluate(key=>{try{const entry=JSON.parse(localStorage.getItem(key));const s=JSON.parse(entry.payload).state;return {time:s.time,bosses:s.enemies.filter(x=>x.kind==='boss').map(e=>({x:e.x,y:e.y,hp:e.hp,child:!!e.mushroomChild,pattern:e.pattern,warning:e.telegraph?.pattern??null,remaining:e.telegraph?.remaining??null})),fx:s.fx.filter(f=>f.kind==='enemy').map(f=>f.pattern),hp:s.players[0].hp,poison:s.players[0].cleansePoison,phase:s.phase};}catch{return null}},RUN_CHECKPOINT_KEY);
  if(!snapshot)continue;const state={...snapshot,elapsed:(Date.now()-start)/1000,frame:frames.length-1};if(JSON.stringify(snapshot)!==last){traces.push(state);console.log(JSON.stringify(state));last=JSON.stringify(snapshot);}
  for(const e of snapshot.bosses)if(e.warning)saw.add(e.warning);for(const type of snapshot.fx)saw.add(type);
  if(!attackAfterJump&&snapshot.fx.includes(MUSHROOM_JUMP)&&!snapshot.bosses[0]?.warning){attackAfterJump=true;await page.keyboard.press('Space');}
  if(snapshot.bosses.length===2&&snapshot.bosses.every(e=>e.child)&&splitAt<0)splitAt=Date.now();
  if(splitAt>0&&Date.now()-splitAt>3500)break;
 }
 await cdp.send('Page.stopScreencast');assert(frames.length>40,'video frames');assert([MUSHROOM_POISON,MUSHROOM_JUMP,MUSHROOM_SPLIT].every(k=>saw.has(k)),JSON.stringify([...saw]));assert(splitAt>0,'actual split completed');assert.deepEqual(errors,[]);
 const concat=frames.map((f,i)=>"file '"+f.path+"'\nduration "+Math.max(.025,Math.min(.5,(frames[i+1]?.ts??f.ts+.05)-f.ts)).toFixed(4)).join('\n')+"\nfile '"+frames.at(-1).path+"'\n";
 writeFileSync(recordDir+'/frames.txt',concat);writeFileSync(recordDir+'/trace.json',JSON.stringify({viewer,frames:frames.length,traces,errors},null,2));console.log('recorded',frames.length,'frames');
}finally{await browser.close();}
