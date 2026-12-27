// Real built game screenshots from isolated engine-created story checkpoints.
// The room transitions use the production engine. Test-only victory shortcuts
// avoid making screenshots dependent on player skill, no user save is accessed.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {mkdirSync,writeFileSync} from 'node:fs';
import {createGame,addPlayer,step,setInput,stages} from '../src/engine.mjs';
import {makeRunCheckpoint,RUN_CHECKPOINT_KEY} from '../src/run-checkpoint.mjs';
import {worldActorArt} from '../src/world-ink.mjs';
const {chromium}=await import(pathToFileURL(process.env.PLAYWRIGHT_MODULE));
const out=process.env.RECORD_DIR||'/tmp/combat-focus-visuals';
mkdirSync(out,{recursive:true});
const url=process.env.TEST_URL||'http://127.0.0.1:4198/';
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/tmp/chromium',headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--no-zygote','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']});
const profile={level:40,clears:Object.fromEntries(stages.map(s=>[s.id,1]))};
const tick=(g,p,at)=>{if(at)Object.assign(p,{x:at.x,y:at.y});setInput(g,p.id,{});step(g,.05);};
const clear=(g,p)=>{for(const e of g.enemies)e.hp=0;tick(g,p);assert.equal(g.phase,'passage');};
const go=(g,p,id)=>{const gate=g.graph.gates.find(q=>q.to===id);assert(gate);tick(g,p,gate);assert.equal(g.graph.current,id);};
function fixture(kind,stage='forest'){
 const g=createGame(stage,false,true,()=>.1,{advanced:true,difficulty:'normal',graph:true,combatFocus:true});
 const p=addPlayer(g,'solo','warrior',profile);tick(g,p);
 if(kind!=='mob'){clear(g,p);go(g,p,'hall');}
 if(kind==='pool'||kind==='boss'){tick(g,p,g.chest);go(g,p,'battle2');clear(g,p);go(g,p,'bossRest');}
 if(kind==='boss'){go(g,p,'battle3');const b=g.enemies.find(e=>e.kind==='boss');assert(b);Object.assign(p,{x:Math.max(240,Math.min(720,b.x+55)),y:Math.min(560,Math.max(440,b.y+130))});}
 if(kind==='mob')Object.assign(p,{x:480,y:440});
 if(kind==='chest'||kind==='pool'){Object.assign(p,{x:480,y:410,hp:Math.ceil(p.maxHp*.42),mp:Math.ceil(p.maxMp*.55)});}
 assert(g.combatFocus&&g.graph.runeObjects.length===0&&!g.discovery&&!g.rescue);
 return {checkpoint:makeRunCheckpoint(g,p.profile,'focus-review-'+kind+'-'+stage),profile:p.profile,expected:{kind,stage,room:g.room.name,hero:worldActorArt(p,stage,null).size,actors:g.enemies.map(e=>({kind:e.kind,size:worldActorArt(e,stage,null)?.size}))}};
}
const errors=[],bad=[],results=[];
try{
 const rooms=process.env.LATE_BOSSES==='1'?stages.slice(4).map(s=>['boss',s.id]):[['mob','forest'],['chest','forest'],['pool','forest'],['boss','forest'],['boss','marsh'],['boss','ruins'],['boss','temple']];
 for(const [kind,stage] of rooms){
  const f=fixture(kind,stage);assert(f.checkpoint);
  const ctx=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true,serviceWorkers:'block'}),page=await ctx.newPage();page.setDefaultTimeout(90000);
  page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400&&r.url().includes('/art/'))bad.push(r.url());});
  await page.addInitScript(({key,checkpoint,profile})=>{localStorage.setItem(key,checkpoint);localStorage.setItem('forest-mvp2-profile-warrior',JSON.stringify(profile));localStorage.setItem('forest-control-settings-v1',JSON.stringify({attackMode:'auto',joystick:'floating',autoAttack:false}));},{key:RUN_CHECKPOINT_KEY,...f});
  await page.goto(url,{waitUntil:'domcontentloaded'});await page.locator('#resumeTitle').waitFor({state:'visible'});await page.locator('#resumeTitle').click();await page.locator('#ready').waitFor({state:'hidden'});await page.locator('#canvas canvas').waitFor({state:'visible'});
  if(kind==='chest'||kind==='pool'){
   const word=kind==='chest'?'寶箱・秘藏':'回血池';
   await page.locator('.worldPropLabel:visible').filter({hasText:word}).first().waitFor({state:'visible'});
   assert((await page.locator('.worldPropLabel:visible').allTextContents()).every(t=>!(/古籍|精靈機關|石碑|旅商|護送/.test(t))));
  }
  assert(await page.locator('#runeQuick').isHidden());assert(await page.locator('#runeInteract').isHidden());
  const name=kind==='boss'?stage+'-boss':kind;await page.screenshot({path:out+'/'+name+'.png'});
  results.push({...f.expected,file:name+'.png',canvas:await page.locator('#canvas canvas').boundingBox(),labels:await page.locator('.worldPropLabel:visible').allTextContents()});console.log(JSON.stringify(results.at(-1)));
  await ctx.close();
 }
 assert.deepEqual(errors,[]);assert.deepEqual(bad,[]);writeFileSync(out+'/trace.json',JSON.stringify({results,errors,bad},null,2));console.log('Captured '+results.length+' actual story room screenshots.');
}finally{await browser.close();}
