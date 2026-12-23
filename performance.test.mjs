import test from 'node:test';
import assert from 'node:assert/strict';
import { visualBudget,simulationSlices } from './src/performance.mjs';
import {createGame,addPlayer,setInput,step,freshProfile} from './src/engine.mjs';
test('touch visual profile caps FPS, particles and disables camera shake without disabling skills',()=>{
 const m=visualBudget({touch:true}),d=visualBudget();assert.equal(m.fps,30);assert(m.particles<d.particles/3);assert(m.ambient<d.ambient);assert.equal(m.shake,false);assert.equal(m.animations,true);assert.equal(visualBudget({reducedMotion:true}).animations,false);
});
test('simulation slices preserve elapsed time and bound catch-up',()=>{
 for(const dt of [16.66,33.33,48,70,200]){const s=simulationSlices(dt);assert(s.every(v=>v<=1/60+1e-7));assert(Math.abs(s.reduce((a,b)=>a+b,0)-Math.min(dt/1000,.10))<1e-9);}
 assert.deepEqual(simulationSlices(-10),[]);
});
test('30 FPS rendering retains 60 Hz movement simulation and processes one cast per input',()=>{
 function run(dt){const state=createGame('forest',false,true,()=>.5);addPlayer(state,'solo','warrior',freshProfile('warrior'));const p=state.players[0];step(state,.016);state.enemies=[];state.phase='playing';state.portal=null;state.walls=[];const x=p.x; setInput(state,'solo',{dx:1,dy:0,aimX:p.x+100,aimY:p.y,action:'skill'});
 for(let i=0;i<Math.round(1000/dt);i++)for(const s of simulationSlices(dt))step(state,s);
 return {dx:p.x-x,mp:p.mp};}
 const a=run(1000/30),b=run(1000/60);assert(Math.abs(a.dx-b.dx)<.001);assert(Math.abs(a.mp-b.mp)<.001);
});
