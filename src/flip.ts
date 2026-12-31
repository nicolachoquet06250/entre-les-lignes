// A long jump turns adjacent sheets. Only the two endpoints have a pop-up.
export function flipThrough(start:number,target:number){
  const step=Math.sign(target-start)
  const secondsPerSheet=Math.max(.16,.34-.016*Math.abs(target-start))
  let from=start,elapsed=0
  return {
    next:()=>from+step,
    advance(dt:number){
      const first=from===start,last=from+step===target
      // The book curl occupies 18–82% of a turn. Skip the unused fold
      // intervals between sheets and leave time for both end models.
      const duration=secondsPerSheet+((first||last) ? .18 : 0)
      elapsed+=Math.min(dt,duration/4)
      const t=Math.min(1,elapsed/duration)
      const progress=first ? .82*t : last ? .18+.82*t : .18+.64*t
      if(t===1){from+=step;elapsed=0}
      return {progress,turned:t===1,done:from===target}
    },
    allowsModel:(page:number)=>page===start||page===target
  }
}
