import test from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {mkdtemp,writeFile,readFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import WebSocket from 'ws';
import {LAN_PROTOCOL} from './src/party-transport.mjs';
import {TRAINING_JOBS} from './src/training-room.mjs';
import {publicJobs} from './src/roster-availability.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function until(f){const end=Date.now()+7000;while(Date.now()<end){if(f())return;await sleep(25);}throw Error('timeout');}
test('four independent LAN clients enter Chapter VII with server-authoritative gate',async()=>{
 const jobs=['warrior','mage','fenrir','water'],dir=await mkdtemp(join(tmpdir(),'lan-roster-')),file=join(dir,'profiles.json'),tokens=jobs.map((_,i)=>(i+1).toString(16).repeat(48));
 await writeFile(file,JSON.stringify(Object.fromEntries(jobs.map((j,i)=>[tokens[i]+':'+j,{level:60,clears:{fenrir20:1,seathrone:1,cloudroad:1,mirrorhall:1,clocktower:1,skytemple:1}}]))));
 let child,port,sockets=[];
 async function boot(){let log='';child=spawn(process.execPath,['server.mjs'],{env:{...process.env,PORT:'0',HOST:'127.0.0.1',LAN_PROFILE_PATH:file},stdio:['ignore','pipe','inherit']});child.stdout.on('data',b=>log+=b);await until(()=>/listening on .*:\d+/.test(log));port=Number(log.match(/:(\d+)\s*$/)[1]);}
 async function connect(i,room='LAN'+Math.floor(i/4),job=jobs[i]){const s=new WebSocket('ws://127.0.0.1:'+port+'/ws'),c={s};sockets.push(s);s.on('message',data=>{const m=JSON.parse(data);if(m.type==='joined')c.id=m.id;if(m.type==='state'||m.type==='delta'){c.state=m.type==='state'?m.state:{...c.state,...m.patch};if(m.privateProfile)c.profile=m.privateProfile;}if(m.type==='error')c.error=m.message;});await until(()=>s.readyState===1);s.send(JSON.stringify({type:'join',protocol:LAN_PROTOCOL,room,job,token:tokens[i],stage:'skythrone',difficulty:'normal',sync:true}));await until(()=>c.error||c.id&&c.state&&c.profile);return c;}
 const send=(c,o)=>c.s.send(JSON.stringify({...o,runId:c.state.runId}));
 try{await boot();const clients=[];for(let i=0;i<jobs.length;i++){const c=await connect(i);assert(!c.error);clients.push(c);}
 const host=clients[0];await until(()=>clients.every(c=>c.state.players.length===4&&c.state.lobbyStatus.every(x=>x.allowed)));for(const c of clients)send(c,{type:'ready',value:true});await until(()=>host.state.lobbyStatus.every(x=>x.ready));send(host,{type:'startParty'});await until(()=>clients.every(c=>!c.state.partyLobby&&c.state.stage==='skythrone'));assert(clients.every(c=>c.state.players.length===4&&c.state.players.every(p=>!p.trialAI)));assert(clients.every(c=>!c.error));
 }finally{for(const s of sockets)s.terminate();child?.kill('SIGTERM');if(child)await new Promise(r=>child.once('exit',r));await rm(dir,{recursive:true,force:true});}
});
