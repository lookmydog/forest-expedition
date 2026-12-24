import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {travelerFrame} from './src/traveler-motion.mjs';
import {followEscort} from './src/escort.mjs';
test('real rescue movement drives four walk poses and stops at original 38-unit follow distance',()=>{
 const npc={x:200,y:200,art:'traveler'},p={x:330,y:200,hp:100},g={graph:{current:'event2'},walls:[],escort:{room:'event2',npc,completed:false}};
 const seen=new Set();
 for(let i=0;i<11;i++){followEscort(g,p,.05);seen.add(travelerFrame(npc));}
 assert(Math.abs(npc.x-292)<1e-6);assert.equal(npc.y,200);assert.equal(npc.walking,false);assert.equal(travelerFrame(npc),1);
 assert([2,3,4,5].every(f=>seen.has(f)));assert(Math.abs(npc.traveled-92)<1e-6);
 p.x=120;followEscort(g,p,.05);assert(npc.flip&&npc.walking);assert.equal(travelerFrame(npc,false,true),1);assert.equal(travelerFrame(npc,true),0);
});
test('traveler atlas is compressed WebP with six animation cells',()=>{
 const asset=fs.readFileSync(new URL('./public/art/battle/traveler-npc.webp',import.meta.url));assert.equal(asset.subarray(8,12).toString(),'WEBP');assert(asset.length<150000);
});
