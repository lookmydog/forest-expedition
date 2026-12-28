// Visual-only, bounded shared art. Index values are the packed cell order,
// not combat identifiers. The original authoritative shapes/radii stay intact.
export const WORLD_BRUSH_CELL=192;
export const WORLD_BRUSH_GROUND='world-ink-ground-v2',WORLD_BRUSH_ATTACK='world-ink-attack-v2';
export const GROUND=Object.freeze({rally:0,magma:1,thornVolley:2,foxBind:3,clone:4,thornSeed:5,spiritBloom:6,poison:7,lava:8,frost:9,roots:10,astral:11,moon:12,fox:13,amber:14,rose:15});
export const BRUSH=Object.freeze({seed:32,toxic:33,slam:34,crystal:35,mine:36,crystalBeam:37,crescent:38,flame:39,fog:40,chain:41,starBeam:42,bloomSeed:43,spore:44,amberStream:45,healStream:46,hit:47,crescentReveal:48,fireRing:52});
export const brushBudget=cheap=>cheap?18:32;
const terrain=Object.freeze({forest:GROUND.roots,marsh:GROUND.poison,ruins:GROUND.frost,temple:GROUND.moon,shrine:GROUND.fox,volcano:GROUND.lava,castle:GROUND.moon,moonprison:GROUND.moon,frost:GROUND.frost,astral:GROUND.astral,bloom:GROUND.roots,toxin:GROUND.poison,pollen:GROUND.amber,roots:GROUND.roots,rose:GROUND.rose,training:GROUND.rally});
export function terrainBrush(stage,inner=0){return (terrain[stage]??GROUND.roots)+(inner>0?16:0);}
export function groundBrushKind(kind){return ({poison:GROUND.poison,lava:GROUND.lava,frost:GROUND.frost,moon:GROUND.moon,guard:GROUND.rally,fox:GROUND.fox,trap:GROUND.roots,clone:GROUND.clone,charm:GROUND.fox,bloom:GROUND.spiritBloom})[kind]??GROUND.roots;}
const persistent={warriorRallyA:GROUND.rally,mageMagmaSigilA:GROUND.magma,thornVolleyA:GROUND.thornVolley,foxBindA:GROUND.foxBind,foxBindV2A:GROUND.foxBind+16,foxReleaseRingA:GROUND.fox+16,foxCloneBurstA:GROUND.fox+16,foxDoubleA:GROUND.clone,thornSeedA:GROUND.thornSeed,spiritBloomA:GROUND.spiritBloom,iceWallA:GROUND.frost,archerTrapA:GROUND.roots+16,moonDomainA:GROUND.moon,moonField:GROUND.moon,bloomFieldA:GROUND.spiritBloom,foxAuraA:GROUND.fox,foxClone:GROUND.clone,foxCharm:GROUND.fox,foxFire:GROUND.fox,dreamResonanceA:GROUND.astral,mageWardA:GROUND.frost,warriorWardA:GROUND.rally,lanceParryA:GROUND.rally};
export const persistentBrush=art=>persistent[art]??null;
// The masked ring variants use a conservative inner radius. Never paint a
// marked safe centre, even when a brush must simplify in the low detail mode.
export const RING_INNER=[0,.50,.67,.80,.90,.95];
export function fireRingBrush(inner,r){const ratio=Math.max(0,inner||0)/Math.max(1,r);const i=RING_INNER.findIndex(n=>n>=ratio-1e-8);return i<0?null:BRUSH.fireRing+i;}
export function crescentBrush(progress=1){return progress<.25?null:BRUSH.crescentReveal+Math.min(3,Math.floor(progress*4)-1);}
export function enemyImpactBrush(f,stage){
 if(f.inner&&f.inner/f.radius>.42)return null;
 if(f.owner==='terrain')return {frame:terrainBrush(stage,f.inner),ground:true};
 if(f.pattern==='彈跳撞擊'||f.monster==='slime')return {frame:BRUSH.slam,ground:false};
 if(/荊棘刺擊|枯根侵蝕/.test(f.pattern||''))return {frame:GROUND.roots+(f.inner?16:0),ground:true};
 if(/枯萎毒花|枯花連爆|毒孢噴灑|毒翼落粉/.test(f.pattern||''))return {frame:GROUND.poison+(f.inner?16:0),ground:true};
 return null;
}

// Other common monster impacts already have primary painted atlases; this
// route is only used when that pool was exhausted (especially mobile).
export function enemyFallbackBrush(f,stage){
 if(f.inner)return f.inner/f.radius>.42?null:{frame:terrainBrush(stage,f.inner),ground:true};
 const text=f.pattern||'';
 if(/火|熔|燼|龍息/.test(text))return {frame:GROUND.lava,ground:true};
 if(/冰|霜|寒/.test(text))return {frame:GROUND.frost,ground:true};
 if(/毒|孢/.test(text))return {frame:GROUND.poison,ground:true};
 if(/藤|根|花|刺/.test(text))return {frame:GROUND.roots,ground:true};
 if(/幻|影|月|鏡|鎖/.test(text))return {frame:GROUND.moon,ground:true};
 if(/星|晶|蜜/.test(text))return {frame:GROUND.astral,ground:true};
 return {frame:BRUSH.hit,ground:false};
}
