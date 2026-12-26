// Tests the actual camp skill guide, not a hand-drawn UI mock.
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {mkdirSync} from 'node:fs';
const {chromium}=await import(pathToFileURL(process.env.PLAYWRIGHT_MODULE));
const browser=await chromium.launch({executablePath:process.env.CHROMIUM,headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--no-zygote','--single-process','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true,serviceWorkers:'block'});
const jobs=[['劍士','cleave',5],['法師','frostFlame',6],['弓箭手','star',3],['九尾狐','duet',5],['月影貓靈','soul',5],['森羅花神','boom',5],['御靈召喚師','forest',4]];
const dir=process.env.RECORD_DIR||'/tmp/all-combo-guide';mkdirSync(dir,{recursive:true});
const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url());});
try{
 await page.goto(process.env.TEST_URL||'http://127.0.0.1:4198/');
 await page.locator('#enterGame').click();await page.locator('[data-setup-view=camp]').click();await page.locator('#skillGuideMenu').click();
 const snapshot=await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).filter(([k])=>k.includes('profile'))));
 for(const [i,[name,id,count]] of jobs.entries()){
  await page.setViewportSize({width:i%2?320:390,height:i%2?568:844});
  const tab=page.locator('#skillGuideJobs button').filter({hasText:name});await tab.click();
  const buttons=page.locator('[data-guide-combo]');assert.equal(await buttons.count(),count);
  // Even on a skill with no direct link, the complete portfolio remains visible.
  await page.locator('#skillGuideList button').last().click();assert.equal(await buttons.count(),count);
  await page.locator('[data-guide-combo="'+id+'"]').click();
  await page.locator('.comboGuideDetail').waitFor({state:'visible'});
  const row=await page.locator('.comboGuideButtons').evaluate(el=>({scroll:el.scrollWidth,width:el.clientWidth,buttons:[...el.children].map(b=>({w:b.clientWidth,sw:b.scrollWidth,h:b.clientHeight,sh:b.scrollHeight}))}));assert(row.scroll<=row.width+1,JSON.stringify(row));assert(row.buttons.every(b=>b.sw<=b.w+1&&b.sh<=b.h+1),JSON.stringify(row));
  await page.waitForFunction(()=>document.querySelector('.comboGuideStatus')?.textContent?.startsWith('✓ 實際觸發'),null,{timeout:90000});
  // Screenshot at the real event, before the effect expires.
  await page.locator('#skillGuideCanvas').screenshot({path:dir+'/'+i+'-canvas.png'});
  await page.locator('.comboGuideDetail').screenshot({path:dir+'/'+i+'-details.png'});
  console.log(name,await page.locator('.comboGuideStatus').textContent(),row.width);
 }
 assert.equal(await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).filter(([k])=>k.includes('profile')))),snapshot);
 assert.deepEqual(errors,[]);
 console.log('7 actual guide paths passed; 33 selections available; profile storage unchanged; no page or asset errors.');
}finally{await browser.close();}
