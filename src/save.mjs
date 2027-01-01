// Self-contained versioned backup for seven local character profiles.
// Checksum detects incomplete/corrupted copies; it is not authentication.
import {sanitizeProfile} from './engine.mjs';
const legacyJobs=['warrior','mage','archer'];
const v2Jobs=[...legacyJobs,'fox'];
const v3Jobs=[...v2Jobs,'cat'];
const v4Jobs=[...v3Jobs,'flower'];
const v5Jobs=[...v4Jobs,'summoner'];
const v6Jobs=[...v5Jobs,'lancer'];
const v7Jobs=[...v6Jobs,'fenrir'];
export const jobs=[...v7Jobs,'water'];
const jobsFor=v=>v===1?legacyJobs:v===2?v2Jobs:v===3?v3Jobs:v===4?v4Jobs:v===5?v5Jobs:v===6?v6Jobs:v===7?v7Jobs:jobs;
const checksum=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return (h>>>0).toString(16).padStart(8,'0');};
export const profileKey=j=>'forest-mvp2-profile-'+j;
export function makeBackup(profiles,now=Date.now()){
 const payload={version:8,date:now,profiles:Object.fromEntries(jobs.map(j=>[j,sanitizeProfile(profiles[j],j)]))};
 return JSON.stringify({app:'forest-expedition',checksum:checksum(JSON.stringify(payload)),payload});
}
export function parseBackup(raw){
 if(typeof raw!=='string'||raw.length>500000)throw new Error('備份格式不正確或過大');
 let v;try{v=JSON.parse(raw);}catch{throw new Error('備份內容不完整，請重新複製或選擇檔案');}
 if(v?.app!=='forest-expedition'||![1,2,3,4,5,6,7,8].includes(v.payload?.version)||typeof v.payload.profiles!=='object'||!v.payload.profiles||jobsFor(v.payload.version).some(j=>!v.payload.profiles[j]||typeof v.payload.profiles[j]!=='object'||!Number.isInteger(v.payload.profiles[j].level))||v.checksum!==checksum(JSON.stringify(v.payload)))throw new Error('不是有效的森隙遠征備份，原存檔不變');
 return {version:v.payload.version,date:v.payload.date,profiles:Object.fromEntries(jobs.map(j=>[j,sanitizeProfile(v.payload.profiles[j],j)]))};
}
export function restoreBackup(storage,raw){
 const parsed=parseBackup(raw),previous=Object.fromEntries(jobs.map(j=>[j,storage.getItem(profileKey(j))]));
 // Save an undo snapshot before modifying any character records.
 const former=Object.fromEntries(jobs.map(j=>{try{return[j,JSON.parse(previous[j]||'null')]}catch{return[j,null]}}));
 storage.setItem('forest-previous-backup',makeBackup(former));
 try{for(const j of jobsFor(parsed.version))storage.setItem(profileKey(j),JSON.stringify(parsed.profiles[j]));}
 catch(error){for(const j of jobs)try{if(previous[j]===null)storage.removeItem(profileKey(j));else storage.setItem(profileKey(j),previous[j]);}catch{}throw new Error('裝置儲存空間不足，無法完整還原。請保留原備份。');}
 return parsed;
}
