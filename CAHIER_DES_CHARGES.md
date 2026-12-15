# Cahier des charges — Site Mikko Visuel

> Document vivant. Il reflète le cahier des charges d'origine (Google Drive,
> `Cahier des charges Mikko Visuel.docx`) **et** toutes les modifications
> demandées à Claude Code au fil du projet. Il est mis à jour systématiquement
> à chaque nouvelle demande de fonctionnalité ou changement de scope, pour
> rester la référence unique de ce qui a été décidé.

## Contexte

Mikko Visuel est un graphiste freelance (micro-entreprise). Le site combine
trois volets, par ordre de priorité :

1. **Portfolio public** — vitrine du travail, organisée en 5 piliers.
2. **Espace client** (module le plus important du projet) — validation des
   BAT, suivi, livrables, documents administratifs, paiement.
3. **Backend interne** de gestion clients/tâches/documents, sans dépendance
   tierce (explicitement pas de Notion — base de données native).

Le site est 100% en français, entièrement responsive, avec une direction
artistique premium (pas de template générique).

## Direction artistique (Figma "Mikko Visuel 2026", planche "DA")

Depuis le 2026-07-14, la DA officielle du client (récupérée depuis Figma) est
appliquée à l'ensemble du site :

- **Logo** : personnage illustré façon sticker + lettering manuscrit "Mikko
  Visuel" (remplace l'ancien wordmark texte seul), assets dans `public/brand/`.
- **Palette** : accent principal citron `#dded2e` (fixe, même valeur en clair
  et sombre). Orange `#f18a2f`, violet `#84239f`, bleu-sarcelle `#1e8993` en
  touches décoratives ponctuelles uniquement (pas de mapping par pilier).
- **Typographie** : Clash Display (Fontshare, auto-hébergée) pour les titres,
  Manrope conservée pour le corps de texte.
- **Favicon** : tête du personnage seule.
- Les badges/stickers manuscrits par activité vus sur la planche DA
  ("Flyers Club", "Photos Club", etc.) ne sont pas repris pour l'instant —
  piste future si le client le souhaite.
- Icône calendrier des champs de date en citron (2026-07-16) : l'icône native
  du sélecteur de date (`<input type="date">`, ex. "Date de l'évènement" /
  "Échéance") était grise par défaut ; recolorée en citron (accent DA) via
  `::-webkit-calendar-picker-indicator` dans `globals.css`. Chromium
  uniquement (pas d'équivalent Firefox pour ce pseudo-élément).
- Contrôle d'upload de fichiers explicite (2026-07-16) : le champ natif
  `<input type="file">` (bouton minimal + texte "aucun fichier choisi" peu
  visible) remplacé partout par un composant partagé `FilePicker` — bouton
  "Choisir un fichier(s)" avec icône, et fichiers sélectionnés listés en
  chips (nom, taille, retrait avant envoi) plutôt que la mention native peu
  visible. Deux options maquettées et proposées (zone glisser-déposer vs
  bouton compact + liste) ; la seconde a été retenue pour rester compacte
  dans les formulaires existants. Appliqué aux 5 endroits où l'admin/le
  client dépose des fichiers : livrables de tâche, documents administratifs,
  médias et couverture de pilier du portfolio, pièces jointes du client sur
  "Nouvelle demande".

## 1. Portfolio public

- 5 piliers : **Flyers Club, Motion Design, Direction Artistique, Photos
  Club, Vidéo Aftermovies**.
- Administrable depuis le backend, sans toucher au code : ajout/suppression
  de piliers, ajout/suppression/réorganisation de galeries par pilier et de
  photos/vidéos au sein d'une galerie (voir "Portfolio en galeries"
  ci-dessous).
- Page d'accueil : grille bento (5 tuiles) qui bascule en grille simple si le
  nombre de piliers est différent de 5.
- **Portfolio en galeries** (2026-08-16, refonte façon Adobe Portfolio) : un
  pilier contenait jusqu'ici des photos/vidéos posées à plat, sans texte de
  présentation. Restructuré en `Pilier → Galeries → Médias` : chaque galerie
  est un projet avec un titre, un texte facultatif avant ses médias et un
  texte facultatif après (indépendants l'un de l'autre), et ses propres
  photos/vidéos réordonnables (boutons monter/descendre, même principe que
  l'ancien réordonnancement). La page d'un pilier liste désormais ses
  galeries comme des cartes (vignette = premier média de la galerie, pas de
  couverture à uploader séparément) ; cliquer une galerie ouvre sa page
  dédiée (texte avant → médias → texte après, médias en 2 colonnes à partir
  de `sm` depuis le 2026-08-22, voir plus bas). L'ancien filtre
  **Tous / Photos / Vidéos** de la page pilier a été retiré : une galerie
  étant déjà un ensemble curaté, ce filtre par type n'avait plus vraiment de
  sens à ce niveau. Migration des données : les photos/vidéos déjà en ligne
  dans chaque pilier ont été regroupées automatiquement dans une galerie
  "Galerie" par défaut (aucune perte), à réorganiser ensuite à la main par
  l'admin en plusieurs galeries si besoin — choix explicite du client plutôt
  qu'une galerie par média existant.
- **Formats des médias uploadés** (précisé le 2026-07-14) :
  - Photos : format **3:4** ou **9:16**, au choix de l'admin à l'ajout.
  - Vidéos : toujours au format **9:16** (imposé automatiquement, pas de
    choix côté formulaire).
  - Chaque média de la page d'une galerie épouse son propre format (une
    galerie peut mélanger des médias 3:4 et 9:16).
- **Galerie publique en 2 colonnes, 2026-08-22** : les médias d'une galerie
  s'affichent désormais sur 2 colonnes à partir de `sm` (≥640px), en une
  seule colonne en dessous. Implémenté en colonnes CSS (`columns-2`,
  `break-inside-avoid`) plutôt qu'une grille : chaque média garde son propre
  format (3:4 ou 9:16, voir ci-dessus), une grille classique aurait laissé
  des trous béants dès que deux médias voisins n'ont pas la même hauteur —
  les colonnes CSS empilent chaque média à la suite dans sa colonne,
  indépendamment des autres, façon mur de photos. Conteneur de la page
  élargi (`max-w-3xl` → `max-w-5xl`) pour donner de la place aux deux
  colonnes, texte avant/après gardé lisible via `max-w-[65ch]`.
- Visuels du Hero administrables (2026-07-16) : les deux photos sous le
  bouton "Voir le travail" (composant `HeroVisual`) étaient codées en dur
  (placeholders Picsum) — corrigé sur le même principe que les couvertures
  de pilier (nouveau modèle singleton `HomepageHero`, upload via
  `/admin/portfolio`, section "Page d'accueil" en tête de page). Tant
  qu'aucune image n'est uploadée pour un emplacement, le placeholder Picsum
  d'origine reste affiché (dégradation propre, pas de page cassée). Tailles
  conseillées : image principale 1200×900 px (ratio 4:3), image de détail
  600×800 px (ratio 3:4) — voir aussi le récapitulatif complet des visuels
  de la page d'accueil communiqué au client le 2026-07-16.
- Textes de l'accueil administrables (2026-07-17) : le titre/sous-titre/
  texte du bouton du Hero, ainsi que le titre/sous-titre de la section
  portfolio, étaient codés en dur. Même principe que les visuels
  ci-dessus : nouveau modèle singleton `HomepageContent`, formulaire dans
  `/admin/portfolio` sous "Textes de l'accueil". Un champ laissé vide
  restaure le texte par défaut d'origine (pas de page cassée). Les titres/
  descriptions de chaque pilier restaient déjà modifiables (voir plus haut) —
  ce point ne couvrait que les deux blocs de titre de la page d'accueil.
- Entrée en rotation 3D + balancement perpétuel des visuels du Hero
  (2026-07-17) : les deux images sous le bouton "Voir le travail"
  (`HeroVisual`) jouaient un simple fondu + glissement vertical à
  l'affichage — remplacé par une entrée en rotation 3D (`rotateY` + léger
  zoom, via Motion), chaque image pivotant depuis un angle opposé à
  l'autre (effet miroir) jusqu'à se stabiliser bien en face. Une fois
  l'entrée terminée, un léger balancement perpétuel prend le relais
  (rotation 2D en boucle, amplitude ~2-2,5°, durées légèrement différentes
  entre les deux images pour ne pas être parfaitement synchronisées) — via
  des transitions par-propriété Motion (`rotateY`/zoom en une fois,
  `rotate` en boucle infinie décalée). Entièrement désactivé si
  l'utilisateur préfère moins d'animations (`useReducedMotion`, déjà en
  place).
- Aperçus vidéo autoplay + limite de taille retirée (2026-07-17) : sur la
  page de détail d'un pilier (`/portfolio/[slug]`), les vidéos uploadées ne
  se lançaient pas automatiquement (attribut `muted` manquant, bloqué par
  les navigateurs). Corrigé avec un nouveau composant `PortfolioVideo`
  (muet, en boucle, `playsInline`) piloté par IntersectionObserver pour ne
  jouer que les vidéos réellement visibles à l'écran. Limite de 50 Mo par
  vidéo (`src/lib/actions/portfolio.ts`) supprimée à la demande du client
  (voir plus bas pour la suite : ce point a été révisé le jour même après un
  incident en production) ; format QuickTime (`.mov`) ajouté aux formats
  vidéo acceptés en plus de MP4/WebM, pour corriger un rejet d'upload
  signalé sur le pilier Vidéo Aftermovies.
- Signalement (2026-07-17, en production) : après le correctif ci-dessus,
  une vidéo réellement uploadée par le client sur le pilier Motion Design
  affichait toujours une icône de lecture barrée sur mobile (Safari iOS) —
  cause distincte du problème `muted` déjà corrigé. `/api/portfolio-media/
  items/[itemId]` chargeait le fichier entier en mémoire et ne répondait
  jamais aux requêtes `Range` ; or Safari mobile refuse purement et
  simplement de lire une vidéo si le serveur ne répond pas en `206 Partial
  Content` à ce type de requête (contrairement aux navigateurs desktop, plus
  tolérants). Corrigé en alignant cette route sur `/api/fichiers/
  livrables/[id]` (déjà réparée le 2026-07-16 pour la même raison) :
  streaming + support `Range`. Nouveau champ `sizeBytes` sur
  `PortfolioMediaItem` (absent à la création du modèle), renseigné pour les
  nouveaux envois et rétro-rempli automatiquement à la première requête pour
  les médias déjà en ligne (dont la vidéo signalée), sans ré-upload
  nécessaire côté client.
- Signalement (2026-07-17, en production) : tentative d'upload d'une vidéo
  sur le pilier Vidéo Aftermovies renvoyant "This page couldn't load"
  (erreur générique navigateur). Diagnostiqué via les logs serveur
  (`scalingo logs`) : le conteneur de production a été tué par manque de
  mémoire (`Killed`, redémarrage automatique) au moment de l'upload.
  Cause : l'upload charge actuellement le fichier entier en mémoire (pas de
  streaming), et la suppression de la limite de 50 Mo plus tôt dans la
  journée a supprimé le seul garde-fou empêchant ça sur un conteneur
  d'environ 1 Go de RAM. Le client a choisi, parmi 3 options proposées
  (upload en streaming, conteneur plus gros, plafond recalibré), de
  réintroduire un plafond, plus généreux qu'avant : **200 Mo maximum par
  vidéo** (`MAX_VIDEO_SIZE` dans `src/lib/actions/portfolio.ts`). Le passage
  en upload streaming (vraiment "sans limite", sans risque mémoire) reste
  une amélioration possible plus tard si le besoin de vidéos plus lourdes se
  confirme — voir "Points encore ouverts".

## 2. Espace client

- Accès sécurisé par compte (email + mot de passe), un compte par client.
- 7 onglets (2026-07-16 : ajout d'**Accueil** en tête ; 2026-07-17 : ajout de
  **Calendrier** et **Suggestion**, voir plus bas) :
  **Accueil / À valider / Suivi / Calendrier / Livrables / Administratif /
  Suggestion**.
- Cycle de statut d'une tâche (confirmé par le client le 2026-07-13, "Non
  commencé" ajouté le 2026-07-21 sur demande explicite du client — voir
  section "Backend interne") :
  `Nouveau → Non commencé → En cours → À valider → BAT validé / À modifier → Terminé`
- Workflow de validation/refus des BAT par le client, et par l'admin en son
  nom depuis l'admin (ajouté le 2026-07-21 — voir section "Backend interne").
- Paiement en ligne (Stripe Checkout), montants en EUR.
- Préférence de thème clair/sombre par compte, mémorisée.
- Notifications email aux étapes clés (dégradé proprement en log console si
  pas de clé Resend configurée). **Resend branché et domaine `mikkovisuel.fr`
  vérifié le 2026-07-17** (compte créé par le client, domaine vérifié via 4
  enregistrements DNS ajoutés dans la zone OVH — DKIM, MX + TXT SPF sur le
  sous-domaine `send`, DMARC — sans toucher aux enregistrements MX existants
  sur `@`, qui restent la messagerie OVH du client). `RESEND_API_KEY`
  configurée sur Scalingo. Testé de bout en bout avec un vrai envoi depuis
  le formulaire de contact public, reçu avec succès. Les emails transitent
  désormais réellement, ce n'est plus juste un log console.
- Upload des livrables (ajusté le 2026-07-14) : plusieurs fichiers à la fois,
  jusqu'à 500 Mo par fichier (au lieu de 1 fichier / 20 Mo). Les documents
  administratifs (devis/contrat/facture) restent à 20 Mo, toujours 1 fichier
  à la fois — ce sont de simples PDF, pas de gros fichiers de livraison.
- Statut de paiement d'un document modifiable manuellement par l'admin
  (ajouté le 2026-07-14) : bouton "Marquer comme payée"/"impayée" sur
  `/admin/documents`, pour les paiements reçus hors Stripe (virement,
  chèque, espèces...) ou pour corriger une erreur.
- Indicateur visuel payé/en attente (2026-08-16) : le statut de paiement
  n'était qu'une mention texte discrète — remplacé par une pastille colorée
  (verte "Payée" / rouge "En attente"), sur `/admin/documents`, la fiche
  client, l'espace client ("Administratif") et les paiements sans facture.
- Paiements sans facture rattachés aux Finances (2026-08-16) : le suivi
  "Paiements sans facture" (`PaymentRecord`, voir Backend interne) n'avait
  jusqu'ici aucune date et n'apparaissait jamais dans la page `/admin/
  finances` (seules les factures y comptaient). Nouveau champ `date`
  (éditable, mois affecté), et ces montants s'ajoutent désormais au
  Facturé/Encaissé, au graphique mensuel et au tableau par client de
  Finances, avec les mêmes filtres client/année/mois que les factures.
- Gestion des documents enrichie (2026-07-14) : documents visibles aussi
  sur la fiche de chaque client (pas seulement dans la liste globale) ;
  filtres par client/type/statut sur `/admin/documents` ; échéance
  optionnelle sur un document et bouton "Envoyer une relance" (email
  manuel, pas de relance automatique — pas d'infra de tâche planifiée dans
  ce projet) ; tag "En retard" si échéance dépassée et toujours impayé.
- Gestion des tâches enrichie (2026-07-14) : échéance de livraison
  distincte de la date de l'évènement, avec tag "En retard" (échéance
  dépassée et statut différent de "Terminé") ; filtres client/statut et tri
  par date d'évènement la plus proche sur `/admin/taches` ; page de
  modification d'une tâche existante (`/admin/taches/[taskId]` — titre,
  description, date de l'évènement, échéance, types, formats).
- Vues de gestion des tâches façon Notion (2026-07-14) : `/admin/taches`
  propose désormais plusieurs vues (onglets `Liste` / `Kanban` / `Calendrier` /
  `Par client`, + `Archivées` depuis l'ajout de l'archivage — voir plus bas),
  inspirées de la façon dont le client pilote sa production dans sa
  base Notion "TASKS" personnelle. Le Kanban permet de glisser-déposer une
  tâche d'une colonne de statut à l'autre (ou de changer le statut via le
  menu déroulant existant). Le Calendrier affiche les tâches par échéance,
  avec une section "Sans échéance" pour ne pas en perdre. Décision explicite
  de ne **pas** rouvrir à cette occasion le cycle des 6 statuts verrouillé le
  2026-07-13, ni d'ajouter un champ "Personne assignée" (un seul compte admin
  existe). Toujours sans pont API vers Notion — base de données native
  inchangée, seules les vues s'en inspirent.
- **Pense-bête** (2026-08-27, "une petite liste de tâches qui ne sont
  reliées à rien, à la Google Tasks") : bloc affiché en haut de
  `/admin/taches`, au-dessus des 4 vues (Liste/Kanban/Calendrier/
  Archivées) donc toujours visible quelle que soit la vue active. Sans
  rapport avec le modèle `Task` — nouveau modèle dédié `ScratchpadItem`.
  Quatre points confirmés avant de coder : **une seule liste partagée**
  entre tous les comptes admin (pas de liste privée par compte, même si
  les rôles multi-admin existent depuis le 2026-07-29) ; **une seule liste**
  (pas de listes multiples nommées comme dans Google Tasks) ; **cocher un
  item le supprime immédiatement** (pas de section "Terminé" repliable
  comme sur les tâches — volontairement jetable) ; ajout en tête de liste
  (le plus récent en premier, comme Google Tasks). Voir section "Backend
  interne" pour le détail technique.
- Vue `Liste` en tableau compact (2026-07-14) : les cartes empilées ont été
  remplacées par un vrai tableau à colonnes (Évènement / Échéance / Client /
  Tâche / Type / Formats / Statut / Modifier — Type et Formats séparés, dates
  en premières colonnes) pour scanner beaucoup de tâches d'un coup d'œil.
  Dates au format court (16/07/2026). Colonnes Évènement/Échéance/Client/
  Tâche/Statut triables en cliquant l'en-tête (bascule croissant/décroissant).
  Les vues Kanban/Calendrier/Par client et la liste des tâches sur la fiche
  client gardent l'affichage en cartes, plus adapté à ces contextes.
- Tâches "Terminées" isolées + couleur du statut (2026-07-17) : sur la vue
  `Liste`, les tâches "Terminé" étaient mélangées avec les tâches actives —
  désormais séparées en deux tableaux, les tâches actives en premier et les
  tâches terminées regroupées en dessous sous un intitulé "Terminées (n)"
  (n'affiché que s'il y en a). Couleur du statut "Terminé" changée de
  violet à vert (`emerald`, la seule teinte verte de la palette figée —
  déjà utilisée par "BAT validé"). Changement de couleur propagé via le
  script de seed (idempotent, `prisma/seed.ts`), pas une migration de
  schéma.
- Résumé d'activité + création rapide (2026-07-14) : le tableau de bord
  (`/admin`) affiche désormais, sous le total de tâches, le nombre en retard
  (lien vers la liste triée par échéance) et le nombre "à valider" (lien
  filtré) quand ils sont non nuls. Bouton "Nouvelle tâche" ajouté sur
  `/admin/taches`, ouvrant `/admin/taches/nouveau` avec un sélecteur de
  client — jusqu'ici la création ne se faisait que depuis la fiche client.
- Suppression de livrables + archivage/suppression de tâche (2026-07-14),
  pour limiter le stockage en ligne et gérer les tâches abandonnées par un
  client : bouton "×" par livrable (efface le fichier du stockage, pas
  seulement la ligne en base). Sur la page d'une tâche
  (`/admin/taches/[taskId]`), boutons "Archiver"/"Désarchiver" (nouveau champ
  `archivedAt`, séparé du cycle de statut — pas de 7ᵉ statut "Abandonné" pour
  ne pas rouvrir la décision du 2026-07-13) et "Supprimer définitivement"
  (efface aussi les livrables du stockage). Une tâche archivée disparaît de
  toutes les vues actives (`/admin/taches`, fiche client, espace client) et
  n'apparaît que dans le nouvel onglet `Archivées` ; l'export CSV des tâches
  garde tout, avec une colonne "archivee".
- Livrables consolidés sur la page de la tâche (2026-07-15) : l'ajout/
  suppression de livrables, auparavant uniquement sur la fiche client, se
  fait désormais depuis `/admin/taches/[taskId]` (un seul endroit pour gérer
  une tâche : champs, archivage, livrables).
- Rappel d'échéance pour une tâche en retard (2026-07-15) : lien "Rappel" sur
  la vue `Liste` (à côté du tag "en retard"), symétrique du bouton "Envoyer
  une relance" des documents impayés — email manuel au client, nouveau champ
  `lastReminderAt`, toujours pas de tâche planifiée dans ce projet.
- Recherche + filtres Type/Format sur la vue `Liste` (2026-07-15) : champ
  "Rechercher" (titre) et sélecteurs Type/Format, en plus des filtres Client/
  Statut existants. Scope volontairement limité à la vue `Liste`.
- Aperçu visuel des livrables + pièces jointes du client (2026-07-15) :
  auparavant le client validait/refusait un BAT ("À valider") sans jamais
  voir le fichier proposé — l'onglet n'affichait aucun livrable. Corrigé :
  les livrables déjà déposés s'affichent désormais sur "À valider" comme sur
  "Livrables", avec vignette pour les images (composant `FileGrid` partagé,
  téléchargement en `inline` pour les images côté API plutôt que forcé en
  téléchargement). Le client peut aussi joindre des fichiers de référence
  (moodboard, logo...) en soumettant "Nouvelle demande" — nouveau modèle
  `Attachment`, distinct de `Deliverable` pour ne pas mélanger les
  références du client avec le travail livré par Mikko ; visibles et
  supprimables côté admin sur `/admin/taches/[taskId]`, section "Pièces
  jointes du client". Un pop-up de confirmation ("Merci, votre demande a été
  prise en compte.") s'affiche après l'envoi d'une nouvelle demande.
- Aperçus enrichis dans `FileGrid` (2026-07-16), sur les 3 emplacements qui
  l'utilisent (`/espace-client/livrables`, `/espace-client/a-valider`,
  `/admin/taches/[taskId]`) : taille et date affichées sous chaque fichier
  (`sizeBytes`/`uploadedAt`, déjà en base) ; icône différenciée par type
  (PDF, vidéo, zip) au lieu de l'icône générique unique ; aperçu en lightbox
  au clic (image en grand, PDF dans le lecteur natif du navigateur, vidéo
  lue directement) plutôt qu'ouverture d'onglet ou téléchargement forcé ;
  vignette vidéo (première frame, via fragment `#t=0.1`, sans génération
  serveur) avec pastille de lecture. Prérequis technique : la route de
  téléchargement des livrables (`/api/fichiers/livrables/[id]`) supporte
  désormais les requêtes `Range` et sert les fichiers en flux plutôt qu'en
  mémoire, pour permettre la lecture/défilement de vidéos jusqu'à 500 Mo
  sans tout charger d'un coup.
- Suggestions expérience client (2026-07-16, les 4 retenues) : jusqu'ici le
  client atterrissait directement sur l'onglet "À valider" sans vue
  d'ensemble, et la nav n'indiquait ni l'onglet actif ni ce qui nécessitait
  une action.
  - **Page d'accueil** (`/espace-client`, nouvelle redirection après
    connexion) : 3 cartes résumé (tâches à valider, prochaine échéance,
    montant impayé) + liste des tâches actives (hors "Terminé"/archivées)
    avec leur timeline de statut.
  - **Compteurs sur les onglets** : badge citron sur "À valider" (nombre de
    tâches en attente) et "Administratif" (nombre de documents impayés),
    masqué à zéro.
  - **Onglet actif surligné** dans la nav (`ClientNavTabs`, via
    `usePathname`) — absent jusqu'ici.
  - **Timeline de statut visuelle** (`TaskStatusTimeline`) remplaçant le
    badge coloré plat sur "Suivi" et la page d'accueil : les 6 statuts
    verrouillés se replient sur 4 étapes (Nouveau / En cours / À valider /
    Terminé), "BAT validé" et "À modifier" étant deux issues de l'étape "À
    valider" (validée vs à corriger — ce dernier cas affiché en rouge avec
    le motif de refus, sans réouvrir le cycle de statut verrouillé le
    2026-07-13).
- Correctif upload de livrables volumineux (2026-07-16) : l'upload de
  fichiers de plus de 10 Mo (vidéos notamment) échouait ("Unexpected end of
  form") malgré la limite de 500 Mo déjà configurée pour les Server Actions
  (`bodySizeLimit`). Cause distincte : `src/proxy.ts`, qui intercepte toutes
  les requêtes `/admin/*` et `/espace-client/*`, bufferise le corps de la
  requête à 10 Mo par défaut dans cette version de Next.js
  (`proxyClientMaxBodySize`), indépendamment de la limite des Server
  Actions — le fichier était tronqué avant même d'atteindre l'action
  d'upload. Corrigé en alignant `proxyClientMaxBodySize` sur `bodySizeLimit`
  (2 Go) dans `next.config.ts`. Vérifié avec un upload réel de 15 Mo.
- Signalement (2026-07-17) : une cliente (La Mescla) a tenté de joindre 10
  photos en pièces jointes à une "Nouvelle demande" — échec avec une erreur
  générique navigateur ("This page couldn't load"), sans crash du conteneur
  cette fois (contrairement à l'incident vidéo du même jour — voir
  "Portfolio public" — aucun événement de crash correspondant dans les logs
  Scalingo). Cause la plus probable : les fichiers étaient envoyés au
  stockage S3 un par un, en série ; avec 10 fichiers, le temps de traitement
  cumulé peut dépasser le délai d'attente du routeur avant que la réponse ne
  revienne au navigateur. Corrigé en traitant les fichiers en parallèle
  (`Promise.all` au lieu d'une boucle séquentielle) sur les trois parcours
  d'upload multi-fichiers : pièces jointes côté client (`createTaskByClient`),
  livrables et pièces jointes côté admin (`uploadDeliverable`/
  `uploadAttachment`). Réduit le temps de réponse total sans changer la
  mémoire utilisée par requête.
- Formulaire de contact public branché sur un vrai envoi d'email
  (2026-07-17) : `ContactSection` simulait l'envoi (attente factice, aucun
  email réel) — corrigé avec une Server Action (`submitContactForm`) qui
  envoie le message à l'adresse admin courante (compte `Admin` en base,
  `mikko.visuel@gmail.com` actuellement).
- Calendrier admin basé sur la date de l'évènement (2026-07-17) : la vue
  `Calendrier` de `/admin/taches` groupait les tâches par échéance de
  livraison interne, pas par date d'évènement client — corrigé
  (`groupTasksByEventDate`), avec le statut de la tâche affiché en plus du
  titre sur chaque case du calendrier (pas seulement la pastille de
  couleur).
- Section "Suggestion" côté espace client (2026-07-17) : nouvel onglet
  (`/espace-client/suggestion`) avec un simple message texte envoyé par
  email à l'admin, pour du feedback sur l'expérience utilisateur de
  l'espace client.
- Fil de commentaires par tâche (2026-07-17) : nouveau modèle
  `TaskComment` (auteur, nom, date, message), affiché et alimentable à la
  fois sur la fiche tâche admin (`/admin/taches/[taskId]`) et sur une
  nouvelle page de détail tâche côté client
  (`/espace-client/taches/[taskId]`, accessible depuis "Suivi" et "À
  valider"). Permet de discuter d'une tâche sans passer par email.
- Vue calendrier côté espace client (2026-07-17) : `TaskCalendarView`
  (jusqu'ici réservé à `/admin/taches`) généralisé avec des props
  `basePath`/`taskBasePath`, et réutilisé sur une nouvelle page
  `/espace-client/calendrier` — mêmes demandes classées par date
  d'événement, avec titre et statut, mais scopées au client connecté (pas
  de filtre client/statut, inutile ici) et pointant vers les fiches tâche
  de l'espace client plutôt que celles de l'admin.
- Application installable (PWA) pour accéder à l'espace client (2026-07-18) :
  nouvelle section "Votre espace client, comme une application" sur la page
  d'accueil, entre "Contact" et "Conditions" (lien "Application" ajouté à la
  navigation du header et du footer, en plus de l'ancrage direct). Manifest
  web (`app/manifest.ts`) avec icônes générées depuis le personnage du logo
  (fond citron `#dded2e`, icônes 192/512 + variante "maskable" pour Android,
  icône 180×180 pour iOS), et service worker minimal (`public/sw.js`, sans
  cache — l'espace client change en permanence, la mise en cache aurait
  affiché des données périmées) uniquement pour satisfaire le critère
  d'installabilité de Chrome/Android. `start_url` pointe vers
  `/espace-client` : une fois l'app installée et lancée, le client atterrit
  directement sur son espace (redirigé vers la connexion s'il n'est pas déjà
  identifié). Composant `InstallPwaCta` adapté à la plateforme : bouton
  d'installation natif quand le navigateur le permet (Android/Chrome/
  desktop), instructions manuelles "Partager → Sur l'écran d'accueil" sur
  iOS/Safari (Apple ne propose pas d'invite d'installation automatique),
  message générique de repli sur les autres navigateurs, et détection d'une
  app déjà installée pour ne pas répéter l'invite.
- Email de confirmation à la validation d'un BAT (2026-07-17) :
  `validateTask` n'envoyait jusqu'ici aucun email (seul le refus en
  envoyait un). Corrigé : à la validation, un email "Validation du BAT
  faite !" part à la fois vers l'admin et vers le compte client qui a
  validé, avec récapitulatif de la tâche, noms des livrables validés, date
  et nom de l'utilisateur.
- Icônes pièce jointe/livrable dans les vues résumées (2026-07-20) : le
  tableau de bord (`/espace-client`) et "Suivi" affichaient une tâche sans
  indiquer si des fichiers y étaient déjà attachés — nouveau composant
  partagé `AttachmentBadge` (pastille trombone/livrable + compteur),
  affiché à côté du titre partout où une tâche est résumée sans lister ses
  fichiers.
- Date d'évènement + tri sur l'onglet Livrables (2026-07-20) : chaque tâche
  affiche désormais sa date d'évènement avant le titre, et un contrôle "Trier
  par : Date d'évènement / Date d'ajout" (croissant/décroissant) a été ajouté
  en haut de `/espace-client/livrables`.
- Espace client de démonstration public (2026-07-20), pour que les
  prospects visualisent leur futur espace avant de signer : bouton "Voir
  l'espace client de démo" sur `/espace-client/connexion`, sans connexion
  requise. Nouveau champ `Client.isDemo` (client factice seedé avec des
  tâches d'exemple à différents stades). Espace strictement **en lecture
  seule** (décision explicite) : bandeau permanent + boutons d'action
  masqués/désactivés côté interface, et surtout verrou côté serveur
  (`assertNotDemo`, dans `src/lib/dal.ts`) sur chaque action d'écriture
  côté client (nouvelle demande, suggestion, validation/refus de BAT,
  commentaires, changement de mot de passe, paiement Stripe) — nécessaire
  car l'espace est accessible publiquement sans authentification, masquer
  les boutons ne suffit pas.
- Filigrane automatique sur les BAT (2026-07-20) : les livrables sont
  désormais typés `kind` = "BAT à valider" ou "livrable final" au moment de
  l'upload (choix admin sur la fiche tâche). Les BAT vus par le client
  (route `/api/fichiers/livrables/[id]`) sont filigranés à la volée (logo
  Mikko Visuel en tuile répétée, 10 % d'opacité, via `sharp`) — le fichier
  original en stockage n'est jamais modifié, et l'admin voit toujours
  l'original sans filigrane. Réglable (activé par défaut) depuis
  `/admin/reglages` — voir section "Backend interne".
- Pop-up d'annonce admin → tous les espaces clients (2026-07-20) : nouveau
  réglage (case à cocher + texte libre) sur `/admin/reglages`, affiché en
  modale à la connexion sur tous les comptes client (le client de
  démonstration y compris, pratique pour prévisualiser le rendu avant
  diffusion). Un message donné ne s'affiche qu'une fois par onglet
  (mémorisé en `sessionStorage`, pas de nouvelle table de suivi de lecture
  — un nouveau texte réapparaît même si le précédent avait été fermé).
- Motif de refus effacé (avec historique) à la validation du BAT
  (2026-07-20) : jusqu'ici `Task.refusalReason` restait affiché en rouge
  même après validation d'un BAT précédemment refusé. Corrigé : nouveau
  modèle `TaskRefusalHistory` (une ligne par refus, jamais réécrite ni
  supprimée), alimenté au moment du refus (`refuseTask`) ; le motif courant
  (`refusalReason`/`refusedAt`) est remis à `null` dès que le statut passe
  en "BAT validé", que ce soit via la validation client (`validateTask`) ou
  un changement de statut manuel par l'admin (`setTaskStatus`). L'historique
  complet reste consultable sur `/admin/taches/[taskId]`, section
  "Historique des refus".
- Motif de refus également effacé à la remise en validation (2026-08-01) :
  le point ci-dessus ne couvrait que le passage en "BAT validé" — remettre
  une tâche refusée directement en "À valider" (bouton "Mettre en
  validation" depuis "À modifier") laissait le bandeau rouge affiché sur la
  fiche tâche **et** sur les lignes des vues Liste/Kanban, alors qu'un
  nouveau tour de validation venait de commencer. `setTaskStatus` efface
  désormais `refusalReason`/`refusedAt` sur ce passage aussi, par le même
  mécanisme (testé en base : l'historique reste intact, seul le motif
  courant est effacé) — la fiche `TaskRefusalHistory` n'est jamais touchée.
- Notifications par email gérables par le client lui-même (2026-07-21) :
  jusqu'ici seul l'admin pouvait activer/désactiver les emails automatiques
  d'un profil (voir section "Backend interne"). Ajout d'une section
  "Notifications par email" sur `/espace-client/compte` ("Mon compte"),
  avec la même bascule — le client peut désormais s'auto-gérer sans passer
  par l'admin (même champ `ClientUser.emailNotificationsEnabled`, un point
  d'accès de plus, les deux restent synchronisés). Désactivée dans l'espace
  de démonstration, comme le reste de "Mon compte".

## 3. Backend interne (admin)

- Gestion des clients, tâches, documents, sans outil tiers.
- Export CSV (clients, tâches).
- Listes déroulantes administrables (statuts, types de document, catégories
  portfolio, type de tâche, formats de tâche), avec éléments verrouillés
  quand le cahier des charges fixe une liste fermée (ex. les 6 statuts de
  tâche).
- Un seul compte admin (Mikko), pas de route d'inscription dans le code.
- Lien de connexion admin discret en bas de la page d'accueil (ajouté le
  2026-07-14), menant à `/admin/connexion`.
- **Champs de tâche** (ajoutés le 2026-07-14, migrés depuis le planning
  Notion du client) : date de l'évènement, Type (choix multiple : Vidéo,
  Photo, Graphisme, Montage, Flyer, Motion, 3D, PSD) et Formats (choix
  multiple : 4:5, 9:16, 16:9, 15x15, 1:1, PNG, Custom, Logo). Saisissables à
  la création d'une tâche (admin et formulaire de demande client), affichés
  dans la gestion des tâches admin. Listes ouvertes, extensibles depuis
  `/admin/listes`.
- Retour à la liste après modification d'une tâche (2026-07-17) : le
  formulaire d'édition sur `/admin/taches/[taskId]` ("Enregistrer")
  renvoyait vers la fiche client, ce qui cassait le fil "je scanne la liste,
  je modifie une tâche, je reviens à la liste" — redirige désormais vers
  `/admin/taches`.
- Pièces jointes ajoutables côté admin (2026-07-17) : jusqu'ici seul le
  client pouvait déposer des pièces jointes de référence (à la création
  d'une demande) ; l'admin ne pouvait que les consulter/supprimer.
  `uploadAttachment` (miroir de `uploadDeliverable`) permet désormais à
  l'admin d'en ajouter directement depuis la fiche tâche, section
  "Pièces jointes" (toujours affichée, plus seulement quand il y en a déjà).
- Résumé d'activité "depuis votre dernière connexion" (2026-07-17) : le
  tableau de bord (`/admin`) affiche désormais, sous les compteurs
  existants, ce qui s'est passé depuis la dernière connexion admin — BAT
  validés, refus (avec motif), nouvelles demandes clients, nouveaux
  commentaires clients (les 4 catégories retenues sur 5 proposées). Chaque
  entrée pointe vers la tâche concernée. Nécessite le suivi de connexion
  admin (nouveaux champs `Admin.lastLoginAt`/`previousLoginAt`, ce dernier
  étant le curseur de comparaison — capturé à la connexion, avant d'être
  écrasé par l'heure de la session en cours) et un nouveau champ précis
  `Task.refusedAt` (miroir de `batValidatedAt`, jusqu'ici seul le champ
  `updatedAt`, trop générique, existait pour dater un refus). Rien ne
  s'affiche à la toute première connexion (pas de point de comparaison).
- Quatre sections supplémentaires sur le tableau de bord (2026-07-17, sur 4
  suggestions proposées + 1 apportée par le client, toutes retenues) :
  - **Prochains événements** : les 6 prochaines tâches par date d'évènement
    à venir (titre, client, statut, date), lien direct vers chaque tâche.
  - **Tâches par statut** : décompte par statut (les 6 statuts verrouillés,
    y compris à 0), lien vers la vue `Liste` filtrée par statut.
  - **Clients sans activité récente** : clients sans nouvelle tâche depuis
    30 jours ou plus (ou sans aucune tâche), pour repérer une relance
    commerciale à prévoir.
  - **Journal de connexion** : historique des connexions client à leur
    espace (nom du compte, client, date/heure), les 8 plus récentes.
    Nouveau modèle `ClientLoginEvent` (une ligne par connexion réussie),
    distinct de `ClientUser.lastLoginAt` qui ne garde que la toute
    dernière — alimenté depuis `clientLogin` (`src/lib/actions/
    client-auth.ts`).
- Tableau de bord admin installable (PWA), distinct de l'app client
  (2026-07-18) : même principe que la PWA client (voir "Espace client"),
  mais réservée à l'admin — carte "Installer le tableau de bord" affichée
  uniquement sur `/admin` (le tableau de bord, pas les autres pages admin),
  jamais visible côté public ou client. Manifest séparé
  (`/admin/manifest.webmanifest`, Route Handler dédié plutôt que la
  convention `app/manifest.ts` qui ne couvre que la racine du site) avec
  son propre `start_url`/`scope` (`/admin`) et ses propres icônes (mêmes
  visuels que la PWA client mais fond noir `#14141a` au lieu du citron,
  pour distinguer les deux icônes une fois installées côte à côte sur
  l'écran d'accueil). Le manifest admin n'est déclaré que sur les pages
  `/admin/*` (protégées par connexion, comme le reste du back-office) — un
  visiteur non connecté ou un client ne peut ni le voir ni l'installer.
  Favicon d'onglet navigateur également distinct sur tout `/admin/*`
  (`src/app/admin/icon.png`, même fond noir), en plus de l'icône une fois
  l'app installée, pour repérer l'onglet admin au premier coup d'œil parmi
  d'autres onglets ouverts.
- Signalement (2026-07-18) : l'app installée depuis le tableau de bord
  pointait quand même vers l'espace client. Cause : le manifest admin
  n'était déclaré que sur les pages protégées (`/admin/(protege)`), pas sur
  `/admin/connexion` — au premier chargement (avant identification), le
  navigateur voyait donc encore le manifest client, et la connexion
  redirige ensuite vers `/admin` sans rechargement complet de page,
  laissant certains navigateurs "figés" sur le manifest vu au tout premier
  chargement. Corrigé en remontant la déclaration du manifest admin dans un
  nouveau layout `src/app/admin/layout.tsx`, qui couvre tout `/admin/*` y
  compris la page de connexion elle-même — plus aucune page admin, même
  avant identification, ne peut afficher le manifest client. Note
  d'installation également déplacée tout en bas du tableau de bord (elle
  était juste sous le titre).
- Signalement (2026-07-20) : sur `/admin`, le navigateur (Chrome/Arc)
  proposait "Ouvrir dans l'appli" mais rouvrait l'app espace client déjà
  installée, jamais de proposition d'installer une app admin distincte —
  distinct du bug du 2026-07-18 ci-dessus (déjà corrigé). Cause : le
  manifest de l'espace client (`src/app/manifest.ts`) déclarait
  `scope: "/"` (tout le domaine) au lieu de se limiter à son propre
  périmètre — un `scope` racine revendique toutes les URL du site, y
  compris `/admin`, qui a pourtant son propre manifest avec son propre
  `scope: "/admin"` ; les navigateurs associent alors `/admin` à l'app déjà
  installée dont le scope le couvre, sans même regarder le manifest
  réellement lié sur cette page. Corrigé : `scope` resserré à
  `/espace-client` (aligné sur son `start_url`), qui n'entre plus en
  collision avec le scope `/admin` de l'app admin. Une app déjà installée
  avant ce correctif garde l'ancien scope en cache côté navigateur : il
  faut la désinstaller puis relancer l'installation depuis `/admin` (le
  bouton en bas du tableau de bord) pour obtenir une app admin distincte.
- Signalement (2026-07-20, suite du point ci-dessus) : même après le
  correctif de `scope`, aucune icône d'installation n'apparaissait au bas
  du tableau de bord (juste le texte générique "Depuis le menu de votre
  navigateur..."). Deuxième cause trouvée, indépendante du `scope` :
  `src/proxy.ts` protège tout `/admin/*` derrière la présence d'un cookie
  de session et ne laissait passer que `/admin/connexion` et
  `/admin/mot-de-passe-oublie` sans authentification — `/admin/
  manifest.webmanifest` et `/admin/icon.png` (générés par les conventions
  de fichiers Next.js sous `src/app/admin/`) étaient donc redirigés vers la
  page de connexion (HTML) au lieu de renvoyer le JSON/l'image attendue.
  Or le navigateur récupère lui-même le manifest via l'URL du `<link
  rel="manifest">`, y compris sur la page de connexion avant toute
  identification — un manifest invalide (redirigé vers du HTML) rend la
  page non installable, sans erreur visible pour l'utilisateur. Corrigé :
  ces deux chemins ajoutés aux routes publiques de `proxy.ts`.
- Signalement (2026-07-20, sans lien avec le code de ce dépôt) : en testant
  `mikkovisuel.fr/admin` (sans `www.`), le navigateur affiche un tout autre
  site (404 sur `/admin`, assets `/dist/js/main.js` et `/site/
  translations` qui n'appartiennent pas à ce projet) — vraisemblablement
  un ancien site resté actif sur le domaine nu. `www.mikkovisuel.fr`
  fonctionne normalement (Chrome masque le "www." dans la barre d'adresse,
  d'où la confusion). Le cahier notait pourtant une redirection `mikkovisuel.fr`
  → `www.` déjà en place chez OVH (voir "Décisions techniques déléguées",
  mise en ligne du 2026-07-17) — elle ne fonctionne plus ou n'a jamais
  couvert que la racine sans les sous-chemins. Point hors du code
  applicatif (configuration DNS/hébergement côté OVH) : à vérifier/corriger
  par le client directement dans son espace OVH, ou à signaler à Claude
  Code s'il faut de l'aide pour formuler la bonne règle de redirection.
- **Impact concret trouvé et corrigé (2026-08-01)** : "le lien pour inviter
  un contact à son espace ne fonctionne pas" — le domaine nu ne renvoie
  plus un ancien site mais une page d'erreur 403 (`HTTP ERROR 403`), et la
  variable Scalingo `NEXT_PUBLIC_SITE_URL` était réglée sur
  `https://mikkovisuel.fr` (sans `www.`), donc sur le domaine cassé. Cette
  seule variable sert de base à **tous** les liens envoyés par email de
  l'application (invitation contact, réinitialisation de mot de passe
  client, réinitialisation de mot de passe admin, invitation admin, rappel
  de paiement) : ils étaient donc **tous** cassés, pas seulement
  l'invitation contact. Corrigé en réglant la variable sur
  `https://www.mikkovisuel.fr` (testé : 403 sur le nu, 200 sur le `www.`)
  puis en redémarrant l'application — confirmation explicite demandée avant
  ce changement, puisqu'il s'agit d'un réglage de production hors du dépôt
  git. Le souci DNS/hébergement du domaine nu lui-même reste non résolu
  (toujours hors code applicatif) ; contourné ici en pointant l'app vers le
  domaine qui fonctionne plutôt que d'attendre sa correction côté OVH.
- Aperçu de l'espace client depuis la fiche client admin (2026-07-18) :
  bouton "Voir l'espace client" à côté de chaque compte de connexion sur
  `/admin/clients/[clientId]` — ouvre l'espace client exactement comme le
  client le voit (mêmes pages, aucune reconstruction séparée à maintenir),
  via une bascule temporaire et réversible de la session plutôt qu'une copie
  en lecture seule. Un bandeau citron ("Vous visualisez l'espace de X en
  tant qu'admin — Revenir à l'admin") reste affiché sur toutes les pages de
  l'espace client tant que l'aperçu est actif, avec un bouton de retour qui
  restaure la session admin d'origine (et son thème clair/sombre) sur la
  fiche du client concerné. Aperçu volontairement exclu du "journal de
  connexion" du tableau de bord (pas un vrai login client) et limité à 1h
  (expire tout seul même sans clic sur "Revenir à l'admin").
- Modification de mot de passe côté client + réinitialisation côté admin
  (2026-07-17) : le client peut désormais changer son mot de passe en étant
  connecté (mot de passe actuel + nouveau + confirmation), depuis un nouveau
  lien "roue crantée" dans l'en-tête de l'espace client
  (`/espace-client/compte`) — pop-up de confirmation à la validation, même
  composant modal que "Nouvelle demande". Distinct du parcours "mot de passe
  oublié" existant (celui-ci ne demande pas le mot de passe actuel, part
  d'un lien email). Côté admin, un bouton "Réinitialiser le mot de passe" a
  été ajouté à côté de chaque compte de connexion sur la fiche client
  (`/admin/clients/[clientId]`) : envoie le même email de réinitialisation
  que le formulaire public, sans que l'admin ait à ressaisir l'email du
  client.
- **Incident de sécurité, découvert et corrigé le 2026-07-17** : pour
  propager le changement de couleur du statut "Terminé" (ci-dessus) en
  production, `prisma/seed.ts` a été relancé sur la base réelle — son
  commentaire affirmait qu'un garde-fou empêchait la création du compte de
  démonstration hors développement local, mais ce garde-fou n'existait pas
  réellement. Conséquence : un compte `demo@client.test` / `demo-password`
  (identifiants publics, présents dans le code source) a été créé sur la
  base de production, à côté des vrais clients, pendant environ 10 minutes.
  Repéré immédiatement après l'exécution du script, sans tâche ni document
  créé sur ce compte entre-temps. Corrigé dans la foulée : compte supprimé
  de la production, garde-fou réel ajouté à `seedDemoClient()` (ce script
  refuse maintenant de s'exécuter si `DATABASE_URL` n'est pas du SQLite
  local). Aucune action nécessaire de votre côté.

- Tri des tâches généralisé à toutes les vues (2026-07-20) : le tri par
  colonne existait déjà sur la vue `Liste` de `/admin/taches`
  (`buildTaskOrderBy`, statut/date d'évènement/date d'échéance/client/
  titre) mais restait invisible sur les autres vues et sur la liste des
  tâches d'une fiche client. Nouveau composant `TaskSortControl` (mêmes
  champs, mêmes liens `?tri=...&dir=...`), affiché sur toutes les vues de
  `/admin/taches` et sur `/admin/clients/[clientId]`.
- Réglages en direct + archivage automatique des livrables (2026-07-20) :
  nouvelle page `/admin/reglages` (icône ⚙️ dans l'en-tête admin), avec un
  nouveau modèle singleton `AppSettings` (même principe que
  `HomepageContent`) portant : le nombre de jours avant purge automatique
  des livrables finaux (60 par défaut, appliqué immédiatement à
  l'enregistrement), l'activation du filigrane BAT et le réglage de la
  pop-up (voir section "Espace client"). Purge = suppression réelle du
  fichier en stockage (décision explicite, pas un simple masquage), et ne
  concerne que les livrables **finaux** des tâches "Terminé" — jamais les
  BAT en attente de validation. Déclenchée quotidiennement via une tâche
  planifiée Scalingo (`cron.json`, appelle `/api/cron/purge-deliverables`
  protégée par un secret `CRON_SECRET` à configurer côté Scalingo — voir
  "Points encore ouverts") et disponible en déclenchement manuel immédiat
  ("Purger maintenant" sur `/admin/reglages`, utile en test ou en dehors de
  Scalingo).
- Règle de purge revue (2026-08-16) : le délai unique "N jours après
  l'upload" (60 par défaut) ne reflétait pas le bon repère — un livrable
  doit rester disponible jusqu'à l'évènement du client, pas un nombre de
  jours fixe depuis son envoi. Remplacé par deux délais indépendants et
  toujours réglables sur `/admin/reglages` : purge **7 jours après la date
  de l'évènement** de la tâche (par défaut) quand elle est renseignée, ou
  **30 jours après l'envoi du livrable** (par défaut) si la tâche n'a pas de
  date d'évènement. Toujours limité aux livrables **finaux** des tâches
  "Terminé" — les BAT restent protégés dans tous les cas, comme avant.
- Rapport PDF des tâches en cours, par client (2026-07-20) : bouton
  "Télécharger le rapport (PDF)" sur `/admin/clients/[clientId]`, à côté du
  titre "Tâches". Liste toutes les tâches non terminées (hors archivées)
  du client — titre, statut, type/formats, dates d'évènement/échéance,
  description — pour un point d'avancement à envoyer tel quel. Généré à la
  volée (`@react-pdf/renderer`, pas de navigateur headless type Puppeteer —
  trop lourd pour le conteneur de production, voir l'incident mémoire du
  2026-07-17). Téléchargement uniquement (décision explicite, pas d'envoi
  email intégré).
  - Habillé aux couleurs de la DA sombre du site (2026-07-21) : fond sombre,
    accent citron sur le nom de marque et le liseré sous l'en-tête, titres
    en Clash Display, badges de statut recolorés selon la couleur réelle du
    statut (même palette que l'admin). En construisant ce style, un bug de
    police a été corrigé au passage : le `.woff2` de Clash Display
    (auto-hébergé, utilisé côté web) provoquait des espaces parasites dans
    certains mots une fois rendu en PDF par `@react-pdf/renderer`/fontkit
    ("af che" au lieu de "affiche") — la police PDF utilise maintenant une
    version `.ttf` du même fichier (simple décompression, pas une police
    différente).
- Boîte mail Gmail intégrée à l'admin (2026-07-20) : nouveau bouton
  "Emails" sur la fiche client (`/admin/clients/[clientId]`), ouvrant la
  liste des fils de discussion Gmail échangés avec les adresses des
  comptes de connexion de ce client (recherche `from:`/`to:` en direct via
  l'API Gmail à chaque ouverture — aucun email stocké/synchronisé en
  base). Permet de répondre (correctement rattaché au fil dans le vrai
  Gmail), transférer, ou écrire un nouveau message sans jamais ouvrir
  Gmail. Connexion en OAuth2 depuis `/admin/reglages` ("Boîte mail"), un
  seul compte Google (celui de l'admin) — champs ajoutés sur `Admin`
  (`gmailEmail`, `gmailRefreshTokenEnc`, `gmailConnectedAt`), le refresh
  token étant chiffré en base (AES-256-GCM, nouvelle variable d'env
  `ENCRYPTION_KEY`) plutôt qu'en clair : ce token donne un accès permanent
  au Gmail personnel de l'admin, une fuite de la base ne doit pas suffire
  à elle seule à l'exploiter. Scopes volontairement restreints à
  lecture + envoi (jamais suppression/labellisation). Le corps HTML de
  chaque email (contenu externe, pas de confiance) est affiché dans une
  iframe `sandbox` sans script — protection contre une éventuelle
  injection XSS via un email reçu. Fonctionnalité codée et testée (état
  "non connecté", écran de réglages, garde-fous) mais l'usage réel dépend
  de la création d'identifiants Google côté client — voir "Points encore
  ouverts" et `GUIDE_GMAIL.md`.
- ~~Boîte mail globale "Mail" dans le bandeau admin (2026-07-20)~~ —
  **supprimée le 2026-07-30** à la demande du client ("l'onglet Mail ne me
  sert à rien") : l'onglet, la page `/admin/mails` et la pastille de
  compteur de non-lus ont été retirés. Le reste du module Gmail est
  **conservé** : bouton "Emails" par client, fil de discussion, réponse et
  transfert, composeur d'email prospect, connexion Gmail dans Réglages.
  Effet de bord bénéfique : `getUnreadThreadCount` déclenchait un appel à
  l'API Gmail à *chaque* chargement de page admin (malgré son cache 60s) —
  cet appel a entièrement disparu. Description d'origine conservée
  ci-dessous pour mémoire : nouvel onglet "Mail" entre "Documents" et
  "Portfolio" (`/admin/mails`),
  regroupant en une seule vue les fils Gmail échangés avec l'ensemble des
  clients (même principe que le bouton "Emails" par client — recherche
  `from:`/`to:` en direct, toujours aucun email stocké en base). Chaque fil
  est rattaché automatiquement au client dont une adresse de compte
  apparaît dans l'expéditeur/destinataire du dernier message, avec filtre
  par client et lien direct vers le fil (réutilise la page de fil existante
  `/admin/clients/[clientId]/emails/[threadId]`, pas de vue dupliquée pour
  répondre/transférer).
- Statut lu/non lu + recherche dans les vues email (2026-07-20) : icône
  lu/non lu ajoutée sur chaque fil (listes par client et "Mail" globale) et
  sur chaque message dans le détail d'un fil, reflétant le label Gmail réel
  `UNREAD` — l'app ne le modifie jamais (scope volontairement restreint à
  lecture + envoi, voir ci-dessus), donc l'indicateur suit l'état du vrai
  Gmail de l'admin, pas une lecture "dans l'app". Champ "Rechercher" ajouté
  sur les deux vues de liste, pour filtrer par mot-clé présent dans l'objet
  ou le corps du message (recherche Gmail standard côté serveur, pas
  d'index local).
- Adresse, SIRET et n° TVA sur la fiche client (2026-07-20) : nouveaux
  champs optionnels sur `Client` (`address`, `siret`, `vatNumber`),
  ajoutés au formulaire "Informations" de la fiche client
  (`/admin/clients/[clientId]`).
- Téléphone et rôle par compte de connexion (2026-07-20) : nouveaux champs
  optionnels sur `ClientUser` (`phone`, et `role` en texte libre — ex.
  "Directeur", "DJ", "Photographe", pas de liste fermée, trop variable
  d'un client à l'autre). Renseignables à la création d'un compte
  (formulaire existant) et modifiables ensuite pour un compte existant via
  un petit formulaire dédié affiché sous chaque compte sur la fiche
  client.
- Email de facturation + envoi de document par email (2026-07-20) : nouveau
  champ `Client.billingEmail` sur la fiche client, distinct des emails des
  comptes de connexion (usage uniquement pour l'envoi manuel des
  documents). Bouton "Envoyer le document" ajouté sur chaque document
  (fiche client et `/admin/documents`), visible seulement si un email de
  facturation est renseigné : envoie le fichier **en pièce jointe** à cette
  adresse, objet = nom du fichier, corps fixe ("Bonjour, ci-joint un
  nouveau document : "nom du document". Je reste à disposition pour tout
  renseignement complémentaire. Par avance, merci." — texte demandé par le
  client, légèrement corrigé sur l'accord "tout/tous"). Nouveau champ
  `Document.sentAt`, avec icône de statut envoyé/non envoyé à côté de
  chaque document (avion en papier plein si envoyé, contour sinon, avec la
  date du dernier envoi). Le service d'email (`src/lib/email/service.ts`)
  gère désormais les pièces jointes (support déjà présent chez Resend),
  avec repli console habituel si `RESEND_API_KEY` n'est pas configurée.
- Brouillon de mail manuel (2026-07-30) : bouton "Préparer le mail" ajouté
  **à côté** de "Envoyer le document", aux mêmes conditions d'affichage
  (email de facturation renseigné). Il n'envoie rien : il ouvre la
  messagerie de l'admin sur un brouillon `mailto:` prérempli (destinataire,
  objet = nom du fichier, corps dans le même ton que l'envoi Resend). Le
  mail part ainsi de la vraie boîte de l'admin, se retrouve dans ses
  "Envoyés", et le client répond à une adresse humaine plutôt qu'à
  `no-reply@`. **Contrainte assumée** : `mailto:` ne peut pas porter de
  pièce jointe (limite du protocole, RFC 6068) — le corps renvoie donc vers
  l'espace client, où le destinataire retrouve le document après connexion,
  plutôt que vers un lien de téléchargement public qui circulerait sans
  contrôle. Pour la même raison, ce bouton ne marque **pas** `Document.sentAt` :
  on ne peut pas savoir si l'admin a réellement cliqué sur "Envoyer" dans
  son client mail, et cet indicateur reste réservé à l'envoi Resend, qui est
  constaté. Voir `src/lib/mail-draft.ts`.
- Pièces jointes + aperçu avant envoi d'un document (2026-09-08) : "Envoyer
  le document" ouvre désormais une fenêtre de validation (`SendDocumentDialog`)
  plutôt que d'envoyer directement. Trois sources de pièces jointes
  possibles en plus du document lui-même, toutes facultatives : documents
  Commercial/Société existants (ex. RIB — uniquement ceux-ci, jamais les
  documents d'un autre client), PDF ajoutés depuis l'ordinateur pour cet
  envoi précis (usage unique, jamais enregistrés ailleurs dans l'app), et le
  récapitulatif mensuel (PDF, voir plus haut) régénéré à la volée pour un
  client/année/mois choisis dans la fenêtre. Avant l'envoi : aperçu du sujet
  et du corps du mail (texte réellement envoyé, pas une approximation), et
  aperçu de chaque pièce jointe (ouverture inline dans un nouvel onglet
  plutôt qu'un téléchargement forcé — nouveau paramètre `?preview=1` sur les
  routes de fichiers concernées). Portée volontairement limitée à "Envoyer le
  document" : "Envoyer une relance" reste un email simple en un clic, sans
  pièce jointe ni validation (trois questions de clarification soumises et
  confirmées avant de coder, voir tableau ci-dessous). Voir `VALIDATION.md`.
- Lien Google Drive par client (2026-07-20) : nouveau champ `Client.driveUrl`
  sur la fiche client (un seul lien par client, pas par compte de
  connexion — cohérent avec le fonctionnement "1 client = 1 espace"). Si
  renseigné, un onglet "Google Drive" apparaît dans le bandeau de l'espace
  client (`ClientNavTabs`), ouvrant le dossier dans un nouvel onglet ;
  absent sinon (pas de lien cassé affiché).
- Épinglage des tâches (2026-07-20) : nouveau champ `Task.pinnedAt` (même
  principe que `archivedAt` — une date plutôt qu'un simple booléen, sert
  aussi à trier). Petite pastille cliquable (`TaskPinButton`, un clic,
  bascule immédiate sans confirmation) affichée à côté du titre de la
  tâche partout où l'admin la croise : vue `Liste`, Kanban, fiche client,
  vue "Par client" et fiche de la tâche elle-même. Nouveau filtre
  "Épinglées uniquement" dans les filtres de `/admin/taches` (case à
  cocher, combinable avec les filtres client/statut existants, préservé en
  changeant de vue ou de tri). Nouvelle section "Tâches épinglées" en tête
  du tableau de bord (`/admin`), triée par date d'épinglage la plus
  récente. Désépinglage automatique dès qu'une tâche passe au statut
  "Terminé" (`setTaskStatus`) — une tâche terminée n'a plus besoin d'être
  mise en avant.
- Filtre "Épinglées uniquement" sur la fiche client (2026-07-20) : la liste
  des tâches d'un client n'avait jusqu'ici pas de filtre du tout (seulement
  un tri). Ajout d'un lien-pastille "Épinglées uniquement" à côté de
  "Télécharger le rapport (PDF)" sur `/admin/clients/[clientId]`, même
  logique que la case à cocher de `/admin/taches` (préservé au changement
  de tri). Message "Aucune tâche épinglée." si le filtre ne retourne rien.
- Glisser-déposer pour l'upload des livrables (2026-07-20) : le composant
  partagé `FilePicker` (bouton compact + chips, voir "Direction
  artistique") gagne un mode `dropzone` optionnel — grande zone à bordure
  pointillée, glisser-déposer en plus du clic pour choisir un fichier.
  Activé uniquement sur le formulaire d'ajout de livrables
  (`/admin/taches/[taskId]`, section "Livrables"), à la demande explicite
  du client ; les 4 autres endroits qui partagent `FilePicker` (pièces
  jointes, documents, médias/couvertures du portfolio) gardent le bouton
  compact d'origine, sans changement.
- Envoi groupé des livrables finaux par email (2026-07-20) : même mécanique
  que l'envoi de document (voir plus haut) — bouton "Envoyer les livrables
  finaux" sur la fiche tâche (section "Livrables"), visible seulement si un
  email de facturation est renseigné et qu'au moins un livrable "final"
  existe (les BAT ne sont jamais inclus). Tous les livrables finaux de la
  tâche partent en une seule fois, en pièces jointes, à l'email de
  facturation du client. Objet = "date de l'évènement - titre de la tâche"
  (ou juste le titre si la tâche n'a pas de date), corps fixe dans le même
  ton que l'envoi de document. Nouveau champ `Task.deliverablesSentAt`,
  avec la même icône de statut envoyé/non envoyé. Garde-fou ajouté (au-delà
  de la demande initiale) : au-delà de 25 Mo cumulés, l'envoi est refusé
  avec un message clair plutôt que d'échouer silencieusement ou de dépasser
  la limite réelle du fournisseur d'email (Resend, ~40 Mo par email tout
  compris) — le client peut toujours télécharger les fichiers depuis son
  espace client dans ce cas, l'email n'est qu'une commodité de notification.
  Bouton "Préparer le mail" ajouté à côté (2026-07-30), sur le même modèle
  que pour les documents (voir plus haut) : brouillon `mailto:` prérempli,
  sans pièce jointe, renvoyant vers l'espace client, et sans marquage de
  `Task.deliverablesSentAt`.
- Statut modifiable + bouton "Mettre en validation" sur la fiche tâche
  (2026-07-20) : `/admin/taches/[taskId]` n'exposait jusqu'ici aucun moyen
  de changer le statut (seul le sélecteur des vues Liste/Kanban/fiche client
  le permettait). Ajout du même sélecteur de statut sur la fiche tâche, et
  d'un bouton dédié "Mettre en validation" (raccourci vers le statut "À
  valider", plus visible qu'un menu déroulant) qui prévient automatiquement
  tous les profils du client par email ("vous avez un nouveau BAT à
  valider" — logique déjà existante de `setTaskStatus`, désormais aussi
  déclenchable depuis cette page). Désactivé si la tâche est déjà "À
  valider", pour éviter un second envoi accidentel.
- **Sauvegarde complète, fichiers inclus (2026-07-30).** `/api/exports/tout`
  ne zippait que trois CSV de métadonnées : l'archive décrivait des documents,
  livrables et médias qu'elle **ne contenait pas**. La réversibilité mise en
  avant côté commercial était donc fausse — un client repartait avec des
  lignes pointant vers des fichiers absents. L'archive embarque désormais tous
  les fichiers réels, rangés par client (`documents/`, `livrables/`,
  `pieces-jointes/`, `avatars/`, `portfolio/`), et un inventaire (nombre de
  fichiers, volume) est affiché sur `/admin/exports` avant le téléchargement.
  Deux contraintes techniques : l'archive est produite **en flux** (un seul
  livrable peut peser 500 Mo, le zippeur maison `src/lib/zip.ts` la
  construisait entièrement en mémoire et ferait tomber le conteneur — d'où
  l'ajout de `archiver`, `zip.ts` restant utilisé pour les petits exports
  CSV) ; et une méthode `exists()` a été ajoutée aux adaptateurs de stockage,
  parce que `readStream` ne rejette pas sur un fichier absent — il rend un
  flux qui échoue plus tard, ce qui figeait l'archive et produisait une
  sauvegarde silencieusement tronquée. Tout fichier absent ou illisible est
  désormais consigné dans un `RAPPORT-SAUVEGARDE.txt` joint à l'archive.
- **Alerte email en cas d'erreur serveur (2026-07-30).** Une erreur en
  production n'allait nulle part : trois `console.error` et les logs Scalingo,
  que personne ne lit. Un 500 chez un client restait invisible jusqu'à ce
  qu'il le signale. Le hook `onRequestError` de Next (`src/instrumentation.ts`)
  couvre désormais composants serveur, Server Actions et routes API, et
  prévient tous les comptes admin par email via l'infrastructure existante.
  Trois garde-fous, parce qu'une alerte qui s'emballe est pire que pas
  d'alerte : une même erreur (message + route) n'est notifiée qu'une fois par
  heure, un plafond global de 10 alertes/heure évite qu'une panne de base ne
  noie la boîte mail au pire moment, et l'ensemble est encapsulé pour ne
  jamais aggraver ni masquer l'incident d'origine. État en mémoire du
  processus, remis à zéro à chaque déploiement — voulu : après un correctif,
  on veut être renotifié si le problème persiste.
- **Archivage d'un client (2026-07-30).** Jusque-là, le seul moyen de sortir
  un ancien client des listes était `deleteClient`, qui supprime en cascade
  ses tâches, documents et livrables. Nouveau champ `Client.archivedAt` et
  bouton "Archiver / Désarchiver" sur la fiche : le client disparaît des
  listes et des sélecteurs de création, un bandeau le signale sur sa fiche,
  et **rien n'est détruit** — un clic suffit à revenir en arrière.
  Trois endroits gardent délibérément les clients archivés, et ce n'est pas
  un oubli : les **Finances** (les factures d'un ancien client font toujours
  partie du chiffre d'affaires — archiver ne doit pas réécrire l'historique
  comptable), les **exports** (une sauvegarde amputée n'en est pas une, et la
  réversibilité promise en dépend) et la **recherche globale** (c'est le
  chemin par lequel on retrouve un ancien client). La distinction est portée
  par deux constantes voisines, `ACTIVE_CLIENTS` et `EXCLUDE_DEMO_CLIENT`
  (src/lib/clients.ts). Les accès à l'espace client ne sont pas touchés :
  archiver est un geste de rangement, couper un accès reste explicite.
- **Planning de charge pondéré par le temps (2026-07-30).** Le graphique
  comptait des tâches à l'unité : trois flyers pesaient autant que trois
  aftermovies, ce qui le rendait inutilisable pour anticiper une surcharge.
  Il additionne désormais les `estimatedMinutes`, déjà saisis sur chaque
  tâche mais jusque-là exploités par la seule jauge d'une fiche. Seuils
  passés en heures (chargée à 25 h, surcharge à 40 h). Les tâches **sans**
  estimation ne peuvent pas être converties en hauteur de barre sans inventer
  une durée : elles sont signalées par un "+n" sous la semaine concernée et
  récapitulées sous le graphique, plutôt que de peser zéro en silence.
- **Moteur de capacité (2026-07-31), "le moteur d'abord".** Demande initiale
  très large (pop-up de saisie de charge par jour, tendance semaine par
  semaine, tableau de bord détaillé et complet, alerte à l'échéance) —
  découpage validé avec le client avant de coder : le moteur et les alertes
  maintenant, la tendance et le tableau de bord détaillé **explicitement
  reportés** à une prochaine session. Livré dans cette passe :
  - Nouveau modèle `WorkCapacityDay` (une ligne par jour, minutes
    disponibles) et pop-up `CapacityPopup` sur `/admin/planning` — une
    semaine à la fois, navigable, préchargée sur une fenêtre de 15 semaines
    (2 passées + 12 à venir) pour éviter un aller-retour serveur à chaque
    changement de semaine dans la modale.
  - **Charge non répartie** : nouvelle section listant les tâches actives
    sans date d'évènement, jusque-là absentes du graphique hebdomadaire (qui
    ne compte que les tâches datées) — sans ça, une tâche non planifiée
    disparaissait purement et simplement du planning.
  - Le graphique hebdomadaire compare désormais la charge à la **capacité
    réellement saisie** quand elle existe pour la semaine, et ne retombe sur
    les seuils fixes (25 h / 40 h) que pour les semaines sans capacité
    renseignée — l'un n'a pas remplacé l'autre, faute de donnée saisie sur
    toute la période.
  - **Alerte à la saisie de l'échéance** d'une tâche (`TaskEditForm`) :
    orange quand la marge restante avant l'échéance descend sous 20 % de la
    capacité saisie sur la période, rouge et message "Surcharge" si elle est
    négative — vérifiée avec des données réelles en base (surcharge,
    charge normale, marge à 20 % pile). **Sans capacité saisie sur la
    période, aucune alerte ne s'affiche** : l'absence de donnée n'est jamais
    interprétée comme une capacité nulle, ce qui produirait une fausse
    alerte de surcharge systématique.
  - Un jour de capacité explicitement mis à 0 (jour férié, absence) reste
    distinct d'un jour jamais saisi — testé en base : compter un jour
    "inconnu" comme 0 h fausserait le calcul de couverture et masquerait le
    besoin de compléter la saisie.
- **Planning, second passage (2026-08-01) : design, recopie, base de calcul.**
  - Graphique hebdomadaire redessiné avec la palette de statut validée par le
    skill data-viz du projet (good/warning/critical, vérifiée au contraste sur
    les deux thèmes), un repère en pointillés affichant la capacité saisie
    directement sur la barre, et une infobulle personnalisée accessible au
    clavier (remplace le `title` natif du navigateur).
  - Pop-up de capacité : bouton **"Copier la semaine précédente"** (remplit
    les 7 champs en un clic, rien n'est enregistré tant que le formulaire
    n'est pas soumis), total hebdomadaire affiché en direct, week-end
    distingué visuellement.
  - **Base de calcul au choix** : "par date d'évènement" (quand le travail a
    lieu) ou "par échéance" (quand il doit être livré) — un même graphique,
    juste rattaché à une date différente selon ce qu'on veut anticiper (utile
    par exemple pour un aftermovie livré bien après l'évènement filmé). La
    section "Charge non répartie" suit la même bascule : sous "échéance",
    elle liste les tâches sans échéance plutôt que sans date d'évènement.
    Testé en base avec deux tâches réelles (l'une avec date d'évènement
    seule, l'autre avec échéance seule) : chacune bascule bien de "comptée"
    à "non répartie" selon la base choisie.
- **Planning, troisième passage (2026-08-01) : tendance et tableau de bord —
  clôture des deux points reportés le 2026-07-31.** Deux maquettes proposées
  avant de coder (voir plus bas pour le détail des options), le client a
  choisi le format pour chacune :
  - **Tendance prévu/réel** (`TrendChart`, sous le graphique hebdomadaire) :
    barres appariées par semaine — format choisi face à l'alternative "deux
    courbes avec écart en trame". Le "réel" vient du temps chronométré
    (`TaskTimeEntry`), rattaché à la semaine où la session a **commencé**
    (même convention que le rapport Temps & rentabilité) — **indépendant de
    la base évènement/échéance** choisie pour le graphique au-dessus,
    puisqu'il s'agit de travail effectivement réalisé, pas d'un engagement
    rattaché à une date de tâche. Écart affiché en rouge/vert au-dessus de
    chaque paire de barres.
  - **Tableau de bord** : 4 tuiles choisies par le client parmi 6 proposées
    (tâches en retard, à risque, écart moyen, non réparti — client le plus
    chargé et vélocité récente proposés mais **non retenus**, à reprendre si
    besoin plus tard). "À risque" réutilise telle quelle l'alerte déjà
    construite sur la fiche tâche (`checkDueDateCapacity`), plutôt qu'un
    nouveau seuil inventé pour le tableau de bord. "Écart moyen" est calculé
    sur les 4 dernières semaines **complètes**, la semaine en cours étant
    exclue : la comparer à un prévu entier aurait affiché un écart négatif
    systématique et trompeur tant qu'elle n'est pas terminée.
  - Testé en base : décompte des tâches en retard, temps chronométré
    correctement rattaché à la semaine de début de session.
- **Planning, quatrième passage (2026-08-01) : retours d'usage sur les deux
  graphiques.**
  1. **Bulle "+n" (tâches sans estimation) déplacée sous le numéro de
     semaine**, au lieu d'au-dessus — simple réordonnancement visuel.
  2. **Vrai défaut trouvé sur les infobulles** : les deux graphiques vivent
     dans un conteneur à défilement horizontal (`overflow-x: auto`, pour les
     16 semaines) ; or dès qu'un conteneur a `overflow-x` différent de
     `visible`, le navigateur force `overflow-y` à `auto` aussi (règle CSS
     standard). L'infobulle, positionnée au-dessus de chaque barre, se
     retrouvait donc rognée par ce défilement vertical forcé, sans indice
     qu'il fallait défiler pour la voir — reproduit et confirmé par une page
     de test isolée (survol sans effet visible avant correction). Corrigé en
     réservant la place de l'infobulle par un padding (`pt-20`/`pt-24` selon
     le graphique) compensé par une marge négative égale, pour ne pas pousser
     le reste de la carte vers le bas.
  3. **Choix des semaines affichées** : navigation précédent/suivant par
     blocs de 16 semaines entières (`?semaine=N`), plutôt qu'une plage de
     dates libre ou un simple choix de durée — les deux options écartées lors
     du choix avec le client. Par défaut, la fenêtre se termine 4 semaines
     après la semaine en cours (pas pile sur aujourd'hui), pour garder visible
     le travail déjà planifié dans les prochaines semaines sans naviguer. Les
     semaines sont désormais générées à partir de dates calendaires fixes
     (et non plus seulement celles qui ont des tâches) : une semaine vide
     s'affiche à zéro plutôt que de disparaître et décaler toute la fenêtre.
  4. **Paliers chargée/surcharge basés sur la capacité saisie** : à défaut de
     capacité propre à une semaine, repli désormais sur la **capacité
     hebdomadaire moyenne** dérivée de toute la capacité déjà saisie
     (`getAverageWeeklyCapacityMinutes`, moyenne journalière × 7 pour que les
     jours à 0 h volontaires — week-ends, fériés — pèsent correctement) —
     option choisie par le client face à "aucun statut sans capacité" et
     "garder les seuils fixes". Les seuils fixes (25 h / 40 h) ne servent
     plus qu'en tout dernier recours, si aucune capacité n'a jamais été
     saisie nulle part.
  - Testé en base : mathématiques de la fenêtre glissante (décalage de
    16 semaines pile entre "précédent"/"suivant", fenêtre par défaut incluant
    bien la semaine en cours et les 4 suivantes) et calcul de la moyenne
    pondérée par jour saisi, avec des données temporaires réelles.
- **Barres du graphique de charge désalignées — vrai défaut de production
  trouvé (2026-08-01), repéré par le client via une capture d'écran.** Les
  colonnes de semaines sont alignées par le bas (`items-end` sur la ligne),
  et la bulle "+n" (tâches sans estimation) n'était rendue que si elle avait
  quelque chose à afficher — une colonne avec bulle a donc une hauteur totale
  différente d'une colonne sans bulle, ce qui décale la barre elle-même vers
  le haut ou vers le bas d'une semaine à l'autre selon la présence ou non de
  cette bulle. Corrigé en rendant systématiquement la bulle (juste rendue
  `invisible` quand il n'y a rien à signaler) : chaque colonne a désormais
  toujours la même hauteur totale, donc toutes les barres restent alignées.
  Reproduit et confirmé par une page de test isolée avant/après.
- **Planning, cinquième passage (2026-08-01) : échéance par défaut,
  surbrillance, écarts, vue jour.**
  1. **Échéance par défaut** pour la base de calcul (`?base=evenement` pour
     revenir à la date d'évènement) — ce qu'il faut surveiller en priorité
     est quand une tâche doit être livrée.
  2. **Semaine en cours mise en surbrillance** dans les deux graphiques
     (fond teinté + anneau), pour repérer où on en est d'un coup d'œil.
     Appliquée en marge/fond uniforme sur **toutes** les colonnes (juste
     transparente pour les autres) plutôt qu'une marge propre à la semaine
     en cours seule — sinon même défaut que la bulle "+n" ci-dessus, une
     colonne de taille différente aurait redécalé les barres.
  3. **Couleurs de l'écart prévu/réel corrigées** : vert quand le réel est
     **en dessous** du prévu (marge, pas de surcharge), rouge dans le cas
     inverse — l'exact opposé de ce qui avait été livré la veille (raisonné
     alors comme "en retard sur le travail", alors que le sens voulu est
     "risque de surcharge"). Corrigé sur le graphique de tendance **et** sur
     la tuile "Écart moyen" du tableau de bord, qui utilisait la même logique
     inversée.
  4. **Nouvelle vue jour** (`DailyChart`, bascule "Vue semaine"/"Vue jour") :
     une semaine à la fois, sélectionnée indépendamment de la fenêtre de
     16 semaines de la vue semaine (navigation propre, précédent/suivant
     d'une semaine), une jauge horizontale par jour (chargé vs capacité),
     statut en icône. Repli sur la capacité **journalière** moyenne
     (capacité hebdomadaire moyenne ÷ 7) pour un jour sans capacité propre,
     même logique que la vue semaine ; un jour sans aucune capacité connue
     (ni propre ni moyenne) reste neutre plutôt que coloré arbitrairement.
  - Testé en base : agrégation des tâches et de la capacité par jour exact
- **Vue jour : barre de temps réel restant (2026-08-01).** Sous la jauge
  charge/capacité de chaque jour, une seconde barre "Reste" = temps estimé
  des tâches de ce jour **moins** le temps déjà réellement chronométré sur
  ces mêmes tâches — pas seulement l'estimation brute, qui ne dit rien de ce
  qui a déjà été avancé. Le temps chronométré est agrégé **par tâche, tous
  jours confondus** (une tâche peut avoir été travaillée avant son échéance),
  contrairement à la tendance prévu/réel de la vue semaine qui rattache le
  temps chronométré à la semaine où la session a eu lieu — deux questions
  différentes. Cas de dépassement (déjà travaillé plus que l'estimation)
  affiché explicitement ("Dépassé de Xh") plutôt que masqué en "0 min", pour
  ne pas laisser croire que la tâche est bouclée. Testé en base avec deux
  tâches réelles (l'une avec du temps restant, l'autre en dépassement).
- **Suppression définitive d'un contact (2026-08-02).** Jusqu'ici, retirer un
  contact d'un client (`deleteClientUser`) ne supprimait que le rattachement
  — l'identité `Contact` restait en base indéfiniment, orpheline dès qu'elle
  n'était plus rattachée à aucun client, et **invisible partout dans
  l'admin** (`/admin/contacts` ne liste que des rattachements, pas des
  contacts bruts). C'est ce qui empêchait de "réaffecter" un contact déjà
  retiré : son identité existait toujours (bloquant la création d'un nouveau
  contact avec le même email), sans qu'il soit possible de la retrouver.
  Deux décisions prises avec le client avant de coder :
  1. **Filtre "Sans client"** sur `/admin/contacts` (badge avec le nombre de
     contacts concernés) : rend enfin visibles les contacts orphelins, avec
     une action rapide "Affecter à un client" (réutilise telle quelle
     `createClientContactAnyClient`, aucune nouvelle action nécessaire) en
     plus de la suppression définitive.
  2. **Suppression définitive toujours possible, même si le contact est
     encore rattaché à d'autres clients** (plutôt que de la limiter aux
     seuls orphelins) — avec avertissement explicite listant les clients
     concernés avant confirmation, car `ClientContact.contactId` est en
     cascade en base : supprimer un contact partagé le retire de **tous**
     ses clients d'un coup, pas seulement de celui où on l'a repéré.
  Action protégée par reconfirmation du mot de passe admin (même famille que
  `deleteClient`), sessions actives détruites avant suppression, journalisée
  dans `/admin/audit`. Testé en base : cycle complet réel (rattaché à
  2 clients → retiré des deux → redevenu orphelin → réaffecté → session
  détruite → suppression définitive confirmée en cascade).
- **Temps & rentabilité par client (2026-07-30)**, nouvelle section en bas de
  `/admin/finances`. Le temps était chronométré depuis le 2026-07-21 mais
  n'était lisible que tâche par tâche. Cette vue rapproche, sur une période
  au choix (30 jours / 12 mois / depuis le début), le temps réellement passé
  et le montant facturé, pour faire apparaître le **taux horaire réel** par
  client. Deux précautions structurantes : le taux n'est affiché que si les
  deux grandeurs sont renseignées (du temps sans facture n'est pas "0 €/h"
  mais "pas encore facturé" ; une facture sans temps suivi n'est pas un taux
  infini), et le taux global du pied de tableau n'agrège que les clients où
  les deux sont suivis — sinon un client facturé sans chrono gonflerait
  mécaniquement la moyenne. Une session à cheval sur la borne de période
  compte pour le jour où elle a commencé.
- **Carnet de contacts et accès à l'espace client dissociés (2026-07-30).**
  Jusque-là, `ClientUser` confondait deux choses : le contact chez le client
  (nom, fonction, email, téléphone) et son compte de connexion — impossible
  d'enregistrer un interlocuteur sans lui ouvrir un espace, ni de couper un
  accès sans supprimer la fiche. Les deux notions sont désormais séparées
  sur le même modèle, sans table supplémentaire :
  - `ClientUser.email` et `ClientUser.passwordHash` deviennent **nullables**
    (un contact peut n'avoir qu'un téléphone), et un nouveau champ
    `portalAccessEnabled` porte l'interrupteur d'accès.
  - Trois états lisibles dans l'admin, calculés par `contactAccessState`
    (src/lib/clients.ts) : **Contact seul** (pas d'accès), **Invitation à
    envoyer** (accès ouvert, mot de passe pas encore choisi), **Espace
    client actif**. L'état intermédiaire est volontairement distinct : un
    contact invité et jamais connecté ne doit pas passer pour opérationnel.
  - Section "Comptes de connexion" de la fiche client renommée
    **"Contacts"**. Chaque contact s'édite sur place (nom, email, téléphone,
    fonction), avec un bouton "Ouvrir/Fermer l'accès" et un bouton
    "Envoyer l'invitation" séparés — ouvrir sans inviter est un état valide.
    Fermer l'accès **conserve** le contact et son mot de passe (rouvrir ne
    demande pas de nouvelle invitation) mais révoque les sessions en cours,
    sinon la fermeture ne prendrait effet qu'à la déconnexion suivante.
  - Création d'un contact en trois modes (choix du client le 2026-07-30 :
    "les deux, au choix") : sans accès, avec invitation par email (lien de
    choix du mot de passe, même mécanique que "mot de passe oublié"), ou
    avec un mot de passe défini par l'admin.
  - Conséquences de sécurité, toutes couvertes : la connexion refuse un
    contact sans accès ouvert (`canLogIn`, message d'erreur inchangé pour ne
    pas révéler l'existence du compte) ; le formulaire public "mot de passe
    oublié" traite un contact sans accès comme inexistant ; l'usurpation
    d'espace client est refusée ; et les notifications automatiques ne
    partent qu'aux contacts ayant **à la fois** un email, l'interrupteur de
    notification activé et un accès ouvert (`notifiableEmails`, seul point
    de vérité) — ces emails disent tous "c'est disponible dans votre espace
    client", les envoyer à quelqu'un qui ne peut pas s'y connecter n'aurait
    aucun sens. La vue consolidée de `/admin/reglages` ne liste donc plus
    que les contacts ayant un accès.
  - Migration `20260730113943_contacts_client_category` : `ADD COLUMN
    portalAccessEnabled BOOLEAN NOT NULL DEFAULT false` aurait coupé l'accès
    à **tous** les comptes clients existants, un `UPDATE` explicite a été
    ajouté à la main pour rétablir `true` partout où un mot de passe
    existait déjà.
- **Catégorisation et tri des clients (2026-07-30).** Nouveau champ
  `Client.categoryId` pointant sur un `DropdownItem` de la liste
  `client_category` — donc gérée depuis `/admin/listes` comme les autres,
  avec badge coloré et ordre d'affichage gratuits, et aucune migration
  nécessaire pour ajouter une catégorie. Liste ouverte, aucun code ne
  branche sur un slug : les 6 valeurs seedées (Club, Marque, Artiste,
  Agence, Événementiel, Particulier) ne sont qu'un point de départ.
  `onDelete: SetNull` — supprimer une catégorie ne supprime pas les clients.
  Sur `/admin/clients` : recherche (portant sur le nom du client, son email
  de facturation **et** le nom/email de ses contacts — chercher "Julie" doit
  retrouver le club dont elle est la responsable), filtre par catégorie avec
  compteurs, pastille "Non catégorisés", et tri étendu à "Nombre de tâches"
  en plus de l'alphabétique et de la date d'ajout. Les compteurs des
  pastilles sont calculés sur tous les clients, pas sur le résultat filtré,
  sinon cliquer une catégorie ferait tomber les autres à zéro. Recherche,
  filtre et tri se conservent mutuellement dans l'URL.
- **Onglet "Contacts" dans le bandeau admin (2026-07-30)**, `/admin/contacts`
  : tous les contacts tous clients confondus, avec recherche (nom, email,
  téléphone, fonction), filtre par état d'accès et par client, email et
  téléphone cliquables, et lien vers la fiche du client. Volontairement en
  lecture seule : un contact se crée et se modifie depuis la fiche de son
  client, cette page sert à le **retrouver**. Le client de démonstration
  publique en est exclu (son "contact" est un compte technique).
- Administration des envois d'email par profil client (2026-07-20), pour
  éviter de spammer un contact qui n'a pas besoin d'être notifié (client
  avec plusieurs comptes de connexion) : nouveau champ
  `ClientUser.emailNotificationsEnabled`, **désactivé par défaut** (opt-in —
  ajusté le 2026-07-20 même jour, initialement activé par défaut) : un
  nouveau profil ne reçoit aucune notification tant que l'admin ne l'active
  pas explicitement. Bascule en un clic sur la fiche client (pastille
  cloche/cloche barrée, section "Comptes de connexion", même pattern que
  l'épinglage des tâches). Contrôle les notifications automatiques
  adressées aux comptes client (nouvelle tâche à valider, rappel d'échéance,
  nouveau livrable/document, relance de
  paiement, confirmation de BAT validé) — n'affecte jamais l'email de
  réinitialisation de mot de passe (sécurité, pas une notification). Vue
  consolidée ajoutée le 2026-07-20 (même jour) sur `/admin/reglages` :
  tous les comptes de connexion, tous clients confondus, regroupés par
  client avec la même bascule — pour ne pas avoir à ouvrir chaque fiche
  client un par un afin de vérifier qui est notifié.
- Historique des changements de statut d'une tâche — audit trail
  (2026-07-21) : nouveau modèle `TaskStatusHistory` (une ligne par
  changement, jamais réécrite ni supprimée — même pattern que
  `TaskRefusalHistory`), alimenté à la création de la tâche (statut initial
  "Nouveau") et à chaque changement ultérieur, admin (`setTaskStatus`) comme
  client (`validateTask`/`refuseTask`). Chaque ligne garde le statut
  atteint, la date et l'heure précises, et qui a fait le changement (nom +
  admin/client, dénormalisés pour rester lisibles même si le compte est
  supprimé plus tard). Consultable sur `/admin/taches/[taskId]`, section
  "Historique des statuts" — couvre aussi la validation de BAT, qui est un
  changement de statut comme un autre dans cet historique.
- Tâches du client de démo masquées des vues de gestion courantes
  (2026-07-21) : le client de démo public (`Client.isDemo`, voir section
  "Espace client") alimentait ses tâches d'exemple dans `/admin/taches`
  (toutes vues) et le tableau de bord (`/admin`), au milieu des vraies
  tâches. Corrigé en excluant ce client des requêtes de ces deux pages
  (nouveau filtre partagé `EXCLUDE_DEMO_CLIENT_TASKS`, `src/lib/tasks.ts`).
  Choix explicite de coder ce filtre en dur plutôt que d'ajouter un réglage
  admin dédié, pour rester simple — ses tâches restent entièrement
  consultables et gérables depuis la fiche du client de démo lui-même
  (`/admin/clients/[clientId]`), qui n'est pas concernée par ce filtre.
- Suppression de documents (2026-07-21) : jusqu'ici un document
  (devis/contrat/facture) ne pouvait être qu'ajouté, jamais supprimé.
  Nouvelle action `deleteDocument` (miroir de `deleteDeliverable`/
  `deleteAttachment` — efface aussi le fichier du stockage, pas seulement
  la ligne en base), bouton "Supprimer" ajouté sur chaque document, sur
  `/admin/documents` comme sur la fiche client.
- Suivi du temps passé par tâche (2026-07-21), avec chronomètre — jamais
  visible côté espace client. Décisions prises avec le client avant
  développement (les 4 points ci-dessous) : démarrage/arrêt uniquement
  depuis la fiche tâche (pas de bouton rapide sur les listes) ; ajout
  manuel de temps en plus du chronomètre (correction, oubli de lancer le
  chrono) ; journal détaillé des sessions (pas seulement le total) ; jauge
  colorée sur la vue Liste et la fiche tâche uniquement (pas Kanban/Par
  client). Livré :
  - Nouveau modèle `TaskTimeEntry` (une session = `startedAt`/`endedAt`,
    `endedAt: null` = session en cours). Un seul admin dans ce projet, donc
    un seul chronomètre actif à la fois : le démarrer sur une tâche arrête
    automatiquement celui en cours sur une autre tâche (`startTaskTimer`).
  - Chronomètre visible dans le header sur toutes les pages admin (pas
    seulement la fiche tâche), avec le titre de la tâche en cours, le temps
    écoulé en direct et un bouton "Arrêter".
  - Nouveau champ `Task.estimatedMinutes` (minutes, optionnel), éditable
    dans le formulaire de la fiche tâche.
  - Jauge colorée temps passé/temps estimé : vert en dessous de 80 % de
    l'estimation, orange de 80 % à 100 %, rouge au-delà — sur la colonne
    "Temps" de la vue Liste et sur la fiche tâche. Sans temps estimé
    renseigné, affiche juste le temps passé en texte (rien à comparer).
  - Sur la fiche tâche, journal des sessions (date, durée, "ajouté
    manuellement" si applicable) avec suppression individuelle, et
    formulaire d'ajout manuel de temps (date + durée en minutes) pour
    corriger un oubli de chronomètre.
  - Jamais exposé côté espace client (aucune page client n'importe ces
    champs/composants) ni dans les exports/rapports PDF existants.
- Validation/refus de BAT directement depuis l'admin (2026-07-21) : jusqu'ici
  seul le client pouvait valider/refuser un BAT depuis son espace. Ajout de
  boutons "Valider"/"Refuser" sur `/admin/taches/[taskId]`, visibles
  uniquement quand le statut est "À valider" (même formulaire de motif que
  côté client pour un refus). Décision prise avec le client avant
  développement : le client reçoit la même notification email que
  s'il avait validé/refusé lui-même, avec la mention "Validé/Refusé par
  Mikko (admin)" — l'admin ne se notifie pas lui-même dans ce cas (contre
  toujours notifié quand c'est le client qui valide/refuse).
- Échéance du jour distinguée du retard (2026-07-21) : une tâche dont
  l'échéance de livraison tombe aujourd'hui apparaissait comme "en retard"
  (rouge). Corrigé : le seuil de retard est désormais minuit du jour même
  (pas l'heure courante) — une échéance today s'affiche en bleu gras sans
  la mention "en retard", une échéance passée reste en rouge avec la
  mention. Appliqué aux 3 vues (Liste, Kanban, cartes fiche client) et au
  compteur "en retard" du tableau de bord.
- Numéros de semaine sur la vue Calendrier (2026-07-21) : chaque ligne de
  semaine affiche désormais "S27", "S28"... (numérotation ISO 8601),
  côté admin comme côté espace client (`TaskCalendarView` est partagé par
  les deux).
- Tri de la vue Clients (2026-07-21) : `/admin/clients` n'avait qu'un tri
  fixe (date d'ajout, plus récent en premier). Ajout d'un contrôle "Trier
  par" (alphabétique ou date d'ajout, croissant/décroissant), même pattern
  que le tri déjà existant sur les tâches.
- Nouveau statut "Non commencé" (2026-07-21) : ajouté entre "Nouveau" et "En
  cours" — rouvre explicitement le cycle des statuts verrouillé le
  2026-07-13, à la demande du client. Se replie sur l'étape "Nouveau" dans
  la timeline simplifiée de l'espace client (aucun changement visuel côté
  client, les deux statuts signifient "pas encore démarré" de son point de
  vue) ; a sa propre colonne sur la vue Kanban admin (générée
  automatiquement à partir de la liste des statuts, aucun code dédié
  nécessaire).
- Signalement : masquer les tâches de l'espace de démonstration des vues
  courantes (2026-07-21) — déjà livré le 2026-07-20 (`EXCLUDE_DEMO_CLIENT_TASKS`
  sur `/admin/taches` et le tableau de bord), confirmé par le client comme
  un doublon, rien à refaire.
- Module de notes internes façon Apple Notes (2026-07-23), nouvel onglet
  "Notes" du nav admin, jamais exposé côté espace client (précisé
  explicitement par le client). Trois choix tranchés avant développement :
  organisation en dossiers + épinglage (plutôt qu'une simple liste
  chronologique ou des tags), rattachement optionnel d'une note à un client
  (filtre par client dans le module, pas d'onglet dédié sur la fiche
  client), formatage riche complet (titres, gras/italique/souligné/barré,
  listes à puces/numérotées, checklists cochables, citation) via un éditeur
  Tiptap plutôt qu'un simple texte + checklists. Nouveaux modèles
  `NoteFolder` et `Note` ; page `/admin/notes` en petite SPA côté client
  (dossiers/notes/note sélectionnée en state React) avec sauvegarde
  automatique débouncée (600 ms) — pas de bouton "Enregistrer", pas de
  rechargement de page à chaque frappe, exactement le comportement d'Apple
  Notes.
- Rendre tout l'admin utilisable jusqu'à mobile (2026-07-23), à la demande
  du client ("resizer la fenêtre, adapté à la taille de l'écran"). Deux
  précisions tranchées avant développement : périmètre = tout l'admin (pas
  seulement le module Notes qui venait d'être livré) ; cible = jusqu'à
  tablette/mobile (pas seulement une fenêtre desktop réduite). Corrections
  concrètes : en-tête admin (bouton "Se déconnecter" en icône seule sous
  `sm`, évite le retour à la ligne qui le faisait déborder de la bande de
  64px) ; ligne d'actions d'un compte de connexion sur la fiche client qui
  débordait hors écran (passage en `flex-wrap`) et email de compte trop
  long qui débordait de sa carte (`break-all`) ; vue Calendrier des tâches
  (admin et espace client, composant partagé) dont la grille 8 colonnes
  faisait défiler la page entière horizontalement — encapsulée dans son
  propre conteneur à défilement, comme le Kanban et le tableau de la vue
  Liste le faisaient déjà ; module Notes passé d'un layout 3 colonnes figées
  (inutilisable sous ~900px) à une navigation à un seul panneau sur mobile
  façon Apple Notes iPhone (dossiers → notes → édition, avec retour),
  toujours 3 colonnes à partir de `md` (768px). Le reste de l'admin
  (Clients, Tâches en vue Liste, Documents, Mail, Portfolio, Listes,
  Exports, Réglages) était déjà correctement responsive (cartes empilables,
  tableaux déjà à défilement horizontal contenu) et n'a pas nécessité de
  changement.
- Épuration du tableau de la vue Liste des tâches (2026-07-23) : les
  colonnes Type/Formats/Temps, moins consultées au premier coup d'œil que
  l'échéance ou le statut, sont repliées par défaut derrière un triangle par
  ligne (`TaskTableRow`, nouveau composant client) plutôt que 3 colonnes
  toujours visibles — dépliage indépendant par ligne, pas de mémorisation
  entre rechargements. Le lien "Modifier" (dernière colonne) a été retiré :
  redondant avec le titre de la tâche, déjà cliquable vers sa fiche.
- Client de démo caché partout dans l'admin (2026-07-23), même logique que
  `EXCLUDE_DEMO_CLIENT_TASKS` mais appliquée aux requêtes qui listent des
  *clients* plutôt que des tâches (nouveau filtre partagé
  `EXCLUDE_DEMO_CLIENT`, `src/lib/clients.ts`) : liste `/admin/clients`,
  tableau de bord (compteur et "clients sans activité récente"), sélecteurs
  "Client" (Tâches, Documents, Notes, Mail, création de tâche), Réglages, et
  l'export CSV clients. Reste géré normalement depuis sa propre fiche
  (`/admin/clients/[clientId]`, qui n'utilise pas ce filtre).
- Nouvelles suggestions gestion des tâches (2026-07-23, proposées par Claude
  Code à la demande du client, 5 retenues sur 6 proposées) :
  - **Dupliquer une tâche** : bouton "Dupliquer" sur la fiche tâche
    (`duplicateTask`), recrée une tâche "Nouveau" pour le même client avec
    titre (suffixé " (copie)"), description, types, formats et temps estimé
    — sans dates ni historique/livrables/pièces jointes/commentaires/temps
    passé, spécifiques à l'exécution de l'originale. Redirige vers la copie.
  - **Checklist par tâche** : nouveau modèle `TaskChecklistItem`, section
    "Checklist" sur la fiche tâche (sous-étapes cochables, ex. "logo reçu"),
    ajout/coche/suppression, jamais exposée côté espace client.
  - **Actions groupées sur la vue Liste** : case à cocher par ligne + "tout
    sélectionner", barre d'actions apparaissant dès qu'une tâche est
    sélectionnée (changer le statut ou archiver plusieurs tâches en une
    fois) — `bulkSetTaskStatus`/`bulkArchiveTasks`, qui réutilisent
    `setTaskStatus`/`archiveTask` par tâche (mêmes notifications et
    historique que les actions individuelles).
  - **Pastille de compteur sur "Tâches" dans le nav admin** : nombre de
    tâches en retard + à valider, visible sans ouvrir la page (même calcul
    que les compteurs du tableau de bord).
  - **Glisser-déposer dans le Kanban** : déjà livré précédemment (pas une
    nouvelle demande, juste reconfirmé) — chaque carte est `draggable`,
    dépose sur une colonne = `setTaskStatus`, avec repli clavier/tactile via
    le menu déroulant de statut sur la carte.
- **Pense-bête sur `/admin/taches`** (2026-08-27) : nouveau modèle
  `ScratchpadItem` (`id`, `label`, `sortOrder`, `createdAt` — pas de champ
  `adminId`, la liste est partagée entre tous les comptes admin, ni de
  champ `done`, puisqu'un item coché est supprimé directement plutôt que
  marqué terminé). Nouveau composant client `src/components/admin/
  scratchpad.tsx` (état local optimiste, même schéma que
  `TaskChecklist` — ajout/coche avec mise à jour immédiate côté client
  puis Server Action en arrière-plan) et `src/lib/actions/scratchpad.ts`
  (`addScratchpadItem`/`removeScratchpadItem`, `verifyAdminSession` sur
  les deux). Rendu dans `src/app/admin/(protege)/taches/page.tsx`, juste
  au-dessus du sélecteur de vue — donc avant le `if (view === ...)` qui
  choisit entre Liste/Kanban/Calendrier/Archivées, pour rester visible sur
  les 4. `sortOrder` décrémenté à chaque ajout pour que le plus récent
  remonte en tête (`ORDER BY sortOrder ASC`), comme Google Tasks.
- Signalement : page blanche en envoyant un JPG et un MP4 ensemble en
  livrable (2026-07-24). Le code de validation par type/taille était
  correct (les deux types sont autorisés), mais rien n'attrapait une
  exception venant du stockage ou de la mémoire serveur pendant l'envoi —
  elle remontait donc telle quelle jusqu'à l'écran d'erreur générique de
  Next.js (page blanche), au lieu d'un message dans le formulaire. Corrigé :
  `uploadDeliverable` et `uploadAttachment` (src/lib/actions/files.ts)
  attrapent maintenant ce type d'échec et renvoient un message clair
  ("réessayez avec moins de fichiers à la fois, ou un par un"). Ajout au
  passage d'un `src/app/admin/error.tsx` : filet de sécurité pour tout le
  reste de l'admin, qui n'avait jusqu'ici aucun écran d'erreur habillé
  (n'importe quelle exception non gérée ailleurs affichait la même page
  blanche par défaut).
- Nouvelles suggestions côté backend (2026-07-24, proposées par Claude Code
  à la demande du client, 4 retenues sur 5 — la relance automatique de
  factures impayées écartée) :
  - ~~**Pastille de compteur sur "Mail" dans le nav**~~ — **supprimée avec
    l'onglet Mail le 2026-07-30** (voir plus haut), ainsi que la fonction
    `getUnreadThreadCount` qui la calculait. Description d'origine : nombre
    de fils Gmail non lus, tous clients confondus, mis en cache 60s en
    mémoire process pour limiter les appels Gmail API.
  - **Panneau sécurité dans Réglages** : les tentatives de connexion
    échouées (`LoginAttempt`, déjà utilisées pour bloquer le brute-force)
    n'étaient jusqu'ici affichées nulle part ; nouvelle section "Sécurité"
    listant les 10 dernières tentatives échouées des 7 derniers jours, avec
    mise en évidence si le compte admin est concerné.
  - **Rappels sur une note** : nouveaux champs `Note.reminderAt`/
    `reminderSentAt`, sélecteur de date dans l'éditeur d'une note, nouvelle
    vue "Rappels" dans le module Notes (triée par échéance, pastille de
    compteur pour les rappels du jour ou en retard). Nouveau cron quotidien
    (`/api/cron/note-reminders`, 7h, même protection `CRON_SECRET` que la
    purge des livrables) envoyant un email récapitulatif pour les rappels
    arrivés à échéance.
  - **Export complet en un clic** : nouveau bouton "Exporter toutes mes
    données (ZIP)" sur `/admin/exports`, regroupant les 3 CSV (clients,
    tâches — et un nouvel export documents, qui n'existait pas encore) dans
    une seule archive. Écriture ZIP maison (`src/lib/zip.ts`, méthode
    "stored") plutôt qu'une dépendance dédiée, pour quelques fichiers texte.
- Signalement : l'envoi de plusieurs livrables d'un coup ("13 livrables pour
  8,4 Mo") faisait ramer l'admin (2026-07-24). Cause : la grille de fichiers
  (`FileGrid`, livrables et pièces jointes) affichait chaque vignette avec
  l'image **originale en pleine résolution** (juste réduite en CSS dans un
  carré de 112px) — une dizaine de photos, c'est une dizaine de téléchargements
  et décodages d'images complètes rien que pour les aperçus. Corrigé : nouvelle
  vignette générée à la volée (`src/lib/thumbnail.ts`, `sharp`, 320px, WEBP,
  orientation EXIF corrigée), servie via `?thumb=1` sur les routes de
  livrables/pièces jointes (après filigrane le cas échéant pour les BAT vus
  par le client, jamais avant), plus `loading="lazy"`. Le lightbox (clic sur
  la vignette) continue d'utiliser l'image d'origine en pleine résolution.
- Démarrer/arrêter le chronomètre directement depuis la vue Liste des
  tâches (2026-07-24), sans ouvrir la fiche tâche : nouveau
  `TaskTimerIconButton` (icône lecture/stop, à côté de l'épingle), même
  règle qu'ailleurs — démarrer sur une tâche arrête automatiquement le
  chrono d'une autre tâche s'il y en avait un en cours. Cela rouvre un choix
  pris le 2026-07-21 ("démarrage/arrêt sur la fiche tâche uniquement") à la
  demande explicite du client ; la version complète avec le temps écoulé en
  direct reste sur la fiche tâche.
- Compteur "Tâches" du tableau de bord corrigé (2026-07-28) : affichait le
  total de toutes les tâches, y compris "Terminé" — désormais le grand
  nombre est celui des tâches **en cours** (hors "Terminé"), le total
  complet affiché en petit en dessous.
- **Nouveau module Prospection (CRM léger), 2026-07-28** : nouvel onglet
  "Prospection" dans le bandeau admin (entre "Clients" et "Tâches"), avec
  pastille de compteur (relances dues aujourd'hui/en retard, même
  convention que "Tâches"/"Mail"). Nouveau modèle `Prospect` (nom,
  entreprise, adresse, téléphone, email, Instagram, notes) et nouvelle liste
  de statuts verrouillée (5 valeurs, même principe que les statuts de tâche) :
  **À faire → En cours → Discussions en cours → Fermé / Archivé**. Livré :
  - `/admin/prospection` : liste avec filtres (statut, recherche texte) et
    bascule Liste/Kanban (glisser-déposer natif, même pattern que le Kanban
    des tâches).
  - `/admin/prospection/nouveau` et fiche prospect
    (`/admin/prospection/[id]`) : création/édition, changement de statut,
    suppression (`DeleteButton`, même pattern que documents/livrables).
  - **Relances** : date de relance par prospect (préremplie depuis un
    nouveau réglage `AppSettings.prospectReminderDefaultDays`, éditable/
    effaçable sur `/admin/reglages`), alerte email **à l'admin** (pas au
    prospect) à échéance via un nouveau cron quotidien
    (`/api/cron/prospect-reminders`, même garde `CRON_SECRET` que les crons
    existants), plus un bouton "Envoyer une alerte maintenant" pour une
    relance manuelle immédiate.
  - **Envoi d'email** à un prospect directement depuis sa fiche, via le
    Gmail de l'admin déjà connecté (même composeur que pour les clients) —
    message de repli clair si Gmail n'est pas connecté.
  - **Conversion en client** ("Convertir en client") : crée un `Client` (et
    un `ClientUser` si un email est renseigné, avec mot de passe aléatoire
    puis email "définissez votre mot de passe" — jamais de mot de passe en
    clair choisi par l'admin), marque le prospect "Fermé" et le relie au
    client créé (jamais supprimé).
  - **Recherche automatique de prospects par IA** : bouton sur
    `/admin/prospection` qui interroge l'API Anthropic (recherche web) pour
    trouver et ajouter directement des prospects réels correspondant à une
    description libre (ex. "photographes de mariage à Lyon") — consigne
    stricte de ne jamais inventer de coordonnées, déduplication contre les
    prospects existants. Masqué proprement si `ANTHROPIC_API_KEY` n'est pas
    configurée (guide dédié : `GUIDE_PROSPECTION_IA.md` — contrairement aux
    autres services externes du projet, celui-ci n'est pas gratuit, facturé
    à l'usage par Anthropic). **Branchée le 2026-09-08** : compte, facturation
    et clé créés par le client lui-même sur console.anthropic.com (étapes
    hors de portée de Claude Code — création de compte et informations de
    paiement), clé transmise en chat puis posée en variable d'environnement
    locale (`.env`, non versionné) et sur Scalingo
    (`scalingo env-set ANTHROPIC_API_KEY=...` + redémarrage).
  - **Qualification enrichie de la recherche IA (2026-09-08)** : le premier
    prompt ne demandait que nom/société/adresse/téléphone/email/Instagram/
    site — `city`, `instagramUrl`, `whatsappUrl` et `activityLevel`
    (colonnes réellement affichées sur `/admin/prospection`, alimentées
    jusque-là uniquement par l'import CSV/Sheets) restaient donc toujours
    vides pour un prospect trouvé par l'IA, y compris "Ville" (qui alimente
    aussi la carte de prospection). Prompt réécrit pour documenter chaque
    prospect plus en profondeur (croiser site + réseaux avant de répondre) et
    remplir ces champs quand un indice concret les confirme — jamais deviné,
    même règle stricte qu'avant. Nouveau champ IA `matchReason` (une phrase
    fondée sur ce qui a été observé, ex. "identité visuelle datée, forte
    communauté Instagram sans direction artistique") ajoutée à la note du
    prospect à la création, pour que l'admin voie d'un coup d'œil pourquoi la
    fiche a été retenue. Consigne "qualité plutôt que quantité" ajoutée : mieux
    vaut renvoyer moins de prospects mais bien renseignés.
  - **Déduplication renforcée (2026-09-08)** : la comparaison contre la liste
    déjà en base (recherche IA **et** import CSV/Sheets, même logique
    désormais partagée dans `src/lib/prospect-dedup.ts`) ne se limitait
    auparavant qu'à l'email et l'identifiant Instagram, comparés tels quels
    en minuscules — un doublon passait entre les mailles dès que le format
    différait d'une source à l'autre ("@handle" contre URL de profil
    complète, "+33 6 ..." contre "06 ...") ou qu'aucun des deux champs
    n'était rempli deux fois. Comparaison désormais sur email/Instagram
    (identifiant ou URL, normalisés)/site (nom d'hôte, sans "www.")/
    téléphone (chiffres seuls, indicatif international ramené à 0), avec un
    repli nom-ou-société + ville si aucun identifiant ne concorde. Couvre
    aussi les doublons entre résultats d'un même appel IA (jamais gérés
    avant cette révision, seul l'import CSV/Sheets le faisait).
  - **Pré-remplissage depuis Mikko Hub (2026-09-12)** : `/admin/prospection/
    nouveau` et `/admin/clients/nouveau` acceptent désormais des paramètres
    d'URL facultatifs (`nom`, `email`, `societe`, `telephone`, `notes` pour
    le prospect ; `nom`, `email`, `notes` pour le client) qui pré-remplissent
    le formulaire — destiné à un outil externe du client, **Mikko Hub**
    (ex. créer une fiche depuis l'expéditeur d'un email, sans ressaisir ses
    coordonnées). Purement additif : sans paramètre, les deux pages se
    comportent exactement comme avant. Développé et poussé sur une branche
    GitHub (`claude/hub-bridge`) par une autre session Claude Code, relu
    (`tsc`/lint/build propres) et fusionné dans `main` après confirmation
    explicite du client.
  - **Signalement trouvé et corrigé pendant les tests de cette
    fonctionnalité** : l'envoi d'un email (prospect ou client) plantait
    entièrement la page si le token Gmail de l'admin était expiré/révoqué
    (`invalid_grant`) — seul le cas "jamais connecté" était géré proprement
    avant. Corrigé à la source (`getGmailClient` dans `src/lib/gmail.ts`),
    ce qui corrige aussi le même risque latent sur l'envoi d'email côté
    fiche client, pas seulement Prospection.
  - **Mini fil d'historique par prospect** (2026-07-28, suggestion retenue) :
    nouveau modèle `ProspectActivity` (une ligne par évènement, jamais
    réécrite ni supprimée — même esprit que `TaskStatusHistory`), affiché en
    ordre chronologique inverse sur la fiche prospect, section "Historique".
    Trace la création, chaque changement de statut (liste, fiche ou Kanban),
    chaque email envoyé, chaque relance (manuelle ou automatique via le
    cron) et la conversion en client.
  - **Lien direct vers la fiche client convertie** (2026-07-28, suggestion
    retenue) : une fois un prospect converti, "Voir la fiche client →"
    s'affiche directement sur sa ligne dans la vue Liste et sur sa carte
    dans le Kanban (pas seulement sur sa propre fiche), pour y accéder sans
    ouvrir le prospect d'abord.
  - **Vue Liste façon tableur éditable, 2026-08-17** : nom, entreprise,
    téléphone, email, Instagram et date de relance s'éditent désormais
    directement dans chaque cellule de `/admin/prospection` (enregistrement
    au blur/changement, sans ouvrir la fiche), même principe que le champ de
    date déjà éditable en place sur `/admin/finances` et
    `/admin/documents`. La pastille de statut reste le même
    `ProspectStatusSelect` que le Kanban. Le nom ne peut pas être vidé
    (champ requis, cellule ignorée si laissée vide) ; une cellule email
    invalide est ignorée plutôt qu'enregistrée. La fiche complète (notes,
    envoi d'email, historique, suppression) reste accessible en un clic via
    une icône en fin de ligne.
  - **Quatre nouveaux champs prospect, 2026-08-17** : `Prospect.city`
    (Ville), `Prospect.activityLevel` (note libre sur l'activité/l'audience,
    ex. "Très actif — 254 posts", distinct de `ProspectActivity` le fil
    d'historique), `Prospect.instagramUrl` (lien direct vers le profil, en
    plus du champ `instagram` existant qui garde le "@compte") et
    `Prospect.whatsappUrl` (lien `wa.me` direct) — déclenché par un fichier
    de repérage terrain réel (tableur ~90 lignes de clubs/lieux) fourni par
    le client, dont ces colonnes ne correspondaient à aucun champ existant.
    Choix confirmé avant de coder : nouveaux champs dédiés (visibles et
    éditables dans le tableau) plutôt que tout regrouper dans "Notes".
    Colonnes ajoutées à la vue Liste (tableur), à la fiche prospect
    (`ProspectForm`) et à l'import CSV.
  - **Import CSV enrichi pour ces 4 champs + repli sur une colonne "Contact"
    combinée, 2026-08-17** : `COLUMN_SYNONYMS` reconnaît désormais
    "Ville"/"Lien Instagram"/"Lien WhatsApp"/"Activité" (et "Établissement"
    comme synonyme de "Nom") — le fichier réel du client utilise ces
    intitulés tels quels. Une colonne "Contact" mélangeant téléphone(s) et
    email sur une même cellule (cas réel : `"03 28 50 90 28 / 07 86 47 01
    41 / contact@lemanoir.fr"`) est désormais scindée automatiquement
    (premier téléphone + premier email trouvés par expression régulière),
    tout numéro/texte en trop étant reversé dans les notes plutôt que perdu
    — seulement en repli, si les colonnes "Téléphone"/"Email" dédiées sont
    absentes. **Décision assumée** : "activite" était auparavant un
    synonyme de `company` (label du formulaire "Entreprise / activité") ;
    retiré de `company` et réservé à `activityLevel`, plus littéral une
    fois qu'un vrai fichier de référence existe — changement de
    comportement sur ce synonyme précis, aucun autre. Modèle CSV
    téléchargeable (`public/modele-import-prospects.csv`) mis à jour avec
    les nouvelles colonnes.
- **Guide client PDF ("mode d'emploi"), 2026-07-28** : nouveau bouton
  "Télécharger le mode d'emploi (PDF)" sur `/admin/reglages`, section "Mode
  d'emploi client". Document généré à la volée (`@react-pdf/renderer`, même
  thème/police que le rapport de tâches existant, désormais factorisé dans
  `src/components/pdf/pdf-theme.ts`) expliquant chaque onglet de l'espace
  client (connexion, application installable, accueil, à valider, suivi,
  calendrier, livrables, administratif, suggestion, mon compte) avec une
  illustration fidèle à l'interface réelle par section. Choix confirmé par
  le client : PDF téléchargeable uniquement (pas de page d'aide intégrée à
  l'espace client).
- **Validation logicielle (VSI) permanente, 2026-07-28** : nouveau document
  `VALIDATION.md` à la racine, même esprit que `CAHIER_DES_CHARGES.md` —
  cas passants et cas bloquants réellement testés, par fonctionnalité, mis
  à jour à chaque livraison désormais (règle ajoutée dans `CLAUDE.md`).
  Portée de cette première version : les fonctionnalités livrées le
  2026-07-28 seulement (l'historique complet n'a pas été rejoué
  rétroactivement).
- **Verrou paiement sur les livrables finaux, 2026-08-21** : accès aux
  livrables finaux (jamais les BAT, toujours visibles pour validation)
  conditionnable au paiement, activable par client (réglage par défaut pour
  tous ses évènements, case à cocher "Paiement requis avant l'accès aux
  livrables finaux" sur la fiche client) et/ou évènement par évènement
  (exception ponctuelle sur la fiche tâche : "Suivre le réglage client" /
  "Toujours verrouillé" / "Toujours débloqué" — le réglage évènement prime
  toujours sur celui du client). Quatre décisions confirmées avec le client
  avant de coder : (1) granularité à l'évènement, pas au fichier individuel ;
  (2) le réglage client est un défaut avec exceptions par évènement, pas deux
  interrupteurs indépendants ; (3) le déblocage est une **confirmation
  manuelle par l'admin** ("Marquer comme payé" sur la fiche tâche,
  annulable), volontairement indépendante du système de facturation — un
  évènement peut être débloqué avant même qu'une facture existe, ou laissé
  verrouillé après un paiement en ligne si l'admin veut garder la main ; (4)
  le client bloqué voit un message l'informant qu'un paiement est requis.
  Nouveaux champs `Client.requirePaymentForDeliverables`,
  `Task.deliverablesLockOverride`, `Task.deliverablesPaymentConfirmedAt` —
  calcul centralisé dans `src/lib/payment-locks.ts`. Verrou appliqué à deux
  endroits : l'affichage (`/espace-client/livrables`) **et** le
  téléchargement lui-même (`/api/fichiers/livrables/[id]`, code 402), pour
  qu'un lien direct ne contourne pas le blocage.
  - **Correction du 2026-08-22, "il ne s'agit pas de factures mais bien de
    paiement, on fera les liens aux factures beaucoup plus tard"** : le
    message côté client renvoyait vers `/espace-client/administratif` (les
    factures) avec le bouton "Voir mes factures et payer" — supprimé,
    laissant seulement le message d'attente de paiement, pour ne pas
    laisser croire à un lien avec une facture réelle qui n'existe pas
    encore.
- **Verrou paiement "avant de travailler", 2026-08-22** : même mécanique que
  le verrou livrables ci-dessus (réglage par défaut par client + exception
  ponctuelle par évènement, confirmation manuelle indépendante de la
  facturation), mais appliqué en amont plutôt qu'en aval : case à cocher
  "Paiement requis avant de commencer le travail" sur la fiche client,
  contrôle identique sur la fiche tâche (affiché seulement tant que la
  tâche est au statut "Nouveau", puisque le verrou ne concerne que le
  démarrage). Deux points confirmés avant de coder : (1) interrupteur
  manuel comme le verrou livrables, pas de bouton de paiement réel Stripe/
  PayPal pour ce lot (resterait à faire si besoin plus tard) ; (2)
  **blocage réel**, pas un simple rappel visuel — `setTaskStatus` refuse
  désormais toute sortie du statut "Nouveau" tant que le paiement n'est pas
  confirmé (Kanban glisser-déposer et sélecteur de statut inclus, les deux
  appellent la même fonction). Nouveaux champs
  `Client.requirePaymentBeforeWork`, `Task.workLockOverride`,
  `Task.workPaymentConfirmedAt`. Purement un contrôle interne admin, sans
  volet client-facing dans ce lot (non demandé). `src/lib/payment-locks.ts`
  (renommé depuis `deliverables-lock.ts`, qui ne portait plus que la
  moitié de la logique) centralise désormais les deux calculs
  (`isDeliverablesLocked`/`isWorkLocked`), et `TaskPaymentLockControl` sert
  les deux contrôles via une prop `kind`.
- **Deuxième moyen de paiement en ligne : PayPal, 2026-08-21** : à la
  demande explicite du client pendant la conception du verrou paiement
  ci-dessus ("est-ce possible avec PayPal ou Revolut ?"), PayPal ajouté **en
  plus** de Stripe (les deux boutons "Payer"/"Payer avec PayPal" s'affichent
  côte à côte sur `/espace-client/administratif` si les deux sont
  configurés) — Revolut écarté pour l'instant (compte Business avec accès
  API requis, non disponible sur tous les plans). Intégration via l'API REST
  PayPal Orders v2 en appel direct (`fetch`, pas de SDK Node officiel
  maintenu, contrairement à Stripe) — voir `src/lib/paypal.ts`. Capture au
  retour du paiement (`/api/paypal/capture`) plutôt qu'un webhook séparé :
  plus simple à configurer côté PayPal (aucune URL à déclarer dans leur
  tableau de bord), au prix de ne pas confirmer un paiement si le client
  ferme l'onglet avant d'être redirigé — limite connue, voir
  `VALIDATION.md`. `PAYPAL_CLIENT_ID`/`PAYPAL_CLIENT_SECRET` absents =
  bouton masqué proprement, même dégradation que Stripe.

## 4. Module Community management (spécifié le 2026-09-18, livraisons 1 et 2 et compléments livrés le même jour)

Demande du client : "créer un module community management … réaliser un
mini cahier des charges … regarder les bonnes pratiques et fonctionnement
du métier avant". Étude du métier menée d'abord (sources : guides métier
CM freelance, outils de référence du marché Planable/Agorapulse/Sked,
documentation des API Meta et TikTok — voir le journal), puis 3 arbitrages
soumis et tranchés par le client :

- **Pour qui** : pour **ses clients**, en prestation (pas pour ses propres
  réseaux). Calendrier par client, validation dans l'espace client.
- **Périmètre V1** : **phase 1 seule** — aucune connexion aux réseaux
  sociaux, aucune publication automatique.
- **Réseaux gérés** : Instagram, Facebook, TikTok, LinkedIn. Sans
  publication automatique en V1, aucun des quatre ne pose de contrainte
  d'API — ce sont des réseaux cibles dans le calendrier.

**Cycle métier retenu** (standard de la profession, reproduit tel quel) :
stratégie → création → relecture interne → **validation client** →
programmation/publication → animation et **reporting mensuel**.

### 4.1 Fonctionnalités de la V1

- **Publication** (nouvelle entité) : client, réseau(x) ciblé(s), format
  (post, carrousel, story, reel/vidéo), texte, visuels/vidéos, hashtags,
  date et heure prévues, lien du post une fois publié.
- **Statuts** : Idée → Rédaction → À valider → Validé → Publié, plus
  "À modifier" en cas de refus client (même logique que le cycle BAT).
- **Calendrier éditorial par client** côté admin (réutilise la vue
  Calendrier existante), filtrable par réseau et par statut.
- **Onglet "Réseaux sociaux" dans l'espace client** : le client voit son
  planning et **valide ou refuse chaque publication avec motif** —
  réutilise le workflow de validation des BAT, emails de notification
  compris.
- **Aperçu façon réseau** : rendu du post tel qu'il apparaîtra, et
  prévisualisation de la grille du profil Instagram.
- **Créneaux récurrents** : ex. "chaque jeudi, flyer de la soirée du
  samedi". **Arbitrage du client (livraison 2) : "simple rappel"** —
  aucune publication n'est créée automatiquement ; un email arrive avant
  chaque créneau avec un lien qui pré-remplit la publication.
- **Lien avec les tâches** : une tâche de création (ex. flyer) terminée
  peut devenir une publication sans ressaisie des visuels.
- **Rappel de publication** à l'heure prévue (email à l'admin) ; l'admin
  publie lui-même depuis l'application native du réseau, puis colle le lien
  du post, qui passe la publication en "Publié".
- **Bibliothèque par client** : piliers de contenu (ligne éditoriale),
  banques de hashtags, modèles de textes réutilisables.
- **Rapport mensuel PDF** par client, à la DA du site (même générateur
  que le récapitulatif mensuel) : publications du mois + indicateurs
  saisis à la main (abonnés, portée, taux d'engagement). **Arbitrage du
  client (livraison 2) : "global par client"** — un jeu de chiffres par
  client et par mois, pas par publication ni par réseau.
- **Rédaction assistée par IA** (ajoutée en livraison 2) : proposition de
  légende et de hashtags selon la ligne éditoriale et le ton du client.

### 4.2 Hors V1, explicitement

- **Publication et statistiques automatiques Instagram/Facebook** (API
  Meta) — phase 2 éventuelle. Contraintes relevées : comptes clients
  obligatoirement professionnels et reliés à une page Facebook, validation
  de l'application par Meta (2 à 4 semaines) dès lors qu'on connecte les
  comptes de tiers.
- **Publication automatique TikTok** — déconseillée : tant que
  l'application n'a pas passé l'audit TikTok, toute publication via l'API
  reste privée, et le reste même après l'audit.
- **Boîte de réception unifiée** (commentaires/messages) — chantier très
  lourd, les applications natives font mieux.

### 4.3 Réutilisation de l'existant

Workflow de validation BAT, vue Calendrier partagée admin/client,
stockage S3 et vignettes, notifications email par contact, générateur PDF
du récapitulatif mensuel, clé Anthropic (rédaction de texte assistée
possible), chronomètre et rapport Temps & rentabilité (temps passé par
client en CM).

### 4.4 Livraison 1 — le cœur (livrée le 2026-09-18)

Découpage proposé au client et accepté : **livraison 1 = cœur** (fiche
publication, calendrier, validation client, rappels), **livraison 2 =
confort** (aperçu façon réseau et grille Instagram, créneaux récurrents,
lien depuis une tâche, bibliothèque par client, rapport mensuel PDF).

- **Données** : nouveaux modèles `SocialPost` (client, titre, réseaux,
  format, texte, hashtags, date prévue, statut, motif de refus, dates de
  validation/publication, lien du post publié, rappel envoyé) et
  `SocialPostMedia` (visuels ordonnés). Migration purement additive
  (`20260918043028_add_social_posts`, deux nouvelles tables).
- **Admin — onglet "Réseaux"** (`/admin/reseaux`, 9 → 10 onglets, placé
  après "Tâches") avec pastille = publications validées dont l'heure est
  arrivée. Vue **Liste** en trois sections ("À publier maintenant", "En
  préparation et à venir" avec mention "En retard" si la date est passée
  sans validation, "Publiées") et vue **Calendrier** (réutilise le
  calendrier des tâches), filtres client / réseau / statut.
- **Fiche publication** (`/admin/reseaux/[id]`) : bloc "Suivi" qui
  n'affiche que les actions pertinentes à chaque étape (brouillon →
  envoyer au client ; à valider → valider au nom du client ; validée →
  coller le lien et marquer publiée ; publiée → revenir en rédaction si
  erreur), visuels dans l'ordre du carrousel (numérotés, réordonnables par
  flèches, ajout par glisser-déposer), formulaire de contenu, suppression (fichiers compris).
- **Espace client — onglet "Réseaux sociaux"**, affiché **uniquement si
  le client a au moins une publication visible** (un client sans cette
  prestation ne voit pas d'onglet vide), avec pastille = publications à
  valider. Sections "À valider", "En cours de modification", "Validées, à
  venir", "Publiées". Le client **ne voit jamais les brouillons** ("Idée",
  "Rédaction") — règle appliquée aussi à la route des fichiers, pour
  qu'un lien direct ne la contourne pas.
- **Emails** : au client quand une publication lui est soumise ; à
  l'admin quand le client valide ou demande une modification (motif
  inclus) ; rappel "à publier maintenant" à l'admin.
- **Rappel horaire** : nouvelle tâche planifiée toutes les heures
  (`/api/cron/social-post-reminders`, même garde `CRON_SECRET`), limitée
  aux publications **validées** — une publication non validée n'est pas
  publiable, elle apparaît "En retard" plutôt que de déclencher un email
  par heure. Rappel remis à zéro si la date change.
  **Limite Scalingo découverte au déploiement** : 5 tâches planifiées
  maximum par application — le premier déploiement de cette livraison a
  échoué pour cette raison (6ᵉ tâche). Les tâches de même nature sont
  désormais regroupées dans une seule tâche qui enchaîne les appels
  (purges livrables + sessions à 3 h UTC, rappels notes + prospects à 7 h
  UTC) : 4 tâches au lieu de 6, avec de la marge pour la suite. Chaque
  appel garde son `|| true`, un échec du premier n'empêche pas le second
  (vérifié). Aucune route n'a changé.
- **Heure de Paris explicite** : le serveur de production tourne en UTC
  (vérifié). Saisie, affichage et regroupement par jour passent tous par
  le fuseau Europe/Paris, sinon une publication prévue "jeudi 18 h"
  serait décalée d'une à deux heures, et une publication à 0 h 30
  tomberait la veille dans le calendrier.
- **Fichiers** : JPG, PNG, WEBP, MP4, mêmes plafonds que les livrables
  (50 Mo par fichier, 80 Mo par envoi — contrainte mémoire du conteneur),
  contenu vérifié contre le type déclaré, vidéos servies avec prise en
  charge `Range` (lecture sur Safari iOS).
- **Défaut React 19 trouvé en test et corrigé** : un formulaire envoyé via
  `<form action>` est réinitialisé après chaque action, erreur de
  validation comprise — toute la saisie était perdue, et une liste
  déroulante revenait visuellement à sa valeur initiale pendant que
  l'état interne gardait l'ancienne (un second envoi aurait enregistré la
  mauvaise valeur sans rien signaler). Les formulaires du module envoient
  désormais à la main, ce qui supprime la réinitialisation. Le même
  défaut touchait tous les autres formulaires de l'app — corrigé le même
  jour, voir le journal.

### 4.5 Livraison 2 — confort et IA (livrée le 2026-09-18)

Choisie par le client parmi les suggestions ("Livraison 2 Réseaux + IA"),
avec deux arbitrages : créneaux en **simple rappel**, rapport **global par
client**.

- **Données** : quatre nouveaux modèles, tous réservés à l'admin —
  `SocialClientProfile` (ligne éditoriale, ton de la marque),
  `SocialLibraryItem` (groupes de hashtags et modèles de texte),
  `SocialRecurringSlot` (jour ISO, heure de Paris, réseaux, format, jours
  de rappel, actif, dernière occurrence rappelée) et `SocialMonthlyStats`
  (abonnés, portée, interactions, commentaire — un seul jeu par client et
  par mois). Plus `SocialPost.sourceTaskId` (tâche d'origine, remis à vide
  si la tâche est supprimée). Deux migrations purement additives.
- **Page "Réglages réseaux" par client** (`/admin/reseaux/clients/[id]`),
  accessible par "Réglages du client" sur `/admin/reseaux` (quand un
  client est filtré) et depuis chaque fiche publication : ligne éditoriale
  et ton, groupes de hashtags, modèles de texte, créneaux récurrents
  (prochaine occurrence, pause/réactivation, suppression), chiffres
  mensuels (évolution des abonnés par rapport au mois précédent **saisi
  et consécutif**, taux d'engagement, lien vers le PDF). Rien de cette page
  n'est visible du client.
- **Formulaire de publication** : rappel repliable de la ligne éditoriale
  et du ton, insertion d'un modèle de texte en un clic (ajouté à la suite
  du texte existant), ajout d'un groupe de hashtags **sans doublon**
  (comparaison insensible à la casse).
- **Rédaction assistée par IA** (bouton "Proposer avec l'IA") : propose
  une légende + des hashtags à partir du titre, du format, des réseaux, du
  texte déjà saisi (brouillon ou notes), de la ligne éditoriale, du ton et
  des groupes de hashtags du client. **Proposition seulement** : l'admin
  choisit "Utiliser ce texte" / "Ajouter ces hashtags" / "Ignorer", rien
  n'est remplacé sans action de sa part. Consigne donnée au modèle de ne
  jamais inventer d'information absente du brief (il laisse des repères
  `[date]`, `[lieu]`). Modèle `claude-opus-5` par défaut (même variable
  `ANTHROPIC_MODEL` que la prospection pour le changer), sortie structurée
  validée, repli automatique côté serveur si le modèle refuse une demande.
  Sans `ANTHROPIC_API_KEY`, message clair et aucune erreur.
- **Créneaux récurrents — simple rappel** : email à l'admin **à 8 h
  (Paris) le jour du rappel** (N jours avant le créneau, réglable de 0 à
  30), avec un lien vers une nouvelle publication pré-remplie (client,
  titre, format, réseaux, date). Un créneau matinal rappelé le jour même
  est rappelé 1 h avant (sinon 8 h tomberait après). Un seul email par
  occurrence ; **aucun email si une publication existe déjà ce jour-là
  (heure de Paris) pour ce client**. Traité par la tâche horaire existante
  `/api/cron/social-post-reminders` — **pas de nouvelle tâche planifiée**
  (limite Scalingo de 5, 4 utilisées).
- **Création depuis une tâche** : bouton "Créer une publication réseaux
  sociaux (N visuels)" sur la fiche tâche quand elle a des livrables
  **finaux** image ou MP4 (les BAT et autres fichiers sont ignorés, 10
  maximum). Les fichiers sont **copiés** (nouvelles clés de stockage) :
  supprimer la tâche ou la publication n'affecte pas l'autre. Format
  déduit (carrousel si plusieurs images, reel si vidéo, post sinon). La
  tâche liste les publications déjà créées depuis elle ; la publication
  affiche sa tâche d'origine.
- **Aperçu façon Instagram** (fiche publication admin et cartes de
  l'espace client) : avatar, visuel 4:5, compteur et points de carrousel,
  légende tronquée à 125 caractères avec "plus" ; côté client, texte
  complet dépliable et tous les visuels. **Vue "Grille Instagram"** sur
  `/admin/reseaux` (un client doit être choisi) : publications Instagram
  datées hors stories, de la plus récente à la plus ancienne, les
  publications pas encore en ligne marquées de leur date prévue.
- **Rapport mensuel PDF** (`/api/exports/reseaux?clientId&annee&mois`,
  admin uniquement, journalisé comme les autres exports) : chiffres du
  mois (abonnés + évolution, portée, interactions, taux d'engagement =
  interactions ÷ portée, nombre de publications), commentaire du mois,
  publications **marquées publiées dans le mois en heure de Paris**, avec
  vignette JPEG du premier visuel, extrait de légende et lien. Un chiffre
  non saisi s'affiche "—" (jamais 0). Vignettes générées une par une et
  plafonnées à 40 (mémoire du conteneur).

### 4.6 Catégories, notes, créations demandées, calendrier (2026-09-18)

Demande du client : catégories paramétrables, calendrier qui ne s'élargit
plus avec les textes, notes sur chaque publication, et "demander une
infographie / un contenu" créant une tâche dont l'avancement se voit sur
les cartes. Quatre arbitrages tranchés par le client (options
recommandées retenues à chaque fois) :

- **Catégories** : **une seule par publication, admin uniquement**.
  Nouvelle liste paramétrable "Catégories de publication" dans
  `/admin/listes` (valeurs de départ : Flyer soirée, Contenu food, Contenu
  club — renommables, recolorables, supprimables ; supprimer une catégorie
  laisse les publications sans catégorie). Sélecteur dans le formulaire,
  badge sur la fiche et la liste, ligne dans le calendrier, nouveau filtre
  "Catégorie" sur `/admin/reseaux`. Jamais affichée au client.
- **Notes** : **notes internes** — fil daté sur chaque publication
  (ajout, suppression), visible de l'admin seul ; nombre de notes rappelé
  sur la carte de la liste.
- **Demander une création** : **choix du type parmi les types de tâche**
  (Graphisme, Vidéo, Photo, Flyer…). Deux points d'entrée : case "Demander
  une création" à la création de la publication (échéance automatique 3
  jours avant la date prévue), ou section "Création" de la fiche (titre,
  type, échéance, brief). Une seule création en cours par publication ;
  une nouvelle demande est possible une fois la précédente terminée.
  **Date de l'évènement** (ajout du même jour, facultative) : champ date
  dans les deux points d'entrée, reprise dans la "Date de l'évènement" de
  la tâche et rappelée dans la section "Création" de la fiche.
- **Tâche invisible + visuels automatiques** : la tâche créée est
  **interne** (`Task.internal`) — elle apparaît dans Tâches (repère
  "Interne", bandeau sur sa fiche avec lien vers la publication) mais
  **jamais côté client** : absente de toutes les pages et compteurs de
  l'espace client, fiche en 404, fichiers en 403, actions client refusées,
  aucun email client (mise en validation, refus, relance, nouveau
  livrable ; envoi des livrables par email refusé), exclue du rapport
  d'état et du récapitulatif mensuel remis au client. Quand elle passe
  **"Terminé"**, ses livrables **finaux** image/MP4 sont **copiés** dans
  les visuels de la publication (10 au total maximum, BAT exclus), **une
  seule fois** même si la tâche repasse "Terminé". L'avancement (statut
  de la tâche) s'affiche sur la carte de la liste ("Création : En cours"),
  dans le calendrier et sur la fiche.
- **Calendrier** (Tâches, Réseaux et espace client, même composant) :
  colonnes de largeur fixe et égale — un titre long ne les élargit plus —
  et textes passés à la ligne (césure française) au lieu d'être tronqués.

Données : `SocialPost.categoryId` (→ liste, remis à vide si la catégorie
est supprimée), `SocialPost.taskMediaImportedAt`, `Task.internal` (faux
par défaut pour toutes les tâches existantes), nouvelle table
`SocialPostNote`. Migration purement additive, qui crée aussi la liste et
ses 3 valeurs (idempotente, ne touche à aucune autre liste).

### 4.7 Calendrier éditorial — préparation, validation, publication (2026-09-22)

Suggestions d'amélioration proposées puis choisies par le client (les deux
non retenues — envoi groupé en validation, relance automatique du client à
J-2 — restent notées ici comme pistes).

**Préparation**

- **Glisser-déposer dans le calendrier** : une publication déplacée d'un
  jour à l'autre garde son heure (Paris) et voit son rappel "à publier"
  remis à zéro, comme une modification de date au formulaire. Glisser-
  déposer HTML natif, donc souris uniquement : sur téléphone, la date se
  change depuis la fiche.
- **Créneaux récurrents visibles dans le calendrier** : chaque occurrence à
  venir sans publication ce jour-là apparaît en pointillés ("Créneau à
  préparer") ; un clic ouvre la création pré-remplie (client, titre,
  format, réseaux, date). Disparaît dès qu'une publication existe ce jour.
- **Texte adapté par réseau** (`SocialPost.captionVariants`) : une variante
  facultative par réseau ; vide = texte commun. Reprise partout (aperçu
  Instagram, kit de publication, espace client).
- **Dupliquer une publication** vers une autre date et/ou un autre client :
  copie en "Idée" des textes, variantes, catégorie, réseaux, format et
  **copies** des visuels ; ni notes, ni échange, ni validation, ni tâche
  liée.
- **Équilibre du mois** (client filtré) : répartition des publications du
  mois affiché par catégorie, zéros compris — c'est ce qui manque qui
  compte.

**Validation**

- **Échange avec le client** (`SocialPostComment`) : fil de messages sur
  chaque publication, visible des deux côtés, avec email à l'autre partie à
  chaque message (contacts notifiables seulement). Disponible à partir de
  l'envoi en validation — jamais sur un brouillon, garde côté serveur
  comprise. Les notes internes restent privées.
- **Voir les changements** : le texte et les hashtags refusés sont
  conservés (`previousCaption`, `previousHashtags`) à la demande de
  modification, puis comparés mot à mot à la nouvelle version (ajouts
  surlignés, suppressions barrées) côté admin **et** côté client. Effacés à
  la validation.

**Publication**

- **Kit de publication** (publications validées ou publiées) : un bouton
  "Copier le texte" par réseau (variante + hashtags), les visuels
  téléchargeables un par un et en .zip numéroté (`/api/exports/reseaux/
  [id]/visuels`, admin uniquement). Le texte prêt à coller est aussi
  inclus dans l'email de rappel "à publier maintenant", pour publier depuis
  le téléphone. Repli automatique si le presse-papiers est refusé, et
  affichage du texte à copier à la main en dernier recours.
- **Carte "Réseaux — aujourd'hui"** sur le tableau de bord admin : à
  publier (retards signalés), en attente du client, créations en cours.
- **Rappel du lien publié** : une publication marquée publiée sans lien
  est signalée (carte, liste, tableau de bord) et le lien peut être ajouté
  après coup, sans repasser par "Marquer comme publiée".

Migration additive : `SocialPost.captionVariants`, `previousCaption`,
`previousHashtags`, table `SocialPostComment`.

### 4.8 Programmation : routines (2026-09-25)

Demande du client : une section "calendriers éditoriaux de routines", avec
des routines de travail, "cohérent et facilement paramétrable". Quatre
arbitrages tranchés par le client : production **au choix par routine**,
cadences **hebdomadaires et mensuelles complètes**, **bibliothèque de
modèles** réutilisables, et **routines internes** sans client.

**Un seul objet, la routine**, qui remplace les "créneaux récurrents" de la
livraison 2 — leurs données sont reprises par la migration (chaque créneau
devient une routine hebdomadaire qui ne produit qu'un rappel, à l'identique).

- **Quand** : chaque semaine (un ou plusieurs jours), une semaine sur deux,
  le N du mois (un 31 tombe le dernier jour des mois plus courts), ou le
  "1er lundi / dernier vendredi". Heure de Paris, période de validité
  facultative (du… au…), et **avance** en jours (`leadDays`) qui déclenche
  la production avant l'occurrence.
- **Pour qui** : un client, ou **interne** (sans client).
- **Ce que ça produit**, combinable : un **rappel email**, un **brouillon de
  publication** déjà daté et pré-rempli (réseaux, format, catégorie, texte
  avec les variables `{client}` et `{date}`, hashtags), une **tâche de
  travail** interne (type, échéance calculée, brief). Une routine interne
  n'ayant pas de client auquel rattacher une tâche, elle alimente le
  **pense-bête** de la page Tâches.
- **Anti-doublon** conservé : si une publication existe déjà ce jour-là pour
  ce client, la routine ne produit rien.

**Regroupement** : les routines vivent dans un **calendrier**
(`SocialRoutineSet`), que l'on met en pause d'un bloc, que l'on duplique, ou
que l'on enregistre comme **modèle**. Un modèle n'a pas de client et ne
produit jamais rien ; il s'applique à un client en un clic et y crée un
calendrier indépendant. Trois natures d'ensembles, à ne pas confondre :
client, interne (exécuté), modèle (jamais exécuté).

**Où** : nouvelle page **Programmation** (`/admin/reseaux/routines`),
accessible depuis Réseaux, avec la **semaine type** (lundi → dimanche, plus
les cadences mensuelles listées à part), les calendriers par client, les
routines internes et les modèles. La fiche Réglages d'un client affiche un
résumé de ses routines et renvoie vers cette page. Les occurrences à venir
sans publication apparaissent toujours en pointillés dans le calendrier
éditorial.

**Exécution** : dans la tâche planifiée horaire existante
(`/api/cron/social-post-reminders`) — **aucune tâche planifiée
supplémentaire** (limite Scalingo de 5). `lastRunFor` garantit qu'une
occurrence n'est jamais traitée deux fois.

### 4.9 Programmation : plans de communication standard (2026-09-25)

Demande du client : des "plans de communication standard" paramétrables,
avec des J-7, J-30… Quatre arbitrages tranchés par le client : application
**depuis une tâche ou par saisie directe**, étapes passées **décochées mais
rattrapables**, production par défaut **brouillon + rappel**, et **plan
vivant** avec avancement.

Deux façons de programmer, un seul moteur : la **routine** (section 4.8)
est calée sur le calendrier, le **plan** est calé sur un évènement.

**Le modèle de plan** (global, applicable à n'importe quel client) porte un
nom, une description et des **étapes**. Chaque étape se paramètre :

- son **décalage** en jours : négatif avant l'évènement (−30 = J-30),
  positif après (1 = J+1), 0 le jour même, et son heure (Paris) ;
- ce qu'elle produit, combinable : **brouillon de publication**, **rappel
  email** (avec son avance propre), **tâche de travail** interne ;
- son contenu : titre produit, réseaux, format, catégorie, texte de départ,
  hashtags, et pour la tâche son type, son échéance et son brief ;
- les textes acceptent les **variables** `{evenement}`, `{date}`, `{lieu}`,
  `{client}` et `{etape}`.

**L'application** se fait depuis la page Plans (choix du plan, du client, du
nom, de la date et du lieu) ou **directement depuis une tâche** qui a une
date d'évènement — le formulaire y est alors pré-rempli. Dans les deux cas,
un **aperçu** montre les étapes avec leurs vraies dates : rien n'est créé
avant validation, et les étapes déjà passées arrivent décochées, signalées,
mais restent cochables pour rattraper un plan appliqué tard.

**Le suivi** : chaque application crée un "plan appliqué" qui reste vivant
(`SocialPlanRun`), avec l'avancement ("2/3 étapes prêtes"), le détail de
chaque étape (publication, tâche, rappel envoyé ou prévu) et deux sorties :
**annuler** — supprime les brouillons encore intacts et les tâches non
terminées, **garde ce qui est déjà validé ou publié** — ou supprimer le
suivi sans toucher à ce qui a été créé. Une publication créée par une étape
qui produit aussi une tâche est reliée à cette tâche : ses livrables finaux
rejoindront ses visuels au passage "Terminé".

Les rappels d'étape partent de la tâche planifiée horaire existante, comme
les routines.

### 4.10 Fluidité entre Réseaux et Tâches (2026-09-25)

Demande du client : "fluidifier les mouvements entre réseaux et tâches, car
ce ne sera globalement pas la même personne qui gère ces deux côtés".
Quatre ajouts, tous choisis par le client.

- **Livrables visibles avant la fin** : la fiche publication affiche les
  livrables **finaux** de la création liée dès leur dépôt (vignettes
  cliquables), avec un bouton **« Ajouter aux visuels maintenant »** —
  inutile d'attendre que la tâche passe "Terminé", ni d'ouvrir Tâches.
- **Alerte « visuels prêts »** : au passage en "Terminé", un email part
  avec le nombre de visuels ajoutés et le lien vers la publication ; la
  pastille de l'onglet **Réseaux** compte désormais aussi les publications
  dont les visuels sont arrivés mais qui dorment en brouillon, et la carte
  "Réseaux — aujourd'hui" du tableau de bord les liste.
- **Demander une retouche** depuis la publication : renvoie la création en
  "À modifier" avec un motif, consigné comme un refus (`TaskRefusalHistory`)
  — sans passer par la fiche tâche.
- **Contexte côté production** : le bandeau de la tâche interne affiche la
  **date de publication prévue** et l'échéance **« À livrer avant le… »**,
  en rouge si elle est dépassée.

### 4.11 Actions à cocher et repères « prête / faite » (2026-09-25)

Demande du client : une liste de choses à faire par jour dans Réseaux, à
cocher une fois faites, produite aussi par les routines et les plans ; et,
sur les publications, de quoi voir d'un coup d'œil quand elles sont prêtes
et quand elles sont faites. Quatre arbitrages tranchés par le client.

**L'action** est un **objet léger, propre à Réseaux** : un titre, une
description facultative, une date et une heure (Paris), un client
facultatif, et un seul état — fait ou pas fait. Ni livrable, ni validation
client, ni cycle de statut : c'est ce qui la distingue d'une **tâche**
(`Task`), qui porte du travail de production.

- **Où** : nouvel onglet **« À faire »** dans Réseaux, à côté de Liste /
  Calendrier / Grille, groupé par échéance (En retard, Aujourd'hui, Demain,
  Cette semaine, Plus tard), les actions faites repliées à part ; **et**
  dans les cases du calendrier éditorial, cochées d'un ✓ quand elles sont
  faites. L'onglet affiche le nombre d'actions restantes, et le tableau de
  bord liste celles du jour.
- **Création** : bouton **« Nouvelle action »** à côté de « Nouvelle
  publication », qui ouvre une pop-up (voir 4.12), ou production
  automatique.
- **Produite par une routine ou une étape de plan** : quatrième case à
  cocher, à côté de rappel / brouillon / tâche, avec sa description type et
  son avance propre (`actionLeadDays`, en jours avant l'occurrence ou avant
  la date de l'étape). Annuler un plan supprime ses actions **non cochées**
  seulement : une action faite est un travail réalisé, elle reste.

**Repères « prête » et « faite » sur une publication**, indépendants du
cycle de validation du client :

- **Prête** (`SocialPost.readyAt`) : le contenu est finalisé côté interne,
  visuel et texte. Repère purement interne, affiché aussi dans la liste.
- **Faite** : adossée au statut existant — cocher marque la publication
  « Publié » avec sa date, décocher la ramène à « Validé » si le client
  avait validé (sinon « Rédaction ») et efface date et lien de publication.
  Il n'y a donc **jamais deux vérités** sur la mise en ligne.

### 4.12 Tout est modifiable, éditable et supprimable (2026-09-25)

Demande du client : « NOUVELLE ACTION doit être un bouton à côté de
nouvelle publication : ouverture de la pop-up de création. Fais une passe
mais tout dans la section réseau doit être modifiable, éditable et peut
être supprimé. »

**Création d'une action en pop-up.** Le bouton « Nouvelle action » vit
désormais dans l'en-tête de Réseaux, à côté de « Nouvelle publication », et
ouvre la même modale que « Ajouter un document ». Le formulaire qui
occupait le haut de l'onglet « À faire » a disparu : la liste des choses à
faire n'est plus repoussée par un formulaire qui ne sert qu'une fois de
temps en temps. La date proposée par défaut reste le jour même.

**Passe d'éditabilité.** Chaque objet de la section Réseaux se modifie et
se supprime, sans exception :

| Objet | Modifier | Supprimer |
| --- | --- | --- |
| Publication | fiche complète | oui |
| Visuel d'une publication | remplacement par un nouvel envoi | oui |
| Note interne | oui (nouveau) | oui |
| Message de l'échange client | **ses propres messages seulement** (nouveau) | oui, des deux côtés |
| Action | pop-up de modification (nouveau) | oui |
| Groupe de hashtags, modèle de texte | oui (nouveau) | oui |
| Chiffres d'un mois | oui, au crayon sur la ligne (nouveau) | oui |
| Ligne éditoriale et ton | oui | sans objet (réglage) |
| Routine, calendrier de routines | oui | oui |
| Modèle de routines | renommage (nouveau) | oui |
| Plan, étape de plan | oui | oui |
| Plan appliqué | nom et lieu de l'évènement (nouveau) | annuler, ou supprimer le suivi |
| Catégorie de publication | via /admin/listes, comme les autres listes | idem |

Deux limites assumées, pour que « tout est modifiable » ne devienne pas
« tout est réécrivable » :

- **Le message d'un client ne se réécrit pas.** On peut le supprimer — une
  demande obsolète ou déplacée n'a pas à rester — mais pas lui faire dire
  autre chose : un échange où chacun peut réécrire la parole de l'autre ne
  vaut plus rien comme trace. La garde est côté serveur, pas seulement dans
  l'affichage du bouton.
- **La date d'un plan appliqué ne se change pas** depuis son suivi. Les
  publications, tâches et actions ont déjà été créées à leurs propres
  dates ; les décaler toutes en silence ferait plus de dégâts que de bien.
  Le nom et le lieu de l'évènement, eux, se corrigent librement, et la
  fiche explique quoi faire pour décaler : déplacer les publications dans
  le calendrier, ou annuler et réappliquer le plan.

## 5. Page « Application club » et démo interactive (2026-09-27)

Le site présente désormais l'offre d'application pour clubs et discothèques
(le produit développé dans le dépôt `application_mikkoclub`), avec une démo
utilisable directement dans le navigateur.

- **Page `/application-club`** : présentation de l'offre (ce que les clients
  trouvent dans l'application, ce que le club pilote depuis le back-office,
  la personnalisation), boutons « Essayer la démo » et « Parler de votre
  club » (vers le formulaire de contact de l'accueil). N'y figurent que les
  fonctions réellement livrées : billetterie, paiement et cashless ne sont
  pas annoncés tant qu'ils ne sont pas développés. Le visuel est une capture
  réelle de l'application (`public/application-club/accueil.webp`).
- **Liens vers la page** : entrée « App club » dans l'en-tête, et un bandeau
  « Vous gérez un club ? » sur l'accueil, entre le portfolio et le contact —
  nécessaire parce que les liens de l'en-tête sont masqués sur téléphone.
- **Démo sous `/demo`** : l'application construite pour le web, déposée
  telle quelle dans `public/demo/` (fichiers statiques, aucune dépendance
  ajoutée au site). Elle est produite dans le dépôt de l'application par
  `pnpm demo:site <dossier du site>` (dans `apps/mobile`) : **pour mettre la
  démo à jour, on relance cette commande et on commite `public/demo/`**.
  Elle tourne sur un club et des données fictifs, affiche en permanence
  « Démonstration · club et données fictifs », et propose « Essayer la
  démo » qui ouvre un compte de démonstration sans identifiants. Sur
  ordinateur, elle s'affiche dans un cadre de téléphone.
- **Réécritures** (`next.config.ts`) : `/demo` et toute adresse sous `/demo`
  qui n'est pas un fichier renvoient `public/demo/index.html` (la démo est
  une application d'une seule page) ; posées en `afterFiles`, elles ne
  masquent jamais un fichier réel.
- **CSP** : l'origine de l'API de démonstration
  (`https://mikkoclub-demo-api.osc-fr1.scalingo.io`) est ajoutée à
  `connect-src`. Elle doit correspondre à l'adresse figée dans la démo à sa
  construction.
- **Correctif de l'en-tête** : ses ancres (`#portfolio`, `#contact`…)
  deviennent `/#portfolio`, `/#contact`… — sur toute autre page que
  l'accueil (mentions légales, application club), elles ne menaient nulle
  part.
- **Prérequis côté application** : l'API de démonstration doit être en ligne
  avec `DEMO_MODE=true`, et son `CORS_ORIGINS` doit contenir l'origine
  réellement servie. Sans l'API, la page `/demo` affiche « Configuration du
  club indisponible » : **ne pas mettre ces changements en ligne avant l'API
  de démonstration**.

### 5.1 Mise en ligne de l'API de démonstration (2026-09-28)

L'API est en ligne : application Scalingo `mikkoclub-demo-api` (région
osc-fr1), un conteneur **S**, PostgreSQL Starter 512M, soit **14,40 € HT par
mois**. Le back-office (`mikkoclub-demo-admin` du § 0 de leur guide) n'a
**pas** été créé : la démo du site n'appelle que l'API, et il aurait coûté un
conteneur de plus. Le processus `worker` reste à zéro instance — il ne porte
que le planificateur, dont une démo sans notifications ni e-mails n'a pas
l'usage. Conséquence assumée : une campagne programmée n'avancerait jamais.

**L'origine à autoriser est `https://www.mikkovisuel.fr`, pas l'apex.** Le
site ne répond en tant que tel que sur `www` — c'est le seul domaine déclaré
sur Scalingo — tandis que `mikkovisuel.fr` sert encore l'ancien portfolio
Adobe. `CORS_ORIGINS` contient donc les deux, plus `http://localhost:3000`
pour les vérifications locales.

Trois corrections ont été nécessaires côté dépôt de l'application, leur guide
n'ayant visiblement jamais été exécuté : rien ne générait le client Prisma
(ni `postinstall`, ni étape de build), `scalingo-prebuild` s'exécute *avant*
l'installation des dépendances, et l'élagage des dépendances de développement
recrée le dossier pnpm de `@prisma/client` en effaçant les fichiers générés.
La génération a donc lieu à la fois dans `build` (pour compiler) et dans
`scalingo-cleanup` (après l'élagage), la CLI Prisma passant en dépendance de
production. Ces correctifs sont poussés vers Scalingo, **pas** vers leur
branche GitHub, où une autre session travaille.

**Stockage (2026-09-28)** : les variables `STORAGE_DRIVER=s3` et
`STORAGE_S3_*` ont été posées par le client, sur le seau OVH du site
(`marked-reines`), et le jeu de démonstration a été rejoué — les 5 photos et
2 vidéos sont bien sur le seau.

**Point ouvert : les images de la galerie ne s'affichent pas.** Avec le
disque local, l'API servait elle-même les octets, depuis sa propre origine.
Avec S3, elle renvoie une **redirection 302 vers une URL signée OVH**, et le
seau ne renvoie **aucun en-tête CORS** : le navigateur, qui réclame le
fichier avec un jeton, bloque la réponse. Vérifié en ligne de commande —
l'URL signée renvoie bien `200 image/jpeg`, mais sans
`Access-Control-Allow-Origin`. Trois issues possibles, détaillées dans
`VALIDATION.md` : une règle CORS sur le seau, un seau dédié à la démo, ou
faire transiter les octets par l'API plutôt que rediriger.

### 4.13 Import de document réparé et téléchargement explicite (2026-09-29)

Signalement du client : « Je n'arrive plus à rentrer de factures, j'appuie
sur importer le doc mais rien ne se passe », et demande d'un bouton
« télécharger » quand des PDF sont affichés.

**Le choix du fichier ne dépend plus d'un `<label>`.** Le sélecteur était
déclenché par un `<label for>` pointant vers un champ masqué : quand le
navigateur n'ouvre pas la fenêtre de sélection, le clic ne produit **rien**,
sans message ni erreur. Le déclencheur est désormais un bouton qui appelle
`showPicker()` lui-même.

**Le cas réel était l'application installée** (fenêtre « standalone », et non
un onglet Chrome) : la fenêtre de sélection ne s'ouvre pas, et **aucune
erreur n'est levée** — il n'y a donc rien à rattraper. Vérifié au passage
dans un Chromium ordinaire : `showPicker()` sur un champ masqué ouvre bien la
fenêtre, le champ masqué n'est pas en cause. L'échec est donc constaté
autrement : si, une seconde après le clic, la page a toujours le focus et que
le champ n'a émis ni `change` ni `cancel`, c'est que rien ne s'est ouvert. Le
champ natif est alors dévoilé, avec un message et deux issues.

**Deuxième chemin, qui ne dépend d'aucune fenêtre système** : le bouton
compact accepte désormais le glisser-déposer, comme la grande zone des
livrables. C'est le dernier recours si même le champ natif reste muet.

**Zone de dépôt en plein (2026-10-01).** La détection ci-dessus est restée
muette chez le client, ce qui désigne le dernier cas possible : la fenêtre
de sélection **s'ouvre derrière** la fenêtre de l'application. La page perd
alors le focus, la détection se tait — et rien n'est visible à l'écran. Les
formulaires d'ajout de document (clients et société) passent donc à la grande
zone de dépôt des livrables, sur toute la largeur : déposer le fichier
n'appelle aucune fenêtre système et ne peut pas échouer ainsi.

**Défaut voisin corrigé au passage** : un envoi **sans fichier** ne faisait
rien non plus. Le champ requis étant invisible, le navigateur refusait de
soumettre sans pouvoir le signaler. Le champ est maintenant dévoilé avec
« Choisissez d'abord un fichier ».

**Bouton « Télécharger » libellé** sur les lignes d'Administratif (documents
clients et documents de société), là où une icône seule ne se devinait pas.
Les autres commandes de la ligne restent en icône : le téléchargement est le
geste le plus courant, il mérite son mot.

### 4.14 Refonte « macOS » du back-office (2026-10-14)

> **Remplacée le 2026-10-20** par la refonte « Workspace » (section 4.16).
> Restent valables : la barre d'outils unifiée, les commandes segmentées et
> la liste des tâches décrites ci-dessous, redessinées dans le nouveau style.

Demande du client, après validation de trois maquettes : « refonds les
affichages bien comme ça, en termes de design uniquement ! Garde toutes les
fonctionnalités ». Arbitrage : **pas d'inspecteur** à droite de la liste des
tâches (il aurait changé le comportement du clic) ; tout le reste de la
maquette est repris.

- **Périmètre** : le back-office seul. Le site public et l'espace client
  gardent leur identité (Clash Display, Manrope, boutons en pilule). Tout
  le langage visuel est porté par la classe `admin-macos` du layout admin.
- **Langage visuel** : police système d'Apple, palette macOS (blanc et gris
  clairs, ou gris anthracite en mode sombre), coins de 8 px pour les
  commandes et 12 px pour les cartes, lignes de tableau alternées, ombres de
  fenêtre. Le bouton principal est noir avec l'icône en jaune Mikko en mode
  clair, et redevient jaune en mode sombre.
- **Barre latérale** (ordinateur) à la manière du Finder ou de Mail :
  recherche, rubriques regroupées (Relation client, Production, Gestion,
  Configuration), compteurs, chrono en cours, thème et déconnexion. Les
  écrans de configuration, cachés jusqu'ici sous la roue crantée, y sont
  visibles ; sur téléphone, la roue reste en place. Dans les Tâches, la barre
  liste aussi les statuts et les clients avec leur nombre de tâches, comme
  raccourcis vers les filtres existants. Pas de faux feux de fenêtre :
  l'application installée a déjà les vrais.
- **Barre d'outils unifiée** sur les 31 écrans : titre, sous-titre discret
  et commandes de la page sur une seule ligne collée en haut ; lien de retour
  en chevron sur les fiches. Sur la fiche client, c'est le bandeau collant
  existant (avec « Enregistrer ») qui en tient lieu, pour ne pas empiler deux
  barres collantes.
- **Commandes segmentées** pour tous les choix de vue (Liste / Kanban /
  Calendrier…, Détaillé / Bacs, bascules du planning).
- **Liste des tâches** comme la maquette : tableau bord à bord, colonnes
  dans l'ordre Tâche / Client / Échéance / Évènement / Statut / Temps, statut
  en pastille à point de couleur (toujours modifiable d'un clic), colonne
  **Temps** (le temps chronométré, jusque-là caché dans la ligne dépliable).
  Épingle et chrono restent visibles quand ils sont actifs, sinon au survol
  de la ligne.
- **Aucune fonction retirée** ; un défaut corrigé au passage : le chrono en
  cours provoquait une reconstruction complète de la page côté navigateur à
  chaque chargement (écart de lecture de l'heure entre serveur et
  navigateur).

### 4.15 Invitation d'un administrateur réparée (2026-10-14)

Signalement du client : « J'ai essayé d'inviter un admin, mais impossible de
faire marcher l'invitation… création de mot de passe impossible ».

Le parcours fonctionnait quand le lien était suivi dans l'heure, mais menait
à une impasse sinon :

1. le lien d'invitation n'était valable **qu'une heure**, comme un « mot de
   passe oublié » ;
2. la page affichait le formulaire normalement, et l'erreur « lien invalide
   ou expiré » n'apparaissait qu'**après** la saisie du mot de passe, sans
   issue proposée ;
3. la même adresse ne pouvait plus être réinvitée : « Un compte admin existe
   déjà avec cet email », le compte ayant été créé dès le premier envoi.

Corrections :

- **Invitation valable 7 jours.** La réinitialisation de mot de passe garde
  son heure, qui est la règle pour ce geste.
- **Renvoi possible tant que le compte n'est pas activé** — bouton
  « Renvoyer l'invitation » à côté de « Jamais connecté — invitation en
  attente », ou simplement en ressaisissant l'adresse. Chaque renvoi annule
  le lien précédent. Un compte **activé** (mot de passe choisi ou connexion
  faite) reste protégé : « Un compte admin existe déjà ».
- **La page du lien vérifie le lien dès l'ouverture** (admin et espace
  client) : expiré, remplacé par un lien plus récent ou déjà utilisé, elle
  le dit tout de suite et propose une issue (« Recevoir un nouveau lien » ou
  « Se connecter ») au lieu d'un formulaire inutile.

### 4.16 Refonte « Google Workspace » du back-office (2026-10-20)

Demande du client : « Transformer l'interface en design Google Workspace,
s'inspirer à fond du design Google Drive, Gmail, Google Agenda… une
application au design qui se confond avec le design Google. Ne pas toucher
le site vitrine, les espaces clients… Vraiment que l'admin. Repenser la
structure visuelle des données, quelque chose d'un peu plus compact. »
Maquettes validées avant de coder. Arbitrages du client : couleur d'action
**jaune Mikko** (pas le bleu Google), densité par défaut **Compact 32 px**
(modifiable par profil admin), **statuts des tâches en onglets** façon
Gmail. Pas de logo ni de nom Google.

Livraison en trois temps :

1. **Coquille Workspace** — livrée le 2026-10-20 :
   - **Périmètre** : le back-office seul, via la classe `admin-workspace` du
     layout admin (remplace `admin-macos`). Site public et espace client
     inchangés.
   - **Langage visuel** Material Design 3 : fond gris-bleu, contenu sur une
     feuille blanche arrondie (16 px) qui défile seule sur ordinateur,
     police **Roboto** servie par le site (pas de téléchargement chez Google
     au build), titres en 22 px régulier, boutons en pilule, bouton
     principal jaune, sélection en jaune clair, modes clair et sombre
     (sombre Material : #131314 / #1e1f20).
   - **Barre du haut** : bouton menu, logo + « Admin », grande recherche en
     pilule au centre, chrono en cours, thème, roue crantée (Réglages,
     Listes, Exports, Audit y retournent, comme les paramètres Google),
     déconnexion, pastille aux initiales du compte.
   - **Tiroir** : bouton **« Nouveau »** façon Drive (menu Nouvelle tâche /
     client / prospect / publication, celle de la rubrique courante en
     tête), rubriques en pilules de 32 px groupées comme avant, compteurs,
     statuts et clients sous « Tâches ». Le bouton menu réduit le tiroir à
     une colonne d'icônes (mémorisé dans le navigateur).
   - **Téléphone** : la page défile normalement, le tiroir (avec la
     recherche) s'ouvre par-dessus le contenu et se referme au changement de
     page.
   - **Commandes segmentées** au format Material (contour en pilule, segment
     courant jaune clair coché), lignes de tableau sans alternance, survol
     léger.
   - Aucune fonction retirée.
2. **Listes compactes** — livrée le 2026-10-20 :
   - **Densité par admin** : Compacte (32 px, défaut), Par défaut (40 px),
     Confortable (48 px), choisie dans la roue crantée (« Densité des
     listes ») comme les paramètres rapides de Gmail. Propre à chaque admin,
     enregistrée dans son **profil d'affichage** (`Admin.preferences`, JSON)
     — la même place accueillera la personnalisation complète (§ 4.17). Une
     valeur inconnue en base retombe sur Compacte.
   - **Tâches façon Gmail** : onglets de statut sous la barre d'outils
     (« À traiter » = tout sauf Terminé, puis un onglet par statut avec son
     compteur, barre jaune sous l'onglet courant). Ils pilotent le filtre
     `?status=` existant et remplacent les statuts listés dans le tiroir (les
     clients y restent). Lignes à la hauteur de la densité, ombre au survol,
     sélection en jaune clair, barre d'actions groupées en pilule. Sur
     téléphone, cartes sans cadre séparées d'un filet.
   - **Clients, prospects, contacts** : listes bord à bord, même hauteur de
     ligne et même survol (la boîte arrondie autour des listes disparaît).
   - Aucune fonction retirée.
3. **Administratif façon Drive et Réseaux façon Agenda** — livrée le
   2026-10-20 :
   - **Administratif** : puces de filtre (Type, Client, Statut ; puce
     active jaune clair et cochée, « Effacer les filtres »), choix de vue
     Liste / Bacs en icônes, encours en ligne d'information ; cartes « À
     surveiller » (4 impayés au plus, retards d'abord, ouvrent le PDF) ;
     tableau Nom / Client / Type / Montant / Statut / Échéance / Envoyé avec
     pastilles (Payée, En attente, En retard, Signé, Sans montant) et
     commandes au survol de la ligne (les mêmes qu'avant). Sur téléphone, les
     cartes défilent sur le côté et les lignes détaillées d'avant restent.
     La fiche client utilise le même tableau. Paiements sans facture et
     documents société en listes bord à bord.
   - **Réseaux, vue Calendrier, façon Google Agenda** : barre « Aujourd'hui
     ‹ › mois », grille à filets, jours voisins en gris, jour courant dans
     un rond d'accent, évènements sur une ligne (point couleur du client,
     heure, titre, infobulle client/statut/catégorie), « N autres » au-delà
     de trois, glisser-déposer conservé. Panneau de gauche : petit mois,
     **clients cochables** (couleur de chacun, l'état reste dans l'URL :
     `masquer=`), « Afficher aussi » Actions à cocher et Routines prévues
     (`actions=0`, `routines=0`).
   - **Tâches, vue Calendrier** : même calendrier, point de la couleur du
     statut. L'espace client garde son calendrier d'origine (périmètre :
     admin seulement).
   - Corrigé au passage : « Accepté et signé » s'affichait en jaune sur
     blanc, peu lisible ; désormais en vert.

### 4.17 Demandes du 2026-10-20 (en attente)

- **Édition dans Administratif, sur tous les éléments** — pour corriger une
  erreur de saisie : factures et devis (client, type, montant, échéance,
  période, nom, remplacement du fichier), paiements sans facture (libellé,
  client, montant, date) et documents de la société (catégorie, nom).
  Arbitrage du client : un devis **signé** ou une facture **payée en ligne**
  (Stripe, PayPal) reste modifiable, mais avec un **avertissement à
  confirmer**, et la modification est inscrite dans l'**Audit**.
- **Personnalisation complète par profil admin** — un logiciel entièrement
  configurable visuellement : couleurs, affichages, colonnes visibles ou non,
  etc. Arbitrage : **proposition d'abord** (maquette de l'écran « Mon
  affichage » et liste des réglages), code après validation. Base déjà en
  place : le profil d'affichage `Admin.preferences` (densité, § 4.16).
- **Notes en pleine page, sans encadrés** — disposition « Google Docs »
  retenue : toute la feuille, liste des notes et dossiers à gauche séparée
  d'un simple filet, texte sur toute la hauteur sans cadre ; sur téléphone,
  liste puis note en plein écran.

Ordre convenu : livraison 2 de la refonte Workspace, puis l'édition
Administratif, puis les notes ; la personnalisation suit sa validation.

**Personnalisation « Mon affichage » — livrée le 2026-10-20** (maquette
validée : « tout ok, code tout »). Écran `/admin/mon-affichage`, ouvert par
la pastille du compte ou la roue crantée, propre à l'admin connecté, avec un
aperçu en direct ; rien ne s'applique avant « Enregistrer ». Cinq onglets :

- **Apparence** : couleur d'accent (8 teintes ou couleur libre ; texte posé
  dessus en noir ou blanc selon le contraste, teinte de sélection
  calculée), thème Clair / Sombre / Selon l'appareil, densité des listes,
  taille du texte (Petite / Normale / Grande), tiroir déplié ou en icônes
  au démarrage, compteurs, raccourcis clients sous « Tâches ».
- **Navigation** : page d'accueil (logo et arrivée après connexion),
  rubriques du tiroir visibles et leur ordre à l'intérieur de chaque groupe.
- **Listes et colonnes** : pour Tâches (dont Type et Formats, nouvelles
  colonnes facultatives), Clients (Catégorie, Ajouté le), Prospection et
  Contacts — colonnes visibles et leur ordre (la colonne principale reste
  toujours affichée) ; tri par défaut pour Tâches, Clients et Contacts.
- **Tableau de bord** : blocs visibles et leur ordre.
- **Vues par défaut** : Tâches, Réseaux, Prospection, Administratif,
  Planning. La vue par défaut s'applique en arrivant sur la page sans
  paramètre ; les boutons de vue portent désormais toujours leur vue
  (`vue=liste`, `vue=detaille`, `vue=semaine`…).
- **Rétablir les réglages par défaut** remet le profil à zéro (thème selon
  l'appareil).
- Garde-fous : profil relu et filtré côté serveur à l'enregistrement comme
  à la lecture (valeur inconnue = défaut), taille limitée, toujours le
  profil de l'admin connecté. **Masquer n'est pas interdire** : rappelé à
  l'écran, les droits d'accès restent un chantier distinct.

**Édition Administratif — livrée le 2026-10-20.** Bouton « Modifier »
(crayon) sur chaque ligne, page Administratif et fiche client :

- **Factures / devis / contrats** : nom du fichier (l'extension est remise
  si on l'oublie), client (archivés compris), type, montant (vide = sans
  montant), échéance, facture mensuelle et sa période, remplacement du
  fichier PDF (facultatif ; l'ancien fichier est effacé une fois le
  document à jour). Le statut de paiement suit le montant : un montant
  ajouté rend le document « à payer », un montant retiré le rend « sans
  objet », sinon le statut reste celui du document.
- **Paiements sans facture** : client, montant (supérieur à zéro), libellé,
  date.
- **Documents de la société** : nom, catégorie (Commercial / Société),
  remplacement du fichier (PDF, JPEG, PNG).
- **Document engagé** (devis accepté et signé, facture payée en ligne par
  Stripe ou PayPal) : premier envoi refusé avec un avertissement, puis
  « Enregistrer quand même ».
- **Audit** : chaque modification est inscrite (« Facture / devis modifié »,
  « Paiement sans facture modifié », « Document société modifié ») avec
  l'avant/après des champs changés, le remplacement éventuel du fichier et
  la mention « devis signé » ou « payée en ligne ».
- Aucun e-mail n'est envoyé au client : c'est une correction. Le bouton
  « Préparer le mail » prend une icône d'enveloppe pour ne pas se confondre
  avec le crayon « Modifier ».

**Notes pleine page — livrées le 2026-10-20**, disposition « Google Docs » :

- L'application de notes occupe toute la feuille sous la barre d'outils :
  plus de cadre, de fond propre ni de marges autour ; les trois volets
  (dossiers, liste, note) ne sont séparés que d'un filet.
- Dossiers en pilules comme le tiroir ; recherche en pilule ; lignes de la
  liste à la densité de l'admin, note ouverte en jaune clair.
- Note ouverte : barre fine d'informations (dossier, affectation, rappel,
  PDF, épingle, suppression), puis le titre en grand, la barre de mise en
  forme arrondie et le texte, sans aucun encadré et **sur toute la largeur
  du volet** (la colonne centrée de 52 rem a été retirée le 2026-10-20 à la
  demande du client).
- Téléphone : inchangé dans son principe (dossiers, puis liste, puis note
  en plein écran).
- Corrigé au passage, sur toutes les pages : un sous-titre long faisait
  disparaître le titre de la barre d'outils sur téléphone ; c'est désormais
  le sous-titre qui se coupe.

### 4.18 Feuille de route, 5 premiers points (2026-10-20)

**1. Travail à deux admins — livré le 2026-10-20.**

- Champ « Attribuée à » sur les **tâches**, les **publications** et les
  **actions** réseaux (`assignedAdminId`, un admin ou personne).
- **Par défaut**, ce qu'un admin crée lui est attribué (tâche, duplication,
  publication, action). Restent **non attribuées** : les tâches demandées par
  un client, les tâches de production créées depuis une publication ou un
  plan de communication (ce sont des demandes à quelqu'un d'autre) et tout
  l'existant.
- **Tâche** : « Attribuée à » dans le panneau Détails (enregistrement
  automatique) ; colonne « Responsable » dans la liste (réglable dans « Mon
  affichage ») ; bascule **« Mes tâches »** dans la barre d'outils.
- **Réseaux** : menu « Attribuée à » dans le formulaire d'une publication et
  dans celui d'une action ; responsable affiché sur les actions ; bascule
  **« Mes publications »** (filtre aussi les actions, conservé d'une vue à
  l'autre).
- **E-mail** à l'admin à qui l'on attribue quelque chose (« On vous a
  attribué la tâche … », lien direct) — jamais quand on se l'attribue soi-même
  ni quand on retire l'attribution.

**2. Tableau de bord « Aujourd'hui » — livré le 2026-10-20.** Premier bloc
du tableau de bord (déplaçable et masquable dans « Mon affichage ») : une
liste cliquable de ce qui attend une action — tâches à livrer aujourd'hui ou
en retard, actions réseaux à cocher (case directement dans la liste),
publications validées dont l'heure est passée, factures échues impayées.
Retards en rouge. Bascule **« À moi »** (par défaut : ce qui est attribué à
l'admin connecté ; les factures, sans responsable, y figurent toujours) /
**« Tout »**.

**3. Raccourcis clavier — livrés le 2026-10-20**, sur le modèle de Gmail :
⌘K / Ctrl+K ou « / » rechercher ; « n » créer selon la rubrique (tâche,
client, prospect, publication ; tâche ailleurs) ; « j »/« ↓ » et « k »/« ↑ »
choisir une ligne d'une liste (liseré d'accent), « Entrée » ou « o »
l'ouvrir, « x » la cocher ; « g » puis « t », « c », « r », « a », « p », « d »
pour aller aux Tâches, Clients, Réseaux, Administratif, Prospection, Tableau
de bord ; « ? » affiche l'aide. Rien ne se déclenche pendant la saisie dans
un champ ni dans une fenêtre ouverte (sauf ⌘K).

**4. Relance automatique des factures impayées — livrée le 2026-10-20,
désactivée par défaut.** Réglages → « Relance automatique des factures
impayées » : case **Activer** (décochée tant que le client ne l'a pas cochée
après relecture), sujet et texte modifiables, texte proposé :

> Bonjour, Sauf erreur de ma part, la facture {fichier}{montant}, arrivée à
> échéance le {echeance}, n'a pas encore été réglée. Vous la retrouverez dans
> votre espace client, rubrique Administratif, avec les moyens de paiement
> disponibles. Si le règlement est déjà parti, merci de ne pas tenir compte
> de ce message. Bien cordialement, Mikko Visuel

Règles : factures seulement (ni devis ni contrats), impayées, avec échéance,
client ni archivé ni de démonstration ; 1re relance à partir de J+7 après
l'échéance, 2e à partir de J+15, deux au plus ; jamais à moins de 7 jours
d'une autre relance, manuelle comprise ; envoi aux contacts du client qui
reçoivent les e-mails, copie à l'adresse « Cc » des e-mails de facturation.
Tâche planifiée chaque jour à 7 h (ajoutée au créneau des rappels de notes,
pour rester sous la limite de cinq tâches planifiées Scalingo).

**5. Tests automatiques bloquant un déploiement cassé — livrés le
2026-10-20.** `npm test` (Vitest, sans base ni navigateur, moins d'une
seconde) couvre :
- **les droits d'accès** : chaque action serveur exportée doit vérifier la
  session, à part une liste courte et commentée d'actions publiques par
  nature (connexion, mot de passe oublié, formulaire de contact, démo, sortie
  du mode « voir comme le client ») ;
- **la connexion et l'invitation** : règles d'accès à l'espace client (accès
  ouvert + e-mail + mot de passe ; invitation en attente) ;
- **l'import de fichier** : un faux PDF ou un PNG renommé est refusé ;
- **le paiement** : verrous livrables / travail, factures en retard,
  montants, règles de la relance automatique ;
- les tâches planifiées (secret obligatoire), le profil d'affichage abîmé,
  l'échappement HTML des e-mails.

Un **crochet Git `pre-push`** (`.githooks/`, activé par `npm install`) lance
lint + vérification des types + tests avant chaque `git push` — vers GitHub
comme vers Scalingo, qui déploie à la réception : si une vérification
échoue, rien n'est envoyé ni déployé. `git push --no-verify` reste possible
en urgence. Le lint ignore désormais les fichiers générés (démo Expo, client
Prisma).

**Faille corrigée grâce au premier test** : l'envoi d'un lien de
réinitialisation de mot de passe client (`sendClientPasswordResetEmail`)
était une action serveur exportée sans vérification de session et prenant
l'adresse en paramètre : n'importe qui pouvait se faire envoyer un lien de
réinitialisation pour le compte d'un client. Fonction sortie des actions
serveur (`src/lib/client-password-reset-email.ts`), appelée seulement par
des actions qui vérifient la session. Vérification explicite ajoutée aussi
aux actions groupées (statut / archivage des tâches, statut des prospects),
qui ne s'appuyaient que sur l'action qu'elles appellent.

**Bouton « Nouveau » du tiroir** (demande du 2026-10-20) : même pilule que
« Nouvelle tâche » (hauteur 40 px, sans ombre), icône alignée sur celles du
menu.

### 4.19 Refonte de la page Prospection (2026-10-20)

Choix du client sur maquettes : **carte + liste façon Google Maps**, et
liste **en lecture avec icônes, modification dans la fiche**.

- **En-tête** : 4 chiffres — prospects actifs, relances dues (en rouge),
  en discussion, convertis cette année (avec le taux).
- **Onglets de statut** façon Gmail, recherche intégrée (`q`), bascule
  Liste / Kanban (le Kanban prend toute la largeur).
- **Panneau « Par région »** à droite : carte de France compacte et liste
  des régions avec leur nombre. Un clic sur une bulle ou une région filtre
  la liste (`region=`), un second clic retire le filtre ; une puce
  « Région : … » rappelle le filtre actif.
- **Liste en lecture** : nom (avec ville · entreprise et badge « IA »)
  menant à la fiche, activité, contact en icônes cliquables (e-mail via
  Gmail, appel, Instagram, WhatsApp, site), relance (« aujourd'hui »,
  « hier », date ; en rouge si dépassée), statut modifiable d'un clic.
  Sélection multiple conservée (changer le statut, supprimer).
- **Saisie directe dans les cellules retirée** : tout se modifie dans la
  fiche du prospect. Les actions serveur qui ne servaient qu'à cette
  saisie (`updateProspectField`, `updateProspectReminderDate`) sont
  supprimées.
- **Recherche IA** et **Importer** s'ouvrent dans une fenêtre depuis la
  barre d'outils, à côté de « Nouveau prospect ».
- Colonnes masquables dans « Mon affichage » : activité, contact, relance,
  statut.

### 4.20 Corrections issues de l'audit du code (2026-10-21)

Audit complet du dépôt (outil Ponytail), puis « corrige tout » :

1. **E-mails en échec** : un refus de Resend (quota, clé, pièce jointe trop
   lourde) est désormais noté « échec » dans le journal des e-mails ; avant,
   tout était noté « réussi » et une relance automatique non partie comptait
   comme envoyée.
2. **Valider / refuser un BAT** : le client ne peut le faire que sur une
   tâche « À valider » (page restée ouverte, double clic). Message « Cette
   tâche n'est plus en attente de validation. » pour un refus.
3. **Connexion Gmail** : jeton anti-détournement (`state`) entre le départ
   vers Google et le retour ; un lien de retour forgé est refusé.
4. **Pièces jointes envoyées par le client** : contenu vérifié (vrai PDF,
   vraie image) comme côté admin ; une seule liste de types autorisés.
5. **Signature des devis** : visible par l'admin (lien « Signé » dans
   Administratif, « voir la signature » sur la fiche) ; taille limitée
   (nom 200 caractères, dessin 500 Ko).
6. **Paiement Stripe** : une facture n'est marquée payée que si le montant
   payé est celui de la facture ; sinon elle reste impayée et les admins
   reçoivent « Paiement Stripe à vérifier ».
7. **Adresse IP** (journal d'audit, limite d'essais, preuve de signature) :
   on garde la valeur ajoutée par Scalingo, pas celle fournie par le
   visiteur.
8. **Accès aux fichiers** : une seule règle partagée par les routes de
   téléchargement, couverte par des tests.
9. **Lien de réinitialisation du mot de passe** : fabriqué à un seul endroit.
10. **Code mort supprimé** (ancien calcul de créneaux, fonction du calendrier,
    types inutilisés).
11. Pastille « Aujourd'hui » à la couleur d'accent (plus de bleu).
12. Deux commentaires trompeurs corrigés.

### 4.21 Calendrier : plein écran, panneau repliable, lisibilité (2026-10-21)

Demande « optimiser l'affichage du calendrier » ; gênes retenues par le
client : ne remplit pas l'écran, trop d'espace perdu, lisibilité générale.
Appliqué aux calendriers Réseaux et Tâches (même composant).

- **Plein écran** : en vues Mois et Semaine, la grille descend jusqu'en bas
  de la zone de contenu (grand écran) ; les semaines se partagent la hauteur.
  Hauteur minimale 480 px sur un écran bas (la page défile alors).
- **Panneau repliable** (Réseaux) : bouton à gauche de « Aujourd'hui »,
  comme Google Agenda ; le panneau (petit mois, clients, « Afficher aussi »)
  se replie et la grille prend toute la largeur. Choix gardé en changeant de
  période (`panneau=0` dans l'adresse).
- **Lisibilité** : week-ends et jours hors du mois légèrement teintés, jour
  courant surligné à la couleur d'accent, jours passés atténués (numéro et
  publications), jours à venir en gras.

### 4.22 Actions réseaux pour tout client, notes en arborescence (2026-10-21)

**Actions réseaux** : « Nouvelle action » et « Modifier » proposent tous les
clients actifs, pas seulement ceux qui ont déjà une publication (cause de la
demande « une action peut être affectée à un client »). Dans le calendrier,
une action affiche le nom de son client (ou « Interne ») et prend la couleur
de son agenda.

**Notes** (maquette validée) : deux colonnes au lieu de trois.
- À gauche, une arborescence : recherche, bouton « + » (nouvelle note dans le
  dossier de la note ouverte), filtre client / prospect, groupes
  « Épinglées » et « Rappels », puis les dossiers qui se déplient avec un
  petit triangle pour montrer leurs notes, et « Sans dossier ».
- Survol d'un dossier : nouvelle note dedans, renommer, supprimer.
- **Glisser-déposer** d'une note sur un dossier pour l'y ranger (le menu du
  dossier dans l'éditeur reste disponible).
- Dossiers ouverts / fermés mémorisés dans le navigateur ; pendant une
  recherche, tout s'ouvre et les groupes vides disparaissent.
- Un seul niveau de dossiers (pas de sous-dossiers, choix du client).
- À droite, l'éditeur pleine largeur, inchangé.

### 4.23 Assistant Claude dans le back-office (2026-10-21)

Demande : « mettre un chat Claude dans mon appli utilisant Sonnet », niveau 3
(l'assistant lit les données et peut agir). Choix du client : toutes les
familles d'actions, historique gardé par admin, panneau **et** page dédiée.

- **Accès** : bouton étoiles dans la barre du haut (panneau à droite, gardé
  ouvert d'une page à l'autre ; plein écran sur téléphone) et rubrique
  « Assistant » du menu (page avec l'historique à gauche). Réservé aux
  admins ; chaque admin ne voit que ses conversations.
- **Modèle** : Claude Sonnet 5.5 (`claude-sonnet-5-5`, modifiable par la
  variable `ASSISTANT_MODEL`), effort moyen, réponses au fil de l'eau. En cas
  de refus de sécurité, l'API relance automatiquement la demande sur un autre
  modèle (`fallbacks: "default"`).
- **Lectures automatiques** : clients (liste, fiche), tâches (filtres : client,
  statut, les miennes, en retard), détail d'une tâche, factures, prospects,
  notes, publications et actions réseaux. Le fil montre « A lu : … ».
- **Actions, toujours après « Confirmer »** : créer / modifier une tâche
  (statut, échéance, attribution), créer une note, modifier un prospect
  (statut, relance), créer une action réseaux, créer un brouillon de
  publication, marquer une facture payée, envoyer une relance de paiement.
  La carte de confirmation est construite depuis la base (noms, montants),
  pas recopiée du texte du modèle ; l'exécution réutilise les actions
  existantes (mêmes contrôles). « Annuler », ou écrire un nouveau message
  sans décider, n'exécute rien. Chaque action confirmée est inscrite au
  journal d'audit (« Action confirmée via l'assistant »).
- **Garde-fous** : le contenu lu (commentaires de clients, notes, fiches
  prospects) est traité comme une donnée, jamais comme une consigne ; 10
  étapes au plus par demande ; chemins « /admin/… » rendus cliquables.
- **Coût** : environ 2 $ par million de mots-jetons lus et 10 $ par million
  écrits (Sonnet 5.5), soit de l'ordre du centime par échange courant, sur le
  compte Anthropic déjà utilisé par la recherche de prospects.
- Hors périmètre de cette version : suppression de données, envoi d'e-mails
  autres que la relance de paiement, pièces jointes.

### 4.24 Onglet Mail : la boîte Gmail dans l'admin (2026-10-21)

> **2026-10-22** : entrée « Mail » retirée du menu à la demande du client (pages conservées, accessibles par /admin/mail).

Demande : « inclure un onglet et gérer l'intégralité de mes mails, avec
toutes les fonctions de Gmail ». Périmètre retenu avec le client (maquette
validée) : boîte et lecture, écrire et répondre, ranger, liens avec l'admin.
Ce que Gmail fait mieux lui-même (filtres automatiques, envoi programmé,
mise en attente, réglages du compte) reste dans Gmail : lien « Ouvrir dans
Gmail » sur chaque conversation.

- **Rubrique « Mail »** (Relation client) : bouton « Nouveau message »,
  dossiers Boîte de réception (nombre de non lus), Suivis, Importants,
  Envoyés, Brouillons, Tous les messages, Spam, Corbeille, puis les
  libellés de l'admin. Recherche avec la syntaxe Gmail (`from:`,
  `has:attachment`…), pages de 25 conversations.
- **Liste** : cases à cocher et actions groupées (archiver, remettre dans la
  boîte, supprimer → corbeille Gmail, restaurer, lu / non lu, ajouter un
  libellé), étoile, repère « client » / « prospect » selon l'adresse.
- **Conversation** : messages affichés dans un cadre isolé (comme avant),
  pièces jointes téléchargeables, ouverture = marquée lue ; barre :
  archiver, supprimer, non lu, étoile, libellé ; Répondre, Répondre à tous,
  Transférer (pièces jointes d'origine comprises) ; pièces jointes à
  l'envoi (20 Mo) ; « Enregistrer le brouillon » (dans Gmail).
- **Liens avec l'admin** : fiche client / prospect de l'expéditeur, « Créer
  une tâche » (titre = objet, texte = message), « Créer une note »,
  « Résumer / répondre avec l'assistant » (ouvre le panneau avec la demande
  prête). L'assistant sait lire un e-mail et proposer un brouillon de
  réponse, enregistré dans Gmail après confirmation (jamais envoyé seul).
- **Droit Gmail ajouté** : « modify » (ranger, brouillons ; jamais de
  suppression définitive). Une connexion plus ancienne affiche un bandeau
  « Reconnecter Gmail ». Chaque admin voit sa propre boîte.

### 4.25 Calendrier Réseaux : actions prévues par les routines (2026-10-21)

Signalement : « lorsque je crée une routine, je ne vois pas les actions dans
le calendrier ». Cause : la tâche horaire ne crée l'action d'une routine
qu'à J − « jours d'avance » de chaque occurrence ; avant, rien ne
l'annonçait, et les routines internes (sans client) n'avaient aucune case
prévue.

Correctif : chaque routine active qui « crée une action » affiche dans le
calendrier, en pointillés, « Action prévue · titre · client (ou interne) »
à la date où l'action sera posée, pour toutes les occurrences de la période
affichée. Le pointillé disparaît quand la vraie action est créée (occurrence
déjà traitée). Rangé sous « Routines prévues » (case à décocher dans le
panneau) ; un clic ouvre la page des routines.

### 4.26 Éditeur de publication façon Meta Business Suite (2026-10-21)

Demandes : « redesign de la page d'édition des posts, il faudrait dès la
création du post pouvoir mettre les visuels » puis « possible de proposer de
créer un texte par rapport à l'image ». Choix du client sur maquettes :
mise en page « A · façon Meta Business Suite », bouton « Enregistrer ».

- **Même éditeur pour créer et modifier** : en tête client (création),
  réseaux et format ; titre ; **visuels** (glisser-déposer ou « Ajouter »,
  ordre par flèches, 1er = couverture, retrait) ; texte avec un onglet
  « Commun » et un par réseau (remplace l'encart « Adapter le texte par
  réseau ») ; hashtags et groupes du client. À droite : **aperçu Instagram
  en direct** (visuels et texte au fil de la saisie), puis date, catégorie,
  attribution, demande de création et bouton.
- **Visuels dès la création** : gardés dans le navigateur jusqu'à « Créer la
  publication », vérifiés (taille, format, contenu réel) avant que la
  publication soit créée, puis enregistrés dans l'ordre. Sur une
  publication existante, chaque dépôt est envoyé tout de suite.
- **Texte d'après les visuels** : « Proposer un texte d'après les visuels »
  envoie jusqu'à 4 images (réduites à 1 024 px dans le navigateur) avec le
  titre, le texte déjà saisi et le ton du client ; Claude décrit ce qui est
  visible et laisse des repères entre crochets pour le reste. Proposition
  seulement : « Utiliser ce texte » / « Ajouter ces hashtags » / « Ignorer ».
  Les vidéos ne sont pas envoyées.
- Fiche d'une publication : l'éditeur passe en tête ; suivi, kit de
  publication, comparaison des versions, création demandée, notes, échange
  avec le client et duplication restent en dessous.

### 4.27 Module Réseaux plus compact (2026-10-22)

Demande : « optimiser l'affichage plus compact de tout le module réseaux ».

- Page Réseaux : phrase d'introduction retirée, boutons d'en-tête plus bas
  (36 px) ; **liste sur une ligne par publication** (vignette 32 px, titre,
  client · réseaux · format, repères création / prête / notes en icônes,
  date « · en retard », statut) — 10 publications visibles au lieu de 7.
- « À faire » : une liste par jour (titre de groupe discret), une ligne par
  action, description tronquée, au lieu de cadres imbriqués.
- Grille Instagram sans client choisi : choix du client directement dans
  l'écran (au lieu de passer par les filtres).
- Programmation et Plans : introduction en une ligne, cadres et espacements
  resserrés ; « Renommer » un calendrier replié comme pour les modèles.

### 4.28 Fiche publication : parcours en un coup d'œil (2026-10-22)

Demandes : « optimise l'affichage, trop de place perdue ; voir en un coup
d'œil le parcours du post : idée, rédaction, création, modification, prêt,
publié » puis « ajoute une possibilité de validation à la place du client
directement dans la fiche ».

- **Frise du parcours** en tête de fiche : Idée → Rédaction → Création →
  Validation client (« Modification demandée » en rouge quand le client
  refuse) → Prête → Publiée. Étapes faites cochées avec leur date, étape en
  cours entourée, « Création non demandée » en pointillés. Clic : Idée /
  Rédaction (brouillon), Création (ouvre la tâche), Validation client (au
  nom du client, avec confirmation), Prête, Publiée (seulement une fois
  validée). Remplace le bloc « Suivi » et ses cases Prête / Faite.
- Sous la frise, les actions de l'étape : envoyer / renvoyer en
  validation, **« Valider au nom du client » désormais aussi en brouillon et
  après une demande de modification**, lien du post publié.
- Le reste de la fiche (kit de publication, comparaison des versions,
  création, notes, échange avec le client, duplication) en cartes rangées
  en colonnes qui se remplissent, sans trous.

### 4.29 BAT : annotation sur l'image et versions (2026-10-22)

Demande (lot de 7 améliorations, étape 1/3) : « annoter un BAT sur l'image »
et « versions des livrables : V1, V2, V3 côte à côte ». Choix : annotation
sur les images seulement (PDF et vidéos gardent le commentaire écrit),
pas de maquette.

- **Versions** : chaque BAT déposé reçoit un numéro de version : V1 au
  premier envoi, +1 après chaque refus du client. À la validation, seule la
  dernière version devient livrable final ; les précédentes restent
  consultables (« Versions précédentes », repliées).
- **Annotation par le client** (espace client, fiche de la tâche et page
  « À valider ») : clic sur une image → grande vue ; un clic à l'endroit à
  corriger pose un point numéroté et un commentaire. Liste des corrections
  à côté ; le client peut retirer les siennes. Seulement sur un BAT image de
  sa propre tâche « À valider », jamais en démonstration.
- **Refus** : le motif devient facultatif s'il y a des annotations ; elles
  sont ajoutées au motif (« 1. affiche.png : ce texte plus grand »), donc à
  l'historique des refus, à l'e-mail de confirmation et à la fiche admin.
- **Comparer avec la version précédente** : images côte à côte, avec les
  points posés sur chacune.
- Côté admin : même affichage (version, points, comparaison) ; la
  suppression des fichiers reste dans « Gérer les fichiers de la V… ».

### 4.30 MIKKO EDITOR, éditeur d'images du back-office (2026-12-15)

Demandes : « copier et faire en ligne le logiciel Photopea », puis « partir des
fonctions de Photocraft, réécrites à ta sauce », « fais les objets
dynamiques », « garder au maximum les fonctions d'édition » à l'ouverture d'un
PSD, « héberger les polices d'écriture », « mets-le en ligne sur mon site,
appelle-le MIKKO EDITOR, fais un logo et prends la charte graphique », et
enfin « ouvrir un fichier sur le Drive et y faire les exports ».

Éditeur original (code, nom et interface propres au projet) : ni Photopea
(propriétaire) ni Photocraft (Rust) n'ont été recopiés.

- **Accès** : `/admin/editeur`, entrée « MIKKO EDITOR » du groupe Production.
  Plein écran, hors de la coquille Workspace ; le logo ramène à l'admin.
  Session admin vérifiée par la route et par chacune de ses API.
- **PSD** : textes modifiables (styles par portion, police retrouvée par son
  nom Photoshop), objets dynamiques avec leur fichier source, formes
  vectorielles, masques, effets, réglages. Réécriture en PSD avec la même
  structure. Un texte reste affiché à l'identique tant que sa police manque.
- **Objets dynamiques** : ouvrir et modifier le contenu, remplacer, exporter,
  convertir des calques, filtres et perspective modifiables après coup.
  Illustrator et PDF : tracés modifiables quand c'est possible.
- **Calque aplati** : une image opaque posée sur tout le visuel est signalée à
  l'ouverture, avec un bouton pour la masquer (sinon les modifications faites
  dessous ne se voient pas).
- **Polices** : bibliothèque partagée entre admins (`EditorFont`), fichiers
  TTF / OTF / WOFF / WOFF2 ou zip, 15 Mo par fichier, rangés dans le stockage
  du site et inclus dans la sauvegarde complète. Google Fonts relayées par le
  serveur, parce que la politique de sécurité n'autorise que `font-src 'self'`.
- **Google Drive** : parcourir, chercher, ouvrir, enregistrer PSD, exports et
  déclinaisons, créer un dossier. Connexion séparée de Gmail, même application
  Google (voir `GUIDE_DRIVE.md`). Envoi par morceaux de 8 Mo à cause des 512 Mo
  du conteneur ; lecture en flux.
- **Décliner** : un visuel vers plusieurs formats, toujours en JPEG.
- **Logo et charte** : lettrage MIKKO existant et « EDITOR » dans un cadre de
  sélection citron ; citron, noir, Clash Display, Manrope. Fichiers
  `public/brand/mikko-editor-*.svg`.
- **Limites connues** : RVB 8 bits (pas de CMJN) ; biseautage, satin, motifs,
  fusion conditionnelle et texte déformé ou sur tracé non modifiables ; pas de
  détourage par IA ; travail en cours gardé dans le navigateur.

## Passe de nettoyage du code (2026-09-22)

Demande du client : "fais une passe globale sur le code et nettoie tout,
optimise au mieux". Faite à comportement constant — aucune fonctionnalité
ajoutée ni retirée, hors les deux points de cohérence signalés plus bas.

**Code mort supprimé** : deux composants qui n'étaient plus importés nulle
part (`form-submit-button.tsx`, `task-row.tsx` — remplacés respectivement
par le bouton déporté de la fiche client et par la vue tableau des tâches),
la fonction `groupTasksByClient` (vue "Par client" retirée le 2026-07-31),
et les cinq SVG du gabarit Next jamais utilisés. Huit fonctions exportées
sans appelant extérieur repassent en portée interne.

**Duplications regroupées** :

- le générateur de nom de fichier (accents retirés, minuscules, tirets)
  était réécrit à l'identique dans quatre fichiers alors que `slugify`
  existait déjà ;
- les six routes `/api/cron/*` répétaient la même vérification du secret →
  `denyUnauthorizedCron` (`src/lib/cron-auth.ts`), qui conserve les deux
  réponses distinctes (503 sans secret configuré, 401 si le secret ne
  correspond pas) ;
- les huit routes `/api/exports/*` répétaient la journalisation d'audit et
  les en-têtes de téléchargement → `downloadResponse` / `logExportDownload`
  (`src/lib/export-response.ts`), qui gèrent aussi l'aperçu "inline" de la
  facture mensuelle et les en-têtes supplémentaires de la sauvegarde.

**Requêtes allégées** : la page Notes rapatriait toutes les colonnes de
chaque note, de chaque client et de chaque prospect pour n'en utiliser
qu'une poignée ; trois autres pages chargeaient les clients entiers pour ne
remplir qu'une liste déroulante (`id` + `name`). Toutes passent par un
`select` explicite.

**Tables qui grossissaient sans fin, désormais purgées** par la tâche
quotidienne existante (`/api/cron/purge-sessions`, aucune tâche planifiée
ajoutée) : `EmailLog` au-delà de 90 jours (table jamais relue par
l'application), `LoginAttempt` et `PasswordResetAttempt` au-delà de 30
jours (la limite d'essais ne regarde que 15 minutes), `ClientLoginEvent`
au-delà d'un an. `AuditLogEntry` n'est volontairement pas purgée : c'est la
trace des actions sensibles.

**Deux points de cohérence** : le téléchargement du zip des visuels d'une
publication est maintenant journalisé comme les sept autres exports ;
`server-only`, utilisé dans 43 fichiers, est déclaré explicitement dans
`package.json` (il n'était disponible que par l'alias interne de Next).
Ajout d'un raccourci `npm run typecheck`.

**Non touché, volontairement** : le rendu dynamique des pages publiques
(choix documenté — contenu modifiable sans reconstruction, et base de
données absente au premier build), les trois plus gros fichiers d'actions
serveur (découpage à fort risque de régression sans tests automatiques), et
la cible TypeScript `ES2017` (sans effet réel, Next compilant selon sa
propre liste de navigateurs).

Bilan : **369 lignes supprimées pour 168 ajoutées**, `tsc`, lint et build
propres, et les 14 pages d'administration comme les 8 exports vérifiés en
conditions réelles (voir `VALIDATION.md`).

## Décisions techniques déléguées à Claude Code

Le client a explicitement délégué ces choix :

- **Hébergement** : Scalingo (écarté OVH VPS — gestion manuelle trop lourde
  pour ce besoin). RGPD/hébergement UE. Mis en ligne le 2026-07-17,
  addon PostgreSQL "Starter 512M". Domaine mikkovisuel.fr actif depuis le
  2026-07-17 (`www.mikkovisuel.fr` en CNAME vers Scalingo, `mikkovisuel.fr`
  redirigé vers `www.` via la redirection déjà existante chez OVH,
  certificat SSL généré automatiquement par Scalingo).
- **Stockage des fichiers** : disque local en dev (`./storage`, gitignored),
  bascule vers S3 en production (garde-fou dans `src/instrumentation.ts`
  qui refuse de démarrer en prod sans S3 configuré, Scalingo ayant un
  disque éphémère). Fournisseur retenu : **OVH Object Storage**
  (conteneur `marked-reines`, région Gravelines/GRA, 1-AZ Standard) —
  Scalingo n'a pas d'addon de stockage natif, et le client avait déjà un
  compte OVH pour le nom de domaine. Correctif du 2026-07-17 : les envois
  de fichiers échouaient en production (`SignatureDoesNotMatch`) à cause
  d'une incompatibilité connue entre les versions récentes du SDK AWS S3
  et l'implémentation d'OVH ; `@aws-sdk/client-s3` fixé à la version
  3.726.1 (la dernière compatible d'après OVH), vérifié par un envoi réel.
- **Base de données** : bascule de SQLite (dev initial) vers PostgreSQL
  effectuée le 2026-07-17 pour la mise en ligne (voir migration
  `20260717000000_init_postgres`). Le dev local tourne désormais aussi sur
  PostgreSQL (installé via Homebrew), plus sur SQLite.
- **Cycle de statut des tâches** : proposé par Claude Code, confirmé par le
  client le 2026-07-13 (voir ci-dessus).
- **Passe de performance** (2026-08-16, suite à un signalement "le site est
  relativement lent") : audit du SQL des migrations Prisma existantes, qui a
  montré que la plupart des colonnes de clé étrangère (`Task.clientId`,
  `Document.clientId`, `Deliverable.taskId`...) n'avaient jamais eu d'index
  dédié — Prisma n'en crée pas automatiquement, contrairement à certains
  autres ORM. 18 index ajoutés (migration purement additive, sans risque
  pour les données). Corrigé en parallèle : la page d'accueil et les pages
  pilier du portfolio (les plus visitées côté public) répétaient deux fois
  la même requête (une fois pour les métadonnées de la page, une fois pour
  son contenu) au lieu de la partager, et enchaînaient leurs sections l'une
  après l'autre plutôt que de lancer leurs requêtes en parallèle.
- **Deuxième passe de performance — cause des crashs trouvée** (2026-08-23,
  signalement "le site et l'app sont lentes, et ça crashe souvent") :
  diagnostic mené par la mesure, pas par lecture de code seule.
  - **Cause des crashs : saturation mémoire à l'envoi de livrables.** Le
    conteneur web Scalingo fait **512 Mo** (confirmé par le client). Or
    recevoir un fichier coûte **~2,5 fois sa taille** en mémoire (mesuré :
    corps de requête bufferisé par Next, puis copie de `file.arrayBuffer()`),
    et la limite applicative était de **500 Mo par fichier**, avec
    `bodySizeLimit`/`proxyClientMaxBodySize` à **2 Go** dans
    `next.config.ts`. Autrement dit, un seul livrable de 200 Mo réclamait
    ~500 Mo, soit plus que la machine entière : le conteneur était tué, ce
    qui explique à la fois les redémarrages et la lenteur juste avant
    (ramassage mémoire sous pression). Le message d'erreur du code
    anticipait d'ailleurs déjà ce cas ("fichier trop lourd pour la mémoire
    du serveur"). Corrigé en plafonnant à **50 Mo par fichier / 80 Mo par
    envoi**, avec les limites de corps de `next.config.ts` calées juste
    au-dessus (100 Mo). Les tailles sont désormais vérifiées **avant** toute
    lecture en mémoire, donc un envoi trop lourd est refusé sans rien
    allouer.
  - **Piste explorée puis abandonnée après mesure** : traiter les fichiers
    un par un plutôt que tous en mémoire. Sans effet — en Node,
    `File.arrayBuffer()` matérialise une copie que l'objet `File` retient
    ensuite lui-même (vérifié : 80 Mo → 160 Mo après copie, toujours 160 Mo
    après mise à `null` et `gc()`). Le code reste donc en envoi parallèle,
    qui protège du timeout routeur, et le seul levier réel est le plafond de
    cumul. Consigné ici pour éviter qu'on retente ce faux correctif.
  - **Mémoire réduite ailleurs** : les téléchargements de documents, de
    documents Société et de pièces jointes chargeaient le fichier entier en
    RAM (`storage.read`) **puis en faisaient une seconde copie**
    (`new Uint8Array(buffer)`), soit 2× la taille par téléchargement.
    Passés en streaming, l'adaptateur de stockage sachant déjà le faire.
  - **Avatars clients** : servis avec `max-age=0` sans `ETag`, donc
    intégralement retéléchargés depuis le stockage à **chaque** affichage
    d'une liste de clients. Ajout d'un `ETag` valant la clé de stockage (qui
    change à chaque remplacement) : le navigateur revalide toujours — un
    nouvel avatar apparaît donc immédiatement, comportement voulu préservé —
    mais reçoit un `304` sans lecture du stockage ni octet transféré.
  - **Écarté après mesure** : les vignettes (`createThumbnail`) étaient
    suspectées, à tort — 12 vignettes d'une photo 6000×4000 prennent 158 ms
    et +25 Mo. Ce n'est pas un problème.
- **Troisième passe de performance — pagination des listes Tâches et
  Documents** (2026-08-24, suite de la passe précédente, "oui tu peux") :
  la base de données seule n'expliquait pas la lenteur mesurée sur ces deux
  pages (toutes les requêtes Prisma seules < 200 ms) — la cause était la
  taille de la page HTML+React renvoyée à chaque affichage, qui grossit
  linéairement avec le nombre d'enregistrements puisque tout était chargé
  sans limite. Vérifié sur une base réaliste (120 clients / 724 tâches /
  120 documents, seedée pour l'occasion) : `/admin/documents` pesait 1,5 Mo
  et répondait en 2 à 2,6 s, `/admin/taches` 4,4 Mo en ~1 s — décomposition
  du payload Documents faite (56 % dû à la duplication du payload
  d'hydratation React, 17 % icônes SVG inline, 7 % câblage des Server
  Actions liées, ~20 % contenu réel), confirmant que réduire le nombre
  d'enregistrements envoyés était le levier le plus rentable, plutôt que la
  dédoublication d'icônes ou une virtualisation côté client (gains bien
  moindres pour un chantier plus lourd). Nouveau composant
  `src/components/admin/pagination.tsx` (Précédent/Page X sur Y/Suivant,
  conserve tous les filtres/tri déjà dans l'URL). Appliqué uniquement là où
  la lenteur était mesurée et où une vue paginée a du sens :
  - `/admin/taches`, vue **Liste** uniquement (40/page) — Kanban,
    Calendrier et Archivées gardent le jeu complet, ils en ont besoin pour
    fonctionner (répartition par statut, par date...). **Ajusté le
    2026-08-24 sur signalement client** : la pagination initiale portait
    sur l'ensemble actives+terminées confondu avant leur séparation à
    l'affichage, si bien qu'une tâche active pouvait se retrouver sur la
    page 2 ou 3 (masquée) selon le tri, tandis que la section "Terminées"
    (repliée par défaut) en affichait très peu sur certaines pages.
    Désormais les tâches actives sont toujours récupérées en entier, sans
    pagination ; seule la section "Terminées" pagine (toujours 40/page,
    contrôles déplacés dans le repli lui-même). Ce comportement ajusté ne
    s'applique que sans filtre de statut explicite — avec un statut précis
    sélectionné, la pagination porte sur l'ensemble filtré comme
    initialement livré.
  - `/admin/documents`, vue **Détaillé** uniquement (30/page) — la vue
    "Bacs" (regroupement par type) garde le jeu complet pour la même
    raison. L'encours de paiement affiché en haut de page reste calculé
    sur une requête séparée et non paginée, pour rester exact quelle que
    soit la page consultée (sommer uniquement les documents affichés
    aurait donné un total faux).
  - Mesuré après coup (même base, même méthode) : `/admin/taches` (Liste)
    passe de ~1,1 s / 4,4 Mo à ~0,3 s / 320 Ko une fois la compilation
    chaude ; `/admin/documents` (Détaillé) de ~2 à 2,6 s / 1,5 Mo à ~0,8 s /
    480 Ko. Kanban et Bacs, volontairement non paginés, restent inchangés
    (vérifié : toujours le jeu complet, aucune régression).
  - Clients, Prospection et Notes restent non paginés — volumes mesurés
    trop faibles à ce jour pour justifier le chantier (voir "Points encore
    ouverts" si la base grossit).
- **Quatrième passe de performance — mémoire du conteneur** (2026-09-08,
  "je trouve parfois des ralentissements sur mon site") : conteneur
  constaté à **100 % de sa mémoire** (512/512 Mo, mesuré deux fois à
  quelques minutes d'écart) avec seulement 2 % de CPU — signature d'une
  pression mémoire qui s'accumule avec le temps (conteneur actif depuis
  ~7h) plutôt qu'un pic de trafic. Logs de production sur la même fenêtre :
  erreurs répétées de connexion à la base (`ECONNRESET`, "Connection
  terminated unexpectedly", TLS jamais établi) sur des pages **publiques**
  (portfolio, page d'accueil) — cohérent avec un processus Node trop
  chargé mémoire pour traiter les I/O réseau à temps, plutôt qu'une panne
  de la base elle-même. Reprend les deux causes de lenteur identifiées le
  2026-08-23 mais jamais traitées :
  - **Cache natif de `sharp`** : l'optimiseur d'images intégré de Next
    (très sollicité par un portfolio public riche en photos) s'appuie en
    interne sur `sharp`, qui garde par défaut jusqu'à 50 Mo/20 fichiers/
    100 opérations en mémoire native, jamais libérés tant que le processus
    tourne. Coût quasiment pur : le cache disque de Next
    (`.next/cache/images`) sert déjà les requêtes identiques répétées sans
    repasser par `sharp`. Désactivé (`sharp.cache(false)`) et concurrence
    native plafonnée à 1 (`sharp.concurrency(1)`, contre le nombre de
    cœurs par défaut — évite qu'un pic de redimensionnements simultanés
    n'allonge d'autant les tampons décodés/encodés en mémoire) dans
    `src/instrumentation.ts` (hook `register()`, déjà utilisé pour les
    vérifications de démarrage en production).
  - **Sessions jamais purgées** : une session expirée n'était supprimée
    qu'à la prochaine tentative d'utilisation de son cookie — une session
    simplement abandonnée restait en base indéfiniment. Nouveau
    `src/lib/session-purge.ts` + route `/api/cron/purge-sessions`, même
    garde `CRON_SECRET` que les crons existants, planifiée chaque jour à
    4h dans `cron.json` (juste après la purge des livrables à 3h).
  - **Mitigation immédiate** : conteneur redémarré manuellement pendant
    l'investigation (mémoire retombée à 63 % juste après redémarrage) —
    geste ponctuel, pas un correctif ; le correctif est le point ci-dessus.
  - **Honnêteté sur la preuve** : les deux causes sont mesurées comme
    plausibles et corrigées à l'état de l'art (pratique documentée pour
    Next.js + `sharp` sur conteneur contraint), mais la vraie preuve
    — que la mémoire reste stable sur plusieurs heures/jours au lieu de
    remonter à 100 % — ne peut être observée que sur la durée, pas dans
    cette session. À surveiller (`scalingo stats`) dans les jours qui
    suivent le déploiement.
- **Cinquième passe de performance — mémoire native, pas mémoire JS**
  (2026-09-13, "le site est encore buggé", précisé ensuite en "lenteur /
  pages qui rament") : la surveillance annoncée ci-dessus a bien eu lieu et
  **le verdict est tombé — la quatrième passe n'avait traité qu'une moitié
  du problème**. Mémoire de nouveau à **95 % (489/512 Mo)** après ~19 h,
  CPU à 0 %. Différence notable avec le 2026-09-08 : cette fois **aucun
  crash ni redémarrage** (les seuls arrêts de conteneur sont les
  déploiements, code 143 = SIGTERM), et les pages publiques répondent en
  **60 à 260 ms** depuis l'extérieur — la saturation dégrade par à-coups
  (pression du ramasse-miettes) sans mettre le site à terre.
  - **Ce que la mesure a corrigé dans le raisonnement** : première
    hypothèse — "Node ignore la limite du conteneur et se croit sur la
    machine hôte" — **fausse**, vérifiée avant d'agir sur un conteneur
    de production de même taille (`scalingo run`) : V8 plafonne déjà le
    tas JS à **259 Mo** alors que l'hôte expose 56 Go. Poser un
    `NODE_OPTIONS=--max-old-space-size` n'aurait donc rien changé.
  - **Conséquence logique** : si le tas JS ne peut pas dépasser 259 Mo et
    que le RSS atteint 489 Mo, alors **~230 Mo sont hors tas** — mémoire
    native, pas des objets JavaScript. Toute chasse à la "fuite JS" est
    hors sujet.
  - **Cause retenue** : le conteneur voit **8 cœurs** et
    `MALLOC_ARENA_MAX` n'était pas défini — glibc s'autorise alors
    jusqu'à 64 arènes (8 × nproc), qui conservent la mémoire libérée au
    lieu de la rendre au système. Scénario classique avec un allocateur
    natif multi-thread comme libvips (le moteur de `sharp`, très
    sollicité par l'optimiseur d'images sur un portfolio riche en
    photos). **`MALLOC_ARENA_MAX=2` posé côté Scalingo** (variable
    d'environnement, hors dépôt).
  - **Nouvelle sonde `/api/admin/memoire`** (réservée à l'admin, même
    garde que la recherche globale) : renvoie la répartition RSS / tas JS
    / tampons externes / natif, plus le temps de fonctionnement. Ajoutée
    parce que `scalingo stats` ne donne que le RSS global : sans cette
    répartition, une éventuelle sixième passe repartirait encore à
    l'aveugle. Sert à la fois à vérifier l'effet du plafond d'arènes et,
    s'il ne suffit pas, à dire enfin **quoi** grossit.
  - Corrigé au passage : la table d'anti-répétition des alertes email
    (`src/lib/error-alert.ts`) n'était jamais purgée, alors que
    l'empreinte inclut le message d'erreur — et certains messages varient
    à chaque occurrence (ex. `Server Reference ID ... Received "x"`,
    sondes de robot). Marginal en volume (plafonné à 10 alertes/heure),
    **explicitement pas la cause des 489 Mo**, mais une table qui ne se
    vide jamais n'a pas sa place dans un processus au long cours.
  - **Honnêteté sur la preuve, à nouveau** : au redéploiement le
    conteneur repart à 297 Mo. Ce chiffre ne prouve rien en soi (un
    conteneur frais est toujours bas). La seule preuve valable est la
    courbe sur plusieurs heures/jours : si la mémoire plafonne nettement
    sous les 489 Mo précédents, le plafond d'arènes est la bonne réponse ;
    si elle remonte, la sonde dira quelle part (tas, tampons ou natif)
    grossit, et c'est là qu'il faudra reprendre.

## Points encore ouverts

- **MIKKO EDITOR, suite possible (2026-12-15)** : ouvrir directement le visuel
  d'une tâche et l'envoyer en nouvelle version de BAT ; biseautage, satin et
  motifs ; export CMJN pour l'imprimeur.

- **Publication automatique sur Instagram / Facebook — mise de côté le
  2026-10-22** (choix du client, « laisse de côté la connexion »). Pistes
  étudiées : service intermédiaire sans validation Meta, avec connexion des
  comptes clients par l'API (Upload-Post Professional ≈ 33–50 $/mois pour 25
  clients ; Zernio ≈ 78 $/mois pour 20 comptes ; Ayrshare dès 599 $/mois
  pour plusieurs clients), ou Meta en direct (gratuit, 3 à 6 semaines de
  vérification d'entreprise et d'examen de l'application, renouvellement des
  connexions tous les 60 jours). Recommandé le jour venu : Upload-Post tout
  de suite, Meta en direct en parallèle si l'abonnement doit disparaître.

- ~~**Formulaires qui perdent la saisie après une erreur**~~ — **corrigé
  le 2026-09-18** (voir le journal) : 44 formulaires passent par
  `useFormSubmit` (`src/lib/use-form-submit.ts`).

- **Renforcement de la sécurité — livré le 2026-07-28.** Audit complet mené
  en lecture seule le 2026-07-28 ("renforcer la sécurité au max"), 3 volets :
  authentification/sessions, en-têtes HTTP/infra, injections/XSS/IDOR.
  **Aucune faille critique trouvée** : pas d'IDOR (vérifié sur toutes les
  actions client-facing), pas de XSS via `dangerouslySetInnerHTML`, pas
  d'injection SQL, webhook Stripe correctement vérifié, iframe email
  correctement sandboxée, aucun secret en clair dans le dépôt. Plan de
  durcissement discuté et validé par le client sur 4 arbitrages (2FA en
  chantier séparé ; sessions gardées à 30 jours + reconfirmation du mot de
  passe avant les actions sensibles ; en-têtes simples tout de suite + CSP
  en mode Report-Only ; mise à jour Next.js), mis de côté une session puis
  repris et livré intégralement ("tu peux reprendre") :
  1. **Échappement HTML dans les emails transactionnels** (`escapeHtml`,
     nouveau `src/lib/html-escape.ts`) : faille XSS-via-email réelle
     corrigée sur 9 points d'interpolation (titre de tâche, motif de refus,
     nom de fichier, champs prospect) dans `contact.ts`, `feedback.ts`,
     `files.ts`, `tasks.ts`, `prospects.ts`, `prospect-reminders.ts`.
  2. `.env.example` complété (`CRON_SECRET`, `ENCRYPTION_KEY`,
     `GOOGLE_CLIENT_ID`/`SECRET`/`REDIRECT_URI`, `NEXT_PUBLIC_SITE_URL`).
  3. **Rate limiting des demandes de réinitialisation de mot de passe**
     (nouveau modèle `PasswordResetAttempt`, 3 demandes/15 min par email) —
     empêche le spam email via le formulaire public "mot de passe oublié".
  4. **Anciens tokens de réinitialisation invalidés** à chaque nouvelle
     demande (un seul lien valide à la fois) ; **autres sessions révoquées**
     au changement de mot de passe en étant connecté
     (`destroyOtherSessionsForSubject`, nouveau dans `src/lib/session.ts`),
     sans déconnecter la session en cours.
  5. **En-têtes de sécurité HTTP** (`next.config.ts` : HSTS,
     X-Content-Type-Options, X-Frame-Options, Referrer-Policy,
     Permissions-Policy) + **CSP en mode Report-Only** sur tout le site —
     aucune violation détectée sur les parcours public/admin/espace client
     testés.
  6. **Anti-bruteforce étendu par IP**, en plus de l'email
     (`LoginAttempt.ipAddress`, jusqu'ici jamais rempli) — seuil séparé (20
     échecs/15 min par IP, contre 8/15 min par compte) pour freiner une
     attaque distribuée sur plusieurs comptes depuis une même IP sans
     bloquer un réseau partagé sur une simple faute de frappe.
  7. **Reconfirmation du mot de passe admin (step-up)** avant les 3 actions
     les plus sensibles : suppression définitive d'un client
     (`deleteClient`), réinitialisation du mot de passe d'un client
     (`adminResetClientPassword`), usurpation d'espace client
     (`impersonateClient`) — nouveau composant partagé
     `StepUpButton`/`requireFreshAdminPassword`, remplace le simple
     `window.confirm` sur ces 3 actions précises uniquement.
  8. **Vérification par signature binaire (magic bytes)** des fichiers
     uploadés (`src/lib/file-signature.ts`, via `sharp` pour les images et
     l'en-tête `%PDF-` pour les PDF), en plus du type déclaré par le
     navigateur — appliquée aux livrables, pièces jointes, documents,
     couvertures et médias du portfolio, visuels du Hero.
  9. **Next.js mis à jour 16.2.10 → 16.2.12** (corrige plusieurs failles
     réelles : DoS, divulgation d'endpoints Server Actions, confirmées sur
     la base d'avis GitHub officiels). Dépendances restées volontairement
     en l'état par décision documentée (pas des oublis) : `@aws-sdk/
     client-s3` toujours figé à `3.726.1` (compatibilité OVH non confirmée
     comme résolue), `sharp`/`postcss` empaquetés en interne par `next`
     (aucun correctif sûr disponible côté projet), `prisma` gardé en
     dépendance de production (nécessaire au `postdeploy` Scalingo, qui
     élague les devDependencies après le build).
  10. (Priorité basse, non traité) rate limiting général au-delà du
      login/réinitialisation, sur les routes API les plus coûteuses.
  11. (Chantier séparé, non traité) 2FA/TOTP pour le compte admin.

  Détails des tests réels effectués (rate limiting déclenché en conditions
  réelles, step-up testé avec mot de passe correct/incorrect, en-têtes
  inspectés, etc.) : voir `VALIDATION.md`, section "Renforcement de la
  sécurité".
- **Suggestions de gestion globale du 2026-07-28 — 7 sur 8 livrées le
  2026-07-29** ("Peux tu aller sur ça" — le client a explicitement laissé le
  2FA de côté, chantier séparé) :
  1. **Sauvegardes automatiques de la base de données** — vérifié déjà
     couvert par l'addon Scalingo `postgresql-starter-512` (backups
     quotidiens automatiques, confirmé via `scalingo backups`). Aucun code
     nécessaire. Lacune restante : les fichiers OVH Object Storage
     (documents/livrables/médias portfolio) n'ont aucune sauvegarde
     automatisée — piste future non construite (cron `aws s3 sync` vers un
     second bucket).
  2. **Vue financière consolidée** (`/admin/finances`) — facturé/encaissé/
     reste dû, par mois (12 derniers) et par client, agrégé sur `Document`
     (factures uniquement, client démo exclu).
  3. **Recherche globale** — barre dans le header admin (`GlobalSearchBar`),
     `Promise.all` sur Client/Task/Prospect/Document, route
     `/api/admin/search` protégée (403 sans session).
  4. **Résumé hebdomadaire par email** — cron du lundi 7h
     (`/api/cron/weekly-digest`), tâches de la semaine + relances
     prospection dues + factures en retard, envoyé à tous les admins.
  5. *(Authentification à deux facteurs — explicitement laissée de côté par
     le client cette fois-ci aussi, reste un chantier séparé.)*
  6. **Journal d'audit global** (`/admin/audit`) — actions sensibles
     uniquement (connexions réussies/échouées, suppression client,
     réinitialisations de mot de passe, usurpation, invitation/révocation
     admin, exports), nouveau modèle `AuditLogEntry`, filtrable par type
     d'action.
  7. **Planning de charge** (`/admin/planning`) — nombre de tâches actives
     par semaine ISO (16 dernières), seuil de couleur vert/orange/rouge,
     basé sur `Task.eventDate`.
  8. **Rôles multi-admin** — décision validée avec le client : accès complet
     identique pour chaque compte, pas de permissions par module. Comptes
     gérés depuis `/admin/reglages` (invitation par email réutilisant le
     flux de réinitialisation de mot de passe existant, révocation protégée
     par reconfirmation du mot de passe). Chronomètre de tâche et connexion
     Gmail désormais par compte admin (`TaskTimeEntry.startedByAdminId`,
     `Admin.gmailEmail`/`gmailRefreshTokenEnc` déjà par compte) ; les
     notifications système (contact, feedback, relances, digest, devis
     signé) partent désormais vers tous les comptes admin
     (`getAdminEmails()`), plus un seul.

  (La 9ᵉ piste, modèles de tâches réutilisables pour les prestations
  récurrentes, reste explicitement écartée par le client depuis le
  2026-07-28 — ne pas la reproposer.)
- **Suggestions fonctionnalité/design du 2026-07-28 — les 3 retenues,
  livrées le 2026-07-29** :
  1. **Devis signables en ligne** — décision validée avec le client :
     signature légère sur le PDF déjà uploadé (pas de générateur de devis
     avec lignes de prix). Le client dessine sa signature à l'écran + tape
     son nom sur le devis existant dans son espace, horodatage + IP
     enregistrés (`Document.acceptedAt/acceptedByName/signatureDataUrl/
     acceptedFromIp`), admin notifié par email, badge "Accepté le ... par
     ..." affiché côté client et admin, re-signature bloquée.
  2. **Vérification du mode clair sur Prospection** — vérifié en navigateur
     (liste, Kanban, fiche détail, formulaire, fil d'activité) : les
     composants utilisent déjà les tokens de design partagés
     (`PALETTE_BADGE_CLASSES`, `text-ink-muted`), aucun défaut de contraste
     trouvé, rien à corriger.
  3. **Mini visite guidée à la première connexion client** — tooltips
     maison (pas de lib externe) pointant chaque onglet de nav dans l'ordre
     du guide PDF, affichée une seule fois (`ClientUser.hasSeenTour`),
     jamais affichée pour le compte de démonstration public partagé.

  (Les trois autres pistes — pages "étude de cas" sur le portfolio public,
  avis client à la clôture d'une tâche, lien de partage temporaire d'un BAT
  sans compte complet — restent explicitement écartées par le client depuis
  le 2026-07-28 : "pas le moment" — ne pas les reproposer sans qu'il les
  redemande.)
- Contenu détaillé de la page Contact.
- Contenu des Conditions de vente / grille tarifaire (actuellement : "tarifs
  et modalités établis au cas par cas").
- Délai de livraison du projet (non précisé).
- Assets réels (photos/flyers/vidéos de Mikko) — le portfolio est actuellement
  seedé avec des placeholders Picsum, à remplacer via l'admin (y compris,
  depuis le 2026-07-16, les 2 photos du Hero — voir section "Portfolio
  public").
- Upload vidéo en streaming (2026-07-17) : la limite de 200 Mo par vidéo est
  un plafond calibré pour la RAM du conteneur actuel, pas une limite
  définitive — repasser en upload streaming (jamais tout le fichier en
  mémoire) permettrait de la lever sans risque si des vidéos plus lourdes
  deviennent nécessaires. Non fait par choix du client (option "plafond"
  retenue plutôt que "streaming" ou "conteneur plus gros").
- ~~Identifiants Google OAuth pour la boîte mail Gmail~~ — **résolu**, Gmail
  connecté depuis le 2026-07-20 (confirmé sur `/admin/reglages` : "Connecté :
  mikko.visuel@gmail.com depuis le 20 juillet 2026"). Point retiré des
  points ouverts, cette ligne restait obsolète par erreur.
- Redirection `mikkovisuel.fr` → `www.mikkovisuel.fr` cassée ou incomplète
  (2026-07-20) : le domaine nu affiche un autre site (voir section
  "Backend interne", signalement du 2026-07-20). Configuration DNS/OVH,
  hors du code de ce dépôt — à corriger côté client dans son espace OVH,
  ou à reprendre avec Claude Code pour formuler la bonne règle si besoin
  d'aide.
- Clé API Anthropic pour la recherche automatique de prospects (2026-07-28) :
  fonctionnalité codée, mais inutilisable tant que le client n'a pas créé
  son compte console.anthropic.com et sa clé API (guide détaillé fourni :
  `GUIDE_PROSPECTION_IA.md`) — étape que Claude Code ne peut pas faire à sa
  place. Contrairement aux autres services externes du projet (Stripe,
  Resend, Gmail), celui-ci est payant à l'usage, pas seulement gratuit avec
  un palier. Une fois la clé transmise, il reste à l'ajouter en variable
  d'environnement (local + Scalingo) et à tester une recherche réelle.
- Reprise complète de l'historique de validation logicielle (2026-07-28) :
  `VALIDATION.md` ne couvre pour l'instant que les fonctionnalités livrées
  ce jour-là — les 150+ fonctionnalités antérieures ne sont pas rejouées
  rétroactivement (voir la portée notée en tête de ce fichier).
- **Déploiement chez des clients ("white-label") — étudié le 2026-07-30, pas
  encore construit.** Modèle retenu : une instance par client, hébergée par
  Mikko Visuel, en abonnement mensuel (voir le journal). Le SaaS
  multi-tenant est écarté : il faudrait porter un `tenantId` sur les 29
  modèles et re-cadrer chaque requête des ~40 fichiers de `src/lib`, avec un
  risque de fuite inter-clients à la moindre requête oubliée. Chantiers
  restant à traiter avant de pouvoir livrer une première instance :
  1. **Marque en dur** : ~104 occurrences de "Mikko Visuel" réparties sur
     ~60 fichiers (surtout des `metadata.title`), le SVG de
     `brand-logo.tsx`, les deux manifests PWA, les 8 icônes de
     `public/icons/`, et les jetons de couleur de `globals.css`. À
     externaliser dans une couche de configuration de marque, idéalement
     éditable depuis l'admin.
  2. **Licence de la police Clash Display** : les `.woff2` sont embarqués
     dans le dépôt. Redistribuer la police sur N sites clients est un
     sujet juridique à vérifier **avant** toute vente, pas un sujet
     technique.
  3. **Pages légales** : `mentions-legales` et `SalesTermsSection` sont
     encore des textes d'attente. Chez un client, ce sont des contenus
     obligatoires et propres à lui — à passer en base.
  4. **Domaine d'envoi des emails** : prévoir un expéditeur Resend unique
     et mutualisé (`no-reply@` du produit) pour toutes les instances,
     plutôt qu'un domaine à vérifier en DNS chez chaque client. Les resets
     de mot de passe imposent de toute façon un envoi serveur.
  5. **Module Gmail** : à désactiver par configuration dans les instances
     clientes (déclencherait sinon la vérification Google + l'évaluation
     CASA annuelle). Aucun code à supprimer, un simple drapeau suffit.
  6. **Exploitation** : script de provisionnement (créer app + base +
     bucket + seed + DNS) et intégration continue capable de pousser une
     mise à jour sur toutes les instances. Sans ça, le modèle tient à 3
     clients, pas à 15.
  7. **Cadre contractuel** : contrat de sous-traitance RGPD par client
     (Mikko Visuel devient sous-traitant), et test réel d'une restauration
     de sauvegarde Scalingo — jamais vérifié à ce jour.
  Réserve de marché notée : le vocabulaire du produit (BAT, livrables,
  piliers portfolio, aftermovie) est structurant dans le code comme dans
  l'interface. La cible réaliste est le studio ou l'agence créative, pas la
  PME générique.
- **Planning : tendance semaine par semaine et tableau de bord — livrés le
  2026-08-01**, voir section "Backend interne" ("Planning, troisième
  passage"). Deux tuiles candidates proposées mais **non retenues** par le
  client, à reprendre si besoin : **client le plus chargé** (répartition de
  la charge en cours par client) et **vélocité récente** (moyenne mobile des
  heures réellement travaillées par semaine).
- **Filtre Tous/Photos/Vidéos retiré de la page pilier (2026-08-16)**, en
  conséquence directe de la refonte en galeries : une galerie étant déjà un
  ensemble curaté par l'admin, filtrer par type de média n'avait plus le
  même sens à ce niveau qu'avant, quand la page listait tous les médias du
  pilier à plat. Décision prise par Claude Code, pas explicitement demandée
  — à reprendre si le client souhaite un filtre équivalent (par exemple,
  filtrer *quelles galeries* afficher selon leur contenu).
- **Rendu mobile des nouvelles pages portfolio en galeries (2026-08-16)** :
  non vérifié, seul le rendu desktop a été observé en navigateur pour cette
  passe. À confirmer à la première consultation depuis un téléphone.
- **Livrables volumineux (>50 Mo) — régression assumée du 2026-08-23.** Le
  plafond est redescendu de 500 Mo à 50 Mo par fichier parce que la machine
  ne peut pas faire autrement (voir "Deuxième passe de performance"), ce qui
  annule de fait la demande du 2026-07-14 ("retirer la limite de taille des
  livrables"). Deux façons de récupérer les gros fichiers vidéo, à
  arbitrer avec le client : (1) **envoi direct au stockage S3** depuis le
  navigateur, les octets ne transitant plus par la mémoire du serveur —
  c'est la vraie solution, elle demande une route d'upload dédiée et une
  configuration CORS côté OVH que seul le client peut faire ; (2)
  **augmenter le conteneur** Scalingo (512 Mo → 1 Go ou plus), solution
  immédiate mais payante et qui ne fait que déplacer le plafond.
- **Pagination admin — livrée le 2026-08-24 pour Tâches (Liste) et
  Documents (Détaillé)**, voir "Troisième passe de performance" ci-dessus.
  Clients, Prospection et Notes chargent toujours l'intégralité de leurs
  enregistrements à chaque affichage (seul l'Audit a par ailleurs un
  `take` fixe sans navigation) — sans conséquence visible au volume actuel
  de ces trois pages, mais à reprendre si leur volume grossit
  significativement.
- **Cache d'images perdu à chaque redémarrage.** Next optimise les photos du
  portfolio avec sharp et met le résultat dans `.next/cache`, or le disque
  Scalingo est éphémère : le cache est vidé à chaque déploiement et à chaque
  redémarrage, et les originaux pleine résolution sont alors re-décodés.
  Repéré le 2026-08-23, non traité — la correction passe par un CDN devant
  le site ou par la livraison des médias directement depuis le stockage,
  décision d'infrastructure qui appartient au client.
- **Sessions expirées jamais purgées.** Une session n'est supprimée que si
  quelqu'un la présente après expiration ; les sessions abandonnées restent
  en base indéfiniment. Sans effet sur la vitesse (la recherche se fait sur
  un index unique), mais la table grossit sans limite. Repéré le
  2026-08-23, non traité.

## Journal des modifications demandées

| Date | Demande | Traitement |
|---|---|---|
| 2026-07-13 | Cahier des charges initial transmis | Scope ci-dessus, 3 volets |
| 2026-07-13 | Confirmation du cycle de statut de tâche | Cycle figé, non rediscuté |
| 2026-07-13 | Recommandation d'hébergement | Scalingo retenu (vs OVH) |
| 2026-07-13 | Construction du backend (espace client + admin) | Livré |
| 2026-07-13 | Administration du portfolio depuis le backend | Livré (piliers/médias en base, CRUD admin) |
| 2026-07-14 | Bouton de connexion admin en bas de la page d'accueil | Livré (lien "Admin" dans le pied de page) |
| 2026-07-14 | Formats photo 3:4/9:16, vidéo 9:16 imposé | Livré (champ `aspectRatio` par média, sélecteur à l'upload pour les photos) |
| 2026-07-14 | Récupération et application de la DA officielle (Figma "Mikko Visuel 2026", planche "DA") | Livré : logo, favicon, palette (citron en accent principal), Clash Display pour les titres — voir section "Direction artistique" ci-dessus |
| 2026-07-14 | Ajout date de l'évènement + Type + Formats sur les tâches (options reprises du planning Notion du client) | Livré : nouveaux champs sur les tâches, choix multiple dans le formulaire de demande, affichage dans la gestion des tâches admin |
| 2026-07-14 | Retirer la limite de taille des livrables + upload multi-fichiers | Livré : 500 Mo par fichier (au lieu de 20 Mo), plusieurs fichiers en un seul envoi — voir section "Espace client" |
| 2026-07-14 | Pouvoir changer le statut d'un document (ex. "payée") manuellement | Livré : bouton bascule payée/impayée sur `/admin/documents` |
| 2026-07-14 | Documents sur la fiche client + filtres + échéance/relance | Livré : les 3 suggestions proposées — voir section "Espace client" |
| 2026-07-14 | Échéance de tâche + filtres/tri + édition d'une tâche existante | Livré : les 3 suggestions proposées — voir section "Espace client" |
| 2026-07-14 | Rapprocher la gestion des tâches du fonctionnement de la base Notion "TASKS" du client (plutôt qu'un pont API) | Livré : vues Kanban/Calendrier/Par client sur `/admin/taches`, en gardant les 6 statuts verrouillés et sans champ d'assignation — voir section "Espace client" |
| 2026-07-14 | Affichage de liste de tâches plus compact, en colonnes | Livré : vue `Liste` de `/admin/taches` passée en tableau à colonnes (Client/Tâche/Type-formats/Évènement/Échéance/Statut) — voir section "Espace client" |
| 2026-07-14 | Date en première colonne, Type et Formats séparés | Livré : colonnes réordonnées (Évènement/Échéance en tête), Type et Formats en colonnes distinctes — voir section "Espace client" |
| 2026-07-14 | Suggestions gestion des tâches : résumé tableau de bord, création rapide, tri par colonne (retenues 1, 2 et 4 sur 4 proposées) | Livré : compteurs "en retard"/"à valider" sur `/admin`, bouton "Nouvelle tâche" + `/admin/taches/nouveau`, en-têtes de colonnes triables sur `/admin/taches` — voir section "Espace client" |
| 2026-07-14 | Suppression de livrables (limiter le stockage) + archivage/suppression de tâche (client qui abandonne) | Livré : bouton supprimer par livrable (efface aussi le fichier stocké), archivage (`archivedAt`, hors cycle de statut) + suppression définitive sur `/admin/taches/[taskId]`, nouvel onglet `Archivées` — voir section "Espace client" |
| 2026-07-15 | Suggestions gestion des tâches : livrables sur la fiche tâche, rappel d'échéance, recherche/filtres Type-Format (les 3 retenues) | Livré : livrables déplacés sur `/admin/taches/[taskId]`, lien "Rappel" (`lastReminderAt`) sur la vue Liste, recherche + filtres Type/Format sur la vue Liste — voir section "Espace client" |
| 2026-07-15 | Suggestions espace client : aperçu BAT sur "À valider", vignettes image, pièces jointes sur "Nouvelle demande" (les 3 retenues) + pop-up de confirmation à l'envoi | Livré : livrables affichés (avec vignette) sur "À valider" et "Livrables", nouveau modèle `Attachment` pour les pièces jointes du client (visibles/supprimables côté admin), pop-up "Merci, votre demande a été prise en compte." — voir section "Espace client" |
| 2026-07-16 | Suggestions vue livrables : taille/date, icônes par type, lightbox au clic, vignette vidéo + lecture inline (les 4 retenues, sur admin et espace client) | Livré : `FileGrid` enrichi (taille/date, icônes PDF/vidéo/zip, lightbox image/PDF/vidéo), route `/api/fichiers/livrables/[id]` passée en streaming avec support `Range` pour la lecture vidéo — voir section "Espace client" |
| 2026-07-16 | Signalement : upload de livrables vidéo en échec ("Unexpected end of form") | Corrigé : `proxyClientMaxBodySize` (10 Mo par défaut, distinct de la limite Server Actions) relevé à 2 Go dans `next.config.ts` — voir section "Espace client" |
| 2026-07-16 | Icône calendrier en citron + contrôle d'upload plus explicite (2 options maquettées, option "bouton compact + liste" retenue), appliqué à tous les endroits d'upload | Livré : icône native des champs date recolorée en citron, composant partagé `FilePicker` (bouton + chips de fichiers) sur les 5 formulaires d'upload — voir section "Direction artistique" |
| 2026-07-16 | Suggestions expérience client : page d'accueil, compteurs sur les onglets, onglet actif surligné, timeline de statut visuelle (les 4 retenues) | Livré : nouvelle page `/espace-client` (redirection après connexion), badges sur "À valider"/"Administratif", nav active via `ClientNavTabs`, composant `TaskStatusTimeline` sur "Suivi" et l'accueil — voir section "Espace client" |
| 2026-07-16 | Contrôle admin pour les 2 photos du Hero (page d'accueil) + dimensions pixel des visuels homepage à fournir | Livré : modèle `HomepageHero`, upload dans `/admin/portfolio` ("Page d'accueil"), fallback propre sur les placeholders Picsum tant que rien n'est uploadé — voir section "Portfolio public" |
| 2026-07-17 | Mise en ligne du site | Livré : hébergement Scalingo + PostgreSQL, stockage OVH Object Storage, bascule SQLite→Postgres, dépôt git initialisé, site en ligne sur `https://mikkovisuel.osc-fr1.scalingo.io` |
| 2026-07-17 | Signalement : échec de l'upload d'image (page d'accueil) en production, erreur serveur générique | Corrigé : incompatibilité `@aws-sdk/client-s3` récent vs OVH Object Storage (`SignatureDoesNotMatch`), SDK fixé à la version 3.726.1 — voir "Décisions techniques déléguées" |
| 2026-07-17 | Premier retour d'expérience (7 points) : formulaire de contact → email admin ; aperçus vidéo motion en autoplay ; limite 50 Mo vidéo à retirer + bug d'upload signalé sur Aftermovie ; vue calendrier par date d'évènement (admin) ; section "demande d'amélioration interface" ; chat de commentaires par tâche ; email de confirmation à la validation d'un BAT | Livré (les 7) : voir sections "Portfolio public" et "Espace client" ci-dessus pour le détail de chaque point |
| 2026-07-17 | Ajouter la vue calendrier (par date d'évènement) côté espace client, pas seulement admin | Livré : nouvel onglet "Calendrier" sur `/espace-client/calendrier`, réutilisant `TaskCalendarView` généralisé — voir section "Espace client" |
| 2026-07-17 | Pointage du domaine mikkovisuel.fr | Livré : CNAME `www.mikkovisuel.fr` → Scalingo, redirection `mikkovisuel.fr` → `www.` déjà en place côté OVH, SSL automatique — site accessible sur son vrai domaine |
| 2026-07-17 | Signalement : sur mobile, la vidéo réellement en ligne sur le pilier Motion Design affiche toujours une icône de lecture barrée malgré le correctif autoplay | Corrigé : `/api/portfolio-media/items/[itemId]` ne supportait pas les requêtes `Range`, requises par Safari mobile pour lire une vidéo — voir section "Portfolio public" |
| 2026-07-17 | Signalement : upload d'une vidéo sur le pilier Vidéo Aftermovies en échec ("This page couldn't load") | Corrigé : conteneur de production tombé à court de mémoire (upload sans streaming + limite retirée plus tôt dans la journée) ; client a choisi de réintroduire un plafond (200 Mo, contre 3 options proposées) plutôt que le streaming ou un conteneur plus gros — voir section "Portfolio public" |
| 2026-07-17 | Rendre modifiables depuis l'admin le titre/sous-titre/bouton du Hero et le titre/sous-titre de la section portfolio | Livré : nouveau modèle `HomepageContent`, formulaire "Textes de l'accueil" dans `/admin/portfolio` — voir section "Portfolio public" |
| 2026-07-17 | Faire tourner les deux images du Hero en 3D | Livré : entrée en rotation 3D (`rotateY` miroir + zoom léger) au chargement, remplace l'ancien fondu/glissement — voir section "Portfolio public" |
| 2026-07-17 | Ajouter un mouvement perpétuel type balancement sur les images du Hero | Livré : léger balancement en boucle (`rotate` ±2-2,5°) après l'entrée 3D, désactivé si "réduire les animations" — voir section "Portfolio public" |
| 2026-07-17 | Isoler les tâches terminées en dessous dans la vue Liste + couleur verte pour le statut "Terminé" | Livré : vue `Liste` en deux tableaux (actives puis "Terminées (n)"), couleur du statut passée de violet à `emerald` — voir section "Espace client" |
| 2026-07-17 | Après modification d'une tâche, retour à la liste des tâches plutôt qu'à la fiche client | Livré : redirection changée sur `updateTask` — voir section "Backend interne" |
| 2026-07-17 | Pouvoir ajouter des pièces jointes à une tâche côté admin | Livré : nouvelle action `uploadAttachment` + formulaire sur la fiche tâche — voir section "Backend interne" |
| 2026-07-17 | Suggestions pour un résumé d'activité "depuis ma dernière connexion" sur le tableau de bord (ex. BAT validés, refus + motif) | Livré (4 des 5 catégories proposées retenues) : BAT validés, refus, nouvelles demandes clients, nouveaux commentaires clients — voir section "Backend interne" |
| 2026-07-17 | Modification de mot de passe pour les clients (avec pop-up de confirmation) + bouton de réinitialisation admin en face de chaque profil client | Livré : `/espace-client/compte` (changement avec mot de passe actuel + pop-up), bouton "Réinitialiser le mot de passe" sur la fiche client admin (envoie l'email de réinitialisation existant) — voir section "Backend interne" |
| 2026-07-17 | (Incident interne, pas une demande client) Relance du script de seed en production pour la couleur du statut "Terminé" | Corrigé le jour même : compte de démonstration créé par erreur sur la prod, supprimé, garde-fou ajouté à `seedDemoClient()` — voir section "Backend interne" |
| 2026-07-17 | Brancher Resend pour l'envoi d'emails réel | Livré : compte Resend créé, domaine `mikkovisuel.fr` vérifié (DNS chez OVH), `RESEND_API_KEY` configurée sur Scalingo, testé avec un envoi réel depuis le formulaire de contact et reçu — voir section "Espace client" |
| 2026-07-17 | Signalement : échec de l'envoi de 10 photos en pièces jointes sur une "Nouvelle demande" (cliente La Mescla) | Corrigé : upload des fichiers parallélisé (au lieu de séquentiel) sur les 3 parcours multi-fichiers, pour rester sous le délai d'attente du routeur — voir section "Espace client" |
| 2026-07-17 | Suggestions pour enrichir le tableau de bord (+ demande du client : journal de connexion des clients) | Livré (les 4 retenues) : prochains événements, tâches par statut, clients sans activité récente, journal de connexion — voir section "Backend interne" |
| 2026-07-18 | Application installable (PWA) pour iOS/Android, téléchargeable sur le site au-dessus des "Conditions", pour l'accès à l'espace client | Livré : section dédiée sur la page d'accueil (entre "Contact" et "Conditions"), manifest + icônes + service worker minimal, `start_url` vers `/espace-client`, bouton d'installation natif ou instructions selon la plateforme — voir section "Espace client" |
| 2026-07-18 | Signalement : icône de l'app tronquée sur l'écran d'accueil + texte des instructions iOS mal affiché sur mobile | Corrigé : redimensionnement des icônes passé de "cover" (recadrait le personnage) à "contain", et paragraphe d'instructions iOS qui utilisait `inline-flex` (chaque fragment de texte devenait un bloc isolé au lieu de s'enrouler) — voir section "Espace client" |
| 2026-07-18 | Même principe de PWA installable, mais côté admin, avec le lien d'installation visible uniquement sur le tableau de bord (pas côté client/public) | Livré : manifest et icônes distincts (fond noir), carte d'installation affichée seulement sur `/admin` — voir section "Backend interne" |
| 2026-07-18 | Favicon admin également en fond noir (pas seulement l'icône PWA installée) + bouton "voir l'espace client" sur les fiches client, pour visualiser ce que voient réellement les clients | Livré : favicon dédié sur tout `/admin/*`, aperçu de l'espace client par bascule de session réversible (bandeau + retour à l'admin) — voir section "Backend interne" |
| 2026-07-18 | Signalement : l'app installée depuis le tableau de bord pointait vers l'espace client au lieu de l'admin ; demande de déplacer la note d'installation tout en bas du tableau de bord | Corrigé : manifest admin désormais déclaré dès `/admin/connexion` (plus seulement les pages protégées), note déplacée en bas de page — voir section "Backend interne" |
| 2026-07-20 | Pouvoir trier les tâches (statut, date d'évènement, date d'échéance...) dans la vue Tâches et sur la fiche client | Livré : nouveau contrôle `TaskSortControl`, généralisé à toutes les vues de `/admin/taches` et à la fiche client (le tri par colonne existait déjà, mais uniquement sur la vue Liste) — voir section "Backend interne" |
| 2026-07-20 | Icône visible dès qu'une pièce jointe/livrable est attaché, dans toutes les vues résumées | Livré : composant partagé `AttachmentBadge`, intégré dans les vues admin (tableau, cartes Kanban, liste archivée, fiche client) et client (accueil, suivi) — voir sections "Espace client" et "Backend interne" |
| 2026-07-20 | Client "démo" accessible sans connexion, pour montrer aux prospects leur futur espace client | Livré (lecture seule, décision validée avec le client) : bouton public sur `/espace-client/connexion`, nouveau champ `Client.isDemo`, verrou serveur `assertNotDemo` sur toutes les actions d'écriture côté client — voir section "Espace client" |
| 2026-07-20 | Archivage automatique des livrables clients après un nombre de jours réglable en direct (roue de réglage admin) | Livré (suppression réelle du fichier, décision validée avec le client) : nouvelle page `/admin/reglages`, modèle `AppSettings`, tâche planifiée Scalingo quotidienne + purge manuelle immédiate — voir section "Backend interne" |
| 2026-07-20 | Date d'évènement affichée devant le titre + tri (croissant/décroissant, par date d'évènement ou d'ajout) sur l'onglet Livrables de l'espace client | Livré : voir section "Espace client" |
| 2026-07-20 | Pop-up de message admin affichable sur tous les comptes/espaces clients (case d'activation + texte) | Livré : réglage sur `/admin/reglages`, modale à la connexion côté client (une fois par message) — voir sections "Espace client" et "Backend interne" |
| 2026-07-20 | Différencier les livrables des BAT, avec filigrane automatique (logo en répétition, 10 % d'opacité) réglable depuis l'admin | Livré (priorité images JPG/PNG, décision validée avec le client) : nouveau champ `Deliverable.kind`, filigrane généré à la volée via `sharp` sur les BAT vus par le client (jamais sur l'original ni côté admin), activable depuis `/admin/reglages` — voir section "Espace client" |
| 2026-07-20 | Boîte mail Gmail connectée à l'admin : par client, voir tous les échanges email liés à son profil, pouvoir répondre/transférer directement dans l'application, sans jamais ouvrir Gmail | Livré (rattachement automatique par adresse email des comptes client, décision validée avec le client) : bouton "Emails" sur la fiche client, connexion OAuth2 depuis `/admin/reglages`, aucune synchronisation en base (requêtes Gmail en direct) — bloqué en usage réel tant que le client n'a pas créé ses identifiants Google (guide fourni : `GUIDE_GMAIL.md`) — voir section "Backend interne" |
| 2026-07-20 | Export PDF par client de toutes les tâches en cours non terminées (rapport d'état à envoyer au client) | Livré (téléchargement uniquement, décision validée avec le client) : bouton "Télécharger le rapport (PDF)" sur la fiche client, généré à la volée via `@react-pdf/renderer` — voir section "Backend interne" |
| 2026-07-20 | Section "Mail" globale dans le bandeau admin, entre Documents et Portfolio, regroupant les emails de tous les clients | Livré : nouvel onglet `/admin/mails`, réutilisant la recherche Gmail existante sur l'ensemble des comptes clients avec rattachement automatique par client + filtre — voir section "Backend interne" |
| 2026-07-20 | Icône lu/non lu sur les vues email + recherche par mot-clé dans l'objet/le corps des messages | Livré : icône basée sur le label Gmail `UNREAD` (fils et messages), champ "Rechercher" sur les listes email par client et globale (recherche Gmail côté serveur) — voir section "Backend interne" |
| 2026-07-20 | Adresse, SIRET et n° TVA sur la fiche client | Livré : nouveaux champs optionnels sur `Client`, ajoutés au formulaire "Informations" de la fiche client — voir section "Backend interne" |
| 2026-07-20 | Téléphone et rôle (texte libre, ex. directeur/DJ/photographe) sur chaque compte de connexion d'un client | Livré : nouveaux champs optionnels sur `ClientUser`, renseignables à la création et modifiables ensuite via un formulaire dédié sous chaque compte — voir section "Backend interne" |
| 2026-07-20 | Email de facturation sur la fiche client + bouton "Envoyer le document" par document (objet = nom du fichier, corps de message fixe fourni) + statut envoyé/non envoyé | Livré : nouveau champ `Client.billingEmail`, action d'envoi en pièce jointe (`sendDocumentByEmail`), nouveau champ `Document.sentAt` avec icône de statut — voir section "Backend interne" |
| 2026-07-20 | Lien Google Drive par client (fiche client admin), affiché dans le bandeau de menu de l'espace client et redirigeant directement vers le Drive | Livré : nouveau champ `Client.driveUrl`, onglet "Google Drive" dans `ClientNavTabs` (ouverture dans un nouvel onglet) si renseigné — voir section "Backend interne" |
| 2026-07-20 | Système d'épinglage des tâches (pastille en un clic), filtre "épinglés" dans la liste des tâches, liste des tâches épinglées sur le tableau de bord, désépinglage automatique à la fin d'une tâche | Livré (les 4 points) : nouveau champ `Task.pinnedAt`, `TaskPinButton` sur toutes les vues de tâches, case à cocher "Épinglées uniquement" sur `/admin/taches`, section "Tâches épinglées" sur `/admin`, remise à zéro automatique dans `setTaskStatus` au passage en "Terminé" — voir section "Backend interne" |
| 2026-07-20 | Demande d'une application Mac pour l'admin ; signalement : `/admin` proposait d'"Ouvrir dans l'appli" mais rouvrait l'app espace client au lieu de proposer une app admin distincte | Expliqué que l'admin est déjà installable en PWA (existant depuis le 2026-07-18) ; bug identifié et corrigé : `scope: "/"` du manifest espace client revendiquait aussi `/admin`, resserré à `/espace-client` — voir section "Backend interne" |
| 2026-07-20 | Signalement (suite) : toujours aucune icône d'installation même après le correctif de `scope` | Corrigé : `src/proxy.ts` bloquait `/admin/manifest.webmanifest` et `/admin/icon.png` derrière la connexion, invalidant le manifest aux yeux du navigateur — ces deux chemins ajoutés aux routes publiques — voir section "Backend interne" |
| 2026-07-20 | (Constat, pas une demande) `mikkovisuel.fr` sans `www.` affiche un autre site (404 sur /admin, assets étrangers au projet) | Hors code applicatif : configuration DNS/redirection OVH à vérifier côté client — ajouté aux "Points encore ouverts" |
| 2026-07-20 | Ajouter un filtre "épinglées" dans la vue tâche | Déjà présent sur `/admin/taches` ; ajouté en complément sur la fiche client (`/admin/clients/[clientId]`), qui n'avait pas ce filtre — voir section "Backend interne" |
| 2026-07-20 | Zone de glisser-déposer pour l'upload des livrables/fichiers finaux ; système d'envoi des livrables finaux par email (comme pour les factures : pièce jointe + bouton d'envoi + icône de statut), objet = "date de l'évènement - titre de la tâche" | Livré (les 2 demandes) : mode `dropzone` sur `FilePicker` (livrables uniquement), bouton "Envoyer les livrables finaux" sur la fiche tâche avec nouveau champ `Task.deliverablesSentAt` — voir section "Backend interne" |
| 2026-07-20 | Effacer le motif de refus une fois le BAT validé, en gardant une trace en historique dans la tâche | Livré : nouveau modèle `TaskRefusalHistory` (une ligne par refus, jamais supprimée), `refusalReason`/`refusedAt` remis à `null` au passage en "BAT validé" (validation client ou changement de statut admin), historique consultable sur la fiche tâche — voir section "Espace client" |
| 2026-07-20 | Rendre le statut modifiable depuis la fiche tâche + bouton "Mettre en validation" qui passe la tâche en "À valider" et prévient les profils du client par email | Livré : sélecteur de statut ajouté sur `/admin/taches/[taskId]`, bouton dédié "Mettre en validation" (désactivé si déjà "À valider"), réutilise l'envoi d'email existant de `setTaskStatus` — voir section "Backend interne" |
| 2026-07-20 | Administration des envois d'email par profil, pour éviter de spammer les clients ayant plusieurs comptes | Livré : nouveau champ `ClientUser.emailNotificationsEnabled`, bascule en un clic sur la fiche client, applique le filtre à toutes les notifications automatiques adressées aux comptes client (hors réinitialisation de mot de passe) — voir section "Backend interne" |
| 2026-07-20 | Mettre les emails automatiques par profil désactivés par défaut (plutôt qu'activés) | Livré : `ClientUser.emailNotificationsEnabled` passé en opt-in (`@default(false)`), un nouveau profil ne reçoit rien tant que l'admin ne l'active pas explicitement — voir section "Backend interne" |
| 2026-07-20 | "Où on administre les mails ?" / demande d'un seul endroit pour gérer les notifications de tous les profils | Livré : nouvelle section "Notifications email par profil" sur `/admin/reglages`, tous les comptes de connexion de tous les clients listés avec la même bascule que sur chaque fiche client — voir section "Backend interne" |
| 2026-07-21 | Garder un historique des changements de statut d'une tâche (qui, date, heure), et tracer la validation du BAT | Livré : nouveau modèle `TaskStatusHistory`, alimenté à la création et à chaque changement de statut (admin et client) ; historique consultable sur `/admin/taches/[taskId]`, section "Historique des statuts" ; la validation de BAT est un changement de statut comme un autre et y apparaît donc aussi — voir section "Backend interne" |
| 2026-07-21 | Ne pas faire apparaître les tâches du client de démo dans les listes courantes (réglage ou filtre en dur) | Livré (filtre en dur retenu, plus simple) : nouveau filtre partagé `EXCLUDE_DEMO_CLIENT_TASKS`, appliqué sur `/admin/taches` et le tableau de bord `/admin` ; les tâches restent gérables depuis la fiche du client de démo lui-même — voir section "Backend interne" |
| 2026-07-21 | Ajouter une fonction de suppression des documents | Livré : nouvelle action `deleteDocument` (miroir de la suppression des livrables/pièces jointes), bouton "Supprimer" sur `/admin/documents` et sur la fiche client — voir section "Backend interne" |
| 2026-07-21 | Ajouter le réglage des notifications par email dans les pages profil de chaque client (dans les réglages) | Livré : nouvelle section "Notifications par email" sur `/espace-client/compte` ("Mon compte"), le client peut désormais activer/désactiver lui-même ses notifications, en plus du contrôle déjà existant côté admin — voir section "Espace client" |
| 2026-07-21 | Suivi du temps passé par tâche : chronomètre visible dans le header, arrêt automatique du précédent au démarrage d'un nouveau, vue du temps passé sur la vue globale, champ temps estimé (minutes), jauge colorée (vert/orange 80 %/rouge >100 %), rien de tout ça côté espace client. 4 précisions tranchées avant développement : démarrage/arrêt sur la fiche tâche uniquement, ajout manuel de temps possible, journal détaillé des sessions, jauge sur la vue Liste + fiche tâche | Livré (les 4 points, précisions comprises) : nouveau modèle `TaskTimeEntry`, chronomètre dans le header admin (toutes les pages), nouveau champ `Task.estimatedMinutes`, jauge colorée sur `/admin/taches` (colonne "Temps") et la fiche tâche, journal des sessions avec ajout manuel et suppression — voir section "Backend interne" |
| 2026-07-21 | Pouvoir valider/refuser un BAT directement depuis l'admin (boutons sur la fiche tâche quand le statut est "À valider") | Livré : `validateTaskByAdmin`/`refuseTaskByAdmin`, mêmes notifications email au client qu'aujourd'hui (précision tranchée avant développement), attribuées à "Mikko (admin)" — voir section "Backend interne" |
| 2026-07-21 | Bien distinguer "en retard" (rouge) d'une échéance le jour même (bleu gras, sans la mention "en retard") | Livré : seuil de retard basé sur minuit du jour même plutôt que l'heure courante, appliqué aux 3 vues de tâches et au compteur du tableau de bord — voir section "Backend interne" |
| 2026-07-21 | Afficher les numéros de semaine dans la vue Calendrier | Livré : numérotation ISO 8601 ("S27"...) sur `TaskCalendarView`, admin et espace client — voir section "Backend interne" |
| 2026-07-21 | Pouvoir trier la vue Clients par ordre d'ajout ou alphabétique | Livré : contrôle "Trier par" sur `/admin/clients`, même pattern que le tri des tâches — voir section "Backend interne" |
| 2026-07-21 | Signalement : masquer les tâches de l'espace de démonstration des listes courantes | Confirmé par le client comme doublon de la demande du 2026-07-20, déjà livrée (`EXCLUDE_DEMO_CLIENT_TASKS`) — rien à refaire |
| 2026-07-21 | Ajouter un statut de tâche "Non commencé" entre "Nouveau" et "En cours" | Livré : rouvre explicitement le cycle des statuts verrouillé le 2026-07-13 (demande explicite du client), se replie sur l'étape "Nouveau" côté timeline espace client — voir section "Backend interne" |
| 2026-07-21 | Styliser le rapport PDF par client (tâches en cours) pour coller à la DA sombre du site | Livré : fond sombre, accent citron, titres en Clash Display, badges de statut recolorés selon la vraie couleur du statut. Au passage, correction d'un bug de rendu du `.woff2` de Clash Display dans le PDF (espaces parasites dans certains mots) en passant à un `.ttf` du même fichier — voir section "Backend interne" |
| 2026-07-23 | Ajouter un module de notes internes qui se comporte comme Apple Notes | Livré : nouvel onglet "Notes" (admin uniquement, jamais visible côté espace client), dossiers + épinglage, rattachement optionnel à un client, éditeur de texte riche (Tiptap) avec checklists, sauvegarde automatique sans bouton ni rechargement — voir section "Backend interne" |
| 2026-07-23 | Rendre tout le côté admin utilisable jusqu'à mobile/tablette (pas seulement une fenêtre desktop réduite) | Livré : en-tête admin corrigé, ligne d'actions et email trop long corrigés sur la fiche client, vue Calendrier des tâches contenue dans son propre défilement horizontal (au lieu de faire défiler toute la page), module Notes passé en navigation à un seul panneau sous 768px façon Apple Notes iPhone — voir section "Backend interne" |
| 2026-07-23 | Sur la vue Liste des tâches, replier Type/Format/Temps derrière un triangle par ligne et retirer le bouton "Modifier" (redondant avec le titre, déjà cliquable) | Livré : nouveau composant `TaskTableRow`, tableau réduit à Évènement/Échéance/Client/Tâche/Statut par défaut, détails dépliables par ligne — voir section "Backend interne" |
| 2026-07-23 | Cacher le client "Espace de démonstration" partout dans l'admin | Livré : nouveau filtre partagé `EXCLUDE_DEMO_CLIENT` (miroir de `EXCLUDE_DEMO_CLIENT_TASKS`), appliqué à la liste Clients, au tableau de bord, aux sélecteurs "Client" (Tâches/Documents/Notes/Mail/nouvelle tâche), à Réglages et à l'export CSV clients ; reste géré normalement depuis sa propre fiche — voir section "Backend interne" |
| 2026-07-23 | Suggestions gestion des tâches : dupliquer une tâche, checklist par tâche (fonctionnalités) + actions groupées, pastille de compteur nav, glisser-déposer Kanban (ergonomie) — 5 retenues sur 6 proposées | Livré (les 5, glisser-déposer déjà existant reconfirmé) : bouton "Dupliquer" + `duplicateTask`, nouveau modèle `TaskChecklistItem` + section Checklist sur la fiche tâche, sélection multi-lignes + barre d'actions groupées sur la vue Liste, pastille "en retard + à valider" sur "Tâches" dans le nav — voir section "Backend interne" |
| 2026-07-24 | Signalement : page blanche en envoyant un JPG et un MP4 ensemble en livrable | Corrigé : `uploadDeliverable`/`uploadAttachment` attrapent désormais un échec de stockage/mémoire et renvoient un message clair au lieu de laisser planter la page ; ajout d'un écran d'erreur habillé (`src/app/admin/error.tsx`) pour tout le reste de l'admin — voir section "Backend interne" |
| 2026-07-24 | Suggestions backend : pastille "Mail" non lus, panneau sécurité (tentatives échouées), rappels sur les notes, export complet en ZIP — 4 retenues sur 5 (relance factures écartée) | Livré : `getUnreadThreadCount` (cache 60s), section "Sécurité" sur `/admin/reglages`, `Note.reminderAt`/`reminderSentAt` + vue "Rappels" + cron quotidien `/api/cron/note-reminders`, export ZIP `/api/exports/tout` (+ nouvel export documents.csv) — voir section "Backend interne" |
| 2026-07-24 | Signalement : l'envoi de plusieurs livrables d'un coup (13 fichiers, 8,4 Mo) fait ramer l'admin | Corrigé : vignettes redimensionnées (320px, WEBP) générées à la volée pour la grille de fichiers au lieu des images en pleine résolution, plus chargement différé (`loading="lazy"`) — voir section "Backend interne" |
| 2026-07-24 | Pouvoir démarrer/arrêter le chronomètre par une petite icône directement dans la vue Liste des tâches, avant de déployer | Livré : `TaskTimerIconButton` (icône lecture/stop à côté de l'épingle), rouvre le choix du 2026-07-21 limitant ça à la fiche tâche — voir section "Backend interne" |
| 2026-07-28 | Signalement : le compteur "Tâches" du tableau de bord compte toutes les tâches, y compris "Terminé" | Corrigé : le grand nombre est désormais les tâches en cours (hors "Terminé"), le total en petit en dessous — voir section "Backend interne" |
| 2026-07-28 | Nouvel onglet "Prospection" (CRM léger) : fiches prospect, statut sur 5 valeurs, envoi d'email, relances configurables, suppression, conversion en client, recherche automatique de prospects par IA | Livré : voir section "Backend interne" pour le détail complet (modèle `Prospect`, pages `/admin/prospection`, cron de relance, intégration Anthropic avec dégradation propre sans clé). Bug latent trouvé et corrigé pendant les tests : plantage de l'envoi d'email si le token Gmail est expiré (corrigé pour Prospection et pour les clients) |
| 2026-07-28 | Mode d'emploi client illustré, dans la DA du site, en PDF téléchargeable | Livré : bouton sur `/admin/reglages`, généré à la volée (`@react-pdf/renderer`), une section par onglet de l'espace client — voir section "Backend interne" |
| 2026-07-28 | Validation logicielle (VSI) permanente, à maintenir à chaque nouvelle fonctionnalité | Livré : nouveau `VALIDATION.md` (cas passants/bloquants réellement testés), règle de maintenance ajoutée dans `CLAUDE.md` — portée initiale limitée aux livraisons du 2026-07-28, historique antérieur non rejoué rétroactivement — voir section "Backend interne" et "Points encore ouverts" |
| 2026-07-28 | Suggestions Prospection : mini fil d'historique par prospect (emails/relances/statuts) + lien direct vers la fiche client convertie — 2 retenues sur 4 proposées | Livré : nouveau modèle `ProspectActivity` (créé/statut/email/relance/converti, ordre chronologique inverse) affiché sur la fiche prospect ; lien "Voir la fiche client →" ajouté sur la ligne (Liste) et la carte (Kanban) une fois converti — voir section "Backend interne" |
| 2026-07-28 | "As-tu des suggestions pour la gestion globale ?" | Pas construit — 9 pistes proposées, 8 retenues et notées dans "Points encore ouverts" pour être reprises plus tard (sauvegardes auto, vue financière, recherche globale, digest hebdomadaire, 2FA admin, journal d'audit global, planning de charge, rôles multi-admin) ; "modèles de tâches réutilisables" explicitement écartée par le client |
| 2026-07-28 | "Vois-tu autre chose à améliorer côté fonctionnalité ou design ?" | Pas construit — 6 pistes proposées, 3 retenues et notées dans "Points encore ouverts" (devis signables en ligne, vérification du mode clair sur Prospection, mini visite guidée à la première connexion client) ; 3 explicitement écartées pour l'instant par le client (pages "étude de cas" portfolio, avis client à la clôture d'une tâche, lien de partage temporaire d'un BAT) |
| 2026-07-28 | "Peux-tu voir pour renforcer la sécurité au max du site ?" | Audit complet mené (lecture seule) — aucune faille critique trouvée (pas d'IDOR, pas de XSS via `dangerouslySetInnerHTML`, pas d'injection SQL, webhook Stripe et sandbox email intacts). Plan de durcissement (11 points) discuté et validé sur 4 arbitrages avec le client, mis de côté une session ("quand les tokens seront rechargés") — voir ligne suivante pour la reprise |
| 2026-07-28 | "Tu peux reprendre" (renforcement de la sécurité) | Livré : les 9 points du plan (hors 2FA et rate limiting général, explicitement hors périmètre) — voir section "Points encore ouverts" pour le détail complet et `VALIDATION.md` pour les résultats de test réels (rate limiting déclenché en conditions réelles, step-up testé mot de passe correct/incorrect, en-têtes HTTP inspectés, CSP Report-Only sans violation sur les parcours testés) |
| 2026-07-29 | Reprise des 7 pistes "gestion globale" + 3 pistes "fonctionnalité/design" du 2026-07-28 (2FA explicitement laissé de côté, reste un chantier séparé) | Livré : les 10 points (sauvegardes déjà couvertes par Scalingo, vue financière, planning de charge, recherche globale, rôles multi-admin, journal d'audit global, digest hebdomadaire, devis signables en ligne, mode clair Prospection vérifié, visite guidée première connexion) — voir section "Points encore ouverts" pour le détail complet et `VALIDATION.md` pour les résultats de test réels |
| 2026-07-29 | "Peux tu vérifier la partie notes, je n'ai pas accès au bouton de suppression d'une note" | Bug trouvé et corrigé : la barre d'outils de l'éditeur de note (`notes-app.tsx`) était forcée sur une seule ligne sans pouvoir rétrécir ni passer à la ligne, débordait de son conteneur dès qu'une note n'avait ni dossier ni client lié, et le bouton "Supprimer" (dernier de la rangée) se retrouvait coupé/inatteignable au clic — reproduit à plusieurs largeurs d'écran, corrigé en autorisant la barre à passer à la ligne, re-testé après correctif |
| 2026-07-29 | "Ce ne serait pas un automatisme mais un agent, dans mon application Claude, qui pousse les lignes dans Scalingo" — pour la recherche/qualification automatique de prospects | Expliqué pourquoi un agent Claude Code planifié n'est pas le bon mécanisme (accès direct à la base de production nécessaire, plus risqué qu'utile) — le client a choisi de construire cet agent lui-même dans Cowork plutôt que de le faire développer ici. Demande reformulée en conséquence : fournir un modèle CSV + une fonction d'import sur le site |
| 2026-07-29 | "Donne-moi un modèle de tableau CSV à remplir, et ajoute une fonction d'import des prospects directement sur le site" | Livré : nouveau champ `Prospect.website` (site web, cohérent avec les 3 sources de prospects — manuel, recherche IA, import), modèle CSV téléchargeable (`public/modele-import-prospects.csv`), import CSV sur `/admin/prospection` (colonnes reconnues avec tolérance accents/casse/synonymes, déduplication contre la base existante et au sein du fichier par email/Instagram, lignes sans nom ignorées proprement) — voir `VALIDATION.md` pour le détail des tests |
| 2026-07-30 | "J'aimerais pouvoir scaler ce site pour le mettre en place chez des clients, penses-tu que c'est faisable ?" | Étude de faisabilité menée (lecture seule, aucun code produit) : verdict **faisable**, mais uniquement en « une instance par client », pas en SaaS multi-tenant — l'application est mono-tenant par construction (aucune notion d'organisation dans le schéma, singletons `AppSettings`/`HomepageContent`/`HomepageHero`, `Admin` = l'équipe et `Client` = ses clients). Points favorables relevés : couche d'autorisation centralisée (`dal.ts`), stockage déjà abstrait (S3/disque), tous les services externes optionnels avec dégradation propre, déploiement déjà scripté (Procfile + `cron.json`). Chantiers identifiés et arbitrages pris : voir "Points encore ouverts" |
| 2026-07-30 | Arbitrage sur le modèle commercial des instances clientes | Décidé : **hébergement par Mikko Visuel, en abonnement mensuel** (une app Scalingo par client sur son compte, domaine du client). Écarté : instance sur le compte du client, qui ferait perdre la main sur les mises à jour et le récurrent — conservée uniquement en option facturée plus cher pour un client qui l'exigerait. Implications à traiter : contrat de sous-traitance RGPD par client, test réel de restauration de sauvegarde, coût infra par instance à répercuter dans le prix. Argument commercial déjà en place : la réversibilité (exports CSV/ZIP complets) est déjà codée |
| 2026-07-30 | Module Gmail : sort dans l'offre client | Laissé **tel quel pour l'instant**, aucun code touché. Précision apportée au client, qui pensait que l'envoi de facture passait par Gmail : ce n'est pas le cas, il passe par Resend en pièce jointe (`sendDocumentByEmail`) — le module Gmail n'est que la boîte mail intégrée `/admin/mails`. Point à retenir pour le chantier white-label : la vérification Google + l'évaluation de sécurité CASA annuelle ne se déclenchent que si le module est distribué à d'autres comptes Google ; sur l'instance de Mikko Visuel seule (projet Cloud en mode Testing), il n'y a aucun coût ni vérification |
| 2026-07-30 | "Le fait d'appuyer sur envoyer la facture ouvre une nouvelle fenêtre avec le mail préparé" — retenu en **ajout** de l'envoi automatique, pas en remplacement | Livré : nouveau `src/lib/mail-draft.ts`, bouton "Préparer le mail" à côté de "Envoyer le document" (fiche client et `/admin/documents`) et de "Envoyer les livrables finaux" (fiche tâche). Limite du protocole signalée au client avant construction : `mailto:` ne peut pas porter de pièce jointe (RFC 6068) — le corps renvoie donc vers l'espace client (lien authentifié, pas de lien de téléchargement public), et le bouton ne marque ni `Document.sentAt` ni `Task.deliverablesSentAt`. Voir section "Backend interne" et `VALIDATION.md` |
| 2026-07-30 | "J'aimerais gérer mes clients d'une meilleure façon, notamment en termes de tri, catégorisation, contacts (prendre les profils d'espace client, mais ajouter la possibilité d'ouvrir ou non un espace client). Il faudrait également retrouver une section Contacts dans le bandeau du haut. Tu peux par contre supprimer l'onglet Mail qui ne me sert à rien." | Livré, 4 volets — voir section "Backend interne" pour le détail : (1) **contacts dissociés de l'accès** (`ClientUser.email`/`passwordHash` nullables + `portalAccessEnabled`, trois états d'accès, ouverture/fermeture et invitation par boutons séparés, création en 3 modes) ; (2) **catégorisation** (`Client.categoryId` sur la liste ouverte `client_category`, gérable depuis `/admin/listes`) ; (3) **tri/recherche/filtres** sur `/admin/clients` (recherche incluant les contacts, filtre par catégorie avec compteurs, tri par nombre de tâches) et nouvel onglet `/admin/contacts` ; (4) **suppression de l'onglet et de la page Mail** (le reste du module Gmail conservé). Migration corrigée à la main pour ne pas couper l'accès des comptes existants. Voir `VALIDATION.md` pour les tests réellement exercés |
| 2026-07-30 | Arbitrages pris avant construction (3 questions posées) | Périmètre Gmail : **onglet + page seulement**, fils par client et composeur prospect conservés. Catégories : **une catégorie unique** par client (les étiquettes multiples et la combinaison des deux ont été écartées). Ouverture d'accès : **les deux au choix** — invitation par email *et* mot de passe défini par l'admin |
| 2026-07-30 | Cinq demandes de réglage après la refonte clients : (1) pastille "Tâches" du bandeau, (2) tâche en retard fantôme sur le tableau de bord, (3) allègement de la liste clients + avatar, (4) refonte de la mise en page de la fiche client, (5) regroupement des tâches terminées | Livré, les 5 — voir section "Backend interne". (1) La pastille compte désormais toutes les tâches hors "Terminé" au lieu de "en retard + à valider". (2) **Bug trouvé, la piste du client était fausse** : ce n'était pas une tâche de l'espace de démo (déjà correctement exclu) mais une tâche **archivée** — le tableau de bord ne filtrait pas `archivedAt`, contrairement à la pastille et à la liste. Nouveau filtre partagé `ACTIVE_TASKS` appliqué aux 12 requêtes du tableau de bord. (3) Avatar rond (nouveau champ `Client.avatar*`, upload validé jusqu'à la signature binaire), catégorie affichée, compteurs de contacts/tâches et tri par nombre de tâches retirés. (4) Bandeau collant avec "Enregistrer" en haut à droite, informations sur deux colonnes (identité / facturation), contacts compacts et dépliables, création de contact et de tâche en modale `<dialog>` native, tâches affichées avec le même tableau que `/admin/taches`. (5) Tâches terminées repliées par défaut, sur la liste globale comme sur la fiche client. Voir `VALIDATION.md` — un second bug a été trouvé et corrigé pendant les tests |
| 2026-07-30 | "Peux-tu me donner des améliorations dans la gestion clients / tâches ?" | 6 pistes proposées après lecture du code (pas des généralités) : planning en heures, assignation des tâches, rapport de temps/rentabilité, archivage client, relance client, fil d'activité client. **3 retenues et livrées** : planning pondéré par le temps estimé, archivage réversible d'un client, rapport Temps & rentabilité sur `/admin/finances`. Écartées pour l'instant : relance client et fil d'activité. Les **dépendances entre tâches** ont été déconseillées (lourdes à maintenir, volume insuffisant) et les **tâches récurrentes** signalées comme voisines des "modèles de tâches réutilisables" déjà écartés le 2026-07-28 |
| 2026-07-30 | Assignation des tâches à un administrateur | Pas construit — le client a répondu "pas encore, mais c'est prévu" (il travaille seul aujourd'hui). Constat à l'origine de la proposition : les comptes multi-admin existent depuis le 2026-07-29 mais `Task` n'a aucun champ de responsable, donc à plusieurs personne ne sait qui fait quoi. À reprendre le jour où un second compte est réellement actif — voir "Points encore ouverts" |
| 2026-07-30 | "Penses-tu à d'autres améliorations globales ?" | 6 constats remontés après audit du projet (au-delà des clients/tâches) : absence totale de tests automatisés, absence de sauvegarde des fichiers, absence de remontée d'erreur en production, CSP en Report-Only qui ne collecte rien, dépendances à mettre à jour, mentions légales et CGV toujours en texte d'attente. **Correction apportée au passage** : la "réversibilité déjà codée" annoncée le 2026-07-30 dans le contexte white-label était inexacte — l'export ne contenait aucun fichier |
| 2026-07-30 | Retenu sur ces constats : sauvegarde des fichiers + alerte d'erreur en production | Livré (2 sur 6) — voir section "Backend interne". **Non retenus** : les tests automatisés (proposés en priorité n°1, écartés par le client), la CSP, les dépendances et les pages légales. Le constat sur les tests reste noté : les 3 dernières sessions ont chacune révélé en test manuel un bug qu'un test unitaire aurait attrapé immédiatement |
| 2026-07-30 | "Lorsque je suis sur l'écran d'une tâche, le retour se fait sur le client et non retour à la liste des tâches" | Corrigé : le lien de retour de `/admin/taches/[taskId]` pointait en dur vers la fiche client. Il renvoie désormais vers la liste des tâches, et le client reste accessible par un second lien juste à côté — c'était le seul lien vers lui sur cette page, le remplacer purement et simplement l'aurait rendu injoignable |
| 2026-07-30 | "Fais une passe globale sur le code, détecte les superflus, les incohérences et corrige-les" | Passe de nettoyage menée à l'outil (`knip`) plutôt qu'à l'œil, puis chaque signalement vérifié à la main avant suppression — les faux positifs (`public/sw.js` référencé par chaîne de caractères, `@prisma/client` requis par le client généré, types référencés par des interfaces exportées) ont été **écartés sans y toucher**. Supprimés : `src/lib/zip.ts` devenu orphelin, `movePillar` jamais branché depuis le commit initial, le bloc `searchThreadsAcrossClients` et ses deux types (restes de l'onglet Mail supprimé), `ColorSwatch`. Fusionnés : `formatBytes`/`formatFileSize` et `formatHoursLong`/`formatHours`, tous introduits en double lors des sessions précédentes. Retirées : dépendances `pg`, `@types/pg`, `@types/bcryptjs` (déjà fournies par `@prisma/adapter-pg` et `bcryptjs`). Harmonisés : deux requêtes réécrivaient `ACTIVE_TASKS` à la main. Lint désormais **sans aucun avertissement**. Total : 246 lignes retirées pour 53 ajoutées |
| 2026-07-30 | **Défaut trouvé pendant cette passe, présent en production** | `instrumentation.ts` entraînait Prisma dans le bundle **Edge** (le proxy y tourne), qui ne supporte pas les modules Node : le build affichait "Ecmascript file had an error" puis concluait malgré tout "Compiled successfully", et l'alerte d'erreur était inopérante côté Edge. Introduit avec l'alerte email et non détecté parce que la vérification du build filtrait uniquement la ligne de conclusion. Corrigé par un garde `NEXT_RUNTIME !== "nodejs"`, qui fait disparaître la branche et ses imports du bundle Edge. Build désormais réellement propre |
| 2026-07-31 | Cinq réglages d'ergonomie : (1) filtres et tris repliés dans un menu déroulant sur toutes les vues, (2) bouton "Ajouter un document" en pop-up comme pour les tâches, (3) champ "durée estimée" à la création d'une tâche, (4) styles de texte qui disparaissent au scroll dans les Notes, (5) possibilité de mettre des liens dans les tâches | Livré, les 5 — voir sections "Backend interne" et "Espace client". Deux points ont été **précisés avec le client avant de coder** plutôt que devinés : (5) signifiait la **détection automatique des URLs** dans les textes libres (pas un champ "liens" structuré en base, option écartée), et (1) portait sur l'**admin uniquement** (pas les tris de l'espace client, jugés déjà légers). Nouveau composant partagé `FilterMenu` (`<details>` natif, donc sans JavaScript, cohérent avec l'état-dans-l'URL des pages listes) appliqué à Tâches, Clients, Documents, Contacts, Prospection et Audit, avec une pastille indiquant le nombre de filtres actifs — replier des filtres ne doit jamais masquer qu'une liste est filtrée. Deux exceptions assumées : le **sélecteur de vue** (liste/kanban/calendrier) et la **recherche texte** restent hors du menu, l'un étant de la navigation et l'autre le chemin le plus fréquent vers une fiche |
| 2026-07-31 | Précision sur (3) : le champ existait déjà | `Task.estimatedMinutes` était en base et modifiable à l'**édition** d'une tâche depuis le 2026-07-30 (il alimente la jauge de temps et le planning de charge), mais absent du formulaire de **création** — il fallait donc créer la tâche puis la rouvrir pour l'estimer. Le parsing a été extrait dans `parseEstimatedMinutes` et partagé par la création et l'édition plutôt que dupliqué. Champ volontairement **réservé à l'admin** (prop `allowEstimate`) : c'est un suivi interne, jamais exposé au client, et `createTaskByClient` ne le lit pas |
| 2026-07-31 | Précision sur (4) : cause réelle | Ce n'était pas une disparition des styles appliqués mais de la **barre d'outils** : elle vivait à l'intérieur du conteneur défilant de l'éditeur, donc dès qu'une note dépassait la hauteur visible, gras/titre/listes devenaient inatteignables au milieu du texte. Corrigé en la rendant `sticky` avec un fond opaque |
| 2026-07-31 | "Dans l'onglet liste déroulante, changer la façon de déterminer les couleurs : il manque des couleurs, peut-être mettre une roue RGB ?" | Livré en **palette élargie de 8 à 24 teintes**, pas en roue RGB — arbitrage tranché avec le client après lui avoir exposé la contrainte réelle. Les couleurs ne sont pas stockées en hexadécimal mais sous forme de **noms** rendus par des classes Tailwind écrites en dur, ce qui est précisément ce qui fait fonctionner le mode sombre et les exports PDF ; une couleur libre aurait imposé de **calculer** le contraste du texte pour chaque teinte et chaque thème, faute de quoi un jaune pâle produit un badge illisible. Le client a préféré la palette élargie, avec deux demandes explicites : **aperçu par pastille de couleur** et **libellés en français**. Les 8 couleurs d'origine sont conservées à l'identique (aucune migration, les lignes en base restent valides), les gris quasi identiques de Tailwind (`zinc`, `neutral`) ont été écartés au profit de 4 tons foncés nettement distincts (Bordeaux, Brun, Vert sapin, Bleu nuit) — à 24 entrées, l'enjeu devient de rester distinguable d'un coup d'œil |
| 2026-07-31 | Sélecteur de couleur refait au passage | L'ancien `ColorSelect` était une liste déroulante native affichant les identifiants bruts en anglais ("slate", "emerald"...) **sans aucun aperçu** — déjà peu lisible à 8 couleurs, inutilisable à 24. Remplacé par un bouton montrant la pastille et le nom français de la couleur courante, ouvrant une grille de 24 pastilles (libellé français en infobulle et en nom accessible, coche sur la couleur active). Le contrat côté serveur est inchangé : la valeur part toujours dans `formData` sous le nom `color` |
| 2026-07-31 | Ajouter un statut de tâche "Bloqué", entre "Non commencé" et "En cours" | Livré — **3e réouverture du cycle verrouillé** (6 statuts figés le 2026-07-13, "Non commencé" ajouté le 2026-07-21, "Bloqué" le 2026-07-31). Le cycle compte désormais 8 statuts. Couleur : Rouge, rendue disponible par l'élargissement de palette du même jour. Reste `locked: true` comme les autres : impossible à supprimer depuis /admin/listes, seuls libellé, couleur et ordre y restent modifiables. Le Kanban, le sélecteur de statut et les filtres se peuplent depuis la base, donc le nouveau statut y apparaît sans code supplémentaire |
| 2026-07-31 | Conséquence à connaître : le client ne voit pas qu'une tâche est bloquée | La timeline de l'espace client se replie sur **4 étapes** (Nouveau, En cours, À valider, Terminé) : "Bloqué" se replie sur "Nouveau", exactement comme "Non commencé", puisqu'il est placé avant "En cours" dans le cycle. C'est un **choix de repli assumé, pas un oubli** — le blocage reste une information interne, visible de l'admin seul. À rouvrir si le client doit être averti d'un blocage : il faudrait alors une 5e étape ou un état d'avertissement, comme celui déjà utilisé pour "À modifier" |
| 2026-07-31 | Mise en production sur Scalingo | Demandée explicitement par le client à la suite de ces changements. Le statut "Bloqué" a nécessité une **migration de données** (`20260731000000_add_task_status_bloque`) et non une simple modification du seed : `prisma/seed.ts` ne tourne pas au déploiement (le Procfile n'exécute que `prisma migrate deploy`), et le lancer à la main en production écraserait les renommages et couleurs personnalisés depuis /admin/listes. Même raisonnement et même forme que la migration du 2026-07-30 sur les catégories de client |
| 2026-07-31 | "Les largeurs peuvent-elles être adaptées aux différents écrans ? Il reste de l'espace à droite et à gauche" | Corrigé : les conteneurs de l'application étaient plafonnés à `max-w-7xl` (1280 px), ce qui laissait ~320 px vides de chaque côté sur un écran de 1920 px. Plafond relevé à 1600 px **au-delà de 1536 px de large seulement** (`2xl:max-w-[100rem]`), sur les 28 conteneurs de l'admin et de l'espace client. En dessous de ce seuil (portables 1280/1440, tablettes, mobiles) **rien ne change** — le but est de récupérer l'espace des grands écrans, pas d'allonger les lignes de texte sur les petits. Le **site vitrine n'est pas touché** : sa colonne étroite est un parti pris de mise en page issu de la DA, pas un défaut d'adaptation |
| 2026-07-31 | "Les onglets Listes, Exports et Audit doivent être dans la roue des réglages. Optimiser l'affichage des réglages" | Livré. La barre de navigation admin passe de **13 à 10 onglets** : "Listes", "Exports" et "Audit" sont désormais sous la roue crantée (nouveau `SettingsMenu`, composant client avec fermeture au clic extérieur — un `<details>` seul ne se referme pas, contrairement au `FilterMenu` des vues listes où ça n'a pas d'importance). Critère de tri retenu : la barre garde le travail quotidien, la roue reçoit ce qu'on ouvre rarement. Les trois écrans sont **aussi rappelés en cartes en tête de /admin/reglages** : une fois sortis de la navigation, ils seraient devenus difficiles à retrouver pour qui avait l'habitude des onglets |
| 2026-07-31 | Refonte de l'affichage des réglages | La page était une colonne unique en `max-w-2xl` avec six sections empilées séparées par des filets — un seul long défilement, où "Comptes admin" et "Sécurité" se retrouvaient enterrés sous la liste des notifications, dont la hauteur croît avec le nombre de clients. Passage en **deux colonnes à partir de `lg`**, sections en cartes délimitées, et la liste des notifications repliée par défaut. Les deux colonnes sont composées à la main plutôt qu'en grille automatique, pour maîtriser ce qui tombe où plutôt que de le laisser au hasard des hauteurs |
| 2026-07-31 | "Dans les notes, ajouter les fonctions de taille de texte, de couleurs et de surlignage" | Livré : trois nouveaux menus dans la barre d'outils (taille, couleur du texte, surlignage), via les extensions TipTap `text-style`, `color` et `highlight` (mode multicolore). **Taille** = Normal / Sous-titre / Titre / Grand titre, c'est-à-dire des niveaux de titre réels et non des tailles arbitraires — le CSS ne stylait que `h2`, `h1` et `h3` ont donc été ajoutés. **Couleurs et surlignages en liste fermée**, pas en sélecteur libre : les notes s'affichent dans les deux thèmes et le fond passe de `#f7f6f3` à `#0b0b0d`, donc un texte quasi noir ou un surlignage très clair deviendrait illisible d'un thème à l'autre. Les surlignages sont à 40 % d'opacité, ce qui laisse le texte du thème lisible sur les deux fonds |
| 2026-07-31 | "Pendant que tu es dans les notes, vérifie les liens cliquables internet aussi" | Vérifié, et **un vrai défaut trouvé**. L'`autolink` fonctionnait bien (fourni par StarterKit, actif par défaut) : une adresse tapée devenait un lien avec `target="_blank"`. Mais **aucune règle CSS ne visait `.note-prose a`**, et le reset de Tailwind remet `color: inherit` et `text-decoration: inherit` sur les `<a>` — les liens étaient donc créés et cliquables, mais **strictement indiscernables du texte courant**. Corrigé par un style dédié (souligné, couleur `ink`, accent au survol, comme les autres liens en ligne du projet). Deux ajouts au passage : `defaultProtocol` passé de `http` à `https` (un "exemple.fr" tapé sans schéma partait en clair), et un bouton "Lien" pour transformer une sélection existante en lien — l'autolink ne couvre que les adresses tapées telles quelles. **Sécurité vérifiée et non supposée** : `isAllowedUri` de l'extension rejette `javascript:` et `data:` (testé, y compris en casse mélangée) tout en acceptant http, https et mailto |
| 2026-07-31 | Grand lot d'améliorations demandé en une fois, sur 10 écrans (Clients, fiche client, Contacts, Tâches, fiche tâche, Documents, Notes, Planning, Finances) | Traité par sections, dans l'ordre reçu, avec vérification (`tsc`/lint/build après chaque section, tests fonctionnels directs en base pour la logique la plus sensible) et point d'étape avant les deux morceaux les plus lourds (restructuration des Contacts, tableau de bord de Planning), qui touchent respectivement le modèle de données et sont un système entièrement nouveau — traités séparément, avec l'accord du client, plutôt que devinés dans le même lot. Détail des 8 sections livrées ci-dessous |
| 2026-07-31 | Onglet Clients : tri alphabétique par défaut, catégorie alignée à droite | Tri par défaut passé de "date d'ajout" à "nom" (A→Z, direction par défaut aussi corrigée — sinon le tri "alphabétique par défaut" se serait ouvert en Z→A). Badge de catégorie déplacé en fin de ligne : il était collé au nom, ce qui produisait une longueur de ligne irrégulière d'un client à l'autre |
| 2026-07-31 | Fiche client : Raison Sociale, lien Drive, contacts cliquables, confirmation d'enregistrement, retrait du bouton Emails, livrables disponibles | Nouveau champ **Raison sociale** (facultatif, distinct du nom commercial). "Lien Google Drive" renommé "Lien Drive" (le champ accepte n'importe quel service) avec un lien "Ouvrir" cliquable en nouvel onglet. Sur les contacts : email en `mailto:`, téléphone en `tel:`, statut d'accès aligné à droite, texte de présentation retiré. **Vrai défaut corrigé** : le bouton "Enregistrer" du bandeau ne donnait aucun retour visuel — techniquement il vivait hors de son formulaire (relié seulement par l'attribut HTML `form=`), ce que `useFormStatus` ne peut pas suivre. Les deux ont été fusionnés dans un seul composant client (`ClientInfoForm`) autour d'un unique `useActionState`, qui donne maintenant un vrai "Enregistrement..." puis "✓ Enregistré". Bouton "Emails" retiré du bandeau (demande explicite) et redonné comme lien discret en haut de page — sans lui, `/emails` devenait inatteignable. Nouvelle section dépliable "Livrables disponibles", agrégeant les livrables finaux de toutes les tâches du client |
| 2026-07-31 | Généraliser la confirmation "Enregistré" | Le motif venait de `ContactEditForm` (déjà correct). Étendu à 4 autres formulaires d'édition en place qui ne donnaient aucun retour après un enregistrement réussi : listes déroulantes (`/admin/listes`), pilier de portfolio, image d'accueil, contenu d'accueil. Les formulaires qui **redirigent** après succès (édition de tâche, création...) n'ont pas été touchés : la redirection est déjà sa propre confirmation, y ajouter un message qui ne s'affiche jamais aurait été inutile |
| 2026-07-31 | Onglet Tâches : coches, retrait de "Par client", défilement Kanban | **Vrai défaut trouvé** : aucun checkbox de l'app ne suivait le thème sombre/clair — `accent-color` teinte la coche une fois cochée, mais le contour et le fond à l'état non coché restent au rendu clair du navigateur sans la propriété CSS `color-scheme`, absente du projet. Corrigée une fois, globalement (`:root`/`.dark`), pas seulement sur les cases de sélection des tâches. Vue "Par client" retirée (composant `TaskByClientView` supprimé, désormais orphelin) — un lien `?vue=clients` existant retombe silencieusement sur "Liste". Chaque colonne du Kanban plafonnée en hauteur avec défilement propre, pour ne plus étirer toute la page |
| 2026-07-31 | Fiche tâche : largeur, historiques dépliables, BAT/livrables séparés, tailles | Page passée de `max-w-2xl` à la largeur standard de l'app, en deux colonnes à partir de `xl` (contenu de travail à gauche, suivi temps/historiques à droite) — élargir seul aurait juste étiré les champs sans les rendre plus lisibles. "Historique des statuts" et "Historique des refus" repliés par défaut (`CollapsibleSection`). Livrables séparés en deux panneaux côte à côte, "BAT à valider" et "Livrables finaux" — **et** un BAT rejoint désormais automatiquement les livrables finaux (perd son filigrane client) dès que la tâche passe au statut "BAT validé", quel que soit le chemin emprunté (bouton client, bouton admin, ou glissé-déposé Kanban — les trois appellent maintenant `promoteBatDeliverablesToFinal`). Description passée de 3 à 5 lignes. **Vérifié et non modifié** : la limite de taille des livrables est déjà à 500 Mo par fichier, largement au-dessus des 50 Mo demandés — la baisser à 50 Mo aurait été une régression contraire à l'intention ("augmenter") |
| 2026-07-31 | Onglet Documents : icônes, renommage, types Commercial/Société, vue Bacs, paiements sans facture, mensualisation | Section renommée "Factures / Devis / Contrats" (répercuté sur la fiche client) : elle ne couvre que ces 3 types, le titre générique "Documents" ne le disait pas. Toutes les actions de `DocumentRow` passées en icônes, la ligne tient sur une seule ligne. Nouvelle vue "Bacs" (bascule à côté de "Détaillé") : un panier compact par type, juste le nom du fichier, pour une vue d'ensemble. Deux nouveaux modèles : **`CompanyDocument`** (documents Commercial/Société, volontairement sans client associé — consultation/téléchargement/suppression seulement, catégories fixes et non une liste déroulante éditable) et **`PaymentRecord`** (suivi Client/montant/statut sans fichier, "marquer comme payé" en icône). Facture "mensuelle" : case à cocher + année/mois à l'ajout, rattache la facture au mois convenu plutôt qu'à sa date de chargement pour le rapport Temps & rentabilité — testé sur la base réelle (une facture mensuelle de juillet n'apparaît ni en août, ni confondue avec une facture ordinaire du même mois) |
| 2026-07-31 | Onglet Notes : images, export PDF, affectation aux prospects | Bouton "Image" dans la barre d'outils (upload direct, nouveau modèle `NoteImage` — pas de lien vers une note précise, une note peut en gagner/perdre au fil de l'édition de son HTML ; limite connue et acceptée : une image retirée du texte n'est pas purgée automatiquement du stockage). Export PDF par note : le HTML est reparsé avec `@tiptap/html` (mêmes extensions que l'éditeur) puis converti en PDF via `@react-pdf/renderer` — titres, gras/italique/souligné/barré, liens (**vraies annotations PDF cliquables**, pas seulement du texte souligné — corrigé après un premier test qui ne produisait qu'un style visuel), listes, checklists (cochées/non cochées), citations et images (récupérées côté serveur et encodées en PDF, la route de service exige une session admin que le moteur de rendu n'a pas). Affectation aux prospects : un seul sélecteur combiné Client/Prospect (encodage `client:<id>`/`prospect:<id>`), les deux étant mutuellement exclusifs en base — pas deux menus à synchroniser |
| 2026-07-31 | Onglet Finances : couleurs, filtres client/année/mois | Facturé en rouge, Encaissé en vert (cartes de résumé, graphique mensuel, tableau par client) — auparavant les deux étaient rendus dans la même couleur neutre. Filtre client + année + mois ajouté (remplace l'ancien sélecteur "30 derniers jours/12 derniers mois/depuis le début", devenu `FilterMenu` avec un vrai filtre par client). Le rapport Temps & rentabilité partage désormais exactement le même filtre plutôt qu'une logique séparée. Le filtre respecte les factures mensuelles (voir Documents ci-dessus) : une facture tagguée juillet 2026 compte pour juillet même si chargée en août |
| 2026-07-31 | Onglet Contacts, tous les points : alignement, bouton modifier, tri, "Nouveau"/"Affecter", table dédiée | Livré — c'est le chantier le plus lourd de la session, touchant l'authentification. Décision de découpage validée avec le client avant de coder (voir plus bas) : identité (`Contact`, partageable) séparée du compte d'accès à l'espace client (`ClientContact`, un par rattachement, accès et mot de passe indépendants "par client"). L'ancien modèle `ClientUser` confondait les deux, ce qui empêchait structurellement un contact d'être rattaché à plusieurs clients |
| 2026-07-31 | Détail du split Contact/ClientContact | Migration de données écrite à la main (`20260731180000_split_contact_from_client_user`), pas laissée à `prisma migrate dev` : chaque `ClientUser` existant devient une paire Contact+ClientContact, testée sur la base réelle (jointure identique aux données d'origine, sauvegarde `pg_dump` prise avant). `ClientContact` reprend l'id de l'ancien `ClientUser` tel quel — Task.createdById, TaskComment.authorId, Session.subjectId, PasswordResetToken.subjectId et AuditLogEntry.targetId (tous des chaînes libres, sans FK) restent donc valides sans la moindre réécriture. Connexion : l'email identifie désormais la personne (`Contact`), le mot de passe saisi désigne lui-même le bon accès parmi ceux ouverts (essayés un par un) — aucun écran de sélection de client n'était nécessaire |
| 2026-07-31 | Conséquence assumée : identité partagée = édition partagée | Modifier le nom/email/téléphone/fonction d'un contact depuis la fiche d'UN client le modifie désormais partout où ce même contact est rattaché — comportement voulu pour une identité partagée, pas un bug. Documenté explicitement dans le code au point d'édition |
| 2026-07-31 | Conséquence bénéfique trouvée en migrant : conversion prospect→client | Avant, convertir un prospect dont l'email correspondait à un contact déjà existant refusait silencieusement de créer un compte ("email-taken"). Désormais, le contact existant est directement **rattaché** au nouveau client — exactement l'usage que le split est censé permettre |
| 2026-07-31 | Onglet Contacts : alignement en grille, bouton "Modifier" en icône, tri alphabétique/date d'ajout (alphabétique par défaut), bouton "Créer un contact" avec choix Nouveau/Affecter | Tous livrés sur `/admin/contacts`. Le choix Nouveau/Affecter est aussi disponible depuis la fiche client (demande explicite couvrant les deux endroits). Le contact rattaché en mode "Affecter" ne peut être choisi que parmi ceux pas déjà liés à ce client |
| 2026-07-31 | Onglet Planning : pop-up de capacité par jour, charge non répartie, alerte à l'échéance | "Le moteur d'abord" retenu par le client face aux deux options proposées (l'autre étant "tout d'un bloc", avec tendance et tableau de bord détaillé en plus) — **la tendance semaine par semaine et le tableau de bord détaillé et complet restent donc à construire**, non oubliés. Livré : nouveau modèle `WorkCapacityDay`, pop-up de saisie hebdomadaire (`CapacityPopup`), section "Charge non répartie" pour les tâches sans date d'évènement (jusque-là absentes du graphique), graphique hebdomadaire comparé à la capacité réelle quand elle existe (repli sur les seuils fixes sinon), et alerte orange/rouge sur le champ Échéance de la fiche tâche — voir section "Backend interne" pour le détail, testé en base (surcharge, marge à 20 %, jour à 0 h distinct d'un jour non saisi) |
| 2026-07-31 | "Pas très bien aligné" (capture d'écran de `/admin/contacts` en production) | **Vrai défaut trouvé**, repéré une fois le lot précédent en ligne. Chaque ligne de `GlobalContactRow` est une grille CSS indépendante (pas une grille partagée entre lignes) : la colonne du badge d'accès était en largeur `auto`, donc dimensionnée sur le libellé de CE badge précis — "Contact seul" (court), "Espace client actif" ou "Invitation à envoyer" (plus longs) — ce qui décalait les colonnes précédentes (téléphone notamment) d'une ligne à l'autre selon le badge de chacune. Corrigé par une largeur fixe sur cette colonne (`w-44`), plus troncature ajoutée sur le téléphone par cohérence avec les autres colonnes texte. Vérifié par une reproduction isolée (mêmes classes, mêmes largeurs de contenu) avant/après, hors de l'admin qui reste inaccessible sans mot de passe |
| 2026-08-01 | "Améliore le design des charges, ajoute la recopie de la semaine précédente, ajoute des vues sur le board (charge semaine + charge jour)" | Design et recopie livrés (voir section "Backend interne"). Pour les vues, deux maquettes proposées avant de coder (widget interactif) — le client a ensuite redirigé la demande vers la base de calcul et les deux points explicitement reportés le 2026-07-31 (tendance, tableau de bord), traités séparément ci-dessous |
| 2026-08-01 | "Ajoute une option pour le calcul par date d'évènement ou par échéance ; la charge non répartie doit lister les tâches sans échéance également" | Livré : bascule "Par date d'évènement / Par échéance" sur `/admin/planning`, même moteur rattaché à une date différente. La section "Charge non répartie" suit désormais la même base (sous "échéance", liste les tâches sans échéance, pas sans date d'évènement) — testé en base avec deux tâches réelles, chacune bascule bien de "comptée" à "non répartie" selon la base active |
| 2026-08-01 | "Donne une tendance semaine par semaine des charges réelles et le delta prévu/réel ; il me faut un véritable tableau de bord détaillé et complet" | Clôture des deux points reportés le 2026-07-31, avec deux maquettes proposées avant de coder. **Tendance** : barres appariées prévu/réel par semaine (`TrendChart`), format choisi face à l'alternative deux-courbes ; le "réel" vient du temps chronométré, rattaché à la semaine où la session a commencé, indépendant de la base évènement/échéance. **Tableau de bord** : 4 tuiles choisies parmi 6 proposées (tâches en retard, à risque à 30 jours, écart moyen sur 4 semaines complètes, charge non répartie) — client le plus chargé et vélocité récente proposés mais non retenus, à reprendre si besoin — voir section "Backend interne" |
| 2026-08-01 | "Dans une tâche, après être refusée elle passe en statut à modifier : lorsque je la remets en validation, le statut sur la vue de la tâche doit disparaître (uniquement la ligne rouge). Je garde bien l'historique des refus" | Livré : `setTaskStatus` efface désormais `refusalReason`/`refusedAt` aussi au passage en "À valider" (pas seulement en "BAT validé" comme depuis le 2026-07-20) — voir section "Backend interne". Corrige au passage le même défaut sur les lignes Liste/Kanban admin, qui affichaient le motif sans condition de statut. Testé en base : l'historique (`TaskRefusalHistory`) reste intact, seul le motif courant est effacé |
| 2026-08-01 | "Le lien lorsque j'invite un contact à son espace ne fonctionne pas" (capture d'écran : erreur 403 sur mikkovisuel.fr) | **Vrai défaut de production trouvé, à fort impact** — voir section "Backend interne" pour le détail. La variable Scalingo `NEXT_PUBLIC_SITE_URL` pointait vers le domaine nu `mikkovisuel.fr`, cassé depuis le 2026-07-20 (403, souci DNS/hébergement OVH jamais résolu) ; cette variable sert de base à tous les liens envoyés par email (invitation contact, resets client/admin, invitation admin, rappel de paiement) — tous étaient donc cassés. Corrigée sur `https://www.mikkovisuel.fr` (confirmation explicite demandée avant ce changement de configuration de production) puis application redémarrée |
| 2026-08-01 | "1. La bulle +n doit être sous le numéro de semaine. 2. Les infobulles ont des soucis d'affichage. 3. Choix des semaines dans les affichages. 4. Les paliers charge/surcharge doivent dépendre des capacités mises dans les paramètres" | Les 4 livrés — voir section "Backend interne" ("Planning, quatrième passage") pour le détail complet. Point 2 : **vrai défaut trouvé et confirmé par test isolé** (infobulle rognée par le défilement horizontal des graphiques, un effet de bord d'une règle CSS standard). Points 3 et 4 : deux choix proposés au client avant de coder (navigation par blocs de 16 semaines plutôt qu'une plage libre ; moyenne des capacités saisies plutôt qu'aucun statut ou seuils fixes gardés) |
| 2026-08-01 | "Aligne toute les barres, les bulles en dessous" (capture d'écran : barres décalées verticalement les unes par rapport aux autres) | **Vrai défaut de production trouvé**, apparu après le point 1 ci-dessus. La bulle "+n" n'étant rendue que si elle avait quelque chose à afficher, une semaine avec bulle avait une hauteur de colonne différente d'une semaine sans bulle — décalant la barre elle-même puisque les colonnes sont alignées par le bas. Corrigé en rendant toujours la bulle (`invisible` si vide) pour que chaque colonne ait la même hauteur totale. Reproduit et confirmé par une page de test isolée reproduisant fidèlement le bug puis la correction |
| 2026-08-01 | "Mets la vue par échéance par défaut. Mets en surbrillance la semaine actuelle. Pour les écarts, vert quand le réel est en dessous du prévu, rouge l'inverse" | Les 3 livrés — voir section "Backend interne" ("Planning, cinquième passage"). **Correction assumée, pas un ajout** : le sens des couleurs de l'écart prévu/réel était inversé depuis sa livraison la veille (raisonné à tort comme "en retard sur le travail" plutôt que "risque de surcharge") — corrigé sur le graphique de tendance et sur la tuile "Écart moyen" du tableau de bord |
| 2026-08-01 | "Mets aussi une vue par jours (en sélectionnant la semaine)" | Livré : nouvelle bascule "Vue semaine"/"Vue jour" sur `/admin/planning`, la vue jour affichant une jauge par jour (chargé vs capacité) pour une semaine choisie par une navigation dédiée, indépendante de la fenêtre de 16 semaines de la vue semaine. Repli sur la capacité journalière moyenne (capacité hebdomadaire moyenne ÷ 7) pour un jour sans capacité propre — testé en base avec des données temporaires réelles (agrégation exacte par jour, pas par semaine) |
| 2026-08-01 | "Dans la vue planning par jour, ajoute une barre du temps réel restant (déduire le temps déjà fait)" | Livré : seconde barre "Reste" sous la jauge de chaque jour, temps estimé moins temps déjà chronométré sur ces mêmes tâches (agrégé par tâche tous jours confondus, pas seulement le jour affiché). Dépassement affiché explicitement ("Dépassé de Xh") plutôt que masqué à 0 — testé en base avec deux tâches réelles, l'une avec du temps restant, l'autre en dépassement |
| 2026-08-02 | "Je souhaite ajouter un contact mais je l'avais supprimé auparavant, je ne peux pas le réaffecter" puis "Possible de supprimer définitivement un contact ?" | **Cause du premier symptôme identifiée** : retirer un contact d'un client ne supprime que le rattachement, l'identité reste en base orpheline et invisible dans l'admin — bloquant la recréation (email déjà pris) sans moyen de la retrouver. Livré, avec deux choix validés avant de coder (voir section "Backend interne") : filtre "Sans client" sur `/admin/contacts` avec action rapide "Affecter à un client", et suppression définitive toujours possible (avec avertissement listant les clients concernés si le contact est encore rattaché ailleurs, la suppression étant en cascade). Protégée par reconfirmation du mot de passe admin, journalisée dans l'audit — testé en base sur un cycle complet réel |
| 2026-08-16 | "Le site est relativement lent, il faudrait voir pour accélérer les temps de réponse" | Audit du SQL des migrations existantes : la plupart des clés étrangères n'avaient jamais eu d'index dédié (Prisma ne les crée pas automatiquement) — 18 index ajoutés (migration additive, sans risque). Page d'accueil et pages pilier du portfolio : requêtes dupliquées dédupliquées (`React.cache`) et lancées en parallèle plutôt qu'enchaînées. Voir section "Décisions techniques déléguées à Claude Code" |
| 2026-08-16 | "Dans la liste des factures, ajouter un élément visuel : payé ou en attente de paiement, vert et rouge" | Livré : pastille colorée (verte "Payée" / rouge "En attente"), sur `/admin/documents`, la fiche client, l'espace client et les paiements sans facture — testé en navigateur, voir "Espace client" |
| 2026-08-16 | "Ajouter une fonction de suivi des paiements 'sans facture' : lié à un client, sans pièce jointe. Les dates doivent rentrer dans les finances des mois affectés" | Le suivi "Paiements sans facture" existait déjà (`PaymentRecord`, livré le 2026-07-31) mais sans date ni lien avec les Finances. Ajouté : champ `date` éditable (mois affecté), et ces montants s'ajoutent désormais au Facturé/Encaissé, au graphique mensuel et au tableau par client de `/admin/finances`, avec les mêmes filtres que les factures — testé en navigateur avec des montants réels, voir "Espace client" |
| 2026-08-16 | "La purge doit fonctionner autrement : purger les livrables 1 semaine après la date de l'évènement, 30 jours si pas de date, les deux délais paramétrables" | Livré, avec deux points confirmés avant de coder (garde "Terminé" uniquement conservée, BAT toujours protégés) : deux délais indépendants et réglables sur `/admin/reglages` (7 jours après `Task.eventDate`, 30 jours après l'upload si pas de date) remplaçant l'ancien délai unique basé sur l'upload. Testé sur la base réelle avec 6 scénarios couvrant chaque règle et chaque garde-fou (déclenchement + non-déclenchement), voir section "Backend interne" |
| 2026-08-16 | "Chaque item de chaque pilier doit être des galeries, avec du texte avant/après façon Adobe Portfolio, et la réorganisation des photos doit être possible" | Restructuration `Pilier → Galeries → Médias` (nouveau modèle `PortfolioGallery`), avec trois points confirmés avant de coder (garde-fou de statut hors sujet ici, mais même logique de confirmation préalable que pour la purge le même jour) : titre + texte avant/après indépendants et facultatifs par galerie, réordonnancement des galeries et des médias (boutons monter/descendre), page pilier listant les galeries en cartes, page dédiée par galerie. Médias existants migrés automatiquement dans une galerie "Galerie" par pilier (aucune perte, 24 médias vérifiés), à réorganiser ensuite à la main — choix explicite du client. Testé en navigateur de bout en bout (création, édition, texte, affichage public), voir "Portfolio public" |
| 2026-08-17 | "La vue Liste de la prospection doit être plus comme un tableur éditable (en gardant les pastilles de statut), inspirée du champ déjà éditable en place ailleurs sur le site" | Livré : vue Liste de `/admin/prospection` transformée en tableau où nom, entreprise, téléphone, email, Instagram et date de relance s'éditent directement dans la cellule, même pattern que `PaymentRecordDateField` (Finances/Documents) plutôt qu'un nouveau composant générique — voir section "Backend interne" pour le détail |
| 2026-08-17 | Fichier réel de repérage (~90 lieux) fourni ("MIKKO_VISUEL_PROSPECTION_v11.xlsx") : "peux-tu mettre ces colonnes là ? C'est un fichier que je peux importer directement ?" | Colonnes du fichier confrontées au modèle existant : Ville/Activité/Lien Instagram/Lien WhatsApp n'avaient pas d'équivalent — choix confirmé avant de coder (nouveaux champs dédiés plutôt que tout regrouper en Notes). Livré : 4 nouveaux champs `Prospect` (colonnes dans le tableau et la fiche), import CSV élargi (nouveaux synonymes d'en-têtes + repli de découpage automatique d'une colonne "Contact" téléphone+email combinés) — voir section "Backend interne". Le fichier n'était pas importable tel quel (.xlsx, pas de colonne "Nom" reconnue, "Contact" mélangé) ; converti en CSV et rejoué de bout en bout contre une base réelle avant livraison, les 87 lignes s'importent proprement avec les nouveaux en-têtes du fichier — voir `VALIDATION.md` |
| 2026-08-21 | "Fonction activable par client, par livrable, qui demanderait un paiement avant l'accès aux fichiers finaux par évènement ou activable par client en entier — as-tu bien compris, ou des suggestions/précisions ?" | Quatre points de conception soumis et confirmés avant de coder (granularité à l'évènement, réglage client en défaut+exceptions, confirmation manuelle indépendante de la facturation, message + bouton "Payer" côté client) — voir section "Backend interne" pour le détail complet et le raisonnement. Livré : case à cocher sur la fiche client, contrôle tri-état + bouton "Marquer comme payé" sur la fiche tâche, blocage appliqué à l'affichage **et** au téléchargement des livrables. Testé de bout en bout en navigateur (les 6 combinaisons client/évènement/paiement rejouées contre une base réelle, plus capture d'écran des 4 états) — voir `VALIDATION.md` |
| 2026-08-21 | "Penses-tu que c'est possible de faire quelque chose avec PayPal ou Revolut ?" (en discutant du signal de paiement ci-dessus) | PayPal ajouté en plus de Stripe (bouton "Payer avec PayPal" sur `/espace-client/administratif`) — Revolut écarté pour l'instant (compte Business + accès API requis, non vérifiable sans compte réel). Voir section "Backend interne" pour le détail technique. **Non testé en conditions réelles** : nécessite un compte PayPal Developer (sandbox) que seul le client peut fournir — voir `VALIDATION.md` |
| 2026-08-22 | "Pour le moment il ne s'agit pas de factures mais bien de paiement, on fera les liens aux factures beaucoup plus tard ! Peux-tu renommer en conséquence ? Peux-tu également me donner la possibilité de faire le paiement avant de travailler ? Au début de la tâche ?" | Renommage : le message client bloqué ne renvoie plus vers les factures (bouton "Voir mes factures et payer" supprimé, celui-ci les liait prématurément à un système de facturation volontairement pas encore branché). Deux points confirmés avant de coder pour le nouveau verrou "avant de travailler" : interrupteur manuel (pas de vrai bouton de paiement Stripe/PayPal pour ce lot) et blocage réel du statut (pas un simple rappel) — voir section "Backend interne". Livré : même mécanique que le verrou livrables (réglage client par défaut + exception par évènement + confirmation manuelle), appliquée cette fois à l'entrée de la tâche plutôt qu'à la sortie — `setTaskStatus` refuse toute sortie du statut "Nouveau" tant que non payé. Testé de bout en bout (logique + navigateur, tentative de changement de statut réellement bloquée puis débloquée après confirmation) — voir `VALIDATION.md` |
| 2026-08-22 | "Est-il possible de faire en sorte que les galeries dans les piliers affichent 2 colonnes en visuel sur le site internet (vision clients) ?" | Livré : page galerie publique (`/portfolio/[slug]/[galleryId]`) passée en 2 colonnes à partir de `sm`, 1 colonne en dessous, via colonnes CSS plutôt qu'une grille (voir section "Portfolio public" pour le raisonnement — une grille aurait laissé des trous dès que deux médias voisins n'ont pas la même hauteur, les galeries mélangeant librement du 3:4 et du 9:16). Testé en navigateur, desktop et mobile, avec des médias de hauteurs volontairement différentes pour vérifier l'absence de trous — voir `VALIDATION.md` |
| 2026-08-23 | "Peux-tu regarder pourquoi mon site et l'app sont lentes, et regarder pourquoi ça crash souvent ?" (capture Scalingo fournie : conteneur web M — 512 Mo) | **Cause des crashs trouvée et corrigée** : la limite d'envoi des livrables (500 Mo/fichier, corps de requête autorisé à 2 Go) dépassait la mémoire totale de la machine, un fichier coûtant ~2,5× sa taille en RAM — mesuré, pas supposé. Plafonds ramenés à 50 Mo/fichier et 80 Mo/envoi, vérification faite avant toute lecture en mémoire. Mémoire réduite en plus sur les téléchargements (documents, documents Société, pièces jointes passés en streaming au lieu de 2 copies en RAM) et sur les avatars clients (`ETag` → `304` au lieu d'un retéléchargement complet à chaque liste). Deux fausses pistes écartées **par la mesure** et consignées : les vignettes (158 ms pour 12, non coupables) et le traitement des fichiers un par un (sans effet, le `File` retient la copie). Régression assumée à arbitrer : les livrables >50 Mo ne passent plus — voir "Points encore ouverts" pour les deux façons de les récupérer (envoi direct S3, ou conteneur plus grand). Trois causes de lenteur restantes identifiées mais non traitées (pagination absente, cache d'images sur disque éphémère, sessions jamais purgées) |
| 2026-08-24 | "oui tu peux" (feu vert pour poursuivre les causes de lenteur restantes identifiées le 2026-08-23) | Pagination livrée pour les deux pages mesurées lentes à volume réaliste : `/admin/taches` (vue Liste, 40/page) et `/admin/documents` (vue Détaillé, 30/page) — Kanban/Calendrier/Archivées et la vue Bacs gardent le jeu complet, ils en ont besoin. Nouveau composant partagé `src/components/admin/pagination.tsx`. Vérifié avant/après sur une base seedée réaliste (120 clients/724 tâches/120 documents) : Tâches Liste 4,4 Mo/~1,1 s → 320 Ko/~0,3 s, Documents Détaillé 1,5 Mo/2 à 2,6 s → 480 Ko/~0,8 s — voir "Troisième passe de performance" et `VALIDATION.md`. Cache d'images éphémère et sessions non purgées restent non traités, voir "Points encore ouverts" |
| 2026-08-24 | "Pourquoi j'ai maintenant des pages dans la vue des tâches ?" puis "Option 3 comme avant" (choix parmi 3 options proposées : garder tel quel, augmenter la taille de page, ou toujours afficher les tâches actives en entier et ne paginer que les terminées) | Ajusté sur `/admin/taches` (vue Liste, sans filtre de statut explicite) : les tâches actives sont de nouveau récupérées et affichées en entier, sans pagination ; seule la section "Terminées" (repliée par défaut) pagine désormais (40/page, contrôles dans le repli). Avec un statut précis filtré, le comportement du 2026-08-24 précédent (pagination de l'ensemble filtré) est inchangé. Testé en base (90 tâches "Terminée" ajoutées temporairement) : page 1/3 puis 2/3 de la section "Terminées" corrects, les 6 tâches actives restant affichées en entier sur les deux — voir `VALIDATION.md` |
| 2026-08-24 | "Peut-on regarder ça : 32 vulnérabilités npm (22 modérées, 10 critiques) vues dans le dernier build, à trier avant d'ignorer ?" puis "oui" (feu vert pour traiter les 2 groupes nécessitant `--force`) | Triage complet des 32 (voir section "Backend interne" pour le détail) : 8 corrigées sans risque (`npm audit fix`, outillage Prisma CLI uniquement, aucune dépendance de runtime touchée), 3 sans correctif amont possible à ce jour (`prisma`/`@prisma/config`/`deepmerge-ts`, dev/build-time uniquement, exposition nulle, à surveiller), 21 corrigées avec vérification dédiée : **`next` 16.2.12 → 16.3.2** (corrige les CVE `postcss`/`sharp` embarqués — `sharp` est réellement exposé, `next/image` l'utilise sur les pages publiques du portfolio et l'admin ; testé en navigateur, une requête `_next/image` réelle confirmée 200/image·jpeg) et **`@aws-sdk/client-s3` 3.726.1 → 3.1117.0** (corrige `fast-xml-parser`, l'`override` associé retiré — devenu inutile). Ce dernier était figé depuis le 2026 sur confirmation d'un ticket OVH officiel (`ovh/public-cloud-roadmap#781`, incompatibilité de checksum causant des 403 `SignatureDoesNotMatch` sur tout envoi) : **vérifié que ce ticket est refermé côté OVH depuis le 04/06/2025**, avant de lever le figeage — non testable contre le vrai bucket OVH depuis cet environnement local (pas d'identifiants), à confirmer par un envoi/téléchargement réel juste après le déploiement (voir `VALIDATION.md`) |
| 2026-08-25 | "Lorsqu'un contact est affecté à deux clubs, voit-il tout ?" puis "Penses-tu qu'on peut faire en sorte de tout voir ?" — deux options proposées (sélecteur de club sans refusion des données, ou vue fusionnée), **le sélecteur retenu** | Confirmé par lecture de code que non, l'accès restait cloisonné à un seul client par session (mot de passe = clé du club, un par un). Livré : sélecteur de club dans l'en-tête de l'espace client (`ClientSpaceSwitcher`), visible seulement pour un contact ayant un accès utilisable sur au moins un autre client — bascule sans ressaisir de mot de passe, mais chaque cible est revérifiée côté serveur (même `Contact`, accès toujours ouvert) avant de rouvrir une session, pour ne pas permettre de basculer vers un client par un id deviné. La vue fusionnée écartée : aurait cassé le cloisonnement voulu par le split Contact/ClientContact du 2026-07-31 pour un gain resté hypothétique. Testé en base (deux clients réels, un contact partagé, deux mots de passe distincts) : bascule dans les deux sens, données strictement isolées à chaque fois (tâches/montant impayé du club A absents une fois basculé sur le club B) — voir `VALIDATION.md` |
| 2026-08-27 | "Dans l'onglet tâches, est-il possible de créer une nouvelle fonction de 'petites liste de tâches' qui ne sont reliés à rien (prendre exemple sur liste google task) et qui me servent de pense bête ? Cette petite liste arriverait en haut de page" | 4 points de conception soumis et confirmés avant de coder (liste unique partagée entre comptes admin plutôt que privée, une seule liste plutôt que plusieurs listes nommées façon Google Tasks, item coché supprimé immédiatement plutôt que rangé dans une section "Terminé", affichage au-dessus des 4 vues plutôt que la seule vue Liste). Livré : nouveau modèle `ScratchpadItem`, composant `Scratchpad` en haut de `/admin/taches` — voir section "Backend interne" pour le détail technique et `VALIDATION.md` pour les résultats de test réels |
| 2026-08-28 | "Le bouton télécharger d'un livrable devrait télécharger direct en jpeg, en différenciant PC et smartphone. Aussi, cliquer en dehors de l'image de l'aperçu d'un livrable devrait le fermer (on est obligé de cliquer sur la croix)" | Clarifié avec le client avant de coder (plusieurs allers-retours) : aucune conversion de format nécessaire — la différenciation PC (téléchargement classique direct) / smartphone (feuille de partage native, avec "Enregistrer l'image/vidéo" en option immédiate, fichier dans son format d'origine) **existait déjà** dans `DownloadButton` (livré le 2026-08-17), rien à changer sur ce point. **Vrai défaut trouvé et corrigé** sur le second point : le `stopPropagation` du clic empêchant la fermeture vivait sur tout le conteneur de l'image (`flex-1`), pas sur l'image elle-même — un clic dans l'espace vide autour d'une image qui ne remplit pas tout le cadre (`object-contain`) tombait dessus et bloquait la fermeture, alors qu'il tombe visuellement sur le fond noir. Déplacé sur chaque élément média (image/vidéo/PDF) individuellement. Testé en navigateur : clic sur l'image → reste ouvert, clic à côté → se ferme, croix → fonctionne toujours — voir `VALIDATION.md` |
| 2026-09-06 | "J'aimerais ajouter un nouveau point de menu : facturation. La première fonctionnalité sera de pouvoir éditer un pdf en faisant une liste des tâches que j'ai réalisé par mois pour un client : choix du client et choix du mois à éditer. Ce pdf servira de pièce jointe à la facturation" — 3 points de conception soumis et confirmés avant de coder (tâches "Terminé" uniquement groupées par date d'évènement plutôt que par date de création/échéance ; titre + date seulement, sans détail ni temps chronométré ; PDF simplement téléchargé, rien enregistré dans l'app) | Livré : nouvel onglet **Facturation** dans la barre admin (`/admin/facturation` — 10 → 11 onglets, choix explicite du client contrairement au regroupement "Listes/Exports/Audit" sous la roue crantée du 2026-07-31, celui-ci reste un usage courant). Formulaire client + année + mois, génère à la demande un PDF (`/api/exports/facturation`, `@react-pdf/renderer`, même thème visuel que le rapport d'état existant) listant les tâches au statut "Terminé" dont la date d'évènement tombe dans le mois choisi, triées par date. Client de démo exclu du sélecteur, mais pas les clients archivés (même raisonnement que Finances : l'archivage ne doit pas réécrire l'historique facturable). Export journalisé dans l'audit comme les autres (`data_export`). Testé en base (tâches dans/hors période, statuts différents, client inexistant, aucun paramètre, mois sans tâche) — voir `VALIDATION.md` |
| 2026-09-06 | "Pour le PDF généré, ne fais pas les tâches dans des encadrés : plutôt une liste. Ajoute le type aussi (exemple : flyer, motion)" | Livré : lignes remplacées par une vraie liste (ligne d'en-tête Tâche/Type/Évènement, simples séparateurs horizontaux, plus de cadre/fond par tâche). Colonne Type ajoutée (types de la tâche joints par une virgule si plusieurs, "—" si aucun) — voir `VALIDATION.md` |
| 2026-09-06 | "Ajoute cette fonctionnalité dans la page client" — précisé : la fiche client côté admin, pas l'espace client | Livré : raccourci `MonthlyRecapButton` sur `/admin/clients/[clientId]` (section Tâches, à côté de "Télécharger le rapport (PDF)") — même formulaire année/mois que `/admin/facturation`, mais le client est déjà connu (champ caché) donc plus besoin de le ressaisir. Testé en navigateur : ouverture du menu, soumission avec le bon `clientId` transmis à `/api/exports/facturation` |
| 2026-09-06 | "Il faudrait intégrer l'onglet 'facturation' dans l'onglet 'documents'" puis "idem pour 'finances' l'intégrer dans l'onglet 'documents'" | Livré : les onglets **Facturation** et **Finances** retirés de la barre admin (11 → 9) et fusionnés en deux nouvelles sections en bas de `/admin/documents` — "Récapitulatif mensuel (PDF)" (ex-Facturation, formulaire inchangé) et "Finances" (ex-Finances, résumé/graphique/tableau par client/Temps & rentabilité repris tels quels). Point technique réglé : les deux anciennes pages utilisaient chacune un paramètre d'URL `clientId` pour un usage différent — ceux de la section Finances préfixés `finClientId`/`finAnnee`/`finMois` pour cohabiter sur la même URL sans collision, chaque formulaire reportant les filtres de l'autre section en champs cachés pour qu'appliquer un filtre n'efface pas celui de l'autre. `revalidatePath("/admin/finances")` (devenu mort) retiré des actions sur les paiements sans facture. Testé en navigateur : les 5 sections rendues avec des données réelles, filtres Documents et Finances confirmés indépendants (l'un n'efface pas l'autre dans l'URL ni à l'affichage), formulaire Facturation toujours fonctionnel, `/admin/finances` et `/admin/facturation` renvoient un 404 propre — voir `VALIDATION.md` |
| 2026-09-07 | "Remplacer 'documents' par 'administratif'. Dans la page client côté admin, il faudrait également voir les paiements sans facture de visible" | Livré : page et onglet renommés **Administratif** (`/admin/documents` → `/admin/administratif`, cohérent avec l'onglet déjà nommé ainsi côté espace client), toutes les références internes mises à jour (`revalidatePath`, liens, libellé du groupe de résultats de la recherche globale) — `/admin/documents` renvoie désormais un 404 propre. Sur la fiche client admin (`/admin/clients/[clientId]`) : nouvelle section "Paiements sans facture" listant les `PaymentRecord` de ce client (masquée s'il n'y en a aucun, comme "Documents Commercial / Société"), avec les mêmes actions qu'ailleurs (marquer payé/impayé, modifier la date, supprimer) — jusqu'ici uniquement consultables globalement dans la section Finances. Testé en navigateur : nav renommée, page accessible sur la nouvelle URL, paiement ajouté en base apparaît sur la fiche client et l'action "Marquer comme payé" fonctionne depuis cet écran — voir `VALIDATION.md` |
| 2026-09-07 | "Dans la section paramètres (roue) ajouter les options d'édition des mails envoyés pour les factures (masque). Est-il possible également de toujours mettre en copie l'adresse mail mikko.visuel@gmail.com ?" | Livré, nouvelle section "Emails de facturation" dans Réglages : sujet + corps éditables des deux emails réels envoyés autour d'un document (bouton "Envoyer le document" et "Envoyer une relance" dans Administratif) — pas le brouillon `mailto:` "Préparer le mail", déjà librement modifiable dans le client mail avant envoi. Placeholders `{fichier}`/`{montant}`, champ vide = repli sur le texte fixe déjà en place (rien ne change tant que l'admin n'édite rien). Case "Toujours mettre en copie (CC)" pré-remplie avec `mikko.visuel@gmail.com`, modifiable ou vidable. **Vraie faille corrigée au passage** : le nom de fichier interpolé dans le corps HTML de ces deux emails n'était pas échappé (contrairement aux 9 autres points corrigés le 2026-07-28) — testé avec un nom contenant `<script>`, confirmé neutralisé (`&lt;script&gt;`) après correction. Testé en navigateur/base réelle (Resend en mode console local) : modèle personnalisé + placeholders + CC tous appliqués sur un envoi réel, relance par défaut inchangée tant que non personnalisée — voir `VALIDATION.md` |
| 2026-09-08 | "On va améliorer les envois de factures. Est-il possible d'ajouter des pièces jointes aux différentes factures pour les envoyer ? Avec la possibilité d'ajouter des pièces jointes dans les documents déjà présents dans l'appli (comme le RIB) et aussi la possibilité d'ajouter des PJ pdf uploadé depuis l'ordinateur. Possibilité également de joindre sous format pdf les Récapitulatif mensuel (PDF). Avant chaque envoi, il faut une validation : contenu du mail (aperçu) et valider chaque pièce jointe avec un aperçu" — 3 points soumis et confirmés avant de coder (documents attachables : uniquement Commercial/Société ; PDF ordinateur : usage unique, jamais sauvegardé ; portée de la validation : "Envoyer le document" uniquement, pas "Envoyer une relance") | Livré : "Envoyer le document" ouvre une fenêtre de validation (`SendDocumentDialog`) avant tout envoi — aperçu du sujet/corps du mail (mêmes fonctions de rendu que l'envoi réel, ne peuvent donc jamais diverger) et aperçu de chaque pièce jointe (nouveau paramètre `?preview=1` sur les routes de fichiers concernées, ouverture inline au lieu d'un téléchargement forcé). Trois sources de pièces jointes en plus du document lui-même, toutes facultatives : documents Commercial/Société existants, PDF ajoutés depuis l'ordinateur pour cet envoi précis (jamais enregistrés ailleurs), récapitulatif mensuel régénéré à la volée (même fonction que le téléchargement manuel, extraite dans `src/lib/monthly-recap.ts`). Testé en navigateur/base réelle : aperçu du récapitulatif conforme (PDF valide, en-tête `inline`), envoi réel avec le document en pièce jointe confirmé par le journal d'email (destinataire, CC, sujet/corps personnalisés, pièce jointe nommée) et `Document.sentAt` mis à jour à l'écran — voir `VALIDATION.md` |
| 2026-09-08 | "J'aimerais brancher la prospection c'est parti" (branchement de la recherche automatique de prospects par IA, jusqu'ici scaffoldée mais masquée faute de `ANTHROPIC_API_KEY` — voir plus haut) | Aucun code à écrire, la fonctionnalité était déjà livrée et dégradait proprement. Compte, facturation et clé créés par le client lui-même sur console.anthropic.com (Claude Code ne peut ni créer de compte ni saisir de moyen de paiement à sa place), clé transmise en chat puis posée en variable d'environnement locale (`.env`, non versionné) et sur Scalingo (`env-set` + redémarrage). Testé en conditions réelles (vraie clé, vraie recherche web facturée) : requête "graphistes freelance indépendants à Lyon, actifs sur Instagram" (limite 2, pour minimiser le coût du test) → 2 prospects réels ajoutés (nom, société, ville, Instagram, un site web trouvé), champs non trouvés laissés vides plutôt qu'inventés, comme prévu. Conteneur Scalingo redémarré sans erreur après pose de la variable |
| 2026-09-08 | "Possible de dire à la recherche IA de bien remplir toute les colonnes ? Bien qualifier les prospects etc..." | **Vrai manque trouvé** : la recherche IA ne renseignait que 7 des 11 champs du modèle `Prospect` — `city`, `instagramUrl`, `whatsappUrl` et `activityLevel` (colonnes Ville/Activité affichées dans le tableau, alimentées seulement par l'import CSV jusqu'ici) restaient systématiquement vides, y compris "Ville" qui alimente la carte de prospection. Prompt système réécrit pour documenter chaque prospect plus en profondeur avant de répondre (site + réseaux, plus d'appels de recherche web autorisés) et remplir tous les champs disponibles publiquement, avec la même règle stricte de ne jamais deviner. Nouveau champ `matchReason` (une phrase de qualification fondée sur des indices réels observés) ajouté à la note du prospect. Testé en conditions réelles (nouvelle recherche facturée, requête différente pour éviter la déduplication) : les deux prospects trouvés ont désormais ville, URL Instagram et niveau d'activité renseignés (vérifié en base et à l'écran, y compris le badge région qui apparaît maintenant sur la carte), avec une note de qualification concrète (nombre d'abonnés, ton de la communication, potentiel identifié) — contre aucun de ces champs pour les prospects trouvés avant la correction — voir `VALIDATION.md` |
| 2026-09-08 | "Il faut également ne pas créer de doublons dans la liste déjà entrée sur le site internet" | **Vrai manque trouvé** : la déduplication de la recherche IA ne comparait que l'email et l'identifiant Instagram, tels quels en minuscules — ratait un doublon dès que le format différait ("@handle" contre URL de profil, "+33 6 ..." contre "06 ...") ou qu'aucun des deux champs n'était rempli deux fois pour la même entité ; les doublons **au sein d'un même appel IA** n'étaient pas non plus détectés. Logique de déduplication réécrite et **partagée** avec l'import CSV/Sheets (nouveau module `src/lib/prospect-dedup.ts`, qui reprenait jusqu'ici une version moins complète du même principe) : comparaison sur email/Instagram (identifiant ou URL)/site (nom d'hôte)/téléphone normalisés, avec repli nom-ou-société + ville si aucun identifiant ne concorde. Testé par 13 cas unitaires (normalisation + doublon détecté/non détecté sur chaque champ + repli nom+ville + doublon intra-lot) tous vérifiés passants, puis en conditions réelles : relancer exactement la même recherche IA que la veille ("boutiques de vêtements indépendantes à Bordeaux") a bien ignoré le prospect déjà en base ("1 prospect ajouté, 1 doublon ignoré") tout en ajoutant la nouvelle entité trouvée — voir `VALIDATION.md` |
| 2026-09-08 | "Je trouve parfois des ralentissements sur mon site..." | **Vrai problème trouvé et corrigé** (voir "Quatrième passe de performance" ci-dessus pour le détail) : conteneur mesuré à 100 % de sa mémoire (512/512 Mo, CPU à 2 % seulement) — reprend les deux causes de lenteur identifiées le 2026-08-23 mais jamais traitées : cache natif de `sharp` (désactivé, concurrence plafonnée à 1) et sessions jamais purgées (nouveau cron quotidien). Mitigation immédiate : conteneur redémarré manuellement (mémoire retombée à 63 % juste après). Testé : `sharp.cache(false)`/`sharp.concurrency(1)` vérifiés appliqués, purge de sessions testée en base locale (24 sessions expirées accumulées par les tests de cette même session, toutes purgées, aucune valide touchée) ; la preuve définitive (mémoire stable sur plusieurs heures/jours) reste à observer dans les jours suivant le déploiement, pas mesurable dans cette session — voir `VALIDATION.md` |
| 2026-09-12 | "regarde claude/hub-bridge" — branche GitHub trouvée poussée par une autre session Claude Code (pas cette conversation), sans PR ouverte, ajoutant un pré-remplissage des formulaires "Nouveau client"/"Nouveau prospect" depuis un outil externe du client (Mikko Hub) | Relue en détail (diff complet, cohérence avec les champs réels des formulaires) et vérifiée (`tsc --noEmit`, lint, `npm run build` propres) avant d'agir — 3 options soumises au client (fusionner / relire seulement / ignorer), **fusionner** confirmé. Changement purement additif : `/admin/prospection/nouveau` et `/admin/clients/nouveau` acceptent désormais des paramètres d'URL facultatifs qui pré-remplissent le formulaire, comportement inchangé sans paramètre. Fusionné dans `main` (commit de merge dédié, historique de la branche conservé), poussé sur GitHub et Scalingo — voir `VALIDATION.md` |
| 2026-09-13 | "Le site est encore buggé", précisé en "lenteur / pages qui rament" | Suite directe de la quatrième passe du 2026-09-08, qui n'avait traité que la moitié du problème (voir "Cinquième passe de performance" ci-dessus). Mémoire de nouveau à 95 % (489/512 Mo) après ~19 h, mais **sans crash cette fois** et avec des pages publiques à 60-260 ms — dégradation par à-coups, pas panne. **Hypothèse initiale infirmée par la mesure** avant toute action (`scalingo run` sur un conteneur de même taille) : V8 plafonne déjà le tas JS à 259 Mo, Node connaît bien la limite du conteneur — un `NODE_OPTIONS` n'aurait rien changé. Donc ~230 Mo sont **hors tas** : mémoire native, pas une fuite JavaScript. Cause retenue : 8 cœurs visibles et `MALLOC_ARENA_MAX` non défini, soit jusqu'à 64 arènes glibc retenant la mémoire libérée, cas d'école avec libvips (`sharp`). Livré : `MALLOC_ARENA_MAX=2` côté Scalingo + nouvelle sonde admin `/api/admin/memoire` (répartition RSS/tas/tampons/natif) pour vérifier dans la durée et savoir quoi grossit si ça remonte ; purge au passage d'une table d'anti-répétition d'alertes jamais vidée (marginale, explicitement pas la cause). Preuve définitive à observer sur plusieurs heures/jours — voir `VALIDATION.md` |
| 2026-09-18 | "J'aimerais créer un module community management … il faudrait réaliser un mini cahier des charges : peux-tu regarder les bonnes pratiques et fonctionnement du métier avant et me faire une proposition de fonctionnalité" | **Spécification seulement, rien de construit.** Étude du métier menée avant toute proposition : cycle en 6 étapes de la profession (stratégie, création, relecture, validation client, publication, reporting), fonctionnalités des outils de référence (Planable, Agorapulse, Sked), indicateurs de reporting (portée, engagement, croissance), et contraintes réelles des API (Meta : comptes professionnels + validation de l'app en 2 à 4 semaines ; TikTok : publications privées tant que l'app n'est pas auditée). Proposition en 3 phases, puis 3 arbitrages tranchés par le client : **pour ses clients** (prestation), **phase 1 seule** (sans connexion aux réseaux), réseaux **Instagram, Facebook, TikTok, LinkedIn**. Spécification complète : nouvelle section "4. Module Community management" |
| 2026-09-18 | "Oui vas-y" (lancement de la livraison 1 du module Community management) | **Livré** : onglet admin "Réseaux" (liste + calendrier, filtres, pastille "à publier"), fiche publication (cycle Idée → Rédaction → À valider → Validé → Publié + À modifier, visuels ordonnés pour les carrousels), onglet client "Réseaux sociaux" affiché seulement s'il y a du contenu (validation / demande de modification avec motif, brouillons jamais visibles), emails client et admin, rappel horaire "à publier maintenant". Heure de Paris gérée explicitement (production en UTC). **Défaut React 19 trouvé en test** : les formulaires perdaient la saisie après une erreur de validation, et une liste déroulante pouvait enregistrer une autre valeur que celle affichée — corrigé dans le module, présent ailleurs dans l'app (noté dans "Points encore ouverts"). Parcours complet testé en navigateur et en base — voir section 4.4 et `VALIDATION.md` |
| 2026-09-18 | "Corriger les formulaires" (choisi parmi les suggestions, en priorité) | **Livré** : les 44 formulaires de l'app branchés sur une action serveur ne perdent plus la saisie après une erreur (espace client, admin, pages de connexion). Nouvel outil partagé `useFormSubmit` (`src/lib/use-form-submit.ts`), fondé sur une lecture du code de React plutôt qu'une supposition : quand le gestionnaire d'envoi appelle `preventDefault()`, React n'exécute plus l'action lui-même, et c'est là qu'il déclenchait la réinitialisation. L'attribut `action` est **conservé** : avant que la page soit interactive, le navigateur envoie toujours en POST (vérifié sur le HTML rendu, page de connexion comprise), jamais en GET avec les champs dans l'URL. Classement fait formulaire par formulaire : 6 formulaires d'ajout ou d'envoi (temps passé, email, compte admin, 2 imports de prospects, avatar) se vident toujours après un succès, ceux qui se vidaient déjà eux-mêmes gardent leur comportement, les autres (édition, validation) conservent la saisie. Le formulaire de signature de devis contournait déjà le problème par un champ contrôlé — protection jugée non fiable (cf. la liste déroulante du module Réseaux), désormais couvert aussi. Testé en navigateur : fiche prospect (erreur → nom, ville, email et statut conservés), ajout de temps (erreur → saisie conservée ; succès → session ajoutée et formulaire vidé), ajout d'un élément de liste (vidé après succès) — données de test supprimées ensuite — voir `VALIDATION.md` |
| 2026-09-18 | "Livraison 2 Réseaux + IA" (choisie parmi les suggestions), puis arbitrages : créneaux récurrents en **"Simple rappel"**, rapport mensuel **"Global par client"** | **Livré** : page "Réglages réseaux" par client (ligne éditoriale et ton, groupes de hashtags, modèles de texte, créneaux récurrents, chiffres mensuels), insertion des modèles et hashtags dans le formulaire de publication, **rédaction de légende assistée par IA** (proposition à accepter, jamais d'écrasement), rappel email des créneaux avec lien pré-rempli (dans la tâche horaire existante, pas de nouvelle tâche), création d'une publication depuis les livrables finaux d'une tâche, aperçu façon Instagram et vue "Grille Instagram", **rapport mensuel PDF**. Défaut trouvé en test et corrigé : les milliers s'affichaient "1/400" dans le PDF (espace fine absente de la police). Détails section 4.5, tests dans `VALIDATION.md` |
| 2026-09-18 | "Pour les posts, ajoute des catégorisation (paramétrables, exemple : flyer soirée, contenu food, contenu club...) et dans la vue calendrier ne pas scaler les cases en fonction des textes : retour à la ligne automatique. Peux tu ajouter des notes à chaque tâches dans réseaux. Ajouter également une case à cocher ou un système pour "demander une infographie" ou "contenu" qui fera la création d'une tâche dans les tâches et ou on peut voir l'avancement de la tâche dans les cartons de publications des réseaux" — arbitrages : catégorie **unique, admin uniquement** ; **notes internes** ; **choix du type de tâche** ; tâche **invisible du client + visuels ajoutés automatiquement** | **Livré** : liste paramétrable "Catégories de publication" (filtre, badges), notes internes par publication, "Demander une création" (case à la création + section sur la fiche) créant une **tâche interne** dans Tâches, avancement affiché sur les cartes/le calendrier/la fiche, fichiers finaux copiés dans les visuels au passage "Terminé" (une seule fois). Tâches internes masquées partout côté client (pages, compteurs, fichiers, actions, emails, PDF remis au client). Calendrier à colonnes fixes avec retour à la ligne (profite aussi aux calendriers Tâches et espace client). Détails section 4.6, tests dans `VALIDATION.md` |
| 2026-09-18 | "Lors de la demande de création sur la page réseaux, ajouter un encart possible pour la date de l'event" | **Livré** : champ "Date de l'évènement (facultatif)" dans la case "Demander une création" (nouvelle publication) et dans la section "Création" de la fiche ; enregistré dans la date d'évènement de la tâche interne et affiché sur la fiche ("évènement le 3 oct."). Défaut trouvé en test et corrigé : une date impossible (30 février) était acceptée et devenait le 2 mars — les dates de ces formulaires sont désormais vérifiées strictement. Voir section 4.6 et `VALIDATION.md` |
| 2026-09-18 | "Comme tout le reste du site, fait en sorte de scaler la page réseau sur la largeur de la fenêtre" | **Livré** : la fiche publication, la nouvelle publication et les réglages réseaux d'un client prennent la même largeur que le reste de l'admin (elles étaient limitées à une colonne étroite ; la liste Réseaux l'était déjà). Fiche publication en deux colonnes sur grand écran, comme la fiche tâche (suivi, contenu, visuels à gauche ; aperçu, création demandée, notes à droite) ; réglages client en deux colonnes. Une seule colonne sur mobile. Défaut trouvé en test et corrigé : sur mobile, le tableau des chiffres mensuels élargissait toute la page (626 px pour un écran de 375) au lieu de défiler dans son cadre. Voir `VALIDATION.md` |
| 2026-09-22 | "As-tu des suggestions pour améliorer le calendrier éditorial : préparation, validation, publication" — 9 des 12 suggestions retenues (non retenues : envoi groupé en validation, relance automatique du client à J-2) | **Livré** : glisser-déposer dans le calendrier, créneaux récurrents affichés en pointillés avec création pré-remplie, texte adapté par réseau, duplication d'une publication, équilibre des catégories du mois, échange admin ↔ client par publication (emails des deux côtés), comparaison avant/après une demande de modification, kit de publication (copie du texte par réseau, visuels en .zip, texte dans l'email de rappel), carte "Réseaux — aujourd'hui" au tableau de bord, rappel et ajout après coup du lien du post publié. Détails section 4.7, tests dans `VALIDATION.md` |
| 2026-09-22 | "Fais une passe globale sur le code et nettoie tout, optimise au mieux" | **Livré, à comportement constant** : code mort supprimé (2 composants, 1 fonction, 5 SVG du gabarit Next, 8 exports repassés en portée interne), duplications regroupées (générateur de nom de fichier ×4, garde des tâches planifiées ×6, journalisation + en-têtes des exports ×8), requêtes allégées par `select` explicite (page Notes et 3 listes déroulantes de clients), purge des tables qui grossissaient sans fin (journal d'emails, tentatives de connexion, connexions client) dans la tâche quotidienne existante. 369 lignes supprimées pour 168 ajoutées. Détails et points volontairement non touchés : section "Passe de nettoyage du code" |
| 2026-09-25 | "J'aimerais pouvoir avoir une section calendriers éditoriaux de routines… tout soit bien cohérent et facilement paramétrable" — arbitrages : production **au choix par routine**, cadences **hebdo + mensuel complet**, **modèles réutilisables**, **routines internes** sans client | **Livré** : page Programmation avec semaine type, calendriers de routines par client, routines internes (pense-bête), modèles applicables en un clic. Cadences hebdomadaire, une semaine sur deux, le N du mois et le Nième jour du mois ; période de validité ; avance paramétrable. Chaque routine produit au choix rappel, brouillon de publication pré-rempli et/ou tâche de travail. Les anciens "créneaux récurrents" sont **migrés** en routines équivalentes puis supprimés. Exécution dans la tâche horaire existante. Détails section 4.8, tests dans `VALIDATION.md` |
| 2026-09-25 | "Peux-tu me faire une autre section pour créer des plans de communication standard avec la possibilité de mettre des j-7, j-30 etc… paramétrer tout ça" — arbitrages : application **depuis une tâche ou par saisie**, étapes passées **décochées mais rattrapables**, production par défaut **brouillon + rappel**, **plan vivant** avec avancement | **Livré** : modèles de plans avec étapes paramétrables (décalage J-30/J-7/J+1, heure, production au choix, contenu et variables), application avec aperçu daté avant création, depuis la page Plans ou depuis une tâche à date d'évènement, suivi vivant avec avancement, annulation groupée respectant ce qui est déjà validé, et rappels d'étape dans la tâche horaire existante. Détails section 4.9, tests dans `VALIDATION.md` |
| 2026-09-25 | "Lorsque la création est terminée, mettre à disposition le livrable directement dans la page réseau… fluidifier les mouvements entre réseau et tâches car ce ne sera pas la même personne" | **Livré** (les 4 points choisis) : livrables finaux visibles sur la fiche publication dès leur dépôt avec import immédiat, alerte "visuels prêts" (email + pastille Réseaux + carte du tableau de bord) au passage en Terminé, bouton "Demander une retouche" qui renvoie la création en "À modifier" avec motif depuis la publication, et rappel de la date de publication prévue + "à livrer avant le…" sur la tâche. Détails section 4.10, tests dans `VALIDATION.md` |
| 2026-09-25 | "Ajouter dans la section réseau une liste de tâches issues des routines… planifier les tâches par jour et les cocher une fois faites… créer une action avec description, date, statut fait / non fait. Idem pour les publications, un statut prête / faite" — arbitrages : **objet léger propre à Réseaux**, affiché **dans un onglet À faire et dans le calendrier**, **4ᵉ case** produite par routines et plans, **deux cases prête / faite** | **Livré** : nouvel objet "action" (titre, description, date, client facultatif, fait/pas fait), onglet "À faire" groupé par échéance avec compteur, actions dans les cases du calendrier et au tableau de bord, production par les routines et les étapes de plan (avance propre, suppression des actions non cochées à l'annulation d'un plan), et repères "Prête"/"Faite" sur les publications — "Faite" restant adossée au statut Publié. Détails section 4.11, tests dans `VALIDATION.md` |
| 2026-09-25 | "NOUVELLE ACTION doit être un bouton à côté de nouvelle publication : ouverture de la pop up de création. Fais une passe mais tout dans la section réseau doit être modifiable, éditable et peut être supprimé." | **Livré** : "Nouvelle action" devient un bouton en tête de Réseaux ouvrant une pop-up (le formulaire qui occupait l'onglet "À faire" est retiré), et chaque action se modifie dans la même pop-up. Passe d'éditabilité sur toute la section : notes internes, messages de l'échange, groupes de hashtags, modèles de texte, chiffres mensuels, modèles de routines et nom/lieu d'un plan appliqué deviennent modifiables ; tout reste supprimable. Deux limites assumées : le message d'un client se supprime mais ne se réécrit pas (garde côté serveur), et la date d'un plan déjà appliqué ne se change pas depuis son suivi. Détails section 4.12, tests dans `VALIDATION.md` |
| 2026-09-27 | "Et si je la mettais en ligne sur mon site ?" (la démo de l'application club) — arbitrages : démo servie **sous mikkovisuel.fr/demo** (plutôt qu'un sous-domaine et une application Scalingo de plus), présentée par une **page dédiée à l'offre** | **Livré** : page `/application-club`, lien « App club » dans l'en-tête et bandeau sur l'accueil, démo statique sous `/demo` avec réécritures et CSP, ancres de l'en-tête corrigées pour les pages hors accueil. Mise en ligne à faire **après** l'API de démonstration (voir §5) |
| 2026-09-28 | "Mettez en ligne l'API de démonstration sur Scalingo, en suivant docs/scalingo.md § 0. J'y ai ajouté `https://mikkovisuel.fr` dans `CORS_ORIGINS`." — arbitrages : **API seule** (pas de back-office, pas de worker), conteneur **S**, stockage sur le seau OVH existant | **Livré** : application `mikkoclub-demo-api` en ligne (osc-fr1, conteneur S, PostgreSQL Starter 512M, 14,40 € HT/mois), 16 migrations appliquées, jeu de démonstration en place, page `/demo` publiée et vérifiée contre l'API réelle. `CORS_ORIGINS` corrigé : l'origine réelle du site est `https://www.mikkovisuel.fr`, l'apex servant encore l'ancien portfolio Adobe. Trois correctifs de build côté dépôt de l'application (génération du client Prisma). **Restent à poser par le client** : les variables `STORAGE_S3_*`. Détails section 5.1, tests dans `VALIDATION.md` |
| 2026-09-29 | "Je n'arrive plus a rentrer de factures, j'appui sur importer le doc mais rien ne se passe. De plus, peux tu ajouter un bouton « télécharger » lorsque des doc pdf sont affichés ?" | **Livré** : le choix du fichier ne passe plus par un `<label>` vers un champ masqué mais par un bouton qui appelle `showPicker()` — en cas de refus du navigateur, le champ natif est dévoilé avec un message au lieu d'un silence. Défaut voisin corrigé : un envoi sans fichier ne faisait rien du tout (champ requis invisible, que le navigateur ne pouvait pas signaler). Bouton « Télécharger » libellé sur les lignes d'Administratif. Détails section 4.13, tests dans `VALIDATION.md` |
| 2026-10-01 | "Choisir un fichier ne fonctionne pas — je clique, rien ne se passe… A non c'est que je suis dans l'appli" | **Livré** : la panne venait de l'**application installée** (fenêtre « standalone »), où la fenêtre de sélection ne s'ouvre pas et ne lève aucune erreur. Le composant détecte désormais ce cas (focus conservé et aucun `change`/`cancel` après une seconde), dévoile le champ natif avec un message, et accepte le glisser-déposer sur le bouton compact — un chemin qui ne dépend d'aucune fenêtre système. Détails section 4.13, tests dans `VALIDATION.md` |
| 2026-10-01 | "rien ne se passe, peux tu ajouter une zone de dépose comme les livrables ?" | **Livré** : les formulaires d'ajout de document (clients et société) utilisent la grande zone de dépôt des livrables, sur toute la largeur de la fenêtre. Le silence de la détection précédente désigne une fenêtre de sélection qui s'ouvre **derrière** celle de l'application : déposer le fichier contourne entièrement ce mécanisme. Détails section 4.13, tests dans `VALIDATION.md` |
| 2026-10-14 | "Peux tu améliorer l'affichage, notamment prendre vraiment toute la place de l'écran en largeur sur un mac, et s'adapter facilement au téléphone" — arbitrages : **back-office seul**, **pleine largeur sauf formulaires** | **Livré** : plafond de 1 280 px retiré sur les 26 pages admin, l'en-tête et la navigation (formulaires de création limités à `max-w-5xl`, textes longs et fiches gardent leur largeur de lecture ; audit et liste des e-mails élargis). Navigation : la rubrique active est désormais signalée, et sur téléphone un bouton « rubrique courante » déplie toutes les rubriques avec la recherche globale. Liste des tâches en cartes sur téléphone, pastilles de vue de Réseaux sur une ligne. Tests dans `VALIDATION.md` |
| 2026-10-14 | "Peux tu me faire un nouveau design mais uniquement pour le côté admin ? Quelque chose de très macOS" puis, après trois maquettes : "refonds les affichages bien comme ça en termes de design uniquement ! Garde toutes les fonctionnalités" — arbitrage : **pas d'inspecteur** à droite des tâches | **Livré** : refonte du back-office seul (site public et espace client inchangés) — police système, palette et rayons macOS, modes clair et sombre ; barre latérale façon Finder avec rubriques groupées, configuration visible, statuts et clients sous « Tâches » ; barre d'outils unifiée sur les 31 écrans ; commandes segmentées ; liste des tâches bord à bord avec statuts en pastilles et colonne Temps. Aucune fonction retirée. Défaut corrigé au passage : le chrono en cours forçait une reconstruction de la page côté navigateur. Détails section 4.14, tests dans `VALIDATION.md` |
| 2026-10-14 | "J'ai essayé d'inviter un admin, mais impossible de faire marcher l'invitation… création de mot de passe impossible" | **Livré** : impasse reproduite — lien valable une heure seulement, erreur affichée après la saisie du mot de passe, et adresse impossible à réinviter (« compte existant »). Invitation désormais valable 7 jours ; renvoi possible (bouton « Renvoyer l'invitation » ou nouvelle saisie de l'adresse) tant que le compte n'est pas activé ; la page du lien annonce dès l'ouverture un lien expiré, remplacé ou déjà utilisé et propose une issue (admin et espace client). Détails section 4.15, tests dans `VALIDATION.md` |
| 2026-10-20 | "Transformer l'interface en design Google Workspace, s'inspirer à fond de Google Drive, Gmail, Google Agenda… Ne pas toucher le site vitrine, les espaces clients… Vraiment que l'admin. Repenser la structure visuelle des données, plus compacte" — arbitrages : **jaune Mikko**, **Compact 32 px** par défaut, **statuts en onglets** | **Livraison 1 livrée** (coquille) : barre du haut avec recherche en pilule, tiroir avec bouton « Nouveau » contextuel et mode icônes, feuille blanche arrondie, Roboto auto-hébergée, palette Material clair/sombre ; configuration de retour sous la roue crantée ; remplace la refonte macOS. Livraisons 2 (listes compactes, densité par admin) et 3 (Administratif façon Drive, Réseaux façon Agenda) à suivre. Détails section 4.16, tests dans `VALIDATION.md` |
| 2026-10-20 | "Ajouter des fonctions d'édition dans la partie administratif sur tous les items… pouvoir corriger si je me suis trompé" ; "une personnalisation complète du logiciel par profil admin… couleurs, affichages, afficher ou non des colonnes… un logiciel entièrement configurable visuellement" ; "Améliorer le système de note, qu'il prenne vraiment toute la page, pas de système d'encadrés" ; "Lance la livraison 2" — arbitrages : livraison 2 d'abord, puis édition, puis notes ; documents engagés **modifiables avec alerte** et trace d'audit ; personnalisation **proposée avant d'être codée** ; notes **façon Google Docs** | **Inscrit** (section 4.17) pour l'édition, la personnalisation et les notes. **Livraison 2 livrée** : densité des listes par admin (Compacte 32 px par défaut, Par défaut, Confortable) dans la roue crantée, profil d'affichage `Admin.preferences` ; onglets de statut des Tâches façon Gmail (remplacent les statuts du tiroir) ; lignes, survol et sélection façon Gmail sur Tâches, Clients, Prospection et Contacts. Détails section 4.16, tests dans `VALIDATION.md` |
| 2026-10-20 | (suite) Édition des éléments de la page Administratif | **Livré** : bouton « Modifier » sur les factures/devis/contrats (nom, client, type, montant, échéance, période mensuelle, remplacement du PDF), les paiements sans facture (client, montant, libellé, date) et les documents de la société (nom, catégorie, fichier), sur la page Administratif et la fiche client ; devis signé ou facture payée en ligne : avertissement à confirmer ; chaque modification au journal d'audit avec l'avant/après ; aucun e-mail au client. Détails section 4.17, tests dans `VALIDATION.md` |
| 2026-10-20 | (suite) Notes en pleine page, sans encadrés | **Livré** : notes sur toute la feuille façon Google Docs (volets séparés d'un filet, texte en colonne centrée sans cadre, titre en grand, barre de mise en forme arrondie) ; corrigé : le titre de la barre d'outils disparaissait derrière un sous-titre long sur téléphone. Détails section 4.17, tests dans `VALIDATION.md` |
| 2026-10-20 | "tout ok, code tout" (maquette « Mon affichage » validée) | **Livré** : écran Mon affichage par admin — couleur d'accent (contraste automatique), thème avec « Selon l'appareil », densité, taille du texte, tiroir ; page d'accueil et rubriques visibles/ordonnées ; colonnes visibles/ordonnées sur Tâches, Clients, Prospection, Contacts et tris par défaut ; blocs du tableau de bord ; vues par défaut de 5 pages ; aperçu en direct ; rétablissement. Détails section 4.17, tests dans `VALIDATION.md` |
| 2026-10-20 | "Fais la livraison 3" | **Livré** : Administratif façon Drive (puces de filtre, cartes « À surveiller », tableau avec commandes au survol, aussi sur la fiche client) ; calendriers Réseaux et Tâches façon Google Agenda (Réseaux : petit mois, clients cochables, actions et routines masquables). Espace client inchangé. Détails section 4.16, tests dans `VALIDATION.md` |
| 2026-10-20 | "La note ne fait pas la largeur ?" | **Livré** : titre, barre de mise en forme et texte de la note occupent toute la largeur du volet (colonne centrée retirée). |
| 2026-10-20 | "Redesign la page client" — précisé : la **fiche client de l'admin**, **maquettes d'abord** | **Choix : A** — maquettes : A « Google Contacts » (en-tête avec avatar et actions, colonne de coordonnées en lecture avec modification par bloc, chiffres clés, tâches et documents à droite) ; B fiche en onglets (Aperçu, Tâches, Documents, Livrables, Contacts, Informations). |
| 2026-10-20 | "A · Façon Google Contacts" | **Livré** : fiche client admin en lecture d'abord — en-tête (logo cliquable pour le changer, nom modifiable, raison sociale, « client depuis », catégorie, alertes impayés/archivé), actions (Nouvelle tâche, E-mails, Ajouter un document, Drive, Voir son espace client, menu ⋮ : rapport PDF, archiver, supprimer) ; à gauche Coordonnées, Contacts, Règles de paiement, Notes internes, chacun modifiable par bloc sans toucher aux autres champs ; à droite chiffres clés (tâches en cours, en retard, à encaisser, facturé dans l'année), tâches, documents, paiements sans facture, livrables. Toutes les fonctions conservées ; ancien formulaire supprimé. Tests dans `VALIDATION.md` |
| 2026-10-20 | "Soucis d'affichage" (capture de la fiche Bokao's) | **Corrigé** : la colonne de gauche de la fiche client débordait sous la colonne de droite (badges « Espace client actif » et « Nouveau contact » coupés, crayon des notes hors de sa carte) — sa grille prenait la largeur du contenu le plus large. Deux colonnes seulement à partir de 1 400 px ; en dessous, les blocs de la fiche passent en tête sur deux colonnes et l'activité prend toute la largeur (le tableau des tâches était coupé). « Voir l'espace client » devient un bouton en pilule ; chiffres clés sur deux colonnes sous 1 536 px. |
| 2026-10-20 | "Redesign l'écran des détails de tâches" — deux maquettes ; choix **B, panneau Détails à droite**, **enregistrement automatique** | **Livré** : en-tête avec titre modifiable sur place, client, Mettre en validation, chrono, épingle, menu ⋮ (dupliquer, archiver/désarchiver, supprimer) ; au centre description (sans cadre), checklist, livrables (BAT/finaux, envoi, publication, plan, dépôt), pièces jointes, commentaires ; à droite « Détails » (statut, client, évènement, échéance avec alerte de capacité, temps estimé, type, formats, verrou de paiement « avant de travailler ») enregistrés champ par champ avec « Enregistré » ou l'erreur, puis temps passé et historique (statuts, refus). Sur téléphone : détails, travail, puis suivi. Le formulaire et son bouton « Enregistrer » sont supprimés (`TaskEditForm`, action `updateTask` remplacée par `updateTaskField`). |
| 2026-10-20 | "L'affichage sans facture sur la page client s'affiche pas très bien" | **Corrigé** : dans la fiche client, chaque paiement sans facture tient sur une ligne (libellé, montant, statut, date) avec ses boutons au survol ; le nom du client (redondant) et les marges de bord de page sont retirés. La page Administratif garde l'affichage d'avant. |
| 2026-10-20 | "Revoir l'affichage des paiements sans facture dans Administratif" | **Livré** : tableau façon Drive comme les factures (Client, Libellé, Montant, Statut à pastille, Date), commandes au survol (payé/impayé, modifier, supprimer) ; la date se corrige par « Modifier » ; téléphone : lignes d'avant. Titres des sections « Paiements sans facture » et « Documents Commercial / Société » alignés sur les autres. |
| 2026-10-20 | "Go pour les 5 premiers points de la feuille de route" — 1 travail à deux admins, 2 tableau de bord « Aujourd'hui », 3 raccourcis clavier, 4 relance automatique des factures impayées, 5 tests automatiques bloquant un déploiement cassé ; arbitrages : tâche attribuée par défaut **à l'admin qui la crée** (tâches client et existantes : non attribuées) ; relance auto avec **texte proposé, modifiable, désactivée par défaut** jusqu'à activation par le client ; **tests des règles critiques lancés avant chaque `git push scalingo`**, le déploiement ne part pas si un test échoue | **Livré** : les 5 points (section 4.18), plus une faille de sécurité trouvée et corrigée par les tests. |
| 2026-10-20 | "Aligner le bouton Nouveau et le rendre comme le bouton Nouvelle tâche" | **Livré** : pilule identique, icône alignée sur les icônes du menu (section 4.18). |
| 2026-10-20 | "Optimisation de l'affichage réseau calendrier, ajoute une vue jour et semaine. Ajoute les numéros de semaines" | **Livré** : calendrier (Réseaux, et Tâches qui partage le composant) en trois vues **Jour / Semaine / Mois** ; numéro de semaine ISO devant chaque semaine (grille du mois et petit mois, cliquable vers la vue Semaine) et à côté du titre en vues Jour et Semaine ; vue Semaine à 7 colonnes hautes, heure au-dessus du titre affiché en entier ; vue Jour en liste détaillée (heure, titre, client, statut) ; un clic sur un jour (grille ou petit mois) ouvre sa journée, « N autres » aussi ; navigation ‹ › par jour, semaine ou mois ; glisser-déposer conservé en vues Mois et Semaine ; routines et actions chargées pour la période affichée (semaines à cheval sur deux mois comprises). Adresse : `cal` + `jour`, l'ancien `mois` reste compris. |
| 2026-10-20 | "Redesigner la page prospection" — choix : carte + liste façon Google Maps ; lecture + icônes, modification dans la fiche | **Livré** : chiffres clés, onglets de statut, filtre par région depuis la carte ou la liste des régions, liste en lecture avec icônes de contact, Recherche IA / Importer en fenêtre, saisie dans les cellules retirée (section 4.19). |
| 2026-10-21 | Audit du code (Ponytail) puis "corrige tout" | **Livré** : 12 correctifs (e-mails en échec détectés, BAT validable seulement « À valider », jeton anti-détournement Gmail, contrôle du contenu des fichiers client, signature visible et limitée, montant Stripe vérifié, IP fiable, règle d'accès aux fichiers testée, lien de réinitialisation unique, code mort supprimé) — section 4.20. |
| 2026-10-21 | "Optimiser l'affichage du calendrier" — gênes : ne remplit pas l'écran, trop d'espace perdu, lisibilité ; Réseaux et Tâches | **Livré** : grille plein écran (Mois, Semaine), panneau de gauche repliable sur Réseaux, week-ends / hors mois teintés, aujourd'hui surligné, passé atténué (section 4.21). |
| 2026-10-21 | "Une action peut être affectée à un client (Réseaux)" + "optimiser la vue des notes : dossiers avec sous-notes et petit triangle" — choix : tous les clients ; maquette arborescence ; glisser-déposer | **Livré** : actions ouvertes à tous les clients actifs (nom et couleur dans le calendrier) ; Notes en deux colonnes avec dossiers dépliables, Épinglées / Rappels, glisser-déposer, ouverture mémorisée (section 4.22). |
| 2026-10-21 | "Mettre un chat Claude dans mon appli utilisant Sonnet" — niveau 3 (agit), toutes les familles d'actions, historique par admin, panneau et page | **Livré** : assistant Sonnet 5.5 (panneau barre du haut + rubrique Assistant), lectures automatiques, actions après confirmation, journal d'audit, historique par admin (section 4.23). |
| 2026-10-21 | "Inclure un onglet et gérer l'intégralité de mes mails, avec toutes les fonctions de Gmail" — retenu : boîte et lecture, écrire / répondre, ranger, liens avec l'admin ; maquette validée | **Livré** : rubrique Mail (dossiers, libellés, recherche, actions groupées, conversation, réponse / transfert / brouillons / pièces jointes, liens client-prospect-tâche-note-assistant) ; droit Gmail « modify » à accorder en reconnectant Gmail (section 4.24). |
| 2026-10-21 | "Lorsque je crée une routine, je ne vois pas les actions dans le calendrier (réseaux)" | **Corrigé** : actions prévues des routines affichées en pointillés dans le calendrier (routines client et internes), jusqu'à la création de la vraie action (section 4.25). |
| 2026-10-21 | "Redesign de la page d'édition des posts, pouvoir mettre les visuels dès la création" + "proposer de créer un texte par rapport à l'image" — choix : A façon Meta Business Suite, bouton Enregistrer | **Livré** : éditeur unique (visuels en tête dès la création, onglets de texte par réseau, aperçu en direct, détails à droite) ; proposition de texte par l'IA d'après les visuels (section 4.26). |
| 2026-10-22 | "Publier automatiquement les posts sur Instagram ?" puis "vérifie les offres d'une plateforme avec une bonne API" puis "pour le moment laisse de côté la connexion" | **Mis de côté** : comparatif des offres et délais Meta notés dans « Points encore ouverts », rien de développé. |
| 2026-10-22 | "Optimiser l'affichage plus compact de tout le module réseaux" | **Livré** : liste en une ligne par publication, « À faire » en listes simples, grille avec choix du client sur place, en-têtes et cadres resserrés (section 4.27). |
| 2026-10-22 | "Optimise l'affichage, voir en un coup d'œil le parcours du post" + "validation à la place du client directement dans la fiche" | **Livré** : frise Idée → Rédaction → Création → Validation client → Prête → Publiée en tête de fiche, validation au nom du client depuis la frise et en brouillon, cartes du bas sans trous (section 4.28). |
| 2026-10-22 | "Supprimer l'onglet mail, il me sert à rien finalement (juste le point de menu)" | **Fait** : entrée « Mail » retirée du menu ; les pages /admin/mail restent en place, joignables par leur adresse (section 4.24). |
| 2026-10-22 | Lot de 7 améliorations (annotation BAT, versions, kit de marque, avis Google, modèles de tâches, note vocale, étude de cas portfolio) — choix : annotation sur images, kit en consultation pour le client, avis Google automatique 1 fois + bouton, pas de maquette | **Étape 1 livrée** : annotation des BAT sur l'image et versions V1/V2 avec comparaison (section 4.29). Étapes 2 et 3 en cours. |
| 2026-12-15 | Éditeur d'images en ligne « façon Photopea », objets dynamiques, textes de PSD modifiables, bibliothèque de polices, nom MIKKO EDITOR, logo et charte, mise en ligne dans le back-office | **Livré** : `/admin/editeur` (section 4.30), sources dans `mikko-editor/`. |
| 2026-12-15 | "Connexion à Google Drive : ouvrir un fichier sur le Drive et faire les exports sur le Drive également" | **Livré**, à activer : l'API Google Drive doit être activée une fois dans la console Google (`GUIDE_DRIVE.md`). |
