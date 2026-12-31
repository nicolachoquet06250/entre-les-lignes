import { WebXRDefaultExperience } from '@babylonjs/core/XR/webXRDefaultExperience'
import { WebXRState } from '@babylonjs/core/XR/webXRTypes'
import '@babylonjs/core/XR/webXRManagedOutputCanvas'
import '@babylonjs/core/XR/motionController/webXRGenericMotionController'
import { connectModels } from './xrModels'
import { questBackButton, sticks } from './xrControls'
import { connectPointers } from './xrPointers'
import type { Scene } from '@babylonjs/core/scene'
import { Model, button, V } from './model'
import { pages, contentsIndex, chapters, rooms, roomLabel } from './chapters'
import { picksFor, type State } from './session'
import { paper, ink, wrap, sans, serif } from './art'

export class Headset {
  private xr?:WebXRDefaultExperience
  private panel?:Model
  private height=1.55
  private disconnect?:()=>void
  constructor(private scene:Scene,private s:State,private send:(a:string)=>void,private recenter:()=>void) {}
  async prepare(){
    if(!navigator.xr||!window.isSecureContext)return
    try {
      if(!await navigator.xr.isSessionSupported('immersive-vr'))return
      this.xr=await WebXRDefaultExperience.CreateAsync(this.scene,{
        disableDefaultUI:true,disableNearInteraction:true,disableTeleportation:true,disableHandTracking:true,
        inputOptions:{doNotLoadControllerMeshes:true,disableOnlineControllerRepository:true},
        disablePointerSelection:true
      })
      if(!this.xr.renderTarget)return
      connectModels(this.xr)
      const manager=this.xr.baseExperience.sessionManager
      const back=questBackButton()
      manager.onXRSessionEnded.add(()=>back([],this.s))
      manager.onXRFrameObservable.add(frame=>{
        const active=this.s.xr&&frame.session.visibilityState==='visible'
        const action=back(active?frame.session.inputSources:[],this.s)
        if(action)this.send(action)
      })
      this.disconnect=connectPointers(this.scene,manager,action=>{
        if(this.s.xr&&!this.s.busy)this.send(action)
      },()=>this.s.inside)
      this.xr.baseExperience.onStateChangedObservable.add(status=>{
        if(status===WebXRState.IN_XR||status===WebXRState.NOT_IN_XR){
          this.s.xr=status===WebXRState.IN_XR
          if(this.s.xr)this.height=this.xr?.baseExperience.camera.realWorldHeight||1.55
          this.recenter()
          this.refresh()
        }
      })
      this.s.xrAvailable=true
    }catch{this.s.xrAvailable=false}
  }
  controls(){
    const base=this.xr?.baseExperience
    const session=base?.sessionManager.session
    if(!base||!session||session.visibilityState!=='visible')return
    return {...sticks(session.inputSources),heading:base.camera.rotationQuaternion.toEulerAngles().y}
  }
  async toggle(){
    if(!this.xr || !this.s.xrAvailable){this.s.panel='help';return}
    const {baseExperience,renderTarget}=this.xr
    if(this.s.xr)await baseExperience.exitXRAsync()
    else await baseExperience.enterXRAsync('immersive-vr','local-floor',renderTarget)
  }
  // The DOM overlay is not available in immersive mode. Every action is also
  // a pickable mesh, reachable with a single controller in a seated position.
  refresh(){
    this.panel?.dispose()
    const s=this.s
    if(!s.xr||s.busy)return
    const hud=this.panel=new Model(this.scene,'Commandes VR')
    const tile=(key:string,label:string,x:number,y:number,w=.31,h=.08)=>{
      const mat=hud.texture(key,640,160,(c,W,H)=>{
        c.fillStyle=ink;c.fillRect(0,0,W,H)
        c.fillStyle=paper;c.font=sans(52);c.textAlign='center'
        c.fillText(label,W/2,99,W-34)
      })
      button(hud.plane([x,y,.996],w,h,mat),key)
    }
    if(!s.inside){
      if(s.index>=0)tile('prev',s.index===0?'Couverture':'Précédent',-.34,.075)
      tile('enter',s.index<0?'Ouvrir':s.index===contentsIndex?'Chapitre 1':pages[s.index].entries?'Lire':'Entrer',0,.075)
      if(s.index<pages.length-1)tile('next','Suivant',.34,.075)
      if(s.index!==contentsIndex)tile('contents','Sommaire',-.17,.175)
      tile('quit','Sortir de VR',s.index===contentsIndex?0:.17,.175)
    }else{
      const ch=chapters[s.level], picks=picksFor(s)
      const step=ch.steps[picks.length]
      const mat=hud.texture('texte',1280,380,(c,w,h)=>{
        c.fillStyle=paper;c.fillRect(0,0,w,h)
        c.fillStyle=ink;c.font=serif(62);c.fillText(ch.mission,42,73,w-84)
        c.font=sans(40);wrap(c,step?.prompt??ch.result,42,141,w-84,50)
        if(s.hint){c.font=sans(33);c.fillStyle='#8c4026';wrap(c,s.hint,42,300,w-84,40)}
      })
      hud.plane([0,.045,1.016],1,.297,mat)
      step?.choices.forEach((v,i)=>tile('answer-'+i,v,(i-1)*.34,-.16))
      tile('return','Livre',-.39,-.264,.245)
      tile('contents','Sommaire',-.13,-.264,.245)
      tile('reset','Rejouer',.13,-.264,.245)
      tile('quit','Sortir de VR',.39,-.264,.245)
      if(ch.id==='norsys'||ch.parent){
        const spacing=1.08/rooms.length
        rooms.forEach((cl,i)=>tile('level-'+chapters.indexOf(cl),roomLabel(cl),(i-(rooms.length-1)/2)*spacing,.27,spacing-.01,.071))
      }
    }
    for(const mesh of hud.root.getChildMeshes())mesh.renderingGroupId=1
    // Tilt the panel towards the eyes around the tracking origin. Its
    // interactive meshes follow the same transform as the printed labels.
    hud.root.rotation.x=s.inside?.35:.27
    hud.root.position.copyFrom(V(0,this.eye(),0))
  }
  eye(){
    return this.height
  }
  dispose(){this.disconnect?.();this.panel?.dispose();this.xr?.dispose()}
}
