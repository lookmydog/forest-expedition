import assert from 'node:assert/strict';
import {mkdirSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {createGame,addPlayer,step,freshProfile,stages} from '../src/engine.mjs';
import {makeRunCheckpoint,RUN_CHECKPOINT_KEY} from '../src/run-checkpoint.mjs';
const {chromium}=await import(pathToFileURL(process.env.PLAYWRIGHT_MODULE));
const out=process.env.RECORD_DIR||'/tmp/desktop-aim';mkdirSync(out,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM,headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--no-zygote','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const cases=[{width:1366,height:768,mode:'auto',dpr:1},{width:1060,height:700,mode:'direction',dpr:1.25},{width:800,height:600,mode:'auto',dpr:2},{width:430,height:850,mode:'direction',dpr:1}];
try{
 for(const {width,height,mode,dpr} of cases){
  const pr={...freshProfile(),level:60,points:59,classKitJob:'mage',classLoadout:['iceWall','fire','ice','lightning'],clears:Object.fromEntries(stages.map(s=>[s.id,1]))};
  const g=createGame('forest',false,true,()=>.15,{advanced:true,difficulty:'normal',graph:true,combatFocus:true}),p=addPlayer(g,'solo','mage',pr);
  step(g,.05);g.walls=[];g.terrain=null;g.hazards=[];Object.assign(p,{x:650,y:430,facing:-Math.PI/2,inv:0});
  const e=g.enemies[0];g.enemies=[{...e,id:'target',x:570,y:260,hp:10000,maxHp:10000,cd:999,frozen:999}];
  const cp=makeRunCheckpoint(g,p.profile,'desktop-aim');assert(cp);
  const ctx=await browser.newContext({viewport:{width,height},deviceScaleFactor:dpr,hasTouch:false,serviceWorkers:'block'}),page=await ctx.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(String(e)));
  await page.addInitScript(({key,cp,profile,mode})=>{localStorage.setItem(key,cp);localStorage.setItem('forest-mvp2-profile-mage',JSON.stringify(profile));localStorage.setItem('forest-control-settings-v1',JSON.stringify({attackMode:mode,joystick:'floating',autoAttack:false}));},{key:RUN_CHECKPOINT_KEY,cp,profile:p.profile,mode});
  await page.goto(process.env.TEST_URL);await page.locator('#resumeTitle').waitFor({state:'visible'});
  await page.clock.install({time:new Date('2026-12-28T06:00:00Z')});await page.clock.pauseAt(new Date('2026-12-28T06:00:30Z'));await page.locator('#resumeTitle').click({force:true});await page.clock.runFor(4300);
  const r=await page.locator('#canvas canvas').boundingBox(),b=await page.locator('[data-action=skill]').boundingBox(),compact=width<=650&&height>width;
  assert(r&&b);const gameWidth=compact?480:960,scroll=compact?410:0;
  // Same world position under the cursor across differently sized canvases.
  const target={x:570,y:260},client={x:r.x+(target.x-scroll)/gameWidth*r.width,y:r.y+target.y/640*r.height};
  await page.mouse.move(b.x+b.width/2,b.y+b.height/2);await page.mouse.down();
  await page.mouse.move(client.x,client.y,{steps:6});await page.clock.runFor(60);await page.screenshot({path:out+'/'+width+'-aim.png'});
  await page.mouse.up();await page.clock.runFor(900);
  // Force a checkpoint, without completing the run or editing any live save.
  await page.evaluate(()=>window.dispatchEvent(new Event('pagehide')));
  const s=await page.evaluate(key=>JSON.parse(JSON.parse(localStorage.getItem(key)).payload).state,RUN_CHECKPOINT_KEY);
  const z=s.players[0].kitZones.find(z=>z.kind==='iceWall');assert(z,JSON.stringify({r,b,client,p:s.players[0],errors}));
  const error=Math.hypot(z.x-target.x,z.y-target.y);
  console.log({width,height,mode,dpr,rect:r,client,actual:{x:z.x,y:z.y},error,targetHP:s.enemies[0].hp});
  assert(error<3,'cursor/actual impact discrepancy '+error);assert(s.enemies[0].hp<10000);assert.equal(errors.length,0,errors.join('\n'));
  await ctx.close();
 }
}finally{await browser.close();}
