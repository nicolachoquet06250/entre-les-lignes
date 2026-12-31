import { glassDistance } from './xrControls'
import type { TransformNode } from '@babylonjs/core/Meshes/transformNode'
import { violet } from './theme'
import type { Scene } from '@babylonjs/core/scene'
import type { StandardMaterial } from '@babylonjs/core/Materials/standardMaterial'
import { Model, PI, clamp } from './model'
import { plant } from './apartment'
import { random, type Paint } from './art'

const bronze='#b88045', frame='#121633', walnut='#865033', ivory='#f3e5cd'
const stone:Paint=(c,w,h)=>{
  const rng=random(48)
  c.fillStyle='#aa957d'
  c.fillRect(0,0,w,h)
  const tile=w/8
  for(let i=0;i<8;i++)for(let j=0;j<8;j++){
    c.fillStyle=['#d9c6ae','#d6c3ac','#ddc9b0'][Math.floor(rng()*3)]
    c.fillRect(i*tile,j*tile,tile-1,tile-1)
  }
  for(let i=0;i<32000;i++){
    c.fillStyle=i%2?'#ffffff26':'#5535221a'
    c.fillRect(rng()*w,rng()*h,1+rng()*3,1)
  }
  // Light through the west glazing, including the shadows of its mullions.
  c.save()
  c.transform(1,.4,0,1,0,0)
  const light=c.createLinearGradient(0,0,w*.43,0)
  light.addColorStop(0,'#fff1c693')
  light.addColorStop(1,'#ffecb83a')
  c.fillStyle=light
  for(let i=0;i<4;i++)c.fillRect(0,i*h/4+5,w*.43,h/4-10)
  c.restore()
}

const glass:Paint=(c,w,h)=>{
  const g=c.createLinearGradient(0,0,0,h)
  g.addColorStop(0,'#d7faff28')
  g.addColorStop(.38,'#dbffff03')
  g.addColorStop(.76,'#dbffff03')
  g.addColorStop(1,'#87d8ec20')
  c.fillStyle=g
  c.fillRect(0,0,w,h)
  c.transform(1,0,-.32,1,0,0)
  c.fillStyle='#ffffff0b'
  for(const x of [70,340,866]){
    c.fillRect(x,0,36,h)
    c.fillRect(x+42,0,6,h)
  }
}

// Metres in local-floor space. Only the desk adjusts to the initial seated
// or standing height. The room stays fixed when the reader leans or turns.
export function readingRoom(scene:Scene,oak:StandardMaterial,parent:TransformNode){
  const room=new Model(scene,'Pavillon sur la baie')
  const top=new Model(scene,'Plateau en chêne')
  const base=new Model(scene,'Piétement et caisson')
  const floor=room.texture('Travertin',1024,1024,stone,true)
  room.plane([0,0,0],6,6,floor,[PI/2,0,0])
  room.box([0,3.18,0],[6.12,.16,6.12],ivory)
  const glazing=room.texture('Verre clair',1024,512,glass,false,true)
  for(let i=0;i<4;i++){
    const angle=i*PI/2,x=Math.sin(angle),z=Math.cos(angle)
    room.plane([x*glassDistance,1.55,z*glassDistance],2*glassDistance,3.1,glazing,[0,angle,0])
    for(const offset of [-3,-1.5,1.5]){
      // Keep the entire central view clear in front of the book.
      room.box([x*3+z*offset,1.55,z*3-x*offset],[.055,3.1,.09],frame,[0,angle,0])
    }
    for(const y of [.055,3.045]){
      room.box([x*3,y,z*3],[6,.11,.13],frame,[0,angle,0])
      room.box([x*2.93,y,z*2.93],[5.87,.013,.012],bronze,[0,angle,0])
    }
    room.box([x*2.87,2.994,z*2.87],[5.75,.026,.13],ivory,[0,angle,0])
    room.box([x*2.69,3.05,z*2.69],[5.48,.105,.1],walnut,[0,angle,0])
    room.box([x*2.62,3.07,z*2.62],[5.25,.04,.05],bronze,[0,angle,0])
  }
  for(const x of [-2.5,2.5])for(const z of [-2.5,2.5]){
    plant(room,[x,0,z],x*z>0?1.38:.97,x>0?'#ab583d':ivory)
    room.shade(x,.005,z,1.15,1.15,true)
  }
  const rug=room.texture('Tapis tissé',768,512,(c,w,h)=>{
    c.fillStyle=violet
    c.fillRect(0,0,w,h)
    c.strokeStyle='#e7bb7f'
    for(const d of [14,21,39])c.strokeRect(d,d,w-2*d,h-2*d)
    c.fillStyle='#ffffff0d'
    for(let i=0;i<w;i+=3)c.fillRect(i,0,1,h)
    for(let i=0;i<h;i+=3)c.fillRect(0,i,w,1)
  },true)
  room.plane([0,.006,.42],3.24,2.16,rug,[PI/2,0,0])
  room.shade(.1,.009,.64,3.6,2.14,true)

  top.plane([-.16,0,0],2.46,1.1,oak,[PI/2,0,0])
  top.box([-.16,-.027,0],[2.46,.052,1.1],walnut)
  top.box([-.16,-.041,0],[2.462,.005,1.102],bronze)
  top.box([-.16,-.069,0],[2.31,.034,.94],frame)
  for(const z of [-.4,.4]){
    base.box([-1.22,.5,z],[.075,1,.075],frame)
    base.box([-1.22,.043,z],[.078,.086,.078],bronze)
  }
  base.box([-1.22,.12,0],[.07,.052,.8],frame)
  base.box([-.16,.85,.39],[2.12,.14,.05],walnut)
  base.box([.755,.54,0],[.46,.92,.89],frame)
  base.box([.755,.04,0],[.406,.08,.8],walnut)
  for(let i=0;i<3;i++){
    const y=.235+i*.3
    base.box([.755,y,-.46],[.441,.282,.036],violet)
    base.box([.755,y+.05,-.494],[.164,.018,.036],bronze)
  }
  for(const m of [room,base,top]){
    m.batch()
    m.root.parent=parent
  }
  return {
    show(visible:boolean,height:number,z:number){
      room.root.setEnabled(visible)
      top.root.setEnabled(visible)
      base.root.setEnabled(visible)
      if(!visible)return
      top.root.position.set(0,height,z)
      base.root.position.set(0,.006,z)
      base.root.scaling.y=height-.006-.085
    },
    dispose(){room.dispose();top.dispose();base.dispose()}
  }
}

export const deskHeight=(eye:number)=>clamp(eye-.514,.6,1.38)
