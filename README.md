# Entre les lignes

Portfolio en relief de Nicolas Choquet, développé avec Vue 3, TypeScript, Vite et Babylon.js. Après le prologue et le sommaire interactif, cinq chapitres structurent le livre. « Alternances » rassemble Santiane, ICE Computer, Azuriel / Ovadys et Doctissimo. « Norsys » présente mon rôle et mes quatre missions client, d’Orange à Euclyde, puis mes projets internes de développement IA. « Entreprendre et transmettre » réunit Daftlink et IRIS Nice. « Projets personnels » réunit mes créations dans trois doubles pages de sommaire qui donnent accès à 30 fiches illustrées. Chaque fiche permet de revenir à son sommaire. Sur les fiches et le portable VR, le globe ouvre le site associé lorsqu’une adresse est renseignée dans `src/projectSites.ts`. Chaque chapitre s’ouvre sur un sommaire cliquable. Les onglets mènent au prologue et aux cinq ouvertures de chapitre.

## Lecture à plusieurs

Ouvrir le bouton avec deux silhouettes, choisir un pseudo et un avatar ou une photo, puis cliquer sur « Créer un salon » pour obtenir un code aléatoire à partager. Pour rejoindre un salon, saisir les cinq groupes de cinq lettres et chiffres, avec ou sans tirets. Jusqu’à six personnes peuvent discuter et explorer librement. Sélectionner un participant pour rejoindre sa page. Le micro est coupé par défaut et le volume du salon est indépendant de l’ambiance du livre.

Sur casque, rejoindre le salon avant d’entrer en VR. Le menu Démarrer du portable permet ensuite de basculer le micro et de quitter le salon. Les salons, les avatars et la voix ne sont jamais enregistrés sur disque. Un rechargement déconnecte le lecteur. Le [relais WebSocket](api/README.md) utilise le même domaine que le Livre d’or.

## Livre d’or

Le dernier chapitre présente chaque recommandation sur une double page distincte. La signature figure à gauche et le texte à droite. Les liens directs utilisent l’identifiant du message. Le Livre d’or reste en lecture seule : le site et le [relais Node.js pour alwaysdata](api/README.md) ne proposent aucune écriture de recommandation. Le relais compte en revanche les visites du site (une par session de navigation, totaux par jour uniquement, aucune donnée personnelle) ; le total se lit sur `GET /visits` du relais.

Avec le secret GitHub Actions `VITE_GUESTBOOK_API_URL`, le livre charge les messages au démarrage. Relancer la compilation Pages pour générer les liens directs et les cartes de partage des nouvelles recommandations. Le navigateur conserve dans `localStorage` une seule réponse du relais. Chaque réponse valide, même une liste vide, remplace la précédente, y compris après un changement d’URL. Si la requête échoue ou dépasse cinq secondes, le livre utilise cette copie. Sans cache valide, il indique que les recommandations sont indisponibles. L’URL du relais doit être configurée lors de la compilation.

## Ouvrir le livre

Double-cliquez sur **index.html** à la racine du projet pour ouvrir le livre hors ligne dans un navigateur récent avec WebGL 2. Le fichier inclut le moteur, les polices et le panorama du dôme. La lecture du CV et les choix des défis restent accessibles en cas d’échec de la 3D.

## Développement

Utilisez Node.js 22.13 ou supérieur, de préférence Node.js 24 LTS, et npm.

```powershell
Set-Location -LiteralPath 'D:\entre-les-lignes'
npm ci
npm run dev
```

Vite sert `src/index.html` à l’adresse locale affichée. Modifiez ce fichier pour changer le document HTML source.

```powershell
npm test
npm run build
npm run preview
```

La compilation vérifie les types et régénère le fichier autonome `index.html` à la racine. En mode hors ligne, l’adresse se termine par un fragment comme `#norsys/orange/`.

Pour le site, publiez **tout le dossier `dist/`**. Chaque double page possède un fichier HTML avec son titre, sa description et ses balises Open Graph et Twitter Cards. Les pages partagent le même JavaScript, la même feuille de style et le visuel `src/partage.png`. Open Graph place la couverture en premier, puis les illustrations et logos de la page dans leur ordre de lecture. Les sommaires et les ouvertures de chapitre conservent uniquement la couverture. La compilation publie ces images dans `dist/og/`. Twitter Cards conserve la couverture. Le prologue reste à l’accueil. Les chemins `couverture/`, `sommaire/`, `norsys/` et `norsys/orange/` ouvrent directement le livre au bon endroit. Le navigateur mémorise la destination de chaque feuilletage.

Le workflow GitHub Pages fournit l’adresse publique à la compilation sur chaque push vers main. Pour un autre hébergement, définissez la variable d’environnement `SITE_URL` avec l’URL complète du site, sous-répertoire compris, avant de lancer `npm run build`.

## Prise en main

| Action | Ordinateur | Écran tactile |
| --- | --- | --- |
| Feuilleter | Glisser une feuille, cliquer sur un bord ou utiliser ← et → | Glisser une feuille ou toucher une flèche |
| Aller à une expérience | Onglets du livre, M ou Sommaire | Onglets ou Sommaire |
| Observer une maquette | Glisser sur la maquette, molette pour le zoom | Glisser sur la maquette |
| Entrer | Clic sur la maquette, bouton ou Entrée | Toucher la maquette ou le bouton |
| Se déplacer | ZQSD ou WASD | Joystick |
| Regarder autour de soi | Glisser ou utiliser les flèches | Glisser |
| Répondre | Cliquer ou utiliser 1, 2 et 3 | Toucher un choix |
| Rejouer | R ou bouton de reprise | Bouton de reprise |
| Sortir d’une pièce | Échap ou Retour au livre | Retour au livre |

Pour atteindre une page éloignée, le livre tourne chaque feuille dans l’ordre et déplie uniquement la maquette de destination. Avec « Réduire les animations », le saut est direct. Les horloges des maquettes suivent l’heure locale de l’appareil à la seconde près.

Dans le livre, R rétablit le cadrage d’origine. L’icône d’aide donne accès aux bruitages et à la réduction des animations. Le mode silencieux est activé au premier lancement. Activer le son ajoute un léger ressac et des cris de mouettes espacés, générés localement avec Web Audio. La sauvegarde des réponses utilise la clé locale `entre-les-lignes.1` si le navigateur autorise le stockage. La persistance des fichiers ouverts en local dépend du navigateur.

## Réalité virtuelle

Ouvrir la version publiée en HTTPS dans un navigateur compatible WebXR qui propose `immersive-vr`. Le bouton lunettes apparaît après la détection. Chaque manette affiche un rayon doré qui devient lilas sur une cible interactive. Pointer et presser la gâchette pour tourner les pages, entrer, choisir une réponse, ouvrir une mission client ou sortir. Les commandes sont des objets 3D. Les pages se tournent et la maquette grandit ou se replie sans déplacer la caméra du casque. Pour des transitions instantanées, cocher « Réduire les animations » dans l’aide. La position de départ est prévue pour un usage assis ou debout face au livre.

Dans le bureau VR, vise l’écran du portable et presse la gâchette. La barre latérale donne accès au sommaire et aux chapitres. Au centre, la commande principale change selon la page ouverte. Les flèches permettent de feuilleter. La barre de titre permet de réduire, redimensionner ou fermer la fenêtre. Dans la barre des tâches, le logo doré ouvre le menu Démarrer et le livre permet de rouvrir le lecteur. Tu y retrouves aussi le son, la sortie de VR et l’heure locale. Les commandes des défis apparaissent uniquement dans les maquettes.

Dans le bureau vitré et les maquettes, le stick gauche permet d’avancer dans la direction du regard, de reculer et de se déplacer latéralement. Le stick droit tourne la vue horizontalement. Sur Quest, deux appuis rapides sur B ouvrent le sommaire depuis le livre ou une scène. Un appui simple sur B ramène au livre ou, en lecture, à la page précédente. Le casque contrôle l’inclinaison. Seule la VR permet de marcher autour du bureau. La position virtuelle du casque reste à au moins 25 cm des vitres, même pendant le feuilletage. Cette limite virtuelle ne remplace pas la zone de sécurité physique du casque.

Les modèles Touch Plus (Quest 3) des profils WebXR sont intégrés au fichier autonome. Les autres modèles reconnus sont chargés à la demande depuis le dossier `profiles/` du site, fourni par WebXR Input Profiles. Publier tout le dossier `dist/` pour les inclure. Sur téléphone, en suivi des mains ou sans modèle disponible, seuls les rayons de visée restent actifs.

Pour un test sur Quest, une adresse HTTP du réseau local ne suffit pas. Servir le contenu de `dist/` en HTTPS. Contrôler sur le casque la hauteur de la table, la visée des deux manettes, les quatre missions client et l’atelier IA, le retour au livre et la sortie de session. Le moteur cible WebGL 2 et le mode VR dépend du navigateur et du matériel.

## Organisation

- `src/logos.ts` charge les images locales de `src/logos/` pour le livre et le CV. Les sources sont indiquées dans `LOGOS.md`.
- `src/chapters.ts` regroupe le parcours, les défis et les retours pédagogiques. Les exemples et les incidents sont fictifs. L’agence et ses quatre clients partagent un chapitre. Daftlink se déroule en parallèle. Aucune date de début n’est supposée pour IRIS.
- `src/book.ts` pilote la reliure et la feuille courbe recto verso. Une animation Babylon.js est positionnée au geste avec `goToFrame`.
- `src/art.ts` dessine les imprimés et le grain des matériaux sur des textures dynamiques.
- `src/apartment.ts` et `src/diorama.ts` construisent les décors 3D procéduraux. Les volumes statiques sont regroupés par matériau et seule la maquette courante est conservée.
- `src/readingRoom.ts` construit en VR une pièce vitrée sur les quatre côtés. Le bureau reprend le chêne du plateau et adapte sa hauteur à celle du casque au début de la session.
- `src/sky.ts` projette la baie sur une sphère à l’infini. La texture équirectangulaire `src/riviera-360.jpg` couvre 360° × 180° en 4 096 × 2 048 pixels. Elle reprend la vue de face de `src/riviera.png` et complète les angles manquants avec des vues générées pour ce projet. Une seule texture est chargée. Les reflets de la mer et le vol des mouettes (`src/gulls.ts`) s’animent sur écran et en VR. L’option « Réduire les animations » les fige. Le cadrage de lecture tient compte de l’inclinaison du livre. En exploration et en WebXR, la direction du regard détermine directement la partie du panorama affichée.
- `src/world.ts` gère les contrôles, la caméra, l’éclairage et la transition à taille réelle. `src/headset.ts` gère la session WebXR.
- `src/session.ts` vérifie les choix avant d’afficher une sauvegarde. `tests/chapters.test.mjs` couvre les parcours, les erreurs, les reprises et la cohérence du sommaire.

## Périmètre

Les scènes sont des interprétations miniatures des lieux. Les défis se déroulent en trois décisions guidées. Le prologue compose un portrait écrit à partir des trois prises. Aucun enregistrement de voix ou de vidéo. Les maquettes sont produites en code et peuvent être ajustées sans logiciel de modélisation externe. La validation des performances sur casque physique reste à faire.

## Installation en plein écran

Sur le site HTTPS, sélectionner « Installer l’application » dans le menu du navigateur ou « Sur l’écran d’accueil » dans le menu de partage sur iOS. Ouvrir ensuite Entre les lignes depuis son icône. Le manifeste demande le plein écran. Sur les appareils qui ne le prennent pas en charge, le système peut garder sa barre d’état.

Après la première mise en cache, le livre et les liens directs vers les chapitres fonctionnent hors connexion. Le Livre d’or réutilise la dernière réponse valide si elle est disponible. Les salons et le vocal nécessitent une connexion.

Pour tester la PWA en local, lancer `npm run build` puis `npm run preview` et ouvrir l’adresse localhost. Les fichiers d’installation sont générés dans `dist/`. Le fichier autonome à la racine reste indépendant.

Le bouton « Installer » apparaît quand le navigateur propose son dialogue d’installation. L’application vérifie les mises à jour à l’ouverture, au retour au premier plan, à la reconnexion et toutes les 15 minutes en cours de lecture. Une fois la nouvelle version mise en cache et activée, « Recharger » rouvre la page en cours. Fermer la notification permet de poursuivre la lecture sans interrompre une session.
