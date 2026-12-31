const files=import.meta.glob<string>('./project-art/*.webp',{eager:true,query:'?url',import:'default'})
export const artwork=new Map<string,HTMLImageElement>()
const portraits=import.meta.glob<string>('./contributors/*.{jpg,jpeg,png,webp}',{eager:true,query:'?url',import:'default'})
export const contributorPhotos=new Map<string,HTMLImageElement>()

export async function prepareArtwork(){
  await Promise.all(Object.entries({...files,...portraits}).map(async ([path,url])=>{
    const image=new Image()
    image.src=url
    try{
      await image.decode()
      const filename=path.split('/').pop()!
      if(path in portraits)contributorPhotos.set(filename,image)
      else artwork.set(filename.split('.')[0],image)
    }catch{
      // Keep the illustration fallback or the contributor’s initials.
    }
  }))
}
