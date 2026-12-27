import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame,addPlayer,step,setInput,stages} from './src/engine.mjs';
import {DIFFICULTY_IDS,difficultyKey} from './src/difficulty.mjs';
import {endgameRound} from './src/advanced-expedition.mjs';
import {endgameFactor} from './src/combat-balance.mjs';
import {MOON_PATTERNS,MOON_COLLAPSE_RETURN,MOON_COLLAPSE_RADIUS,MOON_FAN_WAVE_LIFE,moonKnightScale,moonKnightHpScale,allocateMoonKnight} from './src/moon-knight.mjs';
import {bossEntryTop,bossCameraCenter,BOSS_ATLAS_TOP} from './src/boss-framing.mjs';
import {worldBossSize,worldBossBaseSize,worldActorArt,WORLD_MOB_ORIGIN_Y,WORLD_MOB_FOOT_OFFSET} from './src/world-ink.mjs';
import {entryDistance,spaceEntryEnemies} from './src/entry-spawn.mjs';
const clears=Object.fromEntries(stages.flatMap(s=>[[s.id,1],...DIFFICULTY_IDS.map(d=>[difficultyKey(s.id,d),1])]));
function end(mode,wave){const g=createGame('forest',false,true,()=>.15,{advanced:true,mode}),p=addPlayer(g,'solo','warrior',{level:60,clears});step(g,.05);for(let i=1;i<wave;i++){for(const e of g.enemies)e.hp=0;step(g,.05);if(g.enemies.some(e=>e.mushroomChild)){for(const e of g.enemies)e.hp=0;step(g,.05);}assert.equal(g.phase,'passage');const gate=g.portal;Object.assign(p,{x:gate.x,y:gate.y});setInput(g,p.id,{});step(g,.05);assert.equal(g.wave,i+1);}return {g,p,boss:g.enemies.find(e=>e.kind==='boss')};}
test('actual ten-king fourth round and abyss floor 24 use the latest Moon Knight without doubling challenge HP',()=>{
 for(const [mode,wave] of [['rush',4],['abyss',24]]){
  const {g,p,boss}=end(mode,wave);assert.equal(g.stage,'temple');assert.equal(g.room.type,'endgameBoss');assert(boss?.moonKnightEnhanced);assert.equal(moonKnightScale(g.stage,boss),2);assert.equal(moonKnightHpScale(boss),1);
  assert.equal(worldActorArt(boss,g.stage,null).size,348*.7);assert.equal(boss.maxHp,Math.round(760*endgameFactor(endgameRound(mode,wave).factor,mode,wave)*1.4));assert.equal(boss.hp,boss.maxHp);assert(boss.y>=bossEntryTop(g.stage,boss));
  for(let k=0;k<4;k++){
   g.enemies=[boss];g.hazards=[];g.terrain=null;g.fx=[];Object.assign(boss,{x:480,y:285,pattern:k,cd:.01,recovery:0,frozen:0,stagger:0,phase2:false,telegraph:undefined});Object.assign(p,{x:480,y:445,inv:99});step(g,.05);
   assert.equal(boss.telegraph.pattern,MOON_PATTERNS[k]);
   if(k===0||k===1){boss.telegraph.remaining=.01;step(g,.05);assert.equal(g.hazards.filter(h=>h.kind==='moonWave').length,k===0?3:2);if(k===0)assert(g.hazards.every(h=>h.life===MOON_FAN_WAVE_LIFE));}
   if(k===2){for(let i=1;i<=3;i++){assert.equal(boss.telegraph.strike,i);assert.equal(boss.telegraph.total,1);boss.telegraph.remaining=.01;step(g,.05);}assert(!boss.telegraph);}
   if(k===3){const q=boss.telegraph;assert.equal(q.radius,MOON_COLLAPSE_RADIUS);q.remaining=.01;step(g,.05);assert.equal(boss.telegraph.pattern,MOON_COLLAPSE_RETURN);assert.equal(boss.telegraph.radius,q.radius);assert.equal(boss.telegraph.x,q.x);assert.equal(boss.telegraph.y,q.y);}
  }
 }
});
test('legacy rush Moon Knight active checkpoint keeps exact HP and replaces an obsolete warning only once',()=>{
 const {g,p,boss}=end('rush',4);delete boss.moonKnightEnhanced;delete boss.moonKnightHpMultiplier;boss.hp=444;boss.telegraph={x:boss.x,y:boss.y,radius:185,inner:75,remaining:1,total:1,pattern:'月蝕環刃'};const max=boss.maxHp;
 step(g,.05);assert.equal(boss.hp,444);assert.equal(boss.maxHp,max);assert.equal(moonKnightHpScale(boss),1);assert(boss.moonKnightEnhanced);assert(!boss.telegraph||MOON_PATTERNS.includes(boss.telegraph.pattern));step(g,.05);assert.equal(boss.maxHp,max);
 const story={kind:'boss',hp:37,maxHp:100};allocateMoonKnight(story);assert.equal(story.hp,74);assert.equal(story.maxHp,200);assert.equal(moonKnightHpScale(story),2);
});
test('actual 15 stage boss spawns across four difficulties keep head and bar inside the fixed view and preserve player safety gap',()=>{
 for(const stage of stages)for(const difficulty of DIFFICULTY_IDS){
  const g=createGame(stage.id,false,true,()=>.15,{advanced:true,difficulty});g.totalWaves=1;const p=addPlayer(g,'solo','warrior',{level:60,clears});step(g,.05);const b=g.enemies.find(e=>e.kind==='boss');assert(b,stage.id);assert(b.y>=bossEntryTop(stage.id,b)-4,`${stage.id} ${difficulty} y=${b.y}`);assert(Math.hypot(b.x-p.x,b.y-p.y)>=entryDistance(stage.id,b)-5,stage.id);
  const top=b.y+WORLD_MOB_FOOT_OFFSET-worldBossSize(stage.id,b)*(WORLD_MOB_ORIGIN_Y-BOSS_ATLAS_TOP[stage.id]);assert(top>=15,`${stage.id} top ${top}`);
 }
});
test('actual ten-king all rounds and flower rush all rounds preserve measured boss entry headroom',()=>{
 for(const [mode,count] of [['rush',10],['bloomRush',5]])for(let i=1;i<=count;i++){
  const {g,p,boss}=end(mode,i);assert(boss);const idx=stages.findIndex(s=>s.id===g.stage)+1;assert.equal(worldActorArt(boss,g.stage,null).size,worldBossBaseSize(g.stage,boss)*([4,10,15].includes(idx)?.7:.5));assert(boss.y>=bossEntryTop(g.stage,boss)-4,`${mode} ${i}`);assert(Math.hypot(boss.x-p.x,boss.y-p.y)>=entryDistance(g.stage,boss)-5);
 }
});
test('entry search still gives player space from north, south, east and west; normal mobs retain their original band',()=>{
 for(const stage of stages)for(const p of [{x:480,y:75},{x:480,y:565},{x:65,y:320},{x:895,y:320}]){
  const b={kind:'boss',hp:1,x:480,y:80,moonKnightEnhanced:stage.id==='temple'},g={stage:stage.id,enemies:[b],players:[{...p,hp:1}],walls:[]};spaceEntryEnemies(g);assert(b.y>=bossEntryTop(stage.id,b));assert(Math.hypot(b.x-p.x,b.y-p.y)>=entryDistance(stage.id,b));
 }
 const normal={kind:'wolf',x:480,y:75};spaceEntryEnemies({stage:'forest',enemies:[normal],players:[{hp:1,x:480,y:550}],walls:[]});assert.equal(normal.y,75);
});
test('portrait framing pans without zoom when both actors fit; wide view and far enemies keep ordinary center',()=>{
 for(const stage of stages){const b={kind:'boss',x:585,y:330,hp:100,moonKnightEnhanced:stage.id==='temple'},p={x:415,y:500},cx=bossCameraCenter(p,b,stage.id),edge=worldBossSize(stage.id,b)*.46+9;assert(cx-240<=b.x-edge+1e-9&&cx+240>=b.x+edge-1e-9,stage.id);assert(cx-240<=p.x-55&&cx+240>=p.x+55,stage.id);assert.equal(bossCameraCenter(p,b,stage.id,960),480);assert.equal(bossCameraCenter({x:250},{...b,x:900},stage.id),250);}
});
