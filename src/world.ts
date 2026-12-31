import { readers } from './readers'
import type { Person, Pose } from './salon'
import { Engine } from '@babylonjs/core/Engines/engine'
import { Scene } from '@babylonjs/core/scene'
import { FreeCamera } from '@babylonjs/core/Cameras/freeCamera'
import { Color3, Color4 } from '@babylonjs/core/Maths/math.color'
import { Vector3 } from '@babylonjs/core/Maths/math.vector'
import { HemisphericLight } from '@babylonjs/core/Lights/hemisphericLight'
import { DirectionalLight } from '@babylonjs/core/Lights/directionalLight'
import { ShadowGenerator } from '@babylonjs/core/Lights/Shadows/shadowGenerator'
import '@babylonjs/core/Lights/Shadows/shadowGeneratorSceneComponent'
import '@babylonjs/core/Culling/ray'
import '@babylonjs/core/Materials/standardMaterial'
import '@babylonjs/core/Engines/Extensions/engine.dynamicTexture'
import { clamp, V } from './model'
import { createSky } from './sky'
import { flipThrough } from './flip'
import { Book, width as pageWidth } from './book'
import { PagePinch } from './pagePinch'
import { readingRoom, deskHeight } from './readingRoom'
import { apartment } from './apartment'
import { diorama } from './diorama'
import { TransformNode } from '@babylonjs/core/Meshes/transformNode'
import { readingWalk, walkRoom } from './xrControls'
import { pickAction } from './xrPointers'
import { Headset } from './headset'
import { pages, levelAt, contentsIndex } from './chapters'
import { picksFor, type State } from './session'

const smooth=(t:number)=>t*t*(3-2*t)
const lerp=(a:number,b:number,t:number)=>a+(b-a)*t
const anchor=V(2.02,.493,.16)
const initial=V(-.29,1.79,-3.31)
const forward=V(0,0,1)

export function createWorld(canvas:HTMLCanvasElement,s:State,send:(action:string)=>void,people:()=>Person[]=()=>[]) {
  const engine=new Engine(canvas,true,{stencil:true,alpha:true,preserveDrawingBuffer:false,premultipliedAlpha:true})
  const scene=new Scene(engine)
  scene.clearColor=new Color4(.42,.73,.96,1)
  const camera=new FreeCamera('Lecture',V(0,7,-7),scene)
  camera.minZ=.022
  camera.maxZ=100
  const fill=new HemisphericLight('Ciel',V(0,1,-.28),scene)
  fill.intensity=.84
  fill.diffuse=new Color3(1,.985,.94)
  fill.groundColor=new Color3(.81,.698,.61)
  const sun=new DirectionalLight('Soleil',V(.62,-1,-.4),scene)
  sun.intensity=.62
  sun.position.set(-5.4,11,4.8)
  sun.diffuse=new Color3(1,.903,.759)
  const software=/swiftshader|llvmpipe|software renderer/i.test(engine.getGlInfo().renderer)
  const shadows=new ShadowGenerator(innerWidth>750&&!software?1024:512,sun)
  shadows.usePercentageCloserFiltering=!software
  shadows.filteringQuality=ShadowGenerator.QUALITY_MEDIUM
  shadows.bias=.00038
  shadows.normalBias=.013
  shadows.setDarkness(.27)
  const {desk,flat,board,updateLaptop}=apartment(scene),book=new Book(scene,s.index)
  const office=new TransformNode('Espace de lecture',scene)
  desk.root.parent=book.model.root.parent=office
  let reader=readingWalk()
  let studio:ReturnType<typeof readingRoom>|undefined
  const sky=createSky(scene)
  const contact=desk.shade(2.26,.488,-.053,4.67,4.59,true)
  const base=desk.shade(2.05,.489,.03,4.65,4.26)
  contact.parent=base.parent=book.model.root
  let mini=diorama(scene,s.level)
  let current=s.level,inside=0,zoom=1,aimX=0,aimY=0,tilt=0,pan=0
  let vrYaw=0
  let yaw=.041,pitch=.058,moveX=0,moveZ=0,preparing=false
  const position=initial.clone()
  const held=new Set<string>()
  const signal=new AbortController()
  let hoverAt=0, redraw=12
  const wake=()=>{redraw=10}
  const drawReaders=readers(scene,office,wake)
  function pose():Pose{
    const page=pages[s.index]?.id??'cover'
    const head=s.xr?headset.headPosition():undefined
    const direction=s.xr?(headset.controls()?.heading??0):yaw
    const inside=s.inside
    const point=inside?position:head?Vector3.TransformCoordinates(head,office.computeWorldMatrix().clone().invert()):V()
    const angle=direction+(s.xr?(inside?vrYaw:-office.rotation.y):0)
    return {page,inside,x:point.x,z:point.z,y:head?.y??(inside?position.y:0),yaw:Math.atan2(Math.sin(angle),Math.cos(angle))}
  }
  let tween: {start:number;duration:number;apply:(f:number)=>void;done:()=>void}|undefined
  const pinch=new PagePinch()
  let pageSide=0,pageOffset=0
  function framePage(side:number){
    pageSide=side
    canvas.toggleAttribute('data-page-focus',side!==0)
    aimX=aimY=0
    zoom=1
    wake()
  }
  let drag: {x:number;y:number;action:string;start:number;id:number;mode:'tap'|'turn'|'rotate'|'look';yaw:number;pitch:number}|undefined
  const headset=new Headset(scene,s,send,()=>{
    preparing=false
    reader=readingWalk()
    office.position.setAll(0)
    office.rotation.setAll(0)
    resize()
    recenter()
  })

  function resize(){
    wake()
    if(s.xr)return
    engine.setHardwareScalingLevel(1/Math.min(devicePixelRatio,innerWidth<700?1.55:1.75,(software?1280:2400)/innerWidth))
    engine.resize()
  }
  function recenter(){
    wake()
    pinch.clear()
    pageOffset=0
    framePage(0)
    vrYaw=0
    position.copyFrom(initial);pitch=.058;yaw=.041
    aimX=aimY=tilt=pan=0;zoom=1
    held.clear()
    moveX=moveZ=0
  }
  function illuminate(){
    const map=shadows.getShadowMap()!
    map.renderList=[]
    for(const mesh of mini.m.root.getChildMeshes()){
      if(mesh.material?.needAlphaBlending())continue
      mesh.receiveShadows=true
      shadows.addShadowCaster(mesh)
    }
  }
  function refresh(){
    wake()
    if(current!==s.level){
      mini.m.dispose()
      mini=diorama(scene,s.level)
      current=s.level
      illuminate()
    }
    mini.update(picksFor(s),s.inside)
    headset.refresh()
  }
  function run(ms:number,apply:(f:number)=>void,done:()=>void){
    s.busy=true
    s.hover=''
    headset.refresh()
    tween={start:performance.now(),duration:s.reduced?1:ms,apply,done}
  }
  let flipping:{route:ReturnType<typeof flipThrough>,after?:()=>void}|undefined
  function turn(target:number,after?:()=>void){
    if(s.inside || target< -1 || target>=pages.length || s.busy || target===s.index) return
    if(!s.reduced&&Math.abs(target-s.index)>1){
      s.busy=true
      s.hover=''
      headset.refresh()
      const route=flipThrough(s.index,target)
      flipping={route,after}
      book.begin(route.next(),true)
      return
    }
    book.begin(target)
    settle(true,after)
  }
  function advanceFlip(dt:number){
    const {route,after}=flipping!
    const frame=route.advance(dt)
    book.seek(frame.progress)
    if(!frame.turned)return
    book.show(book.next)
    if(!frame.done){
      book.begin(route.next(),!route.allowsModel(route.next()))
      return
    }
    flipping=undefined
    s.busy=false
    arrive(book.index,after)
  }
  function arrive(i:number,after?:()=>void){
    s.index=i
    s.level=levelAt(i)
    s.hint=''
    refresh()
    after?.()
  }
  function settle(forward:boolean,after?:()=>void){
    const from=book.progress,to=forward?1:0
    run(Math.max(160,840*Math.abs(from-to)),f=>book.seek(lerp(from,to,f)),()=>{
      const i=forward?book.next:book.index
      book.show(i)
      arrive(i,after)
    })
  }
  function enter(level:number){
    if(s.busy)return
    recenter()
    s.level=level;s.hint=''
    refresh()
    if(s.inside)return
    run(930,f=>{inside=f},()=>{s.inside=true;inside=1;refresh()})
  }
  function leave(){
    if(!s.inside||s.busy)return
    s.inside=false
    s.hint=''
    mini.update(picksFor(s),false)
    run(770,f=>{inside=1-f},()=>{
      inside=0;s.level=levelAt(s.index)
      recenter();refresh()
    })
  }
  let clockSecond=Math.floor(Date.now()/1000)
  function update(dt:number,ambientTime=0){
    const turning=book.index!==book.next
    if(pageSide&&(turning||s.index<0||s.xr||preparing))framePage(0)
    pageOffset=lerp(pageOffset,pageSide,s.reduced?1:1-Math.exp(-dt*12))
    if(Math.abs(pageOffset-pageSide)<.001)pageOffset=pageSide
    const angle=turning?smooth(book.progress):0
    const closed=lerp(Number(book.index<0),Number(book.next<0),angle)
    const shown=turning&&book.progress>=.5?book.next:book.index
    const allowed=!flipping||flipping.route.allowsModel(shown)
    const fold=allowed?(turning?clamp((Math.abs(book.progress-.5)-.315)/.185):1):0
    if(allowed && turning && shown>=0 && levelAt(shown)!==current){
      s.level=levelAt(shown)
      refresh()
    }
    const ratio=canvas.clientWidth/canvas.clientHeight
    const compact=ratio<.93
    const k=1-Math.exp(-dt*5.2)
    tilt=lerp(tilt,aimY,k);pan=lerp(pan,aimX,k)
    const focus=closed*2.08
    const miniOn=shown>=0&&shown!==contentsIndex&&pages[shown].directory===undefined&&!pages[shown].project&&!pages[shown].recommendation&&(!pages[shown].entries||inside>0)&&fold>.001
    const root=mini.m.root
    root.setEnabled(miniOn)
    contact.setEnabled(miniOn&&inside<.92)
    base.setEnabled(miniOn&&inside<.92)
    mini.tick(dt,clockSecond)
    const reading=inside<.945
    flat.root.setEnabled(!s.xr&&reading)
    desk.root.setEnabled(reading)
    updateLaptop(s)
    if(s.xr&&reading&&!studio)studio=readingRoom(scene,board,office)
    const height=deskHeight(headset.eye()),deskZ=.702
    studio?.show(s.xr&&reading,height,deskZ)
    book.model.root.setEnabled(reading)
    const readingAngle=compact?.872:.78
    // Take the short arc even after several full turns in either space.
    const delta=vrYaw+office.rotation.y
    const heading=-office.rotation.y+inside*Math.atan2(Math.sin(delta),Math.cos(delta))
    sky.frame(s.xr||preparing?0:1-inside,readingAngle,compact,s.xr?heading:0,s.reduced?0:ambientTime)
    if(s.xr){
      const scale=.123
      const origin=V(-focus*scale,height,deskZ)
      for(const m of [desk,book.model]){
        m.root.scaling.setAll(scale)
        m.root.position.copyFrom(origin)
      }
      desk.root.position.x=0
      // Animate the model around the tracked viewer, never the headset camera.
      const size=lerp(scale,2.22,inside)
      root.scaling.set(size,size*Math.max(.001,fold),size)
      // Apply the inverse virtual walk to the room. Physical head and grip
      // poses, the HUD and the ray casts stay in the same tracking space.
      const x=initial.x-position.x,z=3.55+initial.z-position.z
      const c=Math.cos(vrYaw),sn=Math.sin(vrYaw)
      const onBook=Vector3.TransformCoordinates(anchor.scale(scale).add(origin),office.computeWorldMatrix())
      Vector3.LerpToRef(onBook,V(x*c-z*sn,-.212,z*c+x*sn),inside,root.position)
      root.rotation.y=-heading
      return
    }
    if(preparing)return
    for(const m of [desk,book.model]){
      m.root.scaling.setAll(1)
      m.root.position.setAll(0)
    }
    const scale=lerp(1,2.13,inside)
    root.position.copyFrom(Vector3.Lerp(anchor,V(),inside))
    root.scaling.set(scale,scale*Math.max(.001,fold),scale)
    root.rotation.y=(1-inside)*(.065+pan*.43)
    // Fit the near corners as well as the spine on narrow or landscape viewports.
    const fullDistance=Math.max(9.92,2.02+(6.48-closed*2.72)/(Math.min(1.7,ratio)*.57))*zoom
    // Shift both eye and target so the selected leaf stays square to the viewer.
    const amount=Math.abs(pageOffset)
    const center=focus+pageOffset*pageWidth/2
    const dist=lerp(fullDistance,Math.max(7.7,1.7+5.35/ratio),amount)
    const elevation=readingAngle+tilt*.082
    const origin=V(center,.46,lerp(compact?.29:.37,-.35,amount))
    const eye=V(center+pan*1.35,Math.sin(elevation)*dist+.46,.37-Math.cos(elevation)*dist)
    camera.fov=lerp(.814,compact?1.35:1.13,inside)
    camera.position.copyFrom(Vector3.Lerp(eye,position,inside))
    const look=V(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch))
    camera.setTarget(Vector3.Lerp(origin,position.add(look.scale(4)),inside))
  }
  function walk(dt:number) {
    if(s.xr&&!s.inside){
      // Enforce the glass boundary even while flipping or without controllers.
      const head=headset.headPosition()??Vector3.ZeroReadOnly
      const input=s.panel||s.busy?undefined:headset.controls()
      const pose=reader.update(head,input,dt)
      office.position.set(pose.offsetX,0,pose.offsetZ)
      office.rotation.y=-pose.yaw
      return
    }
    if(!s.inside||s.panel||s.busy)return
    if(s.xr){
      const input=headset.controls()
      if(!input)return
      vrYaw+=dt*1.43*input.turn
      walkRoom(position,input.x,input.z,vrYaw+input.heading,dt)
      return
    }
    const key=(...codes:string[])=>Number(codes.some(c=>held.has(c)))
    const sx=moveX+key('d')-key('q','a')
    const sz=moveZ+key('z','w')-key('s')
    yaw+=dt*1.43*(key('arrowright')-key('arrowleft'))
    pitch=clamp(pitch+dt*(key('arrowup')-key('arrowdown')),-1.23,1.19)
    walkRoom(position,sx,sz,yaw,dt)
  }
  function pick(e:PointerEvent){
    const rect=canvas.getBoundingClientRect()
    return pickAction(scene.pick(e.clientX-rect.left,e.clientY-rect.top))
  }
  function pointerDown(e:PointerEvent) {
    wake()
    if(s.xr||s.panel||e.button!==0)return
    if(e.pointerType==='touch'&&!s.inside&&s.index>=0&&(!s.busy||drag?.mode==='turn')){
      const rect=canvas.getBoundingClientRect()
      if(pinch.down(e,rect.left+rect.width/2)){
        canvas.setPointerCapture(e.pointerId)
        if(drag?.mode==='turn'){
          book.show(book.index)
          s.busy=false
          s.level=levelAt(book.index)
          refresh()
        }
        drag=undefined
        aimX=aimY=0
        return
      }
    }
    if(s.busy||drag)return
    canvas.setPointerCapture(e.pointerId)
    drag={x:e.clientX,y:e.clientY,id:e.pointerId,action:pick(e)?.action??'',start:performance.now(),
      yaw,pitch,mode:s.inside?'look':'tap'}
    s.hover=''
  }
  function pointerMove(e:PointerEvent){
    wake()
    if(s.xr||s.panel)return
    if(e.pointerType==='touch'&&!s.inside){
      const side=pinch.move(e)
      if(side!==undefined&&!s.busy&&s.index>=0)framePage(side)
    }
    if(!drag) {
      if(s.busy||e.pointerType==='touch')return
      if(!s.reduced){
        aimX=clamp(e.clientX/innerWidth-.5,-.5,.5)*.37
        aimY=(e.clientY/innerHeight-.5)*.62
      }
      if(e.timeStamp-hoverAt>65){
        hoverAt=e.timeStamp
        const hit=pick(e)
        canvas.style.cursor=hit?.action&&(!s.inside||hit.action!=='enter')?'pointer':'grab'
        s.hover=hit?.label??''
      }
      return
    }
    if(e.pointerId!==drag.id)return
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y
    if(drag.mode==='look'){
      yaw=drag.yaw-dx*.005
      pitch=clamp(drag.pitch+dy*.004,-1.23,1.19)
    }else{
      if(drag.mode==='tap'&&Math.hypot(dx,dy)>8){
        const next=s.index+(dx<0?1:-1)
        if(Math.abs(dx)>Math.abs(dy)&&next>=-1&&next<pages.length&&drag.action!=='enter'){
          drag.mode='turn'
          s.busy=true
          book.begin(next)
        }else drag.mode='rotate'
      }
      if(drag.mode==='rotate'){
        aimX=clamp(dx*.005,-1.36,1.36)
        aimY=clamp(-dy*.007,-2,2)
      }
      if(drag.mode==='turn')book.seek(-book.sign*dx/(canvas.clientWidth*.55))
    }
  }
  function pointerEnd(e:PointerEvent){
    pinch.end(e.pointerId)
    if(!drag||drag.id!==e.pointerId)return
    const d=drag
    drag=undefined
    const release=e.type==='pointerup'
    if(d.mode==='turn'){
      const flick=performance.now()-d.start<310&&book.progress>.087
      settle(release&&(book.progress>.36||flick))
    }else if((d.mode==='tap'||(d.mode==='look'&&Math.hypot(e.clientX-d.x,e.clientY-d.y)<8))&&release&&d.action)send(d.action)
    if(d.mode==='rotate') aimX=aimY=0
  }
  const opts={signal:signal.signal}
  canvas.addEventListener('pointerdown',pointerDown,opts)
  canvas.addEventListener('pointermove',pointerMove,opts)
  canvas.addEventListener('pointerup',pointerEnd,opts)
  canvas.addEventListener('pointercancel',pointerEnd,opts)
  canvas.addEventListener('lostpointercapture',pointerEnd,opts)
  canvas.addEventListener('pointerleave',()=>{s.hover='';if(!drag)aimX=aimY=0},opts)
  canvas.addEventListener('wheel',e=>{
    if(s.inside||s.xr||s.panel||e.ctrlKey)return
    e.preventDefault()
    wake()
    zoom=clamp(zoom+e.deltaY*.00052,.75,1.25)
  },{...opts,passive:false})
  window.addEventListener('resize',resize,opts)
  window.addEventListener('keydown',e=>{if(!s.panel)held.add(e.key.toLowerCase())},opts)
  window.addEventListener('keyup',e=>held.delete(e.key.toLowerCase()),opts)
  window.addEventListener('blur',()=>{pinch.clear();held.clear();moveX=moveZ=0},opts)
  resize();illuminate();refresh();update(0)
  void headset.prepare()
  let hadReaders=false
  let lastFrame=performance.now()
  engine.runRenderLoop(()=>{
    // Throttle ambient motion only when idle, never during XR tracking.
    const now=performance.now()
    const second=Math.floor(Date.now()/1000)
    if(second!==clockSecond){
      clockSecond=second
      if(mini.m.root.isEnabled()&&!document.hidden)redraw=Math.max(redraw,1)
    }
    if(!s.xr && !preparing && !flipping && !tween && !drag && !moveX && !moveZ && !held.size &&
      pageOffset===pageSide && Math.abs(pan-aimX)+Math.abs(tilt-aimY)<.00025 && redraw===0 &&
      (s.reduced||document.hidden||now-lastFrame<1000/24)) return
    if(!s.xr&&redraw>0&&scene.isReady()) redraw--
    const dt=clamp(engine.getDeltaTime()*.001,0,.065)
    const ambientTime=Math.min((now-lastFrame)*.001,.25)
    lastFrame=now
    if(flipping){
      wake()
      advanceFlip(dt)
    }else if(tween){
      wake()
      const f=clamp((performance.now()-tween.start)/tween.duration)
      tween.apply(smooth(f))
      if(f>=1){
        const complete=tween.done
        tween=undefined
        s.busy=false
        complete()
      }
    }
    walk(dt)
    update(dt,ambientTime)
    const participants=people()
    if(participants.length||hadReaders){
      drawReaders(participants,pose(),s.xr,dt,vrYaw)
      hadReaders=participants.length>0
    }
    scene.render()
  })
  return {pose,wake,refresh,turn,enter,leave,recenter,
    displaySlide(i:number){book.displaySlide(i);wake()},
    joystick(x:number,z:number){wake();moveX=x;moveZ=z},
    async vr(){
      if(!s.xrAvailable){s.panel='help';return}
      if(!s.xr){
        preparing=true
        camera.position.setAll(0)
        camera.setTarget(forward)
      }
      try{await headset.toggle()}catch{s.warning='La session VR n’a pas pu démarrer. Vérifie les autorisations du casque.'}
      finally{preparing=false}
    },
    dispose(){
      signal.abort()
      engine.stopRenderLoop()
      headset.dispose();mini.m.dispose();book.dispose();studio?.dispose();flat.dispose();desk.dispose();sky.dispose()
      scene.dispose()
      engine.dispose()
    }}
}
