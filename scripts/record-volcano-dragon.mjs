// Capture the three new attacks from a disposable story run using the real
// engine and renderer. Begin in the final room at fixed positions, not a saved player profile.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {mkdirSync,writeFileSync} from 'node:fs';
import {createGame,addPlayer,step,setInput,stages} from '../src/engine.mjs';
import {makeRunCheckpoint,RUN_CHECKPOINT_KEY} from '../src/run-checkpoint.mjs';
import {DRAGON_PATTERNS} from '../src/volcano-dragon.mjs';
const {chromium}=await import(pathToFileURL(process.env.PLAYWRIGHT_MODULE));
const out=process.env.RECORD_DIR||'/tmp/dragon-record';mkdirSync(out,{recursive:true});
const viewport={width:390,height:844};
const g=createGame('volcano',false,true,()=>.15,{advanced:true,difficulty:'normal',graph:true,combatFocus:true});
const profile={level:60,clears:Object.fromEntries(stages.map(s=>[s.id,1]))};
const p=addPlayer(g,'solo','archer',profile);
const tick=at=>{if(at)Object.assign(p,{x:at.x,y:at.y});setInput(g,p.id,{});step(g,.05);};
const clear=()=>{for(const e of g.enemies)e.hp=0;tick();assert.equal(g.phase,'passage');};
const go=id=>{const gate=g.graph.gates.find(q=>q.to===id);assert(gate);tick(gate);assert.equal(g.graph.current,id);};
tick();clear();go('hall');tick(g.chest);go('battle2');clear();go('bossRest');go('battle3');
const boss=g.enemies.find(e=>e.kind==='boss');assert(boss);g.enemies=[boss];g.terrain=null;g.hazards=[];g.walls=[];
Object.assign(boss,{x:380,y:260,cd:2.3,frozen:0,pattern:0,recovery:0,stagger:0,phase2:true,hp:Math.floor(boss.maxHp*.49)});delete boss.telegraph;
Object.assign(p,{x:540,y:330,inv:0});
const checkpoint=makeRunCheckpoint(g,p.profile,'disposable-volcano-dragon');assert(checkpoint);
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/tmp/chromium',headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--no-zygote','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const ctx=await browser.newContext({viewport,deviceScaleFactor:1,hasTouch:true,serviceWorkers:'block'});const page=await ctx.newPage();
const errors=[],missing=[],frames=[],traces=[],saw=new Set();page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400&&r.url().includes('/art/'))missing.push(r.url())});
try{
 await page.addInitScript(({key,checkpoint,profile})=>{localStorage.setItem(key,checkpoint);localStorage.setItem('forest-mvp2-profile-archer',JSON.stringify(profile));localStorage.setItem('forest-control-settings-v1',JSON.stringify({attackMode:'auto',joystick:'floating',autoAttack:false}));Math.random=()=>.51;},{key:RUN_CHECKPOINT_KEY,checkpoint,profile:p.profile});
 await page.goto(process.env.TEST_URL||'http://127.0.0.1:4198/',{waitUntil:'domcontentloaded'});
 await page.locator('#resumeTitle').waitFor({state:'visible'});await page.clock.install({time:new Date('2026-12-27T10:00:00Z')});await page.clock.pauseAt(new Date('2026-12-27T10:00:30Z'));await page.locator('#resumeTitle').click({force:true,timeout:10000});
 let landed=false;let after=0,moved=-1;
 for(let i=0;i<320;i++){
  await page.clock.runFor(50);
  const s=await page.evaluate(key=>{try{const s=JSON.parse(JSON.parse(localStorage.getItem(key)).payload).state,e=s.enemies.find(e=>e.kind==='boss');return {time:s.time,hp:s.players[0].hp,pattern:e?.telegraph?.pattern,shot:e?.telegraph?.shot,recovery:e?.recovery,opening:e?.dragonOpening,fx:s.fx.filter(f=>f.kind==='enemy').map(f=>f.pattern),hazards:s.hazards.map(h=>h.kind),phase:s.phase}}catch{return null}},RUN_CHECKPOINT_KEY);
  if(!s||s.time<1.8)continue;
  if(s.pattern===DRAGON_PATTERNS[0]&&s.shot===2&&moved<0){moved=i;await page.keyboard.down('ArrowDown');}
  if(moved>=0&&i===moved+6)await page.keyboard.up('ArrowDown');
  if(s.pattern)saw.add(s.pattern);for(const f of s.fx)saw.add(f);
  if(s.opening){landed=true;after++;}
  const path=out+'/'+String(frames.length).padStart(5,'0')+'.jpg';await page.screenshot({path,type:'jpeg',quality:92,timeout:20000});frames.push({path,ts:i*.05});
  traces.push({...s,frame:frames.length-1});if(i%8===0)console.log(JSON.stringify(traces.at(-1)));
  if(landed&&after>=15)break;
 }
 assert(DRAGON_PATTERNS.every(x=>saw.has(x))&&landed,'all three attacks and opening observed');assert.deepEqual(errors,[]);assert.deepEqual(missing,[]);
 const concat=frames.map((f,i)=>"file '"+f.path+"'\nduration "+Math.max(.025,Math.min(.5,(frames[i+1]?.ts??f.ts+.05)-f.ts)).toFixed(4)).join('\n')+"\nfile '"+frames.at(-1).path+"'\n";
 writeFileSync(out+'/frames.txt',concat);writeFileSync(out+'/trace.json',JSON.stringify({viewport,frames:frames.length,traces,errors,missing},null,2));console.log('actual game frames',frames.length);
}finally{await browser.close();}
