import type { Vector3 } from '@babylonjs/core/Maths/math.vector.js'

// Shared floor plan and speed for keyboard, touch and tracked controllers.
export function walkRoom(position:Vector3,x:number,z:number,yaw:number,dt:number){
  const d=dt*1.9/Math.max(1,Math.hypot(x,z))
  const c=Math.cos(yaw),s=Math.sin(yaw)
  position.x=Math.max(-2.61,Math.min(2.54,position.x+(x*c+z*s)*d))
  position.z=Math.max(-3.32,Math.min(1.07,position.z+(z*c-x*s)*d))
}

function axis(value=0){
  return Math.sign(value)*Math.max(0,Math.abs(value)-.15)/.85
}

export function sticks(sources:ArrayLike<XRInputSource>){
  let x=0,z=0,turn=0
  for(const source of Array.from(sources)){
    const pad=source.gamepad
    if(!pad||source.hand||source.targetRayMode!=='tracked-pointer'||pad.connected===false)continue
    // xr-standard reserves 0/1 for the touchpad even when it is absent.
    const i=pad.axes.length>=4?2:0
    if(!i && pad.mapping==='xr-standard')continue
    if(source.handedness==='right')turn=axis(pad.axes[i])
    else {x=axis(pad.axes[i]);z=-axis(pad.axes[i+1])}
  }
  return {x,z,turn}
}

export function controllerProfile(source:XRInputSource,profiles:Record<string,{path:string}>,ua:string){
  if(source.targetRayMode!=='tracked-pointer'||!source.gripSpace||!source.gamepad||
    source.hand||source.handedness==='none')return
  // Standalone headsets also report Android and Mobile.
  const headset=/Quest|OculusBrowser|Pico|Wolvic|Vive|Galaxy XR|Android XR/i.test(ua)
  if(!headset && /Android|iPhone|iPad|Mobile/i.test(ua))return
  // Older Quest browsers can expose only a backwards-compatible Touch profile.
  if(/Quest 3S?\b/i.test(ua)&&!source.profiles.some(id=>id.startsWith('meta-quest-touch-'))){
    return 'meta-quest-touch-plus'
  }
  for(const id of source.profiles){
    if(id.startsWith('generic-')||id.includes('hand')||!Object.hasOwn(profiles,id))continue
    return profiles[id].path.split('/')[0]
  }
}

// On Quest Touch controllers, right button 5 is B (left button 5 is Y).
export function questBackButton(){
  let held=false
  let pending:{until:number,index:number,inside:boolean}|undefined
  return (sources:ArrayLike<XRInputSource>,state:{inside:boolean,index:number,busy:boolean},now=performance.now())=>{
    const right=Array.from(sources).find(source=>
      source.handedness==='right' && source.targetRayMode==='tracked-pointer' && !source.hand &&
      source.gamepad?.connected!==false && source.gamepad?.buttons[5] &&
      source.profiles.some(id=>id.startsWith('meta-quest-touch-')||id.startsWith('oculus-touch')))
    const pressed=!!right?.gamepad?.buttons[5]?.pressed
    const down=pressed&&!held
    held=pressed
    if(!right||state.busy){
      pending=undefined
      return
    }
    // Wait for the second rising edge before starting any page animation.
    if(pending&&(pending.index!==state.index||pending.inside!==state.inside))pending=undefined
    if(pending&&(down||now>=pending.until)){
      const double=down&&now<=pending.until
      pending=undefined
      if(double)return 'contents'
      if(state.inside)return 'return'
      if(state.index>=0)return 'prev'
    }
    if(down)pending={until:now+320,inside:state.inside,index:state.index}
  }
}

// Half-width of the glazed reading room, in local-floor metres.
export const glassDistance=3
const limit=glassDistance-.25
const withinGlass=(n:number)=>Math.max(-limit,Math.min(limit,n))

export function readingWalk(){
  let yaw=0,x=0,z=0,lastX=0,lastZ=0
  return {
    update(head:{x:number,z:number},input:{x:number,z:number,turn:number,heading:number}|undefined,dt:number){
      // Integrate tracked motion before turning so the pivot is the headset.
      const dx=head.x-lastX,dz=head.z-lastZ
      lastX=head.x
      lastZ=head.z
      x+=dx*Math.cos(yaw)+dz*Math.sin(yaw)
      z+=dz*Math.cos(yaw)-dx*Math.sin(yaw)
      if(input){
        yaw+=input.turn*dt*1.43
        const heading=yaw+input.heading
        const d=dt*1.9/Math.max(1,Math.hypot(input.x,input.z))
        x+=d*(input.x*Math.cos(heading)+input.z*Math.sin(heading))
        z+=d*(input.z*Math.cos(heading)-input.x*Math.sin(heading))
      }
      x=withinGlass(x)
      z=withinGlass(z)
      // Inverse transform for all room objects, leaving tracked poses intact.
      const c=Math.cos(yaw),s=Math.sin(yaw)
      return {yaw,offsetX:head.x-x*c+z*s,offsetZ:head.z-z*c-x*s}
    }
  }
}
