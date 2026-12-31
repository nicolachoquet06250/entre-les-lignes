import test from 'node:test'
import assert from 'node:assert/strict'
import {flipThrough} from '../src/flip.ts'
import {pages} from '../src/chapters.ts'

for(const [start,end] of [[-1,pages.length-1],[pages.length-1,1],[4,-1],[0,2]]){
  test('Feuilletage continu de '+start+' à '+end+', sans maquette intermédiaire',()=>{
    const route=flipThrough(start,end)
    const step=Math.sign(end-start)
    for(let i=start;i!==end;i+=step){
      assert.equal(route.next(),i+step)
      assert.equal(route.allowsModel(i),i===start)
      assert.equal(route.allowsModel(i+step),i+step===end)
      let previous=0
      for(let n=0;n<100;n++){
        const frame=route.advance(n%2?1/90:1)
        assert.ok(frame.progress>previous&&frame.progress<=1)
        previous=frame.progress
        assert.equal(frame.done,frame.turned&&i+step===end)
        if(frame.turned){assert.ok(n>=3);break}
      }
    }
  })
}
