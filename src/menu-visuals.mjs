// Menu cards and selected-stage previews must use the same existing art.
// Chapter IV onward uses the world-floor assets (not the legacy floor files).
import {CHAPTER_FOUR_IDS} from './chapter-four.mjs';
import {CHAPTER_ELEMENT_IDS} from './chapter-five.mjs';
import {FENRIR_STAGE} from './fenrir-stage20.mjs';
const worldFloors = new Set([...CHAPTER_FOUR_IDS,...CHAPTER_ELEMENT_IDS]);
export const expeditionStageCount = stages => new Set([...stages.map(s=>s.id),FENRIR_STAGE.id]).size;
export function stagePreviewArt(stage){
 const prefix=worldFloors.has(stage.id)?'world-floor-':'floor-';
 return '/art/battle/'+prefix+stage.theme+'.webp';
}
export const partyRoleArt = job => '/art/battle/'+(job==='water'?'water-icon':job)+'.webp';
export const dialogueRoleArt = job => ['water','fenrir'].includes(job)?'/art/battle/'+job+'-portrait.webp':partyRoleArt(job);
