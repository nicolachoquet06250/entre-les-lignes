// Clock on the right wall. Looking along +X, three o'clock points towards -Z.
export function clockAngles(time:Date){
  const seconds=time.getSeconds()
  const minutes=time.getMinutes()+seconds/60
  const hours=time.getHours()%12+minutes/60
  const turn=-2*Math.PI
  return [turn*hours/12,turn*minutes/60,turn*seconds/60]
}
