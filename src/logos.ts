const files=import.meta.glob<string>('./logos/*',{eager:true,query:'?url',import:'default'})
export const logos:Record<string,string[]>={}
for(const [path,url] of Object.entries(files)){
  const id=path.split('/').pop()!.split('.')[0]
  logos[id]=[url]
}
logos.ia=logos.norsys
logos.azuriel=[...logos['azuriel-technologies'],...logos.ovadys]

const images=new Map<string,HTMLImageElement>()
export async function prepareLogos(){
  await Promise.all(Object.values(files).map(async url=>{
    const image=new Image()
    image.src=url
    await image.decode()
    images.set(url,image)
  }))
}

// Keep horizontal wordmarks and square symbols in their original proportions.
export function drawLogos(c:CanvasRenderingContext2D,id:string,x:number,y:number,size:number){
  const paths=logos[id]??[]
  const side=paths.length>1?size*.72:size
  for(const path of paths){
    const image=images.get(path)!
    const ratio=image.naturalWidth/image.naturalHeight
    const width=Math.min(side*1.65,side*ratio)
    const height=width/ratio
    c.drawImage(image,x,y-height/2,width,height)
    x+=width+size*.12
  }
  return x+size*.1
}
