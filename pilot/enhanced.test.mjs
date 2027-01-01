import {build} from 'esbuild'
import {test} from 'node:test'
import assert from 'node:assert/strict'
const bundle=async file=>{
 const r=await build({entryPoints:[file],bundle:true,write:false,platform:'node',format:'esm'})
 return import('data:text/javascript;base64,'+Buffer.from(r.outputFiles[0].contents).toString('base64'))
}
const {evaluate,simulate,setup,areas,discoveries,milestones,localStop}=await bundle('app/logic.ts')
const {sample,initial,get}=await bundle('app/city.ts')
const m={p:sample,cfg:setup,ids:initial(sample),skip:[]}
const evaluateRoute=(await bundle('app/api/evaluate/route.ts')).POST
const walk=(await bundle('app/api/walk/route.ts')).POST
const req=(body)=>new Request('http://localhost/',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)})
test('five matches in sample DNA',()=>assert.equal(evaluate(m).dna.filter(x=>x.yes).length,5))
test('rent included only once and deposit separated',()=>assert.deepEqual(evaluate(m).bill,{monthly:15700,held:19000,oneOff:4000,first:38700}))
test('monthly bills and move-in expenses stay separate',()=>{const b=evaluate({...m,cfg:{...setup,extras:500,broker:800}}).bill;assert.equal(b.first,40000);assert.equal(b.monthly,16200)})
test('commute protection when budget changes',()=>{const r=simulate(m,15000,12,40,0,0,'');assert.equal(r.sum,14900);assert.equal(r.next[1],'bus');assert.equal(r.next[3],'park')})
test('cooking at home adds actual grocery estimate',()=>assert.equal(simulate(m,20000,6,40,180,0,'').sum,15580))
test('changing area only replaces rent',()=>assert.equal(simulate(m,20000,12,40,0,4,'').sum,12700))
test('incompatible quiet and social goals trigger a choice',()=>assert.ok(evaluate({...m,cfg:{...setup,goals:[1,2]}}).conflicts.some(x=>x.action==='priority')))
test('first 72 hours cover essentials, routine and exploration',()=>{let a=milestones(m);assert.equal(a.length,3);assert.equal(a.flat().length,12);assert.ok(a[1].some(([i])=>i==='say'));assert.ok(a[2].some(([i])=>i==='discover'))})
test('discovery pace grows over four weeks',()=>assert.deepEqual([0,1,2,3].map(week=>discoveries({...m,cfg:{...setup,week}}).filter(v=>v.new).length),[1,2,2,3]))
test('all five area profiles respect walking thresholds',()=>{for(const r of evaluate(m).results)assert.equal(r.near,setup.must.filter(i=>areas[r.index].mins[i]<=15).length)})
test('other neighbourhoods use searches instead of Jayanagar listings',()=>assert.ok(localStop(get('dosa'),2).search))
test('backend returns matching evaluation and rejects invalid indexes',async()=>{assert.deepEqual((await(await evaluateRoute(req(m))).json()).analysis,evaluate(m));assert.equal((await evaluateRoute(req({...m,cfg:{...setup,area:8}}))).status,400)})
test('walk route returns unavailable without a key',async()=>{delete process.env.GOOGLE_PLACES_API_KEY;assert.equal((await walk(req({area:0,landmark:'Metro station',service:1}))).status,503)})
test('walking results ignore missing durations and round up partial minutes',async t=>{
 process.env.GOOGLE_PLACES_API_KEY='test'
 let count=0;t.mock.method(globalThis,'fetch',async()=>Response.json(count++?{places:[{},{}],routingSummaries:[{legs:[{duration:'901s'}]},{}]}:{places:[{location:{latitude:12,longitude:77}}]}))
 const res=await(await walk(req({area:0,landmark:'Metro',service:0}))).json()
 assert.equal(res.results.length,1);assert.equal(res.results[0].minutes,16)
})
