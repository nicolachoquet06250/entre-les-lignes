import { violet, bookmarkColor } from './theme'
import { Mesh } from '@babylonjs/core/Meshes/mesh'
import { VertexData } from '@babylonjs/core/Meshes/mesh.vertexData'
import { VertexBuffer } from '@babylonjs/core/Buffers/buffer'
import { Animation } from '@babylonjs/core/Animations/animation'
import { AnimationGroup } from '@babylonjs/core/Animations/animationGroup'
import '@babylonjs/core/Animations/animatable'
import type { Scene } from '@babylonjs/core/scene'
import type { StandardMaterial } from '@babylonjs/core/Materials/standardMaterial'
import { Model, PI, button, clamp } from './model'
import { galleryHit } from './sophGallery'
import type { DynamicTexture } from '@babylonjs/core/Materials/Textures/dynamicTexture'
import { cover, leaf, drawGallery } from './art'
import { chapterRow, projectLink, contentsIndex, contentsLink, pages } from './chapters'

export const width=4.16, depth=5.28, height=.28
const n=56

// A subdivided leaf curls around the binding. U is reversed on the verso so
// the print on a turned sheet never reads backwards.
class Sheet {
  mesh: Mesh
  private pos:number[]=[]
  private uv:number[]=[]
  private ind:number[]=[]
  constructor(parent:Model, side: number, tag: string) {
    this.mesh = button(new Mesh(tag,parent.scene),tag)
    this.mesh.parent=parent.root
    for(let i=0;i<=n;i++) {
      this.pos.push(0,0,-depth/2,0,0,depth/2)
      const u=side===1 ? i/n : 1-i/n
      this.uv.push(u,0,u,1)
      if(i<n){
        const a=i*2
        this.ind.push(a,a+2,a+1,a+2,a+3,a+1)
      }
    }
    const data=new VertexData()
    data.positions=this.pos
    data.uvs=this.uv
    data.indices=this.ind
    data.normals=new Array(this.pos.length).fill(0)
    data.applyToMesh(this.mesh,true)
    this.curve(side,0)
  }
  curve(side:number,t:number) {
    const phase=Math.sin(t*PI)
    for(let i=0;i<=n;i++){
      const u=i/n, a=PI*t + phase*.36*(.55-u)
      const r=.006+width*u
      const x=side*r*Math.cos(a)
      const arch=.125*Math.sin(PI*Math.pow(u,.57))+.076*(1-Math.exp(-13*u))
      const y=height+arch+r*Math.sin(a)
      this.pos[i*6]=this.pos[i*6+3]=x
      this.pos[i*6+1]=y+phase*.28*u
      this.pos[i*6+4]=y
    }
    this.mesh.updateVerticesData(VertexBuffer.PositionKind,this.pos,true)
  }
  set material(mat:StandardMaterial){mat.backFaceCulling=false;this.mesh.material=mat}
}

export class Book {
  model: Model
  left:Sheet
  right:Sheet
  moving:Sheet
  backside:Sheet
  stack:Model
  half:Model
  private textures=new Map<string,StandardMaterial>()
  private group:AnimationGroup
  private motion={angle:0}
  index=0
  next=0
  sign=1
  progress=0
  constructor(readonly scene:Scene,initialIndex=0){
    const body = this.model=new Model(scene,'Livre')
    this.stack = new Model(scene,'Reliure')
    this.half = new Model(scene,'Bloc gauche')
    for(const s of [-1,1]){
      const m = s<0?this.half:this.stack
      m.root.parent=body.root
      m.box([s*2.12,.058,0],[4.32,.116,5.55],violet)
      m.box([s*2.12,.122,0],[4.3,.014,5.52],'#b98443')
      m.box([s*2.08,.198,0],[4.14,.137,5.26],'#dcc49d')
      for(let i=0;i<8;i++){
        const w=4.145+(i%3)*.008
        m.box([s*w/2,.143+i*.0188,0],[w,.014,5.27+(i%2)*.012],i%2?'#fff3d4':'#f8e2ba')
      }
      m.batch()
    }
    body.cyl([0,.115,0],.29,5.53,'#11143d',.29,28,[PI/2,0,0])
    body.box([.16,.22,-2.945],[.26,.028,.75],'#ad3d28',[.3,0,0])
    for(let i=0;i<pages.length;i++){
      const page=pages[i]
      if(i!==0&&!page.entries)continue
      const z=2.05-page.section*1.025
      const tabColor=bookmarkColor(page.section)
      const tab=button(body.box([4.36,.205,z],[.43,.045,.477],tabColor),'page-'+i)
      tab.metadata.label=pages[i].short
      const txt=body.texture('tab'+i,90,120,(c,w,h)=>{
        c.fillStyle=tabColor;c.fillRect(0,0,w,h)
        c.fillStyle='#fffae5';c.font='600 43px Inter, Arial';c.textAlign='center'
        c.fillText('0'+page.section,w/2,77)
      })
      body.plane([4.424,.23,z],.305,.45,txt,[PI/2,0,0])
    }
    this.left=new Sheet(body,-1,'prev')
    this.right=new Sheet(body,1,'next')
    this.moving=new Sheet(body,1,'sheet')
    this.backside=new Sheet(body,-1,'sheet')
    this.moving.mesh.position.y=this.backside.mesh.position.y=.018
    const animation=new Animation('Pliage','angle',60,Animation.ANIMATIONTYPE_FLOAT,Animation.ANIMATIONLOOPMODE_CONSTANT)
    animation.setKeys([{frame:0,value:0},{frame:18,value:0},{frame:82,value:1},{frame:100,value:1}])
    this.group=new AnimationGroup('Feuilleter',scene)
    this.group.addTargetedAnimation(animation,this.motion)
    this.group.start(false).pause()
    this.show(initialIndex)
  }
  private print(i:number,left:boolean,preview=false){
    const key=i+':'+left
    if(!this.textures.has(key)){
      const draw=i<0?cover:leaf(pages[i],i,left,preview)
      // Passing pages are never left open. Avoid full-resolution texture uploads in XR.
      const mat=preview?this.model.texture(key,512,640,c=>{
        c.scale(.5,.5)
        draw(c,1024,1280)
      }):this.model.texture(key,1024,1280,draw)
      this.textures.set(key,mat)
    }
    return this.textures.get(key)!
  }
  displaySlide(i:number){
    if(pages[this.index]?.id!=='soph-ia'||this.next!==this.index)return
    const texture=this.textures.get(this.index+':false')?.diffuseTexture as DynamicTexture
    drawGallery(texture.getContext() as CanvasRenderingContext2D,i)
    texture.update()
  }
  show(i:number) {
    this.index=this.next=i
    this.progress=0
    this.left.mesh.setEnabled(i>=0)
    this.half.root.setEnabled(i>=0)
    if(i>=0) this.left.material=this.print(i,true)
    this.right.material=this.print(i,false)
    this.right.mesh.name=i<0?'open':'next'
    this.right.mesh.metadata.action=this.right.mesh.name
    const entries=pages[i]?.entries,directory=pages[i]?.directory
    this.left.mesh.metadata.link=directory!==undefined?(v:number)=>projectLink(true,v,directory):i===contentsIndex?(v:number)=>contentsLink(true,v):undefined
    this.right.mesh.metadata.link=pages[i]?.id==='soph-ia'?galleryHit:directory!==undefined?(v:number)=>projectLink(false,v,directory):i===contentsIndex?(v:number)=>contentsLink(false,v):entries ? (v:number)=>{
      const row=entries.findIndex((_,n)=>Math.abs(chapterRow(n,entries.length)-(1-v)*1280)<(entries.length===5?75:80))
      if(row>=0)return {action:'page-'+(i+row+1),label:entries[row].title}
    } : undefined
    this.moving.mesh.setEnabled(false)
    this.backside.mesh.setEnabled(false)
    for(const [key,mat] of this.textures){
      if(Number(key.split(':')[0])!==i){
        mat.dispose(false,true)
        this.textures.delete(key)
        this.model.materials.delete(key)
      }
    }
  }
  begin(i:number,preview=false) {
    this.next=i
    const forward=i>this.index
    this.sign=forward?1:-1
    const a=forward?this.index:i, b=forward?i:this.index
    if(a>=0) this.left.material=this.print(a,true,preview&&i===a)
    this.left.mesh.setEnabled(a>=0)
    this.half.root.setEnabled(true)
    this.right.material=this.print(b,false,preview&&i===b)
    this.moving.material=this.print(a,false,preview&&i===a)
    this.backside.material=this.print(b,true,preview&&i===b)
    this.seek(0)
  }
  seek(p:number) {
    this.progress=clamp(p)
    this.group.goToFrame(this.progress*100)
    const t=this.sign===1 ? this.motion.angle : 1-this.motion.angle
    const front=t<=.5
    this.moving.mesh.setEnabled(front)
    this.backside.mesh.setEnabled(!front)
    if(front) this.moving.curve(1,t)
    else this.backside.curve(-1,1-t)
    if(this.next<0||this.index<0){
      this.half.root.scaling.x=Math.max(.001,clamp((t-.52)*2.1))
    }
  }
  dispose(){
    this.group.dispose()
    this.half.dispose()
    this.stack.dispose()
    this.model.dispose()
  }
}
