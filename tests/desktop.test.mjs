import test from 'node:test'
import assert from 'node:assert/strict'
import {desktopState,desktopAction,desktopControls,desktopHit,width,height} from '../src/desktop.ts'
import {pages,contentsIndex} from '../src/chapters.ts'
import {pickAction} from '../src/xrPointers.ts'

test('Portable VR · chaque bouton actif correspond à sa cible et les marges restent inertes',()=>{
  for(let i=-1;i<pages.length;i++){
    const controls=desktopControls(i,true)
    const controlAt=(u,v)=>desktopHit(controls,u,v)
    const pickedMesh={metadata:{action:'desktop',controlAt}}
    const hit=(x,y)=>pickAction({pickedMesh,getTextureCoordinates:()=>({x:x/width,y:1-y/height})})
    assert.equal(hit(10,10),undefined)
    for(const b of controls){
      assert.ok(b.x>=0&&b.y>=0&&b.x+b.w<=width&&b.y+b.h<=height)
      for(const f of [.05,.5,.95])assert.equal(hit(b.x+b.w*f,b.y+b.h*f)?.action,b.disabled?undefined:b.action)
    }
    assert.equal(!!controls.find(b=>b.action==='prev').disabled,i===-1)
    assert.equal(!!controls.find(b=>b.action==='next').disabled,i===pages.length-1)
    assert.equal(controls.filter(b=>b.selected).length,i<0?0:1)
  }
})
test('Portable VR · sommaire, chapitres, son et accès contextuel',()=>{
  const controls=desktopControls(contentsIndex,false)
  assert.equal(controls.find(b=>b.selected).action,'contents')
  assert.equal(controls.find(b=>b.action==='sound').label,'Son activé')
  assert.equal(controls.find(b=>b.action==='enter').label,'Lire le chapitre 1')
  assert.deepEqual(controls.filter(b=>b.section!==undefined).map(b=>b.action),
    pages.flatMap((p,i)=>i===0||p.entries?['page-'+i]:[]))
})

test('Portable VR · la barre des tâches reste accessible après réduction et fermeture',()=>{
  const d=desktopState()
  const controls=()=>desktopControls(0,true,d)
  desktopAction(d,'resize')
  for(const b of controls()){
    assert.equal(desktopHit(controls(),(b.x+b.w/2)/width,1-(b.y+b.h/2)/height)?.action,b.action)
  }
  desktopAction(d,'minimize')
  assert.deepEqual(controls().map(b=>b.action),['start','reader','quit','sound'])
  desktopAction(d,'reader')
  assert.equal(d.status,'open')
  assert.equal(d.small,true)
  desktopAction(d,'close')
  assert.equal(d.status,'closed')
  desktopAction(d,'start')
  assert.ok(controls().some(b=>b.action==='launch'))
  desktopAction(d,'launch')
  assert.deepEqual(d,desktopState())
})

test('Portable VR · le menu masque les commandes du lecteur et transmet le sommaire',()=>{
  const d=desktopState()
  desktopAction(d,'start')
  assert.ok(!desktopControls(0,false,d).some(b=>b.action==='next'))
  desktopAction(d,'start')
  assert.equal(d.menu,false)
  desktopAction(d,'close')
  desktopAction(d,'start')
  assert.equal(desktopAction(d,'contents'),false)
  assert.deepEqual(d,desktopState())
})

test('Portable VR · micro et départ réservés à un salon actif',()=>{
  const d=desktopState()
  desktopAction(d,'start')
  const controls=()=>desktopControls(0,true,d)
  assert.ok(!controls().some(b=>b.action==='mic'))
  d.room='ABCD23'
  for(const action of ['mic','disconnect']){
    const b=controls().find(c=>c.action===action)
    assert.equal(desktopHit(controls(),(b.x+b.w/2)/width,1-(b.y+b.h/2)/height)?.action,action)
  }
  d.mic=true
  assert.equal(controls().find(b=>b.action==='mic').label,'Couper le micro')
})
