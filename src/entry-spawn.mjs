import {blocked} from './dungeon.mjs';
import {isRoseDragon,ROSE_DRAGON} from './rose-dragon.mjs';
import {bossEntryBounds} from './boss-framing.mjs';
export const ENTRY_DISTANCE=Object.freeze({normal:190,boss:215,dragon:230});
const d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const largest=(a,b)=>a>b?a:b;
export function spawnRadius(stage,e){return isRoseDragon(stage,e)?ROSE_DRAGON.body:e.kind==='boss'?28:17;}
export function entryDistance(stage,e){return isRoseDragon(stage,e)?ENTRY_DISTANCE.dragon:e.kind==='boss'?ENTRY_DISTANCE.boss:ENTRY_DISTANCE.normal;}
// Called only when a new encounter is created / its actual doorway entry has
// been resolved. Do not relocate monsters already active during combat.
export function spaceEntryEnemies(g){
 const players=g.players.filter(p=>p.hp>0),placed=[],walls=g.walls||[];
 if(!players.length)return;
 const order=[...g.enemies].sort((a,b)=>Number(b.kind==='boss')-Number(a.kind==='boss'));
 for(const enemy of order){
  const r=spawnRadius(g.stage,enemy),goal=entryDistance(g.stage,enemy),bounds=bossEntryBounds(g.stage,enemy),{minX,maxX,maxY}=bounds;let minY=bounds.minY;
  const origin={x:clamp(enemy.x,minX,maxX),y:clamp(enemy.y,minY,maxY)};
  const gap=pos=>Math.min(...players.map(p=>d(p,pos)));
  const separate=pos=>placed.every(o=>d(o,pos)>=r+spawnRadius(g.stage,o)+8);
  const legal=pos=>pos.x>=minX&&pos.x<=maxX&&pos.y>=minY&&pos.y<=maxY&&!blocked(pos.x,pos.y,walls,r);
  let best=null,bestCost=Infinity,fallback=null,fallbackScore=-Infinity;
  function consider(pos){
   if(!legal(pos))return;
   const distance=gap(pos),cost=d(pos,origin),separated=separate(pos);
   if(separated&&distance>=goal&&cost<bestCost){best=pos;bestCost=cost;}
   // Even a scattered LAN party should never get a spawn directly on top of
   // a player. In very constrained layouts maximize the nearest-player gap.
   const score=distance+(separated?32:0)-cost*.008;
   if(score>fallbackScore){fallback=pos;fallbackScore=score;}
  }
  function search(){
  consider(origin);
  if(!best){
   // Nearby concentric candidates preserve boss/monster formations whenever possible.
   for(let radius=24;radius<=840;radius+=24){
    const samples=largest(12,Math.ceil(radius/12));
    for(let i=0;i<samples;i++){const a=i*Math.PI*2/samples;consider({x:clamp(Math.round(origin.x+Math.cos(a)*radius),minX,maxX),y:clamp(Math.round(origin.y+Math.sin(a)*radius),minY,maxY)});}
    if(best&&radius>bestCost+24)break;
   }
  }
  if(!best){
   for(let y=minY;y<=maxY;y+=24)for(let x=minX;x<=maxX;x+=24)consider({x,y});
  }
  }
  search();
  // Extreme scattered players / legacy obstacle layouts may leave no full-gap
  // candidate in the presentation-safe band. Preserve player safety first;
  // a new ordinary boss room (open arena) keeps the measured head clearance.
  if(!best&&enemy.kind==='boss'){
   const originalMin=isRoseDragon(g.stage,enemy)?ROSE_DRAGON.minY:38;
   if(minY>originalMin){minY=originalMin;search();}
  }
  const pos=best||fallback;
  if(pos){enemy.x=pos.x;enemy.y=pos.y;}
  enemy.cd=Math.max(.85,enemy.cd||0);placed.push(enemy);
 }
}
