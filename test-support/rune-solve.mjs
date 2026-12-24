import assert from 'node:assert/strict';
import {applyRuneMechanism,runeConsole,setInput,step} from '../src/engine.mjs';
import {traceRuneBeam} from '../src/rune-mechanism.mjs';
export function solveRune(g,p,scope='vault'){
 const c=runeConsole(g,p.id);assert(c&&c.scope===scope);
 p.x=c.o.x;p.y=c.o.y;setInput(g,p.id,{});step(g,.05);
 const m=c.q.mechanism,act=a=>assert(applyRuneMechanism(g,p.id,scope,a),JSON.stringify(a));
 if(m.fragment&&!m.fragment.restored){act({type:'fragment',value:m.fragment.word[m.fragment.at]});act({type:'confirm'});assert(m.fragment.restored);assert(!c.q.solved);}
 if(m.kind==='mural')for(const [index,value] of m.solution.entries())act({type:'slot',index,value});
 if(m.kind==='resonance')for(const value of m.options)if(m.active.includes(value)!==m.solution.includes(value))act({type:'toggle',value});
 if(m.kind==='beam'){
  const solution=Array.from({length:32},(_,i)=>Array.from({length:5},(_,j)=>(i>>j)&1)).find(o=>traceRuneBeam(o,m.gates).hit===m.target);assert(solution);
  for(const [i,v] of solution.entries())if(v!==m.orient[i])act({type:'rotate',index:i});
 }
 assert(!c.q.solved);act({type:'confirm'});assert(c.q.solved);
}
