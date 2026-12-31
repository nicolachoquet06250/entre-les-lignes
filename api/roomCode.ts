// 32 symbols, without I, O, 0 and 1. Each random byte maps evenly to a symbol.
const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'

export function generateCode(){
  const groups:string[]=[]
  while(groups.length<5){
    const bytes=crypto.getRandomValues(new Uint8Array(5))
    const group=Array.from(bytes,b=>alphabet[b%alphabet.length]).join('')
    if(/[A-Z]/.test(group)&&/\d/.test(group))groups.push(group)
  }
  return groups.join('-')
}

export function normalizeCode(value:unknown){
  if(typeof value!=='string')return ''
  const raw=value.trim().toUpperCase().replace(/[-\s]/g,'')
  if(!/^[A-Z0-9]{25}$/.test(raw))return ''
  return raw.match(/.{5}/g)!.join('-')
}
