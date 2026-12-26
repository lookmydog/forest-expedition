// Real app interaction against built local Vite preview. Optional Playwright
// module supplied by the test environment; no browser dependency in production.
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
const {chromium}=await import(pathToFileURL(process.env.PLAYWRIGHT_MODULE));
const browser=await chromium.launch({executablePath:process.env.CHROMIUM,headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--no-zygote','--single-process','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});
const errors=[];page.on('pageerror',e=>errors.push(e.message));
let result={};
try{
 await page.goto(process.env.TEST_URL||'http://127.0.0.1:4188/');await page.locator('#enterGame').click();await page.locator('[data-setup-view="modes"]').click();
 async function configure(job,scenario){
  await page.locator('[data-setup-view="modes"]').click();if(!await page.locator('#trainingJob').isVisible())await page.locator('#trainingRosterLabel').click();
  await page.locator('#trainingJob').selectOption(job);await page.locator('#trainingScenario').selectOption(scenario);await page.locator('#trainingStart').click();await page.locator('#hud').waitFor({state:'visible'});await page.locator('#canvas canvas').waitFor({state:'visible'});await page.waitForFunction(()=>document.getElementById('health').textContent.includes('HP'));
 }
 async function geometry(){
  return page.evaluate(()=>{const measure=id=>{const e=document.querySelector(id),r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,scroll:e.scrollWidth,client:e.clientWidth};};return {arena:measure('#canvas'),phaser:measure('#canvas canvas'),stick:measure('#stick'),hud:measure('#hud'),hp:measure('#health'),mp:measure('#mana'),fox:measure('#foxPower'),summon:measure('#summonCount'),bossHidden:document.getElementById('bossBar').hidden,text:document.getElementById('bossBar').textContent};});
 }
 const metrics=x=>['arena','phaser','stick','hud'].map(k=>[x[k].x,x[k].y,x[k].w,x[k].h]);
 const sameColumn=(a,b,c)=>a.x===b.x&&b.x===c.x&&a.w===b.w&&b.w===c.w&&b.y>=a.y+a.h&&c.y>=b.y+b.h&&[a,b,c].every(x=>x.client>=x.scroll&&x.w>0);
 await configure('fox','dummy');await page.waitForTimeout(400);const dummy=await geometry();assert(dummy.bossHidden);assert(sameColumn(dummy.hp,dummy.mp,dummy.fox),'fox resources column/overflow');await page.screenshot({path:'/tmp/forest-hud-fox-dummy.png'});
 await page.locator('#leave').click();await configure('fox','boss');await page.waitForFunction(()=>!document.getElementById('bossBar').hidden);await page.waitForTimeout(400);const boss=await geometry();assert(!boss.bossHidden);assert.equal(JSON.stringify(metrics(dummy)),JSON.stringify(metrics(boss)),'boss arena physical resize');assert(sameColumn(boss.hp,boss.mp,boss.fox));await page.screenshot({path:'/tmp/forest-hud-fox-boss.png'});
 await page.locator('#trainingReset').click();await page.waitForTimeout(500);const reset=await geometry();assert.deepEqual(metrics(boss),metrics(reset));
 await page.locator('#leave').click();await configure('summoner','dummy');await page.waitForTimeout(400);const summoner=await geometry();assert(sameColumn(summoner.hp,summoner.mp,summoner.summon),'summoner resources column/overflow');assert.deepEqual(metrics(dummy),metrics(summoner));
 await page.locator('#leave').click();await configure('mage','dummy');
 await page.getByRole('button',{name:/冰凍 · E/}).click();await page.waitForFunction(()=>document.getElementById('hudStatus').textContent.includes('霜炎準備'),{},{timeout:10000});
 await page.getByRole('button',{name:/火球 · Q/}).click();await page.waitForFunction(()=>document.getElementById('hudStatus').textContent.includes('融合冷卻'),{},{timeout:10000});const activeFusion=await page.locator('#hudStatus').innerText();await page.screenshot({path:'/tmp/forest-mage-fusion-live.png'});
 await page.locator('#leave').click();await page.locator('[data-setup-view="modes"]').click();if(!await page.locator('#trainingJob').isVisible())await page.locator('#trainingRosterLabel').click();await page.locator('#trainingJob').selectOption('mage');await page.getByRole('button',{name:'技能演示'}).first().click();
 await page.locator('#skillGuidePanel').waitFor({state:'visible'});
 // First button is Fireball. User can independently see the actual combo preview.
 const c=page.getByRole('button',{name:'連攜演示 · 霜炎裂變',exact:true});await c.click();
 assert((await page.locator('.skillGuideDemoBar small').innerText()).includes('霜炎裂變'));
 await page.waitForTimeout(1350);await page.screenshot({path:'/tmp/forest-mage-fusion-guide.png'});await page.waitForTimeout(1100);assert.equal(errors.length,0,errors.join('; '));
 result={viewport:[390,844],dummy:metrics(dummy),boss:metrics(boss),reset:metrics(reset),summoner:metrics(summoner),foxResources:[dummy.hp,dummy.mp,dummy.fox],summonerResources:[summoner.hp,summoner.mp,summoner.summon],comboGuide:true,activeFusion,pageErrors:errors};
 console.log(JSON.stringify(result));
}finally{await browser.close();}
