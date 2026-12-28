import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeControls,readControls,saveControls,CONTROL_KEY} from './src/control-preferences.mjs';
import {playerRangeKind,playerRangeVisible,dangerVisible,beforeImpactOnly} from './src/range-display.mjs';
import {bossHudSummary} from './src/combat-hud.mjs';
import {readFileSync} from 'node:fs';
test('three independent display options migrate old saved settings and persist exactly',()=>{
 const m=new Map([[CONTROL_KEY,JSON.stringify({attackMode:'direction',autoAttack:true,warriorHold:'repeat'})]]);
 const storage={getItem:k=>m.get(k),setItem:(k,v)=>m.set(k,v)};
 const old=readControls(storage);assert.equal(old.showBasicRange,false);assert.equal(old.showSkillRange,false);assert.equal(old.showDangerWarning,true);
 for(const basic of [true,false])for(const skill of [true,false])for(const danger of [true,false]){
  const v=saveControls(storage,{...old,showBasicRange:basic,showSkillRange:skill,showDangerWarning:danger});assert.deepEqual(v,readControls(storage));assert.equal(v.showBasicRange,basic);assert.equal(v.showSkillRange,skill);assert.equal(dangerVisible(v),danger);assert.equal(v.warriorHold,'repeat');
 }
 assert.equal(normalizeControls({showDangerWarning:'false'}).showDangerWarning,true);
});
test('all public professions and archived roles classify basic melee, ranged and charged versus skills',()=>{
 for(const job of ['warrior','mage','archer','fox','cat','flower','summoner','lancer','fenrir']){
  const players=[{id:'p',job}];
  for(const fx of [{kind:'attack'},{kind:'slash'},{kind:'attack',type:'warriorWave'},{kind:'boltLaunch',skillKind:'attack'},{kind:'lanceThrust',basicAttack:true}]){
   const e={...fx,owner:'p'};assert.equal(playerRangeKind(e,players),'basic');assert(!playerRangeVisible({showBasicRange:false,showSkillRange:true},e,players));assert(playerRangeVisible({showBasicRange:true,showSkillRange:false},e,players));
  }
  for(const kind of ['spin','ice','rain','foxTail','moonBurst','bloomField','dreamBurst','lanceThrust','fenrirClaw']){
   const e={kind,owner:'p'};assert.equal(playerRangeKind(e,players),'skill');assert(!playerRangeVisible({showBasicRange:true,showSkillRange:false},e,players));assert(playerRangeVisible({showBasicRange:false,showSkillRange:true},e,players));
  }
 }
});
test('enemy warning off hides pre-impact cues but never classifies damage hazards as player ranges',()=>{
 const p=[{id:'p',job:'warrior'}],off={showBasicRange:false,showSkillRange:false,showDangerWarning:false};
 for(const e of [{kind:'enemy',owner:'p'},{kind:'enemy',owner:'boss'},{kind:'enemy',owner:'terrain'},{kind:'playerImpact',owner:'p'}])assert(playerRangeVisible(off,e,p));
 assert(beforeImpactOnly({kind:'foxBossPillar'}));assert(beforeImpactOnly({kind:'wardenOrb',delay:1}));assert(!beforeImpactOnly({kind:'wardenOrb',delay:0}));assert(!beforeImpactOnly({kind:'lava'}));
 const boss={hp:50,maxHp:100,telegraph:{pattern:'崩月',remaining:.7}};
 assert.match(bossHudSummary(boss,'王').action,/崩月/);assert.equal(bossHudSummary(boss,'王',false).action,'');assert.equal(bossHudSummary(boss,'王',false).compact,'50% · P1');
 assert.match(bossHudSummary({...boss,telegraph:null,recovery:2},'王',false).action,/破綻/);
});
test('settings and actual rendering wire all three switches independently',()=>{
 const main=readFileSync('src/main.ts','utf8'),html=readFileSync('index.html','utf8');
 for(const k of ['showBasicRange','showSkillRange','showDangerWarning'])assert(html.includes('data-range-toggle="'+k+'"'));
 for(const line of ['if(z&&showRange)warriorGround','if(z&&showRange)mageGround','if(showRange)classGround','if(z&&showRange)archerGround','if(controlPrefs.showSkillRange&&e.range>0)','if(a&&a.radius&&dangerVisible(controlPrefs))','beforeImpactOnly(h)'])assert(main.includes(line),line);
 // Actual hazards and hits are not gated by showDangerWarning.
 assert(main.includes("if(h.kind==='treantPellet')treantPelletView"));assert(main.includes("if(f.kind==='enemy'&&rosePattern(f.pattern)){roseImpact"));
});
