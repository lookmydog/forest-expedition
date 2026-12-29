import {defineConfig} from 'vite';
import {fileURLToPath} from 'node:url';
import {rmSync} from 'node:fs';
import {resolve} from 'node:path';
// The stage-20 boss trial is public. The separate playable-Fenrir character
// experiment is still developer-only and excluded from standard builds.
export default defineConfig(({mode})=>{
 const enabled=mode==='fenrir-lab'||mode==='fenrir-boss-lab';
 const input={main:fileURLToPath(new URL('./index.html',import.meta.url))};
 if(enabled)input.fenrirLab=fileURLToPath(new URL('./fenrir-lab.html',import.meta.url));
 let outDir;
 return {build:{rollupOptions:{input}},plugins:[{
  name:'exclude-fenrir-lab-from-production',apply:'build',
  configResolved(config){outDir=resolve(config.root,config.build.outDir);},
  closeBundle(){if(!enabled){rmSync(resolve(outDir,'art/fenrir-lab'),{recursive:true,force:true});rmSync(resolve(outDir,'fenrir-lab.html'),{force:true});}}
 }]};
});
