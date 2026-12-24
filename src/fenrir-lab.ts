import './fenrir-lab.css';
import {audioStart,audioSet,audioEnabled,audioEffect,audioScene,audioReset} from './audio.mjs';
import {createAudioDirector} from './audio-events.mjs';
import {createGame,addPlayer,step,setInput,skillRuntime,characterEngineStats,freshProfile,changeLoadout} from './engine.mjs';
import {FENRIR_JOB,FENRIR_SKILLS,FENRIR_EVOLUTIONS,FENRIR_SPECIALTIES,FENRIR_TALENT_TREES,fenrirSpriteFrame,wolfForm} from './fenrir.mjs';
import {createFenrirLab,fenrirActionReady} from './fenrir-lab-state.mjs';
import {talentState,talentSpent} from './talents.mjs';
import {createJoystick} from './joystick.mjs';
import {createCombatContacts,createActionBuffer} from './combat-input.mjs';
import {headingVector,manualAim,dragAim,movementStartAllowed} from './control-preferences.mjs';
import {chooseCombatTarget} from './dungeon.mjs';
import {effectPose,effectProgress,atlasCellSize} from './vfx.mjs';
const $=<T extends HTMLElement=HTMLElement>(id:string)=>document.getElementById(id) as T;
const canvas=$<HTMLCanvasElement>('arena'),ctx=canvas.getContext('2d')!,stage=$('stage'),pad=$('stick'),knob=pad.querySelector('i')!;
const controls=[...document.querySelectorAll<HTMLButtonElement>('[data-action]')];
const actions=createActionBuffer(),keys=new Set<string>(),audioDirector=createAudioDirector();let game=createFenrirLab(),g=game.g,p=game.p,profile=freshProfile(),camp:any=null,previewProfile:any=null,scenario='battle';
let stick={x:0,y:0},heading={x:0,y:-1},held=false,manual=false,paused=false,last=0,acc=0,frame=0,audioOn=audioEnabled();
const images:Record<string,HTMLImageElement>={};
for(const [key,src] of Object.entries({claws:'/art/fenrir-lab/claw-vfx.webp',frost:'/art/battle/vfx-6.webp',floor:'/art/battle/floor-frost.webp',human:'/art/fenrir-lab/human-atlas.webp',wolfForm:'/art/fenrir-lab/wolf-atlas.webp',wolf:'/art/battle/wolf.webp',slime:'/art/battle/slime.webp',sentry:'/art/battle/sentry.webp',boss:'/art/battle/frost_boss.webp'})){const im=new Image();im.src=src;images[key]=im;}
const touchCapable='ontouchstart' in window||navigator.maxTouchPoints>0;
const map:Record<string,string>={Space:'attack',KeyQ:'skill',KeyE:'skill1',KeyR:'skill2',KeyF:'skill3',ShiftLeft:'dash',ShiftRight:'dash',KeyH:'potion'};
const moveKeys=['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'];
const canInteract=(action:string)=>!paused&&g.phase==='playing'&&p.hp>0;
function queue(action:string,delta?:{x:number,y:number}){if(canInteract(action))actions.add(action,delta?dragAim(p,delta):undefined);}
const joystick=createJoystick(pad,window,document,(v:{x:number,y:number},travel:number)=>{stick=v;heading=headingVector(v.x,v.y,heading);knob.style.transform=travel?'translate('+v.x*travel+'px,'+v.y*travel+'px)':'';},{
 touchCapable,surface:stage,floating:()=>true,accept:(el:any,point:Touch|PointerEvent,_kind:string,type:string)=>canInteract('dash')&&!el.closest?.('button,input,select')&&movementStartAllowed(stage.getBoundingClientRect(),point,type),
 onOrigin:(o:{x:number,y:number}|null)=>{if(o){const r=stage.getBoundingClientRect();pad.classList.add('floatingActive');pad.style.left=(o.x-r.left)+'px';pad.style.top=(o.y-r.top)+'px';pad.style.bottom='auto';}else{pad.classList.remove('floatingActive');pad.style.removeProperty('left');pad.style.removeProperty('top');pad.style.removeProperty('bottom');}}
});
const contacts=createCombatContacts(controls,window,document,{touchCapable,enabled:canInteract,onAttack:(v:boolean)=>{held=v},onAction:queue});
function release(){keys.clear();held=false;actions.reset();joystick.reset();contacts.reset();setInput(g,p.id,{dx:0,dy:0});}
window.addEventListener('keydown',e=>{if(paused||e.target instanceof HTMLSelectElement||!(moveKeys.includes(e.code)||map[e.code]))return;e.preventDefault();keys.add(e.code);if(map[e.code]&&!e.repeat)queue(map[e.code]);});
window.addEventListener('keyup',e=>keys.delete(e.code));for(const ev of ['blur','pagehide','orientationchange'])window.addEventListener(ev,release);document.addEventListener('visibilitychange',()=>{release();last=0;});
function restart(){release();game=createFenrirLab(scenario,profile);g=game.g;p=game.p;heading={x:0,y:-1};audioDirector.reset();audioReset();audioScene(audioOn,'frost',scenario==='boss');acc=0;last=0;updateHud();paint();}
$<HTMLSelectElement>('scenario').onchange=e=>{scenario=(e.target as HTMLSelectElement).value;restart()};
$('reset').onclick=restart;$('charge').onclick=()=>{if(g.phase==='playing'&&!wolfForm(p)){p.fenrirPower=100;updateHud();}};
$('aim').onclick=()=>{manual=!manual;$('aim').textContent=manual?'自動鎖定':'方向出招';$('aim').setAttribute('aria-pressed',String(manual));};
$('sound').setAttribute('aria-pressed',String(audioOn));document.addEventListener('pointerdown',()=>{if(audioOn){audioStart();audioScene(true,'frost',scenario==='boss');}},{passive:true});
$('sound').onclick=()=>{audioOn=!audioOn;audioSet(audioOn);audioScene(audioOn,'frost',scenario==='boss');$('sound').setAttribute('aria-pressed',String(audioOn));$('sound').textContent=audioOn?'♪':'靜音';};
function castTick(dt:number){
 if(paused||document.hidden||g.phase!=='playing')return;
 const dx=stick.x+Number(keys.has('KeyD')||keys.has('ArrowRight'))-Number(keys.has('KeyA')||keys.has('ArrowLeft')),dy=stick.y+Number(keys.has('KeyS')||keys.has('ArrowDown'))-Number(keys.has('KeyW')||keys.has('ArrowUp')),n=Math.max(1,Math.hypot(dx,dy));heading=headingVector(dx,dy,heading);
 if((held||keys.has('Space'))&&fenrirActionReady(g,p,'attack')&&!actions.has('attack'))queue('attack');
 const q=actions.take(a=>fenrirActionReady(g,p,a)),action=q?.action,index=action==='skill'?0:action?.startsWith('skill')?Number(action.slice(5)):-1,kind=FENRIR_SKILLS[index]?.kind;
 const own=action==='dash'||manual||!!q?.point,dir=own?manualAim(p,heading,kind,q?.point):null,target=chooseCombatTarget(g.enemies,p,g.walls),point=dir||target||{x:p.x+heading.x*100,y:p.y+heading.y*100};
 setInput(g,p.id,{dx:dx/n,dy:dy/n,aimX:point.x,aimY:point.y,...(dir?{dirX:dir.dirX,dirY:dir.dirY,dirDistance:dir.dirDistance}:{}),action});
 step(g,dt);
 if(g.phase!=='playing')release();
}
function updateHud(){
 const meter=(id:string,label:string,value:number,max:number)=>{$(id+'Fill').style.width=Math.min(100,Math.max(0,value/max*100))+'%';$(id+'Text').textContent=label;};
 meter('hp','HP '+Math.ceil(p.hp)+'/'+p.maxHp,p.hp,p.maxHp);meter('mp','MP '+Math.ceil(p.mp)+'/'+p.maxMp,p.mp,p.maxMp);
 const wolf=wolfForm(p);meter('power',wolf?'獸化 '+p.fenrirForm.toFixed(1)+'s':'獵意 '+Math.floor(p.fenrirPower||0)+'/100',wolf?p.fenrirForm:p.fenrirPower,wolf?p.fenrirFormMax:100);$('powerFill').parentElement!.classList.toggle('active',wolf);
 $('status').textContent=(wolf?'銀白雪狼・狂獵中':'人形・銀霜獵狼')+' · '+(manual?'方向出招':'自動鎖定')+' · '+(g.labCleared?'訓練完成':g.enemies.length+' 名敵人');
 $('notice').hidden=g.phase==='playing'&&!g.labCleared;$('notice').textContent=g.phase==='lost'?'測試失敗 · 按重置重試':'訓練完成 · 可重置繼續';
 controls.forEach(b=>{const a=b.dataset.action!,r=fenrirActionReady(g,p,a);b.setAttribute('aria-disabled',String(!r));const cd=p.cooldowns[a]||0;
  if(a==='attack'||a==='dash'){const s=b.querySelector('small')!;s.textContent=a==='dash'?(p.dodge?'滑步中':cd>.04?cd.toFixed(1)+'s':'Shift'):'Space';return}
  if(a==='potion'){b.textContent='✚ 藥水 ×'+p.potions;return}
  const i=a==='skill'?0:Number(a.slice(5)),s=FENRIR_SKILLS[i],runtime=skillRuntime(g,p,i),cost=i===3?'100 獵意':runtime.cost+' MP',name=wolf?s.wolfName:s.name;let status='';
  if(i===3)status=wolf?p.fenrirForm.toFixed(1)+'s':p.fenrirPower>=100?'就緒':Math.floor(p.fenrirPower||0)+'/100';
  else if(i===1&&p.chargeMotion)status='撲擊中';else if(cd>.035)status=cd.toFixed(1)+'s';else if(p.mp<runtime.cost)status='缺魔';
  b.querySelector('.cost')!.textContent=cost;const st=b.querySelector<HTMLElement>('.state')!;st.textContent=status;st.hidden=!status;b.classList.toggle('active',i===3&&wolf);b.title=name+' · '+cost;b.setAttribute('aria-label',b.title+(status?' · '+status:''));
 });
}
const readyImage=(key:string)=>images[key]?.complete&&images[key].naturalWidth>0;
function circle(x:number,y:number,r:number,color:string,fill?:string,width=2){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);if(fill){ctx.fillStyle=fill;ctx.fill();}ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();}
function textAt(text:string,x:number,y:number,c='#e6f4ff',size=15){ctx.font='bold '+size+'px system-ui';ctx.textAlign='center';ctx.strokeStyle='#122733';ctx.lineWidth=3;ctx.strokeText(text,x,y);ctx.fillStyle=c;ctx.fillText(text,x,y);}
function bar(x:number,y:number,w:number,ratio:number,c:string){ctx.fillStyle='#142836';ctx.fillRect(x-w/2,y,w,5);ctx.fillStyle=c;ctx.fillRect(x-w/2,y,w*Math.max(0,Math.min(1,ratio)),5);}
function art(key:string,x:number,y:number,sz:number,flip=false){if(!readyImage(key)){circle(x,y,18,'#9ec6d6','#425b70');return;}const im=images[key];ctx.save();ctx.translate(x,y);if(flip)ctx.scale(-1,1);const h=sz*im.naturalHeight/im.naturalWidth;ctx.drawImage(im,-sz/2,-h*.9,sz,h);ctx.restore();}
function playerArt(){
 const f=fenrirSpriteFrame(p,g.time),wolf=f.atlas==='wolf',size=wolf?145:112,x=p.x,y=p.y;const image=images[f.atlas==='wolf'?'wolfForm':'human'];
 ctx.save();ctx.translate(x,y);if(Math.cos(p.facing)<0)ctx.scale(-1,1);if(image.complete&&image.naturalWidth){const step=image.naturalWidth/4,col=f.index%4,row=Math.floor(f.index/4);ctx.drawImage(image,col*step,row*step,step,step,-size/2,-size*.93,size,size);}else circle(0,0,20,'#b6e9fa','#4b758f');ctx.restore();
}
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
function labFx(key:string,frame:number,n:number,cols:number,x:number,y:number,size:number,angle:number,alpha:number){
 if(!readyImage(key))return false;ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.globalAlpha=alpha;
 ctx.drawImage(images[key],frame%cols*n,Math.floor(frame/cols)*n,n,n,-size/2,-size/2,size,size);ctx.restore();return true;
}
function paint(){
 const portrait=window.innerWidth<=650&&window.innerHeight>window.innerWidth,W=portrait?480:960,H=640;if(canvas.width!==W)canvas.width=W;const cam=Math.max(0,Math.min(960-W,p.x-W/2));
 ctx.clearRect(0,0,W,H);ctx.save();ctx.translate(-cam,0);
 if(readyImage('floor'))ctx.drawImage(images.floor,0,0,960,640);else{ctx.fillStyle='#294b60';ctx.fillRect(0,0,960,640);}
 for(const w of g.walls){ctx.fillStyle='#5a7484';ctx.fillRect(w.x,w.y,w.w,w.h);ctx.strokeStyle='#c9e3ef';ctx.lineWidth=3;ctx.strokeRect(w.x,w.y,w.w,w.h);}
 for(const e of g.enemies){for(const z of e.telegraph?[e.telegraph,...(e.telegraph.extra||[])]:[]){circle(z.x,z.y,z.radius,'#ff7868','#f24a3a33',3);if(z.inner)circle(z.x,z.y,z.inner,'#ff8575');}}
 // The arrow is the movement direction, not the selected enemy.
 const a=contacts.aim?.delta,h=a&&Math.hypot(a.x,a.y)>14?headingVector(a.x,a.y,heading):heading;
 ctx.strokeStyle='#cff2ff99';ctx.lineWidth=3;for(let k=0;k<3;k++){const x=p.x+h.x*(23+16*k),y=p.y+h.y*(23+16*k);ctx.beginPath();ctx.moveTo(x-h.x*8-h.y*8,y-h.y*8+h.x*8);ctx.lineTo(x,y);ctx.lineTo(x-h.x*8+h.y*8,y-h.y*8-h.x*8);ctx.stroke();}
 ctx.fillStyle='#111c2c77';ctx.beginPath();ctx.ellipse(p.x,p.y+3,wolfForm(p)?38:24,9,0,0,Math.PI*2);ctx.fill();if(wolfForm(p)){const fr=reduced()?9:8+Math.floor(g.time*5)%3;if(!labFx('frost',fr,atlasCellSize(6),4,p.x,p.y+4,108,0,.48))circle(p.x,p.y,39,'#adf0ffb0','#83bdf02b',2);}
 const actors=[...g.enemies.map((e:any)=>({y:e.y,e})),{y:p.y,e:null}].sort((a,b)=>a.y-b.y);
 for(const actor of actors){const e=actor.e;if(!e){playerArt();bar(p.x,p.y-(wolfForm(p)?129:98),52,p.hp/p.maxHp,'#9ee6a4');continue;}if(e.hp<=0)continue;ctx.fillStyle='#111c2c88';ctx.beginPath();ctx.ellipse(e.x,e.y+4,e.kind==='boss'?40:21,8,0,0,Math.PI*2);ctx.fill();art(e.kind,e.x,e.y,e.kind==='boss'?145:e.kind==='slime'?58:82,Math.cos(e.facing||0)<0);bar(e.x,e.y-(e.kind==='boss'?120:73),e.kind==='boss'?100:49,e.hp/e.maxHp,'#ff9e8c');if(e.fenrirBleed)textAt('裂傷',e.x,e.y-78,'#ffbca8',11);}
 for(const f of g.fx.slice(-36)){const alpha=Math.max(0,Math.min(1,f.ttl/(f.visualDuration||.5)));ctx.globalAlpha=Math.min(1,alpha*2);
  if(f.kind==='damage'||f.kind==='heal'||f.kind==='hurt'||f.kind==='combo'||f.text)textAt(f.text||'',f.x,f.y-(1-alpha)*20,f.kind==='heal'?'#bafec2':f.kind==='hurt'?'#ff8d80':'#eff7ff',f.kind==='damage'?18:14);
  if(['fenrirClaw','fenrirBite','slash','fenrirPounce'].includes(f.kind)){const pr=effectProgress(f),idx=reduced()?1:Math.min(3,Math.floor(pr*4)),r=Math.min(100,f.radius||60),a=f.facing||0;if(!labFx('claws',idx,144,4,f.x+Math.cos(a)*r*.4,f.y+Math.sin(a)*r*.4-12,r*1.85,a,Math.min(1,alpha*2.3))){ctx.strokeStyle='#c6efff';ctx.lineWidth=4;ctx.beginPath();ctx.arc(f.x,f.y,r*.8,a-.78,a+.78);ctx.stroke();}}
  if(f.kind==='fenrirTransform'||f.kind==='fenrirRevert'){const pose=effectPose('ice',effectProgress(f),reduced());if(!labFx('frost',pose.frame.frame,atlasCellSize(6),4,f.x,f.y-18,(f.radius||50)*2.4,0,pose.alpha))circle(f.x,f.y,(f.radius||50)*(.75+1-alpha),'#a4e8ff','#86c9ff2a',3);}
  if(f.kind==='enemy'&&f.radius)circle(f.x,f.y,f.radius,'#f4907a','#ff805033',3);
 }
 ctx.globalAlpha=1;ctx.restore();
}
function loop(now:number){
 if(!last)last=now;acc+=Math.min(.09,(now-last)/1000);last=now;
 while(acc>=1/60){castTick(1/60);acc-=1/60;}
 if(now-frame>=32){frame=now;updateHud();paint();if(!paused)for(const cue of audioDirector.collect(g,p.id))audioEffect(cue.cue,cue.level);}requestAnimationFrame(loop);
}
function gearCamp(level:number,existing?:any){const profile=existing?structuredClone(existing):{...freshProfile(),level,points:level-1};camp=createGame('forest',false,true,()=>.01,{fenrirLab:true});camp.camp=true;previewProfile=addPlayer(camp,'gear',FENRIR_JOB,profile).profile;}
function renderGear(){
 const profile=previewProfile,lv=profile.level;const spec=$<HTMLSelectElement>('specialty');spec.replaceChildren(new Option('未選專精','none'),...FENRIR_SPECIALTIES.map(s=>new Option(s.name+' · '+s.desc,s.id)));spec.value=profile.specialty;spec.disabled=lv<4;
 $('points').textContent='Lv.'+lv+' · 剩餘技能／天賦點 '+profile.points+' · 已投入天賦 '+talentSpent(profile,FENRIR_JOB);
 const list=$('skillsConfig');list.replaceChildren();FENRIR_SKILLS.forEach((s,i)=>{
  const box=document.createElement('div');box.className='configRow';const b=document.createElement('b');b.textContent=s.name+' · Lv.'+(1+profile.upgrades[i]);box.append(b);
  const up=document.createElement('button');up.textContent='強化 +1';up.disabled=profile.points===0||profile.upgrades[i]>=3;up.onclick=()=>{changeLoadout(camp,'gear',{type:'upgrade',index:i});renderGear()};box.append(' ',up);
  const evo=document.createElement('select');evo.setAttribute('aria-label',s.name+'進化');evo.append(new Option('未選進化',''),...FENRIR_EVOLUTIONS[i].map(o=>new Option(o.name+' · '+o.desc,o.id)));evo.value=profile.evolutions[i];evo.disabled=lv<[5,7,9,11][i];evo.onchange=()=>{changeLoadout(camp,'gear',{type:'evolution',index:i,evolution:evo.value});renderGear()};const label=document.createElement('label');label.textContent='技能進化';label.append(evo);box.append(label);list.append(box);
 });
 const talents=$('talentConfig');talents.replaceChildren();const reset=document.createElement('button');reset.textContent='重置天賦';reset.disabled=!talentSpent(profile,FENRIR_JOB);reset.onclick=()=>{changeLoadout(camp,'gear',{type:'talentReset'});renderGear()};talents.append(reset);
 for(const branch of FENRIR_TALENT_TREES){const details=document.createElement('details');const sum=document.createElement('summary');sum.textContent=branch.name+' · '+branch.description;details.append(sum);
  for(const node of branch.nodes){const st=talentState(profile,FENRIR_JOB,node.id),row=document.createElement('div');row.className='talentRow';const span=document.createElement('span');span.textContent=node.name+' · '+st.rank+'/'+st.max+' · '+node.description+' '+st.current;const b=document.createElement('button');b.textContent=st.canBuy?'投入 1 點':st.reason||'已滿級';b.disabled=!st.canBuy;b.onclick=()=>{changeLoadout(camp,'gear',{type:'talent',id:node.id});const open=branch.id;renderGear();const selected=talents.querySelector<HTMLDetailsElement>('[data-branch='+open+']');if(selected)selected.open=true;};row.append(span,b);details.append(row);}details.dataset.branch=branch.id;talents.append(details);}
}
$('gear').onclick=()=>{release();paused=true;gearCamp(profile.level,profile);$<HTMLSelectElement>('level').value=String(profile.level);$('setup').hidden=false;renderGear();};
$('closeGear').onclick=()=>{$('setup').hidden=true;paused=false;release();};
$<HTMLSelectElement>('level').onchange=e=>{gearCamp(Number((e.target as HTMLSelectElement).value));renderGear();};
$<HTMLSelectElement>('specialty').onchange=e=>{changeLoadout(camp,'gear',{type:'specialty',specialty:(e.target as HTMLSelectElement).value});renderGear();};
$('apply').onclick=()=>{profile=structuredClone(previewProfile);$('setup').hidden=true;paused=false;restart();};
updateHud();paint();requestAnimationFrame(loop);
