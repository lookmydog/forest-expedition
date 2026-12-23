import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {roomGeometry,blocked} from './src/dungeon.mjs';
import {wallTileLayout} from './src/wall-tiles.mjs';
test('loaded transparent wall atlas is composited without an opaque rectangle or oversized dark shadow',()=>{
 const source=readFileSync(new URL('./src/room-art.ts',import.meta.url),'utf8');
 const wallLoop=source.slice(source.indexOf('for(const w of walls)'),source.indexOf('if(room&&room.type'));
 assert.match(wallLoop,/if\(w\.secret\)continue/);
 assert.match(wallLoop,/wallArt\(g,w,stage\)/); // asset failure still has a readable fallback
 assert.match(wallLoop,/wallTileLayout\(w\.w,w\.h\)/);
 assert.match(wallLoop,/ctx\.drawImage/);
 assert.match(wallLoop,/setDisplaySize\(w\.w,w\.h\)/);
 assert.doesNotMatch(wallLoop,/fill(?:Rounded)?Rect\(/);
 assert.doesNotMatch(wallLoop,/fillStyle\(/);
});
test('amber flower palace corridor preserves the exact marked obstacle and the blocked walkable boundary',()=>{
 const walls=roomGeometry('pollen',0,'corridor');
 assert(walls.some(w=>w.x===420&&w.y===145&&w.w===120&&w.h===60));
 assert(blocked(480,175,walls,0));assert(!blocked(480,124,walls,0));
 assert(blocked(300,420,walls,0));assert(!blocked(815,420,walls,0));
});

test('all repeated wall tiles overlap internally but never enlarge the wall bounds',()=>{for(const [w,h] of [[627,397],[120,60],[40,167],[95,155],[37,397]]){const t=wallTileLayout(w,h);assert(Math.abs((t.cols-1)*t.dx+t.tw-w)<1e-8);assert(Math.abs((t.rows-1)*t.dy+t.th-h)<1e-8);assert(t.dx<t.tw&&t.dy<t.th);}});
