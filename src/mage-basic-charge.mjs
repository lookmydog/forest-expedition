// A utility release still fires the ordinary spirit bolt. These bounded
// resources are independent of skill ranks, gear and skill combinations.
import {balanced,refundMp} from './combat-balance.mjs';
export const MAGE_CHARGE=Object.freeze({firstMp:6,secondMp:8,cooldown:4,wardSeconds:2,wardFactor:.85});
export const mageChargeReady=(p,now)=>p.job==='mage'&&p.hp>0&&!p.disconnected&&!(p.mageChargeReadyAt>now);
export function releaseMageCharge(p,tier,now){
 if(!mageChargeReady(p,now)||![1,2].includes(tier))return null;
 p.mageChargeReadyAt=now+MAGE_CHARGE.cooldown;
 const before=p.mp;refundMp(p,tier===2?MAGE_CHARGE.secondMp:MAGE_CHARGE.firstMp);
 if(tier===2)p.mageWardUntil=now+MAGE_CHARGE.wardSeconds;
 return {mp:p.mp-before,ward:tier===2};
}
export const mageWardActive=(p,now)=>p.job==='mage'&&p.hp>0&&!p.disconnected&&p.mageWardUntil>now&&!(p.shield>0&&(!balanced(p)||!p.shieldRecovery));
export function mageWardFactor(p,now,defense){
 if(!mageWardActive(p,now)||!(defense>0))return 1;
 // Never exceed the ordinary passive defense cap or worsen existing armor.
 return balanced(p)?Math.min(1,Math.max(.50,defense*MAGE_CHARGE.wardFactor)/defense):MAGE_CHARGE.wardFactor;
}
