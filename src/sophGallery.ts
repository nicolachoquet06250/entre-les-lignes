import assisted from './soph-ia/1.jpg'
import catalog from './soph-ia/2.jpg'
import destination from './soph-ia/3.jpg'
import summary from './soph-ia/4.jpg'

export const slides=[
  {src:assisted,title:'Mode assisté par IA',text:'Décrire son besoin pour obtenir des suggestions de l’assistant.'},
  {src:catalog,title:'Sélection dans le catalogue',text:'En mode expert, choisir les agents, les skills et les prompts à importer.'},
  {src:destination,title:'Choix de la destination',text:'Créer un projet ou sélectionner un dossier local ou un projet GitLab.'},
  {src:summary,title:'Résumé de l’import',text:'Vérifier la destination et les éléments sélectionnés avant de lancer l’import.'}
]

export const pictures=slides.map(({src})=>{
  const image=new Image()
  image.src=src
  return image
})
export const prepareGallery=()=>Promise.all(pictures.map(image=>image.decode()))
export const nextSlide=(i:number,step:number)=>(i+step+slides.length)%slides.length

export function galleryHit(v:number,u:number){
  const y=(1-v)*1280
  if(u<.08||u>.92)return
  if(y>=168&&y<=765)return {action:'gallery',label:'Voir les illustrations'}
  if(y>765&&y<930)return u<.5
    ? {action:'gallery-prev',label:'Illustration précédente'}
    : {action:'gallery-next',label:'Illustration suivante'}
}
