import {attachRooms} from './rooms.mjs'
import {createServer} from 'node:http'
import {mkdirSync,readFileSync,renameSync,writeFileSync} from 'node:fs'
import {dirname,join,resolve} from 'node:path'
import {fileURLToPath} from 'node:url'

const source=process.env.RECOMMENDATIONS_URL||'https://nicolaschoquet.fr/api/recommendations/all'
const visitsPath=process.env.VISITS_FILE||join(dirname(fileURLToPath(import.meta.url)),'visits.json')

export async function published(url=source){
  const response=await fetch(url,{signal:AbortSignal.timeout(8000)})
  if(!response.ok)throw Error('Source indisponible')
  const rows=await response.json()
  // Only project public fields. Treat unknown anonymity flags as private.
  const items=rows.map(({id,message,anonyme,fullName,role,society})=>{
    if(!Number.isSafeInteger(id)||typeof message!=='string'||!message.trim())throw Error('Message invalide')
    if(![false,0,'0'].includes(anonyme)||typeof fullName!=='string'||!fullName.trim())
      return {id,author:'Anonyme',message}
    return {id,author:fullName,message,role:[role,society].filter(v=>typeof v==='string'&&v.trim()).join(' · ')}
  })
  return {items}
}

// Compteur de visites : uniquement des totaux par jour (Europe/Paris),
// aucune donnée personnelle (ni IP, ni user-agent, ni cookie) n'est stockée.
// Le fichier JSON vit à côté du serveur ; le déploiement alwaysdata copie
// les fichiers du relais sans nettoyer le dossier, il survit donc aux
// redéploiements. Un fichier absent ou corrompu repart de zéro.
export function createVisitCounter(file=visitsPath,now=()=>new Date()){
  const day=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Paris'}).format(now())
  let days
  const load=()=>{
    if(days)return days
    days={}
    try{
      const stored=JSON.parse(readFileSync(file,'utf8'))?.days
      for(const [date,visits] of Object.entries(stored??{}))
        if(/^\d{4}-\d{2}-\d{2}$/.test(date)&&Number.isSafeInteger(visits)&&visits>0)days[date]=visits
    }catch{/* absent ou corrompu : on repart de zéro */}
    return days
  }
  const snapshot=()=>{
    const all=load()
    const list=Object.entries(all).sort(([a],[b])=>a<b?-1:1).map(([date,visits])=>({date,visits}))
    return {total:list.reduce((sum,{visits})=>sum+visits,0),today:all[day()]??0,
      timezone:'Europe/Paris',days:list}
  }
  return {
    read:snapshot,
    count(){
      const all=load()
      all[day()]=(all[day()]??0)+1
      try{
        mkdirSync(dirname(file),{recursive:true})
        writeFileSync(file+'.tmp',JSON.stringify({days:all})+'\n')
        renameSync(file+'.tmp',file)
      }catch{/* disque indisponible : le compteur en mémoire continue */}
      return snapshot()
    }
  }
}

export function createApi(url=source,{visitsFile,now}={}){
  const visits=createVisitCounter(visitsFile,now)
  const server=createServer(async(req,res)=>{
    const reply=(status,data)=>{
      res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Access-Control-Allow-Origin':'*',
        'Access-Control-Allow-Methods':'GET, POST','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'})
      res.end(data===undefined?undefined:JSON.stringify(data))
    }
    const path=req.url.split('?')[0]
    if(req.method==='OPTIONS')return reply(204)
    if(path==='/visits'){
      if(req.method==='GET')return reply(200,visits.read())
      if(req.method==='POST'){
        // Garde-fou minimal : un navigateur envoie toujours Origin (ou Referer)
        // sur un POST cross-origin. Cela écarte les appels directs sans en-tête,
        // sans prétendre arrêter quelqu'un qui forge l'en-tête.
        if(!req.headers.origin&&!req.headers.referer)return reply(403,{error:'origin_required'})
        return reply(200,visits.count())
      }
      res.setHeader('Allow','GET, POST')
      return reply(405,{error:'method_not_allowed'})
    }
    if(req.method!=='GET'){
      res.setHeader('Allow','GET')
      return reply(405,{error:'read_only'})
    }
    if(path==='/health')return reply(200,{ok:true})
    if(path!=='/recommendations')return reply(404,{error:'not_found'})
    try{reply(200,await published(url))}
    catch{reply(502,{error:'source_unavailable'})}
  })
  const stop=attachRooms(server)
  const close=server.close.bind(server)
  server.close=(callback)=>{stop();return close(callback)}
  return server
}

if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const {IP,HOST,PORT}=process.env
  const api=createApi()
  api.listen(Number(PORT||8787),IP||HOST||'127.0.0.1',()=>console.log('Livre d’or',api.address()))
  process.once('SIGTERM',()=>api.close())
}
