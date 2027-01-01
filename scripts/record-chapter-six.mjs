// Isolated engine replays for animation review, NOT browser gameplay footage.
import fs from 'node:fs';
import {bossSilhouetteScale} from '../src/boss-visual-scale.mjs';
import {createGame,addPlayer,step,setInput,stages} from '../src/engine.mjs';
import {chapter5Start,c5ActorArt} from '../src/chapter-five-boss.mjs';
import {C6_PATTERNS} from '../src/chapter-six.mjs';
import {worldActorArt} from '../src/world-ink.mjs';
import {fixture,seeded,JOBS,drive} from './balance-harness.mjs';
import {c5Control} from './chapter-five-balance.mjs';
import {attackZones} from '../src/attack-geometry.mjs';
import {c6ImpactInk,c6ShotInk,c6PoolInk,c6ActorInk} from '../src/chapter-six-fx.mjs';
const out=process.argv[2];fs.mkdirSync(out,{recursive:true});
function make(stage,form){let profile=fixture('warrior',60,'regular');profile.clears={...Object.fromEntries(stages.map(s=>[s.id,1])),fenrir20:1};const g=createGame(stage,false,true,Math.random,{advanced:true,difficulty:'normal'});g.totalWaves=1;g.chapter4DevPreview=true;const p=addPlayer(g,'solo','warrior',profile);step(g,.05);const e=g.enemies.find(v=>v.kind==='boss');g.enemies=[e];g.walls=[];Object.assign(e,{x:480,y:285,cd:999,c5Cycle:0,c5Form:form});if(form===2)e.hp=Math.floor(e.maxHp*.45);Object.assign(p,{x:640,y:350});return {g,p,e};}
function frame(g,p,e,t,label){const art=c5ActorArt(e,g.stage,{moving:e.walk>0,distance:t*80});if(art)art.size*=bossSilhouetteScale(art.key,art.frame);const ink=[
 ...e.c5Shots?.filter(s=>!s.mobArt).flatMap(s=>c6ShotInk(s,g.time))||[],
 ...e.c5Pools?.flatMap(p=>c6PoolInk(p,g.time))||[],
 ...(e.c5Rotate?.current||[]).flatMap(z=>c6ImpactInk({...z,pattern:e.c5Rotate.pattern,active:true,ttl:.5,visualDuration:.52},e.c5Rotate.elapsed/e.c5Rotate.total)),
 ...c6ActorInk(e,g.time),
 ...g.enemies.filter(v=>v!==e&&v.hp>0).flatMap(v=>c6ActorInk(v,g.time)),
 ...g.fx.filter(f=>f.kind==='chapter5Strike').flatMap(f=>c6ImpactInk(f))
 ];return {t,label,ink,player:{x:p.x,y:p.y,hp:p.hp,maxHp:p.maxHp,inv:p.inv,art:worldActorArt(p,g.stage,{moving:p.walk>0,distance:t*160})},boss:{id:e.id,x:e.x,y:e.y,hp:e.hp,maxHp:e.maxHp,art,transform:e.c5Transform,shield:e.c5Shield,resist:e.c5Resist,burrow:e.c5Burrow,warning:e.telegraph?{zones:attackZones(e.telegraph),remaining:e.telegraph.remaining,total:e.telegraph.total}:null,shots:e.c5Shots,pools:e.c5Pools,rotate:e.c5Rotate?.current},adds:g.enemies.filter(v=>v!==e&&v.hp>0).map(v=>({x:v.x,y:v.y,hp:v.hp,maxHp:v.maxHp,c5Decoy:v.c5Decoy,warning:v.telegraph?{zones:attackZones(v.telegraph),remaining:v.telegraph.remaining,total:v.telegraph.total}:null,art:c5ActorArt(v,g.stage,null)})),fx:g.fx.filter(f=>['chapter5Strike','hurt','damage','combo','playerImpact'].includes(f.kind))};}
for(const [key,patterns] of Object.entries(C6_PATTERNS)){if(process.argv.length>3&&!process.argv.slice(3).includes(key))continue;const form=key==='seathrone2'?2:1,stage=form===2?'seathrone':key,clips=[];
 if(form===2){const {g,p,e}=make(stage,1);e.hp=Math.ceil(e.maxHp*.45);const frames=[];for(let i=0;i<41;i++){frames.push(structuredClone(frame(g,p,e,i*.05,'變身：海皇 → 深海巨龍')));step(g,.05);}clips.push({name:'變身',frames});}
 for(let idx=0;idx<5;idx++)seeded(62+idx,()=>{
  const {g,p,e}=make(stage,form);const counts={requests:{},manaLimitedTicks:0},frames=[];chapter5Start(g,e,p,idx);let busy=false;
  for(let i=0;i<240;i++){if(i>4&&e.c5Pattern!==patterns[idx]&&!e.c5Shield)break;const active=e.telegraph||e.c5Dash||e.c5Follow||e.c5Rotate||e.c5Shield||e.c5Visual||e.c5Resist||e.c5Shots?.length;busy||=!!active;
   frames.push(structuredClone(frame(g,p,e,i*.05,patterns[idx])));
   if(['橫行衝鋒','電弧突進'].includes(patterns[idx])&&e.c5Part===0){setInput(g,p.id,{dx:0,dy:0,action:'none'});}else if(e.c5Shield){const dx=e.x-p.x,dy=e.y-p.y,d=Math.hypot(dx,dy)||1;setInput(g,p.id,{dx:d>65?dx/d:0,dy:d>65?dy/d:0,action:'attack',aimX:e.x,aimY:e.y});}else{
    // Review player moves using the same real input/skill driver as balance.
    c5Control(g,p,'evade',counts,true);
   }step(g,.05);
   if(i>17&&busy&&e.recovery>0&&!e.telegraph&&!e.c5Dash&&!e.c5Follow&&!e.c5Rotate&&!e.c5Shield&&!e.c5Visual&&!e.c5Shots?.length&&!e.c5Pools?.length&&(patterns[idx]!=='日曜護體'||i>24))break;
   if(g.phase!=='playing')break;
  }
  clips.push({name:patterns[idx],frames});
 });
 fs.writeFileSync(out+'/'+key+'.json',JSON.stringify({key,stage,form,clips}));console.log(key,clips.map(c=>[c.name,c.frames.length]));
}
