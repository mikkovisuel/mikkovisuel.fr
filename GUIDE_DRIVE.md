# Guide — connecter Google Drive à MIKKO EDITOR

MIKKO EDITOR (`/admin/editeur`) peut ouvrir un fichier de Google Drive et y
ranger les exports. La connexion réutilise l'application Google déjà créée
pour la boîte mail (voir `GUIDE_GMAIL.md`) : mêmes identifiants, même adresse
de retour. Il reste une seule chose à faire, une seule fois.

## 1. Activer l'API Google Drive

1. Va sur [console.cloud.google.com](https://console.cloud.google.com/) avec
   `mikko.visuel@gmail.com`, et choisis le projet créé pour Gmail.
2. Menu ☰ → **« API et services »** → **« Bibliothèque »**.
3. Cherche **« Google Drive API »**, ouvre-la, clique sur **« Activer »**.

## 2. Connecter ton compte

1. Ouvre **MIKKO EDITOR** → **Fichier** → **Ouvrir depuis Google Drive…** →
   **Connecter Google Drive**.
2. Google affiche un avertissement « application non validée » : c'est ton
   application, en mode test. Clique sur **« Continuer »**.
3. **Coche l'accès à Google Drive**, puis valide.

Si le compte à connecter n'est pas `mikko.visuel@gmail.com`, ajoute-le d'abord
aux « Utilisateurs test » (Google Auth Platform → Audience).

## Si l'éditeur redemande la connexion chaque semaine

C'est une règle de Google : tant que l'application est au statut « Testing »,
une autorisation expire au bout de 7 jours. L'éditeur repropose alors
« Connecter Google Drive », un clic suffit et aucun fichier n'est perdu.
(`GUIDE_GMAIL.md` dit l'inverse sur ce point ; la documentation de Google fait
foi : support.google.com/cloud/answer/15549945.) Les statuts « In production »
et « Personal » n'ont pas cette limite ; à voir dans Google Auth Platform →
Audience.

## Ce que le site peut faire

- Lire les fichiers et dossiers du Drive, y compris partagés.
- Créer des fichiers et des dossiers là où tu le demandes.
- Remplacer un fichier du même nom, seulement si tu coches « Remplacer » :
  Drive garde l'ancienne version dans son historique.
- **Jamais supprimer** : aucun code du site ne le fait.

Le jeton est chiffré en base (`ENCRYPTION_KEY`) et séparé de celui de Gmail.
« Déconnecter », en bas de la fenêtre Drive, l'efface du site. Pour retirer
aussi l'autorisation chez Google : myaccount.google.com → Sécurité →
Connexions à des applications tierces.
