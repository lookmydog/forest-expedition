// Verify actual equipment management with disposable synthetic inventory.
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {freshProfile,sanitizeProfile} from '../src/engine.mjs';
const {chromium}=await import(pathToFileURL(process.env.PLAYWRIGHT_MODULE));
const browser=await chromium.launch({executablePath:process.env.CHROMIUM,headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--no-zygote','--single-process','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const item=(id,extra={})=>({id,slot:'armor',rarity:1,rank:0,...extra});
const profile=sanitizeProfile({...freshProfile(),level:28,inventory:[
 item('set1',{set:'warrior',affix:'ward'}),item('set2',{set:'warrior',affix:'swift'}),
 item('ordinary'),item('locked',{locked:true}),item('favorite',{slot:'accessory',favorite:true}),
 item('equipped',{slot:'weapon'}),item('forged',{rank:1})
 ],equipped:{weapon:'equipped'},materials:0},'warrior');
const results=[];
const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});
try{
 for(const [w,h] of [[390,844],[320,568]]){
  await page.setViewportSize({width:w,height:h});const errors=[],listener=e=>errors.push(e.message);page.on('pageerror',listener);
  await page.goto(process.env.TEST_URL||'http://127.0.0.1:4188/');
  await page.evaluate(p=>localStorage.setItem('forest-mvp2-profile-warrior',JSON.stringify(p)),profile);await page.reload();
  await page.locator('#enterGame').click();await page.locator('[data-job="warrior"]').click();await page.locator('[data-setup-view="camp"]').click();await page.locator('#gearCamp').click();
  await page.locator('#inventory').waitFor({state:'visible'});
  await page.getByLabel('篩選',{exact:true}).selectOption('1');
  await page.getByRole('button',{name:'批量分解',exact:true}).click();
  const rows=page.locator('.inventoryCard').filter({hasText:'誓約之鎧'});assert.equal(await rows.count(),2);
  await page.getByRole('button',{name:'全選可分解',exact:true}).click();
  assert.equal(await page.locator('.inventoryCard.selected').count(),1);
  assert.equal(await rows.filter({has:page.locator('button[aria-pressed="true"]')}).count(),0);
  // The user can tap the armor body OR the manual button.
  await rows.nth(0).locator('.inventoryItem').tap();
  await rows.nth(1).locator('.inventoryItemActions button').tap();
  assert.equal(await page.locator('.inventoryCard.selected').count(),3);
  assert.equal(await rows.filter({has:page.locator('button[aria-pressed="true"]')}).count(),2);
  assert.match(await page.locator('.inventoryQuote').textContent(),/含 2 件珍貴.*21 鍛造石/);
  for(const label of ['已鎖定','已收藏','已裝備'])assert(await page.getByRole('button',{name:label,exact:true}).isDisabled());
  await page.getByRole('button',{name:'預覽分解 3 件',exact:true}).tap();
  const warning=page.locator('.inventoryPreciousWarning');assert.match(await warning.textContent(),/包含 2 件.*無法還原/);
  const names=await page.locator('.inventoryConfirm p').textContent();assert.equal((names.match(/【珍貴】誓約之鎧 \+0/g)||[]).length,2);
  const saved=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('forest-mvp2-profile-warrior')));
  assert.equal((await saved()).inventory.length,7);
  await page.screenshot({path:'/tmp/manual-salvage-confirm-'+w+'.png'});
  await page.getByRole('button',{name:'返回選取',exact:true}).tap();
  assert.equal((await saved()).inventory.length,7);assert.equal(await page.locator('.inventoryCard.selected').count(),3);
  // Auto-select reverts to safe-only even after explicit manual picks.
  await page.getByRole('button',{name:'全選可分解',exact:true}).tap();assert.equal(await page.locator('.inventoryCard.selected').count(),1);
  await rows.nth(0).locator('.inventoryItem').tap();await rows.nth(1).locator('.inventoryItemActions button').tap();
  await page.getByRole('button',{name:'預覽分解 3 件',exact:true}).tap();
  await page.getByRole('button',{name:'確認分解（含珍貴） · +21 石',exact:true}).tap();
  const after=await saved();assert.equal(after.materials,21);assert.deepEqual(after.inventory.map(i=>i.id).sort(),['equipped','favorite','forged','locked']);
  assert.equal(await rows.count(),0);
  assert.deepEqual(errors,[]);results.push({viewport:[w,h],selected:3,precious:2,stones:21,protected:after.inventory.map(i=>i.id),errors});
  page.off('pageerror',listener);console.log(JSON.stringify(results.at(-1)));
 }
 console.log(JSON.stringify(results));
}finally{await browser.close();}
