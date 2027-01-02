import {v3Props} from '../src/chapter-seven-v3.mjs';
// Isolated engine replays for animation review, NOT browser gameplay footage.
import fs from 'node:fs';
import {bossSilhouetteScale} from '../src/boss-visual-scale.mjs';
import {createGame,addPlayer,step,setInput,stages} from '../src/engine.mjs';
import {chapter5Start,c5ActorArt} from '../src/chapter-five-boss.mjs';
import {C7_PATTERNS} from '../src/chapter-seven.mjs';
import {worldActorArt} from '../src/world-ink.mjs';
import {fixture,seeded,JOBS,drive} from './balance-harness.mjs';
import {c5Control} from './chapter-five-balance.mjs';
import {attackZones} from '../src/attack-geometry.mjs';
import {c7ImpactInk,c7ShotInk,c7ActorInk} from '../src/chapter-seven-fx.mjs';
const out=process.argv[2];fs.mkdirSync(out,{recursive:true});
function make(stage,form){let profile=fixture('warrior',60,'regular');profile.clears={...Object.fromEntries(stages.map(s=>[s.id,1])),fenrir20:1};const g=createGame(stage,false,true,Math.random,{advanced:true,difficulty:'normal'});g.totalWaves=1;g.chapter4DevPreview=true;const p=addPlayer(g,'solo','warrior',profile);step(g,.05);const e=g.enemies.find(v=>v.kind==='boss');g.enemies=[e];g.walls=[];Object.assign(e,{x:480,y:285,cd:999,c5Cycle:0,c5Form:form});if(form===2){e.hp=Math.floor(e.maxHp*.40);e.c7CoreUsed=true;}else e.c7WardUsed=true;Object.assign(p,{x:640,y:350});return {g,p,e};}
function frame(g,p,e,t,label){const art=c5ActorArt(e,g.stage,{moving:e.walk>0,distance:t*80});if(art)art.size*=bossSilhouetteScale(art.key,art.frame);const ink=[
 ...e.c5Shots?.filter(s=>!s.mobArt).flatMap(s=>c7ShotInk(s,g.time))||[],

 ...(e.c5Rotate?.current||[]).flatMap(z=>c7ImpactInk({...z,pattern:e.c5Rotate.pattern,active:true,ttl:.5,visualDuration:.52},e.c5Rotate.elapsed/e.c5Rotate.total)),
 ...(e.c7Field?.kind==='eye'?[]:e.c7Field?.current||[]).flatMap(z=>c7ImpactInk({...z,pattern:e.c7Field.pattern,ttl:.5,visualDuration:.52,active:true},e.c7Field.elapsed/e.c7Field.total)),
 ...c7ActorInk(e,g.time),...v3Props(e),
 ...g.enemies.filter(v=>v!==e&&v.hp>0).flatMap(v=>c7ActorInk(v,g.time)),
 ...g.fx.filter(f=>f.kind==='chapter5Strike').flatMap(f=>c7ImpactInk(f))
 ];return {t,label,ink,player:{x:p.x,y:p.y,hp:p.hp,maxHp:p.maxHp,inv:p.inv,art:worldActorArt(p,g.stage,{moving:p.walk>0,distance:t*160})},boss:{id:e.id,x:e.x,y:e.y,hp:e.hp,maxHp:e.maxHp,art,transform:e.c5Transform,shield:e.c5Shield,resist:e.c5Resist,burrow:e.c5Burrow,warning:e.telegraph?{zones:attackZones(e.telegraph),remaining:e.telegraph.remaining,total:e.telegraph.total,harmless:e.telegraph.c7Harmless}:null,physical:e.c7Physical,field:e.c7Field,guard:e.c7Guard,props:e.telegraph||e.c7Setpiece,shots:e.c5Shots,pools:e.c5Pools,rotate:e.c5Rotate?.current},adds:g.enemies.filter(v=>v!==e&&v.hp>0).map(v=>({x:v.x,y:v.y,hp:v.hp,maxHp:v.maxHp,c5Decoy:v.c5Decoy,c6Part:v.c6Part,warning:v.telegraph?{zones:attackZones(v.telegraph),remaining:v.telegraph.remaining,total:v.telegraph.total}:null,art:c5ActorArt(v,g.stage,null)})),fx:g.fx.filter(f=>['chapter5Strike','hurt','damage','combo','playerImpact'].includes(f.kind))};}
for(const [key,patterns] of Object.entries(C7_PATTERNS)){if(process.argv.length>3&&!process.argv.slice(3).includes(key))continue;const form=key==='skythrone2'?2:1,stage=form===2?'skythrone':key,clips=[];
 if(form===2){const {g,p,e}=make(stage,1);e.c7WardUsed=true;e.hp=Math.ceil(e.maxHp*.40);const frames=[];for(let i=0;i<41;i++){frames.push(structuredClone(frame(g,p,e,i*.05,'變身：古代守望騎士 → 天穹神機')));step(g,.05);}clips.push({name:'變身',frames});}
 for(let idx=0;idx<5;idx++)seeded(62+idx,()=>{
  const {g,p,e}=make(stage,form);const counts={requests:{},manaLimitedTicks:0},frames=[];if(patterns[idx]==='逆時重演'){chapter5Start(g,e,p,2);for(let i=0;i<75;i++){frames.push(structuredClone(frame(g,p,e,i*.05,'前招：時差斬')));c5Control(g,p,'evade',counts,true);step(g,.05);}delete e.telegraph;delete e.c5Follow;e.recovery=0;e.c5Visual=null;}
  if(patterns[idx]==='鏡中追影'){for(let i=0;i<60;i++){setInput(g,p.id,{dx:i<30?.7:-.6,dy:i<30?.5:.5});step(g,.05);}}
  chapter5Start(g,e,p,idx);let busy=false;
  for(let i=0;i<420;i++){if(i>4&&e.c5Pattern!==patterns[idx]&&!e.c5Shield)break;const active=e.telegraph||e.c5Dash||e.c5Follow||e.c5Rotate||e.c5Shield||e.c7Field||e.c7Guard||e.c7Physical||e.c5Visual||e.c5Resist||e.c5Shots?.length;busy||=!!active;
   frames.push(structuredClone(frame(g,p,e,i*.05,patterns[idx])));
   if(['橫行衝鋒','電弧突進'].includes(patterns[idx])&&e.c5Part===0){setInput(g,p.id,{dx:0,dy:0,action:'none'});}else if(e.c7Guard){const a=e.c7Guard.angle;const x=e.x+Math.cos(a)*75,y=e.y+Math.sin(a)*75,dx=x-p.x,dy=y-p.y,d=Math.hypot(dx,dy)||1;setInput(g,p.id,{dx:d>20?dx/d:0,dy:d>20?dy/d:0,action:'attack',aimX:e.x,aimY:e.y});}
   else if(e.c7Physical?.ids?.length&&['burst','arms','cage','assembly'].includes(e.c7Physical.kind)){const target=g.enemies.find(v=>e.c7Physical.ids.includes(v.id)&&v.hp>0);if(target){const dx=target.x-p.x,dy=target.y-p.y,d=Math.hypot(dx,dy)||1;setInput(g,p.id,{dx:d>95?dx/d:0,dy:d>95?dy/d:0,action:'attack',aimX:target.x,aimY:target.y});}else c5Control(g,p,'evade',counts,true);}
   else if(e.c5Shield){const dx=e.x-p.x,dy=e.y-p.y,d=Math.hypot(dx,dy)||1;setInput(g,p.id,{dx:d>65?dx/d:0,dy:d>65?dy/d:0,action:'attack',aimX:e.x,aimY:e.y});}else{
    // Review player moves using the same real input/skill driver as balance.
    c5Control(g,p,'evade',counts,true);
   }step(g,.05);
   if(i>17&&busy&&e.recovery>0&&!e.telegraph&&!e.c5Dash&&!e.c5Follow&&!e.c5Rotate&&!e.c5Shield&&!e.c7Guard&&!e.c7Field&&!e.c7Physical&&!e.c5Visual&&!e.c5Shots?.length&&!e.c5Pools?.length&&(patterns[idx]!=='日曜護體'||i>24))break;
   if(g.phase!=='playing')break;
  }
  clips.push({name:patterns[idx],frames});
 });
 fs.writeFileSync(out+'/'+key+'.json',JSON.stringify({key,stage,form,clips}));console.log(key,clips.map(c=>[c.name,c.frames.length]));
}
