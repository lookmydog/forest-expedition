import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {SETUP_VIEWS,setupView,resultReport} from './src/ui-flow.mjs';
import {stages,freshProfile} from './src/engine.mjs';
const html=readFileSync(new URL('./index.html',import.meta.url),'utf8');
const css=readFileSync(new URL('./src/style.css',import.meta.url),'utf8');
test('preparation navigation offers five valid views with explicit fallback and a single launch control',()=>{
 assert.deepEqual(SETUP_VIEWS,['role','route','camp','adventures','modes']);assert.equal(setupView('invalid'),'role');
 for(const v of SETUP_VIEWS){assert.equal(setupView(v),v);assert.match(html,new RegExp('data-setup-view="'+v+'"'));assert.match(html,new RegExp('id="setup'+v[0].toUpperCase()+v.slice(1)+'"'));}
 const ids=[...html.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(ids).size,ids.length);
 const dock=html.slice(html.indexOf('class="setupFooter"'),html.indexOf('</section>',html.indexOf('class="setupFooter"')));
 for(const id of ['solo','launchHero','launchStage','notice'])assert(dock.includes('id="'+id+'"'));
 assert.match(css,/#setupScreen:not\(\[hidden\]\)\{display:grid;grid-template-rows:auto minmax\(0,1fr\) auto/);
 assert.match(css,/#setupContent\{overflow:auto;min-height:0/);
 for(const stage of stages)assert(existsSync(new URL('./public/art/battle/'+(stages.indexOf(stage)>=15?'world-':'')+'floor-'+stage.theme+'.webp',import.meta.url)));
});
test('outcome summary distinguishes total holdings from run results and does not mutate the profile',()=>{
 const p={...freshProfile(),level:12,materials:526,wins:15,inventory:[{id:'a'}]},before=JSON.stringify(p);
 const data={profile:p,stageName:'暮色森林',difficultyName:'普通',time:15.2,route:['守護祝福'],record:'',phase:'won'};
 const r=resultReport(data);assert.equal(r.outcome,'won');assert.equal(r.subtitle,'暮色森林 · 普通');
 assert.deepEqual(r.metrics.find(x=>x[0]==='持有鍛造石'),['持有鍛造石','526']);
 assert.deepEqual(r.metrics.find(x=>x[0]==='背包裝備總數'),['背包裝備總數','1 件']);
 assert.match(r.notes,/並非本次獎勵/);assert.match(r.notes,/守護祝福/);assert.equal(before,JSON.stringify(p));
 assert.equal(resultReport({...data,phase:'lost'}).outcome,'lost');assert.equal(resultReport({...data,phase:'retreated'}).kicker,'SAFE RETREAT');
});
test('training result has only actual training values, separate best, and no fabricated rewards',()=>{
 const r=resultReport({phase:'won',profile:{...freshProfile(),materials:900},training:{seconds:12.3,totalDamage:615,dps:50,critRate:11,skillShare:32,skillHealing:20},best:'歷史最高 DPS 60.0'});
 assert.deepEqual(r.metrics.find(v=>v[0]==='平均 DPS'),['平均 DPS','50.0']);assert.equal(r.metrics.length,6);
 assert.match(r.subtitle,/不計經驗、戰利品/);assert.match(r.notes,/歷史最高 DPS 60.0/);assert(!JSON.stringify(r).includes('900'));
});
test('complete task remains available in details and result has a return path independent of restart',()=>{
 for(const id of ['hudTaskFull','hudWaveFull','hudClose','resultBack','resultGear','restart','nextStage'])assert(html.includes('id="'+id+'"'));
 assert.match(html,/id="hudClose">關閉<\/button><\/div><div class="hudDetailActions"/);
 assert.match(css,/\.hudDetailsPanel \.loadoutHead/);
 assert.match(css,/\.resultMetrics\{grid-template-columns:repeat\(2,minmax\(0,1fr\)\)\}/);
});
test('difficulty is visible before chapter scrolling; task detail mirrors the final training/party text',()=>{
 const route=html.slice(html.indexOf('id="setupRoute"'),html.indexOf('id="setupCamp"'));
 assert(route.indexOf('id="difficultyPanel"')<route.indexOf('id="stageList"'));
 const main=readFileSync(new URL('./src/main.ts',import.meta.url),'utf8');
 const feed=main.slice(main.indexOf('function feed('),main.indexOf('let reportSignature'));
 assert(feed.indexOf("setText('hudTaskFull'")>feed.indexOf("setText('wave','訓練場"));
 assert(feed.indexOf("setText('hudTaskFull'")>feed.indexOf('renderParty(self,boss)'));
 const backup=html.slice(html.indexOf('id="backupPanel"'),html.indexOf('id="skillGuidePanel"'));
 assert.equal((backup.match(/class="backupSection"/g)||[]).length,3);
 assert.deepEqual(resultReport({phase:'lost',profile:freshProfile(),progress:'2/3'}).metrics[2],['已清戰鬥房','2/3']);
});
