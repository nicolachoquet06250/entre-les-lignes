import { projectSites } from './projectSites.ts'
import { bookmarkColor, violet } from './theme.ts'
import { pages, contentsIndex } from './chapters.ts'

export const width=1200,height=700
const taskY=606,gold='#ffdc96'
type Control={
  action:string,label:string,x:number,y:number,w:number,h:number,
  disabled?:boolean,selected?:boolean,section?:number
}
export function desktopState(){
  return {room:'',mic:false,menu:false,small:false,status:'open' as 'open'|'minimized'|'closed'}
}
type Desktop=ReturnType<typeof desktopState>

export function desktopAction(d:Desktop,action:string){
  const menu=d.menu
  d.menu=false
  switch(action){
    case 'start': d.menu=!menu;break
    case 'minimize': d.status='minimized';break
    case 'resize': d.small=!d.small;break
    case 'close': d.status='closed';d.small=false;break
    case 'reader': d.status=d.status==='open'&&!menu?'minimized':'open';break
    case 'launch': d.status='open';break
    default:
      if(menu&&action==='contents')d.status='open'
      return false
  }
  return true
}

function windowControls(index:number){
  const current=pages[index]
  const controls:Control[]=[
    {action:'minimize',label:'Réduire',x:900,y:0,w:100,h:78},
    {action:'resize',label:'Agrandir ou restaurer',x:1000,y:0,w:100,h:78},
    {action:'close',label:'Fermer',x:1100,y:0,w:100,h:78},
    {action:'contents',label:'Sommaire',x:20,y:86,w:366,h:66,selected:index===contentsIndex},
  ]
  pages.forEach((page,i)=>{
    if(i!==0&&!page.entries)return
    controls.push({action:'page-'+i,label:i===0?'Prologue':page.title,
      x:20,y:158+page.section*74,w:366,h:68,section:page.section,
      selected:index!==contentsIndex&&current?.section===page.section})
  })
  const website=current&&projectSites[current.id]
  if(website)controls.push({action:'website',label:'Ouvrir le site de '+current.short,x:1024,y:338,w:96,h:96})
  controls.push(
    {action:'enter',label:!current?'Ouvrir le livre':index===contentsIndex?'Lire le chapitre 1':current.recommendation?'Retour au livre d’or':current.id==='guestbook'?'Lire les messages':current.project?'Sommaire des projets':current.directory!==undefined?'Lire la première fiche':current.entries?'Lire le chapitre':index===0?'Entrer dans l’atelier':'Explorer la scène',x:484,y:338,w:website?524:636,h:96},
    {action:'prev',label:index===0?'Couverture':'Précédent',x:438,y:484,w:352,h:98,disabled:index<0},
    {action:'next',label:'Suivant',x:814,y:484,w:352,h:98,disabled:index===pages.length-1}
  )
  return controls
}

const placement=(small:boolean)=>small?{x:84,y:40,scale:.86}:{x:0,y:0,scale:1}
const menuItems:Control[]=[
  {action:'launch',label:'Entre les lignes',x:38,y:302,w:485,h:85},
  {action:'contents',label:'Sommaire',x:38,y:396,w:485,h:85},
  {action:'quit',label:'Quitter la VR',x:38,y:490,w:485,h:85}
]
function menuControls(d:Desktop):Control[]{
  if(!d.room)return menuItems
  return [...menuItems,
    {action:'mic',label:d.mic?'Couper le micro':'Activer le micro',x:38,y:117,w:485,h:80},
    {action:'disconnect',label:'Quitter le salon',x:38,y:208,w:485,h:80}]
}
function tasks(muted:boolean):Control[]{
  return [
    {action:'start',label:'Démarrer',x:12,y:612,w:106,h:82},
    {action:'reader',label:'Entre les lignes',x:134,y:612,w:352,h:82},
    {action:'quit',label:'Quitter la VR',x:546,y:612,w:255,h:82},
    {action:'sound',label:muted?'Son coupé':'Son activé',x:818,y:612,w:210,h:82}
  ]
}

// Screen-space hit rectangles follow the window when it changes size.
export function desktopControls(index:number,muted:boolean,d=desktopState()){
  const controls=tasks(muted)
  if(d.menu)return [...controls,...menuControls(d)]
  if(d.status!=='open')return controls
  const {x,y,scale}=placement(d.small)
  return controls.concat(windowControls(index).map(b=>({...b,
    x:x+b.x*scale,y:y+b.y*scale,w:b.w*scale,h:b.h*scale
  })))
}

export function desktopHit(controls:Control[],u:number,v:number){
  const x=u*width,y=(1-v)*height
  return controls.find(b=>!b.disabled&&x>=b.x&&x<b.x+b.w&&y>=b.y&&y<b.y+b.h)
}

export function paintDesktop(c:CanvasRenderingContext2D,index:number,muted:boolean,d:Desktop,hover:Set<string>,busy:boolean,logo:CanvasImageSource,now:Date){
  function box(x:number,y:number,w:number,h:number,r:number,color:string){
    c.fillStyle=color
    c.beginPath()
    c.roundRect(x,y,w,h,r)
    c.fill()
  }
  function text(label:string,x:number,y:number,size:number,color:string,max:number){
    c.fillStyle=color
    c.font='600 '+size+'px Inter, Arial'
    c.fillText(label,x,y,max)
  }
  function book(x:number,y:number){
    box(x,y,52,52,12,violet)
    for(const dx of [9,28])box(x+dx,y+13,15,26,3,gold)
  }
  c.textBaseline='middle'
  c.textAlign='left'
  const hot=(action:string)=>hover.has(action)&&!busy
  if(d.small||d.status!=='open'){
    const sky=c.createLinearGradient(0,0,width,taskY)
    sky.addColorStop(0,'#181d51')
    sky.addColorStop(.6,'#47428c')
    sky.addColorStop(1,'#9686cc')
    c.fillStyle=sky
    c.fillRect(0,0,width,taskY)
    for(let i=0;i<9;i++){
      c.beginPath()
      c.moveTo(-20,410+i*24)
      c.bezierCurveTo(600,680+i*20,700,10+i*32,1240,168+i*32)
      c.strokeStyle='#ffffff26'
      c.lineWidth=4
      c.stroke()
    }
    c.drawImage(logo,504,220,192,152)
  }
  if(d.status==='open'){
    const {x,y,scale}=placement(d.small)
    c.save()
    c.translate(x,y)
    c.scale(scale,scale)
    c.beginPath()
    c.roundRect(0,0,width,taskY,d.small?19:0)
    c.clip()
    box(0,0,width,taskY,0,'#f7f8ff')
    box(0,0,405,taskY,0,'#e7eafa')
    box(0,0,width,78,0,'#d9def3')
    book(22,13)
    text('Entre les lignes',94,41,35,violet,470)
    const page=pages[index]
    box(438,104,728,356,24,violet)
    const section=!page?'Couverture':index===contentsIndex?'Sommaire':index===0?'Prologue':'Chapitre 0'+page.section
    text(section,484,162,36,gold,395)
    if(page)text('p. '+(index*2+1)+' / '+pages.length*2,907,162,32,'#d7dcff',210)
    text(page?.title??'Entre les lignes',484,234,54,'#ffffff',636)
    box(484,286,636,10,5,'#505583')
    if(page)box(484,286,636*(index+1)/pages.length,10,5,gold)
    for(const b of windowControls(index)){
      const {x,y,w,h,action}=b
      const cy=y+h/2
      const active=!d.menu&&hot(action)
      if(y===0){
        if(active)box(x,y,w,h,0,action==='close'?'#bc344d':'#bfc4e5')
        c.lineWidth=4
        c.strokeStyle=active&&action==='close'?'white':violet
        if(action==='close'){
          c.beginPath()
          c.moveTo(x+37,26);c.lineTo(x+63,52)
          c.moveTo(x+63,26);c.lineTo(x+37,52)
          c.stroke()
        }else if(action==='minimize')box(x+34,39,32,4,0,violet)
        else if(d.small)c.strokeRect(x+36,25,28,28)
        else{
          c.strokeRect(x+42,23,24,24)
          box(x+34,31,24,24,0,active?'#bfc4e5':'#d9def3')
          c.strokeRect(x+34,31,24,24)
        }
        continue
      }
      const nav=x<405,primary=action==='enter'
      const ink=b.disabled||busy?'#777d97':violet
      box(x,y,w,h,15,active?'#c5c6ff':primary?gold:b.selected?'#ffffff':nav?'#e7eafa':'#e4e8f9')
      if(active){
        c.strokeStyle=primary?'#ffffff':'#6352c4'
        c.lineWidth=6
        c.stroke()
      }
      if(action==='website'){
        const cx=x+w/2
        c.strokeStyle=violet
        c.lineWidth=5
        c.beginPath()
        c.arc(cx,cy,30,0,Math.PI*2)
        c.moveTo(cx+13,cy)
        c.ellipse(cx,cy,13,30,0,0,Math.PI*2)
        c.moveTo(cx-30,cy)
        c.lineTo(cx+30,cy)
        c.stroke()
      }else if(nav){
        if(b.selected)box(x,y+15,8,h-30,4,violet)
        if(b.section!==undefined){
          box(x+24,cy-30,60,60,12,bookmarkColor(b.section))
          text('0'+b.section,x+34,cy+1,31,'#fff',42)
        }else for(let i=-1;i<=1;i++)box(x+30,cy+i*15-3,46,6,3,violet)
        const [first,second]=b.label.split(' et ')
        if(second){
          text(first,x+104,cy-15,28,ink,w-113)
          text('et '+second,x+104,cy+15,28,ink,w-113)
        }else text(b.label,x+104,cy,36,ink,w-113)
      }else{
        c.textAlign='center'
        text(primary&&busy?'Feuilletage…':b.label,x+w/2+(action==='prev'?23:-23),cy,primary?42:36,ink,w-97)
        c.textAlign='left'
        const dir=action==='prev'?-1:1,ax=dir===1?x+w-45:x+45
        c.strokeStyle=ink
        c.lineWidth=6
        c.lineJoin='round'
        c.beginPath()
        c.moveTo(ax-9*dir,cy-16)
        c.lineTo(ax+7*dir,cy)
        c.lineTo(ax-9*dir,cy+16)
        c.stroke()
      }
    }
    c.restore()
  }
  if(d.menu){
    box(0,0,width,taskY,0,'#10143370')
    box(18,d.room?14:193,525,d.room?579:400,24,'#edf0ff')
    if(d.room){
      text(d.room.slice(0,17),58,44,33,violet,445)
      text(d.room.slice(17),58,85,33,violet,445)
    }else text('Nicolas Choquet',58,250,38,violet,430)
    for(const b of menuControls(d)){
      box(b.x,b.y,b.w,b.h,14,hot(b.action)?'#c5c6ff':'#fff')
      text(b.label,b.x+26,b.y+44,34,b.action==='quit'?'#983047':violet,395)
      text('›',b.x+427,b.y+41,49,violet,32)
    }
  }
  box(0,taskY,width,height-taskY,0,violet)
  for(const {x,y,w,h,action,label} of tasks(muted)){
    if(hot(action)||action==='start'&&d.menu||action==='reader'&&d.status==='open')
      box(x,y,w,h,12,hot(action)?'#5f59ac':'#383e79')
    if(action==='start')c.drawImage(logo,x+13,y+10,80,63)
    if(action==='reader'){
      book(x+12,y+15)
      text(label,x+78,654,32,'white',w-94)
      if(d.status!=='closed')box(x+110,688,132,5,3,gold)
    }
    if(action==='quit')text(label,x+22,654,31,'white',w-44)
    if(action==='sound'){
      c.fillStyle='white'
      c.beginPath()
      for(const [a,b] of [[9,-7],[18,-7],[32,-20],[32,20],[18,7],[9,7]])c.lineTo(x+a,653+b)
      c.fill()
      text(muted?'×':')',x+35,653,30,'white',20)
      text(label,x+60,654,29,'white',w-66)
    }
  }
  c.textAlign='right'
  text(now.toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'}),1178,637,30,'white',134)
  text(now.toLocaleDateString('fr-FR'),1178,674,23,'#d9def3',137)
  c.textAlign='left'
}
