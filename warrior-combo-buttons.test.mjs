import test from 'node:test';
import assert from 'node:assert/strict';
import {createTrainingGame} from './src/training-room.mjs';
import {freshProfile,step,setInput} from './src/engine.mjs';
import {warriorLoadout} from './src/warrior-kit.mjs';
import {warriorComboHints} from './src/warrior-combo-buttons.mjs';
import {kitSetTrial} from './src/class-kits.mjs';
const prof=(talents={})=>({...freshProfile(),level:60,points:59,clears:{forest:1,marsh:1,ruins:1,temple:1},talents});
function arena(loadout,profile=freshProfile(),scenario='dummy'){
 const g=createTrainingGame('warrior',scenario,profile,loadout),p=g.players[0],e=g.enemies[0];
 p.x=480;p.y=430;Object.assign(e,{x:480,y:365,hp:100000,maxHp:100000,frozen:999,cd:999});g.enemies=[e];return{g,p,e};
}
function cast(g,p,kind,e){const i=warriorLoadout(p).indexOf(kind),a=i?'skill'+i:'skill';assert(i>=0);setInput(g,p.id,{action:a,aimX:e?.x??p.x,aimY:e?.y??p.y-40});step(g,.05);setInput(g,p.id,{});return a;}
const advance=(g,seconds)=>{for(let i=0;i<Math.round(seconds/.05);i++)step(g,.05)};
test('actual rend, break, spin advance readiness from break to base wound spin and clear on consumption',()=>{
 const {g,p,e}=arena(['warriorRend','break','spin','guard']);assert.deepEqual(warriorComboHints(p,g),{});
 cast(g,p,'warriorRend',e);let h=warriorComboHints(p,g);assert.equal(h.break.key,'woundBreak');assert(!h.spin);assert(h.break.seconds<=4);
 const before=JSON.stringify(g);warriorComboHints(p,g);assert.equal(JSON.stringify(g),before);
 cast(g,p,'break',e);h=warriorComboHints(p,g);assert(!h.break);assert.equal(h.spin.key,'woundSpin');
 cast(g,p,'spin',e);assert(!warriorComboHints(p,g).spin);assert(g.fx.some(f=>f.text==='裂傷連攜'));
});
test('blade capstone only with real learned talent, exact same owner, valid armor, alive and in range',()=>{
 const {g,p,e}=arena(['warriorRend','break','spin','guard']);p.profile.level=60;p.profile.talents={w_kit_blade:1};p.talentsEnabled=true;
 cast(g,p,'warriorRend',e);cast(g,p,'break',e);assert.equal(warriorComboHints(p,g).spin.key,'cleave');
 e.x+=400;assert(!warriorComboHints(p,g).spin);e.x-=400;e.warriorWoundOwner='other';assert(!warriorComboHints(p,g).spin);e.warriorWoundOwner=p.id;
 e.armor=0;assert(!warriorComboHints(p,g).spin);assert.equal(warriorComboHints(p,g).break.key,'woundBreak');
 e.warriorWoundUntil=g.time-1;assert.deepEqual(warriorComboHints(p,g),{});
});
test('guard or interrupt must succeed before riposte indication; consuming cast clears even if it misses',()=>{
 const {g,p,e}=arena(['warriorBash','warriorRiposte','guard','spin']);
 cast(g,p,'guard',e);assert(!warriorComboHints(p,g).warriorRiposte);
 e.frozen=0;e.telegraph={remaining:1,x:p.x,y:p.y,radius:80,pattern:'突襲'};cast(g,p,'warriorBash',e);
 assert.equal(warriorComboHints(p,g).warriorRiposte.key,'riposte');e.x+=400;cast(g,p,'warriorRiposte',e);assert(!warriorComboHints(p,g).warriorRiposte);
 const b=arena(['warriorBash','warriorRiposte','guard','spin'],freshProfile(),'boss');b.e.frozen=0;b.e.telegraph={remaining:1,x:b.p.x,y:b.p.y,radius:80,pattern:'震地'};cast(b.g,b.p,'warriorBash',b.e);assert(!warriorComboHints(b.p,b.g).warriorRiposte);
});
test('guard capstone on actual precise block shows counter; ordinary block alone no glow',()=>{
 const {g,p,e}=arena(['warriorRiposte','spin','guard','warriorBash']);p.profile.level=60;p.profile.talents={w_kit_guardian:1};p.talentsEnabled=true;
 e.trainingDummy=false;e.frozen=0;e.telegraph={remaining:.01,total:.5,x:p.x,y:p.y,radius:90,pattern:'突襲'};cast(g,p,'guard',e);
 assert.equal(warriorComboHints(p,g).warriorRiposte.key,'counter');cast(g,p,'warriorRiposte',e);assert(!warriorComboHints(p,g).warriorRiposte);assert(g.fx.some(f=>f.kind==='warriorCounter'));
});
test('rally requires actual field and charge landing for spin window; leaving field removes hint, reentry restores remaining duration',()=>{
 const {g,p,e}=arena(['warriorRally','spin','charge','break']);p.profile.level=60;p.profile.talents={w_kit_vanguard:1,w_kit_rallytime:2,w_kit_rallyward:2};p.talentsEnabled=true;
 cast(g,p,'warriorRally',e);assert.equal(warriorComboHints(p,g).charge.key,'rallyCharge');assert(!warriorComboHints(p,g).spin);
 cast(g,p,'charge',e);advance(g,.3);let h=warriorComboHints(p,g);assert.equal(h.spin.key,'rallySpin');assert(h.spin.seconds<=3);
 p.x+=400;assert(!warriorComboHints(p,g).spin);p.x-=400;assert.equal(warriorComboHints(p,g).spin.key,'rallySpin');
 cast(g,p,'spin',e);assert(!warriorComboHints(p,g).spin);assert(g.fx.some(f=>f.text==='戰意連攜'));
});
test('no fake readiness on other jobs, dead player, missing slots, noncombat or old rules',()=>{
 const {g,p,e}=arena(['warriorRend','break','spin','guard']);cast(g,p,'warriorRend',e);cast(g,p,'break',e);assert(warriorComboHints(p,g).spin);
 kitSetTrial(p,['warriorRend','break','charge','guard']);assert(!warriorComboHints(p,g).spin);
 g.phase='passage';assert.deepEqual(warriorComboHints(p,g),{});g.phase='playing';p.hp=0;assert.deepEqual(warriorComboHints(p,g),{});
 p.hp=100;p.warriorKit=false;assert.deepEqual(warriorComboHints(p,g),{});
});
