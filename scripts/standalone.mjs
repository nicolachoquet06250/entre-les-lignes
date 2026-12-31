import { appHead, buildPwa } from './pwa.mjs'
import { cp, mkdir, writeFile } from 'node:fs/promises'
import { socialImages } from './socialImages.mjs'
import { extraImageTags, indices, metadata, pagePath } from '../src/routes.ts'
import { installGuestbook } from '../src/guestbook.ts'
import { published } from '../api/server.mjs'
import { build } from 'vite'

// Generate direct links for published messages without embedding them in the standalone bundle.
const api=process.env.VITE_GUESTBOOK_API_URL?.trim().replace(/\/+$/,'')
try{
  const snapshot=api?await (await fetch(api+'/recommendations',{signal:AbortSignal.timeout(8000)})).json():await published()
  installGuestbook(snapshot)
}catch{
  console.warn('Livre d’or indisponible pendant la compilation')
}

// Vite reads src/index.html. Assemble the generated assets in memory so the
// root index can be opened via file://.
const images=await socialImages('dist/og')
const { output } = await build({
  define:{__PAGE_IMAGES__:JSON.stringify(images)},
  build:{write:false}
})
const files = new Map(output.map(file => [file.fileName, file]))

function take(path) {
  const name = path.replace(/^\.\//, '')
  const file = files.get(name)
  if (!file) throw new Error('Missing build output: ' + name)
  files.delete(name)
  return file.type === 'chunk' ? file.code : Buffer.from(file.source).toString('utf8')
}

const site=new URL((process.env.SITE_URL || 'https://nicolachoquet06250.github.io/entre-les-lignes').replace(/\/?$/,'/'))
const escape=value=>value.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const template=take('index.html')
function documentFor(index){
  const {title,url,tags}=metadata(index,site)
  const head=[`<title>${escape(title)}</title>`,`<link rel="canonical" href="${escape(url)}">`]
  for(const [key,value] of Object.entries(tags)){
    const attr=key.startsWith('og:')?'property':'name'
    head.push(`<meta ${attr}="${key}" content="${escape(value)}">`)
  }
  for(const [key,value] of extraImageTags(images[index],site)){
    head.push(`<meta data-page-image property="${key}" content="${escape(value)}">`)
  }
  return template.replace(/ *<meta name="description"[^>]*>/,'').replace(/<title>.*?<\/title>/,()=>head.join('\n  '))
}

// Static routes share the same hashed JavaScript and CSS on GitHub Pages.
for(const [name,file] of files){
  await mkdir('dist/'+name.slice(0,name.lastIndexOf('/')+1),{recursive:true})
  await writeFile('dist/'+name,file.type==='chunk'?file.code:file.source)
}
await cp('src/partage.png','dist/partage.png')
for(const index of indices){
  const path=pagePath(index)
  const prefix='../'.repeat(path.split('/').length-1)||'./'
  const page=documentFor(index).replaceAll('./assets/',prefix+'assets/').replace('</head>',appHead(prefix))
  await mkdir('dist/'+path,{recursive:true})
  await writeFile('dist/'+path+'index.html',page)
}

await buildPwa(files.keys(), indices.map(pagePath))

const html = documentFor(0)
  .replace(/<link [^>]*href="([^"]+\.css)"[^>]*>/g, (_, path) =>
    '<style>' + take(path).replaceAll(/<\/style/gi, '<\\/style') + '</style>')
  .replace(/<script [^>]*src="([^"]+\.js)"[^>]*><\/script>/g, (_, path) =>
    '<script type="module">' + take(path).replaceAll(/<\/script/gi, '<\\/script') + '</script>')

if (files.size) throw new Error('Unbundled files: ' + [...files.keys()].join(', '))
await writeFile('index.html', html)

// Keep non-Quest models separate so a headset downloads only its own pair.
const assets='node_modules/@webxr-input-profiles/assets/dist/profiles'
await cp(assets,'dist/profiles',{
  recursive:true,
  filter:path=>!/(?:^|[\\/])(?:generic-|meta-quest-touch-plus)/.test(path)
})
await cp('node_modules/@webxr-input-profiles/assets/LICENSE.md','dist/profiles/LICENSE.md')
