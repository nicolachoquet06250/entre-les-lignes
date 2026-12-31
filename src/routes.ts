import { pages, contentsIndex } from './chapters.ts'

const slug=(title:string)=>title.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z0-9]+/g,'-')
export function pagePath(index:number){
  if(index===-1)return 'couverture/'
  if(index===0)return ''
  const page=pages[index]
  const chapter=pages.find(p=>p.entries&&p.section===page.section)
  const prefix=chapter&&chapter!==page?slug(chapter.title)+'/':''
  return prefix+(page.recommendation?page.id:slug(page.title))+'/'
}
export const indices=[-1,...pages.keys()]

// Keep the hosting subdirectory even on a direct visit to a nested chapter.
export function readRoute(url:URL){
  const offline=url.protocol==='file:'
  const path=offline?'/'+url.hash.slice(1):url.pathname.replace(/index\.html$/,'').replace(/\/?$/,'/')
  const index=indices.find(i=>path.endsWith('/'+pagePath(i))&&i!==0)??0
  const root=path.replace(/livre-d-or\/recommandation-\d+\/$/,'')
  const base=new URL(offline?url.pathname:root===path?path.slice(0,path.length-pagePath(index).length):root,url)
  return {index,base}
}

export function metadata(index:number,site:URL){
  const page=pages[index]
  const name='Entre les lignes'
  const title=(index===0?'':(page?.title??'Couverture')+' — ')+name+' — Nicolas Choquet'
  const description=index===contentsIndex
    ? 'Retrouve les alternances de Nicolas Choquet, ses missions chez Norsys, ses expériences d’entrepreneur et d’enseignant, ses projets personnels et son livre d’or.'
    : page?.story??'Feuilletez le CV en relief de Nicolas Choquet, développeur full stack à Sophia-Antipolis. Explorez ses missions sur écran ou en réalité virtuelle.'
  const url=new URL(pagePath(index),site).href
  const image=new URL('partage.png',site).href
  const alt='Logo doré de Nicolas Choquet sur fond violet, Entre les lignes'
  const tags:Record<string,string>={
    description,'og:type':'website','og:locale':'fr_FR','og:site_name':name,
    'og:title':title,'og:description':description,'og:url':url,
    'og:image':image,'og:image:alt':alt,'og:image:type':'image/png','og:image:width':'1200','og:image:height':'630',
    'twitter:card':'summary_large_image','twitter:title':title,'twitter:description':description,
    'twitter:image':image,'twitter:image:alt':alt
  }
  return {title,url,tags}
}

export type SocialImage={path:string,alt:string,width:number,height:number,type:string}
// Structured properties belong to the immediately preceding og:image.
export function extraImageTags(images:SocialImage[]|undefined,site:URL){
  return (images??[]).flatMap(({path,alt,width,height,type})=>Object.entries({
    'og:image':new URL(path,site).href,'og:image:alt':alt,'og:image:type':type,
    'og:image:width':String(width),'og:image:height':String(height)
  }))
}
