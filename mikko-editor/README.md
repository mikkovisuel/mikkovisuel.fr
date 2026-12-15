# MIKKO EDITOR

Éditeur d'images du back-office (`/admin/editeur`) : calques, textes, objets
dynamiques, PSD, export JPEG / PNG / WebP / PSD, déclinaisons de formats.
JavaScript pur, sans dépendance à React ni à Next.js, assemblé en une page.

| Fichier | Rôle |
|---|---|
| `src/shell.html` | Structure et styles |
| `src/engine.js` | Calques, fusion, masques, effets, réglages, filtres |
| `src/psd.js` | Lecture et écriture PSD (bibliothèque ag-psd, MIT) |
| `src/smart.js` | Textes vivants, objets dynamiques, PDF / Illustrator (pdf.js, Apache 2.0) |
| `src/fonts.js` | Bibliothèque de polices |
| `src/drive.js` | Google Drive |
| `src/app-etat.js` | État, historique, affichage, sauvegarde locale, peinture |
| `src/app-outils.js` | Outils, pointeur, opérations, fichiers |
| `src/app-panneaux.js` | Panneaux, menus, exports, clavier, démarrage |

Après une modification : `npm run build:editeur`, puis versionner
`dist/editeur.html` avec les sources. C'est ce fichier que sert
`src/app/admin/editeur/route.ts`.

Le travail en cours est gardé dans le navigateur (IndexedDB), pas sur le
serveur.
