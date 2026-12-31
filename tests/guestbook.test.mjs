import test from 'node:test'
import assert from 'node:assert/strict'
import {pages,guestbookIndex} from '../src/chapters.ts'
import {pagePath,readRoute} from '../src/routes.ts'
import {installGuestbook} from '../src/guestbook.ts'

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
