import test from 'node:test';
import assert from 'node:assert/strict';
import {SUMMON_EVADE,summonThreats,summonDangerAt,summonEvadePoint,tickSummonEvade,resetSummonEvade} from './src/summon-evade.mjs';
import {createGame,addPlayer,step,freshProfile,stages,setInput} from './src/engine.mjs';
import {kitSetTrial} from './src/class-kits.mjs';
import {freshTrainingMetrics} from './src/training-telemetry.mjs';
import {FROST_BEAR_PATTERNS} from './src/frost-bear.mjs';
import {SUMMONS,addSummon,repositionSummons,tickSummons} from './src/summoner.mjs';
const q=(opt={})=>({x:500,y:320,radius:50,remaining:.8,total:.8,pattern:'種子砲彈',...opt});
const fixture=(telegraph=q(),walls=[])=>({time:1,walls,players:[],enemies:[{id:'boss',kind:'boss',hp:100,telegraph}],hazards:[]});
const pet=()=>({id:'pet',x:500,y:320,owner:'p',summonKind:'summonWolf',hp:150,inv:0,attackPose:.2,walk:0,facing:0});
const owner={id:'p',x:420,y:400,job:'summoner'};
test('a threatened spirit physically leaves a real warning, holds outside and never receives invulnerability or HP',()=>{
 const g=fixture(),s=pet(),z=g.enemies[0].telegraph,events=[];const flash=(...args)=>events.push(args);
 const start={x:s.x,y:s.y,hp:s.hp};
 for(let i=0;i<16;i++){tickSummonEvade(g,owner,s,.05,158,19,flash);g.time+=.05;z.remaining-=.05;assert.equal(s.inv,0);assert.equal(s.hp,start.hp);}
 assert(!summonDangerAt(s,z));assert(Math.hypot(s.x-start.x,s.y-start.y)>50&&Math.hypot(s.x-start.x,s.y-start.y)<=SUMMON_EVADE.maxDistance);
 assert.equal(events.filter(x=>x[0]==='summonEvade').length,1);
 assert(s.evadeReadyAt>=1+SUMMON_EVADE.cooldown-1e-6);
 // The next warning cannot grant another dodge before the actual cooldown ends.
 g.time=2.3;g.enemies[0].telegraph=q({x:s.x,y:s.y});assert.equal(tickSummonEvade(g,owner,s,.05,158,19,flash),false);
 assert.equal(events.length,1);
});
test('safe annulus center, summons only, and hidden projectile plans do not trigger',()=>{
 const s=pet(),g=fixture(q({inner:90,radius:160,pattern:'九尾天火祭'}));assert.equal(tickSummonEvade(g,owner,s,.05,158,19),false);
 for(const pattern of ['食人花種植','孢子喚靈','狐火亂舞','王座盛放','琥珀聖繭・碎晶天劫']){
  g.enemies[0].telegraph=q({pattern});assert.equal(summonThreats(g,s).length,0,pattern);
 }
 g.enemies[0].telegraph=null;g.hazards=[{kind:'roseFeather',owner:'boss',x:460,y:320,angle:0,speed:365,radius:14,ttl:1,delay:.5}];
 assert.equal(summonThreats(g,s).length,0);g.hazards[0].delay=0;assert(summonThreats(g,s).length>0);
 g.enemies[0].kind='slime';assert.equal(summonThreats(g,s).length,0);
});
test('bounded safety search avoids blocked paths and impossible entire-map attacks',()=>{
 const s=pet(),g=fixture(q({radius:65}),[{x:525,y:260,w:30,h:120}]);const threats=summonThreats(g,s),dest=summonEvadePoint(g,owner,s,threats,150,19);
 assert(dest);assert(dest.x<525||dest.y<241||dest.y>399);assert(!summonDangerAt(dest,g.enemies[0].telegraph));
 g.enemies[0].telegraph=q({radius:1300});assert.equal(summonEvadePoint(g,owner,s,summonThreats(g,s),174,19),null);assert.equal(tickSummonEvade(g,owner,s,.05,158,19),false);
});
test('safe spirit in a real future edge warning stays put, while a threatened one stops walking through a wall',()=>{
 const s=pet(),g=fixture(q({x:650,y:320,radius:40}));assert.equal(tickSummonEvade(g,owner,s,.05,158,19),false);
 s.evade={x:530,y:320,left:80,speed:240,moveUntil:1.7,until:1.9};g.walls=[{x:520,y:290,w:25,h:60}];
 tickSummonEvade(g,owner,s,.1,158,19);assert(s.x<=501);resetSummonEvade(s);assert.equal(s.evade,undefined);
});
test('real Frost Bear strip resolves against the moved spirit position without invulnerability',()=>{
 const g=createGame('frost',false,true,()=>.1,{advanced:true,difficulty:'normal'});g.totalWaves=1;g.training={scenario:'stageBoss',metrics:freshTrainingMetrics()};
 const profile={...freshProfile(),level:60,clears:Object.fromEntries(stages.map(s=>[s.id,1]))};const p=addPlayer(g,'p','summoner',profile);step(g,.05);g.walls=[];g.terrain=null;g.hazards=[];
 const e=g.enemies.find(e=>e.kind==='boss');assert(e);
 p.x=520;p.y=460;p.hp=p.maxHp;
 const s=addSummon(g,p,'summonWolf',28);s.x=510;s.y=320;const hp=s.hp;
 e.x=360;e.y=320;e.cd=99;e.frozen=0;
 e.telegraph={x:360,y:320,shape:'strip',angle:0,halfWidth:43,radius:360,pattern:FROST_BEAR_PATTERNS[1],remaining:.75,total:.75};
 let evaded=false;for(let i=0;i<16;i++){step(g,.05);evaded||=g.fx.some(f=>f.kind==='summonEvade');}
 assert(evaded);assert.equal(s.hp,hp);assert.equal(s.inv,0);assert(s.y<277||s.y>363);
 repositionSummons(p,g.walls);assert.equal(s.evade,undefined);assert.equal(s.evadeReadyAt,undefined);
});
test('paid command is not executed while moving; its existing expiry and summon cooldown are not reset',()=>{
 const g=fixture(),s=pet(),p={...owner,hp:100,summons:[s],profile:{level:60},kitTimes:{},summonMark:0};
 s.classCommand={target:'boss',until:4,damage:32};s.cd=0;s.damage=28;s.boost=0;s.boostValue=0;s.mods={};let hits=0;
 tickSummons(g,p,.05,{hit:()=>hits++,flash:()=>{},tv:()=>0,relic:()=>'',shoot:()=>{}});assert(s.evade);assert.equal(hits,0);assert.equal(s.classCommand.until,4);assert.equal(s.inv,0);
});

test('explicit soul swap cancels a stale dodge destination but preserves the independent cooldown',()=>{
 const g=createGame('forest',false,true,()=>.1),p=addPlayer(g,'p','summoner',{...freshProfile(),level:60});kitSetTrial(p,['dreamSwap','summonWolf','summonBird','summonGolem']);step(g,.05);g.walls=[];g.terrain=null;
 p.x=440;p.y=340;const s=addSummon(g,p,'summonWolf',28);s.x=500;s.y=340;
 s.evade={x:620,y:320,speed:245,left:120,moveUntil:g.time+.6,until:g.time+.8};s.evadeReadyAt=g.time+3;
 const ready=s.evadeReadyAt;setInput(g,p.id,{action:'skill',aimX:s.x,aimY:s.y});step(g,.05);
 assert.equal(p.x,500);assert.equal(s.evade,undefined);assert.equal(s.evadeReadyAt,ready);
});
