import {moonKnight} from './moon-knight.mjs';
// Shared world-space presentation and encounter measurements for the Chapter III dragon.
// Wings are decorative; the attackable ground footprint remains smaller than the art.
export const ROSE_DRAGON=Object.freeze({width:210,height:188,body:48,hitAssist:38,range:285,minX:150,maxX:810,minY:205,maxY:568});
export const isRoseDragon=(stage,e)=>stage==='rose'&&e?.kind==='boss'&&!e.secretGuardian;
export const roseHitAssist=(stage,e)=>e?.fenrirBoss&&e.fenrirForm==='wolf'?32:isRoseDragon(stage,e)?ROSE_DRAGON.hitAssist:moonKnight(stage,e)&&e.moonKnightEnhanced?30:0;
export function roseMoveTarget(x,y){const d=ROSE_DRAGON;return {x:Math.max(d.minX,Math.min(d.maxX,x)),y:Math.max(d.minY,Math.min(d.maxY,y))};}
