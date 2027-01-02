import {isSuspendedJob} from './src/roster-availability.mjs';
import {createServer} from 'node:http';
import {createReadStream,readFileSync,writeFileSync,renameSync,existsSync,copyFileSync,constants} from 'node:fs';
import {stat} from 'node:fs/promises';
import {join,resolve,extname,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {randomUUID,randomBytes} from 'node:crypto';
import {WebSocketServer,WebSocket} from 'ws';
import {createGame,addPlayer,removePlayer,setInput,clearPlayerInput,step,changeLoadout,sanitizeProfile,stageAvailable,stages,configurePartyCombat,applyRuneMechanism,createLanFenrirLobby,startLanFenrir} from './src/engine.mjs';
import {FENRIR_STAGE} from './src/fenrir-stage20.mjs';
import {recommendedLevel,DIFFICULTY_IDS} from './src/difficulty.mjs';
import {LAN_PROTOCOL,RECONNECT_MS,partyPublicState,stateDelta,acceptInputSequence,validToken,isSameOrigin} from './src/party-transport.mjs';
const dist=fileURLToPath(new URL('./dist/',import.meta.url)),root=resolve(dist);
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript','.mjs':'text/javascript','.svg':'image/svg+xml','.json':'application/json','.webmanifest':'application/manifest+json','.css':'text/css','.png':'image/png','.webp':'image/webp'};
const server=createServer(async(req,res)=>{
 if(req.method!=='GET'&&req.method!=='HEAD'){res.writeHead(405);res.end();return}
 try{const path=decodeURIComponent(new URL(req.url,'http://localhost').pathname),filename=resolve(join(root,path==='/'?'index.html':path));if(!filename.startsWith(root+sep))throw Error();const info=await stat(filename);if(!info.isFile())throw Error();res.writeHead(200,{'Content-Type':mime[extname(filename)]||'application/octet-stream','Content-Length':info.size,'X-Content-Type-Options':'nosniff'});if(req.method==='HEAD')res.end();else createReadStream(filename).on('error',()=>res.destroy()).pipe(res);}catch{res.writeHead(404);res.end('Not found');}
});
const ws=new WebSocketServer({server,path:'/ws',maxPayload:8192,perMessageDeflate:false});
const jobs=['warrior','mage','archer','fox','cat','flower','summoner','fenrir','water'];
const roster=[...jobs,'lancer'];
const rooms=new Map(),profiles=new Map(),activeProfiles=new Set();
const savePath=process.env.LAN_PROFILE_PATH||fileURLToPath(new URL('./lan-profiles.json',import.meta.url));let dirty=false,saveBlocked=false;
try{const saved=JSON.parse(readFileSync(savePath,'utf8'));if(!saved||typeof saved!=='object'||Array.isArray(saved))throw Error('invalid profile file');for(const [key,value] of Object.entries(saved))if(/^[a-f0-9]{48}:[a-z]+$/.test(key)&&roster.includes(key.split(':')[1]))profiles.set(key,sanitizeProfile(value,key.split(':')[1]));const backup=savePath+'.before-combat2';if(!existsSync(backup))copyFileSync(savePath,backup,constants.COPYFILE_EXCL);}catch(e){if(e.code!=='ENOENT'){saveBlocked=true;console.warn('Unable to read or back up saved profiles, saving disabled:',e.message)}}
function cacheProfile(room,id){const u=room.users.get(id),p=room.game.players.find(x=>x.id===id);if(!u?.key||!p)return;const old=profiles.get(u.key);if(JSON.stringify(old)!==JSON.stringify(p.profile)){profiles.set(u.key,structuredClone(p.profile));dirty=true}}
function flush(){if(!dirty||saveBlocked)return false;try{writeFileSync(savePath+'.tmp',JSON.stringify(Object.fromEntries(profiles)),{mode:0o600});renameSync(savePath+'.tmp',savePath);dirty=false;return true;}catch(e){console.error('Unable to save progress:',e.message);return false}}
setInterval(flush,2000).unref();
process.on('SIGINT',()=>{for(const r of rooms.values())for(const id of r.users.keys())cacheProfile(r,id);flush();server.close();process.exit(0)});process.on('SIGTERM',()=>{for(const r of rooms.values())for(const id of r.users.keys())cacheProfile(r,id);flush();server.close();process.exit(0)});
const validStage=s=>s===FENRIR_STAGE.id||stages.some(q=>q.id===s),validDifficulty=d=>DIFFICULTY_IDS.includes(d);
const partyStage=g=>g.lanStageId||g.stage;
function makeParty(version,stage='forest',difficulty='normal',sync=false){
 const modern=version===LAN_PROTOCOL;
 const g=modern&&stage===FENRIR_STAGE.id?createLanFenrirLobby(difficulty):createGame(modern&&validStage(stage)?stage:'forest',false,modern,Math.random,modern?{party:true,partyKit:true,partyLinks:true,advanced:true,difficulty:validDifficulty(difficulty)?difficulty:'normal',graph:true,combatFocus:true}:{party:true});
 g.lanParty=modern;g.partyLobby=true;g.camp=modern;g.runId=randomUUID();g.protocol=version;g.sync=!!sync;return g;
}
function newRoom(host,version,m){const game=makeParty(version,m.stage,m.difficulty,m.sync);game.hostId=host;return {game,version,users:new Map(),host,autoStart:version===1&&m.lobby!==true?Date.now()+850:0,stateSeq:0,lastPhase:'playing',lastWave:0};}
let audioSerial=0,tickIndex=0;
function stampAudio(game){for(const f of game.fx||[])if(f.audioId==null)f.audioId=++audioSerial;}
const send=(s,msg)=>{if(s?.readyState===WebSocket.OPEN&&s.bufferedAmount<128*1024){s.send(JSON.stringify(msg));return true;}return false;};
const fail=(s,message)=>send(s,{type:'error',message});
const online=u=>u.s?.readyState===WebSocket.OPEN;
function stateTo(room,id,force=false){
 const u=room.users.get(id);if(!online(u))return;const g=room.game;
 if(room.version===1){send(u.s,{type:'state',state:g});return;}
 const p=g.players.find(q=>q.id===id);if(!p)return;
 const serialized=JSON.stringify(p.profile),changed=force||serialized!==u.sentProfile;
 const state=partyPublicState(g,id);state.hostId=room.host;state.lobbyStatus=[...room.users].map(([pid,member])=>{const q=g.players.find(p=>p.id===pid);return {id:pid,ready:!!member.ready,online:online(member),allowed:!!q&&stageAvailable(q.profile,partyStage(g),g.difficulty)}});
 const full=force||!u.prevState||Date.now()-(u.lastFull||0)>2000;
 const packet={type:full?'state':'delta',...(full?{state}:{patch:stateDelta(u.prevState,state),baseSeq:u.lastStateSeq}),seq:room.stateSeq,ackInput:u.lastInput||0,...(changed?{privateProfile:p.profile}:{}),...(!saveBlocked?{}:{saveBlocked:true})};
 if(send(u.s,packet)){u.prevState=structuredClone(state);u.lastStateSeq=room.stateSeq;if(full)u.lastFull=Date.now();if(changed)u.sentProfile=serialized;}
}
function broadcast(room,force=false){room.stateSeq++;for(const id of room.users.keys())stateTo(room,id,force);}
function moveHost(room){if(online(room.users.get(room.host)||{}))return;const next=[...room.users].find(([,u])=>online(u));if(next){room.host=next[0];room.game.hostId=room.host;}}
function remove(room,code,id){cacheProfile(room,id);const u=room.users.get(id);if(u?.key)activeProfiles.delete(u.key);removePlayer(room.game,id);room.users.delete(id);if(!room.users.size){rooms.delete(code);flush();}else{moveHost(room);broadcast(room,true);}}
function rebuild(room,stage=partyStage(room.game),difficulty=room.game.difficulty,sync=room.game.sync){const old=room.game;room.game=makeParty(room.version,stage,difficulty,sync);room.game.hostId=room.host;room.autoStart=0;for(const [id,u] of room.users){const p=old.players.find(p=>p.id===id);const q=addPlayer(room.game,id,u.job,p?.profile);q.disconnected=!online(u);u.ready=false;u.sentProfile='';}broadcast(room,true);}
const configCommands=new Set(['equip','upgrade','forge','salvage','salvageBatch','gearLock','gearFavorite','specialty','cardEquip','cardRemove','cardUpgrade','classLoadout','classUpgrade','classSkillReset','warriorLoadout','warriorUpgrade','warriorSkillReset','talent','talentReset','evolution','craftRelic','claimReservedRelic','craftMixedSet','reforgeSpecial','claimDungeonTreasure','unlockVariant','switchVariant','setVariant','elementRuneClaim','elementRuneSocket','elementRuneRemove']);
const legacyCommands=new Set(['equip','upgrade','forge','salvage','salvageBatch','gearLock','gearFavorite','specialty','cardEquip','cardRemove','cardUpgrade']);
ws.on('connection',(s,req)=>{
 if(!isSameOrigin(req)){s.close(1008,'Origin denied');return;}
 let id=randomUUID().slice(0,12),room,code,job,count=0,last=Date.now(),explicit=false;
 s.on('error',()=>{});s.alive=true;s.on('pong',()=>{s.alive=true;});
 s.on('message',buf=>{
  const now=Date.now();if(now-last>1000){last=now;count=0}if(++count>100){s.close(1008);return;}
  let m;try{m=JSON.parse(buf.toString())}catch{return}if(!m||typeof m!=='object'||Array.isArray(m))return;
  if(m.type==='join'){
   if(room)return;const version=m.protocol===LAN_PROTOCOL?LAN_PROTOCOL:m.protocol===undefined?1:0;if(!version)return fail(s,'遊戲版本不相容，請重新整理。');
   if(isSuspendedJob(m.job))return fail(s,'長槍手暫時停止開放，請選擇其他職業。');if(version===LAN_PROTOCOL&&!jobs.includes(m.job))return fail(s,'未知或未開放職業。');
   code=typeof m.room==='string'?m.room.trim().toUpperCase():'';if(!/^[A-Z0-9]{3,12}$/.test(code))return fail(s,'房間碼需為 3～12 位英文字母或數字');
   job=(version===LAN_PROTOCOL?jobs:jobs.filter(j=>j!=='fenrir'&&j!=='water')).includes(m.job)?m.job:'warrior';if(version===LAN_PROTOCOL&&!validToken(m.token))return fail(s,'本機身份無效，請重新整理。');
   const key=validToken(m.token)?m.token+':'+job:null;
   if(rooms.has(code)&&rooms.get(code).version!==version)return fail(s,'房間使用不同版本，請重新整理或使用另一房間碼。');
   if(version===LAN_PROTOCOL&&typeof m.resume==='string'){
    const r=rooms.get(code),entry=r&&[...r.users].find(([,u])=>u.key===key&&u.resume===m.resume&&!online(u)&&u.until>=now);
    if(!entry)return fail(s,'重連逾時或身份不符，請返回集結。');
    [id]=entry;const u=entry[1];room=r;u.s=s;u.until=0;u.sentProfile='';u.prevState=null;const p=r.game.players.find(p=>p.id===id);if(p)p.disconnected=false;clearPlayerInput(r.game,id);send(s,{type:'joined',id,room:code,resume:u.resume,resumed:true,ackInput:u.lastInput||0});broadcast(r,true);return;
   }
   if(activeProfiles.has(key))return fail(s,'同一角色已在房間中，請先離開原連線。');
   if(!rooms.has(code)){if(rooms.size>=100)return fail(s,'房間數已滿');rooms.set(code,newRoom(id,version,m));}
   const r=rooms.get(code);if(!r.game.partyLobby&&(r.game.phase==='playing'||r.game.phase==='passage'||r.game.phase==='explore'))return fail(s,'本次遠征已開始，請等隊伍結算後再加入。');if(r.users.size>=4)return fail(s,'房間已滿（最多 4 人）');
   room=r;if(key)activeProfiles.add(key);const u={s,job,key,ready:false,resume:randomBytes(24).toString('hex'),until:0,lastInput:0,sentProfile:''};r.users.set(id,u);addPlayer(r.game,id,job,key?profiles.get(key):undefined);send(s,{type:'joined',id,room:code,...(version===LAN_PROTOCOL?{resume:u.resume,ackInput:0}:{})});broadcast(r,true);return;
  }
  if(!room)return;const u=room.users.get(id);if(!u||u.s!==s)return;
  const g=room.game,modern=room.version===LAN_PROTOCOL;
  if(m.type==='leaveParty'&&modern){explicit=true;remove(room,code,id);room=null;s.close();return;}
  if(modern&&m.type==='resync'){stateTo(room,id,true);return;}if(modern&&m.runId!==g.runId)return;
  if(m.type==='input'&&(!g.partyLobby||room.autoStart)){if(modern&&!acceptInputSequence(u,m.inputSeq))return;setInput(g,id,m);}
  if(modern&&m.type==='ready'&&g.partyLobby&&typeof m.value==='boolean'){u.ready=m.value;broadcast(room);return;}
  if(modern&&m.type==='configureParty'&&g.partyLobby&&room.host===id){
   if(!validStage(m.stage)||!validDifficulty(m.difficulty)||typeof m.sync!=='boolean')return fail(s,'無效關卡或難度');rebuild(room,m.stage,m.difficulty,m.sync);return;}
  if(m.type==='startParty'&&room.host===id&&g.partyLobby){
   if(modern){if(saveBlocked)return fail(s,'主機存檔讀取失敗，需先修復或更換備份。');if([...room.users.values()].some(x=>!online(x)||!x.ready))return fail(s,'請先等待全隊準備完成。');if(g.players.some(p=>!stageAvailable(p.profile,partyStage(g),g.difficulty)))return fail(s,'隊友尚未解鎖此關或難度。');const stage=g.lanFenrir?FENRIR_STAGE:stages.find(q=>q.id===g.stage);configurePartyCombat(g,g.sync?recommendedLevel(stage,g.difficulty)+5:60);if(g.lanFenrir&&!startLanFenrir(g))return fail(s,'芬里爾隊伍尚未就緒。');}
   g.partyLobby=false;g.camp=false;room.autoStart=0;broadcast(room,true);return;
  }
  if((modern?configCommands:legacyCommands).has(m.type)){
   if(modern&&!g.partyLobby)return fail(s,'只可在集結整備時更換技能及裝備。');
   if(changeLoadout(g,id,m)){u.ready=false;cacheProfile(room,id);broadcast(room,true);}else if(modern)fail(s,'不符合修改條件。');return;
  }
  if(modern&&m.type==='runeAction'){if(applyRuneMechanism(g,id,m.scope,m.action))broadcast(room);else fail(s,'機關尚未就緒或隊友正在操作。');return;}
  if(modern&&m.type==='retreat'&&room.host===id&&['passage','explore'].includes(g.phase)){g.phase='retreated';for(const id of room.users.keys())cacheProfile(room,id);flush();broadcast(room,true);return;}
  if(m.type==='restart'&&id===room.host&&['won','lost','retreated'].includes(g.phase)){for(const uid of room.users.keys())cacheProfile(room,uid);flush();rebuild(room);}
 });
 s.on('close',()=>{
  if(!room||explicit)return;const u=room.users.get(id);if(!u||u.s!==s)return;
  if(room.version===LAN_PROTOCOL&&!room.game.partyLobby&&['playing','passage','explore'].includes(room.game.phase)){cacheProfile(room,id);u.s=null;u.until=Date.now()+RECONNECT_MS;u.ready=false;const p=room.game.players.find(p=>p.id===id);if(p)p.disconnected=true;clearPlayerInput(room.game,id);moveHost(room);broadcast(room,true);}
  else remove(room,code,id);
 });
});
let prev=performance.now(),acc=0;
setInterval(()=>{const now=performance.now();acc=Math.min(.15,acc+Math.max(0,(now-prev)/1000));prev=now;
 while(acc>=.05-1e-8){acc-=.05;for(const [code,room] of rooms){for(const [id,u] of room.users)if(u.until&&Date.now()>u.until)remove(room,code,id);if(!room.users.size)continue;
  if(room.autoStart&&Date.now()>=room.autoStart){room.game.partyLobby=false;room.autoStart=0;}
  step(room.game,.05);stampAudio(room.game);if(room.game.phase!==room.lastPhase||room.game.wave!==room.lastWave){for(const id of room.users.keys())cacheProfile(room,id);if(['won','lost','retreated','passage'].includes(room.game.phase))flush();room.lastPhase=room.game.phase;room.lastWave=room.game.wave;if(room.version===LAN_PROTOCOL)broadcast(room);}
 }}
 tickIndex++;for(const room of rooms.values()){if(tickIndex%20===0)for(const id of room.users.keys())cacheProfile(room,id);if(room.version===1||tickIndex%2===0)broadcast(room);}
},50).unref();
setInterval(()=>{for(const s of ws.clients){if(!s.alive){s.terminate();continue;}s.alive=false;s.ping();}},30000).unref();
const port=Number(process.env.PORT||8787),host=process.env.HOST||'0.0.0.0';
server.listen(port,host,()=>console.log('ARPG MVP2 listening on '+host+':'+server.address().port));
