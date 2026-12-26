// Run the real training entry point in disposable Chromium mobile viewports.
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {freshProfile} from '../src/engine.mjs';
import {talentTrees,talentState} from '../src/talents.mjs';
import {CLASS_PRESETS} from '../src/class-kits.mjs';
const {chromium}=await import(pathToFileURL(process.env.PLAYWRIGHT_MODULE));
const browser=await chromium.launch({executablePath:process.env.CHROMIUM,headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--no-zygote','--single-process','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});
const results=[];
const button=k=>page.locator('[data-skill-kind="'+k+'"]');
const waitCombo=(k,v)=>page.waitForFunction(([k,v])=>document.querySelector('[data-skill-kind="'+k+'"]')?.dataset.combo===v,[k,v],{timeout:12000});
const waitClear=k=>page.waitForFunction(k=>!document.querySelector('[data-skill-kind="'+k+'"]')?.dataset.combo,k,{timeout:12000});
const bounds=()=>page.evaluate(()=>Array.from(document.querySelectorAll('.actions button')).map(e=>{const r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height]}));
const info=k=>button(k).evaluate(e=>({combo:e.dataset.combo,resource:e.querySelector('.skillResource').textContent,time:e.querySelector('.comboTime').textContent,status:e.querySelector('.skillStatus').textContent,art:e.querySelector('.comboSkillIcon').style.backgroundImage,hidden:e.querySelector('.comboSkillIcon').hidden}));
try{
 for(const [job,preset,first,second,key,mp,wh] of [
  ['archer',1,'windPierce','triple','archerChase','12 MP',[390,844]],
  ['fox',0,'foxTail','foxSoul','foxIgnite','20 MP',[390,844]],
  ['cat',0,'moonTwin','moonReap','catReap','18 MP',[320,568]],
  ['flower',1,'thornSeed','spiritBloom','flowerSeed','22 MP',[320,568]],
  ['summoner',0,'summonWolf','dreamBurst','dreamMark','22 MP',[390,844]],
 ]){
  const errors=[];const listener=e=>errors.push(e.message);page.on('pageerror',listener);
  await page.setViewportSize({width:wh[0],height:wh[1]});await page.goto(process.env.TEST_URL||'http://127.0.0.1:4188/');
  if(job==='archer'){
   const profile={...freshProfile(),level:60,points:59,clears:{forest:1,marsh:1,ruins:1,temple:1}};
   for(const node of talentTrees.archer[1].nodes)while(talentState(profile,'archer',node.id).canBuy){profile.talents[node.id]=(profile.talents[node.id]||0)+1;profile.points--;}
   await page.evaluate(p=>localStorage.setItem('forest-mvp2-profile-archer',JSON.stringify(p)),profile);await page.reload();
  }
  await page.locator('#enterGame').click();await page.locator('[data-setup-view="modes"]').click();if(!await page.locator('#trainingJob').isVisible())await page.locator('#trainingRosterLabel').click();
  await page.locator('#trainingJob').selectOption(job);await page.locator('#trainingScenario').selectOption('dummy');
  await page.locator('#warriorKitTraining').getByRole('button',{name:CLASS_PRESETS[job][preset].name,exact:true}).click();await page.locator('#trainingStart').click();
  await page.locator('#hud').waitFor({state:'visible'});await page.locator('#canvas canvas').waitFor({state:'visible'});await page.waitForFunction(()=>document.getElementById('health').textContent.includes('HP'));
  const base=await bounds();assert.equal(await button(second).getAttribute('data-combo'),null);
  if(job==='archer'){await button('backshot').click();await page.waitForTimeout(450);}
  if(job==='cat'){await page.keyboard.down('w');await page.waitForTimeout(180);await page.keyboard.up('w');}
  if(job==='summoner'){await page.locator('[data-action=attack]').click();await page.waitForTimeout(500);}
  await button(first).click();await waitCombo(second,key);const before=await info(second);
  assert.equal(before.resource,mp);assert.match(before.time,/^\d+\.\ds$/);assert.match(before.art,/vfx-(24|25|26|27|28)\.webp/);assert.deepEqual(await bounds(),base);
  await page.screenshot({path:'/tmp/class-combo-'+job+'.png'});
  await button(second).click();await waitClear(second);const after=await info(second);assert.equal(after.resource,before.resource);assert(after.hidden);assert.match(after.status,/s$/);assert.deepEqual(await bounds(),base);
  assert.deepEqual(errors,[]);results.push({job,viewport:wh,before,after,pageErrors:errors});page.off('pageerror',listener);
  console.log(job,JSON.stringify(results.at(-1)));
 }
 console.log(JSON.stringify(results));
}finally{await browser.close();}
