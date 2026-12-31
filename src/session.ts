import { desktopState } from './desktop.ts'
import { chapters, evaluate, pages } from './chapters.ts'

export type History = Record<string,number[]>
const saveKey='entre-les-lignes.1'

export function restoreProgress(json:string|null):History {
  const clean:History={}
  try {
    const raw=JSON.parse(json || '{}')
    for (const c of chapters) {
      if(!Array.isArray(raw?.[c.id])) continue
      let picks:number[]=[]
      for (const n of raw[c.id].slice(0,c.steps.length)) {
        const verdict=evaluate(c,picks,n)
        if(verdict.picks===picks) break
        picks=verdict.picks
      }
      clean[c.id]=picks
    }
  } catch { /* Corrupted or unavailable storage starts a fresh visit. */ }
  return clean
}
export function initialState(){
  let saved: string|null=null
  try {saved=localStorage.getItem(saveKey)} catch {}
  return {
    desktop:desktopState(),index:0, level:0, inside:false, busy:false, ready:false, xr:false, xrAvailable:false,
    muted:true, reduced:matchMedia('(prefers-reduced-motion: reduce)').matches,
    hover:'', hint:'', warning:'', fallback:false, progress:restoreProgress(saved),
    panel:'' as ''|'contents'|'help'|'resume'|'contact'|'gallery'|'guestbook'|'salon'
  }
}
export type State = ReturnType<typeof initialState>
export const picksFor=(s:State) => s.progress[chapters[s.level].id]??[]
export function take(s:State,choice:number) {
  const c=chapters[s.level]
  const old=picksFor(s)
  const verdict=choice===-1?{picks:[],message:''}:evaluate(c,old,choice)
  s.hint=verdict.message
  s.progress[c.id]=verdict.picks
  try {localStorage.setItem(saveKey,JSON.stringify(s.progress))} catch {}
  return verdict.picks!==old
}
export function pageOf(level:number) {
  return pages.findIndex(p=>p.id===chapters[level]?.id)
}
