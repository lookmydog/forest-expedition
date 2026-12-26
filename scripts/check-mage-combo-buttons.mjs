// Exercise live mobile controls through the game's practice-room UI.
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
const {chromium}=await import(pathToFileURL(process.env.PLAYWRIGHT_MODULE));
const browser=await chromium.launch({executablePath:process.env.CHROMIUM,headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--no-zygote','--single-process','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const out=[];
const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});
try{
 for(const [width,height] of [[390,844],[320,568]]){
  await page.setViewportSize({width,height});
  const errors=[];const onError=e=>errors.push(e.message);page.on('pageerror',onError);
  await page.goto(process.env.TEST_URL||'http://127.0.0.1:4188/');
  await page.locator('#enterGame').click();await page.locator('[data-setup-view="modes"]').click();if(!await page.locator('#trainingJob').isVisible())await page.locator('#trainingRosterLabel').click();
  await page.locator('#trainingJob').selectOption('mage');await page.locator('#trainingScenario').selectOption('dummy');await page.getByLabel('法師技能 F',{exact:true}).selectOption('magmaMark');await page.locator('#trainingStart').click();
  await page.locator('#hud').waitFor({state:'visible'});await page.locator('#canvas canvas').waitFor({state:'visible'});await page.waitForFunction(()=>document.getElementById('health').textContent.includes('HP'));
  const fire=page.locator('[data-action=skill]'),ice=page.locator('[data-action=skill1]'),lightning=page.locator('[data-action=skill2]'),magma=page.locator('[data-action=skill3]');
  const measure=()=>page.evaluate(()=>Array.from(document.querySelectorAll('.actions button')).map(e=>{const r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height];}));
  const info=()=>page.evaluate(()=>Array.from(document.querySelectorAll('.actions .skillButton')).map(e=>({kind:e.dataset.skillKind,combo:e.dataset.combo??null,resource:e.querySelector('.skillResource')?.textContent,time:e.querySelector('.comboTime')?.textContent,comboHidden:e.querySelector('.comboTime')?.hidden,progress:e.style.getPropertyValue('--combo-progress'),status:e.querySelector('.skillStatus')?.textContent})));
  const waitCombo=(kind,key)=>page.waitForFunction(([k,v])=>document.querySelector('[data-skill-kind="'+k+'"]')?.dataset.combo===v,[kind,key],{timeout:10000});
  const waitClear=kind=>page.waitForFunction(k=>!document.querySelector('[data-skill-kind="'+k+'"]')?.dataset.combo,kind,{timeout:10000});
  assert.equal(await fire.getAttribute('data-combo'),null);assert.equal(await lightning.getAttribute('data-combo'),null);const base=await measure();const initial=await info();
  await magma.click();await waitCombo('fire','ignition');
  const mark=await info();assert(mark.find(x=>x.kind==='fire').time.endsWith('s'));assert.equal(mark.find(x=>x.kind==='fire').resource,initial.find(x=>x.kind==='fire').resource);assert.deepEqual(await measure(),base);
  await page.screenshot({path:'/tmp/mage-combo-mark-'+width+'.png'});
  await fire.click();await waitClear('fire');
  const spent=await info();assert(spent.find(x=>x.kind==='fire').comboHidden);assert.equal(spent.find(x=>x.kind==='fire').resource,'18 MP');assert(spent.find(x=>x.kind==='fire').status.endsWith('s'));
  await page.locator('#trainingReset').click();await page.waitForTimeout(350);await ice.click();await waitCombo('fire','frostFlame');await waitCombo('lightning','iceLightning');
  const frozen=await info();assert.deepEqual(await measure(),base);await page.screenshot({path:'/tmp/mage-combo-frost-'+width+'.png'});
  await page.locator('#trainingReset').click();await page.waitForTimeout(350);await ice.click();await waitCombo('fire','frostFlame');await fire.click();await page.waitForFunction(()=>document.getElementById('hudStatus').textContent.includes('融合冷卻'),{},{timeout:10000});await waitClear('fire');
  await page.locator('#trainingReset').click();await page.waitForTimeout(350);await magma.click();await waitCombo('fire','ignition');await waitClear('fire');
  assert.equal(errors.length,0,errors.join('; '));out.push({viewport:[width,height],mark,spent,frozen,expiryCleared:true,pageErrors:errors});
  page.off('pageerror',onError);
 }
 console.log(JSON.stringify(out));
}finally{await browser.close();}
