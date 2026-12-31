// Separate trial-only image URLs. Halving each atlas cell preserves every frame
// index and animation duration; rendering still uses world-space sizes.
export function trialMobileAsset(url,frameConfig){
 if(typeof url!=='string'||!/^\/art\/(?:battle|fenrir-player|fenrir-boss)\/.+\.webp$/.test(url)||/\/rice-/.test(url))return {url,frameConfig};
 if(!frameConfig)return {url:url.replace('/art/','/mobile-art/'),frameConfig};
 const {frameWidth,frameHeight=frameWidth,margin=0,spacing=0}=frameConfig;
 if(![frameWidth,frameHeight,margin,spacing].every(n=>Number.isInteger(n)&&n%2===0))return {url,frameConfig};
 return {url:url.replace('/art/','/mobile-art/'),frameConfig:{...frameConfig,frameWidth:frameWidth/2,frameHeight:frameHeight/2,margin:margin/2,spacing:spacing/2}};
}
export function configureTrialMobileLoader(loader){
 const image=loader.image,sheet=loader.spritesheet;
 loader.image=function(key,url,...args){return image.call(this,key,trialMobileAsset(url).url,...args);};
 loader.spritesheet=function(key,url,config,...args){const a=trialMobileAsset(url,config);return sheet.call(this,key,a.url,a.frameConfig,...args);};
 return ()=>{loader.image=image;loader.spritesheet=sheet;};
}
