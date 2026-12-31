import test from 'node:test'
import assert from 'node:assert/strict'
import {once} from 'node:events'
import {createApi} from './server.mjs'

async function start(t,rows){
  const source='data:application/json,'+encodeURIComponent(JSON.stringify(rows))
  const api=createApi(source).listen(0,'127.0.0.1')
  await once(api,'listening')
  t.after(()=>api.close())
  return 'http://127.0.0.1:'+api.address().port+'/recommendations'
}

test('Lecture seule, anonymat et sélection des champs publics',async t=>{
  const row={id:1,fullName:'Exemple',role:'Poste',society:'Équipe',message:'Test',email:'secret',picture:'privé'}
  const url=await start(t,[{...row,anonyme:false},{...row,id:2,anonyme:true},{...row,id:3}])
  const res=await fetch(url)
  assert.equal(res.headers.get('access-control-allow-origin'),'*')
  assert.deepEqual(await res.json(),{items:[
    {id:1,author:'Exemple',role:'Poste · Équipe',message:'Test'},
    {id:2,author:'Anonyme',message:'Test'},{id:3,author:'Anonyme',message:'Test'}
  ]})
  for(const method of ['POST','PUT','PATCH','DELETE'])assert.equal((await fetch(url,{method})).status,405)
})

test('Une erreur de la source ne révèle pas son contenu',async t=>{
  const res=await fetch(await start(t,{error:'privé'}))
  assert.equal(res.status,502)
  assert.deepEqual(await res.json(),{error:'source_unavailable'})
})
