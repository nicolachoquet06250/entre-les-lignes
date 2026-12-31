import { cp, mkdir, writeFile } from 'node:fs/promises'
import { build } from 'vite'

// Vite reads src/index.html. Assemble the generated assets in memory so the
// root index can be opened via file:// and the same file can be published.
const { output } = await build({ build: { write: false } })
const files = new Map(output.map(file => [file.fileName, file]))

function take(path) {
  const name = path.replace(/^\.\//, '')
  const file = files.get(name)
  if (!file) throw new Error('Missing build output: ' + name)
  files.delete(name)
  return file.type === 'chunk' ? file.code : Buffer.from(file.source).toString('utf8')
}

const html = take('index.html')
  .replace(/<link [^>]*href="([^"]+\.css)"[^>]*>/g, (_, path) =>
    '<style>' + take(path).replaceAll(/<\/style/gi, '<\\/style') + '</style>')
  .replace(/<script [^>]*src="([^"]+\.js)"[^>]*><\/script>/g, (_, path) =>
    '<script type="module">' + take(path).replaceAll(/<\/script/gi, '<\\/script') + '</script>')

if (files.size) throw new Error('Unbundled files: ' + [...files.keys()].join(', '))
await mkdir('dist', { recursive: true })
await writeFile('dist/index.html', html)
await writeFile('index.html', html)

// Keep non-Quest models separate so a headset downloads only its own pair.
const assets='node_modules/@webxr-input-profiles/assets/dist/profiles'
await cp(assets,'dist/profiles',{
  recursive:true,
  filter:path=>!/(?:^|[\\/])(?:generic-|meta-quest-touch-plus)/.test(path)
})
await cp('node_modules/@webxr-input-profiles/assets/LICENSE.md','dist/profiles/LICENSE.md')
