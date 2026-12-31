import test from 'node:test'
import assert from 'node:assert/strict'
import { PagePinch } from '../src/pagePinch.ts'

const point=(pointerId,clientX,clientY=100)=>({pointerId,clientX,clientY})
for(const [side,x] of [[-1,100],[1,300]]){
  test('Zoom tactile · côté initial '+side+' et recentrage',()=>{
    const pinch=new PagePinch()
    assert.equal(pinch.down(point(1,x),200),false)
    assert.equal(pinch.down(point(2,x,160),200),true)
    assert.equal(pinch.move(point(2,x,165)),undefined)
    assert.equal(pinch.move(point(2,400-x,190)),side)
    assert.equal(pinch.move(point(2,x,125)),undefined)
    pinch.end(1)
    pinch.end(2)
    pinch.down(point(3,x),200)
    pinch.down(point(4,x+60),200)
    assert.equal(pinch.move(point(4,x+20)),0)
  })
}
test('Zoom tactile · un doigt seul ou un geste annulé ne change pas la caméra',()=>{
  const pinch=new PagePinch()
  pinch.down(point(1,50),200)
  assert.equal(pinch.move(point(1,110)),undefined)
  pinch.down(point(2,160),200)
  pinch.end(2)
  assert.equal(pinch.move(point(1,50)),undefined)
  pinch.clear()
  assert.equal(pinch.down(point(3,80),200),false)
})
