import processor from './microphone.js?raw'

const sampleRate=16000
const decoder=new TextDecoder()

export function createVoice(send:(frame:ArrayBuffer)=>void){
  const cursors=new Map<string,number>()
  let context:AudioContext|undefined,output:GainNode|undefined
  let sourceNode:MediaStreamAudioSourceNode|undefined
  let mic:AudioWorkletNode|undefined,stream:MediaStream|undefined
  let loaded:Promise<void>|undefined
  async function listen(){
    if(!context){
      context=new AudioContext({sampleRate,latencyHint:'interactive'})
      output=context.createGain()
      output.connect(context.destination)
    }
    await context.resume()
  }
  function stop(){
    stream?.getTracks().forEach(t=>t.stop())
    stream=undefined
    sourceNode?.disconnect()
    sourceNode=undefined
    mic?.disconnect()
    if(mic)mic.port.close()
    mic=undefined
  }
  async function start(ended:()=>void){
    const ctx=context
    if(!ctx)throw Error('Audio indisponible')
    if(!loaded){
      const url=URL.createObjectURL(new Blob([processor],{type:'text/javascript'}))
      loaded=ctx.audioWorklet.addModule(url).finally(()=>URL.revokeObjectURL(url))
    }
    await loaded
    if(ctx!==context)return
    const input=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,channelCount:1}})
    if(ctx!==context){input.getTracks().forEach(t=>t.stop());return}
    stream=input
    input.getAudioTracks()[0].onended=()=>{if(stream===input)ended()}
    const node=new AudioWorkletNode(ctx,'salon-mic',{numberOfOutputs:0})
    mic=node
    node.port.onmessage=e=>{if(node===mic)send(e.data)}
    sourceNode=ctx.createMediaStreamSource(input)
    sourceNode.connect(node)
  }
  function receive(frame:ArrayBuffer){
    const ctx=context
    if(!ctx||ctx.state!=='running'||!output||frame.byteLength!==1316)return
    const id=decoder.decode(new Uint8Array(frame,0,36))
    const pcm=new Int16Array(frame,36)
    // Each speaker has an independent playout clock. Drop stale bursts.
    const cursor=cursors.get(id)??0
    const time=cursor>ctx.currentTime?cursor:ctx.currentTime+.08
    if(time>ctx.currentTime+.25)return
    const buffer=ctx.createBuffer(1,pcm.length,sampleRate)
    const samples=buffer.getChannelData(0)
    for(let i=0;i<pcm.length;i++)samples[i]=pcm[i]/32768
    const source=ctx.createBufferSource()
    source.buffer=buffer
    source.connect(output)
    source.start(time)
    cursors.set(id,time+buffer.duration)
  }
  return {start,listen,stop,receive,
    forget(id:string){cursors.delete(id)},
    mute(on:boolean){if(output)output.gain.value=on?0:1},
    close(){
      stop()
      cursors.clear()
      void context?.close()
      context=undefined
      output=undefined
      loaded=undefined
    }}
}
