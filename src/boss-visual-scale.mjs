import {BOSS_SILHOUETTE_SCALE} from './boss-silhouette-data.mjs';
// Cell dimensions are not the visible body dimensions. Keep the opacity-
// weighted body scale anchored to that Boss's idle form. A 5% tolerance
// leaves natural change in stance; the compensation is strictly uniform.
export function bossSilhouetteScale(key,frame) {
 const v=BOSS_SILHOUETTE_SCALE[key]?.[Number(frame)];
 if(!Number.isFinite(v)||v<=0)return 1;
 return Math.max(.5,Math.min(2.4,v>1.03?v*.97:v<.97?v*1.03:1));
}
