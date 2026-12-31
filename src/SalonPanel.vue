<script setup lang="ts">
import {normalizeCode} from '../api/roomCode.ts'
import {ref,watch} from 'vue'
import {Check,Copy,LogOut,Mic,MicOff,Volume2,VolumeX,ArrowRight,ImagePlus} from 'lucide-vue-next'
import {avatars,colors,type createSalon,type Person} from './salon'
import {pages} from './chapters'

const props=defineProps<{salon:ReturnType<typeof createSalon>}>()
const emit=defineEmits<{visit:[index:number,inside:boolean]}>()
const {state:s}=props.salon
const name=ref(''),code=ref(''),avatar=ref(0),photo=ref(''),copied=ref(false)
watch(()=>s.code,(current,previous)=>{
  if(previous&&!current){
    name.value=code.value=photo.value=''
    avatar.value=0
  }
})
const indexOf=(p:Person)=>pages.findIndex(page=>page.id===p.pose?.page)
const label=(p:Person)=>p.pose?.page==='cover'?'Couverture':pages[indexOf(p)]?.title
async function copy(){
  try{await navigator.clipboard.writeText(s.code);copied.value=true;setTimeout(()=>copied.value=false,1800)}
  catch{s.error='Sélectionne le code pour le copier.'}
}
async function selectPhoto(e:Event){
  const input=e.target as HTMLInputElement
  const file=input.files?.[0]
  if(!file)return
  input.value=''
  try{
    if(file.size>8000000)throw Error()
    const img=await createImageBitmap(file)
    const canvas=document.createElement('canvas')
    canvas.width=canvas.height=96
    const size=Math.min(img.width,img.height)
    canvas.getContext('2d')!.drawImage(img,(img.width-size)/2,(img.height-size)/2,size,size,0,0,96,96)
    img.close()
    photo.value=canvas.toDataURL('image/jpeg',.8)
    s.error=''
  }catch{s.error='Choisis une image valide de moins de 8 Mo.'}
}
function connect(join:boolean){
  copied.value=false
  const selected=join?normalizeCode(code.value):undefined
  if(join&&!selected)return
  props.salon.connect(name.value.trim(),avatar.value,selected,photo.value)
}
</script>

<template>
  <section class="salon">
    <h1 id="salonTitle">Lecture à plusieurs</h1>
    <p v-if="s.error" role="alert">{{s.error}}</p>
    <template v-if="!s.code">
      <p>Feuilletez le livre ensemble et discutez de vive voix. Jusqu’à six personnes par salon.</p>
      <label for="nickname">Ton pseudo</label>
      <input id="nickname" v-model="name" maxlength="24" autocomplete="off" placeholder="Ex. Camille" :disabled="s.pending"/>
      <h3>Ton avatar</h3>
      <div class="faces">
        <button v-for="(face,i) in avatars" :key="i" :aria-pressed="!photo&&avatar===i" :disabled="s.pending" @click="avatar=i;photo=''">{{face}}</button>
      </div>
      <label class="photo"><img v-if="photo" :src="photo" alt="Aperçu"/><ImagePlus v-else/>{{photo?'Changer la photo':'Utiliser une photo'}}
        <input type="file" accept="image/png,image/jpeg,image/webp" :disabled="s.pending" @change="selectPhoto"/>
      </label>
      <button v-if="s.pending" class="primary" @click="salon.leave()">Connexion… Annuler</button>
      <template v-else>
        <button class="primary" :disabled="!name.trim()" @click="connect(false)">Créer un salon</button>
        <form @submit.prevent="connect(true)">
          <label for="joinCode">Ou rejoindre avec un code</label>
          <div class="join joinForm"><input id="joinCode" v-model="code" maxlength="64" placeholder="XXXXX-XXXXX-XXXXX-XXXXX-XXXXX" spellcheck="false" autocapitalize="characters" autocomplete="off"/>
            <button class="primary" :disabled="!name.trim()||!normalizeCode(code)">Rejoindre</button>
          </div>
        </form>
      </template>
      <p class="note">Le pseudo, l’avatar et la position sont partagés avec le salon pendant ta connexion. Micro coupé au départ. Le relais transmet la voix aux participants sans l’enregistrer.</p>
    </template>
    <template v-else>
      <p>Partage ce code avec les personnes que tu souhaites inviter.</p>
      <div class="invite"><strong>{{s.code}}</strong><button @click="copy"><Check v-if="copied"/><Copy v-else/>{{copied?'Copié':'Copier'}}</button></div>
      <div class="join">
        <button class="primary" :disabled="s.asking" @click="salon.toggleMic()"><Mic v-if="s.mic"/><MicOff v-else/>{{s.mic?'Couper le micro':'Activer le micro'}}</button>
        <button class="listen" :aria-label="s.muted?'Écouter le salon':'Couper le vocal'" @click="salon.mute()"><VolumeX v-if="s.muted"/><Volume2 v-else/></button>
      </div>
      <button v-if="s.blocked" class="line" @click="salon.listen()">Autoriser la lecture audio</button>
      <p v-if="s.voiceError" role="alert">{{s.voiceError}}</p>
      <h3>Participants · {{s.people.length+1}} / 6</h3>
      <div class="member"><img v-if="photo" :src="photo" alt=""/><b v-else>{{avatars[avatar]}}</b>{{name}} (toi)<Mic v-if="s.mic"/><MicOff v-else/></div>
      <button v-for="p in s.people" :key="p.id" class="member" :disabled="!label(p)" @click="emit('visit',indexOf(p),!!p.pose?.inside)">
        <img v-if="p.photo" :src="p.photo" alt=""/><b v-else :style="{background:colors[p.avatar]}">{{avatars[p.avatar]}}</b>
        <span>{{p.name}}<small>{{label(p)||'En ligne'}}</small></span><Mic v-if="p.mic"/><MicOff v-else/><ArrowRight/>
      </button>
      <p class="note">Choisis un participant pour le rejoindre sur sa page. Le salon se ferme au départ de la dernière personne.</p>
      <button class="line" @click="salon.leave()"><LogOut/> Quitter le salon</button>
    </template>
  </section>
</template>

<style scoped>
.salon label,.salon h3{margin:21px 0 9px;font-size:14px;font-weight:600}
.salon input{width:100%;height:48px;padding:0 14px;border:1px solid #ccc6b7;border-radius:12px;background:#fff;color:inherit;font:inherit;min-width:0}
.faces,.join,.invite,.member{display:flex;align-items:center;gap:8px}
.faces{justify-content:space-between;gap:3px}
.faces button,.member b,.salon img,.listen{border-radius:50%;width:clamp(34px,10vw,50px);aspect-ratio:1;display:grid;place-items:center;background:#ede9df;font-size:24px;flex-shrink:0}
.faces button[aria-pressed=true]{background:var(--ink);outline:2px solid #be904b;outline-offset:2px}
.salon .photo{position:relative;cursor:pointer;margin-bottom:24px}
.photo input{position:absolute;inset:0;opacity:0;cursor:pointer}
.photo:focus-within{outline:2px solid var(--ochre)}
.primary{width:100%;background:var(--ink);color:var(--paper);min-height:48px;border-radius:24px}
button:disabled{opacity:.55}
form{margin-top:24px;border-top:1px solid #d5c6af}
.joinForm,.invite{flex-direction:column}
.salon #joinCode,.invite strong{font:600 clamp(12px,3.8vw,17px) monospace;text-transform:uppercase;user-select:text;white-space:nowrap;text-align:center}
.salon #joinCode{padding:0 4px}
.invite button{min-height:32px}
@media(max-width:370px){.salon .invite{padding-inline:3px}}
.invite{justify-content:space-between;font-size:24px;background:#eee7d7;padding:15px;border-radius:14px;margin:18px 0}
.member{width:100%;justify-content:flex-start;padding:12px 0;border-bottom:1px solid #ded5c2;overflow-wrap:anywhere;text-align:left}
.member svg:first-of-type{margin-left:auto;flex-shrink:0}
.member small{display:block;color:#605579;margin-top:3px}
[role=alert]{color:#a03928}
</style>
