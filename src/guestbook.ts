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
