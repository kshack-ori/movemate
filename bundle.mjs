import {build} from 'esbuild';
import {readFile} from 'node:fs/promises';
await build({entryPoints:['worker/index.ts'],bundle:true,format:'esm',platform:'browser',outfile:'movemate.mjs',plugins:[{
 name:'raw-client',setup(b){
 b.onResolve({filter:/MoveMate\.html\?raw$/},()=>({path:'MoveMate.html',namespace:'client'}))
 b.onLoad({filter:/.*/,namespace:'client'},async()=>({contents:await readFile('MoveMate.html','utf8'),loader:'text'}))
 }
}]})
