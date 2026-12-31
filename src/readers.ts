import type { Scene } from '@babylonjs/core/scene'
import type { TransformNode } from '@babylonjs/core/Meshes/transformNode'
import {Model,V} from './model'
import {avatars,colors,type Person,type Pose} from './salon'

function visitor(scene:Scene,p:Person,wake:()=>void){
  const m=new Model(scene,'Lecteur '+p.id)
  const coat=colors[p.avatar],gold='#ffd485'
  m.cyl([0,-.26,0],.25,.25,coat,.34,8)
  m.cyl([0,-.15,0],.36,.055,gold,.34,8)
  m.orb([0,0,0],[.36,.37,.35],coat)
  for(const d of [-1,1]){
    m.orb([d*.143,.12,0],[.105,.12,.08],gold)
    m.rod([d*.16,-.19,0],[d*.21,-.33,.04],.085,coat)
    m.orb([d*.21,-.34,.04],[.09,.09,.09],gold)
  }
  const face=m.texture('portrait',160,160,c=>{
    c.fillStyle='#fffae8'
    c.beginPath();c.arc(80,80,78,0,2*Math.PI);c.fill()
    c.font='110px sans-serif';c.textAlign='center';c.textBaseline='middle'
    c.fillText(avatars[p.avatar],80,86)
  },false,true)
  const portrait=m.plane([0,0,.179],.314,.314,face,[0,Math.PI,0])
  if(p.photo){
    const img=new Image()
    img.onload=()=>{
      if(portrait.isDisposed())return
      const tx=face.diffuseTexture as import('@babylonjs/core/Materials/Textures/dynamicTexture').DynamicTexture
      const c=tx.getContext() as CanvasRenderingContext2D
      c.save();c.beginPath();c.arc(80,80,76,0,2*Math.PI);c.clip();c.drawImage(img,0,0,160,160);c.restore()
      tx.update();wake()
    }
    img.src=p.photo
  }
  const label=m.texture('nom',512,96,c=>{
    c.fillStyle='#1b2054';c.beginPath();c.roundRect(0,0,512,96,44);c.fill()
    c.font='600 49px Inter, Arial';c.fillStyle='#fff9ea';c.textAlign='center'
    c.fillText(p.name,256,65,455)
  },false,true)
  m.plane([0,.31,0],.84,.158,label).billboardMode=7
  m.batch()
  const light=m.ring([0,.205,0],.28,.025,gold)
  return {m,light}
}

export function readers(scene:Scene,office:TransformNode,wake:()=>void){
  const models=new Map<string,ReturnType<typeof visitor>>()
  function frame(people:Person[],self:Pose,xr:boolean,dt:number,vrYaw:number){
    for(const [id,{m}] of models)if(!people.some(p=>p.id===id)){m.dispose();models.delete(id)}
    people.forEach((p,i)=>{
      const pose=p.pose
      let model=models.get(p.id)
      if(!pose||pose.inside!==self.inside||(self.inside&&pose.page!==self.page)){
        model?.m.root.setEnabled(false)
        return
      }
      if(!model){model=visitor(scene,p,wake);models.set(p.id,model);model.m.root.setEnabled(false)}
      const root=model.m.root
      model.light.setEnabled(p.mic)
      let {x,y,z,yaw}=pose
      const seat=i-(people.length-1)/2
      const flat=!self.inside&&!xr
      const near=Math.hypot(x-self.x,z-self.z)<.43
      if(flat){
        x=seat*1.22-.4;y=1.27;z=3.12;yaw=Math.PI
      }else if(!self.inside&&(!y||near)){
        x=seat*.39;y=self.y-.08;z=1.42;yaw=Math.PI
      }else if(self.inside){
        if(near){x+=seat*.57;z+=1.15;yaw=Math.PI}
        if(xr){
          const dx=x-self.x,dz=z-self.z
          const a=-vrYaw
          x=dx*Math.cos(a)+dz*Math.sin(a)
          z=dz*Math.cos(a)-dx*Math.sin(a)
          yaw+=a
        }
      }
      root.parent=xr&&!self.inside?office:null
      root.scaling.setAll(flat?1.8:self.inside?1:.42)
      const k=root.isEnabled()?1-Math.exp(-dt*16):1
      root.setEnabled(true)
      root.position.addInPlace(V(x,y,z).subtract(root.position).scaleInPlace(k))
      const angle=yaw-root.rotation.y
      root.rotation.y+=k*Math.atan2(Math.sin(angle),Math.cos(angle))
    })
  }
  return frame
}
