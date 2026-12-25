// Chromium layout regression: use the actual index markup and stylesheet,
// synthesize HUD view states, and measure the rendered arena and input geometry.
import {readFileSync,writeFileSync,mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
const root=new URL('../',import.meta.url);
const markup=readFileSync(new URL('index.html',root),'utf8').replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,'').replace(/<link\b[^>]*>/gi,'');
const css=readFileSync(new URL('src/style.css',root),'utf8');
const assertions=`<script>
 const by=id=>document.getElementById(id),stage=by('stage'),hud=by('hud');
 stage.classList.add('hudActive');hud.hidden=false;by('menu').hidden=true;by('touch').hidden=false;
 by('miniMap').hidden=false;by('mapToggle').hidden=false;by('health').textContent='HP 999/1024';by('mana').textContent='MP 123/240';by('hudQuickStats').textContent='Lv. 60 · 藥水 ×99';by('wave').textContent='暮色森林 · 首領房';by('task').textContent='找尋前往下一房間的入口';by('autoAttackQuick').hidden=false;
 const rect=e=>{const r=e.getBoundingClientRect();return [r.left,r.top,r.width,r.height]};
 let errors=[],checked=0;const eq=(a,b,label)=>{if(JSON.stringify(a)!==JSON.stringify(b))errors.push(label+JSON.stringify([a,b]));};
 for(const mode of ['solo','party','training']){
  stage.dataset.hudMode=mode;by('trainingStats').hidden=mode!=='training';by('partyStrip').hidden=mode!=='party';by('partyStrip').textContent='四名隊友狀態 P1 P2 P3 P4';
  by('bossBar').hidden=true;by('foxMeter').hidden=true;by('summonMeter').hidden=true;by('hudStatus').textContent='無特殊狀態';
  const arena=rect(by('canvas')),control=rect(by('stick')),height=rect(hud)[3];
  for(const phase of ['boss','enraged','defeat','after']){
   by('bossBar').hidden=phase==='after';by('bossBar').textContent='首領 巡守守衛 · '+phase+' 100% · 封印護盾';
   by('hudStatus').textContent='中毒 10.0s · 護盾 3.5s · 冰雷準備 · 熔印';
   by('task').textContent='非常長的任務指示測試非常長的任務指示測試非常長的任務指示測試';by('runeQuick').hidden=phase==='after';
   by('saveWarn').hidden=phase!=='enraged';by('saveWarn').textContent='警告：儲存失敗';
   by('foxMeter').hidden=false;by('foxPower').textContent='妖力 100/100';
   eq(rect(by('canvas')),arena,mode+phase+' arena');eq(rect(by('stick')),control,mode+phase+' control');eq(rect(hud)[3],height,mode+phase+' hud');
   const stacked=v=>v.every((r,i)=>r[0]===v[0][0]&&r[2]===v[0][2]&&r[2]>0&&(i===0||r[1]>=v[i-1][1]+v[i-1][3]));
   const v=[by('health'),by('mana'),by('foxPower')].map(rect);if(!stacked(v))errors.push('resource column '+JSON.stringify(v));
   if(rect(by('hudQuickStats'))[0]<v[0][0]+v[0][2])errors.push('status overlaps resources');
   by('foxMeter').hidden=true;by('summonMeter').hidden=false;by('summonCount').textContent='召喚 2/2';
   const w=[by('health'),by('mana'),by('summonCount')].map(rect);if(!stacked(w))errors.push('summon column');
   by('summonMeter').hidden=true;checked++;
  }
 }
 parent.postMessage({errors,checked,viewport:[innerWidth,innerHeight]},'*');
 </script>`;
const actual=markup.replace('</head>','<style>'+css+'</style></head>').replace('</body>',assertions+'</body>');
const dir=mkdtempSync(join(tmpdir(),'combat-hud-layout-')),file=join(dir,'layout.html');
try{
 const dims=[[320,568],[375,667],[390,844],[430,932],[844,390]];
 const host='<meta charset=utf-8><body><pre id="report">PENDING</pre><script>const results=[];addEventListener("message",e=>{results.push(e.data);if(results.length==='+dims.length+')document.getElementById("report").textContent=JSON.stringify(results)});const html='+JSON.stringify(actual).replace(/<\//g,'<\\/')+';for(const [w,h] of '+JSON.stringify(dims)+'){let f=document.createElement("iframe");f.style.width=w+"px";f.style.height=h+"px";f.srcdoc=html;document.body.append(f);}</script></body>';
 writeFileSync(file,host);
 let text;
 if(process.env.PLAYWRIGHT_MODULE){
  // Optional renderer shell when system Chromium CLI lacks --dump-dom.
  const {chromium}=await import(pathToFileURL(process.env.PLAYWRIGHT_MODULE));
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'chromium',headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--no-zygote','--single-process']});
  try{const page=await browser.newPage();await page.goto(pathToFileURL(file).href);await page.waitForFunction(()=>document.getElementById('report').textContent!=='PENDING',{},{timeout:15000});text=await page.locator('#report').textContent();}finally{await browser.close();}
 }else{
  const run=spawnSync(process.env.CHROMIUM||'chromium',['--headless','--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--no-first-run','--user-data-dir='+join(dir,'chrome'),'--virtual-time-budget=5000','--dump-dom','file://'+file],{encoding:'utf8',maxBuffer:12*1024*1024,timeout:30000});
  text=run.stdout?.match(/<pre id="report">([^<]*)<\/pre>/)?.[1];if(!text||text==='PENDING')throw new Error('Chromium layout test did not report: '+run.stderr?.slice(-1000));
 }
 const output=JSON.parse(text);console.log(JSON.stringify(output));if(output.length!==dims.length||output.some(x=>x.errors.length||x.checked!==12))process.exitCode=1;
}finally{rmSync(dir,{recursive:true,force:true});}
