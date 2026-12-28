import test from 'node:test';
import assert from 'node:assert/strict';
import {persistentFx,playerFxLayout,fxFrame} from './src/vfx.mjs';
import {CLASS_COMBO_ART} from './src/class-combo-art.mjs';
test('per-target class combo paint is compact and every revised animation has four frames',()=>{
 for(const k of CLASS_COMBO_ART.slice(1).flat()){
  const l=playerFxLayout({kind:k,x:200,y:250,radius:53},'fox');
  assert(l.size<=124&&l.opacity<=.91,k);
  for(const c of 'ABCD')assert(fxFrame(k+c),k+c);
 }
});
test('painted marks are owner-specific, expire, and remain below the boss silhouette width',()=>{
 const p={id:'p',job:'fox',hp:300},q={id:'q',job:'fox',hp:200};
 const e={id:'b',kind:'boss',hp:400,x:200,y:200,kitMarks:{p:{foxTail:6},q:{foxTail:9}}};
 let f=persistentFx([p,q],[e],5000,'p').filter(x=>x.art==='foxIgniteA');
 assert.equal(f.length,1);assert.equal(f[0].ttl,1);assert.equal(f[0].size,31);
 assert.equal(persistentFx([p,q],[e],6000,'p').filter(x=>x.art==='foxIgniteA').length,0);
});
