import {build} from 'esbuild'
import fs from 'node:fs'
const result=await build({stdin:{contents:"import React from 'react'; import {createRoot} from 'react-dom/client';import Page from './app/page';createRoot(document.getElementById('app')).render(<Page/>);",loader:'tsx',resolveDir:process.cwd()},bundle:true,minify:true,jsx:'automatic',write:false,platform:'browser',legalComments:'inline',define:{'process.env.NODE_ENV':'"production"'}})
const css=fs.readdirSync('.next/static/css').filter(n=>n.endsWith('.css')).map(n=>fs.readFileSync('.next/static/css/'+n,'utf8')).join('')
const js=result.outputFiles[0].text.replace(/<\/script/ig,'<\\/script')
new Function(js)
fs.writeFileSync(process.env.MOVEMATE_OUTPUT||'MoveMate-V4.html','<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>MoveMate | Relocation planner</title><style>'+css+'</style><body><div id="app"></div><script>'+js+'</script></body></html>')
