import test from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {mkdtemp,rm,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {WebSocket} from 'ws';
const until=(fn,ms=7000)=>new Promise((resolve,reject)=>{const start=Date.now(),t=setInterval(()=>{const v=fn();if(v){clearInterval(t);resolve(v);}else if(Date.now()-start>ms){clearInterval(t);reject(Error('LAN party timeout'));}},35)});
test('real WebSocket: host lobby, seven-job whitelist, forest boss threat/taunt and locked active admission', {timeout:45000},async()=>{
 const dir=await mkdtemp(join(tmpdir(),'coop-lan-')),file=join(dir,'profiles.json');
 // Isolated server-owned progress fixture, never accepts client-submitted profiles.
 await writeFile(file,JSON.stringify({['a'.repeat(48)+':warrior']:{level:20},['b'.repeat(48)+':mage']:{level:35}}));
 const server=spawn(process.execPath,['server.mjs'],{env:{...process.env,PORT:'0',HOST:'127.0.0.1',LAN_PROFILE_PATH:file},stdio:['ignore','pipe','pipe']});
 let out='',err='';server.stdout.on('data',b=>out+=b);server.stderr.on('data',b=>err+=b);const clients=[];
 try{
  const port=await until(()=>out.match(/listening on 127\.0\.0\.1:(\d+)/)?.[1],4000);
  const connect=async(job,token,expectError=false)=>{const s=new WebSocket('ws://127.0.0.1:'+port+'/ws');clients.push(s);const c={s,id:null,state:null,error:null};s.on('message',data=>{const m=JSON.parse(data);if(m.type==='joined')c.id=m.id;if(m.type==='state')c.state=m.state;if(m.type==='error')c.error=m.message;});await until(()=>s.readyState===WebSocket.OPEN,3000);s.send(JSON.stringify({type:'join',lobby:true,room:'COOPQA',job,token,profile:{level:60}}));await until(()=>expectError?c.error:c.id,3000);return c;};
  const retired=await connect('lancer','f'.repeat(48),true);assert.match(retired.error,/暫時停止開放/);assert.equal(retired.id,null);retired.s.close();
  const w=await connect('warrior','a'.repeat(48)),m=await connect('mage','b'.repeat(48)),fox=await connect('fox','c'.repeat(48)),cat=await connect('cat','d'.repeat(48));await until(()=>w.state?.players.length===4);
  const player=(c)=>w.state.players.find(p=>p.id===c.id);
  assert.equal(player(w).profile.level,20);assert.equal(player(m).profile.level,35);assert.equal(player(fox).job,'fox');assert.equal(player(cat).job,'cat');
  assert.equal(w.state.hostId,w.id);assert.equal(w.state.partyLobby,true);assert.equal(w.state.wave,0);
  // Guest cannot force a start.
  m.s.send(JSON.stringify({type:'startParty'}));await new Promise(r=>setTimeout(r,250));assert(w.state.partyLobby);
  fox.s.close();cat.s.close();await until(()=>w.state.players.length===2);
  w.s.send(JSON.stringify({type:'startParty'}));await until(()=>w.state?.wave===1);
  const blocked=await connect('flower','e'.repeat(48),true);assert(blocked.error.includes('已開始'));blocked.s.close();
  const send=(c,message)=>c.s.send(JSON.stringify({type:'input',dx:0,dy:0,...message}));
  // Progress through waves 1 & 2 using real input. No snapshots edited or shortcuts.
  await new Promise((resolve,reject)=>{const deadline=Date.now()+22000;let k=0;const timer=setInterval(()=>{
   const st=w.state;if(st?.wave===3){clearInterval(timer);return resolve();}
   if(Date.now()>deadline||st?.phase==='lost'){clearInterval(timer);return reject(Error('could not reach boss '+st?.wave));}
   const mage=player(m),tank=player(w),enemies=st?.enemies||[];if(!mage||!tank||!enemies.length)return;
   const near=(p)=>[...enemies].sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))[0];
   const e=near(mage),f=near(tank);const dx=e.x-mage.x,dy=e.y-mage.y,len=Math.hypot(dx,dy)||1;
   const tx=f.x-tank.x,ty=f.y-tank.y,tl=Math.hypot(tx,ty)||1;
   send(m,{dx:len>260?dx/len:0,dy:len>260?dy/len:0,aimX:e.x,aimY:e.y,action:k++%3===0?'skill':'attack'});
   send(w,{dx:tl>80?tx/tl:0,dy:tl>80?ty/tl:0,aimX:f.x,aimY:f.y,action:k%8===0?'skill3':'attack'});
  },100)});
  send(w,{});send(m,{});
  const boss=()=>w.state?.enemies.find(e=>e.kind==='boss');
  await until(boss);
  // Both clients observe threat caused by a spell; then guard changes authoritative boss target.
  await new Promise((resolve,reject)=>{const deadline=Date.now()+6000,timer=setInterval(()=>{const b=boss(),p=player(m);if(b?.threat?.[m.id]>0){clearInterval(timer);return resolve();}if(!b||!p||Date.now()>deadline){clearInterval(timer);return reject(Error('boss mage threat absent'));}const dx=b.x-p.x,dy=b.y-p.y,n=Math.hypot(dx,dy)||1;send(m,{dx:n>230?dx/n:0,dy:n>230?dy/n:0,aimX:b.x,aimY:b.y,action:'skill2'});},120)});
  send(m,{});
  await new Promise((resolve,reject)=>{const deadline=Date.now()+9000,timer=setInterval(()=>{const b=boss(),p=player(w);if(b?.tauntId===w.id&&b.targetId===w.id){clearInterval(timer);return resolve();}if(Date.now()>deadline||!b||!p){clearInterval(timer);return reject(Error('boss taunt absent'));}const dx=b.x-p.x,dy=b.y-p.y,n=Math.hypot(dx,dy)||1;send(w,{dx:n>190?dx/n:0,dy:n>190?dy/n:0,aimX:b.x,aimY:b.y,action:n<240?'skill3':undefined});},120)});
  await until(()=>m.state?.enemies.some(e=>e.kind==='boss'&&e.tauntId===w.id&&e.targetId===w.id));
  assert(boss().tauntUntil>w.state.time);assert(player(w).shield>0);
 }catch(e){throw Error(e.message+'; '+out+' '+err,{cause:e});}
 finally{for(const s of clients)s.close();if(server.exitCode===null&&server.signalCode===null){const exited=new Promise(r=>server.once('exit',r));server.kill('SIGTERM');await exited;}await rm(dir,{recursive:true,force:true});}
});
