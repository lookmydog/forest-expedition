import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {stages} from './src/engine.mjs';
import {FENRIR_STAGE} from './src/fenrir-stage20.mjs';
import {TRIAL_JOBS} from './src/fenrir-party-ai.mjs';
import {expeditionStageCount,stagePreviewArt,partyRoleArt,dialogueRoleArt} from './src/menu-visuals.mjs';
const ordered=[...stages.slice(0,19),FENRIR_STAGE,...stages.slice(19)];
const exists=path=>existsSync('public'+path);
test('public expedition count includes the separately implemented 20th stage',()=>{
 assert.equal(expeditionStageCount(stages),35);
 assert.equal(expeditionStageCount(ordered),35);
 assert.equal(expeditionStageCount([...stages,{id:'future'}]),36);
 const html=readFileSync('index.html','utf8');
 assert.match(html,/<span id="publicStageCount">35 座地城<\/span>/);
});
test('all 35 stage previews resolve to real art, including chapter IV–VII',()=>{
 for(const [i,s] of ordered.entries()){
  const art=stagePreviewArt(s);
  assert(exists(art),`stage ${i+1}: ${art}`);
  assert.equal(art.includes('world-floor-'),i>=15&&i!==19);
 }
 assert.equal(new Set(ordered.slice(20).map(stagePreviewArt)).size,15);
});
test('every selectable party and dialogue role uses an existing image',()=>{
 assert.equal(TRIAL_JOBS.length,9);
 for(const j of TRIAL_JOBS){
  assert(exists(partyRoleArt(j)),j);assert(exists(dialogueRoleArt(j)),j);
 }
 assert.equal(partyRoleArt('water'),'/art/battle/water-icon.webp');
 assert.equal(dialogueRoleArt('water'),'/art/battle/water-portrait.webp');
});
test('the actual menu entry points use shared asset and count helpers',()=>{
 const source=readFileSync('src/main.ts','utf8');
 assert.match(source,/setText\('publicStageCount',expeditionStageCount\(stages\)/);
 assert.match(source,/setText\('stageSummaryText','穿越 '\+expeditionStageCount\(stages\)/);
 assert.match(source,/stageFocusArt'\)\.style\.backgroundImage='url\('\+stagePreviewArt\(stage\)/);
 assert.match(source,/--stage-preview','url\('\+stagePreviewArt\(s\)/);
 assert.match(source,/src:partyRoleArt\(j\)/);
 assert.match(source,/dialogueRoleArt\(job\)/);
 assert.match(source,/dialogueRoleArt\(j\)/);
});
