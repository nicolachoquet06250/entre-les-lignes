import { type SocialImage, extraImageTags, metadata, pagePath, readRoute } from './routes.ts'

declare const __PAGE_IMAGES__:SocialImage[][]
const images=typeof __PAGE_IMAGES__==='undefined'?[]:__PAGE_IMAGES__
const {base,index}=readRoute(new URL(location.href))
export const initialIndex=index
const offline=base.protocol==='file:'
const canonical=document.querySelector<HTMLLinkElement>('link[rel="canonical"]')
const site=canonical?readRoute(new URL(canonical.href)).base:base

export function publishPage(index:number){
  const path=pagePath(index)
  if(readRoute(new URL(location.href)).index!==index){
    const target=new URL(base)
    if(offline)target.hash=path
    else target.pathname+=path
    target.search=location.search
    history.pushState(null,'',target)
  }
  const {title,url,tags}=metadata(index,site)
  document.title=title
  if(canonical)canonical.href=url
  for(const [key,value] of Object.entries(tags)){
    const attr=key.startsWith('og:')?'property':'name'
    let element=document.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`)
    if(!element){
      element=document.createElement('meta')
      element.setAttribute(attr,key)
      document.head.append(element)
    }
    element.content=value
  }
  document.head.querySelectorAll('meta[data-page-image]').forEach(element=>element.remove())
  for(const [key,value] of extraImageTags(images[index],site)){
    const element=document.createElement('meta')
    element.setAttribute('data-page-image','')
    element.setAttribute('property',key)
    element.content=value
    document.head.append(element)
  }
}
