// Stereo surf from two bands of the same noise. Swell and foam peak at
// different times, independently of the noise loop and the render loop.
function surf(a:AudioContext,out:GainNode){
  const noise=a.createBuffer(2,a.sampleRate*7,a.sampleRate)
  for(let channel=0;channel<2;channel++){
    const samples=noise.getChannelData(channel)
    for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
  }
  const sea=a.createBufferSource()
  sea.buffer=noise
  sea.loop=true
  const sources:AudioScheduledSourceNode[]=[sea]
  function band(hz:number,volume:number,period:number){
    const filter=a.createBiquadFilter(),level=a.createGain()
    filter.type='bandpass'
    filter.frequency.value=hz
    filter.Q.value=.72
    level.gain.value=volume
    sea.connect(filter).connect(level).connect(out)
    for(const [seconds,depth] of [[period,.46],[period*2.37,.24]]){
      const swell=a.createOscillator(),amount=a.createGain()
      swell.frequency.value=1/seconds
      amount.gain.value=volume*depth
      swell.connect(amount).connect(level.gain)
      sources.push(swell)
    }
  }
  band(270,.058,6.8)
  band(1450,.017,7.3)
  for(const source of sources)source.start()
  return sources
}

// A distant, slightly raspy call with a quick rise and a falling tail.
function gull(a:AudioContext,out:GainNode){
  const source=a.createBufferSource()
  const b=a.createBuffer(1,Math.floor(a.sampleRate*(.54+Math.random()*.32)),a.sampleRate)
  const data=b.getChannelData(0)
  const pitch=740+Math.random()*130
  let phase=0
  for(let i=0;i<data.length;i++){
    const t=i/a.sampleRate,p=i/data.length
    const hz=pitch*(1+.37*(1-Math.exp(-22*p))-.52*p*p)+17*Math.sin(56*t)+35*(Math.random()-.5)
    phase+=2*Math.PI*hz/a.sampleRate
    const voice=Math.sin(phase)+.48*Math.sin(2*phase)+.17*Math.sin(3*phase)
    data[i]=.009*voice*Math.sin(Math.PI*Math.sqrt(p))*(.86+.14*Math.sin(182*t))
  }
  const pan=a.createStereoPanner()
  pan.pan.value=Math.random()*1.2-.6
  source.buffer=b
  source.connect(pan).connect(out)
  source.start()
  return source
}

export class Sounds {
  private ctx?:AudioContext
  private output?:GainNode
  private waves:AudioScheduledSourceNode[]=[]
  private call?:AudioBufferSourceNode
  private timer?:number

  setEnabled(enabled:boolean){
    if(!enabled){
      window.clearTimeout(this.timer)
      if(!this.output||!this.ctx)return
      const now=this.ctx.currentTime
      this.output.gain.setTargetAtTime(0,now,.012)
      for(const source of this.waves)source.stop(now+.08)
      this.call?.stop(now+.08)
      this.waves=[]
      this.call=undefined
      this.output=undefined
      return
    }
    if(!window.AudioContext||this.output)return
    const a=this.ctx??=new AudioContext()
    if(a.state==='suspended')void a.resume()
    const out=this.output=a.createGain()
    out.connect(a.destination)
    out.gain.setValueAtTime(0,a.currentTime)
    out.gain.setTargetAtTime(1,a.currentTime,.32)
    this.waves=surf(a,out)
    const cry=()=>{
      if(this.output!==out)return
      if(a.state==='running')this.call=gull(a,out)
      this.timer=window.setTimeout(cry,18000+Math.random()*25000)
    }
    this.timer=window.setTimeout(cry,6000+Math.random()*6000)
  }

  play(kind:'turn'|'tap'|'miss'|'fold') {
    if(!this.ctx||!this.output)return
    const a=this.ctx
    if(a.state==='suspended') void a.resume()
    const seconds={turn:.39,tap:.07,miss:.13,fold:.28}[kind]
    const b=a.createBuffer(1,Math.ceil(a.sampleRate*seconds),a.sampleRate)
    const data=b.getChannelData(0)
    for(let i=0;i<data.length;i++){
      const p=i/data.length
      data[i]=(Math.random()*2-1)*Math.pow(Math.sin(Math.PI*p),kind==='turn'?1:4)*.11
    }
    const source=a.createBufferSource(),filter=a.createBiquadFilter()
    source.buffer=b;filter.type='bandpass'
    filter.frequency.value=kind==='miss'?210:kind==='turn'?1200:600
    filter.frequency.exponentialRampToValueAtTime(kind==='tap'?1900:390,a.currentTime+seconds)
    source.connect(filter).connect(this.output)
    source.start()
  }
  dispose(){this.setEnabled(false);void this.ctx?.close()}
}
