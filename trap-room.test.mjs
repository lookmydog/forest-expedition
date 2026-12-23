import test from 'node:test';
import assert from 'node:assert/strict';
import {mechanismLayout,mechanismContains,mechanismPhase,mechanismReady} from './src/trap-room.mjs';
test('three mechanism attack shapes have matching actual hit regions and safe areas',()=>{
 const {traps}=mechanismLayout(0,{x:260,y:150});
 assert.deepEqual([...new Set(traps.map(t=>t.kind))].sort(),['beam','ring','spikes']);
 const [spike,beam,ring]=traps;
 assert(mechanismContains(spike,spike.x,spike.y));assert(!mechanismContains(spike,spike.x+spike.radius+1,spike.y));
 assert(mechanismContains(beam,beam.x,beam.y));assert(!mechanismContains(beam,beam.x,beam.y+beam.h));
 assert(!mechanismContains(ring,ring.x,ring.y));assert(mechanismContains(ring,ring.x+ring.inner+1,ring.y));assert(!mechanismContains(ring,ring.x+ring.radius+1,ring.y));
 for(const t of traps){assert(mechanismPhase(t,-t.offset+.1).warning);assert(mechanismPhase(t,-t.offset+t.warningTime+.05).active);assert(!mechanismPhase(t,-t.offset+t.warningTime+t.activeTime+.1).active);}
});
test('two touch seals unlock trap reward, and alternate room geometry changes orientation',()=>{
 for(let i=0;i<3;i++){const room={type:'trap',...mechanismLayout(i,{x:480,y:150})};assert(!mechanismReady(room));room.seals[0].lit=true;assert(!mechanismReady(room));room.seals[1].lit=true;assert(mechanismReady(room));assert(room.seals.every(s=>s.x>100&&s.x<860&&s.y>100&&s.y<550));}
 const a=mechanismLayout(0).traps[1],b=mechanismLayout(2).traps[1];assert(a.w>a.h&&b.h>b.w);
 assert(mechanismReady({type:'treasure'}));
});
