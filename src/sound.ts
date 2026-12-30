// Short, filtered paper and button noises. No recording or network requests.
export class Sounds {
  private ctx?:AudioContext
  play(kind:'turn'|'tap'|'miss'|'fold') {
    if(!window.AudioContext) return
    const a=this.ctx??=new AudioContext()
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
    source.connect(filter).connect(a.destination)
    source.start()
  }
  dispose(){void this.ctx?.close()}
}
