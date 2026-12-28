import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {createGame,addPlayer,step,freshProfile,stages} from '../src/engine.mjs';
import {makeRunCheckpoint,RUN_CHECKPOINT_KEY} from '../src/run-checkpoint.mjs';
const {chromium}=await import(pathToFileURL(process.env.PLAYWRIGHT_MODULE));
const browser=await chromium.launch({executablePath:process.env.CHROMIUM,headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--no-zygote','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const cases=[{width:1060,height:700,mode:'auto',input:'key'},{width:390,height:844,mode:'auto',input:'touch'},{width:1060,height:700,mode:'direction',input:'drag'}];
try{
 for(const {width,height,mode,input} of cases){
  const pr={...freshProfile(),level:60,points:59,classKitJob:'mage',classLoadout:['starShift','fire','ice','lightning'],clears:Object.fromEntries(stages.map(s=>[s.id,1]))};
  const g=createGame('forest',false,true,()=>.15,{advanced:true,difficulty:'normal',graph:true,combatFocus:true}),p=addPlayer(g,'solo','mage',pr);
  step(g,.05);g.walls=[];g.terrain=null;g.hazards=[];Object.assign(p,{x:480,y:320,facing:0,inv:0});
  const e=g.enemies[0];g.enemies=[{...e,id:'target',x:365,y:320,hp:10000,maxHp:10000,cd:999,frozen:999}];
  const cp=makeRunCheckpoint(g,p.profile,'shift-preview');assert(cp);
  const ctx=await browser.newContext({viewport:{width,height},deviceScaleFactor:1,hasTouch:input==='touch',serviceWorkers:'block'}),page=await ctx.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(String(e)));
  await page.addInitScript(({key,cp,profile,mode})=>{localStorage.setItem(key,cp);localStorage.setItem('forest-mvp2-profile-mage',JSON.stringify(profile));localStorage.setItem('forest-control-settings-v1',JSON.stringify({attackMode:mode,joystick:'floating',autoAttack:false}));},{key:RUN_CHECKPOINT_KEY,cp,profile:p.profile,mode});
  await page.goto(process.env.TEST_URL);await page.locator('#resumeTitle').waitFor({state:'visible'});
  await page.clock.install({time:new Date('2026-12-28T07:00:00Z')});await page.clock.pauseAt(new Date('2026-12-28T07:00:30Z'));await page.locator('#resumeTitle').click({force:true});await page.clock.runFor(4300);
  const b=page.locator('[data-action=skill]'),r=await page.locator('#canvas canvas').boundingBox();
  const expected=input==='drag'?{x:480,y:210}:{x:635,y:320};
  if(input==='key')await page.keyboard.press('q');
  else if(input==='touch')await b.tap();
  else{const box=await b.boundingBox();await page.mouse.move(box.x+box.width/2,box.y+box.height/2);await page.mouse.down();await page.mouse.move(r.x+expected.x/960*r.width,r.y+expected.y/640*r.height,{steps:6});await page.clock.runFor(50);await page.mouse.up();}
  await page.clock.runFor(450);
  await page.evaluate(()=>window.dispatchEvent(new Event('pagehide')));
  const s=await page.evaluate(key=>JSON.parse(JSON.parse(localStorage.getItem(key)).payload).state,RUN_CHECKPOINT_KEY),actual=s.players[0];
  console.log({input,mode,expected,actual:{x:actual.x,y:actual.y},cooldown:actual.cooldowns.skill,enemyHP:s.enemies[0].hp});
  assert(Math.hypot(actual.x-expected.x,actual.y-expected.y)<3);assert(actual.cooldowns.skill>0);assert.equal(s.enemies[0].hp,10000);assert.equal(errors.length,0,errors.join('\n'));
  await ctx.close();
 }
}finally{await browser.close();}
