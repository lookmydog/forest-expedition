// Stage 20 is a single boss arena, not a generic dungeon room. LAN has a separate progression-only route.
import {DIFFICULTY_IDS,DIFFICULTIES,difficultyId,difficultyKey,hasDifficultyClear,difficultyInfo} from './difficulty.mjs';
import {STORY_HP,STORY_DAMAGE} from './combat-balance.mjs';
export const FENRIR_STAGE=Object.freeze({id:'fenrir20',name:'孤狼雪境',boss:'孤狼・芬里爾',theme:'frost',level:60,description:'單人正式挑戰・無小怪・兩階段首領'});
export const FENRIR_STAGE_XP=600;
export const fenrirStageHP=(base,d)=>Math.round(base*STORY_HP[difficultyId(d)]);
export const fenrirStageDamage=d=>STORY_DAMAGE[difficultyId(d)];
export const fenrirStageXP=d=>Math.round(FENRIR_STAGE_XP*difficultyInfo(d).xp);
export function fenrirStageReason(profile,value='normal'){
 const d=difficultyId(value),i=DIFFICULTY_IDS.indexOf(d);
 if(hasDifficultyClear(profile,FENRIR_STAGE.id,d))return '';
 if(i>0&&!hasDifficultyClear(profile,FENRIR_STAGE.id,DIFFICULTY_IDS[i-1]))return '先通關孤狼雪境（'+DIFFICULTIES[DIFFICULTY_IDS[i-1]].name+'）';
 if(!hasDifficultyClear(profile,'permafrost',d))return '先通關永凍遺城（'+DIFFICULTIES[d].name+'）';
 return '';
}
export const isFenrirOfficial=g=>!!(g?.fenrirBossPreview&&g.fenrirOfficial===true&&!g.party&&!g.fenrirDevFixture&&!g.training&&!g.fenrirLab&&!g.iceMobPreview&&g.players?.length===1&&!g.players[0].trialAI);
export const fenrirClearKey=d=>difficultyKey(FENRIR_STAGE.id,d);
