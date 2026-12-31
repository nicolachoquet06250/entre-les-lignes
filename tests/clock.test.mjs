import test from 'node:test'
import assert from 'node:assert/strict'
import {clockAngles} from '../src/clock.ts'

test('Horloge locale · la trotteuse indique la seconde et les autres aiguilles suivent',()=>{
  const angles=clockAngles(new Date(2026,1,1,15,30,15))
  const degrees=angles.map(a=>-a*180/Math.PI)
  for(const [i,d] of [105.125,181.5,90].entries())assert.ok(Math.abs(degrees[i]-d)<1e-8)
})

test('Horloge · passage de minuit et reprise à l’heure locale après une pause',()=>{
  const at=(h,m,s)=>clockAngles(new Date(2026,1,1,h,m,s))
  assert.ok(at(23,59,59).every(a=>a<-6))
  assert.ok(at(0,0,0).every(a=>a===0))
  assert.deepEqual(at(12,0,0),at(0,0,0))
  assert.equal(at(20,0,45)[2],-1.5*Math.PI)
})
