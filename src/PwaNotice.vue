<script setup lang="ts">
import { onMounted, onUnmounted, ref, shallowRef } from 'vue'
import { Download, RefreshCw, X } from 'lucide-vue-next'

type InstallPrompt = Event & { prompt(): Promise<unknown> }
const installPrompt = shallowRef<InstallPrompt>()
const available = ref(false)
async function install() {
  const request = installPrompt.value
  installPrompt.value = undefined
  try {
    await request?.prompt()
  } catch (error) {
    console.warn('Installation indisponible', error)
  }
}
function dismiss() {
  available.value = false
  installPrompt.value = undefined
}
const reload = () => window.location.reload()
const events = new AbortController()
let timer: number | undefined

onMounted(async () => {
  const manifest = document.querySelector<HTMLLinkElement>('link[rel="manifest"]')
  if (!manifest || !('serviceWorker' in navigator)) return

  const { signal } = events
  window.addEventListener('beforeinstallprompt', event => {
    if (matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches) return
    event.preventDefault()
    installPrompt.value = event as InstallPrompt
  }, { signal })
  window.addEventListener('appinstalled', () => { installPrompt.value = undefined }, { signal })

  const workers = navigator.serviceWorker
  let previous = workers.controller
  workers.addEventListener('controllerchange', () => {
    // The first installation also claims the open page.
    const current = workers.controller
    if (previous && current && previous !== current) available.value = true
    previous = current
  }, { signal })

  try {
    const registration = await workers.register(new URL('sw.js', manifest.href), { updateViaCache: 'none' })
    if (signal.aborted) return
    const check = () => {
      if (document.hidden || !navigator.onLine || registration.installing) return
      // A failed check leaves the current offline version intact.
      registration.update().catch(() => {})
    }
    document.addEventListener('visibilitychange', check, { signal })
    window.addEventListener('online', check, { signal })
    timer = window.setInterval(check, 15 * 60 * 1000)
  } catch (error) {
    console.warn('Mode hors connexion indisponible', error)
  }
})

onUnmounted(() => {
  events.abort()
  clearInterval(timer)
})
</script>

<template>
  <div v-if="available || installPrompt" class="notice" role="status">
    <template v-if="available">
      <span>Mise à jour prête</span>
      <button class="action" @click="reload"><RefreshCw/>Recharger</button>
    </template>
    <template v-else>
      <span>Entre les lignes</span>
      <button class="action" @click="install"><Download/>Installer</button>
    </template>
    <button aria-label="Fermer la notification" @click="dismiss"><X/></button>
  </div>
</template>

<style scoped>
.notice{position:fixed;z-index:10;bottom:calc(16px + env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);display:flex;align-items:center;gap:8px;width:max-content;max-width:calc(100% - 2 * var(--pad));padding:8px 6px 8px 16px;border-radius:20px;background:var(--ink);color:var(--paper);box-shadow:var(--shadow);font-size:14px}
button{min-width:40px;min-height:44px}
.action{background:#ffdc96;color:var(--ink);border-radius:16px;padding:0 12px;gap:6px}
@media(max-width:360px){.action svg{display:none}}
</style>
