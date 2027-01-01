import w from './movemate.mjs'
import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const db=new DatabaseSync(':memory:')
db.exec(readFileSync('drizzle/0000_petite_saracen.sql','utf8'))
const env={DB:{prepare:sql=>({bind:(...a)=>({first:k=>db.prepare(sql).get(...a)?.[k],run:()=>db.prepare(sql).run(...a)})})}}
const call=(who,body)=>w.fetch(new Request('https://demo.test/plan',{headers:{'content-type':'application/json',...(who?{'oai-authenticated-user-id':who}:{})},method:body?'PUT':'GET',body}),env)
assert.equal((await call()).status,401)
assert.equal((await call('a','invalid')).status,400)
assert.equal((await call('a','{"city":"Chennai"}')).status,204)
assert.equal((await (await call('a')).json()).city,'Chennai')
assert.equal(await (await call('b')).json(),null)
assert.match(await (await w.fetch(new Request('https://demo.test/'),env)).text(),/MoveMate/)
console.log('6 checks passed')
