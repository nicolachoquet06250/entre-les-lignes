import {attachRooms} from './rooms.mjs'
import {createServer} from 'node:http'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'

const source=process.env.RECOMMENDATIONS_URL||'https://nicolaschoquet.fr/api/recommendations/all'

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

export function createApi(url=source){
  const server=createServer(async(req,res)=>{
    const reply=(status,data)=>{
      res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Access-Control-Allow-Origin':'*',
        'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'})
      res.end(JSON.stringify(data))
    }
    if(req.method!=='GET'){
      res.setHeader('Allow','GET')
      return reply(405,{error:'read_only'})
    }
    const path=req.url.split('?')[0]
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
