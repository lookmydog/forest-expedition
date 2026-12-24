import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import ts from 'typescript';
import {runeQuest,ALPHABET} from './src/rune-quest.mjs';
const read=p=>fs.readFileSync(new URL(p,import.meta.url),'utf8');
test('painted rune journal keeps actual glyph paths, unknown labels and undiscovered collection hidden',async()=>{
 const data=JSON.parse(read('./src/rune-glyphs.json'));
 const source=read('./src/rune-journal.ts')
  .replace("import glyphData from './rune-glyphs.json';", 'const glyphData='+JSON.stringify(data)+';')
  .replace("from './rune-quest.mjs'", 'from '+JSON.stringify(new URL('./src/rune-quest.mjs',import.meta.url).href));
 const js=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText;
 const {renderRuneJournal}=await import('data:text/javascript;base64,'+Buffer.from(js).toString('base64'));
 class Node {
  constructor(tag){this.tag=tag;this.children=[];this.attrs={};this.className='';}
  setAttribute(k,v){this.attrs[k]=v;}
  append(...children){this.children.push(...children);}
  replaceChildren(...children){this.children=children;}
 }
 globalThis.document={createElement:tag=>new Node(tag),createElementNS:(_,tag)=>new Node(tag)};
 try{
  const root=new Node('main'),q=runeQuest(10,.67);q.seen=true;q.mechanism.fragment.restored=true;
  const known='AE';renderRuneJournal(root,known,{graph:{runeVault:q,runeLexicon:true}});
  const all=(n,c)=>[...(n.className.split(' ').includes(c)?[n]:[]),...n.children.flatMap(x=>all(x,c))];
  const words=all(all(root,'runeClueRows')[0],'runeWord'),expected=q.mechanism.clues.flat().filter(w=>/^[A-Z]{2,}$/.test(w)&&w!=='ON');
  assert.equal(words.length,expected.length);
  for(let i=0;i<words.length;i++)for(const [j,c] of [...expected[i]].entries()){
   const [face,label]=words[i].children[j].children;
   assert.equal(face.className,'runeStone');assert.equal(face.children[0].children[0].attrs.d,data.glyphs[c].d);
   assert.equal(label.textContent,known.includes(c)?c:'？');
  }
  const tiles=all(root,'runeTile');assert.equal(tiles.length,26);
  for(let i=0;i<26;i++){const [face,label]=tiles[i].children;if(known.includes(ALPHABET[i])){assert.equal(face.children[0].children[0].attrs.d,data.glyphs[ALPHABET[i]].d);assert.equal(label.textContent,ALPHABET[i]);}else{assert.equal(face.className,'runeStone runeStoneUnknown');assert.equal(face.children[0].textContent,'？');assert.equal(label.textContent,'未發現');}}
 }finally{delete globalThis.document;}
 const art=fs.readFileSync(new URL('./public/art/battle/rune-stone.webp',import.meta.url));assert.equal(art.subarray(8,12).toString(),'WEBP');assert(art.length<24000);
 assert.match(read('./src/style.css'),/rune-stone\.webp/);
});
