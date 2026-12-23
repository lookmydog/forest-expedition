// Export the exact validated snapshot, never a second serialization or an empty file.
import {parseBackup} from './save.mjs';
export function backupFile(raw,now=new Date()){
 const data=parseBackup(raw);
 const stamp=now.toISOString().replace(/[:.]/g,'-').slice(0,19);
 const name='forest-expedition-'+stamp+'.json';
 const blob=new Blob([raw],{type:'application/json;charset=utf-8'});
 return {name,blob,bytes:blob.size,version:data.version};
}
export function setDownloadLink(anchor,file,createUrl=blob=>URL.createObjectURL(blob)){
 const url=createUrl(file.blob);
 anchor.href=url;anchor.download=file.name;
 return url;
}
