export const CONTROL_KEY='forest-control-settings-v1';
export function normalizeControls(value){
 return {attackMode:value?.attackMode==='direction'?'direction':'auto',joystick:value?.joystick==='fixed'?'fixed':'floating',autoAttack:value?.autoAttack===true};
}
export function readControls(storage){try{return normalizeControls(JSON.parse(storage.getItem(CONTROL_KEY)||'null'));}catch{return normalizeControls(null)}}
export function saveControls(storage,value){const prefs=normalizeControls(value);try{storage.setItem(CONTROL_KEY,JSON.stringify(prefs));}catch{}return prefs;}
export function headingVector(x,y,previous={x:0,y:-1}){
 const d=Math.hypot(x,y);return Number.isFinite(d)&&d>.075?{x:x/d,y:y/d}:previous;
}
const ranges={fenrirPounce:185,charge:140,moonStep:170,fire:320,rain:240,ice:155,lightning:215,foxCharm:190,moonField:150,bloomField:155,summonResonance:200};
export function manualAim(p,heading,kind='',explicit=null){
 // A deliberate skill drag can specify a different direction/range. Otherwise
 // always use the last movement arrow; no enemy selection or ritual snapping.
 const chosen=explicit?.direction?headingVector(explicit.direction.x,explicit.direction.y,heading):heading;
 const distance=explicit?.direction&&Number.isFinite(explicit.distance)?Math.max(24,Math.min(440,explicit.distance)):ranges[kind]||150;
 return {x:p.x+chosen.x*distance,y:p.y+chosen.y*distance,dirX:chosen.x,dirY:chosen.y,dirDistance:distance};
}
export function dragAim(p,delta){
 if(!p||!delta)return undefined;
 const d=Math.hypot(delta.x,delta.y);if(!Number.isFinite(d)||d<14)return undefined;
 const direction={x:delta.x/d,y:delta.y/d},distance=Math.min(440,Math.max(65,d*5.5));
 return {x:p.x+direction.x*distance,y:p.y+direction.y*distance,direction,distance};
}

// Only a new mobile contact in the left half may anchor the floating stick.
// Existing owners travel freely across the stage and never become actions.
export function movementStartAllowed(rect,point,pointerType){
 if(pointerType!=='touch'&&pointerType!=='pen')return true;
 return Number.isFinite(point?.clientX)&&point.clientX>=rect.left&&point.clientX<rect.left+rect.width*.5;
}
// Dodging follows movement even in auto-lock mode, never the enemy-facing aim.
export function combatDirection(p,heading,kind,action,directional,explicit){
 if(action==='dash')return manualAim(p,heading);
 return directional?manualAim(p,heading,kind,explicit):null;
}
