import test from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {WebSocket} from 'ws';
const until=(fn,ms=10000)=>new Promise((resolve,reject)=>{const start=Date.now(),t=setInterval(()=>{const value=fn();if(value){clearInterval(t);resolve(value);}else if(Date.now()-start>ms){clearInterval(t);reject(Error('LAN test timeout'));}},30);});
test('real LAN server: another player observes autonomous summon, two-pet cap and damage', {timeout:18000}, async()=>{
 const dir=await mkdtemp(join(tmpdir(),'summoner-lan-')),server=spawn(process.execPath,['server.mjs'],{env:{...process.env,PORT:'0',HOST:'127.0.0.1',LAN_PROFILE_PATH:join(dir,'profiles.json')},stdio:['ignore','pipe','pipe']});let output='',errors='';server.stdout.on('data',d=>output+=d);server.stderr.on('data',d=>errors+=d);const clients=[];
 try{
  const port=await until(()=>output.match(/listening on 127\.0\.0\.1:(\d+)/)?.[1],4000);
  const connect=async(job,token)=>{const s=new WebSocket('ws://127.0.0.1:'+port+'/ws');clients.push(s);const c={s,id:null,state:null};s.on('message',data=>{const m=JSON.parse(data);if(m.type==='joined')c.id=m.id;if(m.type==='state')c.state=m.state;});await until(()=>s.readyState===WebSocket.OPEN,3000);s.send(JSON.stringify({type:'join',room:'SUMMONQA',job,token}));await until(()=>c.id,3000);return c;};
  const mage=await connect('summoner','e'.repeat(48)),ally=await connect('warrior','f'.repeat(48));
  await until(()=>ally.state?.players?.length===2);const owner=()=>ally.state?.players.find(p=>p.id===mage.id);assert.equal(owner().job,'summoner');
  const send=action=>mage.s.send(JSON.stringify({type:'input',action,dx:0,dy:0,aimX:480,aimY:220}));
  send('skill');await until(()=>owner()?.summons?.some(s=>s.summonKind==='summonWolf'));send('skill1');await until(()=>owner()?.summons?.length===2);
  const before=ally.state.enemies.reduce((a,e)=>a+e.hp,0);await until(()=>ally.state.enemies.reduce((a,e)=>a+e.hp,0)<before,6500);
  send('skill2');await until(()=>owner()?.summons?.some(s=>s.summonKind==='summonGolem'));assert(owner().summons.length<=2);
 }catch(e){throw Error(e.message+'; server '+output+' '+errors,{cause:e});}
 finally{for(const s of clients)s.close();if(server.exitCode===null&&server.signalCode===null){const exited=new Promise(r=>server.once('exit',r));server.kill('SIGTERM');await exited;}await rm(dir,{recursive:true,force:true});}
});
