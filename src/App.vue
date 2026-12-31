<script setup lang="ts">
import PwaNotice from './PwaNotice.vue'
import SalonPanel from './SalonPanel.vue'
import {createSalon} from './salon'
import { prepareArtwork, artwork, avatarFrames, contributorPhotos } from './projectArt'
import { prepareGallery, slides, nextSlide } from './sophGallery'
import { projectSites } from './projectSites'
import { desktopAction } from './desktop'
import { bookmarkColor } from './theme'
import { computed, onMounted, onUnmounted, reactive, ref, shallowRef, watch } from 'vue'
import { Users, Mic, ArrowLeft, ArrowRight, BookOpen, Check, ChevronLeft, ChevronRight, CircleHelp, Compass, ExternalLink, FileText, Glasses, Globe, Images, List, Maximize, RotateCcw, Volume2, VolumeX, X } from 'lucide-vue-next'
import { chapters, rooms, roomLabel, pages, contentsIndex, guestbookIndex, projectIndex, firstProject, directoryFor, portrait, levelAt, experiences } from './chapters'
import { initialState, pageOf, picksFor, take } from './session'
import { logos, prepareLogos } from './logos'
import { fetchGuestbook } from './guestbook'
import { countVisit } from './visits'
import { prepareCoverLogo } from './art'
import { createWorld } from './world'
import { Sounds } from './sound'

import { initialIndex, publishPage } from './navigation'
import { readRoute } from './routes'

const state=reactive(initialState())
state.index=initialIndex
state.level=levelAt(initialIndex)

// A popstate may arrive mid-flip. Only the latest destination should win.
let pending:number|undefined
function syncHistory(){
  if(pending!==undefined){
    if(state.busy)return
    if(state.index!==pending||state.inside){
      go(pending)
      return
    }
    pending=undefined
  }
  publishPage(state.index)
}
function restorePage(){
  pending=readRoute(new URL(location.href)).index
  state.panel=''
  syncHistory()
}
watch([()=>state.index,()=>state.busy],syncHistory)
const canvas=ref<HTMLCanvasElement>()
const dialog=ref<HTMLDialogElement>()
const slide=ref(0)
const zoomed=ref(false)
function changeSlide(step:number){
  zoomed.value=false
  slide.value=nextSlide(slide.value,step)
  world?.displaySlide(slide.value)
}
watch(()=>state.index,()=>{slide.value=0;zoomed.value=false})
const chapter=computed(()=>chapters[state.level])
const spread=computed(()=>pages[Math.max(0,state.index)])
const illustration=computed(()=>state.ready?artwork.get(spread.value.id):undefined)
const site=computed(()=>state.index>=0?projectSites[spread.value.id]:undefined)
const siteLabel=computed(()=>`Ouvrir le site de ${spread.value.short} dans un nouvel onglet`)
const linkedPages=Object.keys(projectSites).map(id=>pages.find(page=>page.id===id)!)
const choices=computed(()=>picksFor(state))
const summary=computed(()=>choices.value.map((n,i)=>portrait[i][n]).join(' '))
const question=computed(()=>chapter.value.steps[choices.value.length])
const roomIndex=computed(()=>rooms.indexOf(chapter.value))
const isOffice=computed(()=>roomIndex.value>=0)
const nextRoom=computed(()=>isOffice.value?rooms[roomIndex.value+1]:undefined)
const completed=(id:string)=>state.progress[id]?.length===chapters.find(c=>c.id===id)?.steps.length
const count=computed(()=>chapters.filter(c=>completed(c.id)).length)
const sticks=reactive({x:0,y:0})
const miniPanel=ref(false)
const sounds=new Sounds()
let world:ReturnType<typeof createWorld>|undefined
const contacts=[
  ['GitHub','https://github.com/nicolachoquet06250'],
  ['LinkedIn','https://fr.linkedin.com/in/nicolas-choquet-23323993'],

]

function toggleSound(){
  state.muted=!state.muted
  sounds.setEnabled(!state.muted)
  play('tap')
}
function play(kind:Parameters<Sounds['play']>[0]){if(!state.muted)sounds.play(kind)}
function go(to:number,enterLevel?:number){
  if(state.busy||to< -1||to>=pages.length)return
  state.panel=''
  miniPanel.value=false
  const visit=()=>{
    if(enterLevel===undefined)return
    if(world)world.enter(enterLevel)
    else {state.level=enterLevel;state.inside=true}
  }
  if(state.inside){
    if(enterLevel!==undefined&&to===state.index){visit();return}
    if(world)world.leave()
    else state.inside=false
    const off=watch(()=>state.busy,v=>{if(!v){off();go(to,enterLevel)}})
    if(!state.busy){off();go(to,enterLevel)}
    return
  }
  if(to===state.index){visit();return}
  play('turn')
  if(world)world.turn(to,visit)
  else {state.index=to;state.level=levelAt(to);visit()}
}
const guestApi=import.meta.env.VITE_GUESTBOOK_API_URL?.trim().replace(/\/+$/,'')
const salon=shallowRef<ReturnType<typeof createSalon>>()
const room=computed(()=>salon.value?.state)
function openSalon(){
  salon.value??=createSalon(guestApi,()=>world?.pose()??{
    page:pages[state.index]?.id??'cover',inside:state.inside,x:0,y:0,z:0,yaw:0
  })
  state.panel='salon'
}
watch(room,current=>{
  state.desktop.room=current?.code??''
  state.desktop.mic=current?.mic??false
  world?.wake()
},{deep:true})
function visitReader(index:number,inside:boolean){
  const level=levelAt(index)
  go(index,inside&&pages[index]?.id===chapters[level].id?level:undefined)
}
function disconnect(){salon.value?.leave()}
async function loadGuestbook(){
  const guest=pages[guestbookIndex]
  try{
    if(!guestApi)throw Error('API du livre d’or non configurée')
    await fetchGuestbook(guestApi)
    if(!guest.entries?.length)guest.story='Aucune recommandation publiée pour le moment.'
    state.index=readRoute(new URL(location.href)).index
  }catch{
    guest.story='Les recommandations sont momentanément indisponibles.'
  }
  publishPage(state.index)
}

function send(action:string){
  if(state.busy)return
  if(state.xr&&desktopAction(state.desktop,action))return
  if(action==='mic')return void salon.value?.toggleMic()
  if(action==='disconnect')return disconnect()
  if(action==='enter'&&spread.value.recommendation){
    if(state.xr)go(guestbookIndex)
    else state.panel='guestbook'
    return
  }
  if(action==='enter'&&state.index===guestbookIndex&&!spread.value.entries?.length){
    if(!state.xr)state.panel='contents'
    return
  }
  if(action==='gallery'&&illustration.value&&!state.xr){
    zoomed.value=false
    state.panel='gallery'
    return
  }
  if(spread.value.id==='soph-ia'&&action.startsWith('gallery')){
    if(action==='gallery'&&!state.xr){zoomed.value=false;state.panel='gallery'}
    else changeSlide(action==='gallery-prev'?-1:1)
    return
  }
  if(action==='website'){
    if(site.value)window.open(site.value,'_blank','noopener,noreferrer')
    return
  }
  if(action==='projector'&&state.level===5) {
    if(!choices.value.length) {
      take(state,1)
      play('tap')
      world?.refresh()
    }else if(!state.inside) send('enter')
    return
  }
  if(action.startsWith('passion-')||action.startsWith('device-')||action==='student'){
    if(!state.inside){send('enter');return}
    if(action==='student'){state.hint='« Comment savoir à quel fil appartient ma réponse si le titre est identique ? »';world?.refresh();return}
    if(!choices.value.length)send('answer-'+action.split('-')[1])
    else if(action.startsWith('passion-')){state.hint=portrait[0][Number(action.slice(-1))];world?.refresh()}
    return
  }
  if(action==='sound')return toggleSound()
  if(action==='contents')return go(contentsIndex)
  if(action==='prev'||action==='next'||action==='open')go(state.index+(action==='prev'?-1:1))
  else if(action.startsWith('page-'))go(Number(action.slice(5)))
  else if(action.startsWith('level-')){
    const level=Number(action.slice(6))
    go(pageOf(level),level)
  }
  else if(action==='enter'){
    if(state.inside)return
    if(state.index<0)return go(0)
    if(spread.value.directory!==undefined)return go(firstProject+10*spread.value.directory)
    if(state.index===contentsIndex||spread.value.entries)return go(state.index+1)
    if(spread.value.project)return go(directoryFor(state.index))
    play('fold')
    go(state.index,levelAt(state.index))
  }else if(action==='return'){
    play('turn')
    if(world)world.leave()
    else {state.inside=false;state.level=levelAt(state.index)}
  }else if(action==='quit'||action==='vr'){
    if(world)void world.vr()
    else state.panel='help'
  }else if(action==='reset'||action.startsWith('answer-')){
    if(!state.inside)return
    const accepted=take(state,action==='reset'?-1:Number(action.slice(7)))
    play(accepted?'tap':'miss')
    world?.refresh()
  }
}
function handleKey(e:KeyboardEvent){
  if(state.panel==='gallery'&&!illustration.value&&!e.altKey&&['ArrowLeft','ArrowRight'].includes(e.key)){
    e.preventDefault()
    changeSlide(e.key==='ArrowLeft'?-1:1)
    return
  }
  if(state.panel||state.busy||e.altKey||e.ctrlKey||e.metaKey||state.xr)return
  if(e.key==='Escape'){
    if(state.inside)send('return')
    else world?.recenter()
  }
  if(e.key.toLowerCase()==='m')state.panel='contents'
  if(e.key.toLowerCase()==='r'){if(state.inside)send('reset');else world?.recenter()}
  if(e.key==='Enter'&&!(e.target instanceof HTMLButtonElement)&&!state.inside)send('enter')
  if(!state.inside){
    if(e.key==='ArrowRight')send('next')
    if(e.key==='ArrowLeft')send('prev')
  }else if(['1','2','3'].includes(e.key))send('answer-'+(Number(e.key)-1))
}

function joystick(e:PointerEvent){
  const el=e.currentTarget as HTMLElement
  if(e.type==='pointerdown')el.setPointerCapture(e.pointerId)
  if(!el.hasPointerCapture(e.pointerId))return
  const r=el.getBoundingClientRect()
  const x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2
  const d=Math.max(26,Math.hypot(x,y))
  sticks.x=x/d;sticks.y=y/d
  world?.joystick(sticks.x,-sticks.y)
}
function release(){sticks.x=sticks.y=0;world?.joystick(0,0)}
watch(()=>state.panel,(val)=>{
  if(val) {
    if(!dialog.value?.open)dialog.value?.showModal()
    dialog.value?.scrollTo(0,0)
    release()
  } else dialog.value?.close()
},{flush:'post'})
watch(()=>state.inside,()=>{release();miniPanel.value=false})

onMounted(async()=>{
  void countVisit(guestApi)
  window.addEventListener('pagehide',disconnect)
  window.addEventListener('keydown',handleKey)
  window.addEventListener('popstate',restorePage)
  try {
    const fonts=['600 24px Inter','400 24px Inter','500 36px "EB Garamond"','italic 500 36px "EB Garamond"'].map(f=>document.fonts.load(f))
    await Promise.all([loadGuestbook(),...fonts,prepareCoverLogo(),prepareLogos(),prepareGallery(),prepareArtwork()])
    if(canvas.value)world=createWorld(canvas.value,state,send,()=>room.value?.people??[])
  }catch(error){
    console.error(error)
    state.fallback=true
    state.warning='La 3D est indisponible. Le CV et les défis restent accessibles en lecture simple.'
  }finally{state.ready=true}
})
onUnmounted(()=>{disconnect();window.removeEventListener('pagehide',disconnect);window.removeEventListener('popstate',restorePage);window.removeEventListener('keydown',handleKey);world?.dispose();sounds.dispose()})
</script>

<template>
  <main :class="{exploring:state.inside, reduced:state.reduced}" :aria-busy="state.busy">
    <canvas ref="canvas" tabindex="0" aria-label="Livre en 3D. Flèches pour tourner les pages, Entrée pour explorer, M pour le sommaire."/>
    <div class="vignette"></div>
    <div v-if="!state.ready" class="opening"><BookOpen :size="42"/><i>Entre les lignes</i></div>
    <template v-else>
      <header>
        <button v-if="state.inside" class="paper back" @click="send('return')"><ArrowLeft/>Retour au livre</button>
        <button v-else class="brand" aria-label="Revenir au prologue" title="Revenir au prologue" @click="go(0)">
          <svg width="48" height="48" viewBox="0 0 52 52" fill="none" aria-hidden="true">
            <path d="M25.8 43C21 37 10 34 3 35V12q14 1 23 10 10-10 23-10v23q-15 0-23 8Z" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round"/>
            <path d="M26 22v20M8 19q9 1 14 7m-14-1q8 1 14 7m22-13q-9 1-14 7m14-1q-8 1-14 7" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>
            <path d="M26 0q1 7 8 9-7 1-8 9-2-8-8-9 7-2 8-9" fill="#ffda91"/>
          </svg>
          <span>Entre <i>les lignes</i></span>
        </button>
        <nav aria-label="Outils">
          <button v-if="state.index!==contentsIndex" class="paper contents" aria-label="Retour au sommaire" title="Retour au sommaire" @click="send('contents')"><List/><span>{{state.index>contentsIndex||state.inside?'Retour au sommaire':'Sommaire'}}</span></button>
          <button v-else class="paper contents" aria-label="Liste des pages" @click="state.panel='contents'"><List/><span>Liste des pages</span></button>
          <button v-if="!state.inside" class="paper cv" aria-label="Lire le CV" @click="state.panel='resume'"><FileText/><span>Lire le CV</span></button>
          <button class="paper icon social" :class="{connected:room?.code,live:room?.mic}" aria-label="Lecture à plusieurs" :title="room?.code?'Salon '+room.code:'Lecture à plusieurs'" @click="openSalon">
            <Mic v-if="room?.mic"/><Users v-else/><small v-if="room?.code">{{room.people.length+1}}</small>
          </button>
          <button class="paper icon audio" :aria-label="state.muted?'Activer le son':'Couper le son'" :title="state.muted?'Activer le son':'Couper le son'" @click="toggleSound()"><VolumeX v-if="state.muted"/><Volume2 v-else/></button>
          <button v-if="state.xrAvailable" class="paper icon" aria-label="Entrer en VR" title="Entrer en VR" @click="send('vr')"><Glasses/></button>
          <button class="paper icon" aria-label="Aide et réglages" title="Aide et réglages" @click="state.panel='help'"><CircleHelp/></button>
        </nav>
      </header>
      <div v-if="state.warning" class="warning" role="status">{{ state.warning }}<button aria-label="Fermer" @click="state.warning=''"><X/></button></div>
      <div v-if="state.fallback&&!state.inside" class="textOnly sheet">
        <h1><img v-for="url in logos[spread.id]" :key="url" :src="url" class="company-logo" alt=""/>{{ state.index<0?'Entre les lignes':spread.title }}</h1>
        <template v-if="state.index>=0"><b>{{ spread.role }} · {{ spread.date }}</b><p>{{ spread.story }}</p><p v-if="spread.project">{{spread.project.detail}}</p></template>
        <p v-for="person in spread.project?.contributors" :key="person.name" class="credit">
          <svg v-if="person.photo && contributorPhotos.has(person.photo)" aria-hidden="true"
            :viewBox="avatarFrames[person.photo]?.concat(avatarFrames[person.photo][2]).join(' ')">
            <image :href="contributorPhotos.get(person.photo)?.src"/>
          </svg>
          <span><strong>{{person.name}}</strong><br v-if="person.contribution"/>{{person.contribution}}</span>
        </p>
      </div>
      <section v-if="!state.inside" class="reading" aria-label="Feuilleter le livre">
        <output v-if="state.hover&&!state.busy" class="hover">{{state.hover}}</output>
        <div class="mobile-title" v-if="!state.fallback&&state.index>=0">
          <span>{{ state.index===contentsIndex?'Entre les lignes':state.index?'Chapitre 0'+spread.section:'Prologue' }}</span>
          <h1><img v-for="url in logos[spread.id]" :key="url" :src="url" class="company-logo" alt=""/>{{spread.title}}</h1>
          {{spread.entries?spread.date:spread.role}}
        </div>
        <p v-if="!state.fallback&&state.index>=0" class="mobile-story">{{spread.story}}</p>
        <footer>
          <button class="page prev" :disabled="state.busy||state.index<0" :aria-label="state.index===0?'Fermer le livre':'Page précédente'" @click="send('prev')">
            <span class="circle"><ChevronLeft/></span>
            <span class="pageName">{{ state.index===0?'Couverture':pages[state.index-1]?.title }}</span>
          </button>
          <div class="middle">
            <button class="explore" :disabled="state.busy" @click="send('enter')">
              <BookOpen v-if="state.index<0||state.index===contentsIndex||spread.recommendation||spread.entries||spread.directory!==undefined||spread.project"/><Compass v-else/>
              {{ state.index<0?'Ouvrir le livre':state.index===contentsIndex?'Lire le chapitre 1':spread.project?'Sommaire des projets':spread.directory!==undefined?'Lire la première fiche':spread.recommendation?'Lire le message':spread.id==='guestbook'?(spread.entries?.length?'Lire les messages':'Sommaire'):spread.entries?'Lire le chapitre':state.index===0?'Entrer dans l’atelier':'Explorer '+spread.place }}
              <ArrowRight/>
            </button>
            <div v-if="!state.busy&&(illustration||spread.id==='soph-ia'||site)" class="projectTools">
              <button v-if="illustration||spread.id==='soph-ia'" class="circle" title="Voir les illustrations" aria-label="Voir les illustrations" @click="send('gallery')"><Images/></button>
              <a v-if="site" class="projectSource circle" :href="site" target="_blank" rel="noopener noreferrer"
                :title="siteLabel" :aria-label="siteLabel"><Globe aria-hidden="true"/></a>
            </div>
            <div class="dots" aria-label="Accès rapide aux chapitres">
              <button v-for="(ch,i) of pages" v-show="!ch.project||directoryFor(i)===(spread.project?directoryFor(state.index):state.index)" :key="ch.id" :title="ch.short" :aria-label="ch.short" :aria-current="i===state.index?'page':undefined" @click="go(i)"><span/></button>
            </div>
          </div>
          <button v-if="state.index<pages.length-1" class="page next" :disabled="state.busy" aria-label="Page suivante" @click="send('next')">
            <span class="pageName">{{pages[state.index+1]?.title}}</span>
            <span class="circle"><ChevronRight/></span>
          </button>
          <button v-else class="page next" aria-label="Liens et projets" @click="state.panel='contact'"><span class="pageName">Mes projets</span><span class="circle"><ExternalLink/></span></button>
        </footer>
        <div aria-live="polite" class="sr">{{state.index<0?'Couverture':spread.title+'. '+spread.story}}</div>
      </section>

      <section v-else class="mission">
        <output v-if="state.hover&&!isOffice" class="hover">{{state.hover}}</output>
        <div v-if="isOffice" class="rooms">
          <button v-for="ch in rooms" :key="ch.id" :aria-current="state.level===chapters.indexOf(ch)?'step':undefined" @click="send('level-'+chapters.indexOf(ch))">{{roomLabel(ch)}}<Check v-if="completed(ch.id)" :size="14"/></button>
        </div>
        <div class="stick" v-if="!state.fallback" @pointerdown="joystick" @pointermove="joystick" @pointercancel="release" @lostpointercapture="release" @pointerup="release"><i :style="{transform:'translate('+sticks.x*24+'px,'+sticks.y*24+'px)'}"/></div>
        <div class="missionTools" v-if="!state.fallback">
          <button class="paper icon" title="Recentrer la vue" aria-label="Recentrer la vue" @click="world?.recenter()"><Maximize/></button>
          <button class="paper icon" :title="miniPanel?'Afficher le défi':'Masquer le défi'" :aria-label="miniPanel?'Afficher le défi':'Masquer le défi'" @click="miniPanel=!miniPanel"><BookOpen/></button>
        </div>
        <article class="sheet challenge" v-show="!miniPanel">
          <div class="meta"><img v-for="url in logos[chapter.id]" :key="url" class="company-logo" :src="url" alt=""/>{{chapter.short}} <span v-if="question">{{choices.length+1}} / 3</span><span v-else>Terminé <Check :size="15" /></span>
            <button aria-label="Rejouer" title="Rejouer" @click="send('reset')"><RotateCcw :size="18"/></button>
          </div>
          <h1>{{chapter.mission}}</h1>
          <div aria-live="polite">
            <p v-if="question">{{question.prompt}}</p>
            <p v-else-if="state.level===0">{{summary}}</p>
            <p v-else>{{chapter.result}}</p>
            <p v-if="state.hint" class="hint">{{state.hint}}</p>
          </div>
          <div v-if="question" class="answers">
            <button v-for="(v,i) in question.choices" :key="v" :data-answer="i" @click="send('answer-'+i)">{{v}}</button>
          </div>
          <div v-else class="answers">
            <button @click="send('return')">Retour au livre</button>
            <button v-if="state.level===7" @click="go(projectIndex)">Mes projets <ArrowRight/></button>
            <button v-else-if="nextRoom" @click="send('level-'+chapters.indexOf(nextRoom))">{{nextRoom.title}} <ArrowRight/></button>
            <button v-else @click="go(state.index+1)">{{pages[state.index+1]?.title}} <ArrowRight/></button>
          </div>
        </article>
      </section>
    </template>
    <dialog ref="dialog" class="sheet" :class="state.panel==='gallery'?'gallery':'drawer'" :aria-labelledby="state.panel==='salon'?'salonTitle':'panelTitle'" @cancel.prevent="state.panel=''" @click="e=>{if(e.target===dialog && e.clientX<dialog!.getBoundingClientRect().left)state.panel=''}">
      <div class="drawer-head">
        <b>Entre les lignes</b><button title="Fermer" aria-label="Fermer" @click="state.panel=''"><X/></button>
      </div>
      <SalonPanel v-if="salon" v-show="state.panel==='salon'" :salon="salon" @visit="visitReader"/>
      <template v-if="state.panel==='gallery'">
        <h1 id="panelTitle">{{ illustration?spread.title:'Soph IA · '+slides[slide].title }}</h1>
        <div class="picture" :class="{zoomed}" :key="slide">
          <button :aria-label="zoomed?'Réduire':'Agrandir'" @click="zoomed=!zoomed">
            <img v-if="illustration" :src="illustration.src" :alt="spread.title"/>
            <img v-else :src="slides[slide].src" :alt="slides[slide].text"/>
          </button>
        </div>
        <div v-if="!illustration" class="galleryControls">
          <button class="circle" aria-label="Illustration précédente" @click="changeSlide(-1)"><ChevronLeft/></button>
          <span aria-live="polite">{{slide+1}} / {{slides.length}}</span>
          <button class="circle" aria-label="Illustration suivante" @click="changeSlide(1)"><ChevronRight/></button>
        </div>
      </template>
      <template v-if="state.panel==='guestbook'">
        <h1 id="panelTitle">Livre d’or</h1>
        <figure class="recommendation">
          <blockquote>{{spread.story}}</blockquote>
          <figcaption><strong>{{spread.title}}</strong><div>{{spread.date}}</div></figcaption>
        </figure>
      </template>
      <template v-if="state.panel==='contents'">
        <h1 id="panelTitle">Sommaire</h1>
        <p>{{ count }} / {{chapters.length}} scènes terminées</p>
        <button class="row" @click="go(-1)"><BookOpen/>Couverture<ChevronRight/></button>
        <button v-for="(ch,i) of pages" :key="ch.id" class="row" :class="{divider:ch.entries||i===0,sub:chapters[ch.level].parent}"
          :style="ch.entries||i===0?{backgroundColor:bookmarkColor(ch.section)}:undefined"
          :aria-current="i===state.index?'page':undefined" @click="go(i)">
          <small v-if="(ch.entries&&!logos[ch.id])||!i">0{{ch.section}}</small>
          <small v-else-if="ch.project">{{i-firstProject+1}}</small>
          <span v-else class="marks"><img v-for="url in logos[ch.id]" :key="url" class="company-logo" :src="url" alt=""/></span>
          <span>{{ch.short}}<em>{{i?ch.date:'Présentation et passions'}}</em></span>
          <Check v-if="completed(ch.id)"/><ChevronRight v-else/>
        </button>
        <button class="row" @click="state.panel='contact'"><ExternalLink/>Projets et liens<ChevronRight/></button>
      </template>
      <template v-if="state.panel==='resume'">
        <h1 id="panelTitle">Nicolas Choquet</h1>
        <p>{{chapters[0].role}} · Sophia-Antipolis</p>
        <p>{{chapters[0].story}}</p>
        <article class="exp">
          <h2><img :src="logos['campus-id'][0]" class="company-logo" alt=""/>Campus ID</h2><b>2014 — 2019 · Sophia-Antipolis</b>
          <p>Formation en développement, du bachelor au master.</p>
        </article>
        <article class="exp" v-for="ch in experiences" :key="ch.id">
          <h2><img v-for="url in logos[ch.id]" :key="url" class="company-logo" :src="url" alt=""/>{{ch.parent?'norsys / ':''}}{{ch.short}}</h2><b>{{ch.date}} · {{ch.role}}</b>
          <p>{{ch.story}}</p>
          <p v-for="project in ch.projects" :key="project">{{project}}</p>
          <em>{{ch.skills.join('  ·  ')}}</em>
          <a v-if="projectSites[ch.id]" class="line" :href="projectSites[ch.id]" target="_blank" rel="noopener noreferrer">
            <Globe aria-hidden="true"/> Visiter le site de {{ch.short}}
          </a>
          <button class="line" @click="send('level-'+chapters.indexOf(ch))">Entrer dans la scène <ArrowRight/></button>
        </article>
        <button class="row" @click="state.panel='contact'">Liens et projets <ArrowRight/></button>
      </template>
      <template v-if="state.panel==='help'">
        <h1 id="panelTitle">Prise en main</h1>
        <h2>Le livre</h2>
        <p>Fais glisser une page, clique sur un onglet ou utilise les flèches ← et →. La molette ajuste le zoom. Clique sur la maquette ou appuie sur Entrée pour la visiter.</p>
        <h2>À taille réelle</h2>
        <p>Sur le livre, écarte deux doigts à gauche ou à droite pour agrandir la page correspondante. Rapproche-les pour recentrer le livre. Glisse pour regarder autour de toi. Déplace-toi avec ZQSD, WASD ou le joystick tactile. Choisis une réponse avec la souris, le doigt ou les touches 1, 2 et 3.</p>
        <p>Dans l’atelier, pointe le télescope, le micro ou la bibliothèque pour ta première prise. À l’agence, tu peux aussi déplacer le moniteur directement sur la maquette.</p>
        <p>Échap te ramène au livre. La touche R relance le défi. M ouvre le sommaire. Les choix validés sont enregistrés sur cet appareil lorsque le navigateur l’autorise.</p>
        <h2>Réalité virtuelle</h2>
        <p v-if="state.xrAvailable">Utilise le bouton lunettes. Dans le bureau, les commandes sont sur l’écran du portable. Vise les pages ou un bouton avec ta manette, puis presse la gâchette pour valider. Dans le bureau vitré et les maquettes, utilise le stick gauche pour marcher et le droit pour tourner. Sur Quest, le bouton B de la manette droite ramène au livre ou, en lecture, à la page précédente. Deux appuis rapides sur B ouvrent le sommaire.</p>
        <p v-else>Le mode VR nécessite un navigateur WebXR compatible et un site servi en HTTPS, ou localhost. Une fois la session disponible, le bouton lunettes apparaît dans la barre du haut.</p>
        <label><input type="checkbox" v-model="state.reduced"/> Réduire les animations</label>
        <label><input type="checkbox" :checked="!state.muted" @change="toggleSound()"/> Bruitages et ambiance marine</label>
        <button class="row" @click="state.panel='resume'">Lire le CV <FileText/></button>
        <button class="row" @click="state.panel='contact'">Projets et liens <ExternalLink/></button>
        <p class="note">Les expériences reprennent mon parcours. Les décors, les incidents et les dialogues sont des reconstitutions imaginées pour le jeu.</p>
      </template>
      <template v-if="state.panel==='contact'">
        <h1 id="panelTitle">Et ensuite ?</h1>
        <p>Retrouve mes profils et les sites de mes projets.</p>
        <a v-for="[name,url] in contacts" class="row" :href="url" :key="url" target="_blank" rel="noopener noreferrer">{{name}}<ExternalLink/></a>
        <a v-for="page in linkedPages" class="row projectLink" :href="projectSites[page.id]" :key="page.id" target="_blank" rel="noopener noreferrer">
          <Globe aria-hidden="true"/>{{page.short}}
        </a>
        <button class="line" @click="state.panel='resume'"><FileText/>Lire mon CV</button>
        <button class="line" @click="go(0)"><BookOpen/>Retour au prologue</button>
      </template>
    </dialog>
  </main>
  <PwaNotice/>
</template>
