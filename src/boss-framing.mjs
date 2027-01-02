import {WORLD_MOB_ORIGIN_Y,WORLD_MOB_FOOT_OFFSET,worldBossSize,worldBossBaseSize,worldInkStage} from './world-ink.mjs';
import {isRoseDragon,ROSE_DRAGON} from './rose-dragon.mjs';
// Measured minimum alpha-visible top across every pose of the V3 atlas.
// Values conservatively rounded DOWN; proportions refer to the texture cell.
// Account separately for the HP bar anchor. No change to hitbox or movement.
export const BOSS_ATLAS_TOP=Object.freeze({forest:.210,marsh:.137,ruins:.187,temple:.215,shrine:.137,volcano:.240,castle:.227,moonprison:.130,frost:.296,astral:.137,bloom:.208,toxin:.240,pollen:.227,roots:.230,rose:.187,frostwood:.02,glacier:.02,blizzard:.02,permafrost:.02,redsand:.02,quicksand:.02,suntemple:.02,goldentomb:.02,suncrown:.02,tidecoast:.02,shipgrave:.02,thundertrench:.02,abysscity:.02,seathrone:.02,cloudroad:.02,mirrorhall:.02,clocktower:.02,skytemple:.02,skythrone:.02,lavavein:.02,magnetcave:.02,deepchasm:.02,silknest:.02});
export const BOSS_ENTRY_TOP_MARGIN=22;
export function bossEntryTop(stage,e){
 if(e?.kind!=='boss')return 38;
 if(!worldInkStage(stage)||!Object.hasOwn(BOSS_ATLAS_TOP,stage)||e.secretGuardian||e.objectiveKind||e.ritualAnchor)return 108;
 const size=worldBossBaseSize(stage,e),visualTop=size*(WORLD_MOB_ORIGIN_Y-BOSS_ATLAS_TOP[stage])-WORLD_MOB_FOOT_OFFSET;
 // Sprite and its HP bar both need real space inside the unchanged camera.
 return Math.ceil(Math.max(visualTop,size*.74)+BOSS_ENTRY_TOP_MARGIN);
}
export function bossEntryBounds(stage,e){
 const dragon=isRoseDragon(stage,e);
 return {minX:dragon?ROSE_DRAGON.minX:38,maxX:dragon?ROSE_DRAGON.maxX:922,minY:Math.max(dragon?ROSE_DRAGON.minY:38,bossEntryTop(stage,e)),maxY:dragon?ROSE_DRAGON.maxY:602};
}

// Portrait camera keeps its fixed 480×640 world view. When the player and an
// oversized boss both fit, pan just enough to show the full sprite rather than
// zooming the battle. When they do not fit, retain the normal player camera.
export function bossCameraCenter(player,boss,stage,width=480){
 const half=width/2,clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
 const usual=clamp(player?.x??480,half,960-half);
 if(!player||!boss||boss.hp<=0||boss.secretGuardian||!worldInkStage(stage)||width>=960)return usual;
 const edge=worldBossSize(stage,boss)*.46+9,playerPad=28;
 const lo=Math.max(half,boss.x+edge-half,player.x+playerPad-half),hi=Math.min(960-half,boss.x-edge+half,player.x-playerPad+half);
 return lo<=hi?clamp(usual,lo,hi):usual;
}
