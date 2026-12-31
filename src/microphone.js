// 40 ms frames, signed mono PCM at 16 kHz.
class Microphone extends AudioWorkletProcessor {
  constructor(){
    super()
    this.samples=new Int16Array(640)
    this.offset=0
  }
  process(inputs){
    const channel=inputs[0]?.[0]
    if(channel)for(const sample of channel){
      this.samples[this.offset++]=Math.round(32767*Math.max(-1,Math.min(1,sample)))
      if(this.offset===this.samples.length){
        this.port.postMessage(this.samples.buffer)
        this.offset=0
      }
    }
    return true
  }
}
registerProcessor('salon-mic',Microphone)
