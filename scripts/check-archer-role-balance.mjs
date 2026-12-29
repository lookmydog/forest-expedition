// Real game UI inputs via disposable checkpoints (not a physical iPhone).
import assert from 'node:assert/strict';
import {createGame,addPlayer,step,freshProfile,stages} from '../src/engine.mjs';
import {makeRunCheckpoint,RUN_CHECKPOINT_KEY} from '../src/run-checkpoint.mjs';
import {mkdirSync,writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
const {chromium}=await import(pathToFileURL(process.env.PLAYWRIGHT_MODULE));
const out=(process.env.RECORD_DIR||'/tmp/archer-role-capture')+'/',results=[];mkdirSync(out,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM,headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--no-zygote','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{for(const [mode,mobile] of [['normal',true],['charge1',true],['charge2',true],['charge2',false],['opening',false]]){
 const profile={...freshProfile(),level:60,points:52,talents:{a_aim:3,a_crit:2,a_pierce:2},classKitJob:'archer',classLoadout:['snipe','eagleFocus','triple','rain'],clears:Object.fromEntries(stages.flatMap(s=>[[s.id,1]]))};
 const g=createGame('forest',false,true,()=>.15,{advanced:true,difficulty:'normal',graph:true,combatFocus:true}),p=addPlayer(g,'solo','archer',profile);
 step(g,.05);g.walls=[];g.terrain=null;g.hazards=[];Object.assign(p,{x:360,y:352,facing:0,inv:0});
 const e=g.enemies[0];g.enemies=(mode==='opening'?[680,730]:[420,470,520,570,620]).map((x,i)=>({...e,id:'target'+i,x,y:352,hp:10000,maxHp:10000,kind:mode==='opening'&&i===0?'boss':'slime',cd:999,frozen:999,trainingDummy:mode!=='charge1',recovery:mode==='opening'&&i===0?10:0}));const cp=makeRunCheckpoint(g,p.profile,'disposable-archer-role');
 const context=await browser.newContext({viewport:mobile?{width:390,height:844}:{width:1114,height:785},deviceScaleFactor:mobile?2:1,hasTouch:mobile,isMobile:mobile,serviceWorkers:'block'}),page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(String(e)));page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url());});
 await page.addInitScript(({key,cp,profile})=>{localStorage.setItem(key,cp);localStorage.setItem('forest-mvp2-profile-archer',JSON.stringify(profile));localStorage.setItem('forest-control-settings-v1',JSON.stringify({attackMode:'direction',joystick:'floating',autoAttack:false,warriorHold:'charge',showBasicRange:false}));let seed=123;Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);},{key:RUN_CHECKPOINT_KEY,cp,profile:p.profile});
 await page.goto(process.env.TEST_URL||'http://127.0.0.1:4188/');await page.locator('#resumeTitle').waitFor({state:'visible'});await page.clock.install({time:new Date('2026-12-29T10:40:00Z')});await page.clock.pauseAt(new Date('2026-12-29T10:40:30Z'));await page.locator('#resumeTitle').click({force:true});await page.clock.runFor(4300);
 if(mode==='opening'){const b=page.locator('[data-action=skill]');assert((await b.innerText()).includes('精準狙擊')||(await b.getAttribute('aria-label'))?.includes('精準狙擊'));await page.keyboard.press('KeyQ');await page.clock.runFor(130);await page.screenshot({path:out+'opening.jpg',type:'jpeg',quality:92});}
 else{
  const btn=page.locator('[data-action=attack]'),box=await btn.boundingBox();let cdp;
  if(mobile){cdp=await context.newCDPSession(page);await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:box.x+box.width/2,y:box.y+box.height/2}]});}else await page.keyboard.down('Space');
  await page.clock.runFor(mode==='normal'?120:mode==='charge1'?1120:2150);
  if(mode!=='normal')assert.equal(await btn.getAttribute('data-charge-tier'),mode==='charge1'?'1':'2');
  if(mobile)await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});else await page.keyboard.up('Space');
  for(let i=0;i<6;i++){await page.clock.runFor(65);await page.screenshot({path:out+(mobile?'mobile':'desktop')+'-'+mode+'-'+i+'.jpg',type:'jpeg',quality:92});}
 }
 await page.clock.runFor(700);await page.evaluate(()=>window.dispatchEvent(new Event('pagehide')));
 const state=await page.evaluate(key=>JSON.parse(JSON.parse(localStorage.getItem(key)).payload).state,RUN_CHECKPOINT_KEY),hits=state.enemies.map(e=>10000-e.hp);assert(hits[0]>0);
 if(mode==='normal'){assert(hits[1]>0&&hits[2]>0);assert.deepEqual(hits.slice(3),[0,0]);}
 if(mode==='charge1'){assert.deepEqual(hits.slice(1),[0,0,0,0]);}
 if(mode==='charge2'){assert(hits.slice(0,4).every(n=>n>0));assert.equal(hits[4],0);}
 if(mode==='opening')assert.equal(hits[1],0);
 assert.equal(errors.length,0,errors.join('\n'));console.log(mode,mobile,hits,errors);results.push({mode,mobile,hits,errors});await context.close();
}}finally{await browser.close();writeFileSync(out+'results.json',JSON.stringify(results,null,2));}
