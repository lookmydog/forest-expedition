import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {combatHudStatus} from './src/combat-hud.mjs';
test('HUD status reflects authoritative timers, only own live enemy marks and actual blessings',()=>{
 const p={id:'p',job:'mage',shield:1.2,cleansePoison:2,terrainSlow:0,boons:{crit:.08},warriorCounterUntil:3,procs:{moonVeil:0}};
 const g={time:10,enemies:[{hp:100,kitMarks:{p:{magma:13},q:{iceWall:13}},frozen:.4},{hp:0,kitMarks:{p:{iceWall:20}}}]};
 const before=JSON.stringify([p,g]),result=combatHudStatus(p,g);
 assert.deepEqual(result.map(x=>x.short),['中毒 2.0s','護盾 1.2s','熔印','冰雷準備','暴擊↑']);
 assert.equal(JSON.stringify([p,g]),before);
 assert.deepEqual(combatHudStatus(null,g),[]);
});
test('arena reservation is independent of Boss and resource rendering',()=>{
 const html=readFileSync(new URL('./index.html',import.meta.url),'utf8');
 const css=readFileSync(new URL('./src/style.css',import.meta.url),'utf8');
 const main=readFileSync(new URL('./src/main.ts',import.meta.url),'utf8');
 assert.match(html,/class="hudContext"><span id="hudQuickStats"[^>]*><\/span><span id="bossBar" hidden><\/span><span id="hudStatus"/);
 assert.match(css,/#hud \.hudVitals:has\(\.foxMeter:not\(\[hidden\]\)\)\{grid-column:1;grid-row:2;[^}]*grid-template-columns:minmax\(0,1fr\)/);
 assert.match(css,/#stage\.hudActive #hud\{[^}]*height:var\(--hud-space\)/);
 assert.match(html,/id="hudQuickStats"/);
 assert.match(main,/setText\('hudQuickStats',self\?/);
 assert.match(main,/arenaResizer\.observe\(\$\('canvas'\)\)/);
 assert.doesNotMatch(main,/hudHeight\.observe|setProperty\('--hud-space'/);
});

test('mage HUD exposes real fusion timer and only valid currently frozen owned ice mark',()=>{
 const p={id:'p',job:'mage',procs:{frostFlame:5.4}},e={hp:30,frozen:2,kitMarks:{p:{fusionIce:12}}},g={time:10,enemies:[e]};
 assert(combatHudStatus(p,g).some(x=>x.short==='融合冷卻 5.4s'));
 p.procs.frostFlame=0;assert(combatHudStatus(p,g).some(x=>x.short==='霜炎準備'));
 e.kitMarks.p.magma=12;assert(!combatHudStatus(p,g).some(x=>x.short==='霜炎準備'));
 e.kitMarks.p.magma=0;e.frozen=0;assert(!combatHudStatus(p,g).some(x=>x.short==='霜炎準備'));
});
test('compact boss bar puts health, phase and punish timer before long names',async()=>{
 const {bossHudSummary,shortCombatStatus}=await import('./src/combat-hud.mjs');
 const e={hp:47,maxHp:100,phase2:true,recovery:1.55};
 const x=bossHudSummary(e,'黑薔薇花龍');assert.equal(x.compact,'47% · P2 · 破綻 1.6s');assert.match(x.full,/黑薔薇花龍/);assert.match(x.action,/傷害 \+15%/);
 assert.match(bossHudSummary({...e,ritual:{type:'channel'}},'王').compact,/中斷儀式/);
 assert.match(bossHudSummary({...e,recovery:0,telegraph:{pattern:'崩月',remaining:.24}},'王').action,/崩月 · 0.2 秒/);
 assert.equal(shortCombatStatus([{short:'毒'},{short:'盾'},{short:'急速'}]),'毒 · 盾 +1');
 assert.equal(bossHudSummary({hp:0},'王'),null);
});

test('two-form chapter bosses show the actual form and guard state, independent of legacy phase2 flag',async()=>{
 const {bossHudSummary}=await import('./src/combat-hud.mjs');
 const e={hp:5400,maxHp:12000,c5Form:2};assert.equal(bossHudSummary(e,'利維坦').compact,'45% · P2');
 assert.match(bossHudSummary({...e,c5Transform:.8},'利維坦').compact,/P2 · 變身/);
 assert.match(bossHudSummary({...e,c5Form:1,c5Shield:{hp:30,maxHp:60,left:2}},'利維坦').compact,/P1 · 護盾 50%/);
});
