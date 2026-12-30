import {hasAnyClear} from './difficulty.mjs';

// A pact is claimed once, across the roster, only after a real chapter-four win.
export const FENRIR_VICTORY_DIALOGUE=Object.freeze([
 ['芬里爾','看來你擁有領導北方居民的能力……這片冰原不需要一位只懂征服的王，而需要一位能帶領他們走出寒冬的人。既然你證明了自己，我願與你同行。'],
 ['旅人','我不會要求你臣服。讓我們並肩前行，守護這片土地。']
]);
export const fenrirIsUnlocked=profiles=>Object.values(profiles||{}).some(p=>p?.fenrirUnlocked===true);
export const fenrirPactPending=profiles=>!fenrirIsUnlocked(profiles)&&Object.values(profiles||{}).some(p=>p?.fenrirPactPending===true);
export function fenrirPactEligible(game,profile){
 return !!game?.fenrirBossPreview&&game.phase==='won'&&!game.fenrirDevFixture&&
  !game.iceMobPreview&&!game.training&&!game.fenrirLab&&
  (!game.party||game.trialMode==='challenge')&&hasAnyClear(profile,'permafrost')&&
  game.players?.[0]?.hp>0;
}
export function beginFenrirPact(game,profile,roster){
 if(fenrirIsUnlocked(roster)||!fenrirPactEligible(game,profile))return null;
 return {...profile,fenrirPactPending:true};
}
export function completeFenrirPact(profile,roster){
 if(!fenrirPactPending(roster))return null;
 return {...profile,fenrirUnlocked:true,fenrirPactSeen:true,fenrirPactPending:false};
}
