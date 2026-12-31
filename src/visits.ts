// Signale une visite au relais, une seule fois par session de navigation.
// Silencieux en cas d'échec : le compteur ne doit jamais gêner la lecture.
export async function countVisit(api:string|undefined){
  if(!api)return
  const local=['localhost','127.0.0.1'].includes(location.hostname)
  if(location.protocol!=='https:'&&!local)return
  const key='entre-les-lignes.visit.v1'
  try{
    if(sessionStorage.getItem(key))return
    sessionStorage.setItem(key,'1')
  }catch{/* navigation privée : on compte quand même, une fois par chargement */}
  try{
    await fetch(api+'/visits',{method:'POST',keepalive:true,cache:'no-store',
      signal:AbortSignal.timeout(5000)})
  }catch{/* relais injoignable : tant pis pour cette visite */}
}
