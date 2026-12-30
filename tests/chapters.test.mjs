import {test} from 'node:test'
import assert from 'node:assert/strict'
import {chapters,clients,pages,evaluate,portrait} from '../src/chapters.ts'
import {pageOf,restoreProgress} from '../src/session.ts'

test('Le parcours conserve les huit étapes et quatre contrats de la même agence',()=>{
  assert.deepEqual(pages.map(c=>c.id),['atelier','santiane','ice','azuriel','doctissimo','norsys','daftlink','iris'])
  assert.deepEqual(clients.map(c=>c.id),['orange','cnda','cpam','euclyde'])
  for(const client of clients)assert.equal(pages[pageOf(chapters.indexOf(client))].id,'norsys')
  assert.equal(pages[4].date,'2017 — 2019')
  assert.equal(new Set(chapters.map(c=>c.id)).size,chapters.length)
})

for(const c of chapters)test(c.id+' · tous les choix, indices, reprise et fin',()=>{
  let picks=[]
  for(const step of c.steps) {
    assert.equal(step.choices.length,3)
    const good=step.correct===-1?2:step.correct
    for(let i=0;i<step.choices.length;i++) {
      const result=evaluate(c,picks,i)
      if(i===good||step.correct===-1){
        assert.deepEqual(result.picks,[...picks,i])
        assert.equal(result.message,'')
      } else {
        assert.equal(result.picks,picks)
        assert.ok(result.message.length>0)
      }
    }
    picks=evaluate(c,picks,good).picks
    assert.deepEqual(restoreProgress(JSON.stringify({[c.id]:picks}))[c.id],picks)
  }
  assert.equal(picks.length,3)
  assert.equal(evaluate(c,picks,0).picks,picks)
})

test('Un portrait est disponible pour chaque combinaison',()=>{
  for(const [i,s] of chapters[0].steps.entries())assert.equal(s.choices.length,portrait[i].length)
})
test('Les sauvegardes inconnues ou invalides restent sans effet',()=>{
  assert.deepEqual(restoreProgress('{'),{})
  assert.deepEqual(restoreProgress('{"unknown": [1], "santiane":[1,2,1], "atelier":[null]}'),{santiane:[1],atelier:[]})
})
