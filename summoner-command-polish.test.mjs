import test from 'node:test';import assert from 'node:assert/strict';
import {createGame,addPlayer,step,setInput,skillRuntime,freshProfile} from './src/engine.mjs';
import {addSummon,SUMMONS} from './src/summoner.mjs';
import {kitSetTrial,kitAction} from './src/class-kits.mjs';
import {skillPreviewArena,tickSkillPreview,guideEntry,comboPreviews,comboPreviewArena} from './src/skill-guide.mjs';
import {summonVisual,summonShot,summonLinks,summonStatus} from './src/summoner-visual.mjs';
import {SUMMON_COMMAND_COST,SUMMON_COMMAND_QUAKE_RADIUS} from './src/summoner-command.mjs';
import {fxFrame} from './src/vfx.mjs';
function arena(){
 const g=createGame('forest',false,true,()=>.1),p=addPlayer(g,'p','summoner',{...freshProfile(),level:60});
 kitSetTrial(p,['summonWolf','summonBird','summonGolem','dreamDeploy']);step(g,.05);g.walls=[];g.terrain=null;g.discoveryPlan=null;
 p.x=480;p.y=320;p.mp=p.maxMp;
 const e=g.enemies[0];Object.assign(e,{x:550,y:320,kind:'slime',hp:100000,maxHp:100000,frozen:999,cd:999});g.enemies=[e];return {g,p,e};
}
function cast(g,p,k,x,y){setInput(g,p.id,{action:kitAction(p,k),aimX:x,aimY:y});step(g,.05);setInput(g,p.id,{});}
test('all three actual skill-guide demos show a second genuine command and preserve one summon',()=>{
 for(let i=0;i<3;i++){const d=skillPreviewArena('summoner',i);let event=false,command=false,projectile=false;for(let j=0;j<230&&d.elapsed<d.duration;j++){tickSkillPreview(d,.05);event||=d.g.fx.some(f=>f.kind===d.kind&&f.command);command||=d.g.fx.some(f=>f.command&&['summonBite','summonSmash'].includes(f.kind));projectile||=d.g.projectiles.some(q=>q.kind==='summonCommandBird');}
 assert(d.commandShown,d.kind);assert(event,d.kind);assert(command||projectile,d.kind);assert.equal(d.p.summons.length,1);assert(guideEntry('summoner',i).description.includes(SUMMON_COMMAND_COST[d.kind]+' MP'));}
});
test('paid targeted command takes precedence over moving to a formation and does not renew its expiry',()=>{
 const {g,p,e}=arena();const wolf=addSummon(g,p,'summonWolf',28);Object.assign(wolf,{x:490,y:320,cd:0});
 // The commander intends a distant formation on the opposite side. Command a valid nearby enemy instead.
 wolf.classDeploy={x:250,y:320,r:72,arriveBy:g.time+4,hold:3,until:g.time+3};
 const deadline=wolf.classDeploy.until;assert.equal(skillRuntime(g,p,0).cost,8);
 const before=e.hp;cast(g,p,'summonWolf',e.x,e.y);
 assert(e.hp<before);assert(g.fx.some(f=>f.kind==='summonBite'&&f.command&&f.source===wolf.id));assert.equal(wolf.classDeploy.until,deadline);
 const old=wolf.x;for(let j=0;j<10;j++)step(g,.05);assert(wolf.x<old,'returns toward deployment');assert.equal(wolf.classDeploy.until,deadline);
});
test('commanded golem quake uses the real radius and excludes outside targets; ordinary bite stays local',()=>{
 const {g,p,e}=arena();const pet=addSummon(g,p,'summonGolem',19);Object.assign(pet,{x:500,y:320,cd:0});
 e.x=540;const a={...e,id:'inside',x:500,y:404},b={...e,id:'outside',x:500,y:406};g.enemies.push(a,b);
 cast(g,p,'summonGolem',e.x,e.y);
 assert(e.hp<100000&&a.hp<100000&&b.hp===100000);
 const f=g.fx.find(f=>f.kind==='summonSmash'&&f.command);assert.equal(f.x,pet.x);assert.equal(f.y,pet.y);assert.equal(f.radius,SUMMON_COMMAND_QUAKE_RADIUS);
 assert.equal(summonVisual(f)[0].width,85*2);
 const normal=summonVisual({kind:'summonBite',x:530,y:320,radius:52});assert(normal[0].width<60);
});
test('shot, links and support effects are based on actual command state and use valid painted frames',()=>{
 const a=summonShot({type:'summonFeather',kind:'summonFeather',x:100,y:200,dx:1,dy:0}),b=summonShot({type:'summonFeather',kind:'summonCommandBird',x:100,y:200,dx:1,dy:0});
 assert.notEqual(a.art,b.art);assert(b.x<a.x);assert(b.height>a.height);assert(fxFrame(b.art));
 const {g,p,e}=arena();const s=addSummon(g,p,'summonWolf',28);
 s.classCommand={target:e.id,until:3};s.boost=2;p.kitProtect={id:s.id,until:3};
 const links=summonLinks(p,g.enemies,.5);assert.deepEqual(links.map(x=>x.kind),['resonance','protect','command']);
 assert.equal(summonStatus(s,p,.5),'狼・突襲');s.hp=0;assert.equal(summonLinks(p,g.enemies,.5).length,0);
 for(const f of [{kind:'dreamSwap',x:100,y:150,fromX:20,fromY:100},{kind:'dreamProtectHit',x:100,y:150,fromX:20,fromY:100},{kind:'dreamBurst',x:100,y:150,radius:115}]){
 const layout=summonVisual(f);assert(layout.length>=2);for(const l of layout)assert(l.brush!==undefined||fxFrame(l.art));}
});
test('all four summon combos still activate their real effect',()=>{
 for(const c of comboPreviews('summoner')){const d=comboPreviewArena('summoner',c.id);let seen=false;for(let j=0;j<350&&d.elapsed<d.duration;j++){tickSkillPreview(d,.05);seen||=d.g.fx.some(f=>f.kind===c.effect);}assert(seen,c.name);}
});
test('dream burst keeps the mark when the marked enemy was selected but outside the damage radius',()=>{
 const {g,p,e}=arena();kitSetTrial(p,['dreamBurst','summonWolf','summonBird','summonGolem']);
 p.summonTarget=e.id;p.summonMark=5;e.x=550;e.y=320;
 // A point just beyond the true 115 radius, but inside the 140 selection area.
 cast(g,p,'dreamBurst',420,320);
 assert.equal(e.hp,100000);assert.equal(p.summonTarget,e.id);assert(p.summonMark>0);
});

test('protect guide demonstrates a real direct-hit transfer, rather than only a decorative shield',()=>{
 const d=skillPreviewArena('summoner',6),before=d.p.hp;let seen=false,hp=d.p.summons[0].hp;
 for(let j=0;j<100;j++){tickSkillPreview(d,.05);seen||=d.g.fx.some(f=>f.kind==='dreamProtectHit');}
 assert(seen);assert(d.p.summons[0].hp<hp);assert.equal(d.p.hp,before);
});
