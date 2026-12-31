import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
import {freshProfile,createGame,addPlayer,changeLoadout} from './src/engine.mjs';
// Execute the actual TypeScript menu view against a lightweight DOM double,
// exercising its handlers and the real engine transactions. No browser claims.
const source=readFileSync(new URL('./src/element-rune-view.ts',import.meta.url),'utf8').replace(/from '(\.\/[^']+)'/g,(_,p)=>"from '"+new URL(p,new URL('./src/',import.meta.url)).href+"'");
const {outputText}=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}});
const {renderElementRunes}=await import('data:text/javascript;base64,'+Buffer.from(outputText).toString('base64'));
class El{
 constructor(tag){this.tag=tag;this.children=[];this.textContent='';this.attrs={};this.disabled=false;this.value='';}
 append(...c){this.children.push(...c);} replaceChildren(...c){this.children=c;} setAttribute(k,v){this.attrs[k]=v;}
 click(){if(!this.disabled)this.onclick?.();}
}
const all=e=>[e,...e.children.flatMap(all)];
const textOf=e=>e.textContent+e.children.map(textOf).join(' ');
const find=(h,tag,text)=>all(h).find(e=>e.tag===tag&&textOf(e).includes(text));
function setup(progress){
 const g=createGame('forest',false,true);g.camp=true;
 const p=addPlayer(g,'p','warrior',{...freshProfile(),inventory:[{id:'w',slot:'weapon',rarity:1,rank:0,affix:''}],equipped:{weapon:'w'},...(progress?{elementRuneProgress:progress}:{})});
 const host=new El('div'),command=c=>{assert(changeLoadout(g,p.id,c));renderElementRunes(host,p,g,command);};return {g,p,host,render:()=>renderElementRunes(host,p,g,command)};
}
test('actual menu flow: locked preview cannot grant; claim and confirm socket then remove via handlers',()=>{
 const old=globalThis.document;globalThis.document={createElement:tag=>new El(tag)};
 try{
  let {host,p,render}=setup(null);render();assert(find(host,'button','尚未持有符文').disabled);find(host,'button','岩之符文').click();assert(textOf(host).includes('地屬性'));assert(!p.profile.elementRuneProgress);
  ({host,p,render}=setup({stage21:true,stage22:true}));render();find(host,'button','炎之符文').click();find(host,'button','領取炎之符文').click();assert.equal(p.profile.elementRuneProgress.choice,'fire');
  const before=JSON.stringify(p.profile);find(host,'button','岩之符文').click();assert.equal(JSON.stringify(p.profile),before);
  find(host,'button','確認鑲嵌岩之符文').click();assert.equal(p.profile.inventory[0].elementRune,'earth');assert(all(host).find(e=>e.tag==='button'&&e.textContent==='已鑲嵌').disabled);
  find(host,'button','免費拆卸').click();assert.equal(p.profile.inventory[0].elementRune,undefined);
 }finally{globalThis.document=old;}
});
