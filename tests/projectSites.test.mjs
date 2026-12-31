import test from 'node:test'
import assert from 'node:assert/strict'
import { projectSites } from '../src/projectSites.ts'
import { pages } from '../src/chapters.ts'
import { desktopControls } from '../src/desktop.ts'

test('Sites des projets · 25 destinations fournies et le dépôt Voxicraft existant',()=>{
  const urls=Object.values(projectSites)
  assert.equal(new Set(urls).size,26)
  for(const [id,url] of Object.entries(projectSites)){
    assert.equal(pages.filter(p=>p.id===id).length,1,id)
    assert.equal(new URL(url).protocol,'https:')
  }
  assert.equal(projectSites.valse,'https://staging.la-valse-des-sens.nicolas-choquet.fr/')
  assert.equal(projectSites['unity-webxr'],'https://unity-multi-vrc.nicovers06.fr/')
  assert.equal(projectSites['vallee-alpine'],'https://nicovers06.fr/')
  assert.equal(projectSites.orange,'https://monsav.orange.fr/?source=ATL')
  assert.equal(projectSites['orange-vr'],'https://espace-client.orange.nicolaschoquet.fr/')
  assert.equal(projectSites['boutique-oklm'],'https://horizon.meta.com/world/3063595053821496/?hwsh=ibaBvXnTfr')
  assert.equal(projectSites['france-vr'],'https://horizon.meta.com/world/627596900437956/?hwsh=8IOXqc1E9v')
})
test('Le portable VR ne propose le globe que pour les fiches liées',()=>{
  for(const id of ['soph-ia','booking-mcp','usensia','tokens-mcp','n8n-changelog','n8n-review','azuriel','ice','santiane']){
    assert.equal(projectSites[id],undefined,id)
  }
  pages.forEach(({id},index)=>{
    const globe=desktopControls(index,false).find(b=>b.action==='website')
    assert.equal(!!globe,!!projectSites[id],id)
    if(globe)assert.doesNotMatch(globe.label,/https?:/)
  })
})
