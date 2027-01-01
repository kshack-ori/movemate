import {test} from 'node:test'
import assert from 'node:assert/strict'
import {sample,ranked,initial,spend,checklist,protect,places} from './app/city.ts'
const picks=initial(sample)
test('sample budget',()=>{assert.deepEqual(picks,['dosa','metro','hospital','park']);assert.equal(spend(sample,picks),15700)})
test('protect the walk at ₹15000',()=>{let x=protect(sample,picks,15000);assert.deepEqual(x.next,['dosa','bus','hospital','park']);assert.equal(x.sum,14900);assert.equal(x.changes,1)})
test('explain infeasible limits',()=>assert.equal(protect(sample,picks,14000).over,900))
test('skip respected in budget test',()=>assert.equal(protect(sample,picks,15000,['bus']).over,700))
test('keep choices if current budget fits',()=>assert.equal(protect(sample,picks,17000).changes,0))
test('exclude non vegetarian dishes',()=>assert.ok(ranked({...sample,diet:'Vegetarian'},0).every(x=>x.veg)))
test('checklist updates on both travel days',()=>{const plan=checklist(sample,protect(sample,picks,15000).next);assert.equal(plan.length,3);assert.ok(plan.slice(0,2).every(day=>day.some(([id])=>id==='bus')));assert.ok(plan[2].some(([id])=>id==='park'))})
test('catalogue has unique IDs',()=>assert.equal(new Set(places.map(x=>x.id)).size,places.length))
test('skip replaces the first match',()=>assert.notEqual(ranked(sample,1,['metro'])[0].id,'metro'))
