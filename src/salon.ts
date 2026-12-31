import {createVoice} from './voice'
import {reactive} from 'vue'

export const avatars=['🦊','🐼','🐸','🐱','🐧','🐨']
export const colors=['#c45528','#48416e','#287555','#ad6820','#285eaa','#944877']
export type Pose={page:string,inside:boolean,x:number,y:number,z:number,yaw:number}
export type Person={id:string,name:string,avatar:number,photo?:string,mic:boolean,pose?:Pose}
export function createSalon(api:string|undefined,pose:()=>Pose){
  const state=reactive({code:'',id:'',pending:false,people:[] as Person[],error:'',voiceError:'',
    mic:false,asking:false,muted:false,blocked:false})
  let socket:WebSocket|undefined
  let timer=0,deadline=0
  const send=(data:object)=>{
    if(socket?.readyState===WebSocket.OPEN)socket.send(JSON.stringify(data))
  }
  const voice=createVoice(frame=>{
    if(state.mic&&socket?.readyState===WebSocket.OPEN&&socket.bufferedAmount<8192)socket.send(frame)
  })
  async function listen(){
    const active=socket
    try{await voice.listen();if(active===socket)state.blocked=false}
    catch{if(active===socket)state.blocked=true}
  }
  function mute(){
    state.muted=!state.muted
    voice.mute(state.muted)
    if(!state.muted)void listen()
  }
  function stopMic(){
    voice.stop()
    state.mic=false
    send({type:'mic',on:false})
  }
  async function toggleMic(){
    if(!state.code||state.asking)return
    if(state.mic)return stopMic()
    const active=socket
    state.asking=true
    state.voiceError=''
    try{
      await voice.listen()
      if(active!==socket)return
      await voice.start(stopMic)
      if(active!==socket)return
      state.mic=true
      send({type:'mic',on:true})
    }catch{
      if(active===socket){
        stopMic()
        state.voiceError='Micro indisponible. Vérifie les autorisations du navigateur et la connexion HTTPS.'
      }
    }finally{if(active===socket)state.asking=false}
  }
  function leave(reason=''){
    clearInterval(timer)
    clearTimeout(deadline)
    socket?.close()
    socket=undefined
    voice.close()
    Object.assign(state,{id:'',code:'',people:[],pending:false,asking:false,mic:false,muted:false,blocked:false,error:reason,voiceError:''})
  }
  function connect(name:string,avatar:number,code?:string,photo=''){
    if(socket)return
    if(!api){state.error='Le relais de salons n’est pas configuré.';return}
    state.error=''
    state.pending=true
    let ws:WebSocket
    try{
      const url=new URL(api+'/rooms')
      url.protocol=url.protocol==='https:'?'wss:':'ws:'
      ws=new WebSocket(url)
    }catch{return leave('Adresse du relais invalide.')}
    socket=ws
    ws.binaryType='arraybuffer'
    void listen()
    deadline=window.setTimeout(()=>leave('Le relais ne répond pas.'),10000)
    ws.onopen=()=>{
      if(ws===socket)send({type:code?'join':'create',name,avatar,photo,code})
      ws.onopen=null
    }
    ws.onclose=()=>{if(ws===socket)leave('Connexion au salon interrompue.')}
    ws.onmessage=e=>{
      if(ws!==socket)return
      if(e.data instanceof ArrayBuffer){
        if(!state.muted)voice.receive(e.data)
        return
      }
      const msg=JSON.parse(e.data)
      const person=state.people.find(p=>p.id===msg.id)
      switch(msg.type){
        case 'welcome':{
          clearTimeout(deadline)
          Object.assign(state,{pending:false,code:msg.code,id:msg.id})
          state.people=msg.people
          let previous=''
          const update=()=>{
            const current=pose(),key=JSON.stringify(current)
            if(previous!==key&&ws.bufferedAmount<16384){send({type:'pose',...current});previous=key}
          }
          update()
          timer=window.setInterval(update,100)
          break
        }
        case 'error':leave(msg.reason);break
        case 'joined':state.people.push(msg.person);break
        case 'left':
          voice.forget(msg.id)
          state.people=state.people.filter(p=>p.id!==msg.id)
          break
        case 'pose':if(person)person.pose=msg.pose;break
        case 'mic':if(person)person.mic=msg.on;break
      }
    }
  }
  return {state,connect,leave,toggleMic,mute,listen}
}
