// Capture three attacks from a disposable story run using the real
// engine and renderer. Begin in the final room at fixed positions, not a saved player profile.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {mkdirSync,writeFileSync} from 'node:fs';
import {createGame,addPlayer,step,setInput,stages} from '../src/engine.mjs';
import {makeRunCheckpoint,RUN_CHECKPOINT_KEY} from '../src/run-checkpoint.mjs';
import {ROSE_PATTERNS,ROSE_RETURN,ROSE_FEATHER} from '../src/black-rose.mjs';
const {chromium}=await import(pathToFileURL(process.env.PLAYWRIGHT_MODULE));
const out=process.env.RECORD_DIR||'/tmp/rose-record';mkdirSync(out,{recursive:true});
const viewport={width:390,height:844};
const g=createGame('rose',false,true,()=>.15,{advanced:true,difficulty:'normal',graph:true,combatFocus:true});
const profile={level:60,clears:Object.fromEntries(stages.map(s=>[s.id,1]))};
const p=addPlayer(g,'solo','warrior',profile);
const tick=at=>{if(at)Object.assign(p,{x:at.x,y:at.y});setInput(g,p.id,{});step(g,.05);};
const clear=()=>{for(const e of g.enemies)e.hp=0;tick();assert.equal(g.phase,'passage');};
const go=id=>{const gate=g.graph.gates.find(q=>q.to===id);assert(gate);tick(gate);assert.equal(g.graph.current,id);};
tick();clear();go('hall');tick(g.chest);go('battle2');clear();go('bossRest');go('battle3');
const boss=g.enemies.find(e=>e.kind==='boss');assert(boss);const cap=g.enemies.find(e=>e.kind==='rose_knight');assert(cap);g.enemies=[boss,cap];Object.assign(cap,{x:610,y:255,cd:999,walk:0});g.terrain=null;g.hazards=[];g.walls=[];
Object.assign(boss,{x:480,y:220,cd:2.3,frozen:0,pattern:0,recovery:0,stagger:0,phase2:false,hp:Math.round(boss.maxHp*.88)});delete boss.telegraph;
Object.assign(p,{x:480,y:380,inv:0});
const stormOnly=process.env.ROSE_STORM_ONLY==='1',markOnly=process.env.ROSE_MARK_ONLY==='1';if(markOnly){boss.pattern=2;boss.roseCycle=2;}
 if(stormOnly){boss.hp=Math.floor(boss.maxHp*.49);tick();assert(boss.phase2&&boss.ritual);for(const e of g.enemies.filter(a=>a.ritualAnchor))e.hp=0;tick();assert(!boss.ritual);boss.cd=2.3;boss.frozen=0;boss.awakenTime=0;boss.recovery=0;g.time=0;}
 const checkpoint=makeRunCheckpoint(g,p.profile,'disposable-black-rose');assert(checkpoint);
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/tmp/chromium',headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--no-zygote','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const ctx=await browser.newContext({viewport,deviceScaleFactor:1,hasTouch:true,serviceWorkers:'block'});const page=await ctx.newPage();
const errors=[],missing=[],frames=[],traces=[],saw=new Set();page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400&&r.url().includes('/art/'))missing.push(r.url())});
try{
 await page.addInitScript(({key,checkpoint,profile,recordSeed})=>{localStorage.setItem(key,checkpoint);localStorage.setItem('forest-mvp2-profile-warrior',JSON.stringify(profile));localStorage.setItem('forest-control-settings-v1',JSON.stringify({attackMode:'auto',joystick:'floating',autoAttack:false}));let seed=recordSeed;Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);},{key:RUN_CHECKPOINT_KEY,checkpoint,profile:p.profile,recordSeed:Number(process.env.RECORD_SEED||123)});
 await page.goto(process.env.TEST_URL||'http://127.0.0.1:4198/',{waitUntil:'domcontentloaded'});
 await page.locator('#resumeTitle').waitFor({state:'visible'});await page.clock.install({time:new Date('2026-12-27T10:00:00Z')});await page.clock.pauseAt(new Date('2026-12-27T10:00:30Z'));await page.locator('#resumeTitle').click({force:true,timeout:10000});
 let primary=false,returned=false,rain=false,mark=false,burst=false,storm=false,opened=0,markMove=0,poisonSeen=false,poisonEnded=0,keys=new Set();
 for(let i=0;i<360;i++){
  await page.clock.runFor(75);
  const s=await page.evaluate(key=>{try{const s=JSON.parse(JSON.parse(localStorage.getItem(key)).payload).state,e=s.enemies.find(e=>e.kind==='boss');return {time:s.time,hp:s.players[0].hp,poison:s.players[0].cleansePoison,pool:s.hazards.find(h=>h.kind==='roseMark')?.ttl,pattern:e?.telegraph?.pattern,remaining:e?.telegraph?.remaining,locked:e?.telegraph?.locked,px:s.players[0].x,py:s.players[0].y,bx:e?.x,by:e?.y,opening:e?.roseOpening,haste:e?.roseHaste,sweeps:s.hazards.filter(h=>h.kind==='roseSweep').map(h=>h.strike),rain:s.hazards.filter(h=>h.kind==='roseRain').length,feathers:s.hazards.filter(h=>h.kind==='roseFeather').length,fx:s.fx.filter(f=>f.kind==='enemy').map(f=>f.pattern),phase:s.phase}}catch{return null}},RUN_CHECKPOINT_KEY);
  if(!s||s.time<1.8)continue;
  if(s.pattern)saw.add(s.pattern);for(const f of s.fx)saw.add(f);
  if(s.pattern===ROSE_PATTERNS[0]||s.sweeps.includes(1))primary=true;if(s.pattern===ROSE_RETURN||s.sweeps.includes(2)||s.fx.includes(ROSE_RETURN))returned=true;
  if(s.rain||s.fx.includes(ROSE_PATTERNS[1]))rain=true;if(s.pattern===ROSE_PATTERNS[2])mark=true;if(s.fx.includes(ROSE_PATTERNS[2]))burst=true;
  if(s.feathers)storm=true;if(s.poison>0)poisonSeen=true;if(markOnly&&poisonSeen&&!s.poison&&!s.pool)poisonEnded++;
  const next=new Set();
  if(markOnly){if(s.poison>0&&markMove++<8)next.add('ArrowRight');}
  else if(!stormOnly&&s.pattern===ROSE_PATTERNS[2]&&s.locked){if(markMove++<8)next.add('ArrowRight');}
  else if(!stormOnly&&s.pattern===ROSE_PATTERNS[1]&&s.px<555)next.add('ArrowRight');
  else if(stormOnly&&s.feathers){if(s.px<590)next.add('ArrowRight');}
  else if(!s.pattern&&!s.sweeps.length&&!s.feathers&&!mark){if(s.px>545)next.add('ArrowLeft');if(s.px<415)next.add('ArrowRight');if(s.py>420)next.add('ArrowUp');if(s.py<340)next.add('ArrowDown');}
  for(const k of keys)if(!next.has(k))await page.keyboard.up(k);for(const k of next)if(!keys.has(k))await page.keyboard.down(k);keys=next;
  if(stormOnly&&s.opening&&s.haste>0)opened++;if(!stormOnly&&mark&&!s.pattern&&s.opening){opened++;burst=true;}
  const path=out+'/'+String(frames.length).padStart(5,'0')+'.jpg';await page.screenshot({path,type:'jpeg',quality:92,timeout:20000});frames.push({path,ts:i*.075});
  traces.push({...s,frame:frames.length-1});if(i%12===0)console.log(JSON.stringify(traces.at(-1)));
  if(markOnly?poisonEnded>=8:stormOnly?(storm&&opened>=17):(primary&&returned&&rain&&mark&&burst&&opened>=13))break;
 }
 assert(markOnly?(mark&&poisonSeen&&poisonEnded>0):stormOnly?(storm&&opened>0&&saw.has(ROSE_PATTERNS[3])):(primary&&returned&&rain&&mark&&burst&&opened>0),'all requested rose attack stages verified');assert.deepEqual(errors,[]);assert.deepEqual(missing,[]);
 const concat=frames.map((f,i)=>"file '"+f.path+"'\nduration "+Math.max(.025,Math.min(.5,(frames[i+1]?.ts??f.ts+.05)-f.ts)).toFixed(4)).join('\n')+"\nfile '"+frames.at(-1).path+"'\n";
 writeFileSync(out+'/frames.txt',concat);writeFileSync(out+'/trace.json',JSON.stringify({viewport,frames:frames.length,traces,errors,missing},null,2));console.log('actual game frames',frames.length);
}finally{await browser.close();}
