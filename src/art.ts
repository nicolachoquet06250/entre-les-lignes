import { artwork, avatarFrames, contributorPhotos } from './projectArt'
import { slides, pictures } from './sophGallery'
import { violet, bookmarkColor } from './theme'
import { DynamicTexture } from '@babylonjs/core/Materials/Textures/dynamicTexture'
import { StandardMaterial } from '@babylonjs/core/Materials/standardMaterial'
import { Color3 } from '@babylonjs/core/Maths/math.color'
import type { Scene } from '@babylonjs/core/scene'
import logoUrl from './nicovers06.png'
import type { Project } from './projects'
import { firstProject, projectRows, contentsRows, chapterRow, chapters, type Spread } from './chapters'
import { drawLogos } from './logos'

export type Paint = (ctx: CanvasRenderingContext2D, w: number, h: number) => void
export const ink = violet
export const gold = '#ad773b'
export const paper = '#fff6db'
export const sans = (n: number) => '600 '+n+'px Inter, Arial'
export const serif = (n: number, italic = false) => (italic ? 'italic ' : '')+'500 '+n+'px "EB Garamond", Georgia'
export function random(seed: number) {
  return () => ((seed = (Math.imul(seed,1664525) + 1013904223) >>> 0) / 4294967296)
}

export function paint(scene: Scene, name: string, w: number, h: number, draw: Paint, unlit = true, alpha = false) {
  const tx = new DynamicTexture(name, {width:w, height:h}, scene, true)
  const c = tx.getContext() as CanvasRenderingContext2D
  c.save()
  draw(c,w,h)
  c.restore()
  tx.hasAlpha = alpha
  tx.anisotropicFilteringLevel = 8
  tx.update()
  const mat = new StandardMaterial(name,scene)
  mat.diffuseTexture = tx
  mat.specularColor = Color3.Black()
  mat.disableLighting = unlit
  if (unlit) mat.emissiveColor = Color3.White()
  if (alpha) mat.useAlphaFromDiffuseTexture = true
  return mat
}

export function wrap(c: CanvasRenderingContext2D, words: string, x: number, y: number, max: number, line: number) {
  let text = ''
  for (const word of words.split(' ')) {
    const next = text ? text+' '+word : word
    if (text && c.measureText(next).width > max) {
      c.fillText(text,x,y,max)
      y += line
      text = word
    } else text = next
  }
  c.fillText(text,x,y,max)
  return y + line
}

function stroke(c: CanvasRenderingContext2D, points: number[][], color: string, width = 3) {
  c.beginPath()
  points.forEach(([x,y],i) => i ? c.lineTo(x,y) : c.moveTo(x,y))
  c.strokeStyle = color
  c.lineWidth = width
  c.stroke()
}

function ornament(c: CanvasRenderingContext2D, x: number, y: number, size: number, color: string) {
  c.save()
  c.translate(x,y)
  c.fillStyle=color
  c.beginPath()
  for (let i=0;i<8;i++) {
    const a = i*Math.PI/4, r = size*(i%2 ? .28 : 1)
    c.lineTo(Math.cos(a)*r, Math.sin(a)*r)
  }
  c.closePath()
  c.fill()
  c.restore()
}

// Line engraving of the bay, printed along the lower margin and on the cloth cover.
function coastline(c: CanvasRenderingContext2D, y: number, color: string) {
  const rng = random(83)
  c.save()
  c.translate(0,y)
  c.lineJoin = 'round'
  for (let n=0;n<3;n++) {
    const pts = Array.from({length:101},(_,i) => [110+8*i, Math.min(20, -40+18*n+Math.sin(i*.1)*34+Math.sin(i*.26)*10+rng()*6)])
    stroke(c,pts,color,2)
  }
  stroke(c,[[110,24],[910,24]],color)
  for(let i=0;i<60;i++) {
    const x=120+rng()*720,h=34+rng()*85
    stroke(c,[[x,h],[x+8+rng()*58,h-.6]],color,2)
  }
  for(const [x,s] of [[420,.7],[520,1.1],[640,.45]]) {
    c.save()
    c.translate(x,66)
    c.scale(s,s)
    stroke(c,[[-44,0],[46,0],[31,12],[-32,12],[-44,0]],color,3)
    stroke(c,[[-2,-5],[-2,-112],[-34,-9],[-2,-5],[36,-11],[4,-88],[4,0]],color,3)
    c.restore()
  }
  c.fillStyle=color
  for (const [x,h] of [[150,144],[183,98],[825,105],[872,163],[901,94]]) {
    c.beginPath()
    c.moveTo(x-3,75)
    c.bezierCurveTo(x-24,72, x-10,74-h, x,74-h)
    c.bezierCurveTo(x+10,74-h, x+24,72, x+3,75)
    c.fill()
    c.fillRect(x-2,70,4,32)
  }
  c.restore()
}

// The text-free icon from https://nicovers06.fr/assets/logos/app-512.png
// has a #181818 background. Use its contrast as ink coverage, including
// the antialiased edges and the cutouts inside the headset.
export const logo = document.createElement('canvas')
export async function prepareCoverLogo() {
  const icon = new Image()
  icon.src = logoUrl
  await icon.decode()
  logo.width = 332
  logo.height = 262
  const ctx = logo.getContext('2d')!
  ctx.drawImage(icon, -90, -125)
  const pixels = ctx.getImageData(0, 0, logo.width, logo.height)
  const data = pixels.data
  for (let i=0; i<data.length; i+=4) {
    data[i+3] = (data[i]-24)*255/(255-24)
    data[i] = 0xff
    data[i+1] = 0xdc
    data[i+2] = 0x96
  }
  ctx.putImageData(pixels, 0, 0)
}

export const cover: Paint = (c,w,h) => {
  const rng=random(12)
  c.fillStyle=ink
  c.fillRect(0,0,w,h)
  for(let i=0;i<24000;i++){
    c.fillStyle=rng()>.5?'#0001':'#fff1'
    c.fillRect(rng()*w,rng()*h,2,2)
  }
  c.fillStyle='#ffdc96'
  c.strokeStyle=c.fillStyle
  c.lineWidth=4
  c.strokeRect(54,50,w-108,h-100)
  c.lineWidth=1.5
  c.strokeRect(66,62,w-132,h-124)
  c.textAlign='center'
  c.font=sans(32)
  c.fillText('N I C O L A S    C H O Q U E T',w/2,190)
  c.drawImage(logo,w/2-114,225,228,180)
  c.font=serif(156)
  c.fillText('Entre les',w/2,552)
  c.font=serif(194,true)
  c.fillText('lignes',w/2,726)
  coastline(c,949,'#edc586')
  c.font=sans(26)
  c.fillText('P O R T F O L I O    E N    R E L I E F',w/2,1180)
}

function opening(c:CanvasRenderingContext2D,page:Spread,index:number,left:boolean){
  const entries=page.entries!
  const foil='#ffdc96'
  if(left){
    c.fillStyle=page.color
    c.fillRect(0,0,1024,1280)
    c.strokeStyle=foil
    c.lineWidth=3
    c.strokeRect(56,58,900,1164)
    c.fillStyle=foil
    c.textAlign='center'
    c.font=sans(34)
    c.fillText('C H A P I T R E    0'+page.section,506,185)
    ornament(c,506,276,39,foil)
    c.font=serif(154,true)
    const lines=page.title.split(' et ')
    c.fillText(lines[0],506,lines.length>1?456:520,802)
    if(lines.length>1)c.fillText('et '+lines[1],506,586,802)
    c.fillStyle=paper
    c.font=sans(37)
    c.fillText(page.date,506,710)
    coastline(c,966,foil)
    return
  }
  c.fillStyle=page.color
  c.font=serif(73,true)
  if(page.id==='norsys'){
    drawLogos(c,page.id,118,121,148)
    c.fillText('Mes missions',405,146)
  }else c.fillText('Dans ce chapitre',118,146)
  c.font=page.id==='norsys'?'400 35px Inter, Arial':'400 38px Inter, Arial'
  c.fillStyle=ink
  wrap(c,page.story,118,232,795,50)
  entries.forEach((entry,i)=>{
    const y=chapterRow(i,entries.length)
    stroke(c,[[118,y-72],[916,y-72]],'#c3995b',2)
    if(page.id==='guestbook'){
      c.font=sans(36)
      c.fillStyle=gold
      c.fillText(String(i+1).padStart(2,'0'),120,y+16)
      c.fillStyle=ink
      c.font=serif(58)
      c.fillText(entry.title,208,y+4,592)
      c.font=sans(28)
      c.fillText(entry.date,210,y+51,586)
      c.fillStyle=gold
      c.fillText('p. '+((index+i+1)*2+1),837,y+8)
      return
    }
    drawLogos(c,entry.id,118,y,92)
    c.fillStyle=ink
    c.font=serif(68)
    c.fillText(entry.title,302,y+2,500)
    c.font=sans(30)
    c.fillStyle=page.color
    c.fillText(entry.date,304,y+52,491)
    c.fillStyle=gold
    c.fillText('p. '+((index+i+1)*2+1),837,y+8)
  })
}

function contents(c:CanvasRenderingContext2D,left:boolean){
  if(left){
    c.fillStyle=ink
    c.font=serif(132,true)
    c.fillText('Sommaire',102,205)
    ornament(c,834,164,34,gold)
  }
  for(const {page,index,y} of contentsRows(left)){
    const heading=!!page.entries||index===0
    const x=left?98:112
    if(heading){
      c.fillStyle=bookmarkColor(page.section)
      c.fillRect(x-14,y-49,841,98)
      c.fillStyle='#ffdc96'
      c.font=sans(36)
      c.fillText('0'+page.section,x+14,y+13)
      c.fillStyle=paper
      c.font=serif(57,true)
      c.fillText(index?page.title:'Prologue',x+103,y+17,600)
    }else{
      drawLogos(c,page.id,x+10,y,74)
      c.fillStyle=ink
      c.font=serif(54)
      c.fillText(page.title,x+166,y+17,537)
      stroke(c,[[x,y+52],[x+805,y+52]],'#d2b88b',1)
      c.fillStyle=gold
    }
    c.font=sans(30)
    c.fillText('p. '+(index*2+1),x+729,y+11)
  }
}

function projectDirectory(c:CanvasRenderingContext2D,left:boolean,page:Spread){
  const accent=bookmarkColor(4)
  c.fillStyle=accent
  c.font=sans(32)
  c.fillText(left?'C H A P I T R E    04':'S O M M A I R E    '+(page.directory!+1)+'   /   3',104,127)
  c.fillStyle=ink
  c.font=serif(105,true)
  c.fillText(left?page.title:page.date,98,244,815)
  for(const {project,index,y} of projectRows(left,page.directory!)){
    stroke(c,[[106,y-70],[914,y-70]],'#c3995b',2)
    c.fillStyle=accent
    c.font=sans(36)
    c.fillText(String(index-firstProject+1).padStart(2,'0'),108,y+6)
    c.fillStyle=ink
    c.font=serif(63)
    c.fillText(project.title,196,y+6,599)
    c.font=sans(30)
    c.fillStyle=accent
    c.fillText(project.date,198,y+58,598)
    c.fillStyle=gold
    c.fillText('p. '+(index*2+1),828,y+6)
  }
}

function recommendation(c:CanvasRenderingContext2D,page:Spread,left:boolean){
  c.textAlign='center'
  if(left){
    c.fillStyle=ink
    c.fillRect(66,72,884,1118)
    c.fillStyle='#ffdc96'
    c.font=sans(32)
    c.fillText('L I V R E   D’ O R',508,216)
    ornament(c,508,336,38,'#ffdc96')
    c.fillStyle=paper
    c.font=serif(96,true)
    c.fillText(page.title,508,568,804)
    c.font=sans(33)
    c.fillText(page.date,508,676,780)
    coastline(c,952,'#ffdc96')
    return
  }
  c.fillStyle=gold
  c.font=serif(164)
  c.fillText('“',512,212)
  c.fillStyle=ink
  let size=55,lines:string[]=[]
  for(;size>=20;size--){
    c.font=serif(size,true)
    lines=[]
    for(const paragraph of page.story.split(/\r\n|\n\r|\r|\n/)){
      let line=''
      for(const word of paragraph.split(/\s+/)){
        const next=line?line+' '+word:word
        if(line&&c.measureText(next).width>800){lines.push(line);line=word}
        else line=next
      }
      lines.push(line)
    }
    if(lines.length*size*1.22<=912)break
  }
  const step=Math.min(size*1.22,912/lines.length)
  lines.forEach((text,i)=>c.fillText(text,512,652+(i-(lines.length-1)/2)*step,800))
  ornament(c,512,1164,20,gold)
}

export function drawGallery(c:CanvasRenderingContext2D,i:number){
  c.save()
  c.fillStyle=ink
  c.fillRect(68,70,888,1106)
  c.textAlign='center'
  c.fillStyle='#ffdc96'
  c.font=sans(39)
  c.fillText(slides[i].title,512,137,834)
  c.drawImage(pictures[i],90,182,844,844*889/1280)
  c.font=sans(37)
  c.fillText((i+1)+'   /   '+slides.length,512,868)
  for(const x of [180,844]){
    const d=x===180?-1:1
    c.beginPath()
    c.arc(x,850,52,0,Math.PI*2)
    c.fill()
    stroke(c,[[x-d*10,828],[x+d*11,850],[x-d*10,872]],ink,8)
  }
  c.fillStyle=paper
  c.textAlign='left'
  c.font='400 41px Inter, Arial'
  wrap(c,slides[i].text,122,989,790,55)
  c.restore()
}

function drawContributors(c:CanvasRenderingContext2D,people:NonNullable<Project['contributors']>,accent:string){
  const columns=people.length===1?1:2
  const rows=Math.ceil(people.length/columns)
  const cell=808/columns
  const height=Math.min(122,224/rows)
  const radius=Math.min(46,height*.4)
  c.save()
  stroke(c,[[108,956],[916,956]],gold,2)
  people.forEach(({name,contribution,photo},i)=>{
    const x=108+i%columns*cell+radius
    const y=973+(Math.floor(i/columns)+.5)*height
    const image=photo&&contributorPhotos.get(photo)
    c.save()
    c.beginPath()
    c.arc(x,y,radius,0,Math.PI*2)
    c.clip()
    if(image){
      const size=Math.min(image.naturalWidth,image.naturalHeight)
      const [left,top,side]=avatarFrames[photo]??[(image.naturalWidth-size)/2,(image.naturalHeight-size)/2,size]
      c.drawImage(image,left,top,side,side,
        x-radius,y-radius,2*radius,2*radius)
    }else{
      c.fillStyle=ink
      c.fill()
      c.fillStyle=paper
      c.font=sans(Math.round(radius*.8))
      c.textAlign='center'
      c.textBaseline='middle'
      c.fillText(name.split(/\s+/).slice(0,2).map(part=>part[0]).join(''),x,y,radius*1.6)
    }
    c.restore()
    const width=cell-2*radius-38
    c.fillStyle=ink
    c.font=sans(Math.min(36,Math.floor(height*.36)))
    c.fillText(name,x+radius+20,y+(contribution?-4:11),width)
    if(contribution){
      c.fillStyle=accent
      c.font=sans(Math.min(30,Math.floor(height*.3)))
      c.fillText(contribution,x+radius+20,y+height*.31,width)
    }
  })
  c.restore()
}

function projectSheet(c:CanvasRenderingContext2D,project:Project,index:number,left:boolean){
  const foil='#ffdc96'
  const accent=bookmarkColor(4)
  if(left){
    c.fillStyle=accent
    c.font=sans(32)
    c.fillText('P R O J E T S    /    '+String(index-firstProject+1).padStart(2,'0'),108,152)
    stroke(c,[[450,141],[897,141]],gold,3)
    c.fillStyle=ink
    c.font=serif(project.title.length>20?78:95)
    wrap(c,project.title,100,346,816,111)
    c.font=serif(59,true)
    c.fillText(project.date,106,568,815)
    c.fillStyle=accent
    c.font=sans(40)
    c.fillText(project.role,108,680,808)
    c.fillStyle=ink
    c.font='400 40px Inter, Arial'
    if(project.contributors?.length){
      c.font='400 36px Inter, Arial'
      wrap(c,project.story,108,755,805,48)
      drawContributors(c,project.contributors,accent)
    }else wrap(c,project.story,108,805,805,59)
    return
  }
  c.save()
  c.fillStyle=ink
  c.fillRect(0,0,1024,1280)
  c.strokeStyle=foil
  c.lineWidth=2
  c.strokeRect(64,62,896,1120)
  if(project.id==='soph-ia'){
    drawGallery(c,0)
    c.restore()
    return
  }
  const image=artwork.get(project.id)
  if(image){
    const scale=Math.min(842/image.naturalWidth,550/image.naturalHeight)
    const w=scale*image.naturalWidth,h=scale*image.naturalHeight
    c.drawImage(image,512-w/2,375-h/2,w,h)
  }else{
    drawProjectIcon(c,project,foil,accent)
  }
  c.textAlign='left'
  c.fillStyle=paper
  c.font='400 40px Inter, Arial'
  wrap(c,project.detail,130,763,764,57)
  ornament(c,512,1116,26,foil)
  c.restore()
}

function drawProjectIcon(c:CanvasRenderingContext2D,project:Project,foil:string,accent:string){
  const rect=(x:number,y:number,w:number,h:number,color=foil,r=12)=>{
    c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()
  }
  const tint=project.id.startsWith('vue')?'#81d6ba':project.id==='orange-vr'?'#ff9651':'#a9b8ff'
  rect(184,200,656,414,'#414984',24)
  for(let i=0;i<3;i++)rect(216+i*36,226,20,20,[foil,paper,tint][i])
  rect(201,268,622,327,ink)
  switch(project.kind){
    case 'candle':
      for(const [x,y] of [[342,454],[512,380],[682,421]]){
        rect(x-69,y,138,567-y,paper,14)
        rect(x-69,y+26,138,39,foil,1)
        rect(x-3,y-24,6,24,paper)
        c.fillStyle='#ffae57'
        c.beginPath()
        c.moveTo(x,y-94)
        c.bezierCurveTo(x+65,y-4,x-65,y+3,x,y-94)
        c.fill()
      }
      break
    case 'mountain':
      rect(632,300,88,88,foil,44)
      for(const [x,y,color] of [[398,312,tint],[611,368,'#766bc1']] as const){
        c.fillStyle=color
        c.beginPath();c.moveTo(x-181,548);c.lineTo(x,y);c.lineTo(x+181,548);c.fill()
        c.fillStyle=paper
        c.beginPath();c.moveTo(x-54,y+(548-y)*.3);c.lineTo(x,y);c.lineTo(x+54,y+(548-y)*.3);c.fill()
      }
      break
    case 'chess':
      for(let i=0;i<8;i++)for(let j=0;j<8;j++)rect(368+i*36,288+j*36,36,36,(i+j)%2?tint:paper,0)
      for(const [x,y] of [[458,450],[494,414],[530,414],[566,450]])rect(x-14,y-14,28,28,ink,14)
      break
    case 'city':
    case 'stats':
      for(const [i,h] of [74,146,110,210,257].entries()){
        const x=268+101*i
        rect(x,554-h,82,h,i%2?tint:foil,5)
        if(project.kind==='city')for(let dy=19;dy<h-14;dy+=36){
          rect(x+15,554-h+dy,17,18,ink,2)
          rect(x+48,554-h+dy,17,18,ink,2)
        }
      }
      break
    case 'shirt':
      c.fillStyle=tint
      c.beginPath()
      for(const [x,y] of [[459,315],[512,354],[565,315],[639,327],[708,411],[642,454],[610,422],[610,557],[414,557],[414,422],[382,454],[316,411],[385,327]])c.lineTo(x,y)
      c.fill()
      c.font=sans(40);c.fillStyle=ink;c.textAlign='center';c.fillText('OKLM',512,458)
      break
    case 'code':
      c.font='600 64px monospace';c.textAlign='center';c.fillStyle=foil
      c.fillText(({gognito:'AWS Cognito','go-build':'go build',usensia:'Usensia',ts2vrcs:'TS → C# / U#'} as Record<string,string>)[project.id]??project.title,512,459,542)
      break
    case 'network':
      for(const [x,y] of [[316,356],[316,507],[708,356],[708,507]]){
        stroke(c,[[512,431],[x,y]],tint,11)
        rect(x-44,y-44,88,88,tint,44)
      }
      rect(446,365,132,132,foil,66)
      break
    case 'blocks':
      for(let j=0;j<3;j++)for(let i=0;i<5;i++){
        if(j===0&&i!==2||j===1&&i===0)continue
        rect(269+i*99,298+j*92,93,85,[foil,tint,'#8473c6'][j],3)
        rect(269+i*99,298+j*92,93,15,paper,3)
      }
      break
    case 'circuit':
      for(let i=0;i<4;i++){
        const x=i===0?271:312,y=313+i*60
        rect(x,y,229-i*14,55,i%2?tint:foil)
        rect(x+23,y+17,114-i*14,15,ink)
      }
      stroke(c,[[518,341],[684,341],[684,430]],paper,7)
      rect(612,404,146,129,tint)
      rect(649,435,71,63,ink)
      rect(670,454,28,28,foil)
      break
    case 'calendar':
      for(let i=0;i<21;i++)rect(258+i%7*74,330+Math.floor(i/7)*72,62,59,[3,8,11,16].includes(i)?foil:tint)
      break
    case 'vr':
      rect(300,337,424,187,tint,72)
      rect(327,361,370,139,ink,55)
      for(const x of [371,563])rect(x,384,90,90,foil,45)
      rect(473,471,78,87,ink,39)
      break
    case 'slides':
      c.fillStyle=foil;c.font=serif(96,true);c.textAlign='center'
      c.fillText('Alpine.js',512,440)
      for(let i=0;i<5;i++)rect(417+i*42,505,21,21,i===2?foil:tint)
      break
    case 'editor':
      for(let i=0;i<4;i++)rect(248,313+i*63,133,51,i===1?foil:tint)
      rect(408,312,365,240,paper)
      rect(432,342,318,64,tint)
      rect(432,425,131,99,accent)
      for(let i=0;i<3;i++)rect(583,433+i*33,163-i*30,14,ink)
      break
    case 'desktop':
      rect(263,303,350,189,tint)
      rect(405,355,319,165,paper)
      rect(405,355,319,34,foil)
      for(let i=0;i<3;i++)rect(434,411+i*31,229-i*40,13,accent)
      for(let i=0;i<7;i++)rect(335+i*54,541,40,40,i%2?tint:foil)
  }
}

export function leaf(chapter: Spread, index: number, left: boolean,preview=false): Paint {
  return (c,w,h) => {
    const rng = random(823)
    const gradient=c.createLinearGradient(0,0,0,h)
    gradient.addColorStop(0,'#fffcf0')
    gradient.addColorStop(1,'#fbedd1')
    c.fillStyle=gradient
    c.fillRect(0,0,w,h)
    for (let i=0;i<(preview?0:22000);i++) {
      c.fillStyle=rng()>.4?'#9161260b':'#ffffff53'
      c.fillRect(rng()*w,rng()*h,rng()*4+1,1+rng()*2)
    }
    const edge=c.createLinearGradient(left?w:0,0,left?0:w,0)
    edge.addColorStop(0,'#47200373')
    edge.addColorStop(.025,'#613c1942')
    edge.addColorStop(.125,'#58340e03')
    edge.addColorStop(.91,'#683c1002')
    edge.addColorStop(1,'#a962181f')
    c.fillStyle=edge
    c.fillRect(0,0,w,h)
    c.fillStyle=gold
    c.font=sans(27)
    const no = String(chapter.section).padStart(2,'0')
    const scene=chapters[chapter.level]
    if(chapter.recommendation)recommendation(c,chapter,left)
    else if(chapter.id==='contents')contents(c,left)
    else if(chapter.directory!==undefined)projectDirectory(c,left,chapter)
    else if(chapter.project)projectSheet(c,chapter.project,index,left)
    else if(chapter.entries){
      opening(c,chapter,index,left)
      if(left)return
    }
    else if(left && chapter.id==='azuriel'){
      c.fillText('C H A P I T R E    '+no+'    /    A L T E R N A N C E S',108,127)
      c.fillStyle=ink
      c.font=serif(97)
      c.fillText(chapter.title,drawLogos(c,chapter.id,104,235,100),265,610)
      c.font=sans(34)
      c.fillText(chapter.date+' · '+chapter.role,108,352,800)
      stroke(c,[[108,402],[913,402]],gold,3)
      c.font='400 37px Inter, Arial'
      let y=470
      for(const text of [chapter.story,...scene.projects??[]]){
        y=wrap(c,text,108,y,812,48)+24
      }
    }
    else if(left && chapter.id==='ia'){
      c.fillText('C H A P I T R E    '+no+'    /    N O R S Y S',110,126)
      c.fillStyle=chapter.color
      c.font=serif(94)
      c.fillText(chapter.title,drawLogos(c,chapter.id,106,223,105),253,610)
      c.font=sans(33)
      c.fillText(chapter.date+' · Intercontrat à Biot',110,340,800)
      const topics=[
        ['n8n','J’automatise les revues de code et la rédaction des notes de version.'],
        ['VS Code','Mon extension relie l’éditeur à l’IA hébergée par Norsys.'],
        ['Serveurs MCP','Mes serveurs suivent les tokens par projet et par personne et permettent de réserver une salle via l’IA.'],
        ['Bibliothèque interne','Mon outil en Go importe des agents, des prompts et des compétences dans un projet.']
      ]
      let y=375
      for(const [title,description] of topics){
        stroke(c,[[110,y],[905,y]],'#c3995b',2)
        c.fillStyle=chapter.color
        c.font=serif(53,true)
        c.fillText(title,110,y+51)
        c.fillStyle=ink
        c.font='400 36px Inter, Arial'
        y=wrap(c,description,110,y+96,805,41)+4
      }
    }
    else if(left) {
      ornament(c,122,135,27,gold)
      c.fillText(index ? 'C H A P I T R E    '+no : 'P R O L O G U E',172,145)
      stroke(c,[[550,135],[890,135]],'#c3995b',2)
      c.fillStyle=ink
      if(!index){
        c.font=serif(171)
        c.fillText('Nicolas',97,354)
        c.font=serif(172,true)
        c.fillText('Choquet',100,510)
      } else {
        c.fillStyle=chapter.color
        c.font=serif(138)
        const x=drawLogos(c,chapter.id,104,326,136)
        c.fillText(chapter.title,x,371,910-x)
        c.font=serif(63,true)
        c.fillStyle=ink
        c.fillText(chapter.date,110,488,810)
      }
      c.fillStyle=ink
      c.font=sans(43)
      c.fillText(chapter.role,110,635,800)
      stroke(c,[[110,688],[245,688]],gold,5)
      c.fillStyle='#292948'
      c.font='400 41px Inter, Arial'
      wrap(c,chapter.story,110,778,785,59)
      if(!index) {
        coastline(c,1092,'#947543')
      } else {
        c.font=sans(32)
        c.fillStyle=chapter.color
        c.fillText(scene.skills.join('  /  '),110,1180,800)
      }
    } else {
      c.textAlign='center'
      c.font=sans(28)
      c.fillStyle='#847457'
      if(index){
        const label=chapter.short.toUpperCase()
        const x=(w-Math.min(675,c.measureText(label).width)-94)/2
        c.textAlign='left'
        c.fillText(label,drawLogos(c,chapter.id,x,94,55),106,675)
        c.textAlign='center'
      }else c.fillText('S O P H I A - A N T I P O L I S',w/2,106,800)
      c.strokeStyle='#c6a674'
      c.lineWidth=2
      c.strokeRect(75,172,w-150,h-432)
      for (let i=0;i<15;i++) {
        const p=89+i*60
        stroke(c,[[p,173],[p,h-260]],'#c5975f47',1)
        stroke(c,[[76,185+i*58],[w-76,185+i*58]],'#c5975f47',1)
      }
      ornament(c,140,1140,20,gold)
      ornament(c,884,1140,20,gold)
      c.fillStyle=ink
      c.font=serif(63,true)
      c.fillText(index ? scene.mission : 'Mon atelier',w/2,1160,685)
    }
    c.textAlign='center'
    c.font=serif(33)
    c.fillStyle=chapter.project&&!left?'#ffdc96':gold
    c.fillText('—   '+(index*2+(left?1:2))+'   —',w/2,h-48)
  }
}

export const oak: Paint = (c,w,h) => {
  const rng=random(19)
  c.fillStyle='#bd804d'
  c.fillRect(0,0,w,h)
  for(let i=0;i<8;i++){
    const y=h*i/8
    c.fillStyle=['#ce9462','#c68c57','#c88f5c','#d49a67'][i%4]
    c.fillRect(0,y,w,h/8)
    c.fillStyle='#8c543c'
    c.fillRect(0,y,w,2)
    c.fillStyle='#f8c188'
    c.fillRect(0,y+2,w,1.5)
  }
  for(let i=0;i<3800;i++){
    const x=rng()*w,y=rng()*h,l=rng()*w/2,r=rng()*12
    c.lineWidth=1+rng()*3
    c.strokeStyle=rng()>.4?'#72360a15':'#ffe6b523'
    c.beginPath()
    c.moveTo(x-l,y)
    c.bezierCurveTo(x-l/2,y-r,x+l/2,y+r,x+l,y)
    c.stroke()
  }
  const shade=c.createLinearGradient(0,0,w,h*.4)
  shade.addColorStop(0,'#ffe7bd82')
  shade.addColorStop(.47,'#ffe49728')
  shade.addColorStop(1,'#5e210924')
  c.fillStyle=shade
  c.fillRect(0,0,w,h)
}
