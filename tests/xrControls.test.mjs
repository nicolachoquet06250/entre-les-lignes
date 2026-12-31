import test from 'node:test'
import assert from 'node:assert/strict'
import { readingWalk, glassDistance, questBackButton, sticks, walkRoom, controllerProfile } from '../src/xrControls.ts'
import profiles from '@webxr-input-profiles/assets/dist/profiles/profilesList.json' with {type:'json'}

function pad(handedness,axes){
  return {handedness,targetRayMode:'tracked-pointer',gripSpace:{},gamepad:{mapping:'xr-standard',axes},profiles:['meta-quest-touch-plus','oculus-touch-v3']}
}

test('VR · sticks indépendants, zone morte, déconnexion et pavé tactile',()=>{
  const left=pad('left',[1,1,.05,-1]),right=pad('right',[1,0,-1,.3])
  assert.deepEqual(sticks([right,left]),{x:0,z:1,turn:-1})
  assert.deepEqual(sticks([right]),{x:0,z:0,turn:-1})
  right.gamepad.connected=false
  assert.deepEqual(sticks([right,pad('left',[1,1])]),{x:0,z:0,turn:0})
})

test('VR · direction du regard, vitesse diagonale et limites communes avec l’écran',()=>{
  const p={x:0,z:0}
  walkRoom(p,0,1,Math.PI/2,.5)
  assert.ok(Math.abs(p.x-.95)<1e-8 && Math.abs(p.z)<1e-8)
  const q={x:0,z:0}
  walkRoom(q,1,1,0,.5)
  assert.ok(Math.abs(Math.hypot(q.x,q.z)-.95)<1e-8)
  walkRoom(q,1,1,0,10)
  assert.deepEqual(q,{x:2.54,z:1.07})
  walkRoom(q,-1,-1,0,10)
  assert.deepEqual(q,{x:-2.61,z:-3.32})
})

test('VR · profil du casque, aucune manette sur téléphone ou en suivi des mains',()=>{
  const source=pad('left',[])
  const pick=(ua,changes={})=>controllerProfile({...source,...changes},profiles,ua)
  assert.equal(pick('Android Mobile OculusBrowser Quest 3'),'meta-quest-touch-plus')
  assert.equal(pick('Quest 3',{profiles:['oculus-touch-v3']}),'meta-quest-touch-plus')
  assert.equal(pick('Quest 3',{profiles:['meta-quest-touch-pro']}),'meta-quest-touch-pro')
  assert.equal(pick('Android Pico 4',{profiles:['pico-4']}),'pico-4')
  assert.equal(pick('Desktop',{profiles:['unknown','valve-index']}),'valve-index')
  assert.equal(pick('Android Mobile Chrome'),undefined)
  assert.equal(pick('iPhone'),undefined)
  assert.equal(pick('Quest',{hand:{}}),undefined)
  assert.equal(pick('Quest',{targetRayMode:'screen'}),undefined)
  assert.equal(pick('Desktop',{profiles:['generic-trigger']}),undefined)
})

test('Quest · B revient au livre puis recule une page par pression',()=>{
  const back=questBackButton()
  const right=pad('right',[])
  const button={pressed:true}
  right.gamepad.buttons=Array(5).fill({pressed:false}).concat(button)
  const state={inside:true,index:1,busy:false}
  assert.equal(back([{...right,handedness:'left'}],state),undefined)
  assert.equal(back([{...right,profiles:['pico-4']}],state),undefined)
  assert.equal(back([right],state,0),undefined)
  assert.equal(back([right],state,321),'return')
  assert.equal(back([right],state,700),undefined)
  state.inside=false
  button.pressed=false
  back([right],state,710)
  button.pressed=true
  assert.equal(back([right],state,800),undefined)
  button.pressed=false
  assert.equal(back([right],state,1140),'prev')
})

test('Quest · double B ouvre uniquement le sommaire, même dans une scène ou sur la couverture',()=>{
  for(const [inside,index] of [[true,8],[false,5],[false,-1]]){
    const back=questBackButton(),right=pad('right',[])
    const state={inside,index,busy:false}
    const press=(pressed,time)=>{
      right.gamepad.buttons=[,,,,,{pressed}]
      return back([right],state,time)
    }
    assert.equal(press(true,0),undefined)
    assert.equal(press(false,90),undefined)
    assert.equal(press(true,240),'contents')
    assert.equal(press(false,600),undefined)
    press(true,700)
    back([],state,750)
    assert.equal(press(false,1100),undefined)
    press(true,1200)
    state.busy=true
    press(false,1250)
    state.busy=false
    assert.equal(press(false,1600),undefined)
  }
})

function localHead({yaw,offsetX,offsetZ},head){
  const x=head.x-offsetX,z=head.z-offsetZ
  const c=Math.cos(yaw),s=Math.sin(yaw)
  return [x*c+z*s,z*c-x*s].map(n=>Math.round(n*1e8)/1e8)
}

test('Bureau VR · les quatre angles bloquent le regard à 25 cm des vitres',()=>{
  const head={x:0,z:0}
  for(const x of [-1,1])for(const z of [-1,1]){
    const room=readingWalk()
    const pose=room.update(head,{x,z,turn:0,heading:0},20)
    const edge=glassDistance-.25
    assert.deepEqual(localHead(pose,head),[x*edge,z*edge])
  }
})

test('Bureau VR · glissement, rotation autour du casque et marche physique sans manette',()=>{
  const room=readingWalk()
  const head={x:4,z:0}
  const move=(x,z,turn,dt)=>localHead(room.update(head,{x,z,turn,heading:0},dt),head)
  assert.deepEqual(localHead(room.update(head,undefined,0),head),[2.75,0])
  assert.deepEqual(move(1,1,0,Math.SQRT2/1.9),[2.75,1])
  assert.deepEqual(move(0,0,1,Math.PI/2/1.43),[2.75,1])
  assert.deepEqual(move(0,1,0,10),[2.75,1])
  head.z=-.5
  assert.deepEqual(localHead(room.update(head,undefined,0),head),[2.25,1])
  head.x=-10
  assert.deepEqual(localHead(room.update(head,undefined,0),head),[2.25,2.75])
})
