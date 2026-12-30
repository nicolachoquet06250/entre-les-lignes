import { Vector3, Quaternion } from '@babylonjs/core/Maths/math.vector'
import { Color3 } from '@babylonjs/core/Maths/math.color'
import { TransformNode } from '@babylonjs/core/Meshes/transformNode'
import { Mesh } from '@babylonjs/core/Meshes/mesh'
import { CreateBox } from '@babylonjs/core/Meshes/Builders/boxBuilder'
import { CreateCylinder } from '@babylonjs/core/Meshes/Builders/cylinderBuilder'
import { CreateSphere } from '@babylonjs/core/Meshes/Builders/sphereBuilder'
import { CreateTorus } from '@babylonjs/core/Meshes/Builders/torusBuilder'
import { CreatePlane } from '@babylonjs/core/Meshes/Builders/planeBuilder'
import { StandardMaterial } from '@babylonjs/core/Materials/standardMaterial'
import type { Scene } from '@babylonjs/core/scene'
import { paint, type Paint } from './art'

export type Vec = [number,number,number]
type Finish = string | StandardMaterial
export const V = (x=0,y=0,z=0) => new Vector3(x,y,z)
export const PI = Math.PI
export const clamp = (x:number,a=0,b=1) => Math.max(a,Math.min(x,b))

// Each disposable scene part owns its meshes and textures, so visiting chapters
// does not accumulate canvas textures or keep inactive dioramas in GPU memory.
export class Model {
  root: TransformNode
  materials = new Map<string, StandardMaterial>()
  constructor(readonly scene: Scene, name: string) { this.root = new TransformNode(name,scene) }
  color(value: Finish) {
    if (typeof value !== 'string') return value
    const saved=this.materials.get(value)
    if(saved) return saved
    const m = new StandardMaterial(value,this.scene)
    m.diffuseColor=Color3.FromHexString(value)
    m.specularColor=Color3.FromHexString('#141310')
    this.materials.set(value,m)
    return m
  }
  texture(id:string,w:number,h:number,draw:Paint,lit=false,alpha=false) {
    if (!this.materials.has(id)) this.materials.set(id,paint(this.scene,id,w,h,draw,!lit,alpha))
    return this.materials.get(id)!
  }
  attach(m:Mesh,p:Vec,finish:Finish,rot?: Vec) {
    m.parent=this.root
    m.position.set(...p)
    m.material=this.color(finish)
    m.isPickable=false
    if(rot) m.rotation.set(...rot)
    return m
  }
  box(p:Vec,size:Vec,finish:Finish,rot?:Vec) {
    return this.attach(CreateBox('volume',{width:size[0],height:size[1],depth:size[2]},this.scene),p,finish,rot)
  }
  orb(p:Vec,s:Vec,finish:Finish,rot?:Vec) {
    return this.attach(CreateSphere('volume',{diameterX:s[0],diameterY:s[1],diameterZ:s[2],segments:7},this.scene),p,finish,rot)
  }
  cyl(p:Vec,d:number,h:number,finish:Finish,top=d,n=20,rot?:Vec) {
    return this.attach(CreateCylinder('volume',{diameterBottom:d,diameterTop:top,height:h,tessellation:n},this.scene),p,finish,rot)
  }
  ring(p:Vec,d:number,t:number,finish:Finish,rot?:Vec) {
    return this.attach(CreateTorus('volume',{diameter:d,thickness:t,tessellation:30},this.scene),p,finish,rot)
  }
  rod(a:Vec,b:Vec,d:number,finish:Finish,d2=d) {
    const start=V(...a),end=V(...b),dir=end.subtract(start)
    const m=this.cyl(start.add(end).scale(.5).asArray() as Vec,d,dir.length(),finish,d2,10)
    m.rotationQuaternion=Quaternion.FromUnitVectorsToRef(Vector3.Up(),dir.normalize(),new Quaternion())
    return m
  }
  plane(p:Vec,w:number,h:number,finish:Finish,rot?:Vec) {
    return this.attach(CreatePlane('panel',{width:w,height:h},this.scene),p,finish,rot)
  }
  shade(x:number,y:number,z:number,w:number,d:number,dark=false) {
    const mat=this.texture(dark?'contact':'diffuse',256,256,(c)=>{
      const g=c.createRadialGradient(128,128,0,128,128,128)
      g.addColorStop(0,dark?'#2d160db3':'#33170873')
      g.addColorStop(.58,dark?'#30190d8a':'#381b0e39')
      g.addColorStop(1,'#48281500')
      c.fillStyle=g
      c.fillRect(0,0,256,256)
    },false,true)
    return this.plane([x,y,z],w,d,mat,[PI/2,0,0])
  }
  // Batch only static, opaque geometry. Keep interactive parts independent.
  batch() {
    const bins = new Map<StandardMaterial,Mesh[]>()
    for (const m of this.root.getChildMeshes()) {
      if (!(m instanceof Mesh) || m.name !== 'volume' || m.isPickable || m.parent!==this.root) continue
      const mat=m.material as StandardMaterial
      if (!bins.has(mat)) bins.set(mat,[])
      bins.get(mat)!.push(m)
    }
    for (const meshes of bins.values()) if (meshes.length>1) {
      const merged=Mesh.MergeMeshes(meshes,true,true)
      if(merged){ merged.parent=this.root; merged.isPickable=false }
    }
  }
  dispose() {
    this.root.dispose()
    for(const mat of this.materials.values()) mat.dispose(false,true)
    this.materials.clear()
  }
}

export function button(m:Mesh,action:string) {
  m.name=action
  m.isPickable=true
  m.metadata={action}
  return m
}
