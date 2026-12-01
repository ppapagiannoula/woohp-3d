import {defineConfig} from 'vite';
// `npm run build`     -> dist/      standalone site (works from any sub-folder)
// `npm run build:lib` -> dist-lib/  single ES module for embedding (Angular etc.)
export default defineConfig(({mode})=>mode==='lib'
 ?{build:{outDir:'dist-lib',lib:{entry:'src/lib.js',formats:['es'],fileName:()=>'whoop3d.js'}}}
 :{base:'./'});
