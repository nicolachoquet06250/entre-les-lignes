import { createHash } from 'node:crypto'
import { cp, readFile, writeFile } from 'node:fs/promises'
import sharp from 'sharp'

export function appHead(prefix) {
  return `<link rel="manifest" href="${prefix}manifest.webmanifest">
  <link rel="apple-touch-icon" href="${prefix}icon-180.png">
  <meta name="mobile-web-app-capable" content="yes">
  <meta name="apple-mobile-web-app-capable" content="yes">
  <meta name="apple-mobile-web-app-title" content="Entre les lignes">
  <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
  <script>
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('${prefix}sw.js').catch(error => console.warn('Mode hors connexion indisponible', error))
    }
  </script>
</head>`
}

export async function buildPwa(bundle, routes) {
  // Use the same ink mask as prepareCoverLogo, with padding for adaptive icons.
  const mask = await sharp('src/nicovers06.png').extract({left:90,top:125,width:332,height:262})
    .extractChannel(0).linear(255/231,-24*255/231).raw().toBuffer()
  const gold = await sharp({create:{width:332,height:262,channels:3,background:'#ffdc96'}})
    .joinChannel(mask,{raw:{width:332,height:262,channels:1}}).png().toBuffer()
  const icon = await sharp({create:{width:512,height:512,channels:3,background:'#1b2054'}})
    .composite([{input:gold}]).removeAlpha().png().toBuffer()
  const assets = [...bundle, 'manifest.webmanifest']
  await cp('pwa/manifest.webmanifest','dist/manifest.webmanifest')
  for (const size of [180,192,512]) {
    const name = `icon-${size}.png`
    await sharp(icon).resize(size).removeAlpha().png().toFile('dist/'+name)
    assets.push(name)
  }
  const worker = await readFile('pwa/sw.js','utf8')
  const hash = createHash('sha256').update(worker).update(JSON.stringify(routes))
  for (const name of ['index.html', ...assets]) hash.update(await readFile('dist/'+name))
  const config = {version:hash.digest('hex'), assets, routes}
  await writeFile('dist/sw.js', 'const {version, assets, routes} = '+JSON.stringify(config)+'\n'+worker)
}
