import {placeObjectLabels,propRect,resolvePropScales,anchorLabelsBelow} from './world-prop-layout.mjs';
type Entry={x:number,y:number,text:string,color:string,priority:number};
type Rect={x:number,y:number,w:number,h:number};
// Native text at CSS pixel sizes remains crisp on high-density phones even
// when the game canvas itself is deliberately low-resolution for performance.
export class WorldPropLabels{
 private entries:Entry[]=[];private pool:HTMLElement[]=[];private layer:HTMLElement;
 private lastKey='';private metrics=document.createElement('canvas').getContext('2d')!;
 private cache=new Map<string,{lines:string,w:number,h:number,font:number,line:number}>();
 constructor(private root:HTMLElement){this.layer=document.createElement('div');this.layer.className='worldPropLabels';this.layer.setAttribute('aria-hidden','true');this.layer.hidden=true;root.append(this.layer);}
 begin(){this.entries=[];}
 clear(){this.layer.hidden=true;this.lastKey='';}
 add=(x:number,y:number,text:string,color='#f2e3bb',size='16px',override?:number)=>{
  if(!text||!Number.isFinite(x)||!Number.isFinite(y))return;
  const priority=override??(parseInt(size,10)>=15?( /寶箱|秘藏|祭壇|療癒泉|守護祝福/.test(text)?4:3):1);
  if(!this.entries.some(e=>e.x===x&&e.y===y&&e.text===text))this.entries.push({x,y,text,color,priority});
 }
 private measure(text:string,priority:number,width:number){
  const narrow=width<220,font=priority>=2?(narrow?10:11):10,line=font+3,max=Math.max(54,Math.min(priority>=2?160:148,Math.floor(width*(narrow?.81:.56)))),key=[text,priority,max,font].join('|');
  let size=this.cache.get(key);if(size)return size;
  this.metrics.font=(priority>=2?'700 ':'500 ')+font+'px system-ui, sans-serif';
  const lines:string[]=[];let part='';
  for(const char of Array.from(text)){if(part&&this.metrics.measureText(part+char).width>max-8){lines.push(part);part=char;}else part+=char;}if(part)lines.push(part);
  const w=Math.min(max,Math.ceil(Math.max(...lines.map(l=>this.metrics.measureText(l).width)))+8),h=lines.length*line+4;
  size={lines:lines.join('\n'),w,h,font,line};if(this.cache.size>400)this.cache.clear();this.cache.set(key,size);return size;
 }
 render(camera:any,canvas:HTMLCanvasElement,sprites:any[],extra:Rect[]=[],runeButton?:HTMLElement){
  if(!this.entries.length){this.clear();return;}
  const c=canvas.getBoundingClientRect(),root=this.root.getBoundingClientRect();const width=c.width,height=c.height;
  if(width<40||height<40){this.clear();return;}
  const left=c.left-root.left,top=c.top-root.top,xy=(x:number,y:number)=>({x:(x-camera.scrollX)*width/camera.width,y:(y-camera.scrollY)*height/camera.height});
  const project=(r:Rect)=>({...xy(r.x,r.y),w:r.w*width/camera.width,h:r.h*height/camera.height});
  const visible=sprites.filter(s=>s?.visible&&s.alpha>0);
  const info=visible.map(s=>({x:s.x,y:s.y,w:s.displayWidth,h:s.displayHeight,ox:s.originX,oy:s.originY,key:s.texture.key,frame:s.frame.name,fixed:['traveler-npc','rune-book','rune-tablet','rune-console','forest-showcase-mobs'].includes(s.texture.key)||s.texture.key.startsWith('world-')||s.texture.key.startsWith('patrol-')||s.texture.key.startsWith('actor-')||s.texture.key==='trap-props'||s.texture.key==='trap-beam'}));
  const scales=resolvePropScales(info);
  visible.forEach((s,i)=>{if(scales[i]<.999)s.setDisplaySize(info[i].w*scales[i],info[i].h*scales[i]);});
  const propBounds=info.map((o,i)=>({...project(propRect(o,scales[i])),anchor:xy(o.x,o.y)}));
  const obstacles=[...propBounds,...extra.map(project)];
  // The interaction control stays fully usable and outside prop art; reserve
  // it first so title/detail plates cannot cover it.
  if(runeButton&&!runeButton.hidden){
   const rb=runeButton.getBoundingClientRect(),desired={x:rb.left-c.left+rb.width/2,y:rb.top-c.top+rb.height/2,w:rb.width,h:rb.height,priority:5};
   const fit=placeObjectLabels([desired],obstacles,width,height)[0];
   if(fit){const stage=runeButton.parentElement!.getBoundingClientRect();runeButton.style.left=(c.left-stage.left+fit.x+fit.w/2)+'px';runeButton.style.top=(c.top-stage.top+fit.y+fit.h/2)+'px';obstacles.push(fit);}
   else{
    // If the canvas is exceptionally short, use the gap just below it.
    // The button stays operable without obscuring the rune or other art.
    const stage=runeButton.parentElement!.getBoundingClientRect(),actions=document.querySelector('#touch .actions')?.getBoundingClientRect();
    const leftGap=c.left-stage.left,rightGap=stage.right-c.right;
    const min=c.bottom+rb.height/2+2,max=(actions?.top??stage.bottom)-rb.height/2-2;
    let cx=c.left+width/2,cy=min<=max?min:Math.max(stage.top+rb.height/2+4,c.top-rb.height/2-3);
    // Short portrait screens have blank margins beside the scaled arena.
    if(Math.max(leftGap,rightGap)>=rb.width+8){cx=leftGap>=rightGap?stage.left+leftGap/2:stage.right-rightGap/2;cy=Math.max(c.top+rb.height/2+4,Math.min(c.bottom-rb.height/2-4,rb.top+rb.height/2));}
    runeButton.style.left=(cx-stage.left)+'px';runeButton.style.top=(cy-stage.top)+'px';
   }
  }
  const compact=(s:string)=>width<220?s.replace(/^返回\s*魔物廳\s*(\d+)/,'回魔物廳$1').replace(/^前往\s*魔物廳\s*(\d+)/,'往魔物廳$1').replace(/\s*·\s*停留閱讀$/,'').replace(/・可調查$|・封印中$/,'').replace(/^寶箱・秘藏$/,'寶箱').replace(/^古文封印寶箱$/,'封印寶箱').replace(/・可跳過$/,''):s;
  const labels=anchorLabelsBelow(this.entries.map(e=>({...e,text:compact(e.text),...xy(e.x,e.y),...this.measure(compact(e.text),e.priority,width)})),propBounds,30*height/camera.height,12*height/camera.height);
  // Reuse the placement between tiny camera/actor movements. Four-pixel
  // separation remains safe with at most one pixel of rounded drift.
  const round=(n:number)=>Math.round(n),key=JSON.stringify([round(left),round(top),round(width),round(height),labels.map(l=>[round(l.x),round(l.y),l.text,l.color,l.priority,l.w,l.h]),obstacles.map(o=>[round(o.x),round(o.y),round(o.w),round(o.h)])]);
  if(key===this.lastKey&&!this.layer.hidden)return;this.lastKey=key;
  const fitted=placeObjectLabels(labels,obstacles,width,height);
  this.layer.hidden=false;this.layer.style.left=left+'px';this.layer.style.top=top+'px';this.layer.style.width=width+'px';this.layer.style.height=height+'px';
  labels.forEach((l,i)=>{
   let node=this.pool[i];if(!node){node=document.createElement('span');node.className='worldPropLabel';this.pool.push(node);this.layer.append(node);}
   const r=fitted[i];node.hidden=!r;if(!r)return;
   if(node.textContent!==l.lines)node.textContent=l.lines;
   node.dataset.priority=String(l.priority);node.style.setProperty('--prop-accent',l.color);node.style.fontSize=l.font+'px';node.style.lineHeight=l.line+'px';
   node.style.width=r.w+'px';node.style.height=r.h+'px';node.style.transform='translate('+r.x+'px,'+r.y+'px)';
  });
  for(let i=labels.length;i<this.pool.length;i++)this.pool[i].hidden=true;
 }
}
