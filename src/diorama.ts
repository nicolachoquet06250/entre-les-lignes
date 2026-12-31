import { violet } from './theme'
import type { Scene } from '@babylonjs/core/scene'
import { Model, PI, button, type Vec } from './model'
import { clockAngles } from './clock'
import { plant } from './apartment'
import { random, sans, serif, ink, wrap, paper } from './art'
import { chapters, portrait } from './chapters'

const cream='#f9ebce', dark='#161939', oak='#d69a58', terracotta='#c55738', white='#fffbee'
const bookColors = ['#cb5934','#e4a734',violet,'#ebb676','#335a7c','#8271a2']

function cypress(m:Model,x:number,z:number,h:number) {
  m.cyl([x,h*.26,z],.081,h*.46,'#825234')
  for(const [i,v] of [.55,.69,.8].entries()) {
    m.orb([x+Math.sin(i*3)*.06,h*v,z],[.34-i*.07,h*(.78-i*.11),.34-i*.07],['#443354','#814058','#c4704d'][i])
  }
  m.shade(x+.06,.106,z-.08,.7,.84)
}

function bookshelf(m:Model,x:number,z:number) {
  const rng=random(12)
  m.box([x,.72,z],[.59,1.3,.229],'#835938')
  for (let i=0;i<4;i++) {
    const y=.15+i*.318
    m.box([x,y,z-.02],[.64,.045,.3],oak)
    for (let j=0;j<7;j++){
      const h=.14+rng()*.135
      m.box([x-.236+j*.076,y+.02+h/2,z-.08],[.067,h,.181],bookColors[(i*4+j)%6])
      if (j%3===0) m.box([x-.236+j*.076,y+.05,z-.172],[.065,.017,.007],cream)
    }
  }
  m.box([x,1.38,z],[.64,.053,.29],oak)
  plant(m,[x+.242,1.4,z-.013],.33,cream)
}

function person(m:Model,x:number,z:number,teaching=false){
  const skin='#efb392',hair='#34282b',beard='#693d2d',jacket='#25283c',lapel='#3c415a'
  // Short rings of polygons give the head, bun and clothing flat facets.
  function band(y:number,depth:number,h:number,bottom:number,top:number,finish:string,ratio=1){
    const piece=m.cyl([x,y,z+depth],bottom,h,finish,top,12)
    piece.scaling.z=ratio
    piece.convertToFlatShadedMesh()
  }
  for(const s of [-1,1]){
    m.cyl([x+s*.073,.326,z],.111,.37,jacket,.137,8)
    m.box([x+s*.073,.152,z-.031],[.127,.092,.213],dark)
    const wrist=teaching&&s===1?.92:.46
    m.rod([x+s*.149,.686,z],[x+s*.23,wrist,z-.049],.123,jacket,.086)
    m.orb([x+s*.23,wrist+(wrist>.7?.032:-.028),z-.05],[.095,.108,.098],skin)
  }
  band(.591,0,.323,.373,.395,jacket,.66)
  m.box([x,.624,z-.124],[.117,.23,.015],'#284576')
  for(const s of [-1,1]){
    m.box([x+s*.067,.649,z-.135],[.05,.191,.02],lapel,[0,0,-s*.35])
    m.box([x+s*.034,.717,z-.15],[.066,.042,.03],dark,[0,0,s*.14])
  }
  m.cyl([x,.769,z],.14,.11,skin)
  // High forehead, swept-back hair and a tied topknot.
  band(.979,0,.184,.375,.385,skin,.93)
  band(1.096,0,.05,.385,.34,skin,.93)
  band(1.008,.06,.22,.355,.381,hair,.81)
  band(1.142,.005,.104,.391,.23,hair,.98)
  band(1.208,.06,.046,.115,.11,dark)
  band(1.251,.065,.069,.112,.171,hair)
  band(1.303,.065,.035,.171,.09,hair)
  // Tapered reddish-brown beard with a separate moustache.
  band(.87,-.015,.104,.289,.38,beard,.99)
  band(.793,-.033,.05,.17,.289,beard)
  for(const s of [-1,1]){
    m.orb([x+s*.19,.963,z],[.049,.087,.054],skin)
    m.rod([x+s*.174,.968,z-.052],[x+s*.16,1.103,z-.073],.031,hair,.066)
    m.rod([x+s*.17,.98,z-.056],[x+s*.135,.88,z-.115],.038,beard,.082)
    m.orb([x+s*.074,.995,z-.165],[.029,.038,.023],dark)
    m.rod([x+s*.042,1.033,z-.178],[x+s*.102,1.036,z-.15],.016,hair,.012)
    m.rod([x,.925,z-.203],[x+s*.068,.906,z-.188],.032,'#512f25',.019)
  }
  m.cyl([x,.954,z-.177],.054,.058,skin,.024,6)
  for(const s of [-1,1])m.rod([x,.883,z-.201],[x+s*.042,.891,z-.193],.009,hair)
  m.shade(x,.107,z,.6,.51)
}

function chair(m:Model, x:number, z:number, color:string) {
  m.cyl([x,.29,z],.05,.34,dark)
  for(let i=0;i<5;i++){
    const a=2*PI*i/5
    m.rod([x,.171,z],[x+Math.sin(a)*.227,.133,z+Math.cos(a)*.227],.029,dark)
  }
  m.box([x,.436,z],[.39,.084,.368],color)
  m.box([x,.65,z-.16],[.384,.363,.072],color,[-.12,0,0])
  m.shade(x,.109,z,.77,.68)
}

function desk(m:Model,x:number,z:number,width:number) {
  m.box([x,.536,z],[width,.071,.556],oak)
  for(const s of [-1,1]){
    m.box([x+s*(width*.5-.09),.301,z],[.088,.422,.457],cream)
  }
  m.shade(x,.108,z,width*1.35,1.08)
}

function monitor(m:Model,x:number,z:number,accent:string) {
  m.box([x,.595,z],[.28,.031,.18],dark)
  m.box([x,.701,z],[.04,.214,.04],dark)
  m.box([x,.904,z],[.69,.418,.052],dark)
  m.box([x,.904,z-.029],[.64,.359,.009],'#193456')
  const rng=random(7)
  for(let i=0;i<8;i++){
    const len=.102+rng()*.303
    m.box([x-.26+(i%3)*.03+len*.5,1.03-i*.036,z-.037],[len,.016,.006],[accent,'#f8a35d','#bfacf5',white][i%4])
  }
  m.box([x,.59,z-.228],[.414,.021,.134],'#e8e2cd')
  for(let i=0;i<3;i++)m.box([x,.603,z-.18-i*.037],[.379,.003,.014],'#9091a5')
}

function telescope(m:Model,x:number,z:number) {
  for(const a of [0,2.1,4.2]) m.rod([x,.82,z],[x+Math.sin(a)*.268,.115,z+Math.cos(a)*.268],.035,oak)
  const p=(u:number):Vec=>[x-.712*u,.87+.47*u,z-.43*u]
  m.rod(p(-.34),p(.52),.15,cream,.21)
  for(const a of [-.32,-.13,.33,.51])m.rod(p(a),p(a+.05),.19+(a+.3)*.051,violet)
  m.rod(p(-.5),p(-.34),.091,dark)
  m.rod(p(.55),p(.57),.158,'#29415b')
  m.shade(x,.11,z,.78,.62)
}

function server(m:Model,x:number,z:number) {
  m.box([x,.86,z],[.575,1.5,.57],'#284356')
  for(let i=0;i<10;i++){
    m.box([x,.22+i*.139,z-.296],[.504,.111,.06],dark)
    m.box([x-.057,.22+i*.139,z-.331],[.306,.024,.01],'#79969e')
    m.box([x+.17,.22+i*.139,z-.331],[.036,.036,.01],i%3?'#bc9aff':'#ffaf3d')
  }
}

function windowFrame(m:Model, x:number) {
  m.box([x,1.302,1.336],[1.35,1.283,.04],violet)
  m.box([x,1.302,1.31],[1.256,1.19,.025],'#a2dbed')
  m.box([x,1.128,1.29],[1.248,.207,.007],'#7eb4be')
  m.box([x,.857,1.286],[1.25,.331,.007],'#32aab7')
  m.box([x-.26,.97,1.277],[.186,.042,.01],white)
  m.rod([x-.26,.977,1.274],[x-.26,1.19,1.274],.013,white)
  m.box([x-.214,1.062,1.273],[.078,.123,.008],white,[0,0,.19])
  for (const dx of [-.616,0,.616])m.box([x+dx,1.3,1.263],[.035,1.18,.047],white)
  m.box([x,1.52,1.268],[1.25,.032,.051],white)
  m.box([x,.67,1.237],[1.452,.072,.228],white)
  // Striped, folded awning
  for(let i=0;i<9;i++){
    const red = i%2===0 ? terracotta : cream
    m.box([x-.681+i*.17,1.95,1.126],[.171,.043,.564],red,[-.35,0,0])
    m.box([x-.681+i*.17,1.79,.874],[.171,.134,.034],red)
  }
}

export function diorama(scene:Scene,index:number) {
  const chapter=chapters[index], id=chapter.id, color=chapter.color
  const m=new Model(scene,'Maquette · '+chapter.short)
  const t=m.texture('Insigne',768,192,(c,w,h)=>{
    c.fillStyle=color;c.fillRect(0,0,w,h)
    c.fillStyle=white;c.font=serif(105);c.textAlign='center'
    c.fillText(id==='atelier'?'N. Choquet':chapter.title,w/2,128,w-56)
  })
  // The cut-out platform, floor boards and two perpendicular paper walls
  const floor=button(m.box([0,.021,0],[3.49,.113,3.376],'#d2aa70'),'enter')
  for(let i=0;i<14;i++){
    m.box([-1.612+i*.248,.081,0],[.244,.04,3.324],['#ffe2b0','#efc992','#f4d2a3'][i%3])
  }
  m.box([.18,1.095,1.433],[3.045,2.001,.135],cream)
  m.box([1.62,1.08,.449],[.15,1.978,2.033],violet)
  m.box([1.527,.479,.445],[.045,.745,2.02],violet)
  m.box([1.616,2.084,.433],[.187,.083,2.181],oak)
  m.box([.169,2.114,1.44],[3.111,.079,.185],oak)
  m.box([.143,.196,1.352],[3.021,.17,.08],violet)
  m.box([.164,.132,-1.621],[3.142,.067,.098],cream)
  m.box([1.625,1.082,-.564],[.152,2.04,.062],oak)
  m.box([-1.322,1.106,1.433],[.108,2.017,.161],oak)
  for(let i=0;i<2;i++) m.box([.281,.118,-1.728-i*.099],[.98-i*.13,.084-i*.025,.177],oak)
  m.box([.971,1.784,1.282],[1.037,.31,.078],oak)
  m.plane([.971,1.784,1.232],.977,.253,t)
  m.box([1.529,1.29,.21],[.04,.59,.59],cream)
  m.cyl([1.49,1.29,.21],.45,.053,dark,.45,32,[0,0,PI/2])
  m.cyl([1.451,1.29,.21],.394,.031,cream,.394,32,[0,0,PI/2])
  for(let i=0;i<12;i++){
    const angle=i*PI/6
    m.box([1.433,1.29+.17*Math.cos(angle),.21+.17*Math.sin(angle)],
      [.006,i%3===0?.033:.018,.009],dark,[angle,0,0])
  }
  m.cyl([1.401,1.29,.21],.028,.012,terracotta,.028,16,[0,0,PI/2])
  m.box([.06,.105,-.494],[2.109,.009,1.39],violet)
  m.box([.06,.113,-.494],[2.01,.006,1.302],cream)
  m.box([.06,.117,-.494],[1.96,.004,1.259],violet)
  for (const z of [-1.012,.025])m.box([.06,.121,z],[1.866,.005,.023],'#d5af6d')
  cypress(m,-1.515,1.031,2.15)
  cypress(m,-1.574,.55,1.372)
  plant(m,[1.361,.115,-1.11],1.191,terracotta)
  plant(m,[-1.458,.11,-1.38],.508,color)
  const isAgency = id==='norsys' || !!chapter.parent
  const isClass = id==='iris'
  const isOffice = !isAgency && !isClass
  if(isOffice) windowFrame(m,-.405)
  else {
    m.box([-.376,1.29,1.328],[1.618,1.171,.052],oak)
    m.box([-.376,1.29,1.294],[1.541,1.101,.025],isClass?violet:white)
    for(let i=0;i<4;i++){
      const x=-.91+(i%2)*.697,y=1.04+Math.floor(i/2)*.391
      m.box([x+.17,y,1.27],[.493,.176,.02],isClass?cream:bookColors[i])
      m.rod([x+.17,y,1.259],[x+.17,1.277,1.259],.024,isClass?cream:dark)
    }
    m.rod([-.741,1.278,1.26],[-.045,1.278,1.26],.027,isClass?cream:dark)
  }
  if(id==='euclyde'){
    for(const x of [-1,-.28,.44,1.154])server(m,x,.835)
    server(m,1.077,-.121)
  } else if(id==='ia'){
    desk(m,-.37,.46,1.87)
    for(const x of [-.78,.04])monitor(m,x,.57,color)
    chair(m,-.37,-.24,color)
    server(m,1.08,.82)
    person(m,.87,-.47)
  } else if(isAgency || isClass) {
    if(isClass) {
      for(const x of [-.771,.618]){desk(m,x,.17,1.026);chair(m,x,-.423,terracotta)}
      person(m,.931,.846,true)
    } else {
      m.box([-.08,.541,.041],[1.041,.079,1.574],oak)
      m.box([-.08,.317,.041],[.438,.427,.853],cream)
      for(const x of [-.817,.679])for(const z of [-.395,.423])chair(m,x,z,color)
      m.box([-.21,.593,.426],[.33,.026,.29],white)
      m.box([-.18,.607,-.071],[.31,.04,.22],dark)
      m.box([-.18,.716,.03],[.313,.205,.026],dark,[.16,0,0])
      plant(m,[1.227,.118,.886],.993,cream)
      person(m,-1.217,-.733)
    }
  } else {
    desk(m,-.289,.744,1.712)
    monitor(m,-.358,.804,color)
    bookshelf(m,1.036,.984)
    chair(m,-.24,.037,terracotta)
    plant(m,[.318,.584,.781],.44,terracotta)
    if(id==='atelier'){
      telescope(m,-1.022,-.581)
      m.cyl([-.948,.593,.688],.17,.029,violet)
      m.cyl([-.948,.729,.688],.026,.255,dark)
      m.orb([-.948,.898,.688],[.126,.21,.128],dark)
      m.ring([-.948,.889,.688],.13,.013,oak)
      person(m,.823,-.336)
    }
    if(id==='azuriel'){
      m.box([-.982,.66,.65],[.27,.155,.238],dark)
      m.rod([-1.146,.773,.59],[-.826,.773,.59],.089,terracotta)
      for(const x of [-1.144,-.831])m.cyl([x,.754,.593],.128,.093,terracotta)
      person(m,.762,-.441)
    }
    if(id==='ice'||id==='daftlink'){
      desk(m,-.133,-.883,1.956)
      for(let i=0;i<3;i++){
        const w=id==='ice'?.202+i*.132:.192,x=-.747+i*.593
        m.box([x,.78,-.932],[w,.406,.049],dark,[.24,0,0])
        m.box([x,.78,-.959],[w-.038,.324,.011],bookColors[i],[.24,0,0])
      }
    }
    if(id==='doctissimo'||id==='santiane'){
      person(m,-1.007,-.606)
      for(let i=0;i<3;i++){
        const x=.656+i*.108, y=.133+i*.03
        m.box([x,y,-.661],[.514,.026,.691],white)
        for(let l=0;l<5;l++)m.box([x,y+.015,-.447-l*.097],[.387,.005,.023],l===1?terracotta:color)
      }
    }
  }
  // The screen actually moves out of the projector axis on the first successful placement.
  const obstacle=m.box([-.1,.84,.475],[.728,.484,.086],dark)
  obstacle.name='Écran mobile'
  obstacle.setEnabled(id==='norsys')
  m.batch()
  // Keep the hands separate from the static dial so the same meshes can rotate.
  const hands=[
    {mesh:m.box([1.425,0,0],[.008,.116,.019],dark),offset:.04},
    {mesh:m.box([1.416,0,0],[.007,.161,.012],dark),offset:.0625},
    {mesh:m.box([1.408,0,0],[.005,.209,.007],'#cc3823'),offset:.06}
  ]
  let lastSecond=-1
  function syncClock(second:number){
    if(lastSecond===second)return
    lastSecond=second
    const angles=clockAngles(new Date(second*1000))
    hands.forEach(({mesh,offset},i)=>{
      const angle=angles[i]
      mesh.rotation.x=angle
      mesh.position.y=1.29+offset*Math.cos(angle)
      mesh.position.z=.21+offset*Math.sin(angle)
    })
  }
  for (const piece of m.root.getChildMeshes()) {
    if (piece.name!=='Écran mobile') {
      piece.isPickable=true
      piece.metadata={action:'enter'}
    }
  }
  floor.metadata={action:'enter'}
  // Generous invisible pick volumes keep the handles usable on a phone or
  // with an XR ray. Geometry remains shared and batched underneath them.
  const touch=m.color('#010101')
  touch.alpha=0
  const hotspot=(pos:Vec,size:Vec,action:string,label:string)=>{
    const hit=button(m.box(pos,size,touch),action)
    hit.metadata.label=label
  }
  if(id==='atelier'){
    hotspot([-1.07,.72,-.63],[.72,1.21,.71],'passion-0','Le télescope · Astronomie')
    hotspot([-.946,.82,.649],[.31,.506,.29],'passion-1','Le micro · Chant')
    hotspot([1.028,.77,.886],[.659,1.41,.4],'passion-2','La bibliothèque · Cinéma et mangas')
  }
  if(id==='norsys'){
    obstacle.isPickable=true
    obstacle.metadata={action:'projector',label:'Déplacer le moniteur'}
  }
  if(id==='ice'||id==='daftlink'){
    for(let i=0;i<3;i++)hotspot([-.747+i*.593,.78,-.933],[.36,.471,.231],'device-'+i,chapter.steps[0].choices[i])
  }
  if(id==='iris')hotspot([.931,.62,.846],[.54,1.16,.437],'student','Écouter l’étudiante')
  // A contextual mission display, also used in headsets. Update the canvas in
  // place on each decision instead of reallocating the whole model.
  const display=m.texture('Mission',1024,512,()=>{})
  const board=m.plane([-.36,1.423,.798],1.454,.691,display)
  board.setEnabled(false)
  const tx=display.diffuseTexture as import('@babylonjs/core/Materials/Textures/dynamicTexture').DynamicTexture
  let target=0
  function update(picks:number[],inside:boolean){
    target=picks.length ? 1:0
    board.setEnabled(inside && id!=='euclyde')
    const c=tx.getContext() as CanvasRenderingContext2D
    c.fillStyle=ink;c.fillRect(0,0,1024,512)
    c.fillStyle='#ffdc93';c.font=serif(65)
    c.fillText(chapter.title,42,90,940)
    c.fillStyle=paper;c.font=sans(37)
    const completed=picks.length===chapter.steps.length
    if(index===0&&picks.length){
      let y=173
      for(const [i,answer] of picks.entries())y=wrap(c,portrait[i][answer],42,y,938,46)+13
    }else if(completed)wrap(c,chapter.result,42,182,938,52)
    else {
      c.font=serif(55)
      wrap(c,chapter.mission,42,182,938,63)
      c.font=sans(37)
      wrap(c,picks.length? picks.map((n,i)=>'✓ '+chapter.steps[i].choices[n]).join('   /   ') : chapter.skills.join('  ·  '),42,320,938,49)
    }
    for(let i=0;i<3;i++){
      c.fillStyle=i<picks.length?'#f4cb85':'#64688f'
      c.fillRect(42+i*317,451,298,11)
    }
    tx.update()
  }
  return {m, update, tick(dt:number,second:number){
    syncClock(second)
    obstacle.position.x+=(target*1.19-.1-obstacle.position.x)*Math.min(1,dt*22)
  }}
}
