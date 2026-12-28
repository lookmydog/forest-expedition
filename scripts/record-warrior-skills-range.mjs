import assert from 'node:assert/strict';
import {mkdirSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {createGame,addPlayer,step,stages,freshProfile,skillCatalog} from '../src/engine.mjs';
import {evolutions} from '../src/builds.mjs';
import {makeRunCheckpoint,RUN_CHECKPOINT_KEY} from '../src/run-checkpoint.mjs';
const {chromium}=await import(pathToFileURL(process.env.PLAYWRIGHT_MODULE));
const out=process.env.RECORD_DIR;mkdirSync(out,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM,headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--no-zygote','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const cat=skillCatalog('warrior'),cases=[[-1,null,100],[0,0,170],[1,0,180],[2,0,160],[3,1,79],[4,1,95],[5,0,115],[6,0,125],[7,0,100]];
try{
 for(const [i,evo,d] of cases.filter(c=>process.env.WARRIOR_ONLY===undefined||Number(process.env.WARRIOR_ONLY)===c[0])){
  const kind=i<0?'attack':cat[i].kind,pr={...freshProfile(),level:60,points:59,clears:Object.fromEntries(stages.map(s=>[s.id,1])),evolutions:Array(8).fill('')};
  if(evo!==null)pr.evolutions[i]=evolutions.warrior[i][evo].id;
  if(i>=0)pr.warriorLoadout=[kind,...cat.filter(s=>s.kind!==kind).map(s=>s.kind)].slice(0,4);
  const g=createGame('forest',false,true,()=>.15,{advanced:true,difficulty:'normal',graph:true,combatFocus:true}),p=addPlayer(g,'solo','warrior',pr);step(g,.05);g.walls=[];g.terrain=null;g.hazards=[];Object.assign(p,{x:435,y:360,facing:-Math.PI/2,inv:0});
  const one=g.enemies[0];g.enemies=[{...one,id:'near',x:435,y:360-d,hp:10000,maxHp:10000,cd:999,frozen:999}];
  const checkpoint=makeRunCheckpoint(g,p.profile,'disposable-warrior-range-'+kind);assert(checkpoint);
  const ctx=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,hasTouch:true,serviceWorkers:'block'}),page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(String(e)));
  await page.addInitScript(({key,checkpoint,profile})=>{localStorage.setItem(key,checkpoint);localStorage.setItem('forest-mvp2-profile-warrior',JSON.stringify(profile));localStorage.setItem('forest-control-settings-v1',JSON.stringify({attackMode:'auto',joystick:'floating',autoAttack:false}));let seed=123;Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)},{key:RUN_CHECKPOINT_KEY,checkpoint,profile:p.profile});
  await page.goto(process.env.TEST_URL);await page.locator('#resumeTitle').waitFor({state:'visible'});await page.clock.install({time:new Date('2026-12-28T05:00:00Z')});await page.clock.pauseAt(new Date('2026-12-28T05:00:30Z'));await page.locator('#resumeTitle').click({force:true});await page.clock.runFor(4300);
  await page.keyboard.press(i<0?'Space':'q');await page.clock.runFor(kind==='charge'?530:100);await page.screenshot({path:out+'/'+String(i+1).padStart(2,'0')+'-'+kind+'.png'});await page.clock.runFor(1100);
  const result=await page.evaluate(key=>{const s=JSON.parse(JSON.parse(localStorage.getItem(key)).payload).state;return {hp:s.enemies.find(e=>e.id==='near')?.hp,player:s.players[0].hp,remaining:s.players[0].mp,shield:s.players[0].shield,rally:s.players[0].warriorRally};},RUN_CHECKPOINT_KEY);
  console.log(kind,result);assert.equal(errors.length,0,errors.join('\n'));if(kind==='warriorRally')assert(result.rally);else assert(result.hp<10000,kind+' did not hit');
  await ctx.close();
 }
}finally{await browser.close();}
