import {defineConfig} from 'vite';
import {fileURLToPath} from 'node:url';
// A separate build entry, never linked by the normal game title or roster.
export default defineConfig({build:{rollupOptions:{input:{main:fileURLToPath(new URL('./index.html',import.meta.url)),fenrirLab:fileURLToPath(new URL('./fenrir-lab.html',import.meta.url))}}}});
