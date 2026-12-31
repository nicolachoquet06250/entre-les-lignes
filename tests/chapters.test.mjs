import {test} from 'node:test'
import assert from 'node:assert/strict'
import {chapters,missions,pages,projectIndex,firstProject,directoryFor,projectRows,projectLink,contentsRows,contentsLink,levelAt,evaluate,portrait} from '../src/chapters.ts'
import {pageOf,restoreProgress} from '../src/session.ts'

test('Les cinq chapitres regroupent les expériences et les quatre clients et l’atelier IA de Norsys',()=>{
  const openings=pages.filter(p=>p.entries)
  assert.deepEqual(openings.map(p=>p.title),['Alternances','Norsys','Entreprendre et transmettre','Projets personnels','Livre d’or'])
  assert.deepEqual(openings[0].entries.map(c=>c.title),['Santiane','ICE Computer','Azuriel / Ovadys','Doctissimo'])
  assert.deepEqual(missions.map(c=>c.id),['orange','cnda','cpam','euclyde','ia'])
  assert.deepEqual(openings[1].entries,missions)
  assert.equal(pages[pageOf(11)+1].id,'ia')
  assert.equal(pages[pageOf(11)+2].section,3)
  assert.equal(pages[pageOf(5)+1].id,'orange')
  assert.equal(pages[pageOf(4)].date,'Août 2017 – août 2019')
  assert.equal(pages[0].id,'atelier')
  assert.equal(pages.filter(p=>!p.project&&!p.directory).length,chapters.length+openings.length)
  assert.equal(new Set(pages.map(c=>c.id)).size,pages.length)
  for(const intro of openings){
    const first=intro.directory===0?firstProject:pages.indexOf(intro)+1
    assert.deepEqual(pages.slice(first,first+intro.entries.length).map(p=>p.id),intro.entries.map(c=>c.id))
  }
  chapters.forEach((c,level)=>{
    assert.equal(pages[pageOf(level)].id,c.id)
    assert.equal(levelAt(pageOf(level)),level)
  })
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

test('Le sommaire suit le prologue et dessert chaque double page',()=>{
  assert.deepEqual(pages.slice(0,3).map(p=>p.title),['Nicolas Choquet','Sommaire','Alternances'])
  const links=[]
  for(const left of [true,false]){
    for(const {page,index,y} of contentsRows(left)){
      const link=contentsLink(left,1-y/1280)
      assert.deepEqual(link,{action:'page-'+index,label:page.title})
      links.push(page.id)
    }
  }
  assert.deepEqual(links,pages.filter(p=>p.id!=='contents'&&!p.project&&!p.directory).map(p=>p.id))
})

test('Le sommaire du chapitre 04 dessert toutes les fiches et le CRM reste chez Azuriel',()=>{
  const links=[]
  for(let directory=0;directory<3;directory++)for(const left of [true,false]){
    for(const {index,y,project} of projectRows(left,directory)){
      assert.equal(directoryFor(index),projectIndex+directory)
      assert.ok(y>290&&y<1140)
      assert.equal(pages[index].project,project)
      assert.doesNotMatch(project.title,/CRM|Santiane|ICE Computer|Doctissimo|ATOL|Ovadys/i)
      assert.deepEqual(projectLink(left,1-y/1280,directory),{action:'page-'+index,label:project.title})
      links.push(project)
    }
  }
  assert.equal(links.length,30)
  assert.deepEqual(links,pages[projectIndex].entries)
  assert.equal(pages[projectIndex-1].id,'iris')
  assert.match(pages.find(p=>p.id==='azuriel').story,/Keyyo.*Gmail/)
})
