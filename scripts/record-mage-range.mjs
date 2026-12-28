import assert from 'node:assert/strict';
import {mkdirSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {createGame,addPlayer,step,setInput,stages,freshProfile,skillCatalog} from '../src/engine.mjs';
import {evolutions} from '../src/builds.mjs';
import {makeRunCheckpoint,RUN_CHECKPOINT_KEY} from '../src/run-checkpoint.mjs';
const {chromium}=await import(pathToFileURL(process.env.PLAYWRIGHT_MODULE));
const out=process.env.RECORD_DIR;mkdirSync(out,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM,headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--no-zygote','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const pr0=()=>({...freshProfile(),level:60,points:59,clears:Object.fromEntries(stages.flatMap(s=>['normal','hard','nightmare','abyss'].map(d=>[d==='normal'?s.id:s.id+':'+d,1]))),evolutions:Array(8).fill('')});
async function open(g,p,url,viewport,owner){
 const cp=makeRunCheckpoint(g,p.profile,owner);assert(cp);
 const ctx=await browser.newContext({viewport,deviceScaleFactor:1,hasTouch:viewport.width<500,serviceWorkers:'block'}),page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(String(e)));
 await page.addInitScript(({key,cp,profile})=>{localStorage.setItem(key,cp);localStorage.setItem('forest-mvp2-profile-mage',JSON.stringify(profile));localStorage.setItem('forest-control-settings-v1',JSON.stringify({attackMode:'auto',joystick:'floating',autoAttack:false}));let seed=123;Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)},{key:RUN_CHECKPOINT_KEY,cp,profile:p.profile});
 await page.goto(url);await page.locator('#resumeTitle').waitFor({state:'visible'});await page.clock.install({time:new Date('2026-12-28T05:00:00Z')});await page.clock.pauseAt(new Date('2026-12-28T05:00:30Z'));await page.locator('#resumeTitle').click({force:true});await page.clock.runFor(4300);
 return {ctx,page,errors};
}
function clearedMap(){
 const g=createGame('volcano',false,true,()=>.25,{advanced:true,difficulty:'hard',graph:true,combatFocus:true}),p=addPlayer(g,'solo','mage',pr0());
 step(g,.05);
 function clear(){if(g.phase==='playing'){g.enemies.forEach(e=>e.hp=0);step(g,.05);assert.equal(g.phase,'passage');}}
 clear();
 for(const id of Object.keys(g.graph.nodes).slice(1)){const gate=g.graph.gates.find(q=>q.to===id);assert(gate,id);Object.assign(p,{x:gate.x,y:gate.y});setInput(g,p.id,{});step(g,.05);assert.equal(g.graph.current,id);clear();}
 assert(g.portal?.kind==='victory');Object.assign(p,{x:520,y:240,facing:-Math.PI/2});return {g,p};
}
try{
 if(process.env.BASELINE_URL||process.env.MAP_ONLY){
  for(const [label,url] of [['before',process.env.BASELINE_URL],['after',process.env.TEST_URL]]){if(!url)continue;
   const {g,p}=clearedMap(),{ctx,page,errors}=await open(g,p,url,{width:1114,height:785},'edge-map-'+label);
   await page.screenshot({path:out+'/portal-'+label+'.png'});const s=await page.evaluate(key=>JSON.parse(JSON.parse(localStorage.getItem(key)).payload).state,RUN_CHECKPOINT_KEY);assert.equal(s.portal.kind,'victory');console.log(label,s.portal,errors);assert.equal(errors.length,0);await ctx.close();
  }
 }
 if(!process.env.MAP_ONLY){
 const cat=skillCatalog('mage'),cases=[[-1,null,290],[0,1,155],[1,0,160],[2,0,145],[3,1,80],[4,0,285],[5,0,160],[6,0,160],[7,0,230]];
 for(const [i,evo,d] of cases.filter(c=>process.env.MAGE_ONLY===undefined||process.env.MAGE_ONLY.split(",").map(Number).includes(c[0]))){
  const kind=i<0?'attack':cat[i].kind,pr=pr0();if(evo!==null)pr.evolutions[i]=evolutions.mage[i][evo].id;
  if(i>=0){pr.classKitJob='mage';pr.classLoadout=[kind,...cat.filter(s=>s.kind!==kind).map(s=>s.kind)].slice(0,4);}
  const g=createGame('forest',false,true,()=>.15,{advanced:true,difficulty:'normal',graph:true,combatFocus:true}),p=addPlayer(g,'solo','mage',pr);step(g,.05);g.walls=[];g.terrain=null;g.hazards=[];Object.assign(p,{x:435,y:420,facing:-Math.PI/2,inv:0});
  const one=g.enemies[0];g.enemies=[{...one,id:'near',x:435,y:420-d,hp:10000,maxHp:10000,cd:999,frozen:999}];
  const {ctx,page,errors}=await open(g,p,process.env.TEST_URL,{width:390,height:844},'mage-range-'+kind);
  await page.keyboard.press(i<0?'Space':'q');
  await page.clock.runFor(Number(process.env.SCREEN_MS)||(kind==='attack'?260:kind==='fire'?515:100));
  await page.screenshot({path:out+'/'+String(i+1).padStart(2,'0')+'-'+kind+'.png'});
  if(kind==='attack'){await page.clock.runFor(100);await page.screenshot({path:out+'/00-attack-flight2.png'});}
  await page.clock.runFor(1250);
  const s=await page.evaluate(key=>JSON.parse(JSON.parse(localStorage.getItem(key)).payload).state,RUN_CHECKPOINT_KEY);
  const result={hp:s.enemies.find(e=>e.id==='near')?.hp,player:s.players[0].hp,mp:s.players[0].mp,shield:s.players[0].shield,zones:s.players[0].kitZones,position:[s.players[0].x,s.players[0].y]};
  console.log(kind,result);assert.equal(errors.length,0,errors.join('\n'));if(kind==='starShift')assert(result.position[1]<420);else assert(result.hp<10000,kind+' did not hit');await ctx.close();
 }
 }
}finally{await browser.close();}
