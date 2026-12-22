# Envoi de fichiers vers Amazon S3

Ce projet de cours relie un formulaire React à une API Express qui envoie les fichiers vers un espace de stockage S3 et en liste le contenu.

## Ce que j’ai appris

J’ai appris à suivre un fichier depuis le formulaire jusqu’à sa clé dans S3 et à réserver au serveur les identifiants nécessaires à cette opération.

## Parcours d’un fichier

Le [formulaire React](project-cloud/src/UploadForm.jsx) place le fichier dans `FormData`. [L’API Express](mds-project-cloud-nodejs/server.js) le reçoit en mémoire et appelle S3. Elle accepte un fichier de 5 Mio maximum par requête. Le nom du fichier devient sa clé, donc deux envois de même nom peuvent remplacer le même objet.

## Essai local

Utiliser un espace S3 de test dédié et des fichiers fictifs. L’API locale ne comporte pas d’authentification et peut aussi télécharger ou supprimer un objet. Ne pas l’exposer sur Internet.

1. Dans `mds-project-cloud-nodejs/`, copier `.env.example` dans `.env`. Renseigner la région, le nom du bucket et les identifiants de test limités à cet espace.
2. Dans ce même dossier, lancer `npm ci` puis `node server.js`.
3. Dans `project-cloud/`, lancer `npm install` puis `npm run dev` et ouvrir [localhost:5173](http://localhost:5173).

Les opérations utilisent un vrai compte AWS si des identifiants valides sont renseignés.
