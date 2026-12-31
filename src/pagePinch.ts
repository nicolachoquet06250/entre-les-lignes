type Point = {pointerId:number,clientX:number,clientY:number}

// Keep both contacts out of the tap/swipe handler until they are released.
export class PagePinch {
  private points = new Map<number,Point>()
  private start = 0
  private side = 0
  private tracking = false

  down(point:Point, center:number) {
    this.points.set(point.pointerId,point)
    if(this.points.size===2){
      const [a,b]=this.points.values()
      this.start=this.distance()
      this.side=(a.clientX+b.clientX)/2<center?-1:1
      this.tracking=true
    }
    return this.points.size>1
  }

  private distance(){
    const [a,b]=this.points.values()
    return Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)
  }

  move(point:Point) {
    if(!this.points.has(point.pointerId))return
    this.points.set(point.pointerId,point)
    if(!this.tracking||this.points.size!==2)return
    const change=this.distance()-this.start
    if(Math.abs(change)<16)return
    this.tracking=false
    return change>0?this.side:0
  }

  end(id:number) {
    if(this.points.delete(id))this.tracking=false
  }

  clear(){
    this.points.clear()
    this.tracking=false
  }
}
