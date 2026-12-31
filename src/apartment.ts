import { desktopControls, desktopHit, paintDesktop, width, height } from './desktop'
import type { State } from './session'
import type { DynamicTexture } from '@babylonjs/core/Materials/Textures/dynamicTexture'
import { violet } from './theme'
import type { Scene } from '@babylonjs/core/scene'
import { Model, PI, type Vec } from './model'
import { oak, random, logo } from './art'

const stem='#563643', cream='#fff3d4', copper='#c28745'

export function plant(m:Model, p:Vec, s:number, pot:string) {
  const [x,y,z]=p
  m.cyl([x,y+s*.19,z],s*.34,s*.38,pot,s*.48,16)
  m.cyl([x,y+s*.38,z],s*.49,s*.07,pot,s*.49,16)
  m.cyl([x,y+s*.419,z],s*.43,s*.012,'#62432d')
  for(let i=0;i<13;i++){
    const a=2.4*i,r=s*(i<6?.22:.1),h=s*(.57+(i%5)*.064)
    const X=x+Math.sin(a)*r,Z=z+Math.cos(a)*r
    m.rod([x,y+s*.4,z],[X,y+h,Z],s*.015,stem)
    m.orb([X,y+h,Z],[s*.14,s*(.42+.04*(i%3)),s*.052],['#753956','#b05c50','#493352','#dd935c'][i%4],[i<6?1:.56,a,0])
  }
}

function laptop(desk:Model){
  const pc=new Model(desk.scene,'Ordinateur portable')
  const metal=desk.color('#aaa9b6'),dark=desk.color('#24253a')
  pc.box([0,.058,0],[2.94,.104,1.94],metal)
  pc.box([0,.114,.28],[2.69,.012,1.033],desk.color('#67687d'))
  for(let row=0;row<6;row++){
    for(let col=0;col<15;col++){
      const space=row===5&&col>=4&&col<=10
      if(space&&col!==7)continue
      pc.box([(col-7)*.177,.13,.71-row*.17],[space?1.215:.15,.025,.14],dark)
    }
  }
  pc.box([0,.114,-.59],[.99,.012,.56],desk.color('#858697'))
  pc.box([0,.122,-.59],[.967,.008,.535],metal)
  pc.rod([-1.27,.14,.914],[1.27,.14,.914],.105,dark)

  const tilt=.32
  const screen:Vec=[0,.14+.9*Math.cos(tilt),.914+.9*Math.sin(tilt)]
  pc.box(screen,[2.94,1.8,.068],dark,[tilt,0,0])
  const editor=desk.texture('Éditeur de code',768,448,(c,w,h)=>{
    c.fillStyle=violet
    c.fillRect(0,0,w,h)
    c.fillStyle='#111432'
    c.fillRect(0,0,w,54)
    for(const [i,tint] of ['#ff887d','#ffce7e','#af9cff'].entries()){
      c.fillStyle=tint
      c.beginPath()
      c.arc(28+i*26,27,7,0,2*PI)
      c.fill()
    }
    c.font='600 23px Inter, Arial'
    c.fillStyle=cream
    c.fillText('Entre les lignes   /   livre.ts',210,35)
    c.font='28px monospace'
    const code=['// Carnet de bord','const livre = {','  auteur: "Nicolas Choquet",','  lieu: "Sophia-Antipolis",','  chapitres: 3','}','','ouvrir(livre)']
    for(const [i,line] of code.entries()){
      c.fillStyle='#999fd3'
      c.fillText(String(i+1),31,102+i*43)
      c.fillStyle=['#abaef4','#eea2d9',cream,cream,'#ffcb89','#eea2d9',cream,'#ffcb89'][i]
      c.fillText(line,88,102+i*43)
    }
  })
  const display=pc.plane([0,screen[1]+.04*Math.sin(tilt),screen[2]-.04*Math.cos(tilt)],2.8,1.64,editor,[tilt,0,0])
  pc.batch()
  pc.root.parent=desk.root
  pc.root.scaling.setAll(2)
  pc.root.position.set(-7.6,0,.38)
  pc.root.rotation.y=-.16
  const shadow=desk.shade(-7.5,.014,.38,7.6,5.25,true)
  const hover=new Set<string>()
  let controls:ReturnType<typeof desktopControls>=[]
  let last=''
  let texture:DynamicTexture|undefined
  display.metadata={
    action:'desktop',
    controlAt:(u:number,v:number)=>desktopHit(controls,u,v),
    hover:(action:string)=>hover.add(action)
  }
  return (s:State)=>{
    const active=s.xr&&!s.inside
    display.isPickable=active&&!s.busy
    if(!active){
      if(last){
        display.material=editor
        pc.root.position.set(-7.6,0,.38)
        pc.root.rotation.y=-.16
        shadow.position.set(-7.5,.014,.38)
        last=''
        hover.clear()
      }
      return
    }
    const d=s.desktop,now=Date.now()
    const key=[s.index,s.muted,s.busy,d.room,d.mic,d.status,d.small,d.menu,Math.floor(now/60000),...hover].join('/')
    if(last!==key){
      if(!last){
        pc.root.position.set(-7.94,0,.03)
        pc.root.rotation.y=-.53
        shadow.position.set(-7.84,.014,.03)
        const app=desk.texture('Lecteur VR',width,height,()=>{})
        display.material=app
        texture=app.diffuseTexture as DynamicTexture
      }
      controls=desktopControls(s.index,s.muted,d)
      if(!texture)return
      paintDesktop(texture.getContext() as CanvasRenderingContext2D,s.index,s.muted,d,hover,s.busy,logo,new Date(now))
      texture.update()
      last=key
    }
    hover.clear()
  }
}

export function apartment(scene:Scene){
  const m=new Model(scene,'Bureau face à la baie')
  const board=m.texture('chêne',2048,1024,oak,true)
  const flat=new Model(scene,'Fenêtre et plateau sur écran')
  flat.plane([0,-.013,-1.27],23,10.6,board,[PI/2,0,0])
  for(const z of [-11.87,-22.47]) flat.plane([0,-.013,z],23,10.6,board,[PI/2,0,0])
  flat.box([0,-.15,-1.27],[23,.26,10.6],'#845033')
  // Stone window ledge, a slim brass track and two recessed frames.
  flat.box([0,-.18,4.41],[32,.38,.72],'#ffe9c3')
  flat.box([0,.05,4.63],[32,.1,.18],'#ebd6b1')
  flat.box([0,.117,4.64],[32,.035,.062],copper)
  for(const s of [-1,1]){
    flat.box([s*6.1,5,4.56],[.19,10,.35],cream)
    flat.box([s*6.24,5,4.6],[.086,10,.27],'#a77547')
    for(let i=0;i<11;i++)flat.cyl([s*(6.66+i*.28),4,4.3-(i%3)*.07],.43,8,i%2?'#f8e5c4':'#fff3d8',.52)
  }

  flat.batch()
  m.shade(.25,.003,-.2,12.6,7.88,true)
  for(let i=0;i<3;i++)m.shade(-2.87+i*2.88,.006,-.4,6.6,6.9)
  // Coffee on a ceramic saucer.
  const x=-5.35,z=-2.38
  m.shade(x+.15,.01,z-.06,2.4,2.44,true)
  m.cyl([x,.049,z],1.29,.1,cream,1.67,52)
  m.cyl([x,.093,z],1.58,.045,'#eedbb5',1.45,52)
  m.ring([x,.107,z],1.6,.035,copper)
  m.cyl([x,.48,z],.75,.71,'#fbedd1',1.08,54)
  m.ring([x,.82,z],1.028,.084,cream)
  m.cyl([x,.843,z],.945,.016,'#452215',.945,50)
  m.ring([x,.853,z],.898,.034,'#a86634')
  m.ring([x-.492,.49,z],.526,.11,cream,[PI/2,.08,0])
  m.ring([x,.712,z],1.036,.025,copper)
  m.ring([x,.644,z],1.011,.016,copper)
  // Laptop, potted plant and stacked clothbound books.
  const updateLaptop=laptop(m)
  plant(m,[6.22,0,2.77],2.31,'#e2a56d')
  for(let i=0;i<3;i++){
    const angle=(i-1)*.14
    const px=6.49+.08*i, pz=-.15+.09*i, y=i*.274
    m.box([px,y+.14,pz],[2.43,.235,2.93],'#f4d8ac',[0,angle,0])
    for(const dy of [.014,.259])m.box([px,y+dy,pz],[2.53,.036,3.04],[violet,'#a54b37','#484579'][i],[0,angle,0])
    m.box([px-1.23*Math.cos(angle),y+.14,pz+1.23*Math.sin(angle)],[.085,.27,3],[violet,'#a54b37','#484579'][i],[0,angle,0])
  }
  m.shade(5.96,.004,-.18,4.3,4.75,true)
  for(let i=0;i<2;i++){
    const a:Vec=[4.68+i*.28,.062,-2.35],b:Vec=[5.51+i*.42,.062,-.4-i*.38]
    m.rod(a,b,.119,i?violet:'#eda632')
    m.rod([a[0]-.115,.06,a[2]-.209],a,.012,'#f3d09a',.121)
    m.rod([a[0]-.14,.055,a[2]-.26],[a[0]-.1,.06,a[2]-.18],.014,'#242b32',.033)
    m.rod(b,[b[0]+.055,.061,b[2]+.09],.124,copper)
  }
  const rng=random(12)
  for(let i=0;i<5;i++){
    const a=rng()*3
    m.orb([-5.8+rng(),.019,-3.32-rng()*.68],[.26,.035,.094],i%2?'#898139':'#c09037',[0,a,0])
  }
  m.batch()
  return {desk:m,flat,board,updateLaptop}
}
