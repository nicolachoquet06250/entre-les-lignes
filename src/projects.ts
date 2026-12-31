export type Contributor={
  name:string
  contribution?:string
  photo?:string // File name in src/contributors
}

export type Project={
  contributors?:Contributor[]
  id:string
  title:string
  date:string
  role:string
  story:string
  detail:string
  kind:'blocks'|'circuit'|'desktop'|'editor'|'vr'|'slides'|'calendar'|'candle'|'mountain'|'network'|'shirt'|'chess'|'city'|'code'|'stats'
}

const rubyMignot:Contributor={
  name:'Ruby Mignot',contribution:'Azote Digitale',photo:'ruby-mignot.jpg'
}

export const projects:Project[]=[
  {
    id:'unity-webxr',title:'Éditeur WebXR pour VRChat',date:'Depuis décembre 2026',role:'Unity 2022.22.3f1 · En développement',kind:'editor',
    story:'Je développe un éditeur web pour créer des mondes VRChat à plusieurs. Chaque salon réunit une scène 3D partagée et son propre canal vocal.',
    detail:'L’éditeur de code stocke les fichiers dans IndexedDB. Dans le code et la scène, l’assistant IA facultatif utilise Chrome LanguageModel en priorité, puis Gemini.'
  },
  {
    id:'vallee-alpine',title:'Portfolio XR · Vallée Alpine',date:'Depuis décembre 2026',role:'WebXR · Unity · VRChat',kind:'mountain',
    story:'Je rassemble mes passions dans une vallée virtuelle. On peut déjà y chanter au karaoké et jouer au mini-golf. J’adapte aussi cet univers à VRChat.',
    detail:'En approchant le pointeur d’un portail, on découvre sa destination. Il suffit de le traverser pour partir. À l’entrée, une pancarte permet de couper le son.'
  },
  {
    id:'chess-xr',title:'Chess XR',date:'Depuis novembre 2026',role:'Échecs · Réalité virtuelle',kind:'chess',
    story:'Je conçois un jeu d’échecs pour la réalité virtuelle. Le navigateur donne accès à l’échiquier directement depuis le casque.',
    detail:'J’ai aussi adapté les commandes au mobile et au PC pour que l’on puisse jouer une partie entière sur écran.'
  },
  {
    id:'monopoly-city',title:'Monopoly City',date:'Depuis novembre 2026',role:'Monopoly XR · Jeu de plateau',kind:'city',
    story:'Avec Monopoly City, aussi appelé Monopoly XR, je transpose le jeu de société dans un environnement en réalité virtuelle.',
    detail:'J’ai conçu le jeu pour le navigateur. Toutes les actions de la partie restent accessibles sur ordinateur et sur mobile.'
  },
  {
    id:'nodeworld',title:'NodeWorldVR',date:'Depuis décembre 2025',role:'Contributeur open source',kind:'network',
    contributors:[rubyMignot],
    story:'Je contribue au développement de NodeWorldVR, un réseau social open source en réalité virtuelle.',
    detail:'L’équipe s’inspire de Meta Horizon Worlds et de VRChat pour faciliter la découverte des mondes et leur création.'
  },
  {
    id:'voxicraft',title:'Voxicraft',date:'WebXR',role:'Construction en réalité virtuelle',kind:'blocks',
    story:'Dans Voxicraft, je construis des mondes en trois dimensions à partir de blocs, directement dans le navigateur.',
    detail:'Avec un casque, je peux passer du bloc au paysage en changeant de point de vue. Je vois mes constructions à ma propre échelle.'
  },
  {
    id:'ts2vrcs',title:'ts2vrcs',date:'Janv. – févr. 2026',role:'TypeScript · C# · U#',kind:'code',
    story:'Je développe une bibliothèque pour écrire en TypeScript les scripts destinés à mes mondes VRChat.',
    detail:'ts2vrcs transforme le code TypeScript en scripts C# ou U# compatibles avec VRChat.'
  },
  {
    id:'vrc-remix',title:'VRC Remix',date:'Octobre 2025',role:'Partage de créations VRChat',kind:'vr',
    story:'Je crée VRC Remix pour explorer, suivre et partager des projets VRChat. Les créateurs peuvent proposer leurs mondes comme points de départ.',
    detail:'Inspiré de Remix sur Meta Horizon Worlds, ce projet permet de partir d’un univers partagé avec l’accord de son auteur et de le transformer.'
  },
  {
    id:'boutique-oklm',title:'Boutique France VR – OKLM',date:'Sept. – déc. 2025',role:'Meta Horizon Worlds · Vêtements',kind:'shirt',
    story:'Avec la boutique France VR – OKLM, nos abonnés peuvent soutenir notre univers et habiller leur avatar aux couleurs de la communauté.',
    detail:'Nous proposons aussi des vêtements sur mesure pour les joueurs qui souhaitent personnaliser la tenue de leur avatar.'
  },
  {
    id:'france-vr',title:'France VR – OKLM',date:'2024 – décembre 2025',role:'Meta Horizon Worlds · Monde social',kind:'mountain',
    story:'Avec un ami, je crée un espace de rencontre où l’on peut jouer au basket, au ballon prisonnier, à la pétanque et au mini-golf.',
    detail:'Une carte situe les joueurs en temps réel pour les aider à se retrouver. Un panneau rotatif fait défiler les annonces dans le monde.'
  },
  {
    id:'valse',title:'La valse des sens',date:'Depuis décembre 2026',role:'Boutique en ligne · En développement',kind:'candle',
    contributors:[{name:'Laura Valcz',contribution:'Fondatrice de La Valse des Sens depuis 2023',photo:'laura-valcz.jpg'}],
    story:'Je crée le site vitrine et la boutique en ligne d’une artisane qui fabrique ses bougies dans les Alpes-Maritimes.',
    detail:'La vitrine présente son travail artisanal. La boutique permet de découvrir ses créations et de commander ses bougies en ligne.'
  },
  {
    id:'arduinoblock',title:'ArduinoBlock Studio',date:'Depuis septembre 2026',role:'IDE Arduino · SaaS en développement',kind:'circuit',
    contributors:[{name:'Nicolas Colin',contribution:'Président d’ICARE MECATRONIQUE',photo:'nicolas-colin.jpg'}],
    story:'Mon IDE pédagogique réunit les blocs, le câblage SVG et la simulation. On peut y générer du C++ et exécuter le code pas à pas.',
    detail:'WebAssembly compile le code et WebUSB l’envoie sur la carte. L’assistant IA facultatif privilégie Chrome LanguageModel, puis les modèles gratuits de Gemini.'
  },
  {
    id:'scratch',title:'Scratch en composant web',date:'Décembre 2026',role:'Scratch Desktop · Web Component',kind:'blocks',
    story:'Je pars du code de Scratch Desktop pour adapter son éditeur de programmation par blocs au Web.',
    detail:'Mon objectif est d’intégrer l’éditeur dans une page sous la forme d’un composant web réutilisable.'
  },
  {
    id:'gognito',title:'Gognito',date:'Décembre 2026',role:'Développement local · Docker',kind:'code',
    contributors:[rubyMignot],
    story:'Je crée une version locale du service AWS Cognito qui reprend les contrats de son API pour faciliter le développement.',
    detail:'Gognito se configure en local. Je le distribue sous trois formes, un binaire, une image Docker et le code source à compiler.'
  },
  {
    id:'apk-store',title:'APK Store',date:'Déc. 2025 – janv. 2026',role:'Distribution d’applications Android',kind:'desktop',
    story:'Je crée une boutique d’APK pour les applications en développement. Chaque organisation gère ses projets, ses versions et ses accès.',
    detail:'Les administrateurs créent les comptes et les développeurs publient leurs versions. Les APK publics sont accessibles sans compte, les autres sur autorisation.'
  },
  {
    id:'go-build',title:'Configuration de go build',date:'Novembre 2025',role:'Go · JSON · YAML',kind:'code',
    story:'Je développe un utilitaire Go qui lit dans un fichier JSON ou YAML le nom du binaire à compiler et son dossier de destination.',
    detail:'Sans configuration, l’outil lance go build à la racine du projet et donne au binaire le nom du module principal.'
  },
  {
    id:'react-os',title:'Bureau web React',date:'Février 2022',role:'React · TypeScript · CSS',kind:'desktop',
    story:'Je transforme mon portfolio en bureau virtuel. Pour cette version React, je reprends les repères de Windows 10, des fenêtres à la barre des tâches.',
    detail:'Mon objectif à terme est d’héberger ce bureau sur un serveur Linux pour y accéder à distance depuis un navigateur.'
  },
  {
    id:'vue-os',title:'Bureau web Vue',date:'Novembre 2021',role:'Vue 3 · Pinia · TypeScript · Go',kind:'desktop',
    story:'Je recrée dans le navigateur un bureau inspiré de macOS Big Sur. Ce projet me permet d’explorer la gestion des fenêtres avec Vue 3.',
    detail:'J’imagine deux façons d’accéder au bureau distant sous Linux, en accès libre ou avec une session propre à chaque utilisateur.'
  },
  {
    id:'react-editor',title:'Éditeur visuel React',date:'Déc. 2021 – févr. 2022',role:'React · Vite',kind:'editor',
    story:'Je crée un éditeur pour que mes clients puissent modifier eux-mêmes les composants qui changent souvent sur leurs pages React.',
    detail:'L’éditeur enregistre la composition en JSON. Ces données servent à afficher la page et à la rouvrir pour la prochaine modification.'
  },
  {
    id:'vue-editor',title:'Éditeur visuel Vue',date:'Déc. 2021 – févr. 2022',role:'Vue · JavaScript · Vite',kind:'editor',
    story:'Je développe un éditeur visuel pour Vue. Le développeur choisit les composants disponibles et le client compose sa page avec eux.',
    detail:'Je sépare la mise en page des composants qui la dessinent. Le client retrouve ainsi sa composition à chaque session d’édition.'
  },
  {
    id:'soph-ia',title:'Soph IA importeur',date:'Juil. – nov. 2026',role:'Norsys · Interface graphique en Go',kind:'editor',
    story:'J’ai créé une interface pour que les équipes non techniques puissent importer les prompts, agents et compétences de la bibliothèque de Norsys.',
    contributors:[{name:'Jean-Benoît Murat',contribution:'À l’origine de la bibliothèque de Norsys',photo:'avatar-generique.jpg'}],
    detail:'On choisit un dossier de projet, puis on coche les ressources à importer dans une liste classée par catégorie.'
  },
  {
    id:'booking-mcp',title:'MCP · Norsys Booking',date:'Juil. – sept. 2026',role:'Norsys · Réservation de ressources',kind:'calendar',
    story:'Je relie l’application de réservation de salles et de matériel que j’ai développée chez Norsys à un serveur MCP.',
    detail:'Les équipes peuvent demander une réservation depuis un assistant compatible, y compris depuis l’interface de l’IA hébergée chez Norsys.'
  },
  {
    id:'usensia',title:'Usensia dans VS Code',date:'Juin 2026',role:'Norsys · Assistant de code',kind:'code',
    story:'Je développe ma première extension VS Code pour utiliser Usensia, l’intelligence artificielle hébergée en interne chez Norsys.',
    detail:'Les développeurs peuvent solliciter l’assistant dans leur éditeur sans entamer le quota de tokens de leur licence GitHub Copilot.'
  },
  {
    id:'tokens-mcp',title:'MCP · Suivi des tokens',date:'Juin 2026',role:'Norsys · Statistiques d’usage',kind:'stats',
    story:'Pour comprendre le fonctionnement des serveurs MCP, j’en crée un qui enregistre la consommation de tokens des outils d’IA.',
    detail:'Les statistiques permettent de consulter les volumes consommés par utilisateur et par projet.'
  },
  {
    id:'n8n-changelog',title:'n8n · Notes de version',date:'Avril – mai 2026',role:'Norsys · Changelog automatisé',kind:'network',
    story:'Je crée un workflow n8n qui génère un journal des modifications à chaque publication d’une nouvelle version.',
    detail:'Je réserve la rédaction à l’IA et privilégie des étapes déterministes pour garder la maîtrise du processus.'
  },
  {
    id:'n8n-review',title:'n8n · Revue de code',date:'Avril – mai 2026',role:'Norsys · Relecture automatisée',kind:'network',
    story:'J’automatise la revue de code avec n8n. Chaque envoi de modifications sur une demande de fusion déclenche une nouvelle analyse.',
    detail:'Pendant mon intercontrat, je teste comment encadrer la relecture par l’IA avec des règles fixes et reproductibles.'
  },
  {
    id:'presences',title:'Présences à l’agence',date:'Avril 2021 – oct. 2025',role:'Vue · Vuex · Bootstrap',kind:'calendar',
    story:'Lors du retour au bureau, je crée une application qui permet aux équipes de Norsys d’indiquer leur présence et de réserver leur place.',
    detail:'Je peux signaler mon arrivée ou mon départ, consulter les présences et annuler une réservation. Norsys a adopté l’application sous le nom de Norsys Booking.'
  },
  {
    id:'orange-vr',title:'Espace client Orange en VR',date:'Septembre 2021',role:'JavaScript · A-Frame',kind:'vr',
    story:'Je réalise un prototype pour explorer une autre manière de consulter son espace client Orange avec un casque de réalité virtuelle.',
    detail:'Comment retrouver ses services quand on quitte l’écran plat ? Je teste une navigation où les repères occupent des positions dans l’espace.'
  },
  {
    id:'alpine',title:'Slides avec Alpine.js',date:'Septembre 2021',role:'Alpine.js · JavaScript · SCSS',kind:'slides',
    story:'Pour présenter Alpine.js lors d’une veille technique, j’utilise la bibliothèque elle-même pour construire mon diaporama.',
    detail:'Le support devient un exemple que l’on peut examiner. Changer de diapositive illustre le lien entre un état et ce qui apparaît à l’écran.'
  },
  {
    id:'agence-vr',title:'L’agence Norsys en VR',date:'Janv. – mars 2021',role:'JavaScript · A-Frame',kind:'vr',
    story:'Je reconstitue notre ancienne agence de Sophia-Antipolis en réalité virtuelle pour préparer un réaménagement des locaux.',
    detail:'Avec ce prototype, je peux déplacer le mobilier virtuel et observer la circulation dans les bureaux avant de déplacer le premier meuble.'
  }
]
