import assert from 'node:assert/strict';
import {readFileSync,mkdirSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {freshProfile} from '../src/engine.mjs';
const {chromium}=await import(pathToFileURL(process.env.PLAYWRIGHT_MODULE));
const out=process.env.RECORD_DIR||'/tmp/point-ledger-preview';mkdirSync(out,{recursive:true});
const fixture=process.env.FIXTURE?JSON.parse(readFileSync(process.env.FIXTURE,'utf8')).payload.profiles:{mage:{...freshProfile(),level:60,points:47}};
const allocated={...freshProfile(),level:60,points:0,clears:{forest:1,marsh:1,ruins:1,temple:1},upgrades:[3,3,3,0],classKitJob:'mage',classExtraRanks:[3,0,0,0],
 talents:{m_fire:3,m_blast:2,m_inferno:2,m_ignite:3,m_flamekill:3,m_flare:3,m_phoenix:3,m_ice:3,m_storm:2,m_chain:2,m_chill:3,m_shatter:3,m_coldshock:3,m_blizzard:3,m_kit_mark:2,m_kit_flare:2,m_kit_phoenix:1,m_kit_wall:2,m_kit_conduct:2}};
const browser=await chromium.launch({executablePath:process.env.CHROMIUM,headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--no-zygote','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
async function openCamp(page){await page.locator('#enterGame').click();await page.locator('[data-job=mage]').click();await page.locator('[data-setup-view=camp]').click();await page.locator('#camp').click();await page.locator('#pointLedger').waitFor({state:'visible'});}
async function run(profiles){
 const ctx=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,serviceWorkers:'block'}),page=await ctx.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(String(e)));page.on('dialog',d=>d.accept());
 await page.addInitScript(p=>{for(const [key,pr] of Object.entries(p))if(!localStorage.getItem('forest-mvp2-profile-'+key))localStorage.setItem('forest-mvp2-profile-'+key,JSON.stringify(pr));},profiles);
 await page.goto(process.env.TEST_URL);await page.locator('#enterGame').waitFor();await openCamp(page);
 return {ctx,page,errors};
}
async function text(page,want){const got=await page.locator('#pointLedger').innerText();console.log(got);assert(got.includes(want),got);}
try{
 const d=await run(fixture);await text(d.page,'59／59');await d.page.screenshot({path:out+'/recovered-mage.png'});
 await d.page.locator('#closeGear').click();const pr=await d.page.evaluate(()=>JSON.parse(localStorage.getItem('forest-mvp2-profile-mage')));assert.equal(pr.points,59);
 await d.page.reload();await openCamp(d.page);await text(d.page,'59／59');assert.equal(d.errors.length,0,d.errors.join('\n'));await d.ctx.close();
 const t=await run({mage:allocated});await text(t.page,'0／59');
 await t.page.locator('[data-section=talents]').click();await t.page.locator('#talentReset').click();await t.page.locator('#talentReset').click();await text(t.page,'47／59');
 await t.page.locator('[data-section=skills]').click();await t.page.locator('#warriorSkillReset').click();await text(t.page,'59／59');
 await t.page.screenshot({path:out+'/both-resets-mage.png'});const after=await t.page.evaluate(()=>JSON.parse(localStorage.getItem('forest-mvp2-profile-mage')));assert.equal(after.points,59);assert.deepEqual(after.upgrades,[0,0,0,0]);assert.deepEqual(after.classExtraRanks,[0,0,0,0]);assert.deepEqual(after.talents,{});
 assert.equal(t.errors.length,0,t.errors.join('\n'));await t.ctx.close();
 console.log('Verified damaged backup in actual camp UI, persistence after reload, and real two-button reset.');
}finally{await browser.close();}
