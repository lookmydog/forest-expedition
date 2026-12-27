import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {createGame,addPlayer,step,stages} from '../src/engine.mjs';
import {makeRunCheckpoint,RUN_CHECKPOINT_KEY} from '../src/run-checkpoint.mjs';
const {chromium}=await import(pathToFileURL(process.env.PLAYWRIGHT_MODULE));
const g=createGame('temple',false,true,()=>.15,{advanced:true,difficulty:'normal',graph:true,combatFocus:true});
const p=addPlayer(g,'solo','warrior',{level:44,clears:Object.fromEntries(stages.map(s=>[s.id,1]))});step(g,.05);g.walls=[];g.terrain=null;g.hazards=[];
const one=g.enemies[0];Object.assign(p,{x:435,y:380,facing:-Math.PI/2,inv:0});
g.enemies=[{...one,id:'near',x:435,y:280,hp:1000,maxHp:1000,cd:999,frozen:999},{...one,id:'far',x:465,y:260,hp:1000,maxHp:1000,cd:999,frozen:999}];
const checkpoint=makeRunCheckpoint(g,p.profile,'disposable-warrior-range');
const browser=await chromium.launch({executablePath:process.env.CHROMIUM,headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--no-zygote','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{const ctx=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,hasTouch:true,serviceWorkers:'block'}),page=await ctx.newPage();
await page.addInitScript(({key,checkpoint,profile})=>{localStorage.setItem(key,checkpoint);localStorage.setItem('forest-mvp2-profile-warrior',JSON.stringify(profile));localStorage.setItem('forest-control-settings-v1',JSON.stringify({attackMode:'auto',joystick:'floating',autoAttack:false}));let seed=123;Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)},{key:RUN_CHECKPOINT_KEY,checkpoint,profile:p.profile});
await page.goto(process.env.TEST_URL);await page.locator('#resumeTitle').waitFor({state:'visible'});await page.clock.install({time:new Date('2026-12-27T10:00:00Z')});await page.clock.pauseAt(new Date('2026-12-27T10:00:30Z'));await page.locator('#resumeTitle').click({force:true});await page.clock.runFor(4300);
await page.keyboard.press('Space');await page.clock.runFor(90);await page.screenshot({path:process.env.RECORD_DIR+'/戰士普攻實際範圍.png'});await page.clock.runFor(1100);
const result=await page.evaluate(key=>{const s=JSON.parse(JSON.parse(localStorage.getItem(key)).payload).state;return s.enemies.map(e=>({id:e.id,hp:e.hp}));},RUN_CHECKPOINT_KEY);console.log(result);assert(result.find(e=>e.id==='near').hp<1000);assert.equal(result.find(e=>e.id==='far').hp,1000);
}finally{await browser.close();}
