import '@babylonjs/loaders/glTF/2.0/glTFLoader'
import { WebXRProfiledMotionController } from '@babylonjs/core/XR/motionController/webXRProfiledMotionController'
import type { IMotionControllerProfile } from '@babylonjs/core/XR/motionController/webXRAbstractMotionController'
import type { WebXRDefaultExperience } from '@babylonjs/core/XR/webXRDefaultExperience'
import profiles from '@webxr-input-profiles/assets/dist/profiles/profilesList.json'
import plus from '@webxr-input-profiles/assets/dist/profiles/meta-quest-touch-plus/profile.json'
import plusLeft from '@webxr-input-profiles/assets/dist/profiles/meta-quest-touch-plus/left.glb?url'
import plusRight from '@webxr-input-profiles/assets/dist/profiles/meta-quest-touch-plus/right.glb?url'
import plus2 from '@webxr-input-profiles/assets/dist/profiles/meta-quest-touch-plus-v2/profile.json'
import plus2Left from '@webxr-input-profiles/assets/dist/profiles/meta-quest-touch-plus-v2/left.glb?url'
import plus2Right from '@webxr-input-profiles/assets/dist/profiles/meta-quest-touch-plus-v2/right.glb?url'
import { controllerProfile } from './xrControls'

import { readRoute } from './routes'
const repository=readRoute(new URL(location.href)).base.href.slice(0,-1)
const embedded=new Map([
  [plus.profileId,{profile:plus,left:plusLeft,right:plusRight}],
  [plus2.profileId,{profile:plus2,left:plus2Left,right:plus2Right}]
])

class Controller extends WebXRProfiledMotionController {
  protected _getFilenameAndPath(){
    const local=embedded.get(this.profileId)
    if(!local||this.handedness==='none')return super._getFilenameAndPath()
    return {path:'',filename:local[this.handedness]}
  }
}

export function connectModels(xr:WebXRDefaultExperience){
  const manager=xr.baseExperience.sessionManager
  xr.input.onControllerAddedObservable.add(async controller=>{
    const source=controller.inputSource
    const id=controllerProfile(source,profiles,navigator.userAgent)
    if(!id||!controller.grip)return
    let disposed=false
    let model:Controller|undefined
    const abort=new AbortController()
    controller.onDisposeObservable.addOnce(()=>{
      disposed=true
      abort.abort()
      model?.dispose()
    })
    try{
      let profile:IMotionControllerProfile|undefined=embedded.get(id)?.profile as IMotionControllerProfile|undefined
      if(!profile){
        const response=await fetch(repository+'/profiles/'+id+'/profile.json',{signal:abort.signal})
        if(!response.ok)throw Error(response.statusText)
        profile=await response.json()
      }
      if(disposed||profile?.profileId!==id||!profile.layouts[source.handedness])return
      const device=new Controller(manager.scene,source,profile,repository)
      await device.loadModel()
      if(disposed||!device.rootMesh){device.dispose();return}
      model=device
      device.rootMesh.parent=controller.grip
      for(const mesh of device.rootMesh.getChildMeshes())mesh.renderingGroupId=1
      const update=manager.onXRFrameObservable.add(frame=>{
        device.rootMesh?.setEnabled(!!frame.getPose(source.gripSpace!,manager.referenceSpace))
        device.updateFromXRFrame(frame)
      })
      controller.onDisposeObservable.addOnce(()=>update.remove())
    }catch(error){
      if(!disposed)console.warn('Modèle de manette indisponible',id,error)
    }
  })
}
