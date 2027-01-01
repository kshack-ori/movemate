import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {test} from 'node:test'
import {runInNewContext} from 'node:vm'
const file=process.env.WORKER_PATH||'./movemate.mjs'
const w=(await import(file)).default
const db=new DatabaseSync(':memory:')
db.exec(readFileSync('drizzle/0000_petite_saracen.sql','utf8'))
const env={DB:{prepare:sql=>({bind:(...a)=>({first:k=>db.prepare(sql).get(...a)?.[k],run:()=>db.prepare(sql).run(...a)})})}}
const call=(who,body,path='/plan',method=body?'PUT':'GET',headers={},config=env)=>w.fetch(new Request('https://demo.test'+path,{headers:{'content-type':'application/json',...(who?{'oai-authenticated-user-id':who}:{}),...headers},method,body}),config)
const {defaults,rank,cities,types,roles}=runInNewContext(readFileSync('client/data.js','utf8')+';({defaults,rank,cities,types,roles})')
const body=JSON.stringify({...defaults(),started:true})
test('serves complete offline client',async()=>{let r=await call(null,null,'/');assert.equal(await r.text(),readFileSync('MoveMate.html','utf8'))})
test('no guest API access',async()=>{for(const path of ['/plan','/features','/places','/ask'])assert.equal((await call(null,null,path)).status,401)})
test('invalid plans rejected',async()=>{for(const data of ['x','{}','null','{"version":2,"city":"x","budget":1}'])assert.equal((await call('a',data)).status,400)})
test('oversize requests rejected',async()=>assert.equal((await call('a','x'.repeat(66000))).status,413))
test('cross-site writes rejected',async()=>assert.equal((await call('a',body,'/plan','PUT',{'sec-fetch-site':'cross-site'})).status,403))
test('write, read, update, isolate and delete',async()=>{
 assert.equal((await call('a',body)).status,204)
 assert.deepEqual(await(await call('a')).json(),JSON.parse(body))
 assert.equal(await(await call('b')).json(),null)
 await call('b',body);await call('a',JSON.stringify({...defaults(),budget:35000}))
 assert.equal((await(await call('a')).json()).budget,35000)
 assert.equal((await call('a',null,'/plan','DELETE')).status,204)
 assert.equal(await(await call('a')).json(),null)
 assert.equal((await(await call('b')).json()).budget,22000)
})
test('missing keys keep paid APIs off',async()=>{
 assert.deepEqual(await(await call('a',null,'/features')).json(),{gemini:false,places:false})
 for(const path of ['/places','/ask'])assert.equal((await call('a','{}',path,'POST')).status,503)
})
test('mock providers respond without exposing keys',async t=>{
 const cfg={...env,GEMINI_API_KEY:'fake-key',GOOGLE_PLACES_API_KEY:'mock-key'}
 t.mock.method(globalThis,'fetch',async url=>Response.json(url.includes('places.googleapis')?{places:[{displayName:{text:'Example'},formattedAddress:'Example road'}]}:url.includes('generateContent')?{candidates:[{content:{parts:[{text:'Hello'}]}}]}:{models:[{name:'models/gemini-3.5-flash',supportedGenerationMethods:['generateContent']}]}))
 for(const [path,b,word] of [['/ask',{question:'food',context:'Chennai'},'Hello'],['/places',{query:'library Bengaluru'},'Example']]){
 const res=await call('a',JSON.stringify(b),path,'POST',{},cfg)
 assert.equal(res.status,200);let str=await res.text();assert.ok(str.includes(word));assert.ok(!str.includes('-key'))
 }
})
test('all 54 city, priority and role combinations rank ten areas with valid balances',()=>{
 for(const city in cities)for(const priority of types)for(const role of roles){
 const a=rank({...defaults(),city,priority,role})
 assert.equal(a.length,10);assert.equal(new Set(a.map(x=>x.name)).size,10)
 a.forEach(x=>{assert.equal(x.left,14000-x.rent);assert.ok(x.score>=1&&x.score<=99)})
 assert.ok(a[0].left>=0)
 }
})
test('skip changes the top match and preserves chosen rent',()=>{
 const p=defaults(),top=rank(p)[0]
 p.votes[top.name]={value:-1,reason:'Too crowded'}
 assert.notEqual(rank(p)[0].name,top.name)
 p.selected=rank(p)[0].name;p.cost[0]=7000
 assert.equal(rank(p).find(x=>x.name===p.selected).left,7000)
})
