// Capture three attacks from a disposable story run using the real
// engine and renderer. Begin in the final room at fixed positions, not a saved player profile.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {mkdirSync,writeFileSync} from 'node:fs';
import {createGame,addPlayer,step,setInput,stages} from '../src/engine.mjs';
import {makeRunCheckpoint,RUN_CHECKPOINT_KEY} from '../src/run-checkpoint.mjs';
import {ROOT_PATTERNS} from '../src/ancient-root.mjs';
const {chromium}=await import(pathToFileURL(process.env.PLAYWRIGHT_MODULE));
const out=process.env.RECORD_DIR||'/tmp/root-record';mkdirSync(out,{recursive:true});
const viewport={width:390,height:844};
const g=createGame('roots',false,true,()=>.15,{advanced:true,difficulty:'normal',graph:true,combatFocus:true});
const profile={level:60,clears:Object.fromEntries(stages.map(s=>[s.id,1]))};
const p=addPlayer(g,'solo','warrior',profile);
const tick=at=>{if(at)Object.assign(p,{x:at.x,y:at.y});setInput(g,p.id,{});step(g,.05);};
const clear=()=>{for(const e of g.enemies)e.hp=0;tick();assert.equal(g.phase,'passage');};
const go=id=>{const gate=g.graph.gates.find(q=>q.to===id);assert(gate);tick(gate);assert.equal(g.graph.current,id);};
tick();clear();go('hall');tick(g.chest);go('battle2');clear();go('bossRest');go('battle3');
const boss=g.enemies.find(e=>e.kind==='boss');assert(boss);const cap=g.enemies.find(e=>e.kind==='root_wolf');assert(cap);g.enemies=[boss,cap];Object.assign(cap,{x:610,y:255,cd:999,walk:0});g.terrain=null;g.hazards=[];g.walls=[];
Object.assign(boss,{x:480,y:220,cd:2.3,frozen:0,pattern:0,recovery:0,stagger:0,phase2:false,hp:Math.round(boss.maxHp*.88)});delete boss.telegraph;
Object.assign(p,{x:480,y:380,inv:0});
const checkpoint=makeRunCheckpoint(g,p.profile,'disposable-ancient-root');assert(checkpoint);
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/tmp/chromium',headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--no-zygote','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const ctx=await browser.newContext({viewport,deviceScaleFactor:1,hasTouch:true,serviceWorkers:'block'});const page=await ctx.newPage();
const errors=[],missing=[],frames=[],traces=[],saw=new Set();page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400&&r.url().includes('/art/'))missing.push(r.url())});
try{
 await page.addInitScript(({key,checkpoint,profile,recordSeed})=>{localStorage.setItem(key,checkpoint);localStorage.setItem('forest-mvp2-profile-warrior',JSON.stringify(profile));localStorage.setItem('forest-control-settings-v1',JSON.stringify({attackMode:'auto',joystick:'floating',autoAttack:false}));let seed=recordSeed;Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);},{key:RUN_CHECKPOINT_KEY,checkpoint,profile:p.profile,recordSeed:Number(process.env.RECORD_SEED||123)});
 await page.goto(process.env.TEST_URL||'http://127.0.0.1:4198/',{waitUntil:'domcontentloaded'});
 await page.locator('#resumeTitle').waitFor({state:'visible'});await page.clock.install({time:new Date('2026-12-27T10:00:00Z')});await page.clock.pauseAt(new Date('2026-12-27T10:00:30Z'));await page.locator('#resumeTitle').click({force:true,timeout:10000});
 const sweepOnly=process.env.ROOT_SWEEP_ONLY==='1';let sweepDone=0,opened=0,roots=false,adds=false,pull=false,wave=false,moved=false,firstDistance=null,lastDistance=null,lastHp=null,keys=new Set();
 for(let i=0;i<340;i++){
  await page.clock.runFor(75);
  const s=await page.evaluate(key=>{try{const s=JSON.parse(JSON.parse(localStorage.getItem(key)).payload).state,e=s.enemies.find(e=>e.kind==='boss');return {time:s.time,hp:s.players[0].hp,pattern:e?.telegraph?.pattern,remaining:e?.telegraph?.remaining,rotation:e?.telegraph?.rotation??s.hazards.find(h=>h.kind==='rootFissure')?.rotation,px:s.players[0].x,py:s.players[0].y,bx:e?.x,by:e?.y,opening:e?.rootOpening,roots:s.hazards.some(h=>h.kind==='rootFissure'),sweep:s.hazards.find(h=>h.kind==='rootFissure')?.age,wave:s.hazards.some(h=>h.kind==='rootWave'),spores:s.hazards.some(h=>h.kind==='rootSpore'),adds:s.enemies.filter(e=>e.rootOwner&&e.hp>0).map(e=>({x:e.x,y:e.y,support:e.rootSupport})),fx:s.fx.filter(f=>f.kind==='enemy'||f.kind==='rootHeal').map(f=>f.pattern||f.kind),phase:s.phase}}catch{return null}},RUN_CHECKPOINT_KEY);
  if(!s||s.time<1.8)continue;
  if(s.pattern)saw.add(s.pattern);for(const f of s.fx)saw.add(f);if(s.roots)roots=true;if(s.adds.length)adds=true;if(s.wave)wave=true;
  const next=new Set();
  if(s.pattern===ROOT_PATTERNS[0]){if(!sweepOnly||s.px<570)next.add('ArrowRight');}
  else if(s.pattern===ROOT_PATTERNS[2]){pull=true;const d=Math.hypot(s.px-s.bx,s.py-s.by);if(firstDistance===null)firstDistance=lastDistance??d;if(d<firstDistance-10)moved=true;}
  else if(!s.wave&&!pull&&!s.roots){if(s.px>550)next.add('ArrowLeft');if(s.px<420)next.add('ArrowRight');if(s.py>425)next.add('ArrowUp');if(s.py<345)next.add('ArrowDown');}
  for(const k of keys)if(!next.has(k))await page.keyboard.up(k);for(const k of next)if(!keys.has(k))await page.keyboard.down(k);keys=next;
  if(s.opening){opened++;if(pull&&lastHp!==null&&s.hp<lastHp)wave=true;}lastDistance=Math.hypot(s.px-s.bx,s.py-s.by);lastHp=s.hp;
  const path=out+'/'+String(frames.length).padStart(5,'0')+'.jpg';await page.screenshot({path,type:'jpeg',quality:92,timeout:20000});frames.push({path,ts:i*.075});
  traces.push({...s,frame:frames.length-1});if(i%12===0)console.log(JSON.stringify(traces.at(-1)));
  if(sweepOnly&&roots&&!s.roots){sweepDone++;if(sweepDone>=10)break;}if(!sweepOnly&&opened>=22&&roots&&adds&&pull&&wave&&moved)break;
 }
 assert(sweepOnly?(roots&&sweepDone>=10&&saw.has(ROOT_PATTERNS[0])):(ROOT_PATTERNS.every(x=>saw.has(x))&&roots&&adds&&pull&&wave&&moved&&opened>0),'all three root attacks, summons, pull and actual opening observed');assert.deepEqual(errors,[]);assert.deepEqual(missing,[]);
 const concat=frames.map((f,i)=>"file '"+f.path+"'\nduration "+Math.max(.025,Math.min(.5,(frames[i+1]?.ts??f.ts+.05)-f.ts)).toFixed(4)).join('\n')+"\nfile '"+frames.at(-1).path+"'\n";
 writeFileSync(out+'/frames.txt',concat);writeFileSync(out+'/trace.json',JSON.stringify({viewport,frames:frames.length,traces,errors,missing},null,2));console.log('actual game frames',frames.length);
}finally{await browser.close();}
