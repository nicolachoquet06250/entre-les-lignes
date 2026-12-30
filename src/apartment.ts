import type { Scene } from '@babylonjs/core/scene'
import { Model, PI, type Vec } from './model'
import { oak, random } from './art'

const pine='#1e5143', cream='#fff3d4', copper='#c28745'

export function plant(m:Model, p:Vec, s:number, pot:string) {
  const [x,y,z]=p
  m.cyl([x,y+s*.19,z],s*.34,s*.38,pot,s*.48,16)
  m.cyl([x,y+s*.38,z],s*.49,s*.07,pot,s*.49,16)
  m.cyl([x,y+s*.419,z],s*.43,s*.012,'#62432d')
  for(let i=0;i<13;i++){
    const a=2.4*i,r=s*(i<6?.22:.1),h=s*(.57+(i%5)*.064)
    const X=x+Math.sin(a)*r,Z=z+Math.cos(a)*r
    m.rod([x,y+s*.4,z],[X,y+h,Z],s*.015,pine)
    m.orb([X,y+h,Z],[s*.14,s*(.42+.04*(i%3)),s*.052],['#38714a','#789143',pine,'#99ad57'][i%4],[i<6?1:.56,a,0])
  }
}

export function apartment(scene:Scene){
  const m=new Model(scene,'Bureau face à la baie')
  const board=m.texture('chêne',2048,1024,oak,true)
  m.plane([0,-.013,-1.27],23,10.6,board,[PI/2,0,0])
  for(const z of [-11.87,-22.47]) m.plane([0,-.013,z],23,10.6,board,[PI/2,0,0])
  m.box([0,-.15,-1.27],[23,.26,10.6],'#845033')
  // Stone window ledge, a slim brass track and two recessed frames.
  m.box([0,-.18,4.41],[32,.38,.72],'#ffe9c3')
  m.box([0,.05,4.63],[32,.1,.18],'#ebd6b1')
  m.box([0,.117,4.64],[32,.035,.062],copper)
  for(const s of [-1,1]){
    m.box([s*6.1,5,4.56],[.19,10,.35],cream)
    m.box([s*6.24,5,4.6],[.086,10,.27],'#a77547')
    for(let i=0;i<11;i++)m.cyl([s*(6.66+i*.28),4,4.3-(i%3)*.07],.43,8,i%2?'#f8e5c4':'#fff3d8',.52)
  }

  m.shade(.25,.003,-.2,12.6,7.88,true)
  for(let i=0;i<3;i++)m.shade(-2.87+i*2.88,.006,-.4,6.6,6.9)
  // Coffee on a ceramic saucer.
  const x=-5.3,z=.6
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
  // Potted olive branches and stacked clothbound books.
  plant(m,[-6.72,0,3.04],2.96,'#ae5538')
  plant(m,[6.22,0,2.77],2.31,'#e2a56d')
  for(let i=0;i<3;i++){
    const angle=(i-1)*.14
    const px=6.49+.08*i, pz=-.15+.09*i, y=i*.274
    m.box([px,y+.14,pz],[2.43,.235,2.93],'#f4d8ac',[0,angle,0])
    for(const dy of [.014,.259])m.box([px,y+dy,pz],[2.53,.036,3.04],[pine,'#a54b37','#285878'][i],[0,angle,0])
    m.box([px-1.23*Math.cos(angle),y+.14,pz+1.23*Math.sin(angle)],[.085,.27,3],[pine,'#a54b37','#285878'][i],[0,angle,0])
  }
  m.shade(5.96,.004,-.18,4.3,4.75,true)
  for(let i=0;i<2;i++){
    const a:Vec=[4.68+i*.28,.062,-2.35],b:Vec=[5.51+i*.42,.062,-.4-i*.38]
    m.rod(a,b,.119,i?pine:'#eda632')
    m.rod([a[0]-.115,.06,a[2]-.209],a,.012,'#f3d09a',.121)
    m.rod([a[0]-.14,.055,a[2]-.26],[a[0]-.1,.06,a[2]-.18],.014,'#242b32',.033)
    m.rod(b,[b[0]+.055,.061,b[2]+.09],.124,copper)
  }
  const rng=random(12)
  for(let i=0;i<5;i++){
    const a=rng()*3
    m.orb([-5.8+rng(),.019,-.92-rng()],[.26,.035,.094],i%2?'#898139':'#c09037',[0,a,0])
  }
  m.batch()
  return m
}
