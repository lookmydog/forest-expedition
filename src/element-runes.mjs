// Independent weapon socket: these are not the ancient-text puzzle runes
// and never consume card slots, materials, equipment ranks, or skill points.
export const WEAPON_RUNES=Object.freeze({
 fire:Object.freeze({name:'炎之符文',element:'火',effect:'普攻與無屬性攻擊變為火屬性；沿用受限的燃燒規則。'}),
 earth:Object.freeze({name:'岩之符文',element:'地',effect:'普攻與無屬性攻擊變為地屬性；普通怪短暫震盪，首領免疫新增控制。'})
});
export const isWeaponRune=id=>typeof id==='string'&&Object.hasOwn(WEAPON_RUNES,id);
export function runeProgress(profile){
 const raw=profile?.elementRuneProgress;
 if(raw?.stage21!==true)return null;
 return {stage21:true,...(raw.stage22===true?{stage22:true}:{}),...(isWeaponRune(raw.choice)?{choice:raw.choice}:{})};
}
export const ownsWeaponRune=(profile,id)=>{
 const progress=runeProgress(profile);
 return isWeaponRune(id)&&!!progress?.choice&&(progress.choice===id||progress.stage22===true);
};
export const runeChoicePending=profile=>!!runeProgress(profile)&&!runeProgress(profile).choice;
export function runeSocketItem(profile,id){return ownsWeaponRune(profile,id)?profile.inventory?.find(i=>i.slot==='weapon'&&i.elementRune===id)||null:null;}
export const weaponRune=(profile,item)=>item?.slot==='weapon'&&ownsWeaponRune(profile,item.elementRune)?item.elementRune:'';
export function equippedWeaponRune(profile){
 const i=profile?.inventory?.find(i=>i.slot==='weapon'&&i.id===profile.equipped?.weapon);
 return weaponRune(profile,i);
}
export const playerWeaponRune=p=>isWeaponRune(p?.trialElementRune)?p.trialElementRune:equippedWeaponRune(p?.profile);
// Preserve old profile serialization exactly if there is no rune progress.
// Resolve malformed duplicate sockets deterministically, with equipped weapon
// taking priority. Rune ownership is independent of item lifetime.
export function sanitizeElementRunes(source,profile){
 const progress=runeProgress(source);if(progress)profile.elementRuneProgress=progress;
 const claimed=new Set(),items=[...profile.inventory].sort((a,b)=>Number(b.id===profile.equipped.weapon)-Number(a.id===profile.equipped.weapon));
 for(const i of items){const rune=(Array.isArray(source.inventory)?source.inventory.find(q=>q&&q.id===i.id&&q.slot===i.slot):null)?.elementRune;
  if(i.slot==='weapon'&&ownsWeaponRune(profile,rune)&&!claimed.has(rune)){i.elementRune=rune;claimed.add(rune);}else delete i.elementRune;
 }
 return profile;
}
export const canManageRunes=g=>!!g?.expedition&&g.camp===true&&g.wave===0&&!g.training&&!g.fenrirBossPreview&&!g.iceMobPreview&&!g.chapter4DevPreview&&(!g.party||g.partyKit&&g.partyLobby===true);
export function runeCommand(g,p,cmd){
 if(!canManageRunes(g)||!p||p.disconnected||p.trialAI)return false;
 const pr=p.profile;
 if(cmd.type==='elementRuneClaim'){
  if(!runeChoicePending(pr)||!isWeaponRune(cmd.rune))return false;
  pr.elementRuneProgress={...runeProgress(pr),choice:cmd.rune};return true;
 }
 const item=pr.inventory.find(i=>i.id===cmd.item&&i.slot==='weapon');if(!item)return false;
 if(cmd.type==='elementRuneRemove'){if(!weaponRune(pr,item))return false;delete item.elementRune;return true;}
 if(cmd.type!=='elementRuneSocket'||!ownsWeaponRune(pr,cmd.rune)||item.elementRune===cmd.rune)return false;
 const from=runeSocketItem(pr,cmd.rune);
 // A confirmed transfer is atomic; an older LAN request may never silently
 // move a rune from a different weapon than the one shown in its preview.
 if((cmd.from||'')!==(from?.id||'')||(cmd.previous||'')!==(item.elementRune||''))return false;
 if(from)delete from.elementRune;
 item.elementRune=cmd.rune;return true;
}
// Chapter 5 definitions must opt in explicitly: stages 21 and 22 use
// elementRuneStage:21 / elementRuneStage:22. Fenrir is a separate stage,
// so never derive a reward milestone from array position.
export function awardElementRuneClear(g,p,stage){
 if(!g?.expedition||g.phase!=='won'||g.training||g.fenrirBossPreview||g.iceMobPreview||g.chapter4DevPreview||g.fenrirLab||g.endgameMode||g.detour||g.wave!==g.totalWaves||g.party&&!g.partyKit||!p||p.hp<=0||p.disconnected||p.trialAI||stage?.id!==g.stage)return false;
 const milestone=stage.elementRuneStage;if(milestone!==21&&milestone!==22)return false;
 const old=runeProgress(p.profile);
 if(milestone===21&&!old){p.profile.elementRuneProgress={stage21:true};return true;}
 if(milestone===22&&old&&!old.stage22){p.profile.elementRuneProgress={...old,stage22:true};return true;}
 return false;
}
