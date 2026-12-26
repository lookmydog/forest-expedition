// Convert a completed raw benchmark JSON into a reviewable Markdown report.
// No performance assertions masquerade as correctness tests: flag candidates
// for tuning, leave thresholds as proposed goals until design approval.
import {readFileSync,writeFileSync} from 'node:fs';
import {JOBS,LEVELS,STRESS} from './balance-harness.mjs';
import {stages} from '../src/engine.mjs';
import {DIFFICULTY_IDS,difficultyInfo} from '../src/difficulty.mjs';
const [input,out]=process.argv.slice(2);
if(!input||!out)throw Error('Usage: node scripts/balance-report.mjs INPUT.json OUTPUT.md');
const r=JSON.parse(readFileSync(input,'utf8'));
if(r.schema!==1)throw Error('Unknown report schema');
const names={warrior:'劍士',mage:'法師',archer:'弓箭手',fox:'九尾狐',cat:'月影貓靈',flower:'森羅花神',summoner:'御靈召喚師'};
const buildName={fierce:'猛攻',swift:'迅捷',ward:'守禦',focus:'凝神',critical:'暴擊',naked:'裸裝',regular:'一般裝'};
const w=x=>x.windows.at(-1),mean=(a,key)=>a.length?a.reduce((s,x)=>s+key(x),0)/a.length:NaN;
const n=(v,d=1)=>Number.isFinite(v)?v.toFixed(d):'—';
const med=a=>{const t=[...a].sort((x,y)=>x-y);return t.length?(t[Math.floor(t.length/2)]+t[Math.floor((t.length-1)/2)])/2:NaN;};
const filter=(job,level,build,scenario,policy='rotation')=>r.training.filter(x=>x.job===job&&x.level===level&&x.build===build&&x.scenario===scenario&&x.policy===policy);
const lines=['# 戰鬥 2.0｜第一階段基準報告','',
`來源：${r.reference||'未指定'}。本報告為固定操控策略、無藥水、無主動閃避的引擎測試，不是玩家實測或最強流派排名。`,'',
`固定亂數種子：${r.seeds.join(', ')}；訓練 ${r.training.length}、首領房 ${r.bossRooms.length}、LAN 組隊 ${r.parties.length}，共 ${r.training.length+r.bossRooms.length+r.parties.length} 場；每場記 30 / 60 秒快照，提前結束保留實際耗時。`,'',
'## 1. 裸裝角色基礎成長（面板攻擊）','',
'| 職業 | Lv.1 | Lv.20 | Lv.40 | Lv.60 | 末／初 | Lv.60 HP / MP |','|---|---:|---:|---:|---:|---:|---:|'];
for(const job of JOBS){const p=LEVELS.map(l=>filter(job,l,'naked','single','basic')[0].panel);lines.push(`| ${names[job]} | ${p.map(q=>q.attack).join(' | ')} | ${n(p[3].attack/p[0].attack,2)}× | ${p[3].hp} / ${p[3].mp} |`);}
lines.push('','## 2. 單目標／群體 60 秒輸出（實際 HP 差值）','','單目標使用單一固定木樁，群體使用三個木樁；保留遊戲命中幾何，改為中性生命比例和大生命池，移除其預設冰凍，避免擊殺截斷或預先引發冰雷連攜。群體傷害為總合，不能與單體當相同指標。','',
'| 職業 | Lv1 裸裝單體 | Lv20 一般單體 | Lv40 一般單體 | Lv60 一般單體 | Lv60 一般群體 | Lv60 壓力最高單體樣本 | 倍率（對一般） |','|---|---:|---:|---:|---:|---:|---|---:|');
for(const job of JOBS){
 const row=[mean(filter(job,1,'naked','single'),x=>w(x).windowDps),...LEVELS.slice(1).map(l=>mean(filter(job,l,'regular','single'),x=>w(x).windowDps)),mean(filter(job,60,'regular','dummy'),x=>w(x).windowDps)];
 const candidates=STRESS.flatMap(build=>[0,1].map(v=>({build,v,dps:mean(filter(job,60,build,'single').filter(x=>x.variant===v),x=>w(x).windowDps)}))).sort((a,b)=>b.dps-a.dps),best=candidates[0];
 lines.push(`| ${names[job]} | ${row.map(v=>n(v)).join(' | ')} | ${buildName[best.build]} #${best.v+1}：${n(best.dps)} | ${n(best.dps/row[3],2)}× |`);
}
lines.push('','## 3. 滿級疊加風險（樣本，不是全域最佳解）','','建議警戒：常駐增傷 >40%、冷卻縮短 >35%、暴擊 >50%、面板常駐減傷 >50%。這些僅為規劃門檻，現版允許超過，不作為測試失敗條件。低血量、契約、護盾、精準格擋、追加傷害不等同面板，另需實戰檢查。','',
'| 職業 | 面板增傷最高 | 冷卻縮短最高 | 暴擊最高 | 非低血時承傷降低最高 | 回魔/秒最高 | 固定木樁護盾覆蓋最高 |','|---|---:|---:|---:|---:|---:|---:|');
for(const j of JOBS){const t=r.training.filter(x=>x.job===j&&x.scenario==='single'&&STRESS.includes(x.build));const max=k=>Math.max(...t.map(x=>x.panel[k]));lines.push(`| ${names[j]} | ${n(max('damageBonus')*100)}% | ${n(max('cooldownReduction')*100)}% | ${n(max('crit')*100)}% | ${n(max('damageReduction')*100)}% | ${n(max('mpPerSec'))} | ${n(Math.max(...t.map(x=>w(x).shieldDuty))*100)}% |`);}
lines.push('','### 移動、首領訓練實測（Lv.60）','','一般裝每種子一場；壓力配置每種子十場。固定控制器，完成時間包含走位與首領機制。訓練首領不是後期地城。','',
'| 職業 | 移動：一般裝中位秒 | 移動：壓力最快秒 | 首領：一般裝中位秒 | 首領：壓力最快秒 | 首領：壓力完成 |','|---|---:|---:|---:|---:|---:|');
for(const j of JOBS){
 const rows=['moving','boss'].map(s=>{const normal=filter(j,60,'regular',s).filter(x=>w(x).outcome==='won'),stress=r.training.filter(x=>x.job===j&&x.level===60&&x.scenario===s&&STRESS.includes(x.build)),wins=stress.filter(x=>w(x).outcome==='won');return [med(normal.map(x=>w(x).elapsed)),wins.length?Math.min(...wins.map(x=>w(x).elapsed)):NaN,wins.length,stress.length];});
 lines.push(`| ${names[j]} | ${n(rows[0][0])} | ${n(rows[0][1])} | ${n(rows[1][0])} | ${n(rows[1][1])} | ${rows[1][2]}/${rows[1][3]} |`);
}
lines.push('','## 4. 15 關 × 四難度首領房','',
'以推薦等級的一般裝、合法技能點進入孤立首領房（含援軍、真實首領機制，不含前段探索、藥水、祝福、玩家躲招）；不是完整地城通關率。勝率依每難度 7 職業與種子計，超過 60 秒未清或倒地不算勝。','',
'| 關卡 | 普通 HP / 完成 | 困難 HP / 完成 | 噩夢 HP / 完成 | 深淵 HP / 完成 |','|---|---|---|---|---|');
for(const s of stages){const cells=DIFFICULTY_IDS.map(d=>{const a=r.bossRooms.filter(x=>x.stage===s.id&&x.difficulty===d);return `${a[0].initialBossHp.toLocaleString('en-US')} / ${a.filter(x=>w(x).outcome==='won').length}/${a.length}`;});lines.push(`| ${s.name} | ${cells.join(' | ')} |`);}
lines.push('','各難度整體：','','| 難度 | 完成 | 倒地 | 逾時 | 已完成場中位秒數 |','|---|---:|---:|---:|---:|');
for(const d of DIFFICULTY_IDS){const a=r.bossRooms.filter(x=>x.difficulty===d),won=a.filter(x=>w(x).outcome==='won'),lost=a.filter(x=>w(x).outcome==='lost');lines.push(`| ${difficultyInfo(d).name} | ${won.length}/${a.length} | ${lost.length} | ${a.length-won.length-lost.length} | ${n(med(won.map(x=>w(x).elapsed)))} |`);}
lines.push('','## 5. 連線模式（區網引擎）','','僅暮色森林首領房，無單人天賦、無真實網路延遲。以等級 1 和 20、普通裝及 1–4 人測試同職業與混合隊伍。','',
'| 等級 | 職業 | 首領 HP | 60 秒結果／完成時間 | 整隊有效治癒 |','|---:|---|---:|---|---:|');
for(const level of [1,20]){const combos=[...new Set(r.parties.filter(x=>x.level===level).map(x=>x.jobs.join(',')))];for(const combo of combos){const a=r.parties.filter(x=>x.level===level&&x.jobs.join(',')===combo),wins=a.filter(x=>w(x).outcome==='won');lines.push(`| ${level} | ${combo.split(',').map(j=>names[j]).join('＋')} | ${a[0].initialBossHp} | ${wins.length}/${a.length} 勝／${n(med(wins.map(x=>w(x).elapsed)))} 秒 | ${n(mean(a,x=>w(x).skillHealing),0)} |`);}}
const stressSingle=r.training.filter(x=>x.scenario==='single'&&STRESS.includes(x.build));
const strongest=[...stressSingle].sort((a,b)=>w(b).windowDps-w(a).windowDps)[0];
const fastest=[...r.parties].filter(x=>w(x).outcome==='won').sort((a,b)=>w(a).elapsed-w(b).elapsed)[0];
const peakShield=stressSingle.reduce((a,b)=>w(a).shieldDuty>w(b).shieldDuty?a:b);
const normalLate=r.bossRooms.filter(x=>x.difficulty==='normal'&&['bloom','toxin','pollen','roots','rose'].includes(x.stage)),abyssLate=r.bossRooms.filter(x=>x.difficulty==='abyss'&&['bloom','toxin','pollen','roots','rose'].includes(x.stage));
lines.push('','## 6. 優先風險與第二階段方向','',
`1. **等級與附加倍率膨脹。** 樣本最高單體 ${names[strongest.job]}（${buildName[strongest.build]} #${strongest.variant+1}，seed ${strongest.seed}）為 ${n(w(strongest).windowDps)} DPS；不是全域極限。重整等級、武器及乘算層；技能效果不應只靠上調傷害。`,
`2. **防禦／資源循環。** ${names[peakShield.job]} 的固定木樁護盾覆蓋最高 ${n(w(peakShield).shieldDuty*100)}%，不能直接推論無敵，但應優先驗證實戰護盾、傷害減免、冷卻、回魔循環是否互相放大。`,
`3. **首領曲線不同步。** 後五關普通 ${normalLate.filter(x=>w(x).outcome==='won').length}/${normalLate.length} 完成，深淵 ${abyssLate.filter(x=>w(x).outcome==='won').length}/${abyssLate.length} 完成；現版普通高等級血量成長與攻擊公式可能使不同難度落差太大。此腳本不閃避，必須搭配真實玩家走位驗證；不可直接把倒地等同無解。`,
`4. **LAN 成長與隊伍人數。** 四人首領 HP 僅為單人約 2.32 倍；樣本最快 ${fastest.jobs.map(j=>names[j]).join('＋')} Lv.${fastest.level}，${n(w(fastest).elapsed,2)} 秒。後續應讓多人機制與隊伍戰力預算同步調整，而非僅放大數值。`,
'');
lines.push('','## 7. 原始資料與限制','','執行：`npm run balance -- --out /tmp/forest-balance.json --seeds 123`；報表：`node scripts/balance-report.mjs /tmp/forest-balance.json docs/balance-baseline.md`。可用多個逗號分隔的種子。原始資料包含每次配置、HP/MP、實際 DPS、固定時間 DPS、傷害類別、有效治療、每幀淨 HP 損失（不是原始承傷，可能被同幀治療抵消）、護盾/無敵覆蓋、缺魔樣本（不是實際施放失敗次數）、請求次數（不是成功施放次數）、勝敗／時間。','',
'比較：保存上一版與新版原始 JSON（相同種子），執行 `node scripts/balance-compare.mjs 舊版.json 新版.json`，檢查同配置 DPS、首領完成狀態及覆蓋率變化。比較腳本只發出警戒，不會以任意暫定閾值阻止後續有意的平衡調整。','','下一階段：統一加算與乘算分類、分段等級成長、裝備預算與對應關卡曲線。先以固定輸出、守護、資源循環與首領房的基準差異評估。不可把單一腳本勝敗視為真實手機操作結果。未實作八選四、連攜、出招/操作最佳化、所有裝備詞綴和天賦排列的窮舉、端到端整座地牢測試；這些留後續階段。','');
writeFileSync(out,lines.join('\n'));
