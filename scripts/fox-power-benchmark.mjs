// Compare previous MP clone to new妖力 clone using identical fixed inputs,
// legal builds and seeds. Pass the extracted previous source directory.
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import {fixture,seeded} from './balance-harness.mjs';
const old=resolve(process.argv[2]||'/tmp/evo-old'),now=resolve(import.meta.dirname,'..');
const modules=await Promise.all([old,now].map(async root=>({
 engine:await import(pathToFileURL(resolve(root,'src/engine.mjs'))),
 training:await import(pathToFileURL(resolve(root,'src/training-room.mjs'))),
 metrics:await import(pathToFileURL(resolve(root,'src/training-telemetry.mjs')))
})));
const dt=.05,layouts=[['foxDouble','foxClone','foxTail','foxSoul'],['foxDouble','foxRelease','foxTail','foxSoul']];
const results=[];
for(let build=0;build<2;build++)for(const gear of ['regular','fierce'])for(const scene of ['single','dummy'])for(const seed of [123,456])for(let v=0;v<2;v++){
 const {engine:{step,setInput,skillRuntime,actionWait},training:{createTrainingGame},metrics:{trainingSummary}}=modules[v];
 results.push(seeded(seed,()=>{
  const profile=fixture('fox',60,gear,build);profile.clears={forest:1,marsh:1,ruins:1,temple:1};
  const g=createTrainingGame('fox','dummy',profile,layouts[build]),p=g.players[0];if(scene==='single')g.enemies=g.enemies.slice(0,1);
  for(const e of g.enemies){e.hp=5000000;e.maxHp=10000000;}
  const casts={},order=['foxRelease','foxTail','foxSoul','foxDouble','foxClone'];
  for(let i=0;i<600;i++){
   const e=g.enemies[0],dx=e.x-p.x,dy=e.y-p.y,d=Math.hypot(dx,dy)||1;
   const input={dx:d>115?dx/d:0,dy:d>115?dy/d:0,aimX:e.x,aimY:e.y};
   for(const kind of order){const n=layouts[build].indexOf(kind);if(n<0||kind==='foxTail'&&d>165)continue;const a=n?'skill'+n:'skill';if(actionWait(g,p,a)<=dt){input.action=a;break;}}
   if(!input.action&&actionWait(g,p,'attack')<=dt)input.action='attack';
   const prior={...p.skillFloorUntil};setInput(g,p.id,input);step(g,dt);
   for(let n=0;n<4;n++){const a=n?'skill'+n:'skill';if(p.skillFloorUntil?.[a]&&p.skillFloorUntil[a]!==prior[a]){const k=skillRuntime(g,p,n).base.kind;casts[k]=(casts[k]||0)+1;}}
  }
  return {build,gear,scene,seed,version:v,dps:trainingSummary(g).dps,clones:casts.foxDouble||0,releases:casts.foxRelease||0};
 }));
}
const pairs=[];for(let i=0;i<results.length;i+=2){const [a,b]=results.slice(i,i+2);pairs.push({gear:a.gear,scene:a.scene,build:a.build,seed:a.seed,delta:(b.dps/a.dps-1)*100,oldClones:a.clones,newClones:b.clones,oldReleases:a.releases,newReleases:b.releases});}
console.log(JSON.stringify({runs:results.length,pairs,min:Math.min(...pairs.map(x=>x.delta)),max:Math.max(...pairs.map(x=>x.delta)),mean:pairs.reduce((n,r)=>n+r.delta,0)/pairs.length},null,2));
