// Real built PWA, isolated checkpoint fixtures. No user save or production data.
import {pathToFileURL} from 'node:url';
import {mkdirSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {createGame,addPlayer,step,dungeonRoutes} from '../src/engine.mjs';
import {discoveryRoom,graphEventRoom} from '../src/exploration.mjs';
import {makeRunCheckpoint,RUN_CHECKPOINT_KEY} from '../src/run-checkpoint.mjs';
import {rectOverlap,propRect,propWidth,gateHeight,resolvePropScales} from '../src/world-prop-layout.mjs';
const {chromium}=await import(pathToFileURL(process.env.PLAYWRIGHT_MODULE));
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/tmp/chromium',headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--no-zygote','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']});
const dir=process.env.RECORD_DIR||'/tmp/world-prop-proof';mkdirSync(dir,{recursive:true});
const errors=[],bad=[],results=[],url=process.env.TEST_URL||'http://127.0.0.1:4201/';
function fixture(kind){
 const corridor=['chest','spring','ward'].includes(kind),g=createGame('forest',false,true,()=>.1,{advanced:true,difficulty:'normal',graph:corridor}),p=addPlayer(g,'solo','warrior',{level:20});step(g,.05);
 if(corridor){g.corridorReward=kind;for(const e of g.enemies)e.hp=0;step(g,.05);const q=g.graph.gates.find(q=>q.to==='hall');assert(q);Object.assign(p,{x:q.x,y:q.y});step(g,.05);assert.equal(g.graph.current,'hall');assert.equal(g.room.rest.reward,kind);Object.assign(p,{x:465,y:300,hp:Math.round(p.maxHp*.7),mp:Math.round(p.maxMp*.65)});}
 else {g.phase='explore';g.enemies=[];g.walls=[];g.terrain=null;g.hazards=[];g.projectiles=[];g.chest=null;g.portals=[];g.portal={x:480,y:550,radius:43,kind:'return'};g.discovery=null;
  g.room=kind==='altar'?{type:'sanctuary',route:'altar',name:'古森祭壇',claimed:false,clock:0,variant:0,object:{x:480,y:310}}:kind==='shop'?graphEventRoom('shop'):discoveryRoom('secret');
  Object.assign(p,{x:kind==='secret'?417:kind==='altar'?380:480,y:kind==='secret'?330:440,inv:20});
 }
 const checkpoint=makeRunCheckpoint(g,p.profile,'world-prop-'+kind);assert(checkpoint);return{checkpoint,profile:p.profile,state:g};
}
function expectedProps(g,kind){
 const a=[],spr=(key,x,y,w,h=w,oy=.83,frame=null,fixed=false)=>a.push({key,x,y,w,h,ox:.5,oy,frame,fixed});
 for(const o of [...(g.graph?.gates||[]),...(g.portal?[g.portal]:[])]){const sealed=o.locked||o.sealGate,key=sealed?o.locked?'seal-gate-locked':'seal-gate-open':'painted-gate',h=gateHeight(o.radius,o.y,!!sealed);spr(key,o.x,o.y+12,h*(sealed?272/368:257/360),h,.91);}
 if(g.chest&&!g.chest.opened)spr('painted-chest',g.chest.x,g.chest.y+9,propWidth('chest'),propWidth('chest')*231/256);
 if(g.room.type==='corridor'){
  for(const p of g.room.rest.options){const w=propWidth(p.id);spr('blessing-'+p.id,p.x,p.y+12,w,w*(p.id==='spring'?254/256:1),.88);}
  for(const o of g.graph.runeObjects)if(o.art==='book')spr('rune-book',o.x,o.y+7,propWidth('book'),propWidth('book'),.84,null,true);
 }else if(kind==='altar')spr('blessing-altar',480,322,propWidth('altar'),propWidth('altar'),.88);
 else if(kind==='shop'){spr('merchant-npc',480,117,propWidth('merchant'));for(const o of g.room.options)spr('discovery-props',o.x,o.y+7,o.art==='chest'?92:propWidth('supply'),o.art==='chest'?92:propWidth('supply'),.84,o.art==='chest'?2:7);}
 else {spr('rune-tablet',480,142,propWidth('tablet'),propWidth('tablet'),.84,null,true);spr('rune-console',480,293,propWidth('console'),propWidth('console'),.9,null,true);spr('discovery-props',480,452,108,108,.84,2);}
 const scales=resolvePropScales(a);return a.map((p,i)=>propRect(p,scales[i]));
}
try{
 for(const [i,kind] of ['chest','spring','ward','altar','shop','secret','altar','secret'].entries()){
  if(i<Number(process.env.START_CASE||0))continue;const view=i%2&&i<6?{width:320,height:568}:{width:390,height:844},p=fixture(kind),ctx=await browser.newContext({viewport:view,deviceScaleFactor:1,isMobile:true,hasTouch:true,serviceWorkers:'block'}),page=await ctx.newPage();page.setDefaultTimeout(60000);
  page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400&&r.url().includes('/art/'))bad.push(r.url());});
  await page.addInitScript(({key,checkpoint,profile})=>{localStorage.setItem(key,checkpoint);localStorage.setItem('forest-mvp2-profile-warrior',JSON.stringify(profile));},{key:RUN_CHECKPOINT_KEY,checkpoint:p.checkpoint,profile:p.profile});
  await page.goto(url,{waitUntil:'domcontentloaded'});await page.locator('#resumeTitle').click();await page.locator('#ready').waitFor({state:'hidden'});await page.locator('.worldPropLabel:visible').first().waitFor({state:'visible'});
  const a=await page.evaluate(()=>{
   const c=document.querySelector('#canvas canvas').getBoundingClientRect(),layer=document.querySelector('.worldPropLabels').getBoundingClientRect();
   const labels=[...document.querySelectorAll('.worldPropLabel:not([hidden])')].map(e=>{const b=e.getBoundingClientRect(),s=getComputedStyle(e);return {text:e.textContent,x:b.x-c.x,y:b.y-c.y,w:b.width,h:b.height,font:parseFloat(s.fontSize),priority:Number(e.dataset.priority),pointer:s.pointerEvents};});
   const rune=document.querySelector('#runeInteract');const rb=rune.getBoundingClientRect();const interaction=rune.hidden?null:{x:rb.x-c.x,y:rb.y-c.y,w:rb.width,h:rb.height};
   return {interaction,width:c.width,height:c.height,layer:{x:layer.x-c.x,y:layer.y-c.y,w:layer.width,h:layer.height},labels};
  });
  assert(Math.abs(a.layer.x)<1.1&&Math.abs(a.layer.y)<1.1);assert(a.labels.length>=1,kind+' expected visible texts');
  const expected={chest:'寶箱',spring:'療癒泉',ward:'守護祝福',altar:'古森祭壇',shop:'隱密旅商',secret:'封印寶箱'}[kind];assert(a.labels.some(l=>l.text.replace(/\n/g,'').includes(expected)),kind+' '+JSON.stringify(a.labels));
  const player=p.state.players[0],scroll=Math.max(0,Math.min(480,player.x-240)),sx=a.width/480,sy=a.height/640,rects=expectedProps(p.state,kind).map(r=>({x:(r.x-scroll)*sx,y:r.y*sy,w:r.w*sx,h:r.h*sy}));
  for(let l=0;l<a.labels.length;l++){const b=a.labels[l];assert.equal(b.font,b.priority>=2&&a.width>=220?11:10);assert(b.pointer==='none');assert(b.x>=-1&&b.y>=-1&&b.x+b.w<=a.width+1&&b.y+b.h<=a.height+1,JSON.stringify(b));for(let j=l+1;j<a.labels.length;j++)assert(!rectOverlap(b,a.labels[j],1),kind+' overlapping labels');for(const r of rects)assert(!rectOverlap(b,r,-1.5),kind+' '+b.text+' overlaps object '+JSON.stringify(r));}
  if(a.interaction){assert(!rects.some(r=>rectOverlap(a.interaction,r,-1.5)),'rune button covers prop');assert(!a.labels.some(l=>rectOverlap(a.interaction,l,1)),'rune button covers label');}
  if(kind==="altar"&&view.width===390){const b=a.labels.find(l=>l.text.includes("古森祭壇")),r=rects.at(-1);assert(Math.abs(b.x+b.w/2-(r.x+r.w/2))<=1.5&&b.y>=r.y+r.h+3&&b.y<=r.y+r.h+6,JSON.stringify({b,r}));}
  await page.screenshot({path:dir+'/'+kind+'-'+view.width+'.png'});results.push({kind,view,labels:a.labels.map(l=>l.text),canvas:[a.width,a.height]});console.log(JSON.stringify(results.at(-1)));
  await ctx.close();
 }
 assert.deepEqual(errors,[]);assert.deepEqual(bad,[]);writeFileSync(dir+'/trace.json',JSON.stringify({results,errors,bad},null,2));
 console.log('Real room layouts / 320 and 390 portrait; text stays inside the canvas and clear of visible props, labels do not overlap.');
}finally{await browser.close()}
