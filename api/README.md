# Livre d’or sur alwaysdata

Ce service Node.js 24 ne nécessite aucune dépendance externe. Il lit les recommandations déjà publiées sur le site de Nicolas. La modération reste sur ce site. Le relais ne se connecte pas à MySQL et ne propose aucune écriture.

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

Après les tests, le workflow copie uniquement `package.json` et `server.mjs` par SCP, [redémarre le site](https://help.alwaysdata.com/en/docs/development/api/examples/) et contrôle `GET /health`. Le transfert SCP utilise le port 22 et ne vérifie pas l’empreinte du serveur SSH. Un serveur usurpé pourrait donc récupérer le mot de passe.

La variable serveur facultative `RECOMMENDATIONS_URL` remplace la source par défaut `https://nicolaschoquet.fr/api/recommendations/all`. Cette source renvoie toutes les lignes. Elle doit donc contenir uniquement des messages validés. Son exposition publique des adresses e-mail et des identités anonymes demande une correction dans le dépôt d’origine.

Pour tester en local, lancer `npm test` puis `npm start` depuis ce dossier. Dans un second terminal à la racine, lancer `VITE_GUESTBOOK_API_URL=http://127.0.0.1:8787 npm run dev`.
