import { Ray } from '@babylonjs/core/Culling/ray.js'
import { Vector3, Quaternion } from '@babylonjs/core/Maths/math.vector.js'
import { StandardMaterial } from '@babylonjs/core/Materials/standardMaterial.js'
import { CreateCylinder } from '@babylonjs/core/Meshes/Builders/cylinderBuilder.js'
import { CreateSphere } from '@babylonjs/core/Meshes/Builders/sphereBuilder.js'
import type { Scene } from '@babylonjs/core/scene.js'
import type { WebXRSessionManager } from '@babylonjs/core/XR/webXRSessionManager.js'

export function pickAction(pick:import('@babylonjs/core/Collisions/pickingInfo.js').PickingInfo|null|undefined){
  const metadata=pick?.pickedMesh?.metadata
  if(metadata?.controlAt){
    const uv=pick?.getTextureCoordinates()
    return uv?metadata.controlAt(uv.x,uv.y):undefined
  }
  if(metadata?.link){
    const uv=pick?.getTextureCoordinates()
    if(uv)return metadata.link(uv.y,uv.x)??metadata
  }
  return metadata
}

function pointer(scene:Scene){
  const beam=CreateCylinder('Rayon VR',{height:1,diameter:.003,tessellation:8},scene)
  const dot=CreateSphere('Cible VR',{diameter:.014,segments:6},scene)
  const mat=new StandardMaterial('Visée VR',scene)
  beam.renderingGroupId=dot.renderingGroupId=1
  mat.disableLighting=true
  beam.material=dot.material=mat
  beam.isPickable=dot.isPickable=false
  beam.rotationQuaternion=new Quaternion()
  return {
    show(ray:Ray,distance:number,active:boolean){
      if(active)mat.emissiveColor.set(.73,.56,1)
      else mat.emissiveColor.set(1,.8,.4)
      beam.scaling.y=distance
      Quaternion.FromUnitVectorsToRef(Vector3.UpReadOnly,ray.direction,beam.rotationQuaternion!)
      ray.direction.scaleToRef(distance/2,beam.position).addInPlace(ray.origin)
      ray.direction.scaleToRef(distance,dot.position).addInPlace(ray.origin)
      dot.isVisible=beam.isVisible=true
    },
    hide(){dot.isVisible=beam.isVisible=false},
    dispose(){beam.dispose();dot.dispose();mat.dispose()}
  }
}

// Read the session's current sources, including controllers already present
// at startup. Native selectstart works without a vendor gamepad profile.
export function connectPointers(scene:Scene,manager:WebXRSessionManager,send:(action:string)=>void,inside=()=>false){
  const pointers=new Map<XRInputSource,ReturnType<typeof pointer>>()
  const ray=new Ray(Vector3.Zero(),Vector3.Zero())
  function aim(frame:XRFrame,source:XRInputSource){
    const pose=frame.getPose(source.targetRaySpace,manager.referenceSpace)
    if(!pose)return
    // WebXR points along local -Z. Reflect world Z for this left-handed scene.
    const m=pose.transform.matrix
    ray.origin.set(m[12],m[13],-m[14]).scaleInPlace(manager.worldScalingFactor)
    ray.direction.set(-m[8],-m[9],m[10]).normalize()
    const hud=scene.pickWithRay(ray,mesh=>mesh.renderingGroupId===1 && mesh.isPickable && mesh.isVisible && mesh.isEnabled() && !!mesh.metadata?.action)
    if(hud?.hit)return hud
    return scene.pickWithRay(ray,mesh=>mesh.isPickable && mesh.isVisible && mesh.isEnabled() &&
      !!mesh.metadata?.action && !(inside() && mesh.metadata.action==='enter'))
  }
  function select(event:XRInputSourceEvent){
    const action=pickAction(aim(event.frame,event.inputSource))?.action
    if(action)send(action)
  }
  let session:XRSession|undefined
  function clear(){
    session?.removeEventListener('selectstart',select)
    session=undefined
    pointers.forEach(p=>p.dispose())
    pointers.clear()
  }
  const start=manager.onXRSessionInit.add(s=>{
    clear()
    session=s
    s.addEventListener('selectstart',select)
  })
  const end=manager.onXRSessionEnded.add(clear)
  const update=manager.onXRFrameObservable.add(frame=>{
    if(!session)return
    const sources=Array.from(session.inputSources)
    for(const [source,p] of pointers){
      if(!sources.includes(source)){p.dispose();pointers.delete(source)}
    }
    for(const source of sources){
      let p=pointers.get(source)
      if(!p){p=pointer(scene);pointers.set(source,p)}
      const pick=aim(frame,source)
      if(!pick){p.hide();continue}
      const target=pickAction(pick)
      if(target?.action)pick.pickedMesh?.metadata?.hover?.(target.action)
      p.show(ray,pick.hit?pick.distance:1.5,!!target?.action)
    }
  })
  return ()=>{
    clear()
    start.remove()
    end.remove()
    update.remove()
  }
}
