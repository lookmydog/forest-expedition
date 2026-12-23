// Development sandbox only. This file is intentionally absent from the
// production story/menu/backup roster. No persistent save, stage or unlock.
import {createGame,addPlayer,freshProfile,sanitizeProfile,skillRuntime} from './engine.mjs';
import {FENRIR_JOB,fenrirReady,isFenrir} from './fenrir.mjs';
const target=(id,kind,x,y,hp,freeze=0)=>({id,kind,x,y,hp,maxHp:hp,cd:.75,slow:0,armor:0,frozen:freeze,pattern:0,phase2:false,dot:0,dotTick:0});
export function createFenrirLab(scenario='battle',profile=freshProfile()){
 const g=createGame('forest',false,true,()=>.01,{fenrirLab:true});
 g.wave=1;g.totalWaves=1;g.room={type:'normal',name:'銀狼訓練場',variant:0};g.walls=[];g.terrain=null;g.chest=null;g.graph=null;
 const p=addPlayer(g,'fenrir-lab',FENRIR_JOB,sanitizeProfile(profile,FENRIR_JOB));p.x=480;p.y=464;p.facing=-Math.PI/2;
 if(scenario==='dummy')g.enemies=[target('dummy1','sentry',480,360,2500,999),target('dummy2','sentry',610,330,2500,999),target('dummy3','sentry',350,340,2500,999)];
 else if(scenario==='boss')g.enemies=[target('boss-lab','boss',480,190,1250)];
 else if(scenario==='walls'){g.walls=[{x:400,y:235,w:160,h:96}];g.enemies=[target('wall-test','sentry',480,190,1600,999)];}
 else g.enemies=[target('lab-wolf','wolf',480,208,250),target('lab-slime','slime',310,265,170),target('lab-wolf2','wolf',660,270,250)];
 return {g,p,scenario};
}
export function fenrirActionReady(g,p,action){
 if(!g.fenrirLab||!isFenrir(p)||g.phase!=='playing'||p.hp<=0)return false;
 if(action==='potion')return p.potions>0&&p.hp<p.maxHp;
 if(action==='dash')return !p.dodge&&(p.cooldowns.dash||0)<=.001; // may cancel a pounce
 if(p.dodge||p.chargeMotion||p.cast||(p.cooldowns[action]||0)>.001)return false;
 if(action==='attack')return true;
 const index=action==='skill'?0:Number(action.slice(5)),r=skillRuntime(g,p,index);if(!r)return false;
 return index===3?fenrirReady(p):p.mp>=r.cost;
}
