import test from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {WebSocket} from 'ws';
const until=(fn,ms=9000)=>new Promise((resolve,reject)=>{const start=Date.now(),t=setInterval(()=>{const value=fn();if(value){clearInterval(t);resolve(value);}else if(Date.now()-start>ms){clearInterval(t);reject(Error('LAN test timeout'));}},30);});
test('real LAN websocket session: unlocked flower client can join, server heals warrior HP', {timeout:18000}, async()=>{
 const dir=await mkdtemp(join(tmpdir(),'flower-lan-')),server=spawn(process.execPath,['server.mjs'],{env:{...process.env,PORT:'0',HOST:'127.0.0.1',LAN_PROFILE_PATH:join(dir,'profiles.json')},stdio:['ignore','pipe','pipe']});let output='',errors='';server.stdout.on('data',d=>output+=d);server.stderr.on('data',d=>errors+=d);const clients=[];
 try{
  const port=await until(()=>output.match(/listening on 127\.0\.0\.1:(\d+)/)?.[1],4000);
  const connect=async(job,token)=>{const s=new WebSocket('ws://127.0.0.1:'+port+'/ws');clients.push(s);const c={s,id:null,state:null};s.on('message',data=>{const m=JSON.parse(data);if(m.type==='joined')c.id=m.id;if(m.type==='state')c.state=m.state;});await until(()=>s.readyState===WebSocket.OPEN,3000);s.send(JSON.stringify({type:'join',room:'FLOWERQA',job,token}));await until(()=>c.id,3000);return c;};
  const healer=await connect('flower','a'.repeat(48)),tank=await connect('warrior','b'.repeat(48));
  await until(()=>healer.state?.players?.length===2);
  const get=(id)=>healer.state?.players.find(p=>p.id===id);
  assert.equal(get(healer.id).job,'flower');assert.equal(get(tank.id).job,'warrior');
  const injured=await until(()=>{const w=get(tank.id);return w&&w.hp>0&&w.hp<w.maxHp?w:null;},10000);const before=injured.hp;
  healer.s.send(JSON.stringify({type:'input',action:'skill1',dx:0,dy:0,aimX:injured.x,aimY:injured.y}));
  const healed=await until(()=>{const w=get(tank.id);return w&&w.hp>before?w:null;},2500);
  assert(healed.hp<=healed.maxHp);assert(get(healer.id).cooldowns.skill1>0);assert(healer.state.fx.some(f=>f.kind==='healBloom'||f.kind==='heal'&&f.text?.includes('花神')));
 }catch(e){throw Error(e.message+'; server '+output+' '+errors,{cause:e});}
 finally{for(const s of clients)s.close();if(server.exitCode===null&&server.signalCode===null){const exited=new Promise(r=>server.once('exit',r));server.kill('SIGTERM');await exited;}await rm(dir,{recursive:true,force:true});}
});
