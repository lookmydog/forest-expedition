import { readdir, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';
async function walk(base, rel='') { const out=[]; for (const e of await readdir(path.join(base,rel),{withFileTypes:true})) { const n=path.posix.join(rel,e.name); if(e.isDirectory())out.push(...await walk(base,n));else if(n!=='sw.js')out.push(n); }return out.sort();}
if(process.argv.includes('--rice-trial')){await writeFile('dist/sw.js',`self.addEventListener('install',e=>e.waitUntil(self.skipWaiting()));self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('forest-rpg-')).map(k=>caches.delete(k)))).then(()=>self.clients.claim()).then(()=>self.registration.unregister())));`);console.log('Trial: offline precache disabled');process.exit(0);}
const files=await walk('dist'); const h=createHash('sha256');for(const f of files){h.update(f);h.update(await readFile(path.join('dist',f)));}
const cache='forest-rpg-'+h.digest('hex').slice(0,12);
const lazy=files.filter(f=>/^art\/battle\/(chapter6-|boss-smooth-|water-player-)/.test(f)||/^art\/battle\/world-floor-(tidecoast|shipgrave|thundertrench|abysscity|seathrone)\.webp$/.test(f)),precache=files.filter(f=>!lazy.includes(f));
const script=`const CACHE=${JSON.stringify(cache)};const FILES=${JSON.stringify(precache.map(f=>'/'+f))};const LAZY=${JSON.stringify(lazy.map(f=>'/'+f))};
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('forest-rpg-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{const r=event.request;const u=new URL(r.url);if(r.method!=='GET'||u.origin!==self.location.origin||u.pathname==='/ws')return;
if(r.mode==='navigate'){event.respondWith(fetch(r).catch(()=>caches.match('/index.html')));return;}
if(FILES.includes(u.pathname)){event.respondWith(caches.match(r).then(v=>v||fetch(r)));}else if(LAZY.includes(u.pathname)){event.respondWith(caches.open(CACHE).then(async c=>{const cached=await c.match(r);if(cached)return cached;const response=await fetch(r);if(response.ok)await c.put(r,response.clone());return response;}));}});
`;
await writeFile('dist/sw.js',script);
console.log('Offline cache generated: '+files.length+' files, '+cache);
