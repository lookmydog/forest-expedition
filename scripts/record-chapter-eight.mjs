import {c8Props} from '../src/chapter-eight-combat.mjs';
// Isolated engine replays for animation review, NOT browser gameplay footage.
import fs from 'node:fs';
import {bossSilhouetteScale} from '../src/boss-visual-scale.mjs';
import {createGame,addPlayer,step,setInput,stages} from '../src/engine.mjs';
import {chapter5Start,c5ActorArt} from '../src/chapter-five-boss.mjs';
import {C8_PATTERNS,C8_MOBS,CHAPTER_EIGHT_STAGES} from '../src/chapter-eight.mjs';
import {worldActorArt} from '../src/world-ink.mjs';
import {fixture,seeded,JOBS,drive} from './balance-harness.mjs';
import {c5Control} from './chapter-five-balance.mjs';
import {attackZones} from '../src/attack-geometry.mjs';
import {c7ImpactInk,c7ShotInk,c7ActorInk} from '../src/chapter-seven-fx.mjs';
const out=process.argv[2];fs.mkdirSync(out,{recursive:true});
function make(stage,form){let profile=fixture('warrior',60,'regular');profile.clears={...Object.fromEntries(stages.map(s=>[s.id,1])),fenrir20:1};const g=createGame(stage,false,true,Math.random,{advanced:true,difficulty:'normal'});g.totalWaves=1;g.chapter4DevPreview=true;const p=addPlayer(g,'solo','warrior',profile);step(g,.05);const e=g.enemies.find(v=>v.kind==='boss');g.enemies=g.enemies.filter(v=>v.kind==='boss');g.walls=[];Object.assign(e,{x:420,y:285,cd:999,c5Cycle:0,c5Form:form});if(form===2){e.hp=Math.floor(e.maxHp*.40);e.c7CoreUsed=true;}else e.c7WardUsed=true;const mate=g.enemies.find(v=>v!==e);if(mate)Object.assign(mate,{x:655,y:285,cd:999});Object.assign(p,{x:640,y:350});return {g,p,e};}
function frame(g,p,e,t,label){const art=c5ActorArt(e,g.stage,{moving:e.walk>0,distance:t*80});if(art)art.size*=bossSilhouetteScale(art.key,art.frame);const ink=[
 ...e.c5Shots?.filter(s=>!s.mobArt).flatMap(s=>c7ShotInk(s,g.time))||[],

 ...(e.c5Rotate?.current||[]).flatMap(z=>c7ImpactInk({...z,pattern:e.c5Rotate.pattern,active:true,ttl:.5,visualDuration:.52},e.c5Rotate.elapsed/e.c5Rotate.total)),
 ...(e.c7Field?.kind==='eye'?[]:e.c7Field?.current||[]).flatMap(z=>c7ImpactInk({...z,pattern:e.c7Field.pattern,ttl:.5,visualDuration:.52,active:true},e.c7Field.elapsed/e.c7Field.total)),
 ...c7ActorInk(e,g.time),...c8Props(e,g.time),
 ...g.enemies.filter(v=>v!==e&&v.hp>0).flatMap(v=>c7ActorInk(v,g.time)),
 ...g.fx.filter(f=>f.kind==='chapter5Strike').flatMap(f=>c7ImpactInk(f))
 ];return {t,label,ink,player:{x:p.x,y:p.y,hp:p.hp,maxHp:p.maxHp,inv:p.inv,art:worldActorArt(p,g.stage,{moving:p.walk>0,distance:t*160})},boss:{id:e.id,x:e.x,y:e.y,hp:e.hp,maxHp:e.maxHp,art,transform:e.c5Transform,shield:e.c5Shield,resist:e.c5Resist,burrow:e.c5Burrow,warning:e.telegraph?{zones:attackZones(e.telegraph),remaining:e.telegraph.remaining,total:e.telegraph.total,harmless:e.telegraph.c7Harmless}:null,physical:e.c7Physical,field:e.c7Field,guard:e.c7Guard,props:e.telegraph||e.c7Setpiece,shots:e.c5Shots,pools:e.c5Pools,rotate:e.c5Rotate?.current},adds:g.enemies.filter(v=>v!==e&&v.hp>0).map(v=>({x:v.x,y:v.y,hp:v.hp,maxHp:v.maxHp,c5Decoy:v.c5Decoy,c6Part:v.c6Part,c8PartName:v.c8PartName,c8Polarity:v.c8Polarity,warning:v.telegraph?{zones:attackZones(v.telegraph),remaining:v.telegraph.remaining,total:v.telegraph.total}:null,art:c5ActorArt(v,g.stage,null)})),fx:g.fx.filter(f=>['chapter5Strike','hurt','damage','combo','playerImpact'].includes(f.kind))};}
for(const [key,patterns] of Object.entries(C8_PATTERNS)){if(process.argv.length>3&&!process.argv.slice(3).includes(key))continue;const form=key==='skythrone2'?2:1,stage=form===2?'skythrone':key,clips=[];
 if(form===2){const {g,p,e}=make(stage,1);e.c7WardUsed=true;e.hp=Math.ceil(e.maxHp*.40);const frames=[];for(let i=0;i<41;i++){frames.push(structuredClone(frame(g,p,e,i*.05,'變身：古代守望騎士 → 天穹神機')));step(g,.05);}clips.push({name:'變身',frames});}
 for(let idx=0;idx<5;idx++)seeded(62+idx,()=>{
  const {g,p,e}=make(stage,form);if(patterns[idx]==='龜甲翻覆'){Object.assign(e,{x:480,y:220});Object.assign(p,{x:480,y:470});}const counts={requests:{},manaLimitedTicks:0},frames=[];if(patterns[idx]==='逆時重演'){chapter5Start(g,e,p,2);for(let i=0;i<75;i++){frames.push(structuredClone(frame(g,p,e,i*.05,'前招：時差斬')));c5Control(g,p,'evade',counts,true);step(g,.05);}delete e.telegraph;delete e.c5Follow;e.recovery=0;e.c5Visual=null;}
  if(patterns[idx]==='鏡中追影'){for(let i=0;i<60;i++){setInput(g,p.id,{dx:i<30?.7:-.6,dy:i<30?.5:.5});step(g,.05);}}
  chapter5Start(g,e,p,idx);let busy=false;
  for(let i=0;i<420;i++){if(i>4&&e.c5Pattern!==patterns[idx]&&!e.c5Shield)break;const active=e.telegraph||e.c5Dash||e.c5Follow||e.c5Rotate||e.c5Shield||e.c7Field||e.c7Guard||e.c7Physical||e.c5Visual||e.c5Resist||e.c5Shots?.length;busy||=!!active;
   frames.push(structuredClone(frame(g,p,e,i*.05,patterns[idx])));
   if(['橫行衝鋒','電弧突進'].includes(patterns[idx])&&e.c5Part===0){setInput(g,p.id,{dx:0,dy:0,action:'none'});}else if(e.c7Guard){const a=e.c7Guard.angle;const x=e.x+Math.cos(a)*75,y=e.y+Math.sin(a)*75,dx=x-p.x,dy=y-p.y,d=Math.hypot(dx,dy)||1;setInput(g,p.id,{dx:d>20?dx/d:0,dy:d>20?dy/d:0,action:'attack',aimX:e.x,aimY:e.y});}
   else if(e.c7Physical?.ids?.length&&['magnetcore','tail','cocoons','shrink'].includes(e.c7Physical.kind)){const target=g.enemies.find(v=>e.c7Physical.ids.includes(v.id)&&v.hp>0);if(target){const dx=target.x-p.x,dy=target.y-p.y,d=Math.hypot(dx,dy)||1;setInput(g,p.id,{dx:d>95?dx/d:0,dy:d>95?dy/d:0,action:'attack',aimX:target.x,aimY:target.y});}else c5Control(g,p,'evade',counts,true);}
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

for(const stage of CHAPTER_EIGHT_STAGES){
 const clips=[];
 for(const kind of stage.waves[0])seeded(61,()=>{
  const {g,p,e}=make(stage.id,1),m=C8_MOBS[kind],mob={id:'mob-'+kind,kind,x:420,y:280,hp:500,maxHp:500,cd:.3,slow:0,armor:0,frozen:0,pattern:0};g.enemies=[mob];Object.assign(p,{x:550,y:280,inv:0});
  const frames=[],counts={requests:{},manaLimitedTicks:0};let active=false;
  for(let i=0;i<120;i++){
   const r=frame(g,p,mob,i*.05,m.name+'・'+m.attack),c=mob.c5MobCast||mob.c5Visual;

   if(c){const t=mob.c5MobCast?.total? .60*mob.c5MobCast.elapsed/mob.c5MobCast.total :.60+.40*(1-c.left/c.total);
    for(const z of attackZones(c.q||{})){const a=z.angle||0;let x=z.x,y=z.y,w=z.radius*1.8,h=w;if(z.shape==='strip'){x+=Math.cos(a)*z.radius*.5;y+=Math.sin(a)*z.radius*.5;w=z.radius;h=z.halfWidth*2;}else if(z.shape==='sector'){const d=z.radius*.55,k=Math.min(z.radius-d,d*Math.sin(z.halfAngle))*.94;x+=Math.cos(a)*d;y+=Math.sin(a)*d;w=h=2*k;}r.ink.push({key:'chapter8-mob-attack-'+m.stage,frame:m.index*18+Math.min(17,Math.floor(Math.max(0,Math.min(1,t))*18)),x,y,w,h,angle:a,alpha:.9});}
   }
   for(const q of mob.c5Shots||[])r.ink.push({key:'chapter8-mob-attack-'+m.stage,frame:m.index*18+10,x:q.x,y:q.y,w:q.radius*3,h:q.radius*2.2,angle:q.angle||0,alpha:1});
   frames.push(structuredClone(r));active||=!!(mob.c5MobCast||mob.c5Visual);setInput(g,p.id,{dx:0,dy:0});step(g,.05);if(active&&!mob.telegraph&&!mob.c5MobCast&&!mob.c5Visual&&i>15)break;if(g.phase!=='playing')break;
  }
  clips.push({name:m.name,frames});
 });
 fs.writeFileSync(out+'/'+stage.id+'-mobs.json',JSON.stringify({key:stage.id+'-mobs',stage:stage.id,clips}));console.log(stage.id+'-mobs',clips.map(c=>[c.name,c.frames.length]));
}
