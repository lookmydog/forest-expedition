# Optional real browser/mobile-layout check against a local production build.
# Uses disposable localStorage only. CHROMIUM and TEST_URL may be supplied.
import os
from playwright.sync_api import sync_playwright
profile=dict(level=60,points=59,clears={s:1 for s in ['forest','marsh','ruins','temple','shrine']},foxUnlocked=True,evolutions=['','','',''],classKitJob='fox',classLoadout=['foxDouble','foxTail','foxSoul','foxRelease'])
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM','/tmp/chromium'),headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--no-zygote','--disable-gpu','--single-process'])
 page=b.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,service_workers='block')
 page.set_default_timeout(12000)
 errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto(os.environ.get('TEST_URL','http://127.0.0.1:4188/'))
 page.evaluate('(p)=>localStorage.setItem("forest-mvp2-profile-fox",JSON.stringify(p))',profile);page.reload()
 page.locator('#enterGame').click();page.locator('#linkJobGroup summary').click();page.locator('[data-job="fox"]').click();page.locator('[data-setup-view="camp"]').click();page.locator('#gearCamp').click();page.locator('[data-section=skills]').click()
 rows=page.locator('#evolutionList .evolutionRow')
 assert rows.count()==8,rows.count()
 row=rows.nth(7);assert '影分身' in row.inner_text()
 opt=row.get_by_role('button',name='護身狐影',exact=False);opt.tap()
 assert opt.get_attribute('aria-pressed')=='true'
 pjson=page.evaluate('JSON.parse(localStorage.getItem("forest-mvp2-profile-fox"))')
 assert pjson['evolutions'][7]=='e2_double_near',pjson
 print('390px camp selected option, stored stable id',flush=True)
 for size in [(390,844),(320,568)]:
  page.set_viewport_size({'width':size[0],'height':size[1]})
  assert rows.count()==8
  opt.scroll_into_view_if_needed()
  metrics=page.evaluate('''()=>[...document.querySelectorAll('#evolutionList .evoChoices button')].map(e=>({w:e.clientWidth,scroll:e.scrollWidth}))''')
  assert all(x['w']>=x['scroll'] for x in metrics),metrics
  page.screenshot(path='/tmp/evo-camp-'+str(size[0])+'.png')
  print('mobile width',size[0],'all choices fit',flush=True)
 page.locator('#skillGuideCamp').click()
 page.locator('#skillGuideList').get_by_role('button',name='影分身',exact=False).click()
 assert '30 妖力' in page.locator('#skillGuideContent').inner_text()
 assert '護身狐影 ✓ 已啟用' in page.locator('#skillGuideEvolution').inner_text()
 assert '26 妖力' in page.locator('#skillGuideContent').inner_text()
 page.locator('#skillGuideClose').click()
 print('guide base and evolved power cost verified',flush=True)
 page.locator('#closeGear').click()
 page.locator('[data-setup-view="modes"]').click()
 if not page.locator('#trainingJob').is_visible(): page.locator('#trainingRosterLabel').click()
 page.locator('#trainingJob').select_option('fox');page.locator('#trainingScenario').select_option('dummy');page.locator('#trainingStart').click()
 button=page.locator('[data-action="skill"]');button.wait_for(state='visible')
 page.wait_for_function("document.querySelector('[data-action=skill] .skillResource')?.textContent.includes('26')")
 assert '26 妖力' in button.inner_text(),button.inner_text()
 assert button.get_attribute('aria-disabled')=='true',button.get_attribute('aria-disabled')
 print('in actual practice room skill button shows 26 妖力 and blocked at zero',flush=True)
 page.screenshot(path='/tmp/evo-fox-training.png')
 assert not errors,errors
 b.close()
