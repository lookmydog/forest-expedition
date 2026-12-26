// Actual loopback WebSocket transport sample (not physical Wi-Fi or iPhone).
import fs from 'node:fs/promises';import {spawn} from 'node:child_process';import {tmpdir} from 'node:os';import {join} from 'node:path';import WebSocket from 'ws';
const sleep=ms=>new Promise(r=>setTimeout(r,ms)),dir=await fs.mkdtemp(join(tmpdir(),'forest-ws-probe-')),p=spawn(process.execPath,['server.mjs'],{env:{...process.env,PORT:'0',HOST:'127.0.0.1',LAN_PROFILE_PATH:join(dir,'profiles.json')},stdio:['ignore','pipe','pipe']});let str='',clients=[];p.stdout.on('data',x=>str+=x);
try{
 for(let i=0;i<100&&!/listening/.test(str);i++)await sleep(50);const port=Number(str.match(/:(\d+)\s*$/)[1]);
 for(const [i,job] of ['warrior','mage','archer','flower'].entries()){
 const ws=new WebSocket('ws://127.0.0.1:'+port+'/ws'),c={ws,bytes:0,frames:0,seq:0,state:null,id:null};ws.on('message',b=>{const m=JSON.parse(b);if(m.type==='joined')c.id=m.id;if(m.type==='state'||m.type==='delta'){c.state=m.type==='state'?m.state:{...c.state,...m.patch};c.bytes+=b.length;c.frames++}});while(ws.readyState!==WebSocket.OPEN)await sleep(25);ws.send(JSON.stringify({type:'join',protocol:2,room:'THROUGHPUT',job,token:String(i+1).repeat(48),stage:'forest',difficulty:'normal',sync:true}));while(!c.id||!c.state)await sleep(25);clients.push(c);}
 const send=(c,msg)=>c.ws.send(JSON.stringify({...msg,runId:c.state.runId}));
 for(const c of clients)send(c,{type:'ready',value:true});await sleep(150);send(clients[0],{type:'startParty'});while(!clients[0].state.wave)await sleep(25);await sleep(250);for(const c of clients){c.bytes=c.frames=0;}
 const start=performance.now(),rtts=[],ticks=Math.round(Number(process.argv[2]||10)*20);
 for(let i=0;i<ticks;i++){for(const c of clients){const e=c.state.enemies.find(e=>e.hp>0);if(e)send(c,{type:'input',inputSeq:++c.seq,action:i%20===0?'skill':i%10===0?'attack':undefined,dx:i%25<12?.35:-.35,dy:0,aimX:e.x,aimY:e.y});if(i%50===0){const at=performance.now();c.ws.once('pong',()=>rtts.push(performance.now()-at));c.ws.ping();}}await sleep(50);}
 const seconds=(performance.now()-start)/1000;rtts.sort((a,b)=>a-b);console.log(JSON.stringify({duration:seconds,clients:clients.map(c=>({KiBps:c.bytes/1024/seconds,snapshotsPerSec:c.frames/seconds})),rttMedianMs:rtts[Math.floor(rtts.length/2)],rttP95Ms:rtts[Math.min(rtts.length-1,Math.floor(rtts.length*.95))],host:'loopback in cloud test computer, not real wifi'}));
}finally{for(const c of clients)c.ws.terminate();p.kill();await sleep(100);await fs.rm(dir,{recursive:true,force:true});}
