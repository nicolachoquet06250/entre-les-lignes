import test from 'node:test'
import assert from 'node:assert/strict'
import {once} from 'node:events'
import {mkdtempSync,readFileSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {createApi} from './server.mjs'

const file=()=>join(mkdtempSync(join(tmpdir(),'visits-')),'visits.json')
const origin={headers:{origin:'https://nicolachoquet06250.github.io'}}

async function start(t,options){
  const api=createApi('data:application/json,[]',options).listen(0,'127.0.0.1')
  await once(api,'listening')
  t.after(()=>api.close())
  return 'http://127.0.0.1:'+api.address().port+'/visits'
}

test('POST incrémente, GET lit sans incrémenter',async t=>{
  const url=await start(t,{visitsFile:file(),now:()=>new Date('2026-12-31T12:00:00Z')})
  assert.deepEqual(await (await fetch(url)).json(),
    {total:0,today:0,timezone:'Europe/Paris',days:[]})
  const counted=await fetch(url,{method:'POST',...origin})
  assert.equal(counted.headers.get('access-control-allow-origin'),'*')
  assert.deepEqual(await counted.json(),
    {total:1,today:1,timezone:'Europe/Paris',days:[{date:'2026-12-31',visits:1}]})
  await fetch(url,{method:'POST',...origin})
  assert.equal((await (await fetch(url)).json()).total,2)
  assert.equal((await (await fetch(url)).json()).total,2)
})

test('POST sans Origin ni Referer est refusé et ne compte pas',async t=>{
  const url=await start(t,{visitsFile:file()})
  const res=await fetch(url,{method:'POST'})
  assert.equal(res.status,403)
  assert.equal((await (await fetch(url)).json()).total,0)
  assert.equal((await fetch(url,{method:'DELETE',...origin})).status,405)
})

test('Le compteur survit à un redémarrage sur le même fichier',async t=>{
  const visitsFile=file()
  const first=await start(t,{visitsFile,now:()=>new Date('2026-12-31T12:00:00Z')})
  await fetch(first,{method:'POST',...origin})
  await fetch(first,{method:'POST',...origin})
  assert.deepEqual(JSON.parse(readFileSync(visitsFile,'utf8')),{days:{'2026-12-31':2}})
  const second=await start(t,{visitsFile,now:()=>new Date('2027-01-01T12:00:00Z')})
  assert.deepEqual(await (await fetch(second)).json(),
    {total:2,today:0,timezone:'Europe/Paris',days:[{date:'2026-12-31',visits:2}]})
})

test('Un fichier corrompu repart de zéro sans planter',async t=>{
  const visitsFile=file()
  writeFileSync(visitsFile,'pas du json {')
  const url=await start(t,{visitsFile,now:()=>new Date('2026-12-31T12:00:00Z')})
  assert.equal((await (await fetch(url)).json()).total,0)
  await fetch(url,{method:'POST',...origin})
  assert.deepEqual(JSON.parse(readFileSync(visitsFile,'utf8')),{days:{'2026-12-31':1}})
})

test('Les totaux sont ventilés par jour Europe/Paris',async t=>{
  let instant=new Date('2026-12-31T22:30:00Z') // 23h30 à Paris
  const url=await start(t,{visitsFile:file(),now:()=>instant})
  await fetch(url,{method:'POST',...origin})
  instant=new Date('2026-12-31T23:30:00Z') // 1er janvier 00h30 à Paris
  const res=await (await fetch(url,{method:'POST',...origin})).json()
  assert.deepEqual(res.days,[{date:'2026-12-31',visits:1},{date:'2027-01-01',visits:1}])
  assert.equal(res.today,1)
  assert.equal(res.total,2)
})
