import test from 'node:test'
import assert from 'node:assert/strict'
import sharp from 'sharp'
import { projects } from '../src/projects.ts'

test('Les crédits du livre suivent les associations de projets fournies',()=>{
  const names={
    valse:'Laura Valcz',arduinoblock:'Nicolas Colin',nodeworld:'Ruby Mignot',
    gognito:'Ruby Mignot','soph-ia':'Jean-Benoît Murat'
  }
  for(const [id,name] of Object.entries(names)){
    const project=projects.find(p=>p.id===id)
    assert.ok(project?.contributors?.some(person=>person.name===name),id)
  }
})

test('Les portraits référencés sont disponibles localement et décodables',async()=>{
  for(const project of projects){
    for(const {photo} of project.contributors??[]){
      if(photo)await sharp('src/contributors/'+photo).metadata()
    }
  }
})

test('Les cinq fiches utilisent les vignettes LinkedIn fournies',()=>{
  const photo=id=>projects.find(p=>p.id===id)?.contributors?.[0].photo
  assert.equal(photo('valse'),'laura-valcz.jpg')
  assert.equal(photo('arduinoblock'),'nicolas-colin.jpg')
  assert.equal(photo('nodeworld'),'ruby-mignot.jpg')
  assert.equal(photo('gognito'),photo('nodeworld'))
  assert.equal(photo('soph-ia'),'avatar-generique.jpg')
})
