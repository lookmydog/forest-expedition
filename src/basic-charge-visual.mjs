import {waterHandAnchor} from './water-visual.mjs';
import {rangedFxLoop} from './ranged-smooth-vfx.mjs';
// Render-only geometry. The authoritative simulation owns elapsed time and
// charge tier; these halos and symbols are status cues, never hitbox outlines.
import {basicChargeJob} from './archer-basic-charge.mjs';
import {chargeTier} from './warrior-basic-charge.mjs';
const colors=Object.freeze({
 water:Object.freeze({first:0x75d4e9,second:0xb4f9f9,firstCore:0xc1f6ff,secondCore:0xffffff,firstArt:"mageMagmaSigilA",secondArt:"mageWardA",ground:"mageWardB",kind:"spirit"}),
 fenrir:Object.freeze({first:0xa7dfff,second:0xf2c78e,firstCore:0xe5f8ff,secondCore:0xffeed1,firstArt:'warriorWaveSilverA',secondArt:'warriorWaveGoldA',ground:'warriorRallyA',kind:'blade'}),
 flower:Object.freeze({first:0xa8edbd,second:0xf8d39b,firstCore:0xe8ffe8,secondCore:0xfff0cf,firstArt:'flowerChargePearlA',secondArt:'flowerChargeGoldA',ground:'flowerChargePetalsA',kind:'spirit'}),
 cat:Object.freeze({first:0xbad9ff,second:0xd4a9fb,firstCore:0xe5f6ff,secondCore:0xffebc2,firstArt:'catChargeFocusA',secondArt:'catChargeFullA',ground:'catChargeFocusA',kind:'moon'}),
 mage:Object.freeze({first:0x7fd8ef,second:0xf8d68e,firstCore:0xd7f9ff,secondCore:0xfff4c5,firstArt:'mageMagmaSigilA',secondArt:'mageWardA',ground:'mageWardB',kind:'spirit'}),
 warrior:Object.freeze({first:0xb8e7f3,second:0xffce73,firstCore:0xf4fdff,secondCore:0xfff1bd,firstArt:'warriorWaveSilverA',secondArt:'warriorWaveGoldA',ground:'warriorRallyA',kind:'blade'}),
 archer:Object.freeze({first:0xffcb79,second:0x83efd6,firstCore:0xfff2bd,secondCore:0xe0ffed,firstArt:'archerChargeSnipeA',secondArt:'archerChargePierceA',ground:'eagleFocusA',kind:'feather'}),
 fox:Object.freeze({first:0xe4a3f6,second:0xffbd89,firstCore:0xffe3fa,secondCore:0xffe6bc,firstArt:'foxSoulPearlA',secondArt:'foxShadowHitA',ground:'foxBindV2A',kind:'spirit'}),
 summoner:Object.freeze({first:0xd8a3f9,second:0x9aeccf,firstCore:0xf3ddff,secondCore:0xffedbc,firstArt:'foxSoulPearlA',secondArt:'dreamMarkA',ground:'dreamResonanceA',kind:'spirit'})
});
const clamp=n=>Math.max(0,Math.min(1,n));
export const basicChargePalette=job=>colors[job]||null;
export function basicChargeVisual(player,time,readyEvent=null,quiet=false,cheap=false){
 if(!player||player.hp<=0||player.disconnected||player.dodge||player.cast||player.chargeMotion||!basicChargeJob(player.job)||!player.basicCharge||player.basicCharge.release)return null;
 const raw=Number(player.basicCharge.elapsed);if(!Number.isFinite(raw)||raw<0)return null;
 const elapsed=Math.min(2,raw),tier=chargeTier(elapsed),p=basicChargePalette(player.job),second=tier===2;
 const wolf=player.job==='fenrir'&&player.fenrirForm>0;const facing=Number.isFinite(player.facing)?player.facing:0,sign=Math.cos(facing)<-.15?-1:1;
 // All hero sheets flip horizontally. Keep the focus just beyond the hand,
 // instead of masking the face while the player points north or south.
 const x=player.x,y=player.y,water=player.job==='water'?waterHandAnchor(x,y,facing,tier,true):null,focusX=water?.x??(x+sign*(wolf?30:p.kind==='blade'?-22:p.kind==='spirit'||p.kind==='moon'?25:33)),focusY=water?.y??(y-(wolf?21:p.kind==='blade'?37:p.kind==='spirit'||p.kind==='moon'?17:24)+Math.sin(facing)*3);
 const weaponAngle=p.kind==='blade'?Math.atan2(-.82,-sign*.70):facing;
 const progress=clamp(tier===2?1:tier===1?elapsed-1:elapsed),energy=clamp(elapsed/2);
 const t=quiet?0:(Number.isFinite(time)?time:0)*.001;
 const pulse=readyEvent&&readyEvent.kind==='basicChargeReady'&&readyEvent.tier===tier&&tier>0&&readyEvent.ttl>0?clamp(readyEvent.ttl/(readyEvent.visualDuration||.28)):0;
 const color=second?p.second:p.first,core=second?p.secondCore:p.firstCore;
 const count=cheap?6:9,particles=[];
 for(let i=0;i<count;i++){
  const travel=quiet?(.22+i/count*.56):(t*(.94+energy*.35)+i/count)%1,angle=quiet?i*Math.PI*2/count:t*(second?3.9:3.1)+i*2.39996;
  const r=(26+energy*14)*(1-travel)+6,xx=focusX+Math.cos(angle)*r,yy=focusY+Math.sin(angle)*r*.78;
  particles.push({x:xx,y:yy,dx:Math.cos(angle),dy:Math.sin(angle)*.78,size:(2.8+energy*1.7)*(.65+.35*travel),alpha:quiet?.76:.52+.46*Math.sin(Math.PI*travel)});
 }
 return {job:player.job,wolf,x,y,focusX,focusY,facing,weaponAngle,sign,tier,elapsed,progress,energy,pulse,color,core,first:p.first,second:p.second,ground:rangedFxLoop(player.job,p.ground,time,quiet,960)||p.ground,art:rangedFxLoop(player.job,second?p.secondArt:p.firstArt,time,quiet,544)||(player.job==='cat'?(second?'catChargeFull':'catChargeFocus')+'ABCD'[quiet?1:Math.floor(t*5)%4]:player.job==='flower'?(second?'flowerChargeGold':'flowerChargePearl')+'ABCD'[quiet?1:Math.floor(t*5)%4]:(second?p.secondArt:p.firstArt)),kind:p.kind,particles,haloWidth:(wolf?90:67)+14*energy,haloHeight:(wolf?30:25)+5*energy,focusSize:27+12*energy};
}
