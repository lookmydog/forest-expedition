// Isolated engine replays for animation review, NOT browser gameplay footage.
import fs from 'node:fs';
import {createGame,addPlayer,step,setInput,stages} from '../src/engine.mjs';
import {C5_PATTERNS,chapter5Start,c5ActorArt} from '../src/chapter-five-boss.mjs';
import {worldActorArt} from '../src/world-ink.mjs';
import {fixture,seeded,JOBS,drive} from './balance-harness.mjs';
import {c5Control} from './chapter-five-balance.mjs';
import {attackZones} from '../src/attack-geometry.mjs';
import {c5ImpactInk,c5ShotInk,c5PoolInk,c5BossActorInk} from '../src/chapter-five-boss-fx.mjs';
const out=process.argv[2];fs.mkdirSync(out,{recursive:true});
function make(stage,form){let profile=fixture('warrior',60,'regular');profile.clears={...Object.fromEntries(stages.map(s=>[s.id,1])),fenrir20:1};const g=createGame(stage,false,true,Math.random,{advanced:true,difficulty:'normal'});g.totalWaves=1;g.chapter4DevPreview=true;const p=addPlayer(g,'solo','warrior',profile);step(g,.05);const e=g.enemies.find(v=>v.kind==='boss');g.enemies=[e];g.walls=[];Object.assign(e,{x:480,y:285,cd:999,c5Cycle:0,c5Form:form});if(form===2)e.hp=Math.floor(e.maxHp*.45);Object.assign(p,{x:640,y:350});return {g,p,e};}
function frame(g,p,e,t,label){const ink=[
 ...e.c5Shots?.filter(s=>!s.mobArt).flatMap(s=>c5ShotInk(s,g.time))||[],
 ...e.c5Pools?.flatMap(p=>c5PoolInk(p,g.time))||[],
 ...(e.c5Rotate?.current||[]).flatMap(z=>c5ImpactInk({...z,pattern:e.c5Rotate.pattern,active:true,ttl:.5,visualDuration:.52},e.c5Rotate.elapsed/e.c5Rotate.total)),
 ...c5BossActorInk(e,g.time),
 ...g.enemies.filter(v=>v!==e&&v.hp>0).flatMap(v=>c5BossActorInk(v,g.time)),
 ...g.fx.filter(f=>f.kind==='chapter5Strike').flatMap(f=>c5ImpactInk(f))
 ];return {t,label,ink,player:{x:p.x,y:p.y,hp:p.hp,maxHp:p.maxHp,inv:p.inv,art:worldActorArt(p,g.stage,{moving:p.walk>0,distance:t*160})},boss:{id:e.id,x:e.x,y:e.y,hp:e.hp,maxHp:e.maxHp,art:c5ActorArt(e,g.stage,{moving:e.walk>0,distance:t*80}),transform:e.c5Transform,shield:e.c5Shield,resist:e.c5Resist,burrow:e.c5Burrow,warning:e.telegraph?{zones:attackZones(e.telegraph),remaining:e.telegraph.remaining,total:e.telegraph.total}:null,shots:e.c5Shots,pools:e.c5Pools,rotate:e.c5Rotate?.current},adds:g.enemies.filter(v=>v!==e&&v.hp>0).map(v=>({x:v.x,y:v.y,hp:v.hp,maxHp:v.maxHp,c5Decoy:v.c5Decoy,warning:v.telegraph?{zones:attackZones(v.telegraph),remaining:v.telegraph.remaining,total:v.telegraph.total}:null,art:c5ActorArt(v,g.stage,null)})),fx:g.fx.filter(f=>['chapter5Strike','hurt','damage','combo','playerImpact'].includes(f.kind))};}
if(process.argv.includes('--mechanics')){
 const clips=[];
 for(const [roll,direction] of [[.2,'順時針'],[.8,'逆時針']])seeded(10,()=>{
  const {g,p,e}=make('suncrown',2);Object.assign(p,{x:600,y:325});chapter5Start(g,e,p,4,()=>roll);
  const frames=[],counts={requests:{},manaLimitedTicks:0};let opening=0;
  for(let i=0;i<240;i++){
   const q=e.telegraph;const label=q?.part===0?'第一段 安全60°':q?.part===1?direction+' 安全90°':e.c5Follow?'安全區切換':e.recovery>0?'破綻 2秒':'日蝕終焉';
   frames.push(structuredClone(frame(g,p,e,i*.05,label)));
   c5Control(g,p,'evade',counts,true);step(g,.05);
   if(e.recovery>0&&!e.telegraph&&!e.c5Follow)opening+=.05;
   if(opening>=2.05)break;
  }
  console.log(direction,'hp',p.hp,'opening',opening,'frames',frames.length);clips.push({name:direction,frames});
 });
 fs.writeFileSync(out+'/suncrown2.json',JSON.stringify({key:'suncrown2',stage:'suncrown',form:2,clips}));
 const snake=[];
 for(const kill of [false,true])seeded(18,()=>{
  const {g,p,e}=make('quicksand',1);Object.assign(p,{x:535,y:310});chapter5Start(g,e,p,4);
  const frames=[],counts={requests:{},manaLimitedTicks:0};let appeared=false,finished=0;
  for(let i=0;i<140;i++){
   const v=g.enemies.find(x=>x.c5Decoy&&x.hp>0);appeared||=!!v;
   const label=!appeared?'蛻皮・真身換位':v?(kill?'攻擊假身 '+v.hp+'/'+v.maxHp:'毒霧倒數 '+Math.max(0,v.c5DecoyAt-g.time).toFixed(1)+'秒'):(kill?'假身已擊破':'毒霧已爆發');
   frames.push(structuredClone(frame(g,p,e,i*.05,label)));
   if(v&&kill){drive(g,p,'rotation',counts);}
   else if(v){const dx=v.x-p.x,dy=v.y-p.y,d=Math.hypot(dx,dy);setInput(g,p.id,{dx:d>12?dx/d:0,dy:d>12?dy/d:0});}
   else setInput(g,p.id,{dx:0,dy:0});
   // Prevent next unrelated cast during this isolated visual review.
   if(appeared){e.recovery=Math.max(e.recovery||0,3);e.cd=3;}
   step(g,.05);
   if(appeared&&!g.enemies.some(v=>v.c5Decoy&&v.hp>0))finished+=.05;
   if(finished>=1.0)break;
  }
  const poison=frames.some(f=>f.fx.some(v=>v.pattern==='蛻皮毒霧'));console.log('snake',kill?'destroy':'explode','exploded',poison,'HP',p.hp,'frames',frames.length);if(kill===poison)throw new Error('review scenario failed');
  snake.push({name:kill?'擊破假身':'毒霧爆發',frames});
 });
 fs.writeFileSync(out+'/quicksand.json',JSON.stringify({key:'quicksand',stage:'quicksand',form:1,clips:snake}));
}else for(const [key,patterns] of Object.entries(C5_PATTERNS)){const form=key==='suncrown2'?2:1,stage=form===2?'suncrown':key,clips=[];
 if(form===2){const {g,p,e}=make(stage,1);e.hp=Math.ceil(e.maxHp*.45);const frames=[];for(let i=0;i<41;i++){frames.push(structuredClone(frame(g,p,e,i*.05,'變身：日曜神王 → 永晝神翼')));step(g,.05);}clips.push({name:'變身',frames});}
 for(let idx=0;idx<5;idx++)seeded(62+idx,()=>{
  const {g,p,e}=make(stage,form);const counts={requests:{},manaLimitedTicks:0},frames=[];chapter5Start(g,e,p,idx);let busy=false;
  for(let i=0;i<240;i++){if(i>4&&e.c5Pattern!==patterns[idx]&&!e.c5Shield)break;const active=e.telegraph||e.c5Dash||e.c5Follow||e.c5Rotate||e.c5Shield||e.c5Visual||e.c5Resist||e.c5Shots?.length;busy||=!!active;
   frames.push(structuredClone(frame(g,p,e,i*.05,patterns[idx])));
   if(e.c5Shield){const dx=e.x-p.x,dy=e.y-p.y,d=Math.hypot(dx,dy)||1;setInput(g,p.id,{dx:d>65?dx/d:0,dy:d>65?dy/d:0,action:'attack',aimX:e.x,aimY:e.y});}else{
    // Review player moves using the same real input/skill driver as balance.
    c5Control(g,p,'evade',counts,true);
   }step(g,.05);
   if(i>17&&busy&&e.recovery>0&&!e.telegraph&&!e.c5Dash&&!e.c5Follow&&!e.c5Rotate&&!e.c5Shield&&!e.c5Visual&&!e.c5Shots?.length&&(patterns[idx]!=='日曜護體'||i>24))break;
   if(g.phase!=='playing')break;
  }
  clips.push({name:patterns[idx],frames});
 });
 fs.writeFileSync(out+'/'+key+'.json',JSON.stringify({key,stage,form,clips}));console.log(key,clips.map(c=>[c.name,c.frames.length]));
}
