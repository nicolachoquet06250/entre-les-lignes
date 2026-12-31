# Livre d’or sur alwaysdata

Ce service Node.js 24 ne nécessite aucune dépendance externe. Il lit les recommandations déjà publiées sur le site de Nicolas. La modération reste sur ce site. Le relais ne se connecte pas à MySQL et ne propose aucune écriture.

1. Copier le répertoire `api/` dans un dossier séparé du site statique, par exemple `/home/COMPTE/guestbook/`.
2. Créer un site Node.js dans alwaysdata et choisir Node 24. Utiliser la commande `node /home/COMPTE/guestbook/server.mjs`. Le serveur lit `IP` ou `HOST` et `PORT` fournis par l’hébergeur.
3. Activer HTTPS et vérifier `GET /health` puis `GET /recommendations`. Seuls l’identifiant, le message, la signature publique et le poste avec l’entreprise peuvent sortir du relais. Une recommandation anonyme ne contient ni poste ni entreprise.
4. Dans les variables Actions du dépôt du portfolio, définir `VITE_GUESTBOOK_API_URL` avec l’origine HTTPS du relais, sans le chemin `/recommendations`. Relancer le déploiement Pages.

La variable serveur facultative `RECOMMENDATIONS_URL` remplace la source par défaut `https://nicolaschoquet.fr/api/recommendations/all`. Cette source renvoie toutes les lignes. Elle doit donc contenir uniquement des messages validés. Son exposition publique des adresses e-mail et des identités anonymes demande une correction dans le dépôt d’origine.

Pour tester en local, lancer `npm test` puis `npm start` depuis ce dossier. Dans un second terminal à la racine, lancer `VITE_GUESTBOOK_API_URL=http://127.0.0.1:8787 npm run dev`.
