// Four real WebSocket clients using scripted inputs on isolated legal fixture
// profiles. No server AI, no enemy HP edits, no player data or production writes.
import {spawn} from 'node:child_process';
import {mkdtemp,writeFile,readFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import assert from 'node:assert/strict';
import WebSocket from 'ws';
import {fixture} from './balance-harness.mjs';
import {actionWait,skillRuntime,basicAttackInfo,autoBasicTarget} from '../src/engine.mjs';
import {trialAiCommand} from '../src/fenrir-party-ai.mjs';
import {LAN_PROTOCOL} from '../src/party-transport.mjs';
const jobs=['water','mage','fenrir','archer'],builds=[['waterWave','waterVortex','waterShield','waterLotus'],['ice','lightning','iceWall','fire'],['fenrirClaw','fenrirMark','fenrirTornado','fenrirTransform'],['snipe','triple','windPierce','rain']];
const dir=await mkdtemp(join(tmpdir(),'lan-stage20-')),file=join(dir,'profiles.json'),tokens=jobs.map((_,i)=>String(i+1).repeat(48));
const fixtureProfiles=Object.fromEntries(jobs.map((job,i)=>{const p=fixture(job,60,'fierce');p.clears={permafrost:1};p.classKitJob=job;p.classLoadout=builds[i];return [tokens[i]+':'+job,p]}));
await writeFile(file,JSON.stringify(fixtureProfiles));
const sleep=ms=>new Promise(r=>setTimeout(r,ms));const until=async(f,timeout=8000)=>{let start=Date.now();while(Date.now()-start<timeout){if(f())return;await sleep(40)}throw Error('timeout')};
let child,port,clients=[];
async function boot(){let out='';child=spawn(process.execPath,['server.mjs'],{env:{...process.env,HOST:'127.0.0.1',PORT:'0',LAN_PROFILE_PATH:file},stdio:['ignore','pipe','inherit']});child.stdout.on('data',b=>out+=b);await until(()=>/listening on .*:\d+/.test(out));port=+out.match(/:(\d+)\s*$/)[1];}
async function connect(i,stage='fenrir20'){const s=new WebSocket('ws://127.0.0.1:'+port+'/ws'),c={s,job:jobs[i],seq:0,bad:0,fx:new Set(),inputSeq:0};s.on('message',b=>{const m=JSON.parse(b);if(m.type==='joined'){c.id=m.id;c.resume=m.resume;}if(m.type==='state'||m.type==='delta'){if(m.type==='delta'&&m.baseSeq!==c.seq){c.bad++;s.send(JSON.stringify({type:'resync'}));return;}c.seq=m.seq;c.state=m.type==='state'?m.state:{...c.state,...m.patch};if(m.privateProfile)c.profile=m.privateProfile;for(const f of c.state.fx||[])if(f.kind==='combo'||f.linkSource||f.water)c.fx.add(f.kind+':'+(f.text||''));}if(m.type==='error')c.error=m.message;});await until(()=>s.readyState===1);s.send(JSON.stringify({type:'join',protocol:LAN_PROTOCOL,room:'FROSTQA',job:c.job,token:tokens[i],stage,difficulty:'normal',sync:false}));await until(()=>c.id&&c.state&&c.profile);return c;}
const send=(c,o)=>c.s.send(JSON.stringify({...o,runId:c.state.runId,...(o.type==='input'?{inputSeq:++c.inputSeq}:{})}));
try{await boot();for(let i=0;i<4;i++)clients.push(await connect(i));const host=clients[0];await until(()=>clients.every(c=>c.state.players.length===4));assert(clients.every(c=>c.state.lobbyStatus.every(x=>x.allowed)));assert(clients.every(c=>c.state.players.every(p=>!p.trialAI)));for(const c of clients)send(c,{type:'ready',value:true});await until(()=>host.state.lobbyStatus.every(x=>x.ready));send(host,{type:'startParty'});await until(()=>clients.every(c=>c.state.wave===1&&!c.state.partyLobby));assert.equal(host.state.trialBossHP,37200);
 const api={wait:actionWait,runtime:skillRuntime,reach:basicAttackInfo,basicTarget:autoBasicTarget};let wolf=false,logged=-10,start=Date.now();
 while(host.state.phase==='playing'&&Date.now()-start<180000){
  for(const c of clients){const g=structuredClone(c.state);g.players=g.players.map(q=>{const member=clients.find(x=>x.id===q.id);return {...structuredClone(member.state.players.find(p=>p.id===q.id)),profile:member.profile}});const p=g.players.find(p=>p.id===c.id);p.trialAI=true;const input=trialAiCommand(g,p,api);send(c,{type:'input',...input});}
  wolf||=host.state.enemies[0]?.fenrirForm==='wolf';if(host.state.time>=logged+10){logged=host.state.time;console.log(JSON.stringify({time:+logged.toFixed(1),boss:host.state.enemies[0]?.hp,links:host.state.linkCounts,roles:host.state.players.map(p=>[p.job,p.hp])}));}await sleep(150);
 }
 console.log(JSON.stringify({outcome:host.state.phase,seconds:host.state.time,wolf,links:host.state.linkCounts,fx:clients.map(c=>[c.job,[...c.fx],c.bad])}));
 assert.equal(host.state.phase,'won');assert(wolf);await until(()=>clients.every(c=>c.profile.clears.fenrir20===1));assert(clients.every(c=>c.profile.xp===fixtureProfiles[tokens[jobs.indexOf(c.job)]+':'+c.job].xp));assert(clients.every(c=>!c.profile.fenrirPactPending));assert(clients.every(c=>c.bad===0));assert(host.state.linkCounts?.waterFreeze||host.state.linkCounts?.waterConduct||host.state.linkCounts?.frostWolf||host.state.linkCounts?.huntArrow);
 send(host,{type:'restart'});await until(()=>host.state.partyLobby);send(host,{type:'configureParty',stage:'redsand',difficulty:'normal',sync:false});await until(()=>host.state.stage==='redsand'&&host.state.lobbyStatus.every(x=>x.allowed));
 for(const c of clients)c.s.terminate();child.kill('SIGTERM');await new Promise(r=>child.once('exit',r));const saved=JSON.parse(await readFile(file,'utf8'));assert(jobs.every((j,i)=>saved[tokens[i]+':'+j]?.clears.fenrir20===1));clients=[];await boot();for(let i=0;i<4;i++)clients.push(await connect(i,'redsand'));await until(()=>clients.every(c=>c.state.players.length===4&&c.state.lobbyStatus.every(x=>x.allowed)));assert(clients.every(c=>c.profile.clears.fenrir20===1&&c.state.players.find(p=>p.id===c.id).job===c.job));console.log('PASS: four clients cleared Stage 20, Stage 21 eligible and saved profiles restored after host restart.');
}finally{for(const c of clients)c.s.terminate();child?.kill('SIGTERM');await sleep(300);await rm(dir,{recursive:true,force:true});}
