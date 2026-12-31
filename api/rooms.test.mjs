import test from 'node:test'
import assert from 'node:assert/strict'
import {once} from 'node:events'
import {WebSocket} from 'ws'
import {createApi} from './server.mjs'

async function setup(t){
  const api=createApi().listen(0,'127.0.0.1')
  await once(api,'listening')
  t.after(()=>api.close())
  return async (code,profile={})=>{
    const socket=new WebSocket('ws://127.0.0.1:'+api.address().port+'/rooms')
    const messages=[]
    socket.on('message',(bytes,binary)=>messages.push(binary?bytes:JSON.parse(bytes)))
    const read=async()=>{
      if(!messages.length)await once(socket,'message',{signal:AbortSignal.timeout(2000)})
      return messages.shift()
    }
    const send=data=>socket.send(JSON.stringify(data))
    await once(socket,'open')
    send({type:code?'join':'create',name:'Camille',avatar:2,code,...profile})
    return {socket,send,read,messages,welcome:await read()}
  }
}

test('Salons · avatar unique par socket, positions et voix isolées',async t=>{
  const connect=await setup(t)
  const a=await connect(),outside=await connect()
  const {code,id}=a.welcome
  assert.match(code,/^[A-Z2-9]{5}(-[A-Z2-9]{5}){4}$/)
  for(const group of code.split('-')){
    assert.match(group,/[A-Z]/)
    assert.match(group,/[2-9]/)
  }
  a.send({type:'pose',page:'atelier',inside:true,x:1,y:1.6,z:0,yaw:0})
  const b=await connect(code,{name:'Alex',avatar:5,id})
  assert.notEqual(b.welcome.id,id)
  assert.equal(b.welcome.people[0].avatar,2)
  assert.equal((await a.read()).person.avatar,5)
  b.send({type:'join',avatar:1})
  b.send({type:'mic',id:'spoof',on:true})
  assert.deepEqual(await a.read(),{type:'mic',id:b.welcome.id,on:true})
  const audio=Buffer.alloc(1280,42)
  a.socket.send(audio) // mic off
  b.socket.send(audio)
  const packet=await a.read()
  assert.equal(packet.subarray(0,36).toString(),b.welcome.id)
  assert.deepEqual(packet.subarray(36),audio)
  b.send({type:'mic',on:false})
  b.socket.send(audio)
  assert.equal((await a.read()).on,false)
  const c=await connect(code)
  assert.equal(c.welcome.people[0].pose.x,1)
  assert.equal(c.welcome.people[1].avatar,5)
  assert.equal((await a.read()).type,'joined')
  assert.equal((await b.read()).type,'joined')
  assert.equal(outside.messages.length,0)
})

test('Salons · un départ efface le profil, le dernier ferme le salon',async t=>{
  const connect=await setup(t)
  const a=await connect()
  const b=await connect(a.welcome.code)
  await a.read()
  b.socket.close()
  assert.deepEqual(await a.read(),{type:'left',id:b.welcome.id})
  a.socket.close()
  await once(a.socket,'close')
  assert.equal((await connect(a.welcome.code)).welcome.type,'error')
})

test('Salons · aucun accès avec un profil invalide ou au-delà de six lecteurs',async t=>{
  const connect=await setup(t)
  assert.equal((await connect(null,{avatar:88})).welcome.type,'error')
  const {code}=(await connect()).welcome
  for(let i=1;i<6;i++)assert.equal((await connect(code)).welcome.type,'welcome')
  assert.equal((await connect(code)).welcome.type,'error')
})

test('Salons · génération par le serveur et saisie sans tirets',async t=>{
  const connect=await setup(t)
  const a=await connect()
  const {code}=a.welcome
  assert.notEqual((await connect(code,{type:'create'})).welcome.code,code)
  assert.equal((await connect('ABC123')).welcome.type,'error')
  const b=await connect(code.replaceAll('-','').toLowerCase())
  assert.equal(b.welcome.people[0].id,a.welcome.id)
  assert.equal(b.welcome.code,code)
})
