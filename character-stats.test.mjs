import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createGame,addPlayer,step,setInput,freshProfile,characterEngineStats,skillRuntime,combatBonuses} from './src/engine.mjs';
import {characterStats} from './src/character-stats.mjs';
const jobs=['warrior','mage','archer','fox','cat','flower','summoner'];
const equip=(id,slot,power,affix)=>({id,slot,power,affix,name:id,rank:0,rarity:2});
test('all seven jobs produce detailed read-only stats with exact HP/MP, core multipliers and skill cost/cooldown',()=>{
 for(const job of jobs){
  const inventory=[equip('w','weapon',20,'fierce'),equip('a','armor',15,'ward'),equip('m','accessory',12,'focus')];
  const g=createGame('forest',false,true,()=>.2,{advanced:true,variation:true}),p=addPlayer(g,'p',job,{...freshProfile(),level:12,inventory,equipped:{weapon:'w',armor:'a',accessory:'m'},upgrades:[2,1,0,0]});
  p.boons={damage:.15,defense:.1,cooldown:.2,crit:.1,regen:1};const before=JSON.stringify(p),s=characterStats(g,p),n=characterEngineStats(g,p);
  assert.equal(p.maxHp,n.baseHp+n.levelHp+n.armorHp);assert.equal(p.maxMp,n.baseMp+n.levelMp+n.accessoryMp);assert.deepEqual(n.b,combatBonuses(p));
  assert.equal(s.summary.length,6);assert.equal(s.groups.length,10);assert.equal(s.groups.find(g=>g.title==='流派技能').rows.filter(r=>r[0].includes('Lv.')).length,4);
  assert.equal(n.regen,Math.min(12,8+n.accessory*.025+n.b.regen));assert(!JSON.stringify(s).includes('NaN'));assert.equal(JSON.stringify(p),before);
 }
});
test('actual sword basic damage and cooldown match the neutral expected value with gear and talents',()=>{
 const g=createGame('forest',false,true),p=addPlayer(g,'p','warrior',{...freshProfile(),level:10,specialty:'vanguard',inventory:[equip('w','weapon',11,'fierce')],equipped:{weapon:'w'},talents:{w_edge:3}});
 step(g,.05);g.walls=[];g.terrain=null;p.x=400;p.y=320;p.inv=100;
 const e={id:'t',kind:'wolf',x:460,y:320,hp:1000,maxHp:2000,cd:999,slow:0,armor:0,frozen:0,pattern:0};g.enemies=[e];p.boons.damage=.2;
 const n=characterEngineStats(g,p),before=e.hp;setInput(g,p.id,{action:'attack',aimX:e.x,aimY:e.y});step(g,.05);
 assert.equal(before-e.hp,n.attack);assert.equal(p.cooldowns.attack,n.cd);assert.equal(n.talentAttack,18);
});
test('shared active skill cost and initial cooldown correspond to real cast with perks and upgrade',()=>{
 const g=createGame('forest',false,true,()=>.01,{advanced:true,variation:true}),p=addPlayer(g,'p','mage',{...freshProfile(),level:10,upgrades:[2,0,0,0]});
 step(g,.05);g.walls=[];g.terrain=null;g.variation.perk='quick';p.mp=p.maxMp;p.boons.cooldown=.20;
 const q=skillRuntime(g,p,0),before=p.mp;setInput(g,p.id,{action:'skill',aimX:480,aimY:200});step(g,.05);
 assert.equal(before-p.mp,q.cost);assert.equal(p.cooldowns.skill,q.cd);assert.equal(q.up.level,3);
 assert(characterStats(g,p).groups.find(x=>x.title==='流派技能').rows.some(r=>String(r[1]).includes('MP '+q.cost)));
});
test('title routes, settings, stats entries, and solo pause guard are separated in the real UI source',()=>{
 const html=readFileSync(new URL('./index.html',import.meta.url),'utf8'),main=readFileSync(new URL('./src/main.ts',import.meta.url),'utf8');
 const ids=[...html.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]);assert.equal(ids.length,new Set(ids).size);
 const title=html.slice(html.indexOf('id="titleScreen"'),html.indexOf('id="setupScreen"'));
 assert.match(title,/id="enterGame"/);assert.match(title,/id="openSettings"/);assert.doesNotMatch(title,/id="jobGroups"|musicVolume|id="stageList"/);
 assert.match(html,/id="setupScreen" hidden/);const settings=html.slice(html.indexOf('id="settingsPanel"'),html.indexOf('id="characterStatsPanel"'));
 assert.match(settings,/id="musicVolume"/);assert.match(settings,/id="sfxVolume"/);assert.match(settings,/id="settingsMute"/);
 for(const id of ['statMenu','statCamp','statBattle','statsClose'])assert(ids.includes(id));
 assert.match(main,/function openCharacterStats\(\)\{\s*stopMovement\(\)/);
 assert.match(main,/\$\('hudDetails'\)\.hidden&&\$\('loadout'\)\.hidden&&\$\('characterStatsPanel'\)\.hidden&&\$\('settingsPanel'\)\.hidden/);
});
test('Nine-tail Fox data shows its actual dual-resource requirement without renaming MP',()=>{
 const g=createGame('forest',false,true),p=addPlayer(g,'p','fox',freshProfile());p.foxPower=84;
 const s=characterStats(g,p),row=s.groups.find(x=>x.title==='流派技能').rows.find(x=>x[0].startsWith('九尾解放'));
 assert.match(row[1],/妖力 100（目前 84\/100）/);assert.match(row[2],/原始妖力 100/);assert(s.summary.some(r=>r[0]==='魔力 MP'));
});
