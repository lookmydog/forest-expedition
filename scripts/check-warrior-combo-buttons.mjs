// Live training room, no save or combat-engine edits. Test base and capstone
// via a disposable browser profile (legally allocated point budget).
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {freshProfile} from '../src/engine.mjs';
import {talentTrees,talentState} from '../src/talents.mjs';
const {chromium}=await import(pathToFileURL(process.env.PLAYWRIGHT_MODULE));
const browser=await chromium.launch({executablePath:process.env.CHROMIUM,headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--no-zygote','--single-process','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});
const results=[];
try{
 for(const [width,height,capstone] of [[390,844,false],[320,568,true]]){
  await page.setViewportSize({width,height});
  const errors=[];const listener=e=>errors.push(e.message);page.on('pageerror',listener);
  await page.goto(process.env.TEST_URL||'http://127.0.0.1:4188/');
  if(capstone){
   const profile={...freshProfile(),level:60,points:59,clears:{forest:1,marsh:1,ruins:1,temple:1}};
   for(const node of talentTrees.warrior[0].nodes)while(talentState(profile,'warrior',node.id).canBuy){profile.talents[node.id]=(profile.talents[node.id]||0)+1;profile.points--;}
   await page.evaluate(p=>localStorage.setItem('forest-mvp2-profile-warrior',JSON.stringify(p)),profile);await page.reload();
  }
  await page.locator('#enterGame').click();await page.locator('[data-setup-view="modes"]').click();if(!await page.locator('#trainingJob').isVisible())await page.locator('#trainingRosterLabel').click();
  await page.locator('#trainingJob').selectOption('warrior');await page.locator('#trainingScenario').selectOption('dummy');await page.getByLabel('劍士技能 F',{exact:true}).selectOption('warriorRend');await page.locator('#trainingStart').click();
  await page.locator('#hud').waitFor({state:'visible'});await page.locator('#canvas canvas').waitFor({state:'visible'});await page.waitForFunction(()=>document.getElementById('health').textContent.includes('HP'));
  const spin=page.locator('[data-action=skill]'),armor=page.locator('[data-action=skill2]'),rend=page.locator('[data-action=skill3]');
  const bounds=()=>page.evaluate(()=>Array.from(document.querySelectorAll('.actions button')).map(e=>{const r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height]}));
  const info=()=>page.evaluate(()=>Array.from(document.querySelectorAll('.actions .skillButton')).map(e=>({kind:e.dataset.skillKind,combo:e.dataset.combo??null,time:e.querySelector('.comboTime')?.textContent,hidden:e.querySelector('.comboTime')?.hidden,resource:e.querySelector('.skillResource')?.textContent,status:e.querySelector('.skillStatus')?.textContent})));
  const waitCombo=(kind,key)=>page.waitForFunction(([k,v])=>document.querySelector('[data-skill-kind="'+k+'"]')?.dataset.combo===v,[kind,key],{timeout:10000});
  const waitClear=kind=>page.waitForFunction(k=>!document.querySelector('[data-skill-kind="'+k+'"]')?.dataset.combo,kind,{timeout:10000});
  const base=await bounds();assert.equal(await armor.getAttribute('data-combo'),null);assert.equal(await spin.getAttribute('data-combo'),null);
  await rend.click();await waitCombo('break','woundBreak');const first=await info();assert.equal(first.find(x=>x.kind==='break').resource,'16 MP');assert.deepEqual(await bounds(),base);await page.screenshot({path:'/tmp/warrior-combo-break-'+width+'.png'});
  await page.locator('#trainingReset').click();await page.waitForTimeout(350);
  await rend.click();await waitCombo('break','woundBreak');await armor.click();await waitCombo('spin',capstone?'cleave':'woundSpin');await waitClear('break');
  const second=await info();assert.equal(second.find(x=>x.kind==='spin').resource,'14 MP');assert.deepEqual(await bounds(),base);await page.screenshot({path:'/tmp/warrior-combo-spin-'+width+'.png'});
  await page.locator('#trainingReset').click();await page.waitForTimeout(350);
  await rend.click();await waitCombo('break','woundBreak');await armor.click();await waitCombo('spin',capstone?'cleave':'woundSpin');await spin.click();await waitClear('spin');
  const after=await info();assert(after.find(x=>x.kind==='spin').hidden);assert(after.find(x=>x.kind==='spin').status.endsWith('s'));assert.equal(after.find(x=>x.kind==='spin').resource,'14 MP');assert.deepEqual(await bounds(),base);
  // Deliberately allow a real unconsumed rend mark to expire.
  await page.locator('#trainingReset').click();await page.waitForTimeout(350);await rend.click();await waitCombo('break','woundBreak');await waitClear('break');
  assert.equal(errors.length,0,errors.join('; '));results.push({viewport:[width,height],capstone,first,second,after,expiryCleared:true,pageErrors:errors});page.off('pageerror',listener);
 }
 console.log(JSON.stringify(results));
}finally{await browser.close();}
