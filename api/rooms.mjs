import {randomUUID} from 'node:crypto'
import {WebSocketServer,WebSocket} from 'ws'

import {generateCode,normalizeCode} from './roomCode.ts'

const send=(ws,message)=>{
  if(ws.bufferedAmount>512*1024)return ws.terminate()
  if(ws.readyState===WebSocket.OPEN)ws.send(JSON.stringify(message))
}

export function attachRooms(server){
  const sockets=new WebSocketServer({server,path:'/rooms',maxPayload:32768,perMessageDeflate:false})
  const rooms=new Map()
  const pulse=setInterval(()=>{
    for(const ws of sockets.clients){
      if(!ws.alive)ws.terminate()
      else {ws.alive=false;ws.ping()}
    }
  },20000)
  pulse.unref()
  sockets.on('close',()=>clearInterval(pulse))
  sockets.on('connection',ws=>{
    if(sockets.clients.size>300)return ws.close(1013)
    const id=randomUUID()
    const sender=Buffer.from(id,'ascii')
    let room,code,person,credit=60,last=Date.now()
    const timeout=setTimeout(()=>ws.terminate(),10000)
    ws.alive=true
    ws.on('pong',()=>{ws.alive=true})
    ws.on('error',()=>ws.terminate())
    function broadcast(event){
      for(const peer of room.values())if(peer.ws!==ws)send(peer.ws,event)
    }
    function reject(reason){
      send(ws,{type:'error',reason})
      ws.close(1008)
    }
    ws.on('close',()=>{
      clearTimeout(timeout)
      if(!room?.delete(id))return
      if(!room.size)rooms.delete(code)
      else broadcast({type:'left',id})
    })
    ws.on('message',(bytes,binary)=>{
      if(ws.readyState!==WebSocket.OPEN)return
      const now=Date.now()
      credit=Math.min(60,credit+(now-last)*.05)-(binary?1:Math.ceil(bytes.length/1024))
      last=now
      if(credit<0)return ws.close(1008)
      if(binary){
        if(!person?.mic||bytes.length!==1280)return
        const packet=Buffer.concat([sender,bytes])
        for(const peer of room.values()){
          if(peer.ws!==ws&&peer.ws.readyState===WebSocket.OPEN&&peer.ws.bufferedAmount<32768)peer.ws.send(packet)
        }
        return
      }
      let msg
      try{msg=JSON.parse(bytes.toString())}catch{return ws.close(1007)}
      if(!msg||typeof msg!=='object')return ws.close(1008)
      if(!person){
        const {name,avatar,photo=''}=msg
        if(typeof photo!=='string'||photo.length>20000||(photo&&!/^data:image\/jpeg;base64,\/9j\/[a-zA-Z0-9+\/]+=*$/.test(photo)))
          return reject('Avatar invalide.')
        if(!['create','join'].includes(msg.type)||typeof name!=='string'||!name.trim()||
          name.length>24||/[\x00-\x1f]/.test(name)||!Number.isInteger(avatar)||avatar<0||avatar>5)
          return reject('Profil invalide.')
        if(msg.type==='create'){
          do{code=generateCode()}while(rooms.has(code))
          rooms.set(code,new Map())
        }else{
          code=normalizeCode(msg.code)
          if(!code)return reject('Code de salon invalide.')
        }
        room=rooms.get(code)
        if(!room)return reject('Salon introuvable. Vérifie le code.')
        if(room.size>=6)return reject('Ce salon est complet.')
        clearTimeout(timeout)
        person={id,name:name.trim(),avatar,photo,mic:false}
        send(ws,{type:'welcome',code,id,people:Array.from(room.values(),p=>p.person)})
        room.set(id,{ws,person})
        broadcast({type:'joined',person})
        return
      }
      if(msg.type==='pose'){
        const {page,inside,x,y,z,yaw}=msg
        if(typeof page!=='string'||page.length>100||typeof inside!=='boolean'||
          ![x,y,z,yaw].every(n=>Number.isFinite(n)&&Math.abs(n)<=100))return
        person.pose={page,inside,x,y,z,yaw}
        broadcast({type:'pose',id,pose:person.pose})
      }else if(msg.type==='mic'&&typeof msg.on==='boolean'){
        person.mic=msg.on
        broadcast({type:'mic',id,on:msg.on})
      }
    })
  })
  return ()=>{for(const ws of sockets.clients)ws.terminate();sockets.close()}
}
