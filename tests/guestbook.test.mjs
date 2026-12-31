import test from 'node:test'
import assert from 'node:assert/strict'
import {pages,guestbookIndex} from '../src/chapters.ts'
import {pagePath,readRoute} from '../src/routes.ts'
import {installGuestbook,fetchGuestbook} from '../src/guestbook.ts'

test('Une double page par recommandation, identifiée même quand deux signatures sont anonymes',()=>{
  const items=[1,4].map(id=>({id,author:'Anonyme',message:'Message '+id}))
  const url=new URL('https://example.com/cv/livre-d-or/recommandation-4/')
  assert.equal(readRoute(url).base.pathname,'/cv/')
  installGuestbook({items})
  assert.equal(pagePath(guestbookIndex),'livre-d-or/')
  assert.equal(pages.length,guestbookIndex+3)
  assert.equal(pages.at(-1).story,'Message 4')
  assert.equal(readRoute(url).index,guestbookIndex+2)
  installGuestbook({items:items.reverse()})
  assert.equal(readRoute(url).index,guestbookIndex+1)
  assert.throws(()=>installGuestbook({items:[items[0],items[0]]}))
  installGuestbook({items:[]})
  assert.equal(pages.length,guestbookIndex+1)
})

test('Le livre essaie toujours le relais et conserve une seule réponse valide même si l’URL change',async t=>{
  const api='https://example.org'
  const cache=new Map()
  const original=Object.getOwnPropertyDescriptor(globalThis,'localStorage')
  const storage={
    get length(){return cache.size},
    key:i=>[...cache.keys()][i],
    removeItem:key=>cache.delete(key),
    getItem:key=>cache.get(key)??null,
    setItem:(key,value)=>cache.set(key,value)
  }
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:storage})
  t.after(()=>{
    if(original)Object.defineProperty(globalThis,'localStorage',original)
    else delete globalThis.localStorage
    installGuestbook({items:[]})
  })
  let reply=()=>{throw new Error('hors ligne')}
  t.mock.method(globalThis,'fetch',(url)=>reply(url))
  await assert.rejects(fetchGuestbook(api),/hors ligne/)
  const data={items:[{id:7,author:'Test',message:'Première version'}]}
  cache.set('entre-les-lignes.guestbook.v1:'+api+'/recommendations',JSON.stringify(data))
  await fetchGuestbook(api)
  assert.deepEqual([...cache.keys()],['entre-les-lignes.guestbook.v1'])
  reply=url=>{
    assert.equal(url,api+'/recommendations')
    return Response.json(data)
  }
  await fetchGuestbook(api)
  assert.equal(cache.size,1)
  for(reply of [
    ()=>Response.json({items:[]},{status:503}),
    ()=>{throw new DOMException('timeout','TimeoutError')},
    ()=>new Response('{'),
    ()=>Response.json({items:[{}]})
  ]){
    installGuestbook({items:[]})
    await fetchGuestbook(api)
    assert.equal(pages.at(-1).story,'Première version')
  }
  const other='https://other.example.org'
  reply=()=>Response.json({items:[{...data.items[0],message:'Dernière version'}]})
  await fetchGuestbook(other)
  assert.equal(cache.size,1)
  reply=()=>Response.json({items:[{}]})
  await fetchGuestbook(api)
  assert.equal(pages.at(-1).story,'Dernière version')
  reply=()=>Response.json({items:[]})
  await fetchGuestbook(api)
  reply=()=>{throw new Error('hors ligne')}
  await fetchGuestbook(api)
  assert.equal(pages.length,guestbookIndex+1)
  storage.setItem=()=>{throw Error('quota')}
  reply=()=>Response.json(data)
  await fetchGuestbook(api)
  assert.equal(pages.at(-1).story,'Première version')
})
