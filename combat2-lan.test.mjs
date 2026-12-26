import test from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {mkdtemp,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import WebSocket from 'ws';
import {stages} from './src/engine.mjs';
import {LAN_PROTOCOL} from './src/party-transport.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));const until=async(f,timeout=8000)=>{const at=Date.now();while(Date.now()-at<timeout){if(f())return;await sleep(25);}throw Error('timeout')};
test('protocol 2 four real clients: privacy, ready, 15-stage configuration, identity, reconnect, duplicate input',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'forest-combat2-')),file=join(dir,'profiles.json'),jobs=['warrior','mage','archer','flower'],tokens=jobs.map((_,i)=>String(i+1).repeat(48));const clears=Object.fromEntries(stages.map(s=>[s.id,1]));await writeFile(file,JSON.stringify(Object.fromEntries(jobs.map((j,i)=>[tokens[i]+':'+j,{level:60,points:59,clears,inventory:[{id:'private-'+i,slot:'weapon',rarity:3,rank:2}],equipped:{weapon:'private-'+i}}]))));
 const child=spawn(process.execPath,['server.mjs'],{env:{...process.env,PORT:'0',HOST:'127.0.0.1',LAN_PROFILE_PATH:file},stdio:['ignore','pipe','pipe']});let log='',errors='';child.stdout.on('data',b=>log+=b);child.stderr.on('data',b=>errors+=b);const sockets=[];
 try{await until(()=>/listening on .*:\d+/.test(log));const port=Number(log.match(/:(\d+)\s*$/)[1]);
  const connect=async(i,resume)=>{const s=new WebSocket('ws://127.0.0.1:'+port+'/ws');sockets.push(s);const c={s,id:null,state:null,profile:null,resume:null,error:null};s.on('message',data=>{const m=JSON.parse(data);if(m.type==='joined'){c.id=m.id;c.resume=m.resume;}if(m.type==='state'||m.type==='delta'){c.state=m.type==='state'?m.state:{...c.state,...m.patch};if(m.privateProfile)c.profile=m.privateProfile;}if(m.type==='error')c.error=m.message;});await until(()=>s.readyState===WebSocket.OPEN);s.send(JSON.stringify({type:'join',protocol:LAN_PROTOCOL,room:'COMBAT2QA',job:jobs[i],token:tokens[i],stage:'rose',difficulty:'normal',sync:true,...(resume?{resume}:{})}));await until(()=>c.id&&c.state&&c.profile);return c;};
  const clients=[];for(let i=0;i<4;i++)clients.push(await connect(i));await until(()=>clients.every(c=>c.state.players.length===4));const host=clients[0];
  for(let i=0;i<4;i++){const c=clients[i];assert.equal(c.profile.level,60);assert(c.profile.inventory[0].id==='private-'+i);assert(!JSON.stringify(c.state).includes('private-'));}
  const send=(c,o)=>c.s.send(JSON.stringify({...o,runId:c.state.runId}));
  send(host,{type:'startParty'});await until(()=>host.error);assert(host.state.partyLobby);
  for(const c of clients)send(c,{type:'ready',value:true});await until(()=>host.state.lobbyStatus.every(x=>x.ready));send(host,{type:'startParty'});await until(()=>clients.every(c=>c.state.wave===1&&!c.state.partyLobby));assert.equal(host.state.stage,'rose');assert.equal(host.state.partySize,4);
  const mage=clients[1],pid=mage.id;const old=()=>mage.state.players.find(p=>p.id===pid);
  send(mage,{type:'input',inputSeq:1,action:'skill',aimX:480,aimY:220});send(mage,{type:'input',inputSeq:1,action:'skill',aimX:480,aimY:220});await until(()=>old().cooldowns.skill>0);const oldMP=old().mp,cd=old().cooldowns.skill;
  mage.s.terminate();await until(()=>host.state.players.find(p=>p.id===pid)?.disconnected);const again=await connect(1,mage.resume);assert.equal(again.id,pid);await until(()=>!again.state.players.find(p=>p.id===pid).disconnected);const p=again.state.players.find(p=>p.id===pid);assert(p.cooldowns.skill<cd&&p.cooldowns.skill>0);assert(p.mp<p.maxMp);assert.equal(again.state.partySize,4);assert(!JSON.stringify(again.state).includes('private-'));
  // Protocol mismatch cannot enter a protocol2 room.
  const legacy=new WebSocket('ws://127.0.0.1:'+port+'/ws');sockets.push(legacy);let err='';legacy.on('message',b=>{const m=JSON.parse(b);if(m.type==='error')err=m.message});await until(()=>legacy.readyState===WebSocket.OPEN);legacy.send(JSON.stringify({type:'join',room:'COMBAT2QA',job:'mage'}));await until(()=>err);assert(/版本/.test(err));
 }finally{for(const s of sockets)try{s.terminate()}catch{}child.kill();await sleep(80);await rm(dir,{recursive:true,force:true});}
});
