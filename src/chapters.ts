import { projects, type Project } from './projects.ts'
import { violet, accent } from './theme.ts'

export interface Challenge {
  prompt: string
  choices: string[]
  correct: number
  hint: string
}

export interface Chapter {
  id: string
  title: string
  short: string
  date: string
  role: string
  story: string
  projects?: string[]
  skills: string[]
  place: string
  color: string
  mission: string
  steps: Challenge[]
  result: string
  parent?: string
}

const step = (prompt: string, choices: string[], correct: number, hint: string): Challenge =>
  ({ prompt, choices, correct, hint })

export const chapters: Chapter[] = [
  {
    id: 'atelier', title: 'Nicolas Choquet', short: 'Mon atelier', date: 'Sophia-Antipolis',
    role: 'Développeur full stack & lead tech',
    story: 'Je conçois des applications web et des mondes en réalité virtuelle. À mes heures perdues, je chante, je lis des mangas et j’observe les étoiles.',
    skills: ['Web', 'Réalité virtuelle', 'Transmission'],
    place: 'l’atelier', color: violet, mission: 'Mon autoportrait',
    steps: [
      step('Pour la première prise, choisis une de mes passions.', ['Astronomie', 'Chant', 'Cinéma & mangas'], -1, ''),
      step('Deuxième prise. Quel projet veux-tu mettre en scène ?', ['Voxicraft', 'ArduinoBlock Studio', 'Mon portfolio'], -1, ''),
      step('Dernière prise. Choisis l’endroit où nous nous retrouvons.', ['Riviera DEV', 'Salle de cours', 'Agence de Sophia'], -1, '')
    ],
    result: 'Trois prises pour raconter mon univers. Tu peux modifier ce portrait en rejouant la scène.'
  },
  {
    id: 'santiane', title: 'Santiane', short: 'Santiane', date: 'Sept. – oct. 2014', role: 'Développement web',
    story: 'Je découvre le développement web en assurant la maintenance de l’intranet de Santiane. Je crée des tableaux dynamiques et des exports CSV.',
    skills: ['Intranet', 'Tableaux', 'CSV'], place: 'le bureau', color: '#306b91',
    mission: 'Une ligne de trop',
    steps: [
      step('Tableau filtré — 17, 24, 31. Export — 17, 24, 28, 31. Écarte la ligne en trop.', ['24', '28', '31'], 1, 'Compare les deux séries. Une seule ligne existe uniquement dans le fichier.'),
      step('Le mois change. Place le filtre pour qu’il suive la sélection.', ['Avant l’export', 'Dans le fichier', 'Après impression'], 0, 'Le tableau et le fichier doivent partager la même sélection.'),
      step('La collègue inverse le tri. Le tableau affiche 39, 21, 14. Vérifie le CSV.', ['14 · 21 · 39', '39 · 21 · 14', '39 · 28 · 21 · 14'], 1, 'Garde l’ordre à l’écran et uniquement les lignes visibles.')
    ],
    result: 'Les fichiers reprennent la sélection et son ordre, même après un changement de mois.'
  },
  {
    id: 'ice', title: 'ICE Computer', short: 'ICE Computer', date: 'Oct. 2014 – oct. 2015', role: 'Développeur web',
    story: 'Sur phoneminute.fr, je classe les PC, tablettes et mobiles par catégorie et par marque. Chaque modèle donne accès aux réparations proposées.',
    projects:['Le site vitrine de l’atelier de réparation est aujourd’hui fermé.'],
    skills: ['Catalogue', 'Site vitrine', 'Navigation'], place: 'l’atelier de réparation', color: '#bd613a',
    mission: 'Du comptoir au catalogue',
    steps: [
      step('Une cliente apporte une tablette Nova T8 avec une vitre cassée. Choisis le rayon.', ['Ordinateurs', 'Téléphones', 'Tablettes'], 2, 'Deux gammes partagent le même fabricant. Commence par le type d’appareil.'),
      step('Le présentoir contient trois fiches proches. Sélectionne sa référence.', ['Nova T8', 'Nova T8 Pro', 'Nova S8'], 0, 'La référence au dos est T8, modèle standard.'),
      step('La dalle affiche bien l’image. Quelle prestation mettre en avant ?', ['Batterie', 'Vitre tactile', 'Caméra'], 1, 'La pièce endommagée recouvre l’écran.')
    ],
    result: 'La cliente retrouve le remplacement de vitre de sa tablette, sans passer par le téléphone.'
  },
  {
    id: 'azuriel', title: 'Azuriel / Ovadys', short: 'Azuriel Technologies / Ovadys', date: 'Oct. 2015 – mai 2017', role: 'Développeur PHP',
    story: 'Pour la hotline d’un vendeur de matériel de piscine, je synchronise le CRM avec PrestaShop. Un appel Keyyo affiche la fiche, les échanges Gmail et les mémos.',
    projects:[
      'Pour un numéro inconnu, le conseiller ouvre une fiche provisoire. Dès qu’il identifie le client, le CRM associe son numéro aux appels entrants et sortants.',
      'En tête de l’historique, la durée de l’appel défile en direct. Le conseiller voit les alertes et peut modifier le motif utilisé pour les statistiques.'
    ],
    skills: ['PHP', 'MySQL', 'Téléphonie IP'], place: 'la hotline', color: accent, mission: 'Le deuxième appel',
    steps: [
      step('Un numéro inconnu appelle pour une pompe en panne. Deux clients portent le nom Martin.', ['Fusionner', 'Créer un mémo', 'Choisir au hasard'], 1, 'Conserve le problème sur une fiche provisoire, le temps de vérifier son identité.'),
      step('Le client donne la commande P-482. Rattache l’appel à sa fiche.', ['Martin · P-428', 'Marin · P-4820', 'Martin · P-482'], 2, 'Le nom seul ne permet pas de trancher. Compare la référence complète.'),
      step('Le client rappelle. Que doit ouvrir la téléphonie pour ta collègue ?', ['P-482 et son mémo', 'Tous les Martin', 'Une fiche vierge'], 0, 'La deuxième opératrice doit pouvoir reprendre la conversation.')
    ],
    result: 'Au deuxième appel, la bonne commande et le mémo de la pompe apparaissent ensemble.'
  },
  {
    id: 'doctissimo', title: 'Doctissimo', short: 'Doctissimo', date: 'Août 2017 – août 2019', role: 'Développeur full stack',
    story: 'Je maintiens MesDiscussions et migre un forum depuis vBulletin. Je réduis le nombre de requêtes et les temps de chargement.',
    projects:['Je fais évoluer les fonctionnalités et corrige des failles XSS, d’inclusion de fichiers et d’injection SQL.'],
    skills: ['PHP', 'MySQL', 'Migration'], place: 'le forum', color: '#39659a', mission: 'La réponse disparue',
    steps: [
      step('Deux discussions ont le même titre. La réponse R9 pointait vers le message 42. Quelle clé garder ?', ['Le titre', 'Le parent 42', 'La date'], 1, 'Le même titre apparaît dans deux fils différents. Le lien au parent est unique.'),
      step('La table de migration donne 24 → 105, 42 → 108, 48 → 109. Rebranche R9.', ['105', '109', '108'], 2, 'Pars du parent 42 dans la table de migration.'),
      step('Un autre lot arrive avec les mêmes titres. Applique une règle réutilisable.', ['Mapper les parents', 'Tout relier à 108', 'Copier les titres'], 0, 'Chaque ancien identifiant doit retrouver son propre équivalent.')
    ],
    result: 'Les réponses restent dans leur fil. Cette même énigme reviendra dans la salle de cours d’IRIS.'
  },
  {
    id: 'norsys', title: 'Norsys', short: 'Norsys', date: 'Depuis 2019', role: 'Ingénieur études et développement',
    story: 'Chez Norsys, je suis passé du développement full stack au rôle de lead tech. Depuis avril 2026, je crée des outils d’IA pour mes collègues.',
    skills: ['Full stack', 'Lead tech', 'IA'], place: 'l’agence', color: '#aa493a', mission: 'Avant de déplacer les murs',
    steps: [
      step('Depuis la dernière chaise, un moniteur masque le projecteur. Déplace-le sur la maquette.', ['Devant l’écran', 'Sur le côté', 'Au centre'], 1, 'Laisse libre l’axe entre le dernier siège et la projection.'),
      step('La projection est dégagée. La salle est occupée de 9 h à 11 h. Réserve une heure libre.', ['9 h 30', '10 h 30', '11 h'], 2, 'Le créneau doit commencer à la fin de la réservation précédente ou après.'),
      step('Dernier contrôle. L’assistant a reçu une autre demande à 11 h. Que doit-il faire ?', ['Proposer midi', 'Forcer 11 h', 'Annuler la réunion'], 0, 'La salle est maintenant occupée de 9 h à midi.')
    ],
    result: 'La projection est visible et la salle réservée. Quatre missions client t’attendent dans cette agence.'
  },
  {
    id: 'daftlink', title: 'Daftlink', short: 'Daftlink', date: '2024 — 2025', role: 'Cofondateur & CTO',
    story: 'En parallèle de mon activité chez norsys, je cofonde Daftlink. Les créateurs peuvent suivre la diffusion de leurs liens et récompenser les relais.',
    skills: ['Vue', 'TypeScript', 'NestJS'], place: 'le studio', color: '#715b91', mission: 'Qui a invité qui ?',
    steps: [
      step('La campagne récompense le premier relais. Léa ouvre le lien de Sam à 10 h puis celui de Noé à 11 h.', ['Noé', 'Les deux', 'Sam'], 2, 'Le premier lien ouvert est celui de 10 h.'),
      step('Combien de partages et de récompenses doivent rester visibles ?', ['2 et 1', '1 et 1', '2 et 2'], 0, 'Garde les deux invitations et récompense une seule arrivée.'),
      step('Nouvel essai. Noé invite Léa à 9 h et Sam à 10 h. Qui reçoit la récompense ?', ['Sam', 'Noé', 'Léa'], 1, 'Rejoue la règle dans l’ordre des arrivées.')
    ],
    result: 'La chaîne conserve tous ses partages et chaque nouveau visiteur déclenche une seule récompense.'
  },
  {
    id: 'iris', title: 'IRIS Nice', short: 'IRIS Nice by MediaSchool', date: 'BTS · Nice', role: 'Intervenant en BTS',
    story: 'À IRIS Nice by MediaSchool, j’accompagne des étudiants en BTS. Une migration de forum revient au tableau. Cette fois, le clavier est entre les mains d’une étudiante.',
    skills: ['Écoute', 'Pédagogie', 'Transmission'], place: 'la classe', color: '#966034', mission: 'À toi de l’expliquer',
    steps: [
      step('« J’ai relié les réponses par titre, mais deux fils portent le même nom. » Guide l’étudiante.', ['Donner le numéro', 'Comparer les liens', 'Prendre le clavier'], 1, 'Aide-la à chercher elle-même ce qui distingue les deux fils.'),
      step('« Je vois un parent 42. » Dessine au tableau la correspondance qui lui manque.', ['42 → 108', 'Titre → titre', 'Date → date'], 0, 'Le numéro du parent doit suivre la migration des identifiants.'),
      step('Elle trouve 108. Comment savoir si elle a compris la méthode ?', ['Copier sa réponse', 'Répéter ce numéro', 'Donner un autre fil'], 2, 'Propose un nouvel exemple avec des identifiants différents.')
    ],
    result: '« Cette fois le parent 18 devient 93. Je vérifie son identifiant, même quand les titres se ressemblent. » L’étudiante prend le feutre et explique sa méthode.'
  },
  {
    id: 'orange', parent: 'norsys', title: 'Orange', short: 'Orange · ATOL', date: 'Sept. 2019 – sept. 2022', role: 'Parcours de dépannage',
    story: 'Sur ATOL, je refonds les écrans avec OB1 et améliore leur accessibilité. J’ajoute des questions de diagnostic et j’intègre le chatbot Djingo.',
    projects:['Si le diagnostic ne suffit pas, le parcours revient au test classique. Djingo peut recueillir le motif de panne ou récapituler les réponses.'],
    skills: ['PHP', 'JavaScript', 'Accessibilité'], place: 'la salle ATOL', color: '#c06828', mission: 'Et si je ne sais pas ?',
    steps: [
      step('L’abonné ne sait pas si le voyant clignote. Quelle branche ajouter au diagnostic ?', ['Oui', 'Non', 'Je ne sais pas'], 2, 'Accepte une réponse incertaine sans inventer un symptôme.'),
      step('La panne reste incertaine. Vers quelle étape diriger la personne ?', ['Test classique', 'Fin du parcours', 'Même question'], 0, 'Un test de secours permet de poursuivre.'),
      step('La souris est débranchée et les couleurs masquées. Quel repère reste utilisable ?', ['Vert et rouge', 'Libellé et focus', 'Survol'], 1, 'Une sélection au clavier doit toujours être visible et compréhensible.')
    ],
    result: 'Le parcours reste utilisable au clavier et oriente les situations incertaines vers le test classique.'
  },
  {
    id: 'cnda', parent: 'norsys', title: 'CNDA – CNAM', short: 'CNDA – CNAM · AGDE', date: '2022 — 2023', role: 'Développeur front-end',
    story: 'Sur AGDE, je développe les interfaces qui guident les éditeurs de logiciels dans la vérification de conformité de leurs applications.',
    skills: ['Vue', 'Quasar', 'TypeScript'], place: 'la salle AGDE', color: accent, mission: 'Un dossier bloqué',
    steps: [
      step('Demande fictive. Identité ✓, version ✓, justificatif absent. Où placer l’alerte ?', ['Accueil', 'Pièces jointes', 'Confirmation'], 1, 'La personne doit voir ce qui manque là où elle peut le corriger.'),
      step('Ajoute un raccourci vers la bonne action.', ['Déposer la pièce', 'Recommencer', 'Fermer'], 0, 'Le dossier contient déjà deux informations valides.'),
      step('Un second éditeur a fourni toutes les pièces. Que montre son dossier ?', ['Une alerte', 'Un écran bloqué', 'L’étape suivante'], 2, 'Affiche le message uniquement quand la pièce manque.')
    ],
    result: 'L’éditeur complète sa demande. Un dossier complet passe directement à l’étape suivante.'
  },
  {
    id: 'cpam', parent: 'norsys', title: 'CPAM', short: 'CPAM · SINAPS', date: '2023', role: 'Développeur full stack',
    story: 'Sur SINAPS, je corrige des anomalies urgentes avant la mise en production. Ce graphique est un exemple fictif pour rejouer une recette.',
    skills: ['Symfony', 'API Platform', 'Chart.js'], place: 'la salle SINAPS', color: '#4d698c', mission: 'La dernière recette',
    steps: [
      step('Janvier culmine à 40. Après un changement de filtre, février atteint 92. L’axe reste à 40. Reproduis le défaut.', ['Janvier puis février', 'Janvier deux fois', 'Février seul'], 0, 'Le défaut apparaît lors du passage d’une petite à une grande valeur.'),
      step('La colonne de février dépasse. Applique le correctif.', ['Masquer le haut', 'Recalculer l’axe', 'Limiter à 40'], 1, 'Le graphique doit montrer la valeur 92 dans son intégralité.'),
      step('Mars ne contient aucune donnée. Choisis le rendu fidèle.', ['Zéro', 'Conserver février', 'Aucune donnée'], 2, 'L’absence de mesure ne permet pas d’affirmer que la valeur est nulle.')
    ],
    result: 'Les trois essais restituent les données attendues, y compris le pic et la période vide.'
  },
  {
    id: 'euclyde', parent: 'norsys', title: 'Euclyde', short: 'Euclyde · Infrastructure', date: '2023 — 2026', role: 'Lead tech',
    story: 'Je développe des scripts de collecte de données sur les serveurs et l’infrastructure pour automatiser notamment la facturation.',
    skills: ['PHP', 'Bash', 'PowerShell'], place: 'le datacenter', color: '#384e79', mission: 'Le relevé en double',
    steps: [
      step('Baie A, lundi, deux passages identiques après reprise. Baie A, mardi, une lecture. Quelle clé utiliser ?', ['La baie seule', 'Baie et journée', 'L’heure de reprise'], 1, 'Une deuxième lecture le même jour ne doit pas supprimer celle du lendemain.'),
      step('Rejoue les trois lectures. Combien de relevés conserver pour cette baie ?', ['1', '3', '2'], 2, 'Garde un relevé lundi et un autre mardi.'),
      step('La baie B attendue lundi est absente du journal. Comment le signaler ?', ['Alerte de collecte', 'Facturer zéro', 'Copier dimanche'], 0, 'Une absence de mesure mérite une vérification avant toute facturation.')
    ],
    result: 'Une seule mesure par baie et par période est conservée. Les lectures absentes restent signalées.'
  },
  {
    id: 'ia', parent: 'norsys', title: 'Développement IA', short: 'Développement IA', date: 'Depuis avril 2026',
    role: 'Développeur IA · Intercontrat à Biot',
    story: 'À Biot, je développe des outils qui relient l’IA hébergée par Norsys aux logiciels que mes collègues utilisent au quotidien.',
    projects: [
      'À Biot, pendant mon intercontrat, j’automatise avec n8n la rédaction des notes de version et la revue du code à chaque mise à jour d’une demande de fusion.',
      'J’ai créé une extension pour VS Code qui permet aux développeurs de consulter l’IA hébergée par Norsys directement dans leur éditeur.',
      'J’ai développé deux serveurs MCP. L’un suit la consommation de tokens par utilisateur et par projet. L’autre permet de réserver une salle depuis un assistant IA, via l’application de réservation que j’avais développée.',
      'Je contribue à une bibliothèque interne d’agents, de prompts et de compétences. Avec l’interface graphique que j’ai créée en Go, les collègues non techniques peuvent les importer dans leurs projets.'
    ],
    skills: ['n8n', 'VS Code', 'MCP', 'Go'], place: 'l’atelier IA', color: '#315b83', mission: 'De la revue à la publication',
    steps: [
      step('Une collègue modifie sa demande de fusion. Que doit lancer n8n pour vérifier le nouveau code ?', ['Une publication', 'Une revue de code', 'Une réservation'], 1, 'Le code doit être relu avant la fusion.'),
      step('La revue signale un oubli. Où demander une correction à l’IA de Norsys sans quitter l’éditeur ?', ['Dans le calendrier', 'Dans les statistiques', 'Dans VS Code'], 2, 'L’extension de Norsys donne accès à son assistant dans l’éditeur.'),
      step('La correction est validée et la version publiée. Que doit générer n8n pour informer les utilisateurs ?', ['Les notes de version', 'Un relevé de tokens', 'Une revue de code'], 0, 'Les utilisateurs veulent savoir ce qui change dans cette version.')
    ],
    result: 'Le code a été relu, puis corrigé dans VS Code. À la publication, n8n a rédigé les notes de version.'
  }
]

export const missions = chapters.filter(c => c.parent==='norsys')
export const rooms = [chapters[5],...missions]
export const roomLabel = (ch:Chapter)=>ch.id==='norsys'?'Agence':ch.id==='ia'?'Atelier IA':ch.title

// Scene indices remain stable for the dioramas, challenges and saved progress.
export type Spread = Pick<Chapter,'id'|'title'|'short'|'date'|'role'|'story'|'place'|'color'> & {
  section:number
  level:number
  entries?:Pick<Chapter,'id'|'title'|'date'>[]
  recommendation?:boolean
  project?:Project
  directory?:number
}
export const pages:Spread[]=[
  {...chapters[0],section:0,level:0},
  {id:'contents',title:'Sommaire',short:'Sommaire',section:0,level:0,date:'',place:'',
    role:'Entre les lignes',color:violet,story:'Choisis un chapitre ou une expérience pour ouvrir sa page.'}
]
export const contentsIndex=pages.findIndex(p=>p.id==='contents')
function section(title:string,date:string,story:string,color:string,entries:Chapter[],employer?:Chapter){
  const section=pages[pages.length-1].section+1
  const level=chapters.indexOf(employer??entries[0])
  pages.push({id:employer?.id??'section-'+section,section,level,title,short:title,date,story,color,
    role:'Chapitre '+String(section).padStart(2,'0'),place:'',entries})
  for(const chapter of entries)pages.push({...chapter,level:chapters.indexOf(chapter),section})
}
section('Alternances','2014 — 2019',
  'De mon premier intranet à la migration d’un forum, cinq années entre les cours à Campus ID et quatre équipes de développement.',
  violet,chapters.slice(1,5))
const agency=chapters[5]
section(agency.title,agency.date,agency.story,violet,missions,agency)
section('Entreprendre et transmettre','Création et pédagogie',
  'En parallèle de mes missions, je cofonde Daftlink et j’accompagne des étudiants en BTS à Nice.',
  violet,chapters.slice(6,8))

export const projectIndex=pages.length
const directories=[
  ['Projets personnels','Mondes et jeux XR','Mes univers virtuels, mes jeux sur navigateur et mes outils pour créer des mondes en équipe.'],
  ['Web et logiciels','Création et outils','Mes projets web, de la boutique artisanale aux bureaux virtuels, et mes outils de développement.'],
  ['Initiatives et veille','IA et prototypes','Mes initiatives chez Norsys, mes expérimentations avec l’IA et mes prototypes de réalité virtuelle.']
]
export const firstProject=projectIndex+directories.length
export const directoryFor=(index:number)=>projectIndex+Math.floor((index-firstProject)/10)
directories.forEach(([title,date,story],directory)=>{
  pages.push({id:'projects-'+directory,title,short:title,role:'Chapitre 04',story,date,directory,
    section:4,level:0,place:'',color:violet,entries:directory===0?projects:undefined})
})
for(const project of projects){
  pages.push({...project,short:project.title,section:4,level:0,place:'',color:violet,project})
}

export function projectRows(left:boolean,directory:number){
  const start=directory*10+(left?0:5)
  return projects.slice(start,start+5).map((project,i)=>({
    project,index:firstProject+start+i,y:365+i*166
  }))
}
export function projectLink(left:boolean,v:number,directory:number){
  const row=projectRows(left,directory).find(r=>Math.abs(r.y-(1-v)*1280)<79)
  if(row)return {action:'page-'+row.index,label:row.project.title}
}

export const guestbookIndex=pages.length
pages.push({
  id:'guestbook',title:'Livre d’or',short:'Livre d’or',role:'Chapitre 05',date:'Recommandations',
  story:'Découvrez les recommandations des personnes qui ont travaillé avec Nicolas Choquet au fil de son parcours.',
  section:5,level:0,place:'',color:violet,entries:[]
})

// Shared vertical positions for the print and the mouse, touch and XR rays.
export function contentsRows(left:boolean){
  return pages.map((page,index)=>({page,index}))
    .filter(({page,index})=>index!==contentsIndex&&(index<=projectIndex||index===guestbookIndex)&&(page.section<2)===left)
    .map((row,i)=>({...row,y:left?350+i*146:92+i*106}))
}
export function contentsLink(left:boolean,v:number){
  const row=contentsRows(left).find(r=>Math.abs(r.y-(1-v)*1280)<(left?73:53))
  if(row)return {action:'page-'+row.index,label:row.page.title}
}

export const experiences=pages.filter(p=>p.section&&p.id===chapters[p.level].id).map(p=>chapters[p.level])
export const levelAt=(index:number)=>pages[index]?.level??0
export const portrait = [
  ['J’observe les étoiles au télescope.', 'Je chante dès que j’en ai l’occasion.', 'Le cinéma et les mangas nourrissent mon imagination.'],
  ['Dans Voxicraft, je construis des mondes en WebXR.', 'Avec ArduinoBlock Studio, je rends la programmation électronique visuelle.', 'Mon portfolio est aussi mon terrain d’expérimentation en 3D.'],
  ['Je participe à l’organisation de Riviera DEV.', 'Je transmets mes connaissances à des étudiants en BTS.', 'Je travaille à Sophia-Antipolis chez norsys.']
]

export function evaluate(c: Chapter, picks: number[], answer: number) {
  const stage = c.steps[picks.length]
  if (!stage || !Number.isInteger(answer) || !stage.choices[answer]) return { picks, message: '' }
  if (stage.correct !== -1 && answer !== stage.correct) return { picks, message: stage.hint }
  return { picks: [...picks, answer], message: '' }
}

// Vertical centre of each link in the 1024 × 1280 page texture.
export const chapterRow=(i:number,count:number)=>count===5?515+i*151:810+(i-(count-1)/2)*Math.min(222,820/count)
