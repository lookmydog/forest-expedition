import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
const {chromium}=await import(pathToFileURL(process.env.PLAYWRIGHT_MODULE));
const browser=await chromium.launch({executablePath:process.env.CHROMIUM,headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--no-zygote','--single-process','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});
const errors=[];page.on('pageerror',e=>errors.push(e.message));
const read=()=>page.evaluate(()=>{
 const box=e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,right:r.right,bottom:r.bottom,cx:r.x+r.width/2,cy:r.y+r.height/2}};
 const e=document.querySelector('#potion'),icon=e.querySelector('img');return {potion:box(e),stick:box(document.querySelector('#stick')),touch:box(document.querySelector('#touch')),buttons:Array.from(document.querySelectorAll('.actions button'),b=>({action:b.dataset.action,...box(b)})),count:e.querySelector('#potionCount').textContent,label:e.getAttribute('aria-label'),disabled:e.getAttribute('aria-disabled'),health:document.querySelector('#health').textContent,icon:icon.complete&&icon.naturalWidth>0&&icon.src.endsWith('/hp-potion.svg'),atCenter:document.elementFromPoint(box(e).cx,box(e).cy)?.closest('button')?.id};
});
const waitCount=count=>page.waitForFunction(c=>document.querySelector('#potionCount')?.textContent==='×'+c,count,{timeout:10000});
const hp=txt=>Number(txt.match(/HP (\d+)/)[1]);
try{
 await page.goto(process.env.TEST_URL||'http://127.0.0.1:4188/');
 await page.locator('#enterGame').click();await page.locator('[data-setup-view="modes"]').click();
 if(!await page.locator('#trainingJob').isVisible())await page.locator('#trainingRosterLabel').click();
 await page.locator('#trainingJob').selectOption('archer');await page.locator('#trainingScenario').selectOption('dummy');await page.locator('#trainingStart').click();
 await page.locator('#hud').waitFor({state:'visible'});await page.locator('#canvas canvas').waitFor({state:'visible'});
 const layouts=[];
 for(const [w,h] of [[320,568],[360,640],[375,667],[390,844],[430,932],[844,390]]){
  await page.setViewportSize({width:w,height:h});await page.waitForTimeout(180);
  const q=await read(),p=q.potion,s=q.stick,a=q.buttons.find(b=>b.action==='attack');
  assert(p.w>=44&&p.h>=44,'too small '+w);assert(p.x>=s.right-0.1,'stick overlap '+JSON.stringify(q));assert(p.right<=a.x-5,'attack overlap '+JSON.stringify(q));assert(Math.abs(p.cy-a.cy)<=5,'not aligned '+w);assert(q.icon&&q.atCenter==='potion','not actual bottle button '+w);
  for(const b of q.buttons)assert(p.right<=b.x||p.x>=b.right||p.bottom<=b.y||p.y>=b.bottom,'other control overlap '+b.action+' '+w);
  const sx=w<=360&&w<h?43:w<h?Math.max(44,Math.min(58,.125*w)):Math.max(43,Math.min(54,.118*h));
  const right=w<=360&&w<h?5:w<h?8:10;
  assert(Math.abs(a.cx-(q.touch.right-right-sx*2.42))<1.2,'attack arc moved '+w);
  layouts.push({viewport:[w,h],potion:p,stickGap:p.x-s.right,attackGap:a.x-p.right,buttonCount:q.buttons.length});
  if(w===320||w===390)await page.screenshot({path:'/tmp/potion-layout-'+w+'.png'});
 }
 await page.setViewportSize({width:390,height:844});await page.waitForTimeout(180);
 const before=await read();assert.equal(before.count,'×2');assert.equal(before.disabled,'false');
 // Real Chromium native touches: keep existing left movement while tapping
 // the relocated button; cross it afterwards without issuing another potion.
 const client=await page.context().newCDPSession(page);
 const point=(x,y,id)=>({x,y,id,radiusX:3,radiusY:3,force:1});
 const left=point(before.stick.cx,before.stick.cy,1),moved=point(before.stick.cx+25,before.stick.cy,1),pot=point(before.potion.cx,before.potion.cy,2);
 const touch=(type,touchPoints)=>client.send('Input.dispatchTouchEvent',{type,touchPoints});
 await touch('touchStart',[left]);await touch('touchMove',[moved]);await page.waitForFunction(()=>document.querySelector('#stick').classList.contains('floatingActive'));
 await touch('touchStart',[moved,pot]);await waitCount(1);assert(await page.locator('#stick').evaluate(e=>e.classList.contains('floatingActive')));
 const healed=await read();assert(hp(healed.health)>hp(before.health));assert.equal(healed.count,'×1');
 const cross=point(before.potion.cx,before.potion.cy,1);await touch('touchMove',[cross,pot]);await page.waitForTimeout(200);assert.equal((await read()).count,'×1');
 await touch('touchEnd',[]);await page.waitForFunction(()=>!document.querySelector('#stick').classList.contains('floatingActive'));
 // H keyboard remains usable; empty bottle count and disabled status remain.
 await page.keyboard.press('h');await waitCount(0);const empty=await read();assert.equal(empty.disabled,'true');assert.match(empty.label,/已用完/);
 await page.touchscreen.tap(empty.potion.cx,empty.potion.cy);await page.waitForTimeout(150);assert.equal((await read()).count,'×0');
 await page.screenshot({path:'/tmp/potion-empty-390.png'});assert.deepEqual(errors,[]);
 console.log(JSON.stringify({layouts,before:before.health,healed:healed.health,empty:empty.health,multiTouch:true,keyboard:true,errors}));
}finally{await browser.close();}
