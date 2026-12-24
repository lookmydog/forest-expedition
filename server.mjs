import {isSuspendedJob} from './src/roster-availability.mjs';
import {createServer} from 'node:http';
import {createReadStream,readFileSync,writeFileSync,renameSync} from 'node:fs';
import {stat} from 'node:fs/promises';
import {join,resolve,extname,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {randomUUID} from 'node:crypto';
import {WebSocketServer,WebSocket} from 'ws';
import {createGame,addPlayer,removePlayer,setInput,step,changeLoadout,sanitizeProfile} from './src/engine.mjs';
const dist=fileURLToPath(new URL('./dist/',import.meta.url)),root=resolve(dist);
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript','.mjs':'text/javascript','.svg':'image/svg+xml','.json':'application/json','.webmanifest':'application/manifest+json','.css':'text/css','.png':'image/png','.webp':'image/webp'};
const server=createServer(async(req,res)=>{
 if(req.method!=='GET'&&req.method!=='HEAD'){res.writeHead(405);res.end();return}
 try{
 const path=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
 const filename=resolve(join(root,path==='/'?'index.html':path));
 if(!filename.startsWith(root+sep))throw Error();
 const info=await stat(filename);if(!info.isFile())throw Error();
 res.writeHead(200,{'Content-Type':mime[extname(filename)]||'application/octet-stream','Content-Length':info.size,'X-Content-Type-Options':'nosniff'});
 if(req.method==='HEAD')res.end();else createReadStream(filename).on('error',()=>res.destroy()).pipe(res);
 }catch{res.writeHead(404);res.end('Not found');}
});
const ws=new WebSocketServer({server,path:'/ws',maxPayload:8192,perMessageDeflate:false});
const makeParty=()=>createGame('forest',false,false,Math.random,{party:true});
function newRoom(host,lobby=true){const game=makeParty();game.partyLobby=true;game.hostId=host;return {game,users:new Map(),host,autoStart:lobby?0:Date.now()+850};}
const rooms=new Map(),profiles=new Map(),activeProfiles=new Set();
const savePath=process.env.LAN_PROFILE_PATH||fileURLToPath(new URL('./lan-profiles.json',import.meta.url));let dirty=false;
try{const saved=JSON.parse(readFileSync(savePath,'utf8'));for(const [key,value] of Object.entries(saved))if(/^[a-f0-9]{48}:(warrior|mage|archer|fox|cat|flower|summoner|lancer)$/.test(key))profiles.set(key,sanitizeProfile(value));}catch(e){if(e.code!=='ENOENT')console.warn('Unable to read saved profiles:',e.message);}
function cacheProfile(room,id){const u=room.users.get(id),p=room.game.players.find(x=>x.id===id);if(!u?.key||!p)return;const old=profiles.get(u.key);if(JSON.stringify(old)!==JSON.stringify(p.profile)){profiles.set(u.key,structuredClone(p.profile));dirty=true}}
function flush(){if(!dirty)return;try{writeFileSync(savePath+'.tmp',JSON.stringify(Object.fromEntries(profiles)),{mode:0o600});renameSync(savePath+'.tmp',savePath);dirty=false}catch(e){console.error('Unable to save progress:',e.message)}}
setInterval(flush,2000).unref();
process.on('SIGINT',()=>{flush();server.close();process.exit(0)});process.on('SIGTERM',()=>{flush();server.close();process.exit(0)});
let audioSerial=0;
function stampAudio(game){for(const f of game.fx||[])if(f.audioId==null)f.audioId=++audioSerial;}
const send=(s,msg)=>{if(s.readyState===WebSocket.OPEN&&s.bufferedAmount<128*1024)s.send(JSON.stringify(msg))};
const fail=(s,message)=>send(s,{type:'error',message});
ws.on('connection',s=>{
 const id=randomUUID().slice(0,12);let room,code,job,count=0,last=Date.now();
 s.on('error',()=>{});
 s.on('message',buf=>{
  const now=Date.now();if(now-last>1000){last=now;count=0}if(++count>100){s.close(1008);return}
  let m;try{m=JSON.parse(buf.toString())}catch{return}
  if(!m||typeof m!=='object')return;
  if(m.type==='join'){
   if(room)return;
   if(isSuspendedJob(m.job))return fail(s,'長槍手暫時停止開放，請選擇其他職業。');
   code=typeof m.room==='string'?m.room.trim().toUpperCase():'';
   if(!/^[A-Z0-9]{3,12}$/.test(code))return fail(s,'房間碼需為 3～12 位英文字母或數字');
   if(!rooms.has(code)){if(rooms.size>=100)return fail(s,'房間數已滿');rooms.set(code,newRoom(id,m.lobby===true))}
   const r=rooms.get(code);if(r.game.phase==='playing'&&!r.game.partyLobby)return fail(s,'本次遠征已開始，請等隊伍結算後再加入。');if(r.users.size>=4)return fail(s,'房間已滿（最多 4 人）');
   job=['warrior','mage','archer','fox','cat','flower','summoner','lancer'].includes(m.job)?m.job:'warrior';
   const key=typeof m.token==='string'&&/^[a-f0-9]{48}$/.test(m.token)?m.token+':'+job:null;
   if(key&&activeProfiles.has(key))return fail(s,'同一角色已在房間中，請先離開原連線。');
   room=r;if(key)activeProfiles.add(key);room.users.set(id,{s,job,key});addPlayer(room.game,id,job,key?profiles.get(key):undefined);send(s,{type:'joined',id,room:code});send(s,{type:'state',state:room.game});
  }
  if(!room)return;
  if(m.type==='input'&&(!room.game.partyLobby||room.autoStart))setInput(room.game,id,m);
  if(m.type==='startParty'&&room.host===id&&room.game.partyLobby){room.game.partyLobby=false;room.autoStart=0;}
  if(['equip','upgrade','forge','salvage','salvageBatch','gearLock','gearFavorite','specialty','cardEquip','cardRemove','cardUpgrade'].includes(m.type)){changeLoadout(room.game,id,m);cacheProfile(room,id);}
  if(m.type==='restart'&&id===room.host&&room.game.phase!=='playing'){const old=room.game;room.game=makeParty();room.game.partyLobby=true;room.game.hostId=room.host;room.autoStart=0;for(const [uid,u] of room.users)addPlayer(room.game,uid,u.job,old.players.find(p=>p.id===uid)?.profile)}
 });
 s.on('close',()=>{
  if(!room)return;cacheProfile(room,id);const key=room.users.get(id)?.key;if(key)activeProfiles.delete(key);removePlayer(room.game,id);room.users.delete(id);
  if(!room.users.size)rooms.delete(code);else if(room.host===id){room.host=room.users.keys().next().value;room.game.hostId=room.host;}
 });
});
let prev=performance.now();
setInterval(()=>{const now=performance.now(),dt=(now-prev)/1000;prev=now;
 for(const room of rooms.values()){
  if(room.autoStart&&Date.now()>=room.autoStart){room.game.partyLobby=false;room.autoStart=0;}step(room.game,dt);stampAudio(room.game);for(const [uid,{s}] of room.users){cacheProfile(room,uid);send(s,{type:'state',state:room.game})}
 }
},50).unref();
const port=Number(process.env.PORT||8787),host=process.env.HOST||'0.0.0.0';
server.listen(port,host,()=>console.log('ARPG MVP2 listening on '+host+':'+server.address().port));

