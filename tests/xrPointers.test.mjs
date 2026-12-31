import test from 'node:test'
import assert from 'node:assert/strict'
import { NullEngine } from '@babylonjs/core/Engines/nullEngine.js'
import { Scene } from '@babylonjs/core/scene.js'
import { Observable } from '@babylonjs/core/Misc/observable.js'
import { CreatePlane } from '@babylonjs/core/Meshes/Builders/planeBuilder.js'
import { connectPointers } from '../src/xrPointers.ts'

test('VR · visée, gâchettes indépendantes, perte de suivi et nouvelle session',t=>{
  const engine=new NullEngine()
  const scene=new Scene(engine)
  const manager={
    onXRSessionInit:new Observable(),onXRSessionEnded:new Observable(),
    onXRFrameObservable:new Observable(),referenceSpace:{},worldScalingFactor:1
  }
  const actions=[]
  const disconnect=connectPointers(scene,manager,a=>actions.push(a))
  t.after(()=>{disconnect();scene.dispose();engine.dispose()})
  for(const [x,action] of [[-.3,'prev'],[.3,'answer-1']]){
    const tile=CreatePlane(action,{size:.2},scene)
    tile.metadata={action}
    tile.position.set(x,1.5,1)
    tile.computeWorldMatrix(true)
  }
  const left={targetRaySpace:{x:-.3}},right={targetRaySpace:{x:.3}}
  const session=new EventTarget()
  session.inputSources=[left,right]
  const frame={getPose(space,ref){
    assert.equal(ref,manager.referenceSpace)
    if(space.lost)return null
    const a=space.angle??0,c=Math.cos(a),s=Math.sin(a)
    return {transform:{matrix:[c,0,-s,0,0,1,0,0,s,0,c,0,space.x,1.5,-.2,1]}}
  }}
  const press=inputSource=>session.dispatchEvent(Object.assign(new Event('selectstart'),{inputSource,frame}))
  const tick=()=>manager.onXRFrameObservable.notifyObservers(frame)
  manager.onXRSessionInit.notifyObservers(session)
  tick()
  const dots=()=>scene.meshes.filter(m=>m.name==='Cible VR'&&m.isVisible)
  assert.equal(dots().length,2)
  assert.ok(Math.abs(dots()[0].position.z-1)<.001)
  press(right)
  press(left)
  left.targetRaySpace.lost=true
  right.targetRaySpace.x=0
  tick()
  assert.equal(dots().length,1)
  press(left)
  press(right)
  assert.deepEqual(actions,['answer-1','prev'])
  session.inputSources=[right]
  tick()
  assert.equal(scene.meshes.length,4)
  manager.onXRSessionEnded.notifyObservers()
  assert.equal(scene.meshes.length,2)
  // Aim diagonally from the centre at the right tile.
  right.targetRaySpace.angle=-Math.atan(.3/.8)
  press(right)
  manager.onXRSessionInit.notifyObservers(session)
  press(right)
  disconnect()
  press(right)
  assert.deepEqual(actions,['answer-1','prev','answer-1'])
})

test('VR · le panneau reste utilisable quand on marche près du décor',t=>{
  const engine=new NullEngine()
  const scene=new Scene(engine)
  const manager={onXRSessionInit:new Observable(),onXRSessionEnded:new Observable(),
    onXRFrameObservable:new Observable(),worldScalingFactor:1}
  const actions=[]
  const disconnect=connectPointers(scene,manager,a=>actions.push(a),()=>true)
  t.after(()=>{disconnect();scene.dispose();engine.dispose()})
  function tile(z,action,group){
    const mesh=CreatePlane(action,{size:1},scene)
    mesh.metadata={action}
    mesh.renderingGroupId=group
    mesh.position.z=z
    mesh.computeWorldMatrix(true)
    return mesh
  }
  tile(.2,'enter',0)
  tile(.4,'student',0)
  const hud=tile(1,'return',1)
  const session=new EventTarget()
  const frame={getPose:()=>({transform:{matrix:[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]}})}
  manager.onXRSessionInit.notifyObservers(session)
  const press=()=>session.dispatchEvent(Object.assign(new Event('selectstart'),{inputSource:{},frame}))
  press()
  hud.setEnabled(false)
  press()
  assert.deepEqual(actions,['return','student'])
})
