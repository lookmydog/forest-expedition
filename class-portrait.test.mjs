import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {partyRoleArt} from './src/menu-visuals.mjs';
const read=p=>fs.readFileSync(new URL(p,import.meta.url),'utf8');
function dimensions(buf){
 assert.equal(buf.subarray(0,4).toString(),'RIFF');assert.equal(buf.subarray(8,12).toString(),'WEBP');
 for(let i=12;i+8<=buf.length;){const type=buf.subarray(i,i+4).toString(),n=buf.readUInt32LE(i+4),off=i+8;
  if(type==='VP8X')return [1+buf.readUIntLE(off+4,3),1+buf.readUIntLE(off+7,3)];
  if(type==='VP8 '){assert.deepEqual([...buf.subarray(off+3,off+6)],[157,1,42]);return [buf.readUInt16LE(off+6)&0x3fff,buf.readUInt16LE(off+8)&0x3fff];}
  if(type==='VP8L'){const v=buf.readUInt32LE(off+1);return [(v&0x3fff)+1,((v>>>14)&0x3fff)+1];}
  i=off+n+(n%2);
 }
 throw Error('missing WebP image chunk');
}
test('updated portraits are square compressed art, same central crop on all class portraits',()=>{
 const css=read('./src/style.css');
 for(const job of ['flower','summoner','lancer','cat']){
  const name=job==='cat'?'cat-class-portrait.webp':job+'-portrait.webp';
  const b=fs.readFileSync(new URL('./public/art/battle/'+name,import.meta.url));assert.deepEqual(dimensions(b),[512,512]);assert(b.length<160000);
  const rule=css.match(new RegExp('\\.jobPortrait\\.'+job+'\\{([^}]+)\\}'))?.[1];assert(rule);assert(rule.includes(name));assert.match(rule,/background-position:center;/);assert.match(rule,/background-size:cover/);
 }
});
test('selection, loadout and skill guide share class portrait styles without changing character skill preview sprites',()=>{
 assert.match(read('./index.html'),/id="skillGuidePortrait" class="jobPortrait warrior"/);
 assert.match(read('./src/skill-guide-view.ts'),/skillGuidePortrait'\)\.className='jobPortrait '\+job/);
 assert.match(read('./src/main.ts'),/heroPortrait'\)\.className='jobPortrait '\+p\.job/);
 assert.match(read('./src/style.css'),/\.skillGuideHero \.jobPortrait\{width:62px;flex:0 0 62px;height:62px\}/);
});

test('Fenrir party card uses the same transparent combat sprite as all other roles, not the full portrait',()=>{
 const main=read('./src/main.ts'),css=read('./src/style.css');
 const picker=main.slice(main.indexOf('function openFenrirPartyPicker('),main.indexOf('function openIceMobPreview('));
 assert.match(picker,/const portrait=Object\.assign\(document\.createElement\('img'\),\{src:partyRoleArt\(j\),alt:''\}\)/);
 assert.doesNotMatch(picker,/fenrirPartyPortrait|fenrir-portrait/);
 assert.match(css,/\.fenrirPartyCard img\{width:49px;height:59px;object-fit:contain;flex:none\}/);
 assert.match(css,/\.jobPortrait\.fenrir\{background-image:url\('\/art\/battle\/fenrir-portrait\.webp'\)/);
 assert.equal(partyRoleArt('fenrir'),'/art/battle/fenrir.webp');
 const sprite=fs.readFileSync(new URL('./public'+partyRoleArt('fenrir'),import.meta.url));
 assert.deepEqual(dimensions(sprite),[192,192]);assert(sprite.includes(Buffer.from('ALPH'))||(sprite.subarray(12,16).toString()==='VP8L'));
});
