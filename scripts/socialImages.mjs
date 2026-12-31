import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises'
import sharp from 'sharp'
import { pages, contentsIndex } from '../src/chapters.ts'

// Generate public raster files for the pictures embedded in the book.
export async function socialImages(output){
  const media={}
  const add=(id,image)=>(media[id]??=[]).push(image)
  await mkdir(output,{recursive:true})
  for(const folder of ['logos','project-art','soph-ia']){
    for(const file of (await readdir('src/'+folder)).sort()){
      const [name,ext]=file.split('.')
      if(name==='campus-id'||!['svg','jpg','png','webp'].includes(ext))continue
      const input='src/'+folder+'/'+file
      const logo=folder==='logos'
      const gallery=folder==='soph-ia'
      const id=gallery?'soph-ia':name
      const title=pages.find(p=>p.id===id)?.title
      const path=logo?'logo-'+name+'.png':gallery?'soph-ia-'+name+'.jpg':name+'.jpg'
      const alt=logo?'Logo '+({ovadys:'Ovadys','azuriel-technologies':'Azuriel Technologies'}[id]??title)
        :gallery?'Soph IA · '+['Mode assisté par IA','Sélection dans le catalogue','Choix de la destination','Résumé de l’import'][Number(name)-1]
        :'Illustration du projet '+title
      // Keep original screenshots. Provide broadly supported raster versions of SVG and WebP.
      const bytes=gallery?await readFile(input):logo
        ?await sharp(input,{density:ext==='svg'?360:72}).resize(600,315,{fit:'contain',background:'white'}).png().toBuffer()
        :await sharp(input).flatten({background:'#1b2054'}).jpeg({quality:93,chromaSubsampling:'4:4:4'}).toBuffer()
      const {width,height}=await sharp(bytes).metadata()
      await writeFile(output+'/'+path,bytes)
      add(id,{path:'og/'+path,alt,width,height,type:logo?'image/png':'image/jpeg'})
    }
  }
  media.azuriel=[...media['azuriel-technologies'],...media.ovadys]
  media.ia=media.norsys
  return pages.map((page,index)=>{
    if(index===contentsIndex||page.entries||page.directory!==undefined)return []
    return media[page.id]??[]
  })
}
