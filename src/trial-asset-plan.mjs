// Only independent trial uses this plan. Other gameplay modes keep their
// original textures and can load the remaining catalog as needed.
const MENU=new Set(['floor-forest','forest-showcase-floor','forest-showcase-front']);
const COMMON=new Set(['ink-brush-digits','painted-gate','seal-gate-locked','seal-gate-open','painted-chest','royal-chest','world-ink-ground-v2','world-ink-attack-v2','ink-vfx','forest-showcase-effects','room-props-v1','actor-slime','actor-wolf','forest-showcase-mobs','mob-smooth-4']);
const ROLE_MOTION={warrior:0,mage:1,archer:1,fox:2,cat:2,flower:3,summoner:3};
const ROLE_FX={warrior:[14,33,39],mage:[15,22,23,40],archer:[16,24,30,34,41],fox:[17,21,25,31,32,42],cat:[18,26,36,37,43],flower:[19,27,38,44],summoner:[20,28,35,45],fenrir:[]};
export function trialAssetWanted(key,scope,job='warrior'){
 if(scope==='full')return true;if(MENU.has(key))return true;if(scope==='menu')return false;
 if(key.startsWith('rice'))return scope==='shop'?['riceTruck','riceNPC','riceRest','riceClosed','ricePhone','riceMenuSet','riceChase'].includes(key):['riceTruck','riceNPC','riceRoad'].includes(key);
 if(key==='painted-gate'||key==='ink-brush-digits')return true;
 if(key==='actor-'+job||key.startsWith('actor-'+job+'-')||key==='world-hero-'+job||key===job+'-smooth-motion'||key==='actor-motion-'+ROLE_MOTION[job])return true;
 if(job==='warrior'&&['forest-showcase-hero','warrior-skill-motion'].includes(key))return true;
 if(job==='water'&&key.startsWith('water-player-'))return true;
 if(job==='fenrir'&&key.startsWith('fenrir-player-'))return true;
 if(scope==='shop')return false;
 if(COMMON.has(key)||key==='mage-spirit-orb'||key.startsWith('blessing-')||key.startsWith('trap-')||key.startsWith('room-props'))return true;
 if(job==='summoner'&&(/^(actor-|world-mob-)summon/.test(key)||['actor-shadowbat','world-mob-shadowbat','mob-smooth-3'].includes(key)))return true;
 const fx=/^vfx-(\d+)$/.exec(key);if(fx){const n=Number(fx[1]);return n<=13||(ROLE_FX[job]||[]).includes(n);}
 return false;
}
export function trialAssetScope(state){return state?.riceShopPreview?'shop':state?.specialQuest?'rice':'full';}
// Capture the existing loader declarations rather than maintaining a duplicate
// asset/path manifest; texture keys and frame dimensions stay exactly the same.
export function collectTrialAssets(loader,declare){
 const methods=['image','spritesheet','bitmapFont'],originals=Object.fromEntries(methods.map(k=>[k,loader[k]])),catalog=[];
 for(const method of methods)loader[method]=function(...args){catalog.push({method,key:args[0],enqueue:()=>originals[method].apply(loader,args)});return loader;};
 try{declare();}finally{for(const method of methods)loader[method]=originals[method];}
 return catalog;
}
// Chapter VI assets are loaded for the selected arena only, rather than adding
// its complete 12 MB catalog to early-game startup. Keep shared boss effects.
const CH8_STAGE_ID=['lavavein','magnetcave','deepchasm','silknest'];
const CH7_STAGE_ID=['cloudroad','mirrorhall','clocktower','skytemple','skythrone'];
const CH6_STAGE_ID=['tidecoast','shipgrave','thundertrench','abysscity','seathrone'];
export const deferredChapterSixAsset=key=>typeof key==='string'&&(key.startsWith('chapter6-')||key.startsWith('chapter7-')||key.startsWith('chapter8-')||CH8_STAGE_ID.some(s=>key==='world-floor-'+s)||CH7_STAGE_ID.some(s=>key==='world-floor-'+s)||CH6_STAGE_ID.some(s=>key==='world-floor-'+s));
export function chapterSixAssetWanted(key,stage){const k=CH8_STAGE_ID.indexOf(stage);if(k>=0)return ['chapter8-parts','chapter8-effects','world-floor-'+stage].includes(key)||new RegExp('^chapter8-(?:boss|mobs|mob-attack)-'+(36+k)+'b?$').test(key);const j=CH7_STAGE_ID.indexOf(stage);if(j>=0)return (j>=2&&key==='chapter7-v3-parts')||key==='chapter7-boss-ink'||key==='world-floor-'+stage||new RegExp('^chapter7-(?:boss|mobs|mob-attack)-'+(31+j)+'[ab]?$').test(key);const i=CH6_STAGE_ID.indexOf(stage);if(i<0||!deferredChapterSixAsset(key))return false;return (['chapter6-leviathan-vfx','chapter6-leviathan-deep-vfx'].includes(key)&&stage==='seathrone')||(key==='chapter6-ritual-wave'&&stage==='abysscity')||key==='chapter6-boss-ink'||key==='world-floor-'+stage||new RegExp('^chapter6-(?:boss|mobs|mob-attack)-'+(26+i)+'[ab]?$').test(key);}

// Expanded early boss atlases are also lazy. One file per chosen stage.
const LEGACY_BOSS_MOTION=Object.freeze({forest:'boss-smooth-a0',marsh:'boss-smooth-a0',ruins:'boss-smooth-a0',temple:'boss-smooth-a1',shrine:'boss-smooth-a1',volcano:'boss-smooth-b0',castle:'boss-smooth-b0',moonprison:'boss-smooth-b1',frost:'boss-smooth-b1',astral:'boss-smooth-b2',bloom:'boss-smooth-c0',toxin:'boss-smooth-c0',pollen:'boss-smooth-c0',roots:'boss-smooth-c1',rose:'boss-smooth-c1'});
export const deferredBossMotionAsset=key=>typeof key==='string'&&key.startsWith('boss-smooth-');
export const bossMotionAssetWanted=(key,stage)=>LEGACY_BOSS_MOTION[stage]===key;
