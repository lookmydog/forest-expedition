import test from 'node:test';
import assert from 'node:assert/strict';
import {makeBackup,parseBackup,jobs} from './src/save.mjs';
import {backupFile,setDownloadLink} from './src/backup-export.mjs';
test('downloaded JSON contains the exact complete five-job backup including Chinese inventory',async()=>{
 const profiles=Object.fromEntries(jobs.map((j,i)=>[j,{level:5+i,materials:100+i}]));
 const raw=makeBackup(profiles,1234);
 const file=backupFile(raw,new Date('2026-12-23T02:05:00Z'));
 assert.equal(await file.blob.text(),raw);assert.equal(file.bytes,Buffer.byteLength(raw));
 assert.equal(file.name,'forest-expedition-2026-12-23T02-05-00.json');
 const decoded=parseBackup(await file.blob.text());assert.equal(decoded.profiles.cat.level,9);assert.equal(decoded.profiles.mage.materials,101);
});
test('download link points to the validated nonempty blob and uses the correct filename',async()=>{
 const raw=makeBackup({warrior:{level:19}}),file=backupFile(raw),link={};
 const url=setDownloadLink(link,file,b=>{assert.equal(b.size,file.bytes);return 'blob:test'});
 assert.equal(url,'blob:test');assert.equal(link.href,url);assert.equal(link.download,file.name);
 assert.throws(()=>backupFile(raw.slice(0,100)));
});
