// Capture three attacks from a disposable story run using the real
// engine and renderer. Begin in the final room at fixed positions, not a saved player profile.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {mkdirSync,writeFileSync} from 'node:fs';
import {createGame,addPlayer,step,setInput,stages} from '../src/engine.mjs';
import {makeRunCheckpoint,RUN_CHECKPOINT_KEY} from '../src/run-checkpoint.mjs';
import {AMBER_PATTERNS} from '../src/amber-beetle.mjs';
const {chromium}=await import(pathToFileURL(process.env.PLAYWRIGHT_MODULE));
const out=process.env.RECORD_DIR||'/tmp/amber-record';mkdirSync(out,{recursive:true});
const viewport={width:390,height:844};
const g=createGame('pollen',false,true,()=>.15,{advanced:true,difficulty:'normal',graph:true,combatFocus:true});
const profile={level:60,clears:Object.fromEntries(stages.map(s=>[s.id,1]))};
const p=addPlayer(g,'solo','warrior',profile);
const tick=at=>{if(at)Object.assign(p,{x:at.x,y:at.y});setInput(g,p.id,{});step(g,.05);};
const clear=()=>{for(const e of g.enemies)e.hp=0;tick();assert.equal(g.phase,'passage');};
const go=id=>{const gate=g.graph.gates.find(q=>q.to===id);assert(gate);tick(gate);assert.equal(g.graph.current,id);};
tick();clear();go('hall');tick(g.chest);go('battle2');clear();go('bossRest');go('battle3');
const boss=g.enemies.find(e=>e.kind==='boss');assert(boss);const cap=g.enemies.find(e=>e.kind==='amber_beetle');assert(cap);g.enemies=[boss,cap];Object.assign(cap,{x:610,y:255,cd:999,walk:0});g.terrain=null;g.hazards=[];g.walls=[];
Object.assign(boss,{x:480,y:220,cd:2.3,frozen:0,pattern:0,recovery:0,stagger:0,phase2:false,hp:boss.maxHp});delete boss.telegraph;
Object.assign(p,{x:480,y:380,inv:0});
const checkpoint=makeRunCheckpoint(g,p.profile,'disposable-amber-beetle');assert(checkpoint);
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/tmp/chromium',headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--no-zygote','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const ctx=await browser.newContext({viewport,deviceScaleFactor:1,hasTouch:true,serviceWorkers:'block'});const page=await ctx.newPage();
const errors=[],missing=[],frames=[],traces=[],saw=new Set();page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400&&r.url().includes('/art/'))missing.push(r.url())});
try{
 await page.addInitScript(({key,checkpoint,profile})=>{localStorage.setItem(key,checkpoint);localStorage.setItem('forest-mvp2-profile-warrior',JSON.stringify(profile));localStorage.setItem('forest-control-settings-v1',JSON.stringify({attackMode:'auto',joystick:'floating',autoAttack:false}));let seed=123;Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);},{key:RUN_CHECKPOINT_KEY,checkpoint,profile:p.profile});
 await page.goto(process.env.TEST_URL||'http://127.0.0.1:4198/',{waitUntil:'domcontentloaded'});
 await page.locator('#resumeTitle').waitFor({state:'visible'});await page.clock.install({time:new Date('2026-12-27T10:00:00Z')});await page.clock.pauseAt(new Date('2026-12-27T10:00:30Z'));await page.locator('#resumeTitle').click({force:true,timeout:10000});
 const fail=process.env.FAIL_COCOON==='1';let failed=0,opened=0,charged=false,pooled=false,cocoon=false,pulse=false,absorbed=false,attacking=false,keys=new Set();
 for(let i=0;i<420;i++){
  await page.clock.runFor(75);
  const s=await page.evaluate(key=>{try{const s=JSON.parse(JSON.parse(localStorage.getItem(key)).payload).state,e=s.enemies.find(e=>e.kind==='boss');return {time:s.time,hp:s.players[0].hp,pattern:e?.telegraph?.pattern,segment:e?.telegraph?.segment,charge:e?.amberCharge?.segment,px:s.players[0].x,py:s.players[0].y,bx:e?.x,by:e?.y,opening:e?.amberOpening,shield:e?.amberCocoon,pulse:s.hazards.some(h=>h.kind==='amberPulse'),pools:s.hazards.filter(h=>h.kind==='amberPool').length,fx:s.fx.filter(f=>f.kind==='enemy').map(f=>f.pattern),phase:s.phase}}catch{return null}},RUN_CHECKPOINT_KEY);
  if(!s||s.time<1.8)continue;
  if(s.pattern)saw.add(s.pattern);for(const f of s.fx)saw.add(f);
  if(s.charge)charged=true;if(s.pools)pooled=true;if(s.shield)cocoon=true;if(s.pulse)pulse=true;if(s.shield?.absorbed?.length)absorbed=true;
  const next=new Set();
  if(s.shield){const dx=s.bx-s.px,dy=s.by-s.py;if(Math.hypot(dx,dy)>65){if(Math.abs(dx)>28)next.add(dx>0?'ArrowRight':'ArrowLeft');if(Math.abs(dy)>28)next.add(dy>0?'ArrowDown':'ArrowUp');}if(!fail&&s.shield.age>1.15){next.add('Space');if(!attacking){await page.keyboard.press('KeyQ');attacking=true;}}}
  else if(s.pattern===AMBER_PATTERNS[0]){if(s.segment%2)next.add('ArrowRight');else next.add('ArrowLeft');}
  else if(!s.charge&&!s.opening){if(s.px>540)next.add('ArrowLeft');if(s.px<420)next.add('ArrowRight');if(s.py>410)next.add('ArrowUp');if(s.py<330)next.add('ArrowDown');}
  for(const k of keys)if(!next.has(k))await page.keyboard.up(k);for(const k of next)if(!keys.has(k))await page.keyboard.down(k);keys=next;
  if(s.opening)opened++;if(s.fx.includes('碎晶天劫'))failed++;
  const path=out+'/'+String(frames.length).padStart(5,'0')+'.jpg';await page.screenshot({path,type:'jpeg',quality:92,timeout:20000});frames.push({path,ts:i*.075});
  traces.push({...s,frame:frames.length-1});if(i%12===0)console.log(JSON.stringify(traces.at(-1)));
  if((fail?failed>=8:opened>=18)&&charged&&pooled&&cocoon&&pulse&&absorbed)break;
 }
 assert(AMBER_PATTERNS.every(x=>saw.has(x))&&charged&&pooled&&cocoon&&pulse&&absorbed&&(fail?failed>0:opened>0),'all three attacks, absorbed resin, pulse and broken cocoon observed');assert.deepEqual(errors,[]);assert.deepEqual(missing,[]);
 const concat=frames.map((f,i)=>"file '"+f.path+"'\nduration "+Math.max(.025,Math.min(.5,(frames[i+1]?.ts??f.ts+.05)-f.ts)).toFixed(4)).join('\n')+"\nfile '"+frames.at(-1).path+"'\n";
 writeFileSync(out+'/frames.txt',concat);writeFileSync(out+'/trace.json',JSON.stringify({viewport,frames:frames.length,traces,errors,missing},null,2));console.log('actual game frames',frames.length);
}finally{await browser.close();}
