# Livre d’or, salons et compteur de visites sur alwaysdata

Ce service Node.js 24 utilise `ws` pour les salons temporaires. Il lit les recommandations déjà publiées sur le site de Nicolas. La modération reste sur ce site. Le relais ne se connecte pas à MySQL et ne propose aucune écriture dans le Livre d’or. Sa seule écriture est le compteur de visites décrit ci-dessous.

## Déploiement GitHub Actions

1. Dans alwaysdata, créer un site Node.js 24 avec HTTPS et la commande `node /home/COMPTE/www/entre-les-lignes/api/server.mjs`, en remplaçant `COMPTE` par le nom du compte. Le serveur lit `IP` ou `HOST` et `PORT` fournis par l’hébergeur. Relever l’identifiant numérique du site et activer un accès SSH par mot de passe avec droit d’écriture dans ce dossier.
2. Dans **Settings → Secrets and variables → Actions → Secrets**, créer les secrets de dépôt ci-dessous.
3. Lancer **Actions → Livre d’or sur alwaysdata → Run workflow** sur `main`. Les prochains pushs sur `main` touchant `api/` ou le workflow déclencheront aussi le déploiement.
4. Après le premier déploiement, vérifier `GET /recommendations` et relancer **Portfolio sur GitHub Pages** pour intégrer l’URL publique au site.

| Type | Nom | Valeur |
| --- | --- | --- |
| Secret | `ALWAYSDATA_SSH_PASSWORD` | Mot de passe de l’utilisateur SSH |
| Secret | `ALWAYSDATA_API_KEY` | Jeton du profil alwaysdata autorisé à redémarrer le site |
| Secret | `ALWAYSDATA_ACCOUNT` | Nom du compte, utilisé dans `ssh-COMPTE.alwaysdata.net`, le chemin et l’appel REST |
| Secret | `ALWAYSDATA_SITE_ID` | Identifiant numérique du site Node.js |
| Secret | `VITE_GUESTBOOK_API_URL` | Origine HTTPS du relais, par exemple `https://api.exemple.fr`, sans chemin. Vite rend cette URL publique dans le navigateur. |
| Secret facultatif | `ALWAYSDATA_SSH_USER` | Identifiant SSH si différent du nom du compte |

Après les tests, le workflow prépare la dépendance `ws` sur le runner GitHub, copie le serveur et cette dépendance par SCP, [redémarre le site](https://help.alwaysdata.com/en/docs/development/api/examples/) et contrôle `GET /health`. Le transfert SCP utilise le port 22 et ne vérifie pas l’empreinte du serveur SSH. Un serveur usurpé pourrait donc récupérer le mot de passe.

La variable serveur facultative `RECOMMENDATIONS_URL` remplace la source par défaut `https://nicolaschoquet.fr/api/recommendations/all`. Cette source renvoie toutes les lignes. Elle doit donc contenir uniquement des messages validés. Son exposition publique des adresses e-mail et des identités anonymes demande une correction dans le dépôt d’origine.

Exécuter `npm ci` à la racine pour installer les dépendances des deux applications. Pour tester en local, lancer `npm test` puis `npm start` depuis ce dossier. Dans un second terminal à la racine, lancer `VITE_GUESTBOOK_API_URL=http://127.0.0.1:8787 npm run dev`.

## Compteur de visites

Le site envoie `POST /visits` une fois par session de navigation. Le relais incrémente un total par jour (fuseau Europe/Paris) dans `visits.json`, à côté de `server.mjs` (chemin remplaçable par la variable serveur `VISITS_FILE`). Aucune donnée personnelle n'est stockée : ni adresse IP, ni user-agent, ni cookie, seulement des totaux par jour. Un `POST` sans en-tête `Origin` ni `Referer` est refusé, ce qui écarte les appels directs sans en-tête.

`GET /visits` renvoie sans incrémenter `{total, today, timezone, days: [{date, visits}]}` en JSON public (CORS `*`), par exemple pour un dashboard. Le déploiement copie les fichiers du relais sans nettoyer le dossier : `visits.json` survit donc aux redéploiements. Un fichier absent ou corrompu repart de zéro sans planter le serveur. Le compteur démarre à zéro à sa mise en service, les visites antérieures ne sont pas récupérables.

## Salons temporaires

Le même serveur accepte les connexions WebSocket sur `/rooms`. Le proxy HTTPS doit laisser passer les requêtes de mise à niveau WebSocket. Utiliser un seul processus Node.js pour que tous les participants partagent la même mémoire. Un redémarrage ferme les salons.

Le premier message `create` ou `join` porte le pseudo, l’avatar et éventuellement une miniature JPEG. Le relais génère l’identifiant du client et un code aléatoire de cinq groupes de cinq lettres et chiffres séparés par des tirets. Seuls les membres du même salon reçoivent les profils, les changements de page, les positions et la voix. Le code donne accès au salon à toute personne qui le connaît. Les profils disparaissent à la fermeture de la connexion ou après détection d’une perte de réseau. Le dernier départ libère le salon.

Le micro nécessite HTTPS ou localhost. Une trame de 40 ms contient 640 échantillons PCM 16 bits mono à 16 kHz. Le relais préfixe chaque trame avec l’identifiant du locuteur et l’envoie aux autres membres. Compter environ 32 Ko/s par micro actif pour chaque destinataire. La voix transite par le serveur sans enregistrement. TLS protège le transport, le serveur a accès au contenu.
