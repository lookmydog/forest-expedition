import test from 'node:test';
import assert from 'node:assert/strict';
import {PROP_DISPLAY,gateHeight,propRect,rectOverlap,resolvePropScales,placeObjectLabels,anchorLabelsBelow} from './src/world-prop-layout.mjs';
const spr=(key,x,y,w,h=w,ox=.5,oy=.83,extra={})=>({key,x,y,w,h,ox,oy,...extra});
test('authored chest and shrine sizes are calibrated to V3 110 world-unit hero, gates preserve top margin',()=>{
 assert(PROP_DISPLAY.chest>=70&&PROP_DISPLAY.chest<=85);
 assert(PROP_DISPLAY.royalChest>PROP_DISPLAY.chest&&PROP_DISPLAY.royalChest<=100);
 for(const k of ['spring','altar','ward','flame','hunter'])assert(PROP_DISPLAY[k]>=85&&PROP_DISPLAY[k]<=110);
 const s=spr('merchant-npc',480,120,PROP_DISPLAY.merchant);const r=propRect(s);assert(r.h>=100&&r.h<=115);
 for(const r of [30,41,45,55])for(const y of [48,80,110,320,570])for(const sealed of [true,false]){const h=gateHeight(r,y,sealed);assert(y+12-.91*h>=0);assert(h<=151);}
});
test('nearby props reduce their own art scales without moving anchors or overlapping',()=>{
 const props=[spr('painted-chest',120,165,76,69),spr('blessing-altar',182,165,104,104,.5,.88),spr('rune-console',300,165,110,110,.5,.9,{fixed:true})];
 const before=JSON.stringify(props),k=resolvePropScales(props);assert.equal(JSON.stringify(props),before);assert(k.some(x=>x<1));assert.equal(k[2],1);
 const rects=props.map((p,i)=>propRect(p,k[i]));for(let i=0;i<rects.length;i++)for(let j=i+1;j<rects.length;j++)assert(!rectOverlap(rects[i],rects[j],2.9));
});
test('dense portrait and landscape label layout prioritizes titles, avoids props, other labels and screen clipping',()=>{
 for(const [w,h] of [[265,354],[334,445],[390,520],[640,420]]){
  const obstacles=[{x:w*.36,y:h*.26,w:w*.26,h:70},{x:w*.17,y:h*.5,w:70,h:55},{x:w*.61,y:h*.5,w:65,h:55},{x:w*.44,y:h*.66,w:50,h:83}];
  const labels=[{x:w*.49,y:h*.37,w:95,h:25,priority:2},{x:w*.28,y:h*.56,w:86,h:25,priority:2},{x:w*.73,y:h*.56,w:86,h:25,priority:2},{x:w*.49,y:h*.38,w:134,h:23,priority:1},{x:w*.28,y:h*.57,w:142,h:40,priority:1},{x:w*.73,y:h*.57,w:142,h:40,priority:1}];
  const placed=placeObjectLabels(labels,obstacles,w,h);assert(placed.slice(0,3).every(Boolean));
  const boxes=placed.filter(Boolean);for(const b of boxes){assert(b.x>=4&&b.y>=4&&b.x+b.w<=w-4&&b.y+b.h<=h-4);assert(!obstacles.some(o=>rectOverlap(b,o,4)));}
  for(let i=0;i<boxes.length;i++)for(let j=i+1;j<boxes.length;j++)assert(!rectOverlap(boxes[i],boxes[j],4));
 }
});
test('a packed area suppresses labels rather than drawing on objects; offscreen anchors are not pinned to edge',()=>{
 assert.deepEqual(placeObjectLabels([{x:60,y:60,w:60,h:25,priority:2},{x:-50,y:50,w:60,h:25,priority:1}],[{x:0,y:0,w:120,h:120}],120,120),[null,null]);
});

test('compact names and details use the visible object bottom and stay centered when clear',()=>{
 const prop={x:75,y:40,w:50,h:50,anchor:{x:100,y:82}};
 const entries=[{x:100,y:80,w:52,h:18,priority:4},{x:100,y:80,w:62,h:17,priority:1}];
 const anchors=anchorLabelsBelow(entries,[prop]);
 const placed=placeObjectLabels(anchors,[prop],240,200);
 assert.deepEqual(placed,[{x:74,y:94,w:52,h:18},{x:69,y:116,w:62,h:17}]);
});
test('collision moves a name only the minimum distance and does not move a clear neighbor',()=>{
 const input=[{x:100,y:100,w:40,h:18,priority:4},{x:180,y:100,w:40,h:18,priority:3}];
 const obstacle={x:119,y:95,w:12,h:10};
 const placed=placeObjectLabels(input,[obstacle],260,200);
 assert.deepEqual(placed,[{x:75,y:91,w:40,h:18},{x:160,y:91,w:40,h:18}]);
 const packed={x:0,y:0,w:200,h:200};
 assert.equal(placeObjectLabels([input[0]],[packed],300,300)[0],null);
});
