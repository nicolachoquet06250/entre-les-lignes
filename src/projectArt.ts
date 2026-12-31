const files=import.meta.glob<string>('./project-art/*.webp',{eager:true,query:'?url',import:'default'})
export const artwork=new Map<string,HTMLImageElement>()
export async function prepareArtwork(){
  await Promise.all(Object.entries(files).map(async ([path,url])=>{
    const image=new Image()
    image.src=url
    try{
      await image.decode()
      artwork.set(path.split('/').pop()!.split('.')[0],image)
    }catch{
      // The book still has a drawn illustration if a browser cannot decode WebP.
    }
  }))
}
