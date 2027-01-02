import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame,addPlayer,setInput,step,skillRuntime,combatBonuses,freshProfile,characterEngineStats,changeLoadout,skills,stages} from './src/engine.mjs';
import {createFenrirLab,fenrirActionReady} from './src/fenrir-lab-state.mjs';
import {FENRIR_SKILLS,FENRIR_EVOLUTIONS,FENRIR_TALENT_TREES,fenrirReady,wolfForm,fenrirSpriteFrame,fenrirBleedTicks,fenrirApplyBleed,fenrirGain} from './src/fenrir.mjs';
import {jobs,makeBackup,parseBackup} from './src/save.mjs';
import {talentState,talentSpent} from './src/talents.mjs';
import {cueForFx} from './src/audio-events.mjs';
import {CUES,synthesizeCue} from './src/audio-bank.mjs';
import {readFileSync} from 'node:fs';
const close=(x,y,n=.01)=>assert(Math.abs(x-y)<n,`${x} != ${y}`);
function lab(){const {g,p}=createFenrirLab('dummy');p.x=400;p.y=320;const e=g.enemies[0];e.x=475;e.y=320;g.enemies=[e];e.kind='wolf';return {g,p,e};}
function doAction(g,p,action,x=1,y=0,moveX=0,moveY=0){setInput(g,p.id,{action,dx:moveX,dy:moveY,dirX:x,dirY:y,dirDistance:150});step(g,.05);}
function tick(g,p,n,dx=0,dy=0){for(let i=0;i<n;i++){setInput(g,p.id,{dx,dy});step(g,.05);}}
test('Fenrir is a saved selectable role but locked until the pact',()=>{
 assert.equal(jobs.length,10);assert(jobs.includes('fenrir'));assert(jobs.includes('lancer'));assert.equal(Object.keys(skills).length,10);assert.equal(stages.length,34);
 for(const g of [createGame('forest',false,true),createGame('forest',false,false,Math.random,{fenrirLab:true}),createGame('forest',false,true,Math.random,{fenrirLab:true,party:true})])assert.equal(addPlayer(g,'x','fenrir').job,'warrior');
 const b=parseBackup(makeBackup({fenrir:freshProfile()}));assert('fenrir' in b.profiles);assert(!b.profiles.fenrir.fenrirUnlocked);const {g,p}=createFenrirLab();assert(g.fenrirLab);assert.equal(p.job,'fenrir');assert.equal(p.profile.level,1);assert.equal(g.graph,null);
});
test('melee attack moves while striking, misses do not build hunt, three-hit combo and wolf direction reject rear enemies',()=>{
 const {g,p,e}=lab();doAction(g,p,'attack',-1,0);assert.equal(p.fenrirPower,0);assert.equal(e.hp,2500);
 p.cooldowns.attack=0;const before=p.x;doAction(g,p,'attack',1,0,1,0);assert(p.x>before);assert.equal(p.fenrirPower,7);assert(!p.cast);assert.equal(p.pose.chain,1);
 e.x=p.x+45;e.recoil=null;p.cooldowns.attack=0;doAction(g,p,'attack');assert.equal(p.pose.chain,2);p.cooldowns.attack=0;e.x=p.x+45;e.recoil=null;const hp=e.hp;doAction(g,p,'attack');assert.equal(p.pose.chain,3);assert(hp-e.hp>28);assert.equal(p.fenrirPower,21);
});
test('claw hits twice at current forward range, applies an independent 4 sec bleed and one hunt gain; bite heals only wounded target',()=>{
 const {g,p,e}=lab();const other={...e,id:'rear',x:360,y:320,hp:e.hp};g.enemies.push(other);p.hp=80;
 doAction(g,p,'skill');assert(e.hp<2500);assert.equal(other.hp,2500);assert.equal(p.fenrirPower,10);assert(e.fenrirBleed.remaining<=4&&e.fenrirBleed.remaining>3.8);assert(!p.cast);assert.equal(p.cooldowns.skill,3.2);
 const before=p.hp;e.x=p.x+60;e.recoil=null;doAction(g,p,'skill2');assert.equal(p.hp-before,Math.round(p.maxHp*.08));assert(e.hp<2400);assert.equal(p.cooldowns.skill2,7);
 const {g:g2,p:p2,e:e2}=lab();p2.hp=55;doAction(g2,p2,'skill2');assert.equal(p2.hp,55);assert(e2.hp<2500);
});
test('bleed ticks exactly five times in four seconds, independent of general DOT and owner resources',()=>{
 const {g,p,e}=lab();e.dot=3;e.dotUntil=2;e.dotTick=.8;fenrirApplyBleed(e,p,10,4);let sum=0;for(let i=0;i<80;i++)sum+=fenrirBleedTicks(e,.05);assert.equal(sum,50);assert.equal(e.fenrirBleed,undefined);assert.equal(e.dot,3);
 doAction(g,p,'skill');const power=p.fenrirPower;tick(g,p,25);assert.equal(p.fenrirPower,power);
});
test('pounce is continuous, respects wall collision, no damage through walls, can be canceled by dodge',()=>{
 const {g,p,e}=lab();p.x=320;p.y=320;e.x=550;g.walls=[{x:395,y:260,w:70,h:120}];
 doAction(g,p,'skill1');assert(p.x>320&&p.x<395);assert(p.chargeMotion);tick(g,p,10);assert(p.x<395-13);assert.equal(e.hp,2500);assert(!p.chargeMotion);
 const a=lab();a.e.x=560;doAction(a.g,a.p,'skill1');assert(a.p.chargeMotion);doAction(a.g,a.p,'dash',0,1);assert(!a.p.chargeMotion);assert(a.p.dodge);assert.equal(a.e.hp,2500);
});
test('pounce landing damages once and applies short interruption only to ordinary targets',()=>{
 const {g,p,e}=lab();e.x=550;e.telegraph={x:450,y:320,radius:55,remaining:2,total:2,pattern:'突襲'};
 doAction(g,p,'skill1');assert(p.chargeMotion);assert.equal(e.hp,2500);tick(g,p,8);assert(!p.chargeMotion);assert(e.hp<2500);assert.equal(p.fenrirPower,10);assert(!e.telegraph);
});
test('transformation requires 100 hunt, keeps all cooldowns, real wolf stats and skills and reverts on time',()=>{
 const {g,p,e}=lab();p.fenrirPower=99;assert(!fenrirReady(p));doAction(g,p,'skill3');assert(!wolfForm(p));assert.equal(p.fenrirPower,99);assert.equal(p.cooldowns.skill3,0);
 p.fenrirPower=100;p.cooldowns.skill=2;p.cooldowns.skill1=3;p.cooldowns.skill2=4;const initial=characterEngineStats(g,p);doAction(g,p,'skill3');assert(wolfForm(p));assert.equal(p.fenrirPower,0);assert.equal(p.fenrirForm,7);assert(p.cooldowns.skill>1.9&&p.cooldowns.skill1>2.9&&p.cooldowns.skill2>3.9);
 const beast=characterEngineStats(g,p);close(beast.move,initial.move*1.1);close(beast.cd,initial.cd/1.2);close(combatBonuses(p).defense,.88);close(skillRuntime(g,p,0).damage,FENRIR_SKILLS[0].damage*1.2);
 assert.equal(fenrirSpriteFrame(p).atlas,'wolf');p.cooldowns.attack=0;e.x=p.x+45;p.hp=50;doAction(g,p,'attack');assert(p.hp>50);assert.equal(p.fenrirPower,0);const h=p.hp;p.cooldowns.attack=0;doAction(g,p,'attack');assert.equal(p.hp,h);assert.equal(p.fenrirPower,0);
 tick(g,p,143);assert(!wolfForm(p));assert.equal(p.fenrirPower,0);close(combatBonuses(p).defense,1);tick(g,p,6);assert.equal(fenrirSpriteFrame(p).atlas,'human');
});
test('perfect dodge in actual engine earns hunt once; idle dodge does not',()=>{
 const {g,p,e}=lab();e.frozen=0;e.telegraph={x:p.x,y:p.y,radius:80,remaining:.06,total:.8,pattern:'突襲'};e.cd=999;
 doAction(g,p,'dash',0,1);tick(g,p,2);assert.equal(p.fenrirPower,14);tick(g,p,8);assert.equal(p.fenrirPower,14);
 const a=lab();doAction(a.g,a.p,'dash');tick(a.g,a.p,12);assert.equal(a.p.fenrirPower,0);
});
test('two specializations, eight evolutions and all 21 talent nodes are usable in separate lab camp',()=>{
 const g=createGame('forest',false,true,Math.random,{fenrirLab:true});g.camp=true;const p=addPlayer(g,'gear','fenrir',{...freshProfile(),level:60,points:59});
 assert(changeLoadout(g,p.id,{type:'specialty',specialty:'fen_warden'}));close(combatBonuses(p).defense,.94);
 for(const [i,opts] of FENRIR_EVOLUTIONS.slice(0,4).entries())for(const o of opts){assert(changeLoadout(g,p.id,{type:'evolution',index:i,evolution:o.id}));assert.equal(skillRuntime(g,p,i).evo.id,o.id);}
 for(const b of FENRIR_TALENT_TREES)for(const n of b.nodes)for(let i=0;i<n.max;i++){assert(talentState(p.profile,'fenrir',n.id).canBuy);assert(changeLoadout(g,p.id,{type:'talent',id:n.id}));}
 assert.equal(talentSpent(p.profile,'fenrir'),57);assert.equal(p.profile.points,2);
 assert(changeLoadout(g,p.id,{type:'talentReset'}));assert.equal(p.profile.points,59);assert.equal(talentSpent(p.profile,'fenrir'),0);
});
test('training victory cannot create chapter records, loot or unlocks',()=>{
 const {g,p,e}=lab();e.hp=1;doAction(g,p,'attack');assert(g.labCleared);assert.equal(g.phase,'playing');assert.equal(p.profile.wins,0);assert.equal(p.profile.kills,0);assert.deepEqual(p.profile.clears,{});assert.equal(p.profile.inventory.length,0);assert.equal(g.portal,null);
});
test('art and separate dev entry are present, audio cues synthesize bounded PCM, normal index is unchanged',()=>{
 for(const f of ['human-atlas.webp','wolf-atlas.webp','skill-0.webp','skill-1.webp','skill-2.webp','skill-3.webp'])assert(readFileSync(new URL('./public/art/fenrir-lab/'+f,import.meta.url)).length>1000);
 assert(!readFileSync(new URL('./index.html',import.meta.url),'utf8').includes('fenrir-lab'));
 for(const key of ['fenrirSwipe','fenrirClaw','fenrirPounce','fenrirBite','fenrirTransform','fenrirRevert']){assert(CUES[key]);const pcm=synthesizeCue(key);assert(pcm.length>1000&&pcm.every(x=>Number.isFinite(x)&&Math.abs(x)<=1));}
 assert.equal(cueForFx({kind:'fenrirTransform'},'fenrir','forest'),'fenrirTransform');
});
test('lab-only test set is sanitized and equipped with actual bonuses without adding a story drop',()=>{
 const {g,p}=createFenrirLab('dummy',{...freshProfile(),inventory:['weapon','armor','accessory'].map((slot,i)=>({id:'fen'+i,slot,rarity:3,set:'fenrir',rank:0})),equipped:{weapon:'fen0',armor:'fen1',accessory:'fen2'}});
 const bonus=combatBonuses(p);close(bonus.speed,.08);close(bonus.damage,1.1);close(bonus.defense,.94);assert.equal(p.profile.inventory.length,3);assert.equal(p.profile.inventory[0].name,'霜牙利爪');
});
test('repeated transformation cannot reset skill cooldowns and charge is unavailable during form',()=>{
 const {g,p}=lab();p.fenrirPower=100;doAction(g,p,'skill3');p.cooldowns.skill=1.7;p.fenrirPower=100;p.cooldowns.skill3=0;assert(!fenrirActionReady(g,p,'skill3'));const before=p.fenrirForm;doAction(g,p,'skill3');assert(p.fenrirForm<before&&p.fenrirForm>0);assert(p.cooldowns.skill>1.6);
});
