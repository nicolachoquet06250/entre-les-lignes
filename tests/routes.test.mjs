import test from 'node:test'
import assert from 'node:assert/strict'
import {indices,metadata,pagePath,readRoute} from '../src/routes.ts'
import {pages} from '../src/chapters.ts'

const base=new URL('https://example.org/entre-les-lignes/')

test('Chaque double page a une adresse unique, y compris hors ligne',()=>{
  assert.equal(new Set(indices.map(pagePath)).size,pages.length+1)
  assert.equal(pagePath(0),'')
  assert.equal(pagePath(pages.findIndex(p=>p.id==='orange')),'norsys/orange/')
  for(const index of indices){
    const path=pagePath(index)
    for(const suffix of ['','index.html','?source=test','#test']){
      const route=readRoute(new URL(path+suffix,base))
      assert.equal(route.index,index)
      assert.equal(route.base.href,base.href)
    }
    const offline=readRoute(new URL('file:///livre/index.html#'+path))
    assert.equal(offline.index,index)
    assert.equal(offline.base.href,'file:///livre/index.html')
  }
})

test('Les aperçus Open Graph et Twitter suivent la page et partagent le logo',()=>{
  for(const i of indices){
    const {url,title,tags}=metadata(i,base)
    assert.equal(url,new URL(pagePath(i),base).href)
    assert.equal(tags['og:url'],url)
    if(i>0)assert.ok(title.includes(pages[i].title))
    for(const prefix of ['og','twitter']){
      assert.equal(tags[prefix+':title'],title)
      assert.ok(tags[prefix+':description'].length>30)
      assert.equal(tags[prefix+':image'],base.href+'partage.png')
    }
  }
})

test('Le fichier autonome mémorise les pages dans le fragment sans changer de fichier',async t=>{
  const file='file:///livre/index.html'
  const location=new URL(file+'#norsys/orange/')
  const entries=[]
  const doc={querySelector:()=>null,createElement:()=>({setAttribute(){}}),head:{append(){}}}
  for(const [key,value] of Object.entries({location,document:doc,history:{
    pushState(_state,_title,url){entries.push(url.href);location.href=url.href}
  }})){
    const original=Object.getOwnPropertyDescriptor(globalThis,key)
    Object.defineProperty(globalThis,key,{configurable:true,value})
    t.after(()=>{if(original)Object.defineProperty(globalThis,key,original);else delete globalThis[key]})
  }
  const {initialIndex,publishPage}=await import('../src/navigation.ts')
  assert.equal(pages[initialIndex].title,'Orange')
  publishPage(initialIndex)
  publishPage(initialIndex-1)
  publishPage(0)
  assert.deepEqual(entries,[file+'#norsys/',file])
})

test('Chaque page a un titre et une description uniques sur les deux réseaux',()=>{
  const cards=indices.map(index=>metadata(index,base).tags)
  for(const key of ['og:title','og:description','twitter:title','twitter:description']){
    assert.equal(new Set(cards.map(card=>card[key])).size,indices.length,key)
  }
})
