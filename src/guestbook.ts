import { pages,guestbookIndex,type Spread } from './chapters.ts'
import { indices } from './routes.ts'

export type Recommendation={id:number,author:string,role?:string,message:string}

export function installGuestbook(data:{items:Recommendation[]}){
  const guest=pages[guestbookIndex]
  const seen=new Set<number>()
  const entries:Spread[]=data.items.map(({id,author,role,message},i)=>{
    if(!Number.isSafeInteger(id)||seen.has(id)||typeof author!=='string'||typeof message!=='string'||!message.trim())
      throw Error('Recommandation invalide')
    seen.add(id)
    return {
      id:'recommandation-'+id,title:author,short:author,role:'Recommandation '+(i+1),
      date:typeof role==='string'?role:'',story:message.trim(),section:guest.section,
      level:0,place:'',color:guest.color,recommendation:true
    }
  })
  guest.entries=entries
  pages.splice(guestbookIndex+1,Infinity,...entries)
  indices.splice(guestbookIndex+2,Infinity,...entries.map((_,i)=>guestbookIndex+1+i))
}

// Validate the whole response before replacing the last working copy.
export async function fetchGuestbook(api:string){
  const url=api+'/recommendations'
  const key='entre-les-lignes.guestbook.v1'
  let data
  try{
    const response=await fetch(url,{signal:AbortSignal.timeout(5000),cache:'no-store'})
    if(!response.ok)throw Error('HTTP '+response.status)
    data=await response.json()
    installGuestbook(data)
  }catch(error){
    const cached=localStorage.getItem(key)??localStorage.getItem(key+':'+url)
    if(!cached)throw error
    data=JSON.parse(cached)
    installGuestbook(data)
  }
  try{
    localStorage.setItem(key,JSON.stringify(data))
    // Remove legacy per-URL copies only after the single cache entry is safe.
    for(let i=localStorage.length-1;i>=0;i--){
      const old=localStorage.key(i)
      if(old?.startsWith(key+':'))localStorage.removeItem(old)
    }
  }catch{
    // Private browsing or a full quota must not hide a successful response.
  }
}
