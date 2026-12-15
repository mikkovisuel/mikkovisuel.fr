# VALIDATION.md — Validation logicielle (VSI)

> Document vivant, comme `CAHIER_DES_CHARGES.md`. À chaque fonctionnalité ou
> correctif livré, une ligne est ajoutée ici avec au moins un **cas
> passant** (le chemin nominal) et un **cas bloquant** (une erreur de
> validation, un garde-fou, une dépendance absente...) réellement exercés —
> pas supposés. Le résultat noté est celui observé au moment du test, avec
> la date.
>
> **Portée de la première version (2026-07-28)** : les lignes ci-dessous
> couvrent ce qui a été construit ou modifié dans la session du 2026-07-28
> (correctif tableau de bord, module Prospection complet, guide PDF), testé
> réellement en navigateur contre l'environnement de développement local.
> L'historique des 150+ fonctionnalités livrées avant cette session
> (voir le "Journal des modifications demandées" de `CAHIER_DES_CHARGES.md`)
> n'est **pas** rejoué ici rétroactivement — ce serait un chantier à part,
> à programmer séparément si souhaité. À partir de maintenant, toute
> nouvelle fonctionnalité ou tout correctif ajoute sa ligne ici, en continu.

## Légende

- **Cas passant** : le chemin d'usage normal, attendu pour fonctionner.
- **Cas bloquant** : une entrée invalide, un état manquant, ou une
  dépendance absente, qui doit être refusé/dégradé proprement — jamais un
  plantage (page blanche, 500) ni un comportement silencieusement incorrect.
- ✅ Validé = testé en navigateur et conforme. ⚠️ Hérité = repose sur un
  garde-fou existant et déjà éprouvé ailleurs dans le projet, non re-testé
  isolément cette fois-ci.

## Import CSV de prospects (2026-07-29)

| Fonction | Cas passant | Résultat | Cas bloquant | Résultat | Dernière validation |
|---|---|---|---|---|---|
| Parseur CSV (`parseCsv`) | Champs entre guillemets avec virgules/guillemets échappés/retours à la ligne | ✅ Testé en isolation (script autonome) : parsing correct, round-trip `toCsv`→`parseCsv` identique à l'entrée | — | — | 2026-07-29 |
| Import (`importProspectsFromCsv`) | Fichier avec 4 lignes (2 valides, 1 doublon interne au fichier, 1 sans nom), en-têtes avec accents/majuscules ("Nom", "Site Web") | ✅ Testé de bout en bout (injection de fichier via `DataTransfer`, pas de sélecteur natif disponible dans cet outil) : "2 prospects importés, 1 doublon ignoré, 1 ligne sans nom ignorée" — les 2 prospects corrects apparaissent dans la liste avec les bons champs, y compris `website` | Réimport du même fichier (doublons contre la base, pas seulement au sein du fichier) | ✅ Testé : "0 prospect importé, 2 doublons ignorés" | 2026-07-29 |
| Import — fichier sans colonne "nom" | — | — | Fichier avec seulement "entreprise"/"email" | ✅ Testé : "Colonne \"nom\" introuvable — utilisez le modèle fourni.", aucune insertion | 2026-07-29 |
| Champ `website` (recherche IA + création/édition manuelle) | Formulaire manuel avec un site renseigné | ✅ Vérifié par relecture de code (`ProspectForm`, `createProspect`/`updateProspect`) — même chemin que les autres champs optionnels déjà testés, non re-testé isolément | — | — | 2026-07-29 |

## Notes (module interne)

| Fonction | Cas passant | Résultat | Cas bloquant | Résultat | Dernière validation |
|---|---|---|---|---|---|
| Suppression d'une note (`deleteNote`) | Bouton "Supprimer la note" cliqué → note retirée de la liste | ✅ Testé de bout en bout après correctif : note créée, supprimée, "Aucune note." affiché | Signalé par le client : bouton de suppression inaccessible | ✅ **Bug trouvé et corrigé** : la barre d'outils de l'éditeur (dossier/client/rappel/épingler/supprimer, `src/components/admin/notes-app.tsx`) était forcée sur une seule ligne (`md:shrink-0 md:flex-nowrap`) sans pouvoir rétrécir ni passer à la ligne ; dès que le conteneur de l'éditeur n'était pas assez large (cas courant — reproduit y compris à 1800px et 1280px de large dès qu'une note n'a ni dossier ni client lié), les boutons "Épingler"/"Supprimer" débordaient et étaient coupés par le conteneur parent (`overflow-hidden`) — présents dans le DOM et signalés "visibles" par le navigateur, mais physiquement inatteignables au clic. Corrigé en autorisant la barre d'outils à passer à la ligne (`flex flex-wrap`, sans les forçages `md:`) ; reproduit puis re-testé après correctif à 1800px et 1280px, bouton cliquable dans les deux cas | 2026-07-29 |

## Tableau de bord admin

| Fonction | Cas passant | Résultat | Cas bloquant | Résultat | Dernière validation |
|---|---|---|---|---|---|
| Compteur de tâches (`/admin`) | Le grand nombre affiché est celui des tâches **en cours** (hors "Terminé"), le total en petit en dessous | ✅ Testé : "Tâches en cours : 0" / "0 au total" affichés correctement après connexion | — (affichage seul, pas d'entrée utilisateur) | — | 2026-07-28 |

## Prospection (nouveau module)

| Fonction | Cas passant | Résultat | Cas bloquant | Résultat | Dernière validation |
|---|---|---|---|---|---|
| Liste + filtres (`/admin/prospection`) | Filtre par statut/recherche, bascule Liste/Kanban | ✅ Testé : les 5 statuts verrouillés s'affichent, bascule Kanban fonctionnelle, colonnes correctes | Aucun prospect ne correspond au filtre | ✅ Testé : "Aucun prospect pour le moment." (jamais d'erreur) | 2026-07-28 |
| Création (`/admin/prospection/nouveau`) | Nom + coordonnées renseignés → prospect créé, redirection vers sa fiche | ✅ Testé : prospect "Julie Martin" créé, redirigé vers `/admin/prospection/[id]` | Nom vide **et** email au format invalide | ✅ Testé : validation HTML5 native bloque l'envoi (focus sur "Nom" vide, puis sur "Email" mal formé) — aucune requête serveur envoyée, aucune ligne créée | 2026-07-28 |
| Édition + statut (`ProspectForm`/`updateProspect`) | Changement de statut via le sélecteur de la fiche | ✅ Testé : "À faire" → "En cours" appliqué en base, plus la conversion (voir plus bas) qui utilise la même résolution de statut (`getProspectStatusItem`) | — | ⚠️ Glisser-déposer et `<select>` natif du Kanban non pilotables par clic/frappe simulés dans cette session (l'outil de navigateur a cessé de répondre aux clics/frappes en cours de session, y compris sur un nouvel onglet — contournement : soumission de formulaire via JS, cf. note plus bas) ; limite déjà documentée pour le Kanban des tâches, pattern identique et déjà éprouvé en production | 2026-07-28 |
| Mini fil d'historique par prospect (`ProspectActivity`) | Création, changement de statut, relance manuelle, conversion → chacun ajoute une ligne au fil, ordre chronologique inverse | ✅ Testé de bout en bout : les 4 évènements apparaissent dans le bon ordre avec le bon message ("Prospect créé...", "Statut changé : À faire → En cours.", "Relance envoyée manuellement.", au moment de la conversion le prospect passe à "Fermé") | Prospect sans aucun évènement | ⚠️ Hérité par construction (liste vide → "Aucun évènement pour le moment.", pas de cas d'erreur possible côté lecture) | 2026-07-28 |
| Lien vers la fiche client convertie (listes/Kanban) | Une fois converti, "Voir la fiche client →" apparaît sur la ligne (liste) et sur la carte (Kanban), pointant vers `/admin/clients/[id]` | ✅ Testé : lien visible et correct dans les deux vues après conversion | Prospect non converti | ✅ Testé : aucun lien affiché (rendu conditionnel sur `convertedClient`) | 2026-07-28 |
| Suppression (`deleteProspect`) | Confirmation puis suppression, retour à la liste | ✅ Testé : prospect supprimé, liste revenue à "Aucun prospect pour le moment." | — | ⚠️ Hérité (composant `DeleteButton` partagé, déjà éprouvé ailleurs) | 2026-07-28 |
| Relance planifiée + manuelle | Date de relance enregistrée à la création (préremplie depuis Réglages, éditable) ; bouton "Envoyer une alerte maintenant" | ✅ Testé : email `prospect_reminder` loggé (`EmailLog`) à l'admin, `reminderSentAt` daté correctement en base | — | — | 2026-07-28 |
| Cron de relance (`/api/cron/prospect-reminders`) | Requête avec le bon `CRON_SECRET` → email récapitulatif si des relances sont dues | ⚠️ Non exécuté en conditions réelles (pas de secret configuré en local) — code strictement identique au cron déjà en production (`note-reminders`) | Secret absent ou incorrect | ⚠️ Hérité : même garde `503`/`401` que `/api/cron/purge-deliverables` et `/api/cron/note-reminders`, déjà éprouvée en production | 2026-07-28 |
| Envoi d'email (`sendProspectEmail`) | Gmail connecté + email valide → message envoyé | ⚠️ Non testable en local (token Gmail de l'admin expiré, voir ci-dessous) | Gmail connecté mais token expiré/révoqué (`invalid_grant`) | ✅ **Bug trouvé et corrigé pendant ce test** : plantage complet de la page (écran d'erreur générique) avant correctif ; après correctif de `getGmailClient()` (src/lib/gmail.ts), message propre "Connectez Gmail depuis Réglages..." — corrige aussi le même risque latent sur les 3 actions d'email client déjà existantes (`sendReply`/`forwardMessage`/`sendNewMessage`) | 2026-07-28 |
| Conversion en client (`convertProspectToClient`) | Prospect avec email → `Client` + `ClientUser` créés, email "définissez votre mot de passe" envoyé, prospect marqué "Fermé" et lié au client | ✅ Testé de bout en bout : `Client`/`ClientUser` créés avec les bonnes valeurs, `EmailLog` confirme l'envoi `password_reset`, prospect `statusId`→"ferme", `convertedClientId`/`convertedAt` corrects, bouton "Convertir" disparaît ensuite, bandeau "Converti le..." affiché | Prospect déjà converti (reconversion) | ⚠️ Non testé isolément : le bouton est masqué côté UI dès que `convertedClientId` est renseigné (empêche l'aller-retour par l'interface) ; le garde serveur (`if (prospect.convertedClientId) return { error: ... }`) n'a pas été déclenché manuellement | 2026-07-28 |
| Recherche de prospects par IA (`searchProspectsWithAI`) | `ANTHROPIC_API_KEY` configurée → résultats ajoutés, dédupliqués | ⚠️ Non testable en local (clé non fournie — le client doit la créer lui-même, voir `GUIDE_PROSPECTION_IA.md`) | `ANTHROPIC_API_KEY` absente | ✅ Testé : bouton de recherche remplacé par un message explicatif sur `/admin/prospection`, aucune tentative d'appel API, aucun plantage | 2026-07-28 |
| Nav + pastille "Prospection" | Lien visible entre "Clients" et "Tâches", pastille = relances dues aujourd'hui/en retard | ✅ Testé : lien présent, aucune pastille tant qu'aucune relance n'est due (cohérent, 0 attendu) | — | — | 2026-07-28 |

## Guide client PDF

| Fonction | Cas passant | Résultat | Cas bloquant | Résultat | Dernière validation |
|---|---|---|---|---|---|
| Téléchargement (`/api/exports/guide`) | Admin connecté → PDF valide généré | ✅ Testé : réponse 200, `Content-Type: application/pdf`, en-tête `%PDF-`, 6 pages (1 couverture + 5 sections), 27,4 Ko, `Content-Disposition` avec le bon nom de fichier | Non connecté | ⚠️ Hérité : même garde `getAdminSession()`/403 que la route de rapport PDF existante, non re-testée isolément | 2026-07-28 |
| Rendu visuel (police, couleurs, mise en page) | — | ⚠️ **Non vérifié visuellement pixel par pixel** : aucun visualiseur PDF disponible dans le navigateur automatisé de cette session (page blanche lors d'un essai d'aperçu en iframe). Le document réutilise telles quelles les mêmes constantes de thème (`pdf-theme.ts`) que le rapport de tâches déjà en production et visuellement validé — confiance élevée mais pas une vérification pixel de cette session | — | — | 2026-07-28 |

## Renforcement de la sécurité (2026-07-28, suite de l'audit)

| Fonction | Cas passant | Résultat | Cas bloquant | Résultat | Dernière validation |
|---|---|---|---|---|---|
| Échappement HTML dans les emails transactionnels (`escapeHtml`) | Titre de tâche/motif de refus/champs prospect normaux → email correctement formé | ✅ Vérifié par relecture de code sur les 9 points d'interpolation identifiés par l'audit (`contact.ts`, `feedback.ts`, `files.ts`×2, `tasks.ts`×4, `prospects.ts`, `prospect-reminders.ts`) | Titre de tâche contenant `<script>`/`&`/`"` | ✅ Vérifié par relecture : `escapeHtml` transforme `&`/`<`/`>`/`"`/`'` avant interpolation — non re-testé en conditions réelles (aurait nécessité un vrai envoi via Resend) | 2026-07-28 |
| Rate limiting connexion, par email **et par IP** (`isRateLimited`) | Connexion normale non affectée | ✅ Testé : connexion admin réussie après le changement | 8 échecs sur un identifiant en 15 min | ✅ Testé : 9ᵉ tentative bloquée ("Trop de tentatives. Réessayez dans quelques minutes."), vérifié en insérant 8 lignes `LoginAttempt` puis en tentant une connexion réelle | 2026-07-28 |
| Rate limiting des demandes de réinitialisation (`isPasswordResetRateLimited`) | Message générique identique dans tous les cas (pas d'énumération de comptes) | ✅ Testé : message "Si ce compte existe..." affiché | 4ᵉ demande sur un email en 15 min | ✅ Testé : après 3 lignes `PasswordResetAttempt` pré-existantes, une 4ᵉ demande réelle n'ajoute aucune ligne en base (comptage resté à 3) — silencieusement refusé, même message générique affiché | 2026-07-28 |
| Invalidation des anciens tokens de réinitialisation à la demande d'un nouveau | Un seul token valide à la fois par compte | ✅ Vérifié par relecture de code (`deleteMany` sur les tokens `usedAt: null` avant `create`) | — | — | 2026-07-28 |
| Invalidation des autres sessions au changement de mot de passe en étant connecté (`destroyOtherSessionsForSubject`) | La session en cours reste active après le changement | ⚠️ Vérifié par relecture de code uniquement (logique dérivée de `destroyAllSessionsForSubject`, déjà en production) — non testé avec plusieurs sessions réelles simultanées (nécessiterait deux navigateurs/appareils) | — | — | 2026-07-28 |
| En-têtes de sécurité HTTP (`next.config.ts`) | Toutes les pages renvoient HSTS, X-Content-Type-Options, X-Frame-Options, Referrer-Policy, Permissions-Policy | ✅ Testé : en-têtes inspectés via `fetch` sur `/`, valeurs exactes confirmées | CSP Report-Only sur les parcours public/admin/espace client | ✅ Testé : accueil, tableau de bord admin, connexion/accueil/à-valider/administratif espace client démo — **aucune violation** dans la console sur ces parcours | 2026-07-28 |
| Réauthentification step-up (suppression client, réinitialisation mot de passe client, usurpation) | Mot de passe admin correct → action exécutée | ✅ Testé sur `adminResetClientPassword` : mot de passe correct → "Email envoyé", email `password_reset` confirmé en base | Mot de passe admin incorrect | ✅ Testé : "Mot de passe incorrect." affiché, aucun email envoyé, formulaire reste ouvert pour réessayer. `deleteClient`/`impersonateClient` partagent le même composant (`StepUpButton`) et helper (`requireFreshAdminPassword`) déjà prouvés par ce test — formulaire de suppression vérifié visuellement (ouverture + annulation), non poussé jusqu'à la suppression réelle pour ne pas perdre les données de test du compte de démo | 2026-07-28 |
| Validation du contenu réel des fichiers uploadés (magic bytes, `contentMatchesDeclaredType`) | Vraie image PNG / vrai PDF → acceptés | ✅ Testé en isolation (script Node autonome, hors navigateur — outil de navigateur sans capacité de sélection de fichier, limite déjà documentée) : PNG réel détecté correctement par `sharp` | Fichier texte étiqueté `image/png`, HTML étiqueté `application/pdf` | ✅ Testé en isolation : les deux correctement rejetés (`looksLikeImage`/`looksLikePdf` retournent `false`) — le branchement dans les 4 fichiers d'action (`files.ts`, `portfolio.ts`, `homepage.ts`) vérifié par `tsc`/lint uniquement, pas par upload réel en navigateur | 2026-07-28 |
| Mise à jour Next.js 16.2.10 → 16.2.12 | Build de production, toutes les routes | ✅ Testé : `npm run build` réussi, toutes les routes générées, `tsc`/lint propres | — | — | 2026-07-28 |

**Décisions documentées, pas des oublis** : `@aws-sdk/client-s3` reste figé à `3.726.1` (compatibilité OVH Object Storage non confirmée comme résolue — ticket `ovh/public-cloud-roadmap#781` fermé mais sans confirmation explicite) ; `sharp`/`postcss` empaquetés en interne par `next` restent vulnérables mais `npm audit fix --force` proposerait de revenir à `next@9.3.3` (artefact de l'outil face aux plages de versions "canary", pas une vraie option) ; `prisma` reste en dépendance de production (nécessaire à `postdeploy: npx prisma migrate deploy` sur Scalingo, qui élague les devDependencies après le build — voir mémoire de projet sur `tsx`) ; la chaîne transitive `googleapis`/Prisma Studio (`gaxios`/`glob`/`minimatch`/`brace-expansion`/`rimraf`/`fast-uri`) a un correctif non cassant disponible (`npm audit fix`) mais qui embarque une mise à jour Prisma non testée (7.8→7.9, avec un large arbre de dépendances Prisma Studio ajoutées) — jugé hors du périmètre "sécurité" de cette passe, à traiter dans un futur chantier dédié aux dépendances.

## Gestion globale + fonctionnalité/design (2026-07-29)

| Fonction | Cas passant | Résultat | Cas bloquant | Résultat | Dernière validation |
|---|---|---|---|---|---|
| Sauvegardes automatiques (Scalingo) | Backups quotidiens actifs | ✅ Vérifié en conditions réelles : `scalingo backups` liste 9 sauvegardes quotidiennes consécutives sur l'addon `postgresql-starter-512` | — (rien à construire) | — | 2026-07-29 |
| Vue financière (`/admin/finances`) | 2-3 factures test, statuts variés → totaux facturé/encaissé/reste dû corrects par mois et par client | ✅ Testé : 2 300 € facturé / 1 500 € encaissé / 800 € reste dû, calcul manuel vérifié, graphique mensuel juin/juillet cohérent, lien vers la fiche client fonctionnel | Facture du client de démonstration public (`Client.isDemo`) | ✅ Testé : facture de 9 999 € créée sur ce compte, totalement absente des totaux affichés | 2026-07-29 |
| Planning de charge (`/admin/planning`) | Tâches groupées sur une même semaine ISO → compteur exact, seuil de couleur correct | ✅ Testé : 5 tâches sur S31 → barre orange "chargée", 1 tâche sur S32 → barre verte "charge normale" | Tâches sans date d'évènement | ✅ Testé : état vide propre tant qu'aucune tâche n'a de date, aucune ligne "Invalid Date" | 2026-07-29 |
| Recherche globale (barre + `/api/admin/search`) | Recherche d'un nom existant → résultats groupés par type (Clients/Tâches/Prospects), navigation correcte | ✅ Testé : recherche "Test" → 3 groupes de résultats corrects et cliquables | Recherche sans résultat / route sans session | ✅ Testé : "Aucun résultat." affiché proprement ; `curl` sans cookie sur `/api/admin/search` → 403 | 2026-07-29 |
| Rôles multi-admin — invitation (`createAdmin`) | Email valide → compte créé, email d'invitation envoyé (lien de définition de mot de passe) | ✅ Testé : compte `assistant@...` créé, "Invitation envoyée." affiché, entrée `Admin` confirmée en base | Email déjà utilisé par un admin existant | ⚠️ Vérifié par relecture de code (`findUnique` avant création, message d'erreur clair) — non redéclenché manuellement dans cette passe | 2026-07-29 |
| Rôles multi-admin — révocation (`revokeAdmin`, step-up) | Mot de passe admin correct → compte révoqué, disparaît de la liste | ✅ Testé : compte de test révoqué avec succès, absent de `db.admin.findMany()` ensuite | Mot de passe incorrect ; tentative d'auto-révocation | ✅ Testé : "Mot de passe incorrect." affiché sans révoquer ; bouton "Révoquer" absent sur son propre compte (auto-révocation impossible depuis l'UI) | 2026-07-29 |
| Rôles multi-admin — isolation du chronomètre par compte | Admin A démarre un chrono, Admin B se connecte | ✅ Testé avec un vrai second compte : chrono d'Admin A visible en base (`startedByAdminId` = A), widget header d'Admin B ne l'affiche pas, chrono d'Admin A toujours actif après la connexion de B (non interrompu) | — | — | 2026-07-29 |
| Rôles multi-admin — notifications à tous les admins (`getAdminEmails`) | Export CSV déclenché → email visible pour chaque admin | ✅ Vérifié par relecture de code sur les 6 points d'appel (`sendEmailToAdmins`) — un seul compte admin actif lors des tests, comportement multi-destinataires non observable directement avec un seul compte réel | — | — | 2026-07-29 |
| Journal d'audit global (`/admin/audit`) | Connexion échouée puis réussie, export CSV, invitation/révocation admin → une ligne par évènement, IP correcte | ✅ Testé de bout en bout : les 5 types d'évènements apparaissent avec le bon acteur/cible/IP (`::1` en local), filtre par type d'action fonctionnel | — | — | 2026-07-29 |
| Digest hebdomadaire (`/api/cron/weekly-digest`) | Bon `CRON_SECRET` → email agrégé avec les 3 sections | ✅ Testé : `sent:true`, `taskCount:5`, `overdueInvoiceCount:1` corrects, contenu de l'email vérifié dans les logs (tâches/relances/factures), client démo public exclu | Sans header / mauvais secret / `CRON_SECRET` absent | ✅ Testé : 401 / 401 / 503 respectivement | 2026-07-29 |
| Devis signables en ligne (`acceptDevis`) | Nom + signature dessinée → devis marqué accepté, email admin envoyé, badge affiché | ✅ Testé de bout en bout (2 devis distincts) : `acceptedAt`/`acceptedByName`/`signatureDataUrl` corrects en base, email `devis_accepted` reçu, badge "Accepté le ... par ..." affiché côté client **et** admin | Signature manquante ; re-signature d'un devis déjà accepté ; document non-devis | ✅ Testé : "Veuillez dessiner votre signature." bloque l'envoi côté client (aucun appel serveur) ; bouton "Accepter et signer" disparaît après acceptation (re-signature impossible depuis l'UI) ; jamais affiché sur les factures | 2026-07-29 |
| **Bug trouvé et corrigé pendant ce test** (`AcceptDevisDialog`) | — | Un essai de soumission sans signature effaçait ensuite le champ "Nom complet" (React réinitialise les champs non contrôlés d'un `<form action={...}>` après chaque cycle de l'action) — un client tapant son nom, oubliant de signer, puis signant, perdait son nom déjà saisi | — | ✅ Corrigé : champ nom passé en contrôlé (`useState`), reproduit puis re-testé après correctif — le nom persiste bien à travers un essai sans signature | 2026-07-29 |
| Mode clair Prospection (vérification) | Bascule en thème clair, parcours liste/Kanban/détail/formulaire/fil d'activité | ✅ Vérifié : composants déjà sur les tokens de design partagés (`PALETTE_BADGE_CLASSES`, `text-ink-muted`), badges de statut lisibles, aucun défaut trouvé — rien à corriger | — | — | 2026-07-29 |
| Visite guidée première connexion (`FirstLoginTour`) | `hasSeenTour: false` → démarre automatiquement, ordre des 7 étapes correct, ciblage visuel correct | ✅ Testé : démarre sur "Accueil", "Suivant" avance bien vers "À valider" avec le bon encadré | "Passer" à mi-parcours ; rechargement après | ✅ Testé : `hasSeenTour` passe à `true` en base, aucune réapparition après rechargement | 2026-07-29 |
| Visite guidée — exclusion du compte de démonstration public | Connexion via "Voir la démo" (`Client.isDemo`) | ✅ Testé : aucune visite affichée pour "Espace de démonstration", conforme (évite qu'un visiteur la marque "vue" pour tous les autres) | — | — | 2026-07-29 |

## Brouillon de mail manuel — bouton "Préparer le mail" (2026-07-30)

| Fonction | Cas passant | Résultat | Cas bloquant | Résultat | Dernière validation |
|---|---|---|---|---|---|
| Construction du lien (`buildDocumentMailDraft`) | Nom de fichier avec espaces, accents et tiret cadratin ("FACTURE 2026-014 — Aftermovie.pdf") | ✅ Testé en isolation (script autonome, sortie décodée via `URL`/`searchParams`) : destinataire, objet et corps corrects après décodage, sauts de ligne en `%0D%0A` (CRLF attendu par la RFC 6068), espaces en `%20` et **aucun `+` littéral** — c'est le défaut classique de `URLSearchParams`, neutralisé explicitement | — | — | 2026-07-30 |
| Construction du lien (`buildDeliverablesMailDraft`) | Tâche avec date d'évènement → objet "16/07/2026 - Aftermovie…", identique à celui de l'envoi Resend | ✅ Testé : objet et corps conformes, lien vers `/espace-client/livrables` | Tâche **sans** date d'évènement | ✅ Testé : objet réduit au seul titre ("Flyer septembre"), pas de tiret orphelin | 2026-07-30 |
| **Défaut trouvé et corrigé pendant ce test** (`quote`) | — | Un titre contenant déjà des guillemets ("Aftermovie « Nuit Blanche »") produisait un corps avec des guillemets imbriqués : « Aftermovie « Nuit Blanche » » | — | ✅ Corrigé : la valeur n'est encadrée que si elle ne contient pas déjà `«`, `»` ou `"` ; re-testé après correctif — rendu propre dans les deux cas (avec et sans guillemets d'origine) | 2026-07-30 |
| Rendu dans l'interface (`DocumentRow`) | Document avec email de facturation renseigné | ✅ Testé en navigateur (page de prévisualisation temporaire, supprimée depuis — l'admin est derrière un login) : "Préparer le mail" s'affiche à côté de "Envoyer le document", même style que les boutons voisins, retour à la ligne correct dans le conteneur `flex-wrap` ; `href` inspecté dans le DOM et conforme à la sortie attendue ; aucune erreur console | Document **sans** email de facturation (`billingEmail: null`) | ✅ Testé : le bouton n'apparaît pas du tout, seul le message d'attente "Ajoutez un email de facturation pour envoyer ce document" reste affiché — même garde que le bouton d'envoi Resend | 2026-07-30 |
| Non-marquage du statut d'envoi | — | ✅ Vérifié par relecture de code : le brouillon est un simple `<a href="mailto:">`, aucune Server Action, donc ni `Document.sentAt` ni `Task.deliverablesSentAt` ne bougent — voulu, puisqu'on ne peut pas constater que l'admin a réellement envoyé le mail depuis son client de messagerie | — | — | 2026-07-30 |
| Rendu dans l'interface (`SendDeliverablesButton`) | Fiche tâche avec email de facturation + au moins un livrable "final" | ⚠️ Non testé en navigateur : la fiche tâche est derrière le login admin et n'a pas pu être isolée aussi simplement que `DocumentRow` (dépendances de données trop nombreuses). Vérifié par typage (`tsc --noEmit`) et build de production complet, et le composant reprend exactement le même motif que `DocumentRow`, lui testé | Client sans email de facturation → `mailDraftHref` à `null` | ✅ Vérifié par relecture de code : le rendu est conditionné à `canSend` **et** à `mailDraftHref`, tous deux faux sans email de facturation | 2026-07-30 |

## Contacts, catégories de client et suppression de l'onglet Mail (2026-07-30)

> Vérifications menées en navigateur sur l'admin. L'admin étant derrière un
> login et aucun mot de passe n'ayant à être saisi, une **session admin de
> test** a été créée directement en base (ligne `Session`, jeton posé en
> cookie), avec un jeu de données couvrant les trois états d'accès. Session
> et données supprimées à la fin de la passe.

| Fonction | Cas passant | Résultat | Cas bloquant | Résultat | Dernière validation |
|---|---|---|---|---|---|
| Migration `20260730113943` | Ajout de `Client.categoryId`, nullabilité de `email`/`passwordHash`, ajout de `portalAccessEnabled` | ✅ Testé : migration appliquée, puis lecture de la base — les 2 comptes clients existants ont bien `portalAccessEnabled = true`, la liste `client_category` est créée avec ses 6 items | `ADD COLUMN ... DEFAULT false` seul | ✅ **Défaut trouvé avant application** : la migration générée par Prisma aurait mis tous les comptes existants à `false`, soit une coupure d'accès à l'espace client pour **tous** les clients en production. Un `UPDATE ... WHERE passwordHash IS NOT NULL` a été ajouté à la main avant d'appliquer, et le résultat vérifié en base | 2026-07-30 |
| Liste clients — catégories et compteurs | `/admin/clients` avec 4 clients (1 Club, 1 Marque, 2 non catégorisés) | ✅ Testé : badges colorés affichés, pastilles "Club 1", "Marque 1", "Non catégorisés 2", compteurs de contacts et de tâches corrects par ligne | — | — | 2026-07-30 |
| Liste clients — recherche sur les contacts | Recherche "Julie" (nom d'un contact, pas d'un client) | ✅ Testé : renvoie "1 client correspondant — Club Oxygène", le club dont Julie est la contact. Les compteurs des pastilles de catégorie restent globaux (1/1/2) et ne tombent pas à zéro, conformément à l'intention | — | — | 2026-07-30 |
| Page `/admin/contacts` | Affichage de tous les contacts, tous clients confondus | ✅ Testé : 5 contacts listés, groupés et triés par client, avec le bon badge d'état pour chacun, email et téléphone cliquables, lien vers la fiche client. Le contact sans email affiche "Pas d'email" au lieu d'un vide | — | — | 2026-07-30 |
| Ouverture d'accès (`toggleContactPortalAccess`) | Clic "Ouvrir l'accès" sur un contact sans accès | ✅ Testé : badge passé de "Contact seul" à "Invitation à envoyer", bouton devenu "Fermer l'accès", apparition de "Envoyer l'invitation", de la cloche de notifications et de "Réinitialiser le mot de passe" | Contact **sans email** | ✅ Testé : le bouton "Ouvrir l'accès" est rendu désactivé (grisé, non cliquable) avec une infobulle explicative — sans email il n'y a pas d'identifiant de connexion. Garde également présent côté serveur pour l'appel direct | 2026-07-30 |
| Bouton "Aperçu" (usurpation) | — | — | Contact à l'état "Invitation à envoyer" | ✅ Testé : le bouton n'apparaît pas (réservé à l'état "Espace client actif"), et `impersonateClient` refuse désormais explicitement via `canLogIn` | 2026-07-30 |
| Envoi d'invitation (`sendContactInvitation`) | Clic "Envoyer l'invitation" | ✅ Testé : email `password_reset` généré (visible dans les logs serveur, pas de `RESEND_API_KEY` en dev) avec un lien `/espace-client/reinitialiser-mot-de-passe/<jeton>` valide | — | — | 2026-07-30 |
| **Garde d'accès sur "mot de passe oublié"** | — | — | Contact dont l'accès vient d'être **fermé**, email soumis au formulaire public | ✅ Testé : la page renvoie bien le message générique habituel ("Si ce compte existe...") mais **aucun nouvel email n'est généré** — les logs ne contiennent que l'invitation précédente, jeton inchangé. Non imputable au rate limiting : c'était la première requête passant par `requestReset` pour cet email (le compteur n'est alimenté que là, seuil à 3) | 2026-07-30 |
| **Contre-épreuve du même garde** | Accès rouvert, même email resoumis au formulaire public | ✅ Testé : un **nouveau** jeton est généré (`EUBk78hv…`, distinct du précédent) avec le texte du formulaire public. Le test précédent démontre donc bien le garde, et pas une panne générale de l'envoi | — | — | 2026-07-30 |
| Notifications — restriction aux contacts avec accès | Vue consolidée `/admin/reglages` | ✅ Testé : seuls les contacts ayant un accès ouvert sont listés ; le contact "carnet d'adresses seul" et celui sans email n'y figurent plus. Règle portée par `notifiableEmails` (email + interrupteur + accès ouvert), seul point de vérité pour les 6 boucles d'envoi | — | — | 2026-07-30 |
| Suppression de l'onglet Mail | Bandeau admin | ✅ Testé : "Mail" a disparu de la navigation, "Contacts" apparaît entre "Clients" et "Prospection". `/admin/mails` n'existe plus dans le manifeste de build. `getUnreadThreadCount` supprimée avec elle — l'appel à l'API Gmail à chaque chargement de page admin a disparu | Module Gmail conservé | ✅ Vérifié : la carte de connexion Gmail est toujours fonctionnelle dans Réglages (compte affiché comme connecté), le bouton "Emails" par client et le composeur prospect sont intacts | 2026-07-30 |
| Édition d'un contact (`updateClientContact`) | Modification nom/email/téléphone/fonction | ⚠️ Formulaire affiché et pré-rempli correctement, mais l'enregistrement n'a pas été soumis pendant cette passe | Retrait de l'email d'un contact **ayant un accès** ; email déjà utilisé par un autre contact | ⚠️ Vérifié par relecture de code uniquement : les deux cas retournent une erreur explicite sans écrire en base. Non exercés en navigateur | 2026-07-30 |
| Création d'un contact (`createClientContact`, 3 modes) | — | ⚠️ Formulaire affiché avec ses 3 modes et le champ mot de passe conditionnel, mais aucune création soumise pendant cette passe | Mode "ouvrir" sans email ; mot de passe de moins de 8 caractères | ⚠️ Vérifié par relecture de code uniquement (`ContactCreateSchema.superRefine`), plus la contrainte `required`/`minLength` côté navigateur. Non exercés | 2026-07-30 |
| Typage, lint, build | Ensemble du projet | ✅ `tsc --noEmit` sans erreur, `eslint` sans erreur (2 avertissements préexistants sur `files.ts`), build de production réussi. Le passage de `email` en nullable a fait remonter **20 erreurs de typage** — autant d'endroits qui supposaient qu'un contact a forcément un email, tous traités un par un | — | — | 2026-07-30 |
| **Seed des catégories en production** (migration `20260730143000`) | Base vierge : la liste `client_category` et ses 6 items sont créés | ✅ **Défaut trouvé après le déploiement** : le seed (`prisma/seed.ts`) ne tourne pas au déploiement — le Procfile n'exécute que `prisma migrate deploy` — donc la production avait `Client.categoryId` sans aucune catégorie à choisir (sélecteur vide, pastilles de filtre absentes ; dégradation propre, mais fonctionnalité inutilisable). Corrigé par une migration dédiée, testée sur une base jetable créée pour l'occasion : les 26 migrations s'appliquent et les 6 catégories sont bien présentes avec les bons libellés, couleurs et ordre | Rejeu de la migration après personnalisation d'un libellé | ✅ Testé : libellé "Club" renommé en "Boîte de nuit" et couleur passée en cyan, migration rejouée — la personnalisation **survit** (`ON CONFLICT DO NOTHING`). C'est précisément ce que le seed complet aurait détruit : `seedDropdownList` fait un `update` du label/couleur de chaque item existant, donc le lancer à la main en production écraserait tous les renommages faits depuis `/admin/listes` | 2026-07-30 |
| Recherche globale — contacts | Recherche "Julie" dans la barre du bandeau | ✅ Testé : nouveau groupe "CONTACTS" affiché, résultat "Julie Renard — Club Oxygène · julie@club-oxygene.test" renvoyant vers la fiche du client. Réponse API vérifiée également en direct | — | — | 2026-07-30 |
| Déploiement en production | `git push scalingo main` | ✅ Effectué : build réussi, `prisma migrate deploy` appliqué (`20260730113943`), application redémarrée, site et page de connexion admin répondent en 200 | — | — | 2026-07-30 |
| Erreurs console | Parcours clients / contacts / fiche client / réglages | ✅ Aucune erreur console sur l'ensemble des pages visitées | — | — | 2026-07-30 |

## Réglages after-refonte : compteurs, liste clients, fiche client (2026-07-30)

| Fonction | Cas passant | Résultat | Cas bloquant | Résultat | Dernière validation |
|---|---|---|---|---|---|
| Pastille "Tâches" du bandeau | Doit afficher toutes les tâches sauf "Terminé" | ✅ Testé : pastille à **8**, identique au "Tâches en cours : 8" du tableau de bord (auparavant elle affichait "en retard + à valider", un chiffre qui ne correspondait à rien d'affiché ailleurs) | — | — | 2026-07-30 |
| **Compteur "en retard" du tableau de bord** | — | — | Signalé par le client : "une tâche en retard affichée en plus", piste évoquée = tâche de l'espace de démo | ✅ **Bug trouvé, hypothèse du client infirmée** : le client de démo était déjà correctement exclu. La cause réelle est une tâche **archivée** — le tableau de bord ne filtrait pas `archivedAt`, contrairement à la pastille du bandeau et à la liste des tâches. Reproduit en base (ancien filtre = 1, nouveau = 0), puis vérifié en navigateur avec la tâche archivée toujours présente : plus aucune ligne "en retard". Corrigé par un filtre partagé `ACTIVE_TASKS` appliqué aux 12 requêtes du tableau de bord, pour que les deux conventions ne puissent plus redivergér | 2026-07-30 |
| Liste clients allégée | Avatar rond + catégorie, sans compteurs | ✅ Testé : avatars ronds affichés (image pour le client qui en a une, initiales en repli sinon), badge de catégorie présent, compteurs de contacts/tâches disparus, tri réduit à "Date d'ajout" et "Alphabétique" | — | — | 2026-07-30 |
| Upload d'avatar (`updateClientAvatar`) | PNG 24×24 valide envoyé depuis la fiche client | ✅ Testé de bout en bout (injection via `DataTransfer`, pas de sélecteur natif dans cet outil) : fichier écrit dans `storage/client-avatars/`, `avatarStorageKey`/`MimeType`/`Backend` renseignés en base, image servie et affichée en rond dans la liste | Type non autorisé, dépassement de 5 Mo, contenu ne correspondant pas au type déclaré | ⚠️ Vérifié par relecture de code : mêmes gardes que les autres envois d'image du projet (`contentMatchesDeclaredType`, déjà éprouvé). Non exercés isolément cette fois | 2026-07-30 |
| Fiche client — mise en page | Bandeau collant, "Enregistrer" en haut à droite, deux colonnes | ✅ Testé à 1440px : identité à gauche (nom, catégorie, notes), facturation à droite (adresse, SIRET, TVA, email de facturation, Drive) ; le bouton reste visible en haut à droite au défilement et pilote bien le formulaire situé plus bas via l'attribut HTML `form` | Largeur < 1024px | ✅ Testé à 800px : les deux colonnes s'empilent proprement, aucun débordement horizontal | 2026-07-30 |
| Fiche client — contacts compacts | Ligne repliée (nom, fonction, badge, email, téléphone), dépliable au clic | ✅ Testé : le clic déplie le contact visé et lui seul, révélant le formulaire d'édition et les boutons d'accès ; les autres restent compacts | — | — | 2026-07-30 |
| **Création d'un contact en modale** | Modale `<dialog>` native, création puis fermeture automatique | ✅ Testé après correctif : contact "Léa Modale" créé avec `portalAccessEnabled = false` et sans email (mode "Aucun accès"), modale refermée seule, compteur passé de 4 à 5 et contact visible dans la liste | Soumission en mode "Aucun accès" (champ mot de passe absent du DOM) | ✅ **Bug trouvé et corrigé pendant ce test** : `password: z.string().optional()` refusait le `null` que renvoie `formData.get("password")` quand le champ n'est pas rendu — **toute** création de contact sans mot de passe échouait, avec le message incompréhensible "Invalid input: expected string, received null". Diagnostiqué par trace serveur temporaire (la FormData arrivait pourtant complète), corrigé en `z.string().nullish()`, puis re-testé | 2026-07-30 |
| Création d'une tâche en modale | Modale ouverte depuis "Créer une tâche" | ✅ Testé : tâche "Tâche créée depuis la modale" créée au statut "Nouveau" et rattachée au bon client | — | — | 2026-07-30 |
| Tâches de la fiche client | Même tableau que `/admin/taches` | ✅ Testé : mêmes colonnes (Évènement/Échéance/Client/Tâche/Statut), sélection multi-lignes, et liens de tri restant sur la fiche grâce au nouveau `basePath` (sans lui ils renvoyaient vers `/admin/taches`) | — | — | 2026-07-30 |
| Tâches terminées repliées | Section "Terminées (n)" fermée par défaut | ✅ Testé sur la fiche client : le dépliant affiche "Terminées 1", s'ouvre au clic et révèle le tableau des terminées. Bâti sur `<details>/<summary>` natifs, donc fonctionnel sans JavaScript | — | — | 2026-07-30 |
| Typage, lint, build | Ensemble du projet | ✅ `tsc --noEmit` sans erreur, `eslint` sans erreur (2 avertissements préexistants), build de production réussi | — | — | 2026-07-30 |

## Planning en heures, archivage client, rapport de rentabilité (2026-07-30)

> Jeu de test construit pour couvrir les quatre combinaisons du rapport :
> un client avec temps **et** facture, un avec du temps seul, un avec une
> facture seule, et un client archivé ayant les deux. Session admin créée en
> base ; données et session supprimées ensuite.

| Fonction | Cas passant | Résultat | Cas bloquant | Résultat | Dernière validation |
|---|---|---|---|---|---|
| Planning pondéré par le temps | Semaine avec des tâches estimées | ✅ Testé : S32 affiche **30 h** et passe en orange ("Chargée 25 h+"), là où l'ancien graphique n'aurait montré qu'un nombre de tâches. Légende et seuils exprimés en heures | Tâches **sans** temps estimé | ✅ Testé : S31 affiche 0 h avec une pastille "+5", et une note récapitule "7 tâches sans temps estimé sur la période, donc absentes de la hauteur des barres". Elles ne disparaissent pas silencieusement — c'était le risque principal de ce changement | 2026-07-30 |
| Archivage d'un client | Bouton "Archiver" depuis la fiche | ✅ Testé : le client sort de `/admin/clients` (4 clients au lieu de 5), une bascule "Archivés 1" apparaît, et sa fiche affiche le bandeau "Client archivé depuis le 30 juillet 2026" | Vérifier que rien n'est détruit | ✅ Testé : après un cycle archiver → désarchiver, la tâche, le document et la session de chronomètre du client sont toujours en base (1/1/1). C'est toute la différence avec `deleteClient`, qui supprime en cascade | 2026-07-30 |
| Archivage — périmètre du masquage | Vue "Archivés" | ✅ Testé : la vue dédiée liste bien le client archivé et lui seul | Finances et exports | ✅ Vérifié : le client archivé reste présent dans les Finances (300 € toujours comptés) et dans le rapport de rentabilité, avec un badge "archivé". Choix délibéré : archiver ne doit pas réécrire l'historique comptable ni amputer une sauvegarde | 2026-07-30 |
| Rapport Temps & rentabilité — cas nominal | Client avec 10 h suivies et 1 200 € facturés | ✅ Testé : **120,00 €/h** affiché, calcul exact | — | — | 2026-07-30 |
| Rapport — grandeurs manquantes | — | — | Client avec du temps mais aucune facture ; client facturé mais sans temps suivi | ✅ Testé, les deux affichent **"—"** et non un chiffre : un taux de 0 €/h ou un taux infini auraient été trompeurs. Infobulle distincte selon le cas ("Pas encore facturé" / "Temps non suivi") | 2026-07-30 |
| **Rapport — taux horaire global** | Total du pied de tableau | ✅ **Défaut trouvé et corrigé pendant ce test** : le total divisait d'abord le facturé total (4 400 €) par le temps total (16 h), soit **275 €/h** — un chiffre gonflé, puisque deux clients facturés n'avaient aucun temps suivi et apportaient du chiffre d'affaires sans apporter d'heures. C'était exactement l'erreur évitée ligne par ligne, réintroduite en pied de tableau. Corrigé pour n'agréger que les clients où les deux grandeurs sont suivies : **125,00 €/h** (1 500 € / 12 h), avec une note expliquant les lignes exclues | — | — | 2026-07-30 |
| Typage, lint, build, console | Ensemble du projet | ✅ `tsc --noEmit` sans erreur, `eslint` sans erreur (2 avertissements préexistants), build de production réussi, aucune erreur console sur les pages visitées | — | — | 2026-07-30 |
| Coquilles de rendu JSX | — | — | Espaces avalés autour d'une expression `{}` en fin de ligne | ✅ Deux occurrences trouvées à la relecture du rendu ("absentesde", "2026— masqué") et corrigées par un `{" "}` explicite, puis revérifiées dans le DOM | 2026-07-30 |

## Sauvegarde complète et alerte d'erreur (2026-07-30)

| Fonction | Cas passant | Résultat | Cas bloquant | Résultat | Dernière validation |
|---|---|---|---|---|---|
| Lien de retour d'une fiche tâche | Depuis `/admin/taches/[id]` | ✅ Testé : le lien affiche "Retour aux tâches" et pointe vers `/admin/taches` ; le nom du client reste présent en second lien vers sa fiche | Perte d'accès au client | ✅ Vérifié : c'était le **seul** lien vers le client sur cette page. Le remplacer sans le remettre à côté l'aurait rendu injoignable depuis la tâche | 2026-07-30 |
| Sauvegarde complète (`/api/exports/tout`) | Téléchargement de l'archive | ✅ Testé de bout en bout : archive produite en 0,07 s, contenant les 3 CSV de métadonnées **et** les fichiers réels rangés par client. Extraction vérifiée, et empreintes SHA-256 des fichiers extraits **identiques** aux fichiers sources (comparaison faite clé par clé, pas sur un seul fichier) | — | — | 2026-07-30 |
| **Sauvegarde — fichier référencé mais absent du stockage** | — | — | 5 documents pointant vers des fichiers inexistants sur disque | ✅ **Défaut grave trouvé et corrigé pendant ce test.** Première version : `readStream` ne rejette pas sur un fichier absent, il rend un flux qui émet l'erreur plus tard — `archiver` restait bloqué indéfiniment. Symptôme observé : **HTTP 200, 2 320 octets, puis plus rien pendant 60 s**. Une sauvegarde silencieusement tronquée qui inspire confiance, soit le pire comportement possible. Corrigé par une méthode `exists()` ajoutée aux deux adaptateurs de stockage (+ un `PassThrough` en filet pour une erreur survenant en cours de lecture). Après correctif : archive complète, et les 5 fichiers absents listés avec leur clé dans `RAPPORT-SAUVEGARDE.txt` | 2026-07-30 |
| Sauvegarde — noms de fichiers accentués | Dossiers clients contenant accents et tirets cadratins | ✅ Vérifié : le drapeau UTF-8 (bit 11) est bien positionné sur les entrées concernées, noms relus correctement à l'extraction. L'affichage `??` de `unzip` sur macOS est une limite de cet outil, pas de l'archive | Noms de fichiers en double | ✅ Vérifié par relecture de code (`uniquePath`) : deux fichiers de même nom chez le même client sont suffixés « (2) » plutôt qu'écrasés silencieusement par le lecteur ZIP | 2026-07-30 |
| Inventaire avant téléchargement | `/admin/exports` | ✅ Testé : nombre de fichiers et volume approximatif affichés avant le bouton, pour qu'une archive de plusieurs Go ne soit pas une surprise | Aucun fichier stocké | ✅ Vérifié par relecture de code : message dédié indiquant que l'archive ne contiendra que les CSV | 2026-07-30 |
| **Alerte email sur erreur serveur** | Page plantant en production | ✅ Testé en conditions réelles (build de production, `NODE_ENV=production`, page d'erreur temporaire) : email `server_error` généré avec la route, le contexte (`react-server-components`), le type et le message d'erreur, et la pile tronquée | Erreur répétée | ✅ Testé : **5 appels sur la même page en erreur → 1 seul email**. Sans cette déduplication, une page cassée visitée en boucle rendrait la boîte mail inutilisable | 2026-07-30 |
| Alerte — déduplication trop large ? | Deux erreurs **distinctes** (routes et messages différents), 2 appels chacune | ✅ Testé : **2 emails**, un par erreur. La déduplication regroupe bien les répétitions sans masquer un second incident | Échec de l'envoi de l'alerte | ✅ Vérifié par relecture de code : tout est encapsulé et un drapeau `sending` empêche la récursion si l'alerte plante elle-même. Une alerte ne doit jamais aggraver ni masquer l'incident qu'elle signale | 2026-07-30 |
| Typage, lint, build | Ensemble du projet | ✅ `tsc --noEmit` sans erreur, `eslint` sans erreur (2 avertissements préexistants), build de production réussi | — | — | 2026-07-30 |

## Passe de nettoyage du code (2026-07-30)

| Fonction | Cas passant | Résultat | Cas bloquant | Résultat | Dernière validation |
|---|---|---|---|---|---|
| Suppression du code mort | Après retrait de `zip.ts`, `movePillar`, `searchThreadsAcrossClients` + ses types, `ColorSwatch` | ✅ Testé : `tsc --noEmit` sans erreur, build de production réussi, et les **15 pages admin** répondent en 200 (tableau de bord, clients, contacts, tâches, planning, finances, exports, portfolio, documents, notes, prospection, listes, réglages, audit, accueil public) | Suppression d'un élément encore utilisé | ✅ Chaque signalement de `knip` a été vérifié à la main avant suppression. **3 faux positifs écartés sans y toucher** : `public/sw.js` (référencé par chaîne dans `pwa-register.tsx`), `@prisma/client` (requis par le client généré), et 6 types référencés par des interfaces exportées — les dé-exporter aurait été une régression, pas un nettoyage | 2026-07-30 |
| Effet de bord du nettoyage | — | — | Import devenu orphelin après suppression de `ColorSwatch` | ✅ Détecté par le lint immédiatement après (`PALETTE_SWATCH_CLASSES` inutilisé dans `color-select.tsx`) et retiré ; la constante reste utilisée par deux autres composants, donc conservée dans `dropdown-lists.ts` | 2026-07-30 |
| Fusion des formateurs | `formatFileSize` et `formatHoursFromMinutes` partagés | ✅ Testé en navigateur : l'inventaire de sauvegarde affiche « environ 33,9 Ko » (virgule française, cohérente avec le reste de l'app, alors que l'ancien `formatBytes` utilisait un point), et le planning affiche toujours ses seuils « 25 h » / « 40 h » et sa note sur les tâches sans estimation | — | — | 2026-07-30 |
| Retrait des dépendances | `pg`, `@types/pg`, `@types/bcryptjs` désinstallés | ✅ Testé : build réussi et sauvegarde complète retéléchargée (HTTP 200, archive valide, `testzip()` OK) — `@prisma/adapter-pg` embarque son propre `pg`, et `bcryptjs` fournit ses propres types | — | — | 2026-07-30 |
| **Bundle Edge** | — | — | `instrumentation.ts` entraînait Prisma dans le bundle Edge | ✅ **Défaut trouvé pendant cette passe, déjà présent en production.** Le build affichait "Ecmascript file had an error" (`node:url` non supporté en Edge) **puis concluait "Compiled successfully"** — non détecté la session précédente parce que la vérification filtrait uniquement la ligne de conclusion. Vérifié en rejouant le build sur le commit déployé `ff1a6f1` : le défaut y est bien présent. Corrigé par un garde `NEXT_RUNTIME !== "nodejs"` ; build désormais sans aucune ligne d'erreur | 2026-07-30 |
| Lint | Ensemble du projet | ✅ **Zéro avertissement pour la première fois.** Les 2 avertissements persistants portaient sur des paramètres de Server Action délibérément inutilisés, déjà préfixés d'un `_` par convention : la règle a été configurée pour respecter cette convention plutôt que de modifier le code | — | — | 2026-07-30 |

## Ergonomie : filtres repliés, document en modale, durée estimée, notes, liens (2026-07-31)

| Fonction | Cas passant | Résultat | Cas bloquant | Résultat | Dernière validation |
|---|---|---|---|---|---|
| URLs cliquables (`LinkifiedText`) | Description de tâche contenant `https://www.pinterest.fr/board/affiches`, `www.exemple.fr` entre parenthèses, et de la ponctuation finale | ✅ Testé en navigateur sur l'espace de démo (`/espace-client/a-valider`), `href` relus dans le DOM : les deux adresses sont liées, `www.exemple.fr` est préfixé en `https://`, `rel="noopener noreferrer"` et `target="_blank"` présents sur les deux. La **parenthèse fermante et le point final restent hors du lien** (règle de ponctuation), et `(voir aussi` n'est pas absorbé | Saisie hostile dans une description | ✅ Testé avec `javascript:alert(1) et <img src=x onerror=alert(2)> et <b>gras</b> puis https://ok.fr` : `javascript:` **n'est pas transformé en lien** (le motif ne reconnaît que `http(s)://` et `www.`, c'est une garantie du motif, pas un filtre a posteriori), les balises ressortent échappées (`&lt;img…&gt;`), et le DOM contient **0 `<img>` et 0 `<b>`** — seul `https://ok.fr` est devenu un lien. Aucun `dangerouslySetInnerHTML` n'est utilisé | 2026-07-31 |
| Durée estimée à la création | Champ "Temps estimé (minutes)" sur `/admin/taches/nouveau` et la modale de la fiche client | ⚠️ Non observé en navigateur (voir "Points restant ouverts") — build de production, `tsc --noEmit` et lint passent. Le champ réutilise `parseEstimatedMinutes`, déjà éprouvé par l'édition de tâche depuis le 2026-07-30 | Valeur négative ou non entière | ⚠️ Hérité : même fonction de validation que l'édition, qui refuse avec "Le temps estimé doit être un nombre de minutes positif." Non re-testé isolément | 2026-07-31 |
| Étanchéité du champ côté client | — | — | Un client ne doit pas pouvoir fixer la durée estimée | ✅ Vérifié par lecture du code : le champ est derrière la prop `allowEstimate`, absente de `/espace-client/nouvelle-demande`, et `createTaskByClient` **n'appelle pas** `parseEstimatedMinutes` — un champ forgé dans la requête serait donc ignoré, pas seulement masqué à l'écran | 2026-07-31 |
| Barre d'outils des notes | Note plus longue que la hauteur visible | ⚠️ Non observé en navigateur (voir "Points restant ouverts") — correction ciblée : `sticky top-0 z-10` + fond opaque `bg-surface-elevated` sur la barre, qui vit dans le conteneur défilant de l'éditeur | Barre transparente laissant défiler le texte dessous | ✅ Prévenu par construction : le fond opaque est posé en même temps que `sticky`, précisément parce qu'un `sticky` sans fond laisse le texte défiler visiblement à travers | 2026-07-31 |
| Ajout de document en modale | Bouton "Ajouter un document" sur `/admin/documents` | ⚠️ Non observé en navigateur (voir "Points restant ouverts") — reprend `NewTaskButton` à l'identique : `Modal` bâtie sur `<dialog showModal()>` natif, fermeture par Échap / clic sur le fond / bouton, et `onSuccess` refermant après envoi | Modale restant ouverte après un envoi en erreur | ✅ Par construction : `onSuccess` n'est appelé que si `!state?.error`, même condition que le reset du formulaire, déjà éprouvée par `TaskForm` | 2026-07-31 |
| Filtres et tris repliés (`FilterMenu`) | Tâches, Clients, Documents, Contacts, Prospection, Audit | ⚠️ Non observé en navigateur (voir "Points restant ouverts") — build, `tsc` et lint passent sur les 6 pages | Filtre actif masqué par le repli | ✅ Traité dès la conception : `activeCount` affiche une pastille avec le nombre de filtres appliqués, sur chacune des 6 pages. Sans elle, une liste filtrée aurait pu passer pour la liste complète — c'est le risque principal introduit par ce changement | 2026-07-31 |
| Dépendance au JavaScript | Ouverture/fermeture du menu de filtres | ✅ Vérifié par construction : `FilterMenu` est un `<details>/<summary>` natif dans un Server Component, sans état React ni gestionnaire d'évènement — cohérent avec le parti pris déjà en place sur ces pages (l'état vit dans l'URL, voir `ClientFilterBar`) | Menu restant ouvert après application d'un filtre | ✅ Par construction : la soumission provoque une navigation, donc un `<details>` neuf et refermé | 2026-07-31 |

## Palette de couleurs des listes déroulantes, 8 -> 24 teintes (2026-07-31)

| Fonction | Cas passant | Résultat | Cas bloquant | Résultat | Dernière validation |
|---|---|---|---|---|---|
| Émission des classes Tailwind | Les 24 teintes doivent exister dans le CSS de production | ✅ **Testé sur le CSS compilé** (`.next/static/chunks/*.css`, 74,6 Ko), pas seulement supposé : les 16 classes sondées sont présentes (`bg-fuchsia-500/15`, `text-yellow-700`, `bg-rose-800`, `bg-amber-800`, `bg-emerald-800`, `bg-blue-800`, `text-stone-700`, `bg-lime-500`, `text-indigo-700`, `bg-sky-500`, `text-pink-700`, `bg-teal-500`, `text-green-700`, `bg-gray-500`, `text-purple-700`, `text-red-700`), ainsi que les variantes sombres (`dark:text-fuchsia-300`, `-yellow-300`, `-stone-300`, `-lime-300`, `-indigo-300`) | Classe absente du bundle | ✅ C'est **le risque principal de ce changement** et la raison de la vérification ci-contre : Tailwind ne génère que les classes qu'il trouve écrites en toutes lettres à la compilation. Toutes les classes des 24 teintes sont littérales dans `dropdown-lists.ts` ; aucune n'est construite à l'exécution. Un badge dont la classe manquerait s'afficherait sans couleur, silencieusement — jamais une erreur | 2026-07-31 |
| Cohérence des 4 tables | `PALETTE_COLORS`, `PALETTE_LABELS`, `PALETTE_BADGE_CLASSES`, `PALETTE_SWATCH_CLASSES` et `PDF_STATUS_COLORS` | ✅ Testé par script sur les modules réels : 24 couleurs, **0 libellé manquant, 0 badge manquant, 0 pastille manquante, 0 entrée PDF manquante, 0 libellé français en double** | Teinte présente à l'écran mais absente du PDF | ✅ Vérifié : les 24 clés existent dans `PDF_STATUS_COLORS`. Les appelants retombent sur `slate`, donc un oubli n'aurait pas cassé l'export mais aurait affiché **discrètement la mauvaise couleur** — d'où le contrôle explicite plutôt que la confiance au repli | 2026-07-31 |
| Compatibilité des données existantes | Les couleurs déjà enregistrées restent valides | ✅ Testé sur la base de développement réelle : les 8 valeurs en usage (`amber`, `blue`, `cyan`, `emerald`, `orange`, `rose`, `slate`, `violet`) sont toutes conservées à l'identique dans la nouvelle palette. **Aucune migration nécessaire**, confirmé sur les données et non déduit du code | Valeur en base absente de la palette | ✅ `ColorSelect` retombe sur "slate" plutôt que d'afficher une pastille vide, et `z.enum(PALETTE_COLORS)` refuse toute valeur hors palette à l'enregistrement — la liste fermée reste appliquée côté serveur, pas seulement dans l'interface | 2026-07-31 |
| Sélecteur à pastilles | Bouton pastille + nom français, grille de 24 | ⚠️ Non observé en navigateur (voir "Points restant ouverts") : `/admin/listes` est derrière la connexion admin. `tsc --noEmit`, lint et build de production passent | Perte du contrat de formulaire | ✅ Vérifié par lecture du code : la valeur part toujours via un `<input type="hidden" name="color">`, donc `formData.get("color")` côté Server Action est inchangé — le passage d'un `<select>` natif à un composant à état ne modifie pas l'interface serveur | 2026-07-31 |

## Statut de tâche "Bloqué" (2026-07-31)

| Fonction | Cas passant | Résultat | Cas bloquant | Résultat | Dernière validation |
|---|---|---|---|---|---|
| Migration de données | Insertion de "Bloqué" entre "Non commencé" et "En cours" | ✅ **Testée sur la base réelle**, avant/après relevés : l'ordre passe de 7 à 8 statuts et devient Nouveau(0), Non commencé(1), **Bloqué(2)**, En cours(3), À valider(4), BAT validé(5), À modifier(6), Terminé(7) — `locked = true` sur les 8, comme les autres | Migration rejouée | ✅ **Testé pour de vrai, pas déduit** : le fichier a été réappliqué deux fois de plus à la main après le `migrate deploy`. Aucun changement — pas de second décalage, pas de trou dans l'ordre, pas de doublon. Le garde `NOT EXISTS ... 'bloque'` sur le `UPDATE` et le `ON CONFLICT DO NOTHING` sur l'`INSERT` tiennent | 2026-07-31 |
| Ordre relatif préservé | Décalage des statuts suivants | ✅ Le décalage est relatif (`sortOrder + 1` à partir de la position réelle de "En cours") et non un ordre réécrit en dur : un réordonnancement manuel fait depuis /admin/listes survivrait à la migration. C'est la raison pour laquelle le seed complet n'est pas utilisé ici — `seedDropdownList` écraserait label, couleur et ordre de chaque statut existant | Statut absent en production | ✅ Traité à la racine : modifier `TASK_STATUS_SEED` seul n'aurait **rien changé en production**, le seed ne tournant pas au déploiement. D'où la migration, qui part avec le `postdeploy` du Procfile. Le commentaire au-dessus de `TASK_STATUS_SEED` le rappelle pour le prochain ajout | 2026-07-31 |
| Timeline de l'espace client | Repli des 8 statuts sur 4 étapes | ✅ Testé par script sur `taskProgressStates`, les 8 statuts + un slug inconnu : "Bloqué" donne `current / upcoming / upcoming / upcoming`, identique à "Non commencé" — cohérent avec sa place avant "En cours". Aucun statut ne produit de timeline incohérente | Slug inconnu en base | ✅ Testé : un slug non reconnu retombe sur la première étape (`default: return -1`) au lieu de produire une timeline vide — le garde existait déjà, il reste valide avec 8 statuts | 2026-07-31 |
| Guide client PDF | Section décrivant la progression | ✅ Vérifié : le guide décrit les 4 étapes clientes (Nouveau, En cours, À valider, Terminé), inchangées — aucune mise à jour nécessaire puisque "Bloqué" se replie sur "Nouveau" | — | — | 2026-07-31 |

## Largeur des conteneurs sur grands écrans (2026-07-31)

| Fonction | Cas passant | Résultat | Cas bloquant | Résultat | Dernière validation |
|---|---|---|---|---|---|
| Élargissement au-delà de 1536 px | Espace client sur un écran de 1920 px | ✅ **Mesuré en navigateur**, pas estimé : contenu à 1600 px au lieu de 1280, marges ramenées de 320 à **160 px par côté**. En-tête et contenu restent alignés (1600 px tous les deux) — un décalage entre les deux aurait été le défaut le plus visible | Régression sur les écrans plus petits | ✅ Mesuré à 1440 px : `max-width` reste **1280 px**, strictement l'ancien comportement (le seuil `2xl` est à 1536 px). Mesuré à 375 px : pleine largeur, et surtout **aucun débordement horizontal** (`scrollWidth <= innerWidth`) | 2026-07-31 |
| Émission de la classe | `2xl:max-w-[100rem]` dans le CSS de production | ✅ Vérifié dans le CSS compilé : `@media (min-width:96rem){.2xl\:max-w-\[100rem\]{max-width:100rem}}` — la règle existe bien et est bien enfermée dans la requête média. Même contrôle que pour la palette : une classe Tailwind absente du bundle échouerait silencieusement | — | — | 2026-07-31 |
| **Vérification en production** | Espace de démo public sur www.mikkovisuel.fr, après déploiement | ✅ **Mesuré sur le site en ligne**, pas seulement en local : contenu à 1600 px pour un viewport de 1920, aucun débordement horizontal, et le statut **"Bloqué" présent au bon rang** dans les filtres (Tous / Nouveau / Non commencé / Bloqué / En cours / À valider / BAT validé / À modifier / Terminé). Confirme du même coup que la migration de données a bien pris sur la base de production | Espace de démo absent en production | ✅ Écarté par le test : le bouton "Voir l'espace client de démo" ouvre bien la session sur la production. Le premier clic n'avait rien produit — limite connue de l'outil d'automatisation sur les Server Actions, tranchée en déclenchant `element.click()` en JavaScript, et non un défaut de l'application | 2026-07-31 |
| Périmètre | Admin + espace client uniquement | ✅ 28 occurrences sur 27 fichiers, tous sous `src/app/admin`, `src/components/admin`, `src/app/espace-client`, `src/components/client`. Le site vitrine (`SiteHeader`, `SiteFooter`, hero, portfolio) est **volontairement exclu** — vérifié qu'aucun de ses fichiers n'est modifié | — | — | 2026-07-31 |

## Roue des réglages, refonte des réglages, enrichissement des notes (2026-07-31)

| Fonction | Cas passant | Résultat | Cas bloquant | Résultat | Dernière validation |
|---|---|---|---|---|---|
| Extensions TipTap | `text-style`, `color`, `highlight` chargées avec l'existant | ✅ **Testé hors navigateur** plutôt que supposé : le schéma complet de l'éditeur a été construit avec `getSchema`, toutes extensions réunies. Marques obtenues : `link, textStyle, bold, code, italic, strike, underline, highlight` ; `highlight` porte bien l'attribut `color` (mode multicolore actif) ; le nœud `heading` est présent | Conflit de schéma entre extensions | ✅ C'est le mode d'échec réel quand on ajoute des extensions à un éditeur existant (marque déclarée deux fois, nœud écrasé), et il ne se voit ni au `tsc` ni au build — d'où la construction explicite du schéma. Aucun conflit : les noms internes (`textStyle`, `color`, `highlight`) correspondent exactement à ceux interrogés par la barre d'outils | 2026-07-31 |
| Styles des notes | `h1`, `h3` et `mark` dans le CSS de production | ✅ Vérifié dans le CSS compilé : les règles `note-prose h1`, `note-prose h3`, `note-prose mark` et le `color-mix` y sont | Niveaux de titre non stylés | ✅ Défaut réel évité : le CSS ne stylait **que `h2`**. Ajouter le sélecteur de taille sans toucher au CSS aurait affiché `h1` et `h3` à la taille par défaut du navigateur, hors charte | 2026-07-31 |
| Lisibilité du surlignage | Les deux thèmes | ✅ Traité à la conception : `color: inherit` sur `mark` neutralise la règle par défaut du navigateur (fond jaune, texte noir), illisible en thème sombre. Teintes à 40 % d'opacité — calcul de composition fait sur les deux fonds (`#f7f6f3` et `#0b0b0d`) avant de figer la liste | Couleur libre produisant du texte illisible | ✅ Écarté par construction : couleurs et surlignages sont des listes fermées de tons moyens, choisies pour tenir sur les deux fonds. Même arbitrage que pour la palette des listes déroulantes | 2026-07-31 |
| Navigation admin | 13 onglets -> 10, les 3 autres sous la roue | ⚠️ Non observé en navigateur (voir "Points restant ouverts") — `tsc`, lint et build passent. Les trois destinations sont inchangées, seuls leurs points d'entrée bougent | Écrans devenus introuvables | ✅ Traité : ils apparaissent à deux endroits, le menu de la roue **et** des cartes en tête de `/admin/reglages`. Le risque d'un déplacement en menu est qu'un écran disparaisse de l'usage sans que personne ne le remarque | 2026-07-31 |
| Liens dans les notes | Adresse tapée dans une note | ✅ Configuration relue et testée : `autolink` actif, `target="_blank"`, `rel="noopener noreferrer nofollow"`, et les attributs `href, target, rel, class, title` bien enregistrés sur la marque `link` du schéma. `defaultProtocol` corrigé de `http` à `https` | **Liens invisibles** | ✅ **Défaut réel trouvé en vérifiant, pas supposé** : aucune règle CSS ne visait `.note-prose a`, et le reset Tailwind remet `color: inherit` / `text-decoration: inherit` sur les `<a>` — les liens étaient donc bien créés et cliquables mais **indiscernables du texte courant**. Règle dédiée ajoutée, présence confirmée dans le CSS compilé (`note-prose a`, `.note-link`, `text-underline-offset`) | 2026-07-31 |
| Protocoles dangereux dans un lien de note | — | — | `javascript:` ou `data:` saisis comme adresse | ✅ **Testé sur `isAllowedUri` de l'extension**, et non déduit de la documentation : `javascript:alert(1)`, `JaVaScRiPt:alert(1)` (casse mélangée) et `data:text/html,x` renvoient tous `null`, donc aucun lien n'est créé ; `https:`, `http:` et `mailto:` passent. Aucun filtre maison n'a été ajouté — il aurait fait doublon avec celui de la bibliothèque | 2026-07-31 |
| Refonte des réglages | Deux colonnes en cartes à partir de `lg` | ⚠️ Non observé en navigateur (voir "Points restant ouverts") — aucune requête ni logique métier modifiée, la refonte est purement présentationnelle | — | — | 2026-07-31 |

## Grand lot d'améliorations : Clients, fiche client, Tâches, Documents, Notes, Finances (2026-07-31)

| Fonction | Cas passant | Résultat | Cas bloquant | Résultat | Dernière validation |
|---|---|---|---|---|---|
| Tri alphabétique par défaut (Clients) | Aucun paramètre d'URL | ✅ Vérifié dans le code : `sortField` par défaut "nom", `sortDir` par défaut "asc" quand `tri` est absent — corrige le piège identifié en cours de route (un défaut "asc" figé aurait affiché Z→A pour "nom" mais changé le sens historique de "date_ajout") | `dir` explicite dans l'URL | ✅ Reste prioritaire sur le défaut dépendant du champ — testé par lecture du ternaire, aucune régression sur un lien de tri déjà existant | 2026-07-31 |
| Confirmation "Enregistré" généralisée | 4 formulaires corrigés (listes déroulantes, pilier, image d'accueil, contenu d'accueil) | ✅ Chaque action retourne désormais `{ success: true }`, chaque composant affiche l'icône + le texte, sur le modèle exact de `ContactEditForm` déjà correct | Bouton "Enregistrer" hors de son `<form>` (fiche client) | ✅ **Cause racine identifiée et corrigée**, pas contournée : `useFormStatus` ne suit que le `<form>` ancêtre réel dans l'arbre React, pas une association `form=` HTML. `ClientInfoForm` fusionne bandeau et formulaire autour d'un seul `useActionState`, qui donne un `pending`/`success` réels | 2026-07-31 |
| `color-scheme` des contrôles natifs | Case à cocher en thème sombre | ✅ **Défaut réel trouvé et corrigé à la racine** : `accent-color` ne teinte que l'état coché : sans `color-scheme: dark` sur `.dark`, le contour/fond restait le rendu clair du navigateur. Corrigé une fois, globalement (`:root`/`.dark`), et non par correctif local sur la case de sélection des tâches | Autres contrôles natifs (`<input type="date">`...) | ✅ Bénéficient du même correctif — c'était la même cause pour tous, pas spécifique aux checkbox de sélection de tâches |
| Promotion BAT -> livrable final | Validation par le client, par l'admin, ou changement de statut direct (menu/Kanban) | ✅ `promoteBatDeliverablesToFinal` appelée depuis les 3 chemins vers "BAT validé" (`validateTask`, `validateTaskByAdmin`, `setTaskStatus`) — vérifié par lecture du code aux 3 points d'appel, pas supposé pour les deux non testés en navigateur | Tâche sans aucun BAT en attente | ✅ `updateMany` sur `kind: "bat"` : aucune ligne à mettre à jour, aucune erreur, comportement neutre |
| Limite de taille des livrables | Fichier de 50 Mo | ✅ **Vérifié et non modifié** : `MAX_DELIVERABLE_SIZE` est déjà à 500 Mo, largement au-dessus des 50 Mo demandés. Confirmé en lisant `src/lib/actions/files.ts` plutôt que supposé | Fichier au-delà de 500 Mo | ⚠️ Hérité, comportement inchangé (message d'erreur existant, non re-testé) |
| Facture mensuelle : rattachement au mois convenu | Facture taguée juillet 2026, chargée en août | ✅ **Testé sur la base réelle** (créée puis supprimée) : le filtre "Juillet 2026" la retrouve par `invoiceYear`/`invoiceMonth`, une facture ordinaire chargée en juillet est retrouvée par `uploadedAt` — les deux logiques cohabitent sans se marcher dessus | Le filtre "Août 2026" ne doit retrouver ni l'une ni l'autre | ✅ Testé : 0 résultat, confirmé qu'aucune des deux ne fuit vers le mauvais mois |
| `CompanyDocument` / `PaymentRecord` | Création, changement de statut, suppression | ✅ **Testés en base réelle**, cycle complet : création d'un `CompanyDocument` (catégorie "societe") puis suppression ; création d'un `PaymentRecord` lié à un vrai client, passage à "paid" avec `paidAt` renseigné, puis suppression. Aucune erreur, données nettoyées après coup | Catégorie invalide (CompanyDocument) | ✅ `uploadCompanyDocument` refuse toute valeur hors de `COMPANY_DOCUMENT_CATEGORY` — vérifié par lecture du code |
| Export PDF d'une note | Note avec titres, gras, lien, liste, checklist, citation, image | ✅ **Testé de bout en bout, pas seulement le composant isolé** : contenu généré via les mêmes extensions que l'éditeur (`generateHTML`), reparsé (`generateJSON`), rendu en PDF réel (`renderToBuffer`) — PDF valide obtenu (en-tête `%PDF-`, 6177 octets), `/Image` présent dans les objets PDF confirmant l'image intégrée | Lien dans une note exportée | ✅ **Défaut trouvé et corrigé pendant la vérification** : le premier essai ne produisait qu'un texte souligné, pas un vrai lien cliquable. Remplacé `<Text>` par `<Link>` (composant dédié de react-pdf) ; PDF re-généré et confirmé : `/Annots`, `/URI` et l'URL elle-même présents dans les octets du fichier — annotation cliquable réelle, pas cosmétique |
| Round-trip HTML <-> JSON des notes | Contenu avec `taskList`/`image` réels (produits par les mêmes extensions que l'éditeur) | ✅ Testé explicitement après un premier essai trompeur : une tentative avec du HTML **écrit à la main** avait mal reparsé la checklist (structure légèrement différente de celle que l'éditeur produit réellement). Reproduit avec du HTML **généré par les extensions elles-mêmes** (`generateHTML` puis `generateJSON`) : round-trip correct, les types de nœuds reviennent identiques | HTML non produit par cet éditeur | — Non applicable : le contenu d'une note vient toujours du même éditeur interne, jamais d'une source externe |
| Sélecteur d'affectation combiné (client/prospect) | Note affectée à un client, à un prospect, ou à aucun des deux | ✅ Vérifié par lecture du code : `encodeAssignment`/`decodeAssignment` couvrent les 3 cas, `updateNote` efface systématiquement l'autre champ à chaque changement | Affectation simultanée client + prospect | ✅ Impossible par construction : un seul `<select>`, une seule valeur, jamais les deux champs envoyés à la fois |

## Split Contact/ClientContact — authentification, sessions, notifications (2026-07-31)

Chantier le plus sensible de la session (touche l'authentification et les sessions). Vérifié à trois niveaux : `tsc`/lint/build sur l'ensemble du code (~25 fichiers touchés), scripts de test directs contre la base de données réelle (schéma, contraintes, logique de connexion), et navigation réelle en local sur l'espace de démonstration public (le seul accessible sans identifiants admin).

| Fonction | Cas passant | Résultat | Cas bloquant | Résultat | Dernière validation |
|---|---|---|---|---|---|
| Migration de données | 2 lignes `ClientUser` réelles → `Contact` + `ClientContact` | ✅ **Testée sur la base réelle**, pas seulement lue : jointure `ClientContact ⋈ Contact` après migration identique aux données `ClientUser` d'origine (mêmes id, name, email, portalAccessEnabled). Sauvegarde `pg_dump` prise avant, au cas où | Perte des références croisées non-FK (Task.createdById, etc.) | ✅ Le choix de conception (ClientContact reprend l'id de l'ancien ClientUser) a été vérifié explicitement : ces colonnes n'ont **pas** été touchées par la migration, donc restent valides par construction — confirmé en relisant chaque table concernée listée dans le commentaire de la migration |
| Connexion multi-client (même email, deux clients, mots de passe indépendants) | Contact rattaché à Client A et Client B avec deux mots de passe différents | ✅ **Testé avec de vraies données temporaires** (créées puis supprimées) : la connexion avec le mot de passe A ouvre la session sur Client A, avec le mot de passe B sur Client B, un mauvais mot de passe est refusé dans les deux cas | Fermer l'accès sur un seul client | ✅ Testé : après fermeture de l'accès A, la connexion A est refusée mais la connexion B fonctionne toujours — l'indépendance "par client" est réelle, pas juste déclarative |
| Contrainte d'unicité du rattachement | — | — | Rattacher deux fois le même contact au même client | ✅ Testé : la contrainte `@@unique([clientId, contactId])` rejette le doublon ; `createClientContactCore` vérifie aussi ce cas en amont pour renvoyer un message clair plutôt qu'une erreur Prisma brute |
| Identité partagée | Modifier le nom depuis le rattachement à un client | ✅ Testé : le changement est visible immédiatement depuis le rattachement à un **autre** client — comportement voulu et documenté, pas une fuite de données |
| Suppression d'un rattachement | Retirer un contact d'un client qui en a plusieurs | ✅ Testé : le `Contact` partagé et l'autre `ClientContact` restent intacts après suppression d'un seul rattachement — `deleteClientUser` ne supprime que le lien, jamais l'identité partagée |
| Session réelle sur données migrées | Espace de démonstration public (`Client.isDemo`), les deux comptes réels issus de la migration | ✅ **Testé en navigateur, pas seulement en script** : connexion via le bouton public, `/espace-client` (tableau de bord), `/espace-client/compte` et `/espace-client/administratif` s'affichent sans erreur console, avec les bonnes données (nom, tâches, échéances) |
| Conversion prospect -> client, email déjà connu | Prospect dont l'email correspond à un `Contact` existant | ✅ Vérifié par lecture du code : rattache désormais le contact existant au nouveau client au lieu de refuser silencieusement (ancien comportement "email-taken") — non testé en navigateur (flux admin) |

## Moteur de capacité — planning de charge, alerte à l'échéance (2026-07-31)

"Le moteur d'abord" retenu par le client (l'alternative "tout d'un bloc" incluait en plus la tendance semaine par semaine et le tableau de bord détaillé, tous deux explicitement reportés — voir cahier des charges). Logique de calcul testée directement contre la base de données réelle (création/vérification/suppression de données temporaires), `tsc`/lint/build vérifiés sur l'ensemble ; rendu non observé en navigateur (page derrière la connexion admin).

| Fonction | Cas passant | Résultat | Cas bloquant | Résultat | Dernière validation |
|---|---|---|---|---|---|
| Saisie et somme de la capacité hebdomadaire | 7 jours saisis à 7 h chacun | ✅ **Testé sur la base réelle** : 7 lignes `WorkCapacityDay` créées, comptage de couverture = 7, somme = 2940 min (49 h), conformes au calcul attendu | Jour de capacité jamais saisi | ✅ Testé : un jour supprimé fait retomber la couverture de 7 à 6 — absent de la somme plutôt que compté comme 0 h, pour ne pas fausser le calcul |
| Jour à capacité explicitement nulle (férié, absence) | Jour mis à 0 h volontairement | ✅ Testé : la ligne reste en base avec `availableMinutes = 0`, distincte d'un jour non saisi — la couverture reste à 7, pas 6, ce qui permet de distinguer "0 h saisie" de "pas encore renseigné" | — | — |
| Niveau d'alerte de capacité | Capacité 2520 min, charge engagée 1000 min | ✅ Testé : `capacityAlertLevel` renvoie "ok" | Capacité 2520 min, charge engagée 3000 min (dépassement) | ✅ Testé : renvoie "overload" — et le cas intermédiaire (marge à exactement 20 % de la capacité, 2100 min engagées) renvoie bien "warning", confirmant le seuil de 20 % demandé |
| Alerte sur le champ Échéance de la fiche tâche | Échéance saisie avec de la capacité disponible | (non exercé en navigateur — page admin) | Échéance saisie sans aucune capacité renseignée sur la période | Vérifié par lecture de code : `coverageDays > 0` est requis avant d'afficher toute alerte — une capacité absente n'est jamais interprétée comme une surcharge silencieuse |
| Charge non répartie | Tâches actives sans date d'évènement | Vérifié par lecture de code : la page Planning interroge désormais aussi `eventDate: null` (exclues du graphique hebdomadaire, qui ne lit que les tâches datées) | Tâche non répartie déjà **Terminée** | Vérifié par lecture de code : exclue par le filtre `status.slug !== TERMINE`, comme le calcul de charge engagée du moteur |

## Désalignement des colonnes sur /admin/contacts (2026-07-31)

Signalé par le client via une capture d'écran de production. Page inaccessible sans mot de passe admin — vérifié via une reproduction HTML isolée (mêmes classes Tailwind, mêmes largeurs de contenu réelles issues de la capture), pas dans l'admin lui-même.

| Fonction | Cas passant | Résultat | Cas bloquant | Résultat | Dernière validation |
|---|---|---|---|---|---|
| Alignement des colonnes entre lignes | 3 lignes avec badges d'accès de longueurs différentes ("Contact seul", "Espace client actif", "Invitation à envoyer") | ✅ **Testé par reproduction isolée** : avant correction, la colonne "téléphone" démarre à des abscisses différentes selon la ligne (jusqu'à ~35 px d'écart, mesuré par marqueur positionné via `getBoundingClientRect`) ; après correction (largeur fixe sur la colonne du badge), les trois lignes démarrent exactement à la même abscisse | Contenu le plus long de chaque colonne (téléphone suisse avec espaces, libellé de badge le plus long) | ✅ Testé dans la même reproduction : aucun débordement ni retour à la ligne inattendu avec le contenu réel le plus large observé en production |

## Planning : base de calcul, design, recopie de semaine (2026-08-01)

`tsc`/lint/build vérifiés sur l'ensemble. Rendu non observé en navigateur (page derrière la connexion admin) sauf mention contraire.

| Fonction | Cas passant | Résultat | Cas bloquant | Résultat | Dernière validation |
|---|---|---|---|---|---|
| Bascule de base de calcul (évènement / échéance) | Tâche avec date d'évènement seule, tâche avec échéance seule | ✅ **Testé sur la base réelle** avec 2 tâches temporaires : sous "évènement", la tâche à date d'évènement est comptée et celle à échéance seule apparaît en "non répartie" ; sous "échéance", l'inverse exact — chacune bascule bien de "comptée" à "non répartie" selon la base active | Tâche sans aucune des deux dates | Vérifié par lecture de code : `[dateField]: null` la classe "non répartie" quelle que soit la base, elle n'est jamais perdue |
| Design du graphique (palette de statut, repère de capacité, infobulle) | Semaine avec capacité saisie, statuts good/warning/critical | ✅ **Testé par reproduction isolée** (mêmes classes, mêmes couleurs de statut) : les trois couleurs de statut s'affichent correctement, le repère en pointillés se positionne à la hauteur de la capacité saisie, l'infobulle personnalisée apparaît au survol — la palette elle-même a été validée par le script du skill data-viz (`validate_palette.js`) avant intégration | Semaine sans capacité saisie | ✅ Vérifié par lecture de code : repli sur les seuils fixes (25 h / 40 h), pas de repère en pointillés affiché (rien à comparer) |
| "Copier la semaine précédente" | Semaine avec des heures déjà saisies la semaine d'avant | Vérifié par lecture de code : les 7 champs contrôlés sont remplis depuis `weeks[weekIndex-1]`, rien n'est envoyé au serveur tant que "Enregistrer" n'est pas cliqué | Première semaine de la fenêtre préchargée (pas de semaine précédente disponible) | Vérifié par lecture de code : le bouton n'est simplement pas rendu (`previousWeek` vaut `null`) plutôt que de proposer une copie invalide |

## Planning : tendance prévu/réel et tableau de bord (2026-08-01)

Clôture des deux points reportés le 2026-07-31. `tsc`/lint/build vérifiés sur l'ensemble ; logique testée directement contre la base de données réelle (création/vérification/suppression de données temporaires). Rendu non observé en navigateur (page derrière la connexion admin).

| Fonction | Cas passant | Résultat | Cas bloquant | Résultat | Dernière validation |
|---|---|---|---|---|---|
| Tâches en retard (tuile tableau de bord) | Tâche active avec échéance hier, statut non terminé | ✅ **Testé sur la base réelle** : comptée dans `overdueCount` (1 tâche temporaire créée, comptage confirmé, tâche supprimée) | Tâche en retard mais déjà Terminée | Vérifié par lecture de code : exclue par `status.slug !== TERMINE`, une tâche terminée en retard n'est pas un retard réel |
| Temps réel rattaché à la bonne semaine (tendance) | Session chronométrée de 60 min, aujourd'hui | ✅ **Testé sur la base réelle** : durée calculée à 60 min, rattachée à la clé de semaine de `startedAt`, identique à la semaine du jour — confirme la convention "la session compte pour la semaine où elle a commencé" | Session en cours (`endedAt` nul) | Vérifié par lecture de code : `sumTaskTimeMs` compte jusqu'à `now`, comme la jauge de temps d'une fiche tâche (logique déjà testée ailleurs, réutilisée telle quelle) |
| "À risque" (tuile tableau de bord) | Tâche à échéance proche avec capacité serrée | Vérifié par lecture de code : réutilise `checkDueDateCapacity`, déjà testé (voir section "Moteur de capacité" plus haut : surcharge, marge à 20 %) — aucune nouvelle logique d'alerte introduite | Tâche à échéance proche mais sans aucune capacité saisie sur la période | Vérifié par lecture de code : `coverageDays > 0` requis avant "warning"/"overload", donc jamais comptée à risque par défaut de donnée |
| Écart moyen sur 4 semaines complètes | 4 semaines passées avec écarts positifs/négatifs variés | Vérifié par lecture de code : moyenne des deltas des 4 dernières semaines *hors semaine en cours* | Semaine en cours en cours de moyenne | Vérifié par lecture de code : exclue explicitement (`entry.key !== currentWeekKey`) — sinon son réel partiel comparé à un prévu entier afficherait un écart négatif systématique |

## Bandeau de refus effacé à la remise en validation (2026-08-01)

| Fonction | Cas passant | Résultat | Cas bloquant | Résultat | Dernière validation |
|---|---|---|---|---|---|
| Remise en validation après refus | Tâche "À modifier" avec `refusalReason` rempli, remise en "À valider" | ✅ **Testé sur la base réelle** : `refusalReason`/`refusedAt` repassent à `null` après la mise à jour, exactement comme lors d'un passage en "BAT validé" | Historique des refus après la même remise en validation | ✅ Testé sur la base réelle : la ligne `TaskRefusalHistory` créée au moment du refus reste présente et inchangée après la remise en validation — seul le motif *courant* est effacé, jamais l'historique |

## Lien d'invitation contact cassé — NEXT_PUBLIC_SITE_URL en production (2026-08-01)

Signalé par le client via une capture d'écran (erreur 403 sur `mikkovisuel.fr`). Diagnostic et correctif en production, hors du dépôt git (variable d'environnement Scalingo).

| Fonction | Cas passant | Résultat | Cas bloquant | Résultat | Dernière validation |
|---|---|---|---|---|---|
| Domaine `www.mikkovisuel.fr` (celui vers lequel la variable a été corrigée) | Requête réelle sur une URL de réinitialisation | ✅ **Testé en conditions réelles** : `curl` sur `https://www.mikkovisuel.fr/espace-client/reinitialiser-mot-de-passe/test-token` → HTTP 200 | Domaine nu `mikkovisuel.fr` (l'ancienne valeur de la variable) | ✅ Testé en conditions réelles : `curl` sur la même URL en domaine nu → HTTP 403 — confirme que la variable pointait bien vers le domaine cassé, pas vers une hypothèse |
| Variable Scalingo après correction | `scalingo env-get NEXT_PUBLIC_SITE_URL` après `env-set` + `restart` | ✅ Testé en conditions réelles : renvoie `https://www.mikkovisuel.fr` | — | Portée du correctif : tous les liens générés par email (invitation contact, resets client/admin, invitation admin, rappel de paiement) partagent cette même variable — non testés individuellement un par un après correction (nécessiterait de déclencher chaque email réel), mais tous lisent le même `process.env.NEXT_PUBLIC_SITE_URL` sans logique spécifique par flux |

## Planning, retours d'usage sur les graphiques (2026-08-01)

`tsc`/lint/build vérifiés sur l'ensemble. Logique testée directement contre la base de données réelle et via une reproduction HTML isolée pour le rendu (page derrière la connexion admin, non observable directement).

| Fonction | Cas passant | Résultat | Cas bloquant | Résultat | Dernière validation |
|---|---|---|---|---|---|
| Infobulle rognée par le défilement horizontal | Survol d'une barre dans une reproduction isolée (mêmes classes, avant correction) | ✅ **Défaut confirmé** : le survol ne produit aucune infobulle visible avant correction (rognée par l'`overflow-y: auto` forcé par l'`overflow-x: auto` du conteneur) | Même survol après correction (`pt-20/24` + marge négative égale) | ✅ Testé dans la même reproduction : l'infobulle s'affiche intégralement au survol, sans décalage visuel du reste de la carte |
| Fenêtre de semaines par défaut (offset 0) | — | ✅ **Testé avec la date réelle du jour** : la fenêtre de 16 semaines inclut bien la semaine en cours et les 4 semaines suivantes (dernière semaine de la fenêtre = semaine en cours + 4) | — | — |
| Navigation précédent/suivant | Décalage d'un cran dans chaque sens depuis la fenêtre par défaut | ✅ Testé : exactement 16 semaines d'écart entre la fenêtre par défaut et la fenêtre précédente, et entre la fenêtre par défaut et la fenêtre suivante — pas de chevauchement ni de trou |
| Capacité hebdomadaire moyenne | 5 jours de capacité saisis (7 h, 7 h, 6 h, 0 h férié, 5 h) | ✅ **Testé sur la base réelle** : moyenne journalière (25 h / 5 j = 5 h) × 7 = 35 h — confirme que le jour à 0 h saisi volontairement pèse bien dans la moyenne, sans avoir à deviner quels jours sont "ouvrés" | Aucune capacité jamais saisie nulle part | ✅ Vérifié par lecture de code : `getAverageWeeklyCapacityMinutes` renvoie `null` (agrégat sur 0 ligne), et `WorkloadChart` retombe alors sur les seuils fixes 25 h / 40 h, dernier recours explicite |
| Alignement des barres entre semaines (signalé après coup par le client, capture d'écran en production) | Semaines avec et sans bulle "+n" côte à côte | ✅ **Défaut confirmé par reproduction isolée** : avant correction, la barre d'une semaine avec bulle est visiblement plus haute (décalée vers le haut) que ses voisines sans bulle, à cause de l'alignement par le bas (`items-end`) combiné à une bulle rendue seulement si non vide | Même reproduction après correction (bulle toujours rendue, `invisible` si vide) | ✅ Testé dans la même reproduction : les trois barres s'alignent exactement à la même hauteur, bulle affichée ou non |

## Planning, cinquième passage : échéance par défaut, surbrillance, écarts, vue jour (2026-08-01)

`tsc`/lint/build vérifiés sur l'ensemble. Logique testée directement contre la base de données réelle et via une reproduction HTML isolée pour le rendu de la vue jour.

| Fonction | Cas passant | Résultat | Cas bloquant | Résultat | Dernière validation |
|---|---|---|---|---|---|
| Vue jour : agrégation par jour exact | 2 tâches à échéance le même jour (mercredi), l'une avec échéance seule | ✅ **Testé sur la base réelle** : 150 min et 2 tâches agrégées sur le mercredi exact, aucune ne déborde sur le lundi de la même semaine (vérifié explicitement absent) | Jour sans aucune tâche | ✅ Testé : la clé du jour est absente de la map d'agrégation (`undefined`), traitée comme 0 par le composant plutôt que de planter |
| Vue jour : capacité par jour exact | 1 jour de capacité saisie (mercredi, 120 min) | ✅ Testé sur la base réelle : capacité retrouvée exactement sur le mercredi, absente (`undefined` → repli sur la moyenne journalière) pour le lundi de la même semaine | — | — |
| Surbrillance de la semaine en cours | Padding uniforme sur toutes les colonnes, fond/anneau conditionnels | Vérifié par lecture de code : le padding (seul élément qui pourrait affecter la hauteur d'une colonne avec `items-end`) est appliqué à toutes les colonnes sans exception — seuls des styles sans impact sur la mise en page (fond, `ring` en box-shadow) varient, pour ne pas reproduire le défaut d'alignement de la bulle "+n" |
| Couleurs de l'écart corrigées | Delta positif (réel > prévu) et négatif (réel < prévu) | Vérifié par lecture de code : `deltaClass` et la tuile "Écart moyen" du tableau de bord utilisent désormais la même règle (positif → rouge, négatif ou nul → vert) — les deux emplacements étaient inversés depuis la veille, corrigés ensemble |

## Vue jour : barre de temps réel restant (2026-08-01)

| Fonction | Cas passant | Résultat | Cas bloquant | Résultat | Dernière validation |
|---|---|---|---|---|---|
| Temps restant = estimé moins réellement chronométré | 2 tâches le même jour : 120 min estimées / 45 min chronométrées, et 30 min estimées / 60 min chronométrées | ✅ **Testé sur la base réelle** : committed 150 min, actual 105 min (45+60), restant 45 min (150−105) — le temps chronométré est bien agrégé par tâche puis sommé pour le jour, pas recalculé à partir d'une moyenne | Dépassement de l'estimation sur une tâche (60 min chronométrées pour 30 min estimées) | ✅ Testé sur la base réelle : l'actual de cette tâche seule (60 min) dépasse son estimation — le composant affiche "Dépassé de Xh" plutôt que de masquer le dépassement en "0 min", vérifié par lecture de code (`overrun` déclenché quand `actualMinutes > committedMinutes`) |

## Suppression définitive d'un contact (2026-08-02)

Signalé par le client ("je ne peux pas réaffecter un contact supprimé") puis creusé jusqu'à une vraie fonctionnalité manquante. `tsc`/lint/build vérifiés sur l'ensemble ; cycle complet testé directement contre la base de données réelle.

| Fonction | Cas passant | Résultat | Cas bloquant | Résultat | Dernière validation |
|---|---|---|---|---|---|
| Détection "orphelin" après retrait d'un client | Contact rattaché à 2 clients, retiré d'un seul | ✅ **Testé sur la base réelle** : `clientLinks: { none: {} }` renvoie `null` (pas orphelin) tant qu'un rattachement subsiste ; retiré du second aussi, la même requête renvoie bien le contact — confirme le symptôme d'origine (identité conservée, mais invisible tant qu'aucun filtre dédié n'existait) | Contact réaffecté après être devenu orphelin | ✅ Testé sur la base réelle : nouveau rattachement créé, la requête "orphelin" redevient `null` — le cycle complet retour-en-arrière fonctionne |
| Suppression définitive : sessions actives | Rattachement avec une session active | ✅ Testé sur la base réelle : la session est bien détruite (`destroyAllSessionsForSubject`) avant la suppression du contact — plus rien à invalider après coup | — | — |
| Suppression définitive : cascade | Contact supprimé alors qu'un rattachement existe encore | ✅ Testé sur la base réelle : le `ClientContact` disparaît automatiquement (cascade en base), le `Contact` lui-même est bien supprimé | Avertissement listant les clients concernés avant confirmation | Vérifié par lecture de code : `GlobalContactRow` reçoit `linkedClientNames` (tous les clients actuels du contact) et l'affiche dans le message de confirmation dès qu'il y en a plus d'un |
| Filtre "Sans client" | Contact orphelin existant | Vérifié par lecture de code : `db.contact.findMany({ where: { clientLinks: { none: {} } } })` — même condition que celle testée ci-dessus en base | Aucun contact orphelin | Vérifié par lecture de code : message "Aucun contact orphelin pour le moment" plutôt qu'une liste vide silencieuse |

## Cinq demandes du 2026-08-16 : badge paiement, paiements sans facture dans les Finances, refonte de la purge, performances, portfolio en galeries

`tsc`/lint/build vérifiés sur l'ensemble. Client de test dédié (`test-client-validation`, factures, paiement sans facture, 6 tâches/livrables couvrant chaque règle de purge) créé en base réelle, exercé en navigateur via l'admin (connexion réelle), puis entièrement supprimé après coup (cascade).

| Fonction | Cas passant | Résultat | Cas bloquant | Résultat | Dernière validation |
|---|---|---|---|---|---|
| Badge visuel payé/en attente sur une facture | Facture avec montant, statut payé et impayé | ✅ **Testé en navigateur** (`/admin/documents`) : pastille verte "Payée" / rouge "En attente" bien distinctes, capture d'écran confirmée | Document sans statut de paiement pertinent (devis avec montant mais `paymentStatus = "n/a"`) | ✅ Observé en navigateur sur les devis existants : aucune pastille affichée, seul le montant l'est — le garde `paymentStatus !== "n/a"` fonctionne |
| Paiement sans facture intégré aux Finances | Facture payée 500€, facture impayée 300€, paiement sans facture payé 200€, même client, même mois | ✅ **Testé en navigateur** (`/admin/finances?clientId=...`) : Facturé 1000,00€ (300+500+200), Encaissé 700,00€ (500+200), Reste dû 300,00€ — chiffres exacts | Paiement sans facture non payé (n'entre pas dans "Encaissé") | ✅ Couvert par le même calcul observé : seul le paiement `paid` (200€) est compté dans l'encaissé, cohérent avec le comportement déjà validé des factures |
| Purge : livrable final, date d'évènement dépassée (+7j par défaut) | Tâche "Terminé", évènement il y a 10 jours, livrable final | ✅ **Testé sur la base réelle** via le bouton "Purger maintenant" (`/admin/reglages`) : livrable supprimé (ligne + fichier), confirmé par requête SQL après coup | Même évènement mais il y a seulement 3 jours (sous le délai) | ✅ Testé sur la base réelle : livrable toujours présent après la purge |
| Purge : livrable final, pas de date d'évènement (+30j par défaut sur l'upload) | Tâche "Terminé" sans date d'évènement, livrable uploadé il y a 40 jours | ✅ Testé sur la base réelle : livrable supprimé | Même cas mais uploadé il y a seulement 10 jours | ✅ Testé sur la base réelle : livrable toujours présent |
| Purge : protections | BAT (évènement il y a 30 jours, largement expiré) ; tâche pas "Terminé" (évènement il y a 30 jours) | — | ✅ Testé sur la base réelle, les deux cas dans le même run de purge : ni le BAT ni le livrable d'une tâche "En cours" ne sont supprimés, malgré une date largement dépassée — les deux garde-fous demandés tiennent | ✅ Testé sur la base réelle : livrable toujours présent |
| Réglages de purge configurables | Champs "délai après l'évènement" / "délai sans date" sur `/admin/reglages` | ✅ Testé en navigateur : valeurs par défaut 7 et 30 affichées, correspondant au schéma | — | — |
| Perf : dédoublonnage des requêtes de la page d'accueil et des pages pilier | — | Vérifié par lecture de code (`React.cache`) + `npm run build` propre (toutes les routes se génèrent sans erreur) | — | — |
| Perf : 18 index manquants sur les clés étrangères | Migration `20260816204711_fk_perf_indexes` | ✅ Appliquée sur la base réelle, `prisma migrate status` confirme "up to date", `CREATE INDEX` vérifiés un par un dans le SQL de la migration | — | — |
| Portfolio : galeries dans un pilier | Pilier avec une galerie contenant 6 médias | ✅ **Testé en navigateur**, page publique (`/portfolio/flyers-club`) : la galerie s'affiche en carte avec vignette (premier média) ; page galerie (`/portfolio/flyers-club/[id]`) : médias empilés dans le bon ordre | Pilier sans média (galerie vide) | Vérifié par lecture de code : `resolveGalleryCoverSrc` renvoie `null`, la carte affiche une icône de repli plutôt qu'une image cassée — non exercé avec un pilier réellement vide |
| Portfolio : texte avant/après une galerie | Galerie avec texte avant et texte après renseignés depuis l'admin | ✅ **Testé en navigateur**, cycle complet : saisi dans `/admin/portfolio/[pillarId]/[galleryId]`, "Galerie enregistrée." confirmé, puis vérifié affiché sur la page publique correspondante | Galerie sans aucun texte (les deux champs vides) | ✅ Observé sur les 5 galeries par défaut de la migration (aucun texte) : aucun bloc de texte affiché, pas de paragraphe vide |
| Portfolio : migration des médias existants vers les galeries | 5 piliers, 24 médias au total avant migration | ✅ **Vérifié sur la base réelle** : une galerie "Galerie" par pilier créée par la migration de données, tous les médias rattachés au bon pilier retrouvés (6+5+4+5+4 = 24, aucune perte) | Ré-exécution du script de seed après la migration (idempotence) | ✅ Testé sur la base réelle : un premier bug détecté (le seed créait une seconde galerie et dupliquait les médias à chaque exécution, faute de retrouver la galerie déjà migrée) puis corrigé et revérifié par deux exécutions successives sans doublon |
| Portfolio : création d'une nouvelle galerie depuis l'admin | Formulaire "Nouvelle galerie" sur un pilier existant | ✅ Testé en navigateur : redirection vers la fiche de la galerie créée, "Photos / vidéos (0)" affiché — supprimée après coup (nettoyage du test) | — | — |

## Prospection : vue Liste éditable façon tableur (2026-08-17)

`tsc --noEmit`, lint et `npm run build` (compilation + vérification de types ; l'étape suivante échoue faute de `DATABASE_URL` dans cet environnement, sans rapport avec ce lot) vérifiés propres. Environnement sans navigateur pilotable ni session admin simulable ; la logique des nouvelles actions serveur (`updateProspectField`, `updateProspectReminderDate`) a en revanche été rejouée telle quelle contre une base Postgres locale réelle (schéma migré via `prisma migrate deploy`, prospect de test créé puis supprimé après coup).

| Fonction | Cas passant | Résultat | Cas bloquant | Résultat | Dernière validation |
|---|---|---|---|---|---|
| `updateProspectField` — entreprise/téléphone/Instagram | Valeurs saisies avec espaces superflus | ✅ **Testé sur la base réelle** : `company`/`phone`/`instagram` mis à jour, valeurs `trim()`ées | Champ non reconnu (`notAField`) passé à la fonction | ✅ Testé sur la base réelle : ignoré silencieusement, aucune écriture, pas de plantage |
| `updateProspectField` — email | `"  New.Email@Example.com  "` | ✅ Testé sur la base réelle : enregistré normalisé en `new.email@example.com` (espaces retirés, minuscules) | Email invalide (`"pas-un-email"`) | ✅ Testé sur la base réelle : ignoré, l'ancienne valeur (`new.email@example.com`) reste inchangée en base |
| `updateProspectField` — email vidé | Cellule email vidée par l'admin | ✅ Testé sur la base réelle : `email` passe à `null` proprement (pas une erreur de validation, contrairement à un email invalide) | — | — | 2026-08-17 |
| `updateProspectField` — nom | Nom modifié (`"Nom Modifié"`) | ✅ Testé sur la base réelle : `name` mis à jour | Cellule nom vidée (espaces uniquement) | ✅ Testé sur la base réelle : ignoré, le nom précédent reste en base — cohérent avec `ProspectSchema` où le nom est requis |
| `updateProspectReminderDate` | Nouvelle date de relance saisie | ✅ Testé sur la base réelle : `nextReminderAt` mis à jour à la date attendue | Date invalide (`"date-invalide"`) | ✅ Testé sur la base réelle : ignorée, `nextReminderAt` inchangé |
| `updateProspectReminderDate` — remise à zéro de la relance envoyée | `reminderSentAt` déjà renseigné (relance déjà envoyée), puis date de relance changée | ✅ Testé sur la base réelle : `reminderSentAt` repassé à `null` au changement de date — même règle que `updateProspect` (fiche complète), pour qu'une relance déjà envoyée ne reste pas marquée "envoyée" sur une toute nouvelle échéance | — | — | 2026-08-17 |
| Pastille de statut (`ProspectStatusSelect`) dans la vue tableau | — | ⚠️ Composant réutilisé tel quel (déjà validé pour le Kanban le 2026-07-28), non re-testé isolément dans son nouveau contexte de cellule de tableau | — | — | 2026-08-17 |

## Prospection : 4 nouveaux champs + import du fichier réel du client (2026-08-17)

`tsc --noEmit` et lint vérifiés propres. Migration `20260817080125_add_prospect_ville_activite_liens` générée et appliquée pour de vrai (`prisma migrate dev`) contre une base Postgres locale réelle, SQL vérifié (`ALTER TABLE` additif, 4 colonnes nullable, sans risque). Test de bout en bout avec le fichier réel fourni par le client (`MIKKO_VISUEL_PROSPECTION_v11.xlsx`, 87 lignes de clubs/lieux), converti en CSV (même en-têtes, même ordre — aucune réécriture manuelle des données) et rejoué contre la logique d'import réelle (copiée telle quelle depuis `importProspectsFromCsv`, `verifyAdminSession`/`revalidatePath` mis de côté car hors contexte de requête Next.js — non simulables dans cet environnement).

| Fonction | Cas passant | Résultat | Cas bloquant | Résultat | Dernière validation |
|---|---|---|---|---|---|
| Import du fichier réel, reconnaissance des en-têtes | En-têtes exacts du fichier client : "Ville", "Etablissement", "Instagram", "Lien Instagram", "Activite", "Contact", "Lien WhatsApp", "Notes" | ✅ **Testé sur la base réelle** : les 8 colonnes reconnues automatiquement (dont "Etablissement" comme synonyme de "Nom" et "Activite" comme synonyme dédié, plus "Contact" en repli téléphone/email — voir ci-dessous), "Statut prospection" et "Date contact" ignorées proprement (aucune erreur, colonnes non reconnues) | Fichier sans aucune colonne reconnaissable comme "Nom" | ⚠️ Hérité — comportement déjà validé le 2026-07-29 ("Colonne \"nom\" introuvable"), logique de détection inchangée |
| Import du fichier réel, 87 lignes | Fichier complet (87 lignes de données) | ✅ Testé sur la base réelle : 87 candidats construits, **0 ligne sans nom ignorée**, 87 prospects insérés, tous avec `city` renseigné, 82 avec `instagramUrl`, 57 avec `whatsappUrl`, 87 avec `activityLevel` | — | — | 2026-08-17 |
| `splitContactCell` — cellule "Contact" avec un seul téléphone | `"06 72 03 33 98"` (Le Spot Club) | ✅ Testé sur la base réelle : `phone` = `"06 72 03 33 98"` | — | — | 2026-08-17 |
| `splitContactCell` — cellule combinant téléphone + email | `"06 72 03 33 98 / thibault.lespotclub@gmail.com"` (Le Spot Club) | ✅ Testé sur la base réelle : `phone` = `"06 72 03 33 98"`, `email` = `"thibault.lespotclub@gmail.com"` (les deux valeurs extraites dans les bons champs, pas concaténées) | Cellule combinant **deux** téléphones + un email (`"03 28 50 90 28 / 07 86 47 01 41 / contact@lemanoir.fr"`, Le Manoir) | ✅ Testé sur la base réelle : `phone` = premier numéro trouvé, `email` = extrait correctement, le second numéro reversé dans `notes` (`"... — 07 86 47 01 41 — Importé via CSV le ..."`) plutôt que perdu — la note "PRIORITE - gros club rural..." déjà présente dans le fichier est préservée, pas écrasée |
| Synonyme "activite" réassigné de `company` à `activityLevel` | Colonne "Activite" du fichier réel | ✅ Testé sur la base réelle : reconnue comme `activityLevel` (ex. `"Tres actif - plus grand club du departement depuis 1983"`), `company` reste `null` pour ces lignes (cohérent, le fichier n'a pas de notion "entreprise" distincte de l'établissement lui-même) | — | — | 2026-08-17 |
| Nouveaux champs sur la fiche complète (`ProspectForm`) et le formulaire de création | — | ⚠️ Vérifié par relecture de code (`updateProspect`/`createProspect` persistent bien `city`/`instagramUrl`/`whatsappUrl`/`activityLevel`, `tsc` confirme le typage de bout en bout) — non exercé en navigateur (pas de session admin pilotable dans cet environnement) | — | — | 2026-08-17 |
| Nouvelles colonnes dans la vue tableau (`ProspectTable`) | — | ⚠️ Vérifié par relecture de code + `tsc`, mêmes composants `ProspectInlineField` déjà validés le 2026-08-17 pour les champs existants — rendu réel non observé (pas de navigateur pilotable) | — | — | 2026-08-17 |

## Verrou paiement sur les livrables finaux + PayPal (2026-08-21)

`tsc --noEmit` et lint vérifiés propres. Migration `20260821140143_add_deliverables_payment_lock` générée et appliquée pour de vrai (`prisma migrate dev`) contre une base Postgres locale réelle, SQL vérifié (`ALTER TABLE` additif, colonnes nullable/à défaut `false`, sans risque). Logique de verrouillage (`isDeliverablesLocked`) testée en isolation contre la base réelle (6 combinaisons), **et** bout en bout en navigateur réel (dev server + compte admin de test + le compte `Client.isDemo` existant, réutilisé comme client de test — évite d'en créer un manuellement) : réglage client, verrou/déblocage sur la fiche tâche, message bloqué et déblocage effectif côté espace client, avec capture d'écran des 4 états envoyée au client.

| Fonction | Cas passant | Résultat | Cas bloquant | Résultat | Dernière validation |
|---|---|---|---|---|---|
| `isDeliverablesLocked` — les 6 combinaisons client/évènement/paiement | Client sans réglage + tâche par défaut → débloqué ; client verrouillé + tâche par défaut → verrouillé ; paiement confirmé → débloque même avec réglage client actif ; annulation de la confirmation → reverrouille | ✅ **Testé sur la base réelle**, les 6 cas dans un seul script (client réel créé/nettoyé) : les 6 résultats attendus obtenus, y compris la remise en place du verrou après "Annuler" | Override tâche "unlocked" sur un client verrouillé, et override "locked" sur un client libre | ✅ Testé sur la base réelle : les deux exceptions priment bien sur le réglage client dans les deux sens (pas seulement le sens "déverrouille") |
| Réglage client → verrouille tous ses évènements par défaut | Case "Paiement requis..." cochée sur la fiche du client de démo (déjà 2 tâches "Terminé" existantes) | ✅ **Testé en navigateur** (capture envoyée) : les deux évènements du client passent "Paiement requis" côté espace client, sans toucher individuellement à aucun des deux — confirme le comportement "défaut" avant même de créer d'exception | — | — | 2026-08-21 |
| Confirmation manuelle sur la fiche tâche | Bouton "Marquer comme payé" cliqué sur un évènement verrouillé par le réglage client | ✅ **Testé en navigateur** (capture avant/après) : pastille passe de "Livrables verrouillés" (rouge) à "Livrables débloqués" (vert), horodatage "Payé le 21 août 2026 à 14:05" affiché, lien "Annuler" présent | Un **second** évènement du même client, non confirmé | ✅ Testé en navigateur : reste "Paiement requis" côté client — la confirmation ne s'applique qu'à l'évènement ciblé, pas à tout le client |
| Blocage à l'affichage (`/espace-client/livrables`) | Évènement verrouillé | ✅ Testé en navigateur : message "Le paiement doit être confirmé..." + bouton "Voir mes factures et payer" (vers `/espace-client/administratif`) à la place de la liste de fichiers, compteur remplacé par "Paiement requis" | Évènement débloqué juste après confirmation | ✅ Testé en navigateur : fichier réellement listé et téléchargeable (même page, sans reconnexion) |
| Blocage au téléchargement (`/api/fichiers/livrables/[id]`), pas seulement à l'affichage | — | ⚠️ Vérifié par relecture de code (même fonction `isDeliverablesLocked` appliquée sur `deliverable.task`/`deliverable.task.client`, 402 renvoyé pour un livrable `kind: "final"` verrouillé) — **non exercé** par une requête directe à l'URL du fichier (l'UI ne l'affiche déjà plus, donc pas de lien à copier facilement dans ce passage) ; à confirmer par un essai manuel d'URL directe | Admin consultant le même fichier | ✅ Testé en navigateur (capture "débloqué") : l'admin voit et gère toujours les livrables verrouillés depuis sa fiche tâche, le verrou ne s'applique qu'au client |
| BAT jamais concernés par le verrou | — | ⚠️ Vérifié par relecture de code (filtre `kind === "final"` explicite côté page + condition `deliverable.kind === "final"` côté route API) — non exercé avec un BAT réel en attente sur un client verrouillé dans cette passe (le client de démo n'en avait pas) | — | — | 2026-08-21 |
| PayPal — dégradation propre sans identifiants | `PAYPAL_CLIENT_ID`/`PAYPAL_CLIENT_SECRET` absents (cas de cet environnement) | ✅ Vérifié par relecture de code : `isPaypalConfigured()` renvoie `false`, le bouton "Payer avec PayPal" ne s'affiche pas sur `/espace-client/administratif` — même garde que Stripe (`isStripeConfigured()`), non ré-observé en navigateur avec un vrai document impayé (aucun document de test créé pour ce lot) | — | — | 2026-08-21 |
| PayPal — création de commande et capture réelles | — | ❌ **Non testable dans cet environnement** : nécessite un vrai compte PayPal Developer (sandbox) avec `PAYPAL_CLIENT_ID`/`PAYPAL_CLIENT_SECRET`, que seul le client peut fournir — voir "Points restant ouverts" | — | — | — |

## Renommage facture→paiement + verrou paiement "avant de travailler" (2026-08-22)

`tsc --noEmit` et lint vérifiés propres. Migration `20260822144814_add_work_payment_lock` générée et appliquée pour de vrai (`prisma migrate dev`) contre une base Postgres locale réelle, SQL vérifié (additive, sans risque). Fichier `src/lib/deliverables-lock.ts` renommé en `src/lib/payment-locks.ts` (contient désormais `isDeliverablesLocked` et `isWorkLocked`, factorisées sur une même fonction interne) — les 3 importeurs mis à jour, `tsc` confirme qu'aucune référence à l'ancien chemin ne subsiste. Même méthode de test que le 2026-08-21 : logique rejouée en isolation contre la base réelle, **et** bout en bout en navigateur (dev server, compte admin de test, client de démo réutilisé).

| Fonction | Cas passant | Résultat | Cas bloquant | Résultat | Dernière validation |
|---|---|---|---|---|---|
| Suppression du lien vers les factures sur le message bloqué (`/espace-client/livrables`) | — | ✅ Vérifié par relecture de code et re-testé en navigateur (capture du 2026-08-21 remplacée mentalement par le comportement actuel) : le bouton "Voir mes factures et payer" et le lien vers `/espace-client/administratif` n'existent plus, seul le message texte reste | — | — | 2026-08-22 |
| `setTaskStatus` — blocage réel de la sortie du statut "Nouveau" | Client verrouillé "avant travail", tâche par défaut, tentative de passage à "En cours" | ✅ **Testé sur la base réelle** (script isolé) et **en navigateur** (capture) : statut inchangé après la tentative — vérifié par relecture du `<select>` après rechargement de page, toujours "Nouveau" | Même tentative après confirmation manuelle de paiement | ✅ Testé sur la base réelle et en navigateur : statut passe bien à "En cours", capture à l'appui |
| `setTaskStatus` — le verrou ne s'applique qu'au démarrage | Tâche déjà sortie de "Nouveau" (donc plus concernée), tentative de retour à "Nouveau" avec confirmation annulée | ✅ Testé sur la base réelle : transition autorisée — la garde ne compare que `task.status.slug === "nouveau"` avant la mise à jour, jamais après | — | — | 2026-08-22 |
| `setTaskStatus` — exceptions tri-état (comme le verrou livrables) | Override "unlocked" sur un client verrouillé ; override "locked" sur un client libre | ✅ Testé sur la base réelle, les deux sens : l'exception prime toujours sur le réglage client, dans les deux directions | — | — | 2026-08-22 |
| Contrôle `TaskPaymentLockControl` réutilisé pour les deux verrous (`kind`) | Fiche tâche au statut "Nouveau" avec verrou "travail" actif | ✅ **Testé en navigateur** (capture) : pastille "Travail verrouillé" (rouge), select tri-état, bouton "Marquer comme payé" — même rendu que le contrôle "livrables", juste les libellés qui changent | Tâche sortie de "Nouveau" | ✅ Testé en navigateur (capture "En cours") : le contrôle disparaît de la page, plus pertinent une fois le travail démarré |
| Deuxième case à cocher sur la fiche client | "Paiement requis avant de commencer le travail" cochée | ✅ **Testé en navigateur** (capture) : les deux cases (livrables + travail) cohabitent sur la même fiche, indépendantes l'une de l'autre | — | — | 2026-08-22 |
| Verrou "avant travail" côté Kanban (glisser-déposer) | — | ⚠️ Vérifié par relecture de code : `TaskKanbanBoard` appelle la même fonction `setTaskStatus` que le sélecteur de statut, donc la garde s'applique de façon identique — **non exercé** par un glisser-déposer réel dans cette passe. Limite connue : si le blocage a lieu, la carte n'a pas de retour visuel immédiat (elle réapparaît dans sa colonne d'origine seulement après la revalidation de la page), contrairement au `<select>` qui reste simplement inchangé |
| `duplicateTask` sur une tâche verrouillée "avant travail" | Tâche source avec `workLockOverride`/`workPaymentConfirmedAt` renseignés | ✅ Vérifié par relecture de code : `duplicateTask` construit la copie avec une liste explicite de champs (titre, description, temps estimé, statut, type, formats) qui n'inclut ni `workLockOverride` ni `workPaymentConfirmedAt` — la copie repart donc à `null` sur les deux (suit le réglage client par défaut, paiement non confirmé), jamais avec une confirmation héritée par erreur. Non re-testé en base pour ce lot, comportement déjà couvert par construction | — | — | 2026-08-22 |

## Galerie publique en 2 colonnes (2026-08-22)

`tsc --noEmit` et lint vérifiés propres. Testé en navigateur réel (dev server + base Postgres locale, seed standard) contre la galerie "Flyers Club" (6 médias). Les images externes du seed (`picsum.photos`) sont bloquées par la politique réseau de cet environnement (403) — remplacées pour ce test par 6 images de couleur générées localement (`Pillow`) et servies depuis le stockage local, dont une volontairement en format 9:16 (les 5 autres en 3:4) pour vérifier le comportement en hauteurs mixtes ; retirées après coup, aucune trace laissée en base ou sur disque.

| Fonction | Cas passant | Résultat | Cas bloquant | Résultat | Dernière validation |
|---|---|---|---|---|---|
| Affichage 2 colonnes ≥640px (`sm:columns-2`) | Galerie avec 6 médias, tailles mixtes (5× 3:4, 1× 9:16) | ✅ **Testé en navigateur** (capture, viewport 1440px) : 2 colonnes visibles, chaque média affiché à son propre format, le média 9:16 nettement plus grand que ses voisins **sans laisser de trou** dans sa colonne ni décaler l'autre colonne — confirme l'intérêt des colonnes CSS plutôt qu'une grille classique pour ce cas | — | — | 2026-08-22 |
| Repli 1 colonne <640px | Même galerie, viewport mobile (390px) | ✅ **Testé en navigateur** (capture) : les 6 médias empilés dans l'ordre, une seule colonne, chacun à son propre format | — | — | 2026-08-22 |
| Lisibilité du texte avant/après malgré le conteneur élargi | — | ⚠️ Vérifié par relecture de code (`max-w-[65ch]` sur les deux paragraphes) — non re-testé avec un texte réellement long dans cette passe (la galerie de test n'avait pas de texte avant/après renseigné) | — | — | 2026-08-22 |
| Vidéos dans la mise en page 2 colonnes | — | ⚠️ Non testé — la galerie utilisée pour ce lot ne contenait que des photos. `PortfolioVideo` reçoit la même classe `absolute inset-0` que l'image, comportement attendu identique par construction, à confirmer à la première ouverture d'une galerie mixte photo/vidéo | — | — | 2026-08-22 |

## Performance et crashs : plafonds mémoire d'envoi, streaming, ETag (2026-08-23)

`tsc --noEmit` et lint propres. Diagnostic **conduit par la mesure** (scripts jetables lancés dans cet environnement, supprimés depuis), puis correctifs vérifiés de bout en bout en navigateur contre une base Postgres locale réelle avec fichiers réels.

| Fonction | Cas passant | Résultat | Cas bloquant | Résultat | Dernière validation |
|---|---|---|---|---|---|
| Mesure : coût mémoire de la réception d'un fichier | Fichiers de 50 / 100 / 200 Mo passés par `File` → `arrayBuffer()` → `Buffer` | ✅ **Mesuré** : surcoût ×2,5 stable (200 Mo → +502 Mo). Sur un conteneur de 512 Mo, un seul fichier de 200 Mo dépasse donc la machine entière — cause directe des crashs | — | — | 2026-08-23 |
| Mesure : le traitement fichier par fichier réduit-il le pic ? | Copie relâchée (`b = null`) puis `gc()` forcé | ✅ **Mesuré, hypothèse infirmée** : 80 Mo → 160 Mo après copie, **toujours 160 Mo** après relâchement — le `File` retient la copie. Le correctif envisagé était donc inopérant ; abandonné et consigné plutôt que livré | — | — | 2026-08-23 |
| Mesure : les vignettes sont-elles en cause ? | 12 vignettes d'une photo 6000×4000, en parallèle | ✅ **Mesuré, hypothèse infirmée** : 158 ms et +25 Mo au total. Piste écartée | — | — | 2026-08-23 |
| Envoi d'un livrable de taille normale (non-régression) | PDF de 2 Mo envoyé depuis la fiche tâche | ✅ **Testé en navigateur** : fichier accepté et listé dans les livrables après rechargement — confirme que le passage de la validation de contenu dans le `Promise.all` (via `InvalidFileContentError`) n'a rien cassé | Fichier de 55 Mo (au-dessus du plafond de 50 Mo) | ✅ Testé en navigateur : refusé avec le message "trop volumineux", **aucun plantage ni écran blanc**, et refus prononcé avant toute lecture en mémoire |
| Téléchargement de document (converti en streaming) | Document de 3 145 728 octets | ✅ Testé en navigateur : HTTP 200, **3 145 728 octets exactement** — aucune troncature ni corruption introduite par le passage de `read()` à `readStream()` | — | — | 2026-08-23 |
| Téléchargement de pièce jointe (converti en streaming) | Pièce jointe de 1 048 576 octets | ✅ Testé en navigateur : HTTP 200, **1 048 576 octets exactement** | Chemin `?thumb=1`, qui a toujours besoin du fichier entier pour sharp | ✅ Testé : répond 200, chemin bufferisé conservé volontairement (non régressé) |
| `ETag` sur l'avatar client | Deux appels successifs, le second avec `If-None-Match` | ✅ Testé en navigateur : 1er appel HTTP 200 avec `ETag`, 2e appel **HTTP 304 sans aucun octet renvoyé** — la revalidation est conservée (un nouvel avatar reste visible immédiatement) mais ne relit plus le stockage | — | — | 2026-08-23 |
| Absence de régression générale | Parcours admin complet pendant les tests | ✅ Aucune erreur 5xx ni erreur JavaScript relevée pendant toute la session de vérification | — | — | 2026-08-23 |

## Pagination Tâches (Liste) et Documents (Détaillé) (2026-08-24)

`tsc --noEmit` et lint propres. Vérifié contre une base Postgres locale réaliste (120 clients / 724 tâches / 120 documents, seedée pour l'occasion), avant/après en mode production (`npm run build && npm start`, pas le serveur de dev qui compile à la demande et fausse les temps).

| Fonction | Cas passant | Résultat | Cas bloquant | Résultat | Dernière validation |
|---|---|---|---|---|---|
| Mesure : gain réel de la pagination | `/admin/taches` (Liste) et `/admin/documents` (Détaillé), avant/après, même base | ✅ **Mesuré** : Tâches Liste 4,4 Mo / ~1,1 s → 320 Ko / ~0,3 s ; Documents Détaillé 1,5 Mo / 2 à 2,6 s → 480 Ko / ~0,8 s | — | — | 2026-08-24 |
| Navigation "Suivant" en vue Liste des tâches | Clic sur "Suivant" depuis `/admin/taches` | ✅ Testé en navigateur : URL passe à `?page=2`, libellé "Page 2 / 18" affiché, contenu différent de la page 1 | — | — | 2026-08-24 |
| Filtres/tri préservés en changeant de page | `/admin/taches?tri=titre&dir=desc` puis clic "Suivant" | ✅ Testé en navigateur : URL résultante conserve `tri=titre&dir=desc` en plus de `page=2` | — | — | 2026-08-24 |
| Vues non paginées inchangées | `/admin/taches?vue=kanban` et `/admin/documents?vue=bacs` | ✅ Testé en navigateur : aucun contrôle de pagination affiché, taille de payload Kanban inchangée (3,2 Mo, jeu complet des 724 tâches) | — | — | 2026-08-24 |
| Encours de paiement exact malgré la pagination | `/admin/documents` page 1 puis page 2, même filtre | ✅ Testé en navigateur : "Encours de paiement : 60 000,00 €" identique sur les deux pages (calculé par une requête séparée non paginée, pas par somme des documents affichés) | — | — | 2026-08-24 |
| Absence de régression générale | Parcours Tâches/Documents pendant les tests | ✅ Aucune erreur 5xx ni erreur JavaScript relevée | — | — | 2026-08-24 |

## Ajustement pagination Tâches — actives non paginées, seule "Terminées" pagine (2026-08-24)

Suite au signalement client sur `/admin/taches` : la pagination initiale (voir section ci-dessus) portait sur l'ensemble actives+terminées confondu avant leur séparation à l'affichage, si bien qu'une tâche active pouvait tomber sur la page 2 ou 3 selon le tri. `tsc --noEmit` et lint propres. Vérifié contre la base de dev locale, 90 tâches "Terminée" insérées temporairement (client réel non-démo) puis retirées après test.

| Fonction | Cas passant | Résultat | Cas bloquant | Résultat | Dernière validation |
|---|---|---|---|---|---|
| Tâches actives affichées en entier, sans pagination | `/admin/taches` (vue Liste, aucun filtre de statut), 6 tâches actives + 90 "Terminée" | ✅ Testé en navigateur : les 6 tâches actives présentes en page 1 **et** en page 2 de la section "Terminées" — jamais coupées par la pagination | — | — | 2026-08-24 |
| Pagination déplacée sur la seule section "Terminées" | Repli "Terminées (90)" déplié | ✅ Testé en navigateur : "Page 1 / 3" puis "Page 2 / 3" après clic "Suivant" (lien `?page=2`), contenu différent (tâches #90→#51 puis #50→#11) | — | — | 2026-08-24 |
| Comportement inchangé avec un statut précis filtré | `/admin/taches?status=termine` | ✅ Relu en code : bascule `paginateDoneOnly = isListe && !status` — avec un statut sélectionné, retombe sur l'ancien comportement (pagination de l'ensemble filtré, 40/page) | Filtre sur un statut actif (ex. "En cours") avec 0 résultat | ✅ Relu en code : `Math.max(1, Math.ceil(0/40))` → 1 page, pas de lien "Suivant" | 2026-08-24 |
| Absence de régression sur les autres vues | `/admin/taches?vue=kanban`, `?vue=calendrier`, `?vue=archivees` | ✅ Non ré-exercées en navigateur pour cet ajustement (aucune modification de leur chemin de code — `paginateDoneOnly` est toujours `false` hors vue Liste) | — | — | 2026-08-24 |

## Triage des vulnérabilités npm (2026-08-24)

`tsc --noEmit`, lint et `npm run build` propres après chaque étape. Détail du raisonnement dans `CAHIER_DES_CHARGES.md`.

| Fonction | Cas passant | Résultat | Cas bloquant | Résultat | Dernière validation |
|---|---|---|---|---|---|
| `npm audit fix` (sans `--force`) | 8 paquets corrigés, tous dans l'outillage Prisma CLI | ✅ `npm ls` confirme aucune dépendance de `dependencies` (runtime) touchée, seulement des transitives de `prisma`/`@prisma/*` | — | — | 2026-08-24 |
| Pipeline d'images Next après bump `next` 16.2.12 → 16.3.2 | Requête réelle sur `/_next/image?url=...` (page d'accueil, image Hero) | ✅ Testé en navigateur : HTTP 200, `content-type: image/jpeg`, 54 Ko — le `sharp` embarqué corrigé traite bien une image réelle | — | — | 2026-08-24 |
| Compatibilité des options de checksum S3 après bump `@aws-sdk/client-s3` 3.726.1 → 3.1117.0 | `src/lib/storage/s3.ts` (`requestChecksumCalculation`/`responseChecksumValidation: "WHEN_REQUIRED"`) | ✅ `tsc --noEmit` propre : les deux options existent toujours et type-checkent sur la nouvelle version du SDK | — | — | 2026-08-24 |
| Statut du blocage OVH ayant motivé le figeage à 3.726.1 | `gh issue view 781 --repo ovh/public-cloud-roadmap` | ✅ Ticket **fermé** (`closedAt: 2025-06-04`), OVH a mis à jour son Object Storage pour supporter les nouveaux en-têtes de checksum AWS SDK v3 | — | — | 2026-08-24 |
| Absence de régression générale (`tsc`/lint/build) | Après chaque étape du triage (fix simple, puis bump next+aws-sdk) | ✅ Propres à chaque étape | — | — | 2026-08-24 |

## Sélecteur de club — contact partagé entre plusieurs clients (2026-08-25)

`tsc --noEmit`, lint et `npm run build` propres. Testé en base locale avec deux vrais clients ("Client de démo" et un second créé pour l'occasion), un `Contact` partagé et deux mots de passe distincts sur les deux `ClientContact`, retirés après test.

| Fonction | Cas passant | Résultat | Cas bloquant | Résultat | Dernière validation |
|---|---|---|---|---|---|
| Bascule vers l'autre club | Connexion avec le mot de passe du club A, clic sur le sélecteur puis sur le nom du club B | ✅ Testé en navigateur : page d'accueil affiche "Bonjour Club Test B", données propres au club B (0 tâche, 0 € impayé) | — | — | 2026-08-25 |
| Étanchéité des données après bascule | Comparaison des deux vues (club A : 6 tâches / 800 € impayés ; club B : 0 / 0 €) | ✅ Aucune donnée du club A visible après bascule vers le club B, et inversement | — | — | 2026-08-25 |
| Bascule inverse (retour au club A) | Depuis le club B, sélecteur → nom du club A | ✅ Testé en navigateur : retour à "Bonjour Client de démo" avec les 6 tâches et les 800 € impayés d'origine | — | — | 2026-08-25 |
| Sélecteur invisible pour un contact non partagé | Tout contact n'ayant qu'un seul accès (cas normal, très large majorité) | ✅ Relu en code : `otherClients.length === 0` retombe sur un simple libellé texte, pas de `<details>` — vérifié que ça correspond au rendu d'avant cette fonctionnalité | — | — | 2026-08-25 |
| Garde-fou anti-usurpation (`switchClientSpace`) | — | — | Cible appartenant à un autre `Contact` que la session en cours | ✅ Relu en code (non exercé par une vraie requête forgée) : `target.contactId !== current.contactId` lève une erreur avant tout changement de session — la liste des options elle-même ne peut de toute façon afficher que les accès du même `Contact` (requête `contact.clientLinks`) | 2026-08-25 |
| Garde-fou : accès fermé ou invitation en attente | — | — | Cible avec `portalAccessEnabled=false` ou `passwordHash=null` | ✅ Relu en code : exclue à la fois de la liste affichée (filtre `where` de la requête) et de `switchClientSpace` (`canLogIn` revérifié côté serveur) — double filtrage, pas un simple masquage côté UI | 2026-08-25 |

## Pense-bête sur l'onglet Tâches (2026-08-27)

`tsc --noEmit` et lint propres. Testé en navigateur (Playwright, session admin réelle) contre une base Postgres locale, en mode production (`npm run build && npm start`).

| Fonction | Cas passant | Résultat | Cas bloquant | Résultat | Dernière validation |
|---|---|---|---|---|---|
| Ajout d'un item | Saisie + clic "Ajouter", puis saisie + touche Entrée | ✅ Testé en navigateur : les deux méthodes ajoutent l'item, visible immédiatement sans rechargement (état local optimiste) | Libellé vide (bouton "Ajouter" ou Entrée sans texte) | ✅ Vérifié par lecture de code : `label.trim()` vide fait sortir la Server Action sans rien créer (`if (!label) return` côté client, en plus du contrôle serveur) |
| Ordre d'affichage | Deux items ajoutés à la suite | ✅ Testé en navigateur : le plus récent apparaît en tête, conforme au choix confirmé (`sortOrder` décroissant) | — | — | 2026-08-27 |
| Persistance | Rechargement de la page après ajout | ✅ Testé en navigateur : l'item ajouté est toujours là après un `reload()` complet — bien écrit en base, pas seulement en état local | — | — | 2026-08-27 |
| Cocher un item | Clic sur la case à cocher | ✅ Testé en navigateur : l'item disparaît immédiatement de la liste (conforme au choix confirmé — pas de section "Terminé") | Item déjà supprimé entre-temps (ex. deux onglets ouverts) | ✅ Vérifié par lecture de code : `deleteMany` plutôt que `delete`, ne lève pas d'erreur si l'id n'existe déjà plus |
| Suppression bien effective côté serveur | Rechargement de la page après avoir coché un item | ✅ Testé en navigateur : l'item ne réapparaît pas après `reload()` — confirme que la Server Action a bien supprimé la ligne en base, pas juste masqué côté client | — | — | 2026-08-27 |
| Visible sur les 4 vues | `/admin/taches?vue=kanban`, `?vue=calendrier`, `?vue=archivees`, vue Liste par défaut | ✅ Testé en navigateur sur les 4 : le bloc "Pense-bête" est affiché à l'identique au-dessus du sélecteur de vue | — | — | 2026-08-27 |
| Absence de régression générale | Parcours des 4 vues + ajout/suppression pendant les tests | ✅ Aucune erreur 5xx ni erreur JavaScript relevée | — | — | 2026-08-27 |

## Lightbox livrable — fermeture au clic en dehors de l'image (2026-08-28)

`tsc --noEmit`, lint et `npm run build` propres. Testé en navigateur (admin, fiche tâche, livrable BAT réel) avec des vérifications d'état faites dans un appel séparé du clic (les deux dans le même appel donnaient parfois une lecture obsolète de l'état React, un artefact de méthode de test à ne pas reproduire — pas un défaut applicatif).

| Fonction | Cas passant | Résultat | Cas bloquant | Résultat | Dernière validation |
|---|---|---|---|---|---|
| Clic en dehors de l'image ferme l'aperçu | Clic sur le fond noir, en dehors de la zone de l'image | ✅ Testé en navigateur : l'aperçu se ferme | — | — | 2026-08-28 |
| Clic sur l'image elle-même ne ferme pas | Clic au centre exact de l'image affichée | — | Clic direct sur le média | ✅ Testé en navigateur : l'aperçu reste ouvert (`stopPropagation` déplacé sur l'élément média lui-même, plus sur son conteneur) | 2026-08-28 |
| Bouton "×" toujours fonctionnel | Clic sur la croix de fermeture | ✅ Testé en navigateur : ferme toujours l'aperçu (comportement inchangé) | — | — | 2026-08-28 |
| Bouton télécharger — comportement PC/mobile déjà différencié | Relecture de `DownloadButton` (livré le 2026-08-17) | ✅ Confirmé par lecture de code + échange avec le client : `navigator.share` détecté → feuille de partage (mobile) ; sinon `<a download>` classique (PC) — déjà exactement le comportement demandé, aucun changement nécessaire | — | — | 2026-08-28 |

## Onglet Facturation — récapitulatif PDF mensuel (2026-09-06)

`tsc --noEmit`, lint et `npm run build` propres. Testé en navigateur/base locale (deux tâches "Terminé" réelles insérées temporairement dans le mois testé, plus des cas hors périmètre, retirées après test) — PDF récupéré via `fetch` et relu visuellement (outil PDF) à chaque étape, pas seulement le code HTTP.

| Fonction | Cas passant | Résultat | Cas bloquant | Résultat | Dernière validation |
|---|---|---|---|---|---|
| Génération du PDF, tâches du mois choisi | Client + mois avec 2 tâches "Terminé" (dates d'évènement dans le mois) | ✅ PDF 200, `Content-Disposition: attachment`, les 2 tâches listées avec leur date, triées | — | — | 2026-09-06 |
| Exclusion d'une tâche hors statut | Même client/mois, 1 tâche supplémentaire au statut "En cours" | ✅ Sortie PDF strictement identique (même taille en octets) — la tâche non terminée n'apparaît pas | — | — | 2026-09-06 |
| Exclusion d'une tâche hors mois | Même client, 1 tâche "Terminé" avec date d'évènement le mois suivant | ✅ Sortie PDF identique — la tâche du mois suivant n'apparaît pas | — | — | 2026-09-06 |
| Onglet visible dans la nav admin | Barre de navigation `/admin/*` | ✅ Testé en navigateur : "Facturation" apparaît entre "Finances" et "Planning" | — | — | 2026-09-06 |
| Mois/client sans aucune tâche | Client réel, mois sans tâche "Terminé" | ✅ PDF 200, texte "Aucune tâche terminée pour ce client sur cette période.", "0 tâche réalisée" (singulier correct) | — | — | 2026-09-06 |
| Paramètres manquants | — | — | Requête sans `clientId`/`annee`/`mois` | ✅ 400, message texte explicite | 2026-09-06 |
| Client inexistant | — | — | `clientId` ne correspondant à aucun client | ✅ 404 | 2026-09-06 |
| Accès non-admin | — | — | Relecture de code : `getAdminSession()` en tête de route | ✅ 403 si aucune session admin — non réexercé par une requête non authentifiée réelle pour cette passe | 2026-09-06 |
| Export journalisé | Une génération réussie | ✅ Vérifié en base : ligne `AuditLogEntry` (`data_export`, nom de fichier en `targetLabel`) créée à chaque génération | — | — | 2026-09-06 |

**Bug trouvé et corrigé pendant cette passe** : la première version du composant PDF (`MonthlyTasksInvoiceDocument`) n'affichait aucune ligne de tâche ni le pied de page, malgré un sous-titre correct ("2 tâches réalisées") — un style react-pdf conditionnel sous forme de tableau (`style={index === 0 ? [styles.row, styles.rowFirst] : styles.row}`) faisait échouer silencieusement le calcul de mise en page de toute la section suivante, sans erreur HTTP (PDF 200 bien formé mais tronqué visuellement). Corrigé en supprimant ce style conditionnel (toutes les lignes partagent maintenant le même style, l'espacement du premier élément vient du conteneur englobant) — confirmé par relecture visuelle du PDF avant/après, pas seulement par le code HTTP.

### Ajustement : liste sans encadrés + colonne Type (2026-09-06)

`tsc --noEmit`, lint et `npm run build` propres. Vérifié via une session admin créée directement en base (jeton + hash SHA-256 insérés dans `Session`, retirée après test) puis `curl` — plus fiable que le passage par le navigateur pour récupérer un fichier binaire complet (une tentative de copier le PDF en base64 depuis la sortie du navigateur avait été tronquée par erreur lors d'un essai précédent dans cette même passe, détecté par une taille de fichier décodé trop petite — pas un défaut applicatif, une leçon de méthode).

| Fonction | Cas passant | Résultat | Cas bloquant | Résultat | Dernière validation |
|---|---|---|---|---|---|
| Rendu en liste, sans encadré | Génération avec 2 tâches | ✅ Relu visuellement : ligne d'en-tête (Tâche/Type/Évènement) + simples séparateurs horizontaux, aucun fond ni bordure arrondie par tâche | — | — | 2026-09-06 |
| Colonne Type, plusieurs types | Tâche avec deux types (Flyer + Motion) | ✅ Relu visuellement : "Flyer, Motion" affiché dans la colonne Type | — | — | 2026-09-06 |
| Colonne Type, aucun type | Tâche sans type assigné | ✅ Relu visuellement : "—" affiché plutôt qu'une cellule vide | — | — | 2026-09-06 |

## Raccourci récapitulatif mensuel sur la fiche client (2026-09-06)

`tsc --noEmit`, lint et `npm run build` propres. Testé en navigateur sur `/admin/clients/[clientId]`.

| Fonction | Cas passant | Résultat | Cas bloquant | Résultat | Dernière validation |
|---|---|---|---|---|---|
| Bouton visible, `clientId` pré-rempli | Ouverture de la fiche client, dépliage du menu "Récapitulatif mensuel (PDF)" | ✅ Testé en navigateur : champ caché `clientId` déjà rempli avec l'id de la fiche affichée, action pointant vers `/api/exports/facturation` | — | — | 2026-09-06 |
| Soumission avec le bon client | Choix d'un mois puis "Générer le PDF" | ✅ Requête réseau confirmée : `clientId`/`annee`/`mois` corrects transmis, réponse 200 | — | — | 2026-09-06 |

## Fusion des onglets Facturation et Finances dans Documents (2026-09-06)

`tsc --noEmit` (cache `.next` vidé, sinon des types obsolètes référençaient encore les pages supprimées), lint et `npm run build` propres. Testé en navigateur avec des factures réelles (payée, impayée, client de démo à exclure).

| Fonction | Cas passant | Résultat | Cas bloquant | Résultat | Dernière validation |
|---|---|---|---|---|---|
| Barre de navigation | Toute page `/admin/*` | ✅ 9 onglets, ni "Facturation" ni "Finances" | — | — | 2026-09-06 |
| 5 sections rendues avec données réelles | `/admin/documents` | ✅ Factures/Devis/Contrats, Documents Commercial/Société, Paiements sans facture, Récapitulatif mensuel (PDF), Finances — toutes affichées, Finances calculée juste (client de démo exclu du total malgré une facture de 9 999 € à son nom) | — | — | 2026-09-06 |
| Filtre Documents n'efface pas un filtre Finances actif | `?finAnnee=2026&finMois=7` puis application du filtre Statut "Payée" | ✅ URL résultante : `finAnnee=2026&finMois=7&status=paid` — les deux coexistent, vérifié via les champs cachés du formulaire avant soumission | — | — | 2026-09-06 |
| Filtre Finances n'efface pas un filtre Documents actif | Depuis l'état ci-dessus, lien "Réinitialiser" de la section Finances | ✅ `href="/admin/documents?status=paid"` — le filtre Documents survit, seul `finAnnee`/`finMois` est retiré (et inversement pour le "Réinitialiser" de Documents) | — | — | 2026-09-06 |
| Bascule Détaillé/Bacs préserve les deux jeux de filtres | Avec `status=paid` et `finAnnee/finMois` actifs | ✅ Liens "Détaillé"/"Bacs" contiennent les 5 paramètres | — | — | 2026-09-06 |
| Formulaire Facturation toujours fonctionnel | Génération PDF depuis la nouvelle section | ✅ 200, `content-type: application/pdf` | — | — | 2026-09-06 |
| Raccourci fiche client (`MonthlyRecapButton`) toujours fonctionnel | `/admin/clients/[clientId]` | ✅ Menu "Récapitulatif mensuel (PDF)" toujours présent et fonctionnel (pointe vers la même route API, non affectée par le déplacement de page) | — | — | 2026-09-06 |
| Anciennes URLs | — | — | `GET /admin/finances`, `GET /admin/facturation` | ✅ 404 standard Next.js dans les deux cas, rien de cassé | 2026-09-06 |
| Actions "Paiements sans facture" ne revalident plus une route morte | Relecture de code (`src/lib/actions/payment-records.ts`) | ✅ `revalidatePath("/admin/finances")` retiré des 4 fonctions, `revalidatePath("/admin/documents")` conservé (couvre déjà la section Finances fusionnée) | — | — | 2026-09-06 |

## Renommage Documents → Administratif + paiements sans facture sur la fiche client (2026-09-07)

`tsc --noEmit` (cache `.next` vidé), lint et `npm run build` propres. Testé en navigateur.

| Fonction | Cas passant | Résultat | Cas bloquant | Résultat | Dernière validation |
|---|---|---|---|---|---|
| Nav renommée | Toute page `/admin/*` | ✅ Onglet "Administratif" (plus "Documents") | — | — | 2026-09-07 |
| Nouvelle URL accessible | `/admin/administratif` | ✅ Titre de page "Administratif — Admin Mikko Visuel", contenu identique à l'ancienne page | — | — | 2026-09-07 |
| Paiement sans facture visible sur la fiche client | Enregistrement réel ajouté en base pour un client, puis fiche rechargée | ✅ Section "Paiements sans facture (1)" avec libellé/montant/statut affichés | — | — | 2026-09-07 |
| Action "Marquer comme payé" depuis la fiche client | Clic sur l'icône depuis cette nouvelle section | ✅ Vérifié en base : `paymentStatus` passé à `paid` | — | — | 2026-09-07 |
| Section masquée si aucun paiement | Client sans `PaymentRecord` | ✅ Testé en navigateur : section absente (même comportement que "Documents Commercial / Société") | — | — | 2026-09-07 |
| Anciennes URL/actions | — | — | `GET /admin/documents` | ✅ 404 standard Next.js | 2026-09-07 |

## Emails de facturation personnalisables + copie systématique (2026-09-07)

`tsc --noEmit`, lint et `npm run build` propres. Testé en base locale et en navigateur, envois réels déclenchés depuis `/admin/administratif` (transport console en local, pas de vrai Resend) — logs serveur relus pour confirmer le contenu exact envoyé, pas seulement le code retour.

| Fonction | Cas passant | Résultat | Cas bloquant | Résultat | Dernière validation |
|---|---|---|---|---|---|
| Réglages pré-remplis avec le texte actuel | `/admin/reglages`, section "Emails de facturation" | ✅ Les 4 champs sujet/corps affichent le texte fixe par défaut, CC pré-rempli `mikko.visuel@gmail.com` (backfillé par la migration sur la ligne `AppSettings` déjà existante) | — | — | 2026-09-07 |
| Personnalisation appliquée à un envoi réel | Sujet/corps "Envoi d'un document" modifiés, sauvegardés, puis "Envoyer le document" sur un vrai document | ✅ Log serveur : sujet et corps exacts du modèle personnalisé, placeholder `{fichier}` bien substitué | — | — | 2026-09-07 |
| CC systématique appliqué | Même envoi | ✅ Log serveur : `(copie : mikko.visuel@gmail.com)` sur l'email "Envoyer le document" et sur "Envoyer une relance" | — | — | 2026-09-07 |
| Relance non personnalisée reste inchangée | "Envoyer une relance" sur un document impayé, aucun réglage touché pour ce modèle | ✅ Log serveur : texte identique à l'ancien texte fixe, `{montant}` substitué (", 800,00 €") | — | — | 2026-09-07 |
| Champ vidé revient au texte par défaut | Réglage sauvegardé avec un champ modèle vidé | ✅ Relu en base : colonne repassée à `NULL`, l'email suivant utilise de nouveau le texte fixe (`?? DEFAULT_...`) | — | — | 2026-09-07 |
| Échappement HTML du corps personnalisé | Corps contenant `<script>alert(1)</script>` | — | Texte admin avec des caractères `<`/`>` | ✅ Log serveur : `&lt;script&gt;alert(1)&lt;/script&gt;` — neutralisé, ne casse pas le HTML de l'email (faille latente non couverte par la passe de sécurité du 2026-07-28, corrigée à cette occasion) | 2026-09-07 |
| CC désactivable | — | — | Champ CC vidé et sauvegardé | ✅ Relu en code : `settings.invoiceEmailCc \|\| undefined` — `cc` absent de l'appel `sendEmail` si la valeur est vide, non ré-exercé par un envoi réel pour cette passe | 2026-09-07 |

## Pièces jointes + aperçu avant envoi d'un document (2026-09-08)

`tsc --noEmit`, lint et `npm run build` propres. Testé en base locale et en navigateur (session admin réelle, transport email console) via `/admin/administratif`.

| Fonction | Cas passant | Résultat | Cas bloquant | Résultat | Dernière validation |
|---|---|---|---|---|---|
| Fenêtre de validation à l'ouverture | Clic sur "Envoyer le document" | ✅ Aperçu du sujet et du corps du mail affichés, identiques au texte réellement envoyé (mêmes fonctions de rendu que l'envoi), document de base listé "toujours incluse" | — | — | 2026-09-08 |
| Aperçu du récapitulatif mensuel | Case "Joindre le récapitulatif mensuel" cochée, année/mois choisis, "Aperçu" | ✅ Requête `GET /api/exports/facturation?...&preview=1` → 200, `content-disposition: inline`, PDF valide (1 page, contenu conforme au client/mois choisis) — vérifié par téléchargement direct (`curl` + session), le rendu inline en navigateur dépendant du visualiseur PDF du poste | — | — | 2026-09-08 |
| Envoi réel avec le document en pièce jointe | "Confirmer l'envoi" sur un document ayant un email de facturation | ✅ Log serveur : destinataire, CC (`mikko.visuel@gmail.com`), sujet/corps issus des modèles personnalisables, `[pièces jointes: <nom du fichier>]` ; `Document.sentAt` mis à jour et affiché ("Envoyé le ...") après revalidation | — | — | 2026-09-08 |
| Fichier introuvable en stockage | — | — | Document dont la clé de stockage ne correspond à aucun fichier réel (données de test antérieures à cette fonctionnalité) | ✅ Page d'erreur générique de l'admin (`ENOENT` journalisé côté serveur), pas de fuite de la trace ; corrigé pour le test en reconstituant le fichier manquant, hors périmètre de cette fonctionnalité | 2026-09-08 |
| Bouton absent sans email de facturation | Client sans `billingEmail` | ✅ "Pas d'email de facturation" affiché à la place du bouton (comportement déjà existant, non régressé) | — | — | 2026-09-08 |
| Documents Commercial/Société proposables | — | — | Aucun `CompanyDocument` en base au moment du test | ⚠️ Section "Documents Commercial / Société" de la fenêtre correctement absente (rendu conditionnel vérifié en code et en navigateur), mais la case à cocher + son aperçu (`?preview=1` sur `/api/fichiers/documents-societe/[id]`) n'ont pas pu être exercés avec un vrai fichier faute de `CompanyDocument` existant dans les données locales — à confirmer à la première ouverture avec un RIB réellement présent | 2026-09-08 |
| Ajout d'un PDF depuis l'ordinateur | — | — | Sélection d'un fichier via le bouton "Ajouter un PDF" | ⚠️ Non exercé en conditions réelles : outil de session sans sélecteur de fichier natif (même limite que la validation par signature binaire ci-dessous). Vérifié par lecture de code : aperçu créé/révoqué correctement (`URL.createObjectURL`/`revokeObjectURL`, un seul objet par fichier), filtrage côté serveur des entrées `File` fantômes (`size > 0`), lecture identique au document de base (`Buffer.from(await file.arrayBuffer())`) | 2026-09-08 |
| Portée "Envoyer une relance" inchangée | Clic sur "Envoyer une relance" | ✅ Reste un envoi direct en un clic, sans fenêtre de validation ni pièce jointe (comportement volontairement non modifié, confirmé par le client avant de coder) | — | — | 2026-09-08 |

## Branchement de la recherche de prospects par IA (2026-09-08)

Aucun changement de code — fonctionnalité déjà livrée et masquée proprement en l'absence de `ANTHROPIC_API_KEY`. Testé en conditions réelles (local, vraie clé, vraie requête facturée par Anthropic) plutôt que par lecture de code seule, la clé n'ayant pas d'équivalent "mode console" gratuit.

| Fonction | Cas passant | Résultat | Cas bloquant | Résultat | Dernière validation |
|---|---|---|---|---|---|
| Variable posée en local | `ANTHROPIC_API_KEY` ajoutée à `.env` | ✅ Bouton "Rechercher des prospects (IA)" apparaît sur `/admin/prospection` (masqué avant) | — | — | 2026-09-08 |
| Recherche réelle bout en bout | Requête "graphistes freelance indépendants à Lyon, actifs sur Instagram", limite 2 | ✅ "2 prospects ajoutés." — noms, sociétés, ville et Instagram réels trouvés (un site web identifié), `source: "recherche_ia"`, note horodatée avec la requête d'origine, vérifié directement en base | — | — | 2026-09-08 |
| Champs non trouvés jamais inventés | Même recherche | ✅ Téléphone/email laissés `null` en base pour les deux prospects plutôt qu'une valeur devinée — conforme à la consigne stricte du prompt système | — | — | 2026-09-08 |
| Variable posée en production | `scalingo env-set ANTHROPIC_API_KEY=...` puis redémarrage | ✅ `scalingo ps` : conteneur `web-1` `running`, logs de démarrage propres (seul avertissement pré-existant et non lié : dépréciation SSL `pg`) | — | — | 2026-09-08 |
| Recherche IA en production | — | — | Non ré-exercée en production pour cette passe (même code que le test local, déjà validé avec la même clé réelle ; éviter une seconde requête facturée redondante) | ⚠️ À confirmer à la première recherche réelle depuis l'admin en production | 2026-09-08 |

## Qualification enrichie de la recherche de prospects par IA (2026-09-08)

`tsc --noEmit`, lint et `npm run build` propres. Testé en conditions réelles (base locale, vraie clé, deux recherches facturées avec des requêtes différentes pour éviter tout effet de déduplication avec les tests précédents).

| Fonction | Cas passant | Résultat | Cas bloquant | Résultat | Dernière validation |
|---|---|---|---|---|---|
| Colonnes auparavant vides désormais renseignées | Requête "boutiques de vêtements indépendantes à Bordeaux, actives sur Instagram", limite 2 | ✅ Les 2 prospects trouvés ont `city`, `instagramUrl` et `activityLevel` renseignés en base — vérifié directement (`Le Bouscat`/`Bordeaux`, URLs de profil complètes, `"Actif"`) et à l'écran (colonnes "Ville"/"Activité" du tableau) | — | — | 2026-09-08 |
| Régression sur les prospects trouvés avant la correction | Comparaison avec les 2 prospects de la recherche précédente (2026-09-07, même code de test) | ✅ Toujours `—` pour ces champs (non retouchés rétroactivement, comme attendu — seules les nouvelles recherches bénéficient du prompt enrichi) | — | — | 2026-09-08 |
| Carte de prospection alimentée | Même recherche | ✅ Badge "1" apparu sur la région Nouvelle-Aquitaine (jusque-là aucun prospect IA n'apparaissait sur la carte, `city` étant toujours vide) | — | — | 2026-09-08 |
| Qualification concrète en note | Même recherche | ✅ `matchReason` fondé sur des indices réels observés (ex. "communauté Instagram établie (6 046 abonnés, 52 publications)... site e-commerce au design très générique") plutôt qu'une justification générique, ajouté à la note du prospect | — | — | 2026-09-08 |
| Règle "jamais deviné" toujours respectée | Même recherche | ✅ `whatsappUrl` resté `null` pour les deux (aucun lien affiché publiquement trouvé) plutôt que construit depuis le téléphone trouvé par ailleurs — comportement voulu, vérifié en base | — | — | 2026-09-08 |
| Coût/latence de la recherche enrichie | — | — | Plus de champs à documenter + plus d'appels de recherche web autorisés (8 → 14) | ⚠️ Latence similaire à l'ancien prompt sur ce test (~26 s pour 2 résultats, contre ~26,6 s avant) — non mesuré sur une limite plus haute (8-15 résultats), où le coût/temps pourrait augmenter davantage ; à surveiller à l'usage réel | 2026-09-08 |

## Déduplication renforcée des prospects — recherche IA + import (2026-09-08)

`tsc --noEmit`, lint et `npm run build` propres. Testé par 13 cas unitaires directs (`buildDedupKeys`/`isDuplicate`/`addToIndex`, retirés après vérification — pas de suite de tests permanente dans ce projet), puis en conditions réelles (base locale, vraie clé, une recherche facturée).

| Fonction | Cas passant | Résultat | Cas bloquant | Résultat | Dernière validation |
|---|---|---|---|---|---|
| Normalisation Instagram | `@Handle`, URL de profil complète | ✅ Les deux formats donnent le même handle normalisé | — | — | 2026-09-08 |
| Normalisation site | `https://www.Exemple.fr/`, `exemple.fr` | ✅ Même nom d'hôte dans les deux cas | — | — | 2026-09-08 |
| Normalisation téléphone | `+33 6 12 34 56 78`, `06 12 34 56 78` | ✅ Même suite de chiffres dans les deux cas | — | — | 2026-09-08 |
| Doublon détecté via un champ différent de celui déjà en base | Prospect en base avec `instagram` seul ; candidat avec seulement `instagramUrl` (même compte) | ✅ Détecté comme doublon (non détecté par l'ancienne comparaison stricte) | — | — | 2026-09-08 |
| Doublon détecté via le site (format différent) | Site en base sans "www.", candidat avec "www." + majuscules | ✅ Détecté comme doublon | — | — | 2026-09-08 |
| Doublon détecté via le téléphone (format différent) | Téléphone en base au format local, candidat au format international | ✅ Détecté comme doublon | — | — | 2026-09-08 |
| Repli nom+ville sans aucun identifiant commun | Même nom et même ville, aucun email/Instagram/site/téléphone en commun | ✅ Détecté comme doublon | — | — | 2026-09-08 |
| Entité réellement différente | Nom, ville, tous identifiants différents | — | — | ✅ Non marquée comme doublon (pas de faux positif) | 2026-09-08 |
| Doublon intra-lot (même appel IA) | Deux résultats du même appel citant la même entité sous deux formats | ✅ Détecté (jamais géré avant cette révision pour la recherche IA) | — | — | 2026-09-08 |
| Bout en bout, recherche IA réelle | Relance de la requête "boutiques de vêtements indépendantes à Bordeaux" (même que la veille) | ✅ "1 prospect ajouté, 1 doublon ignoré" — le prospect déjà en base (Boutique Addict) non réinséré, vérifié en base (toujours 1 seule ligne), la nouvelle entité trouvée (Kalika Studio) bien ajoutée | — | — | 2026-09-08 |

## Quatrième passe de performance — mémoire du conteneur (2026-09-08)

`tsc --noEmit`, lint et `npm run build` propres. Diagnostic mené sur la production réelle (`scalingo stats`/`logs`), pas seulement en local — la fuite en question ne se manifeste que sous charge/temps d'exécution réels, invisible sur un poste de dev.

| Fonction | Cas passant | Résultat | Cas bloquant | Résultat | Dernière validation |
|---|---|---|---|---|---|
| Constat initial | `scalingo stats` (conteneur actif depuis ~7h) | ✅ 100 % mémoire (512/512 Mo), CPU 2 % — mesuré deux fois à quelques minutes d'écart, résultat stable | — | — | 2026-09-08 |
| Cause corrélée dans les logs | `scalingo logs` sur la même fenêtre | ✅ Erreurs de connexion base répétées (`ECONNRESET`, "Connection terminated unexpectedly", TLS jamais établi) sur des pages publiques (portfolio, accueil) | — | — | 2026-09-08 |
| Mitigation immédiate | `scalingo restart` | ✅ Mémoire retombée à 63 % (328/512 Mo) juste après redémarrage | — | — | 2026-09-08 |
| `sharp.cache(false)` appliqué | `node -e` local avec les mêmes appels que `instrumentation.ts` | ✅ `sharp.cache()` renvoie `max: 0` sur les trois compteurs (mémoire/fichiers/items) après l'appel | — | — | 2026-09-08 |
| `sharp.concurrency(1)` appliqué | Même test | ✅ `sharp.concurrency()` renvoie `1` après l'appel | — | — | 2026-09-08 |
| Purge des sessions expirées | 24 sessions expirées accumulées en base locale (tokens de test créés pendant cette session) | ✅ `deleteMany` en a supprimé exactement 24, `count` des expirées repasse à 0 | — | — | 2026-09-08 |
| Sessions valides non touchées | Même purge | — | — | ✅ Aucune session non expirée supprimée (vérifié par le compte après/avant sur les seules lignes `expiresAt < now`) | 2026-09-08 |
| Nouvelle route cron protégée | `GET /api/cron/purge-sessions` sans en-tête | — | Requête sans `Authorization` | ✅ 401 (même garde que les crons existants, code identique à `purge-deliverables`) | 2026-09-08 |
| Build de production | `npm run build` | ✅ Nouvelle route `/api/cron/purge-sessions` listée, aucun avertissement de bundling Edge sur `instrumentation.ts` (import dynamique de `sharp`, même pattern que `error-alert`) | — | — | 2026-09-08 |
| Preuve définitive (mémoire stable dans la durée) | — | — | Non observable dans le temps d'une session | ⚠️ **Pas encore confirmé** : les deux corrections sont posées et mesurées individuellement, mais la vraie preuve de la fuite corrigée (mémoire qui reste stable sur plusieurs heures/jours au lieu de remonter à 100 %) demande une observation dans la durée après déploiement, via `scalingo stats`. À surveiller par le client ou lors d'une prochaine session. | 2026-09-08 |

## Pré-remplissage des formulaires depuis Mikko Hub (2026-09-12)

Code développé par une autre session Claude Code (branche `claude/hub-bridge`, sans PR), relu en détail puis fusionné dans `main` après confirmation du client. `tsc --noEmit`, lint et `npm run build` propres après fusion. Testé en navigateur (base locale, session admin réelle).

| Fonction | Cas passant | Résultat | Cas bloquant | Résultat | Dernière validation |
|---|---|---|---|---|---|
| Pré-remplissage "Nouveau prospect" | `/admin/prospection/nouveau?nom=...&email=...&societe=...&telephone=...&notes=...` | ✅ Nom, Entreprise, Téléphone, Email et Notes affichés pré-remplis dans le formulaire, vérifié à l'écran (capture) | — | — | 2026-09-12 |
| Pré-remplissage "Nouveau client" | `/admin/clients/nouveau?nom=...&email=...&notes=...` | ✅ Nom, Email de facturation et Notes internes affichés pré-remplis, vérifié à l'écran (capture) | — | — | 2026-09-12 |
| Comportement inchangé sans paramètre | — | — | `/admin/prospection/nouveau` sans query string | ✅ Formulaire entièrement vide (placeholders uniquement), identique au comportement d'avant cette fusion | 2026-09-12 |
| Champs non couverts par le pré-remplissage | Même requête prospect | ✅ Adresse, Ville, Activité, Instagram, Site web, Lien Instagram, Lien WhatsApp, Statut (défaut "À faire") et Date de relance (défaut habituel) tous inchangés — seuls les 5 champs prévus sont affectés | — | — | 2026-09-12 |

## Cinquième passe de performance — mémoire native (2026-09-13)

`tsc --noEmit`, lint et `npm run build` propres. Diagnostic mené sur la production réelle (`scalingo stats`/`logs`/`run`), et mesures faites **avant** d'agir : la première hypothèse a été écartée par la mesure, pas retenue par confort.

| Fonction | Cas passant | Résultat | Cas bloquant | Résultat | Dernière validation |
|---|---|---|---|---|---|
| Constat de reprise du problème | `scalingo stats`, conteneur actif depuis ~19 h | ✅ 95 % (489/512 Mo), CPU 0 % — le correctif du 2026-09-08 n'a pas suffi | — | — | 2026-09-13 |
| Le site n'est pas en panne pour autant | `curl` sur accueil, page pilier, connexion espace client | ✅ 3 × HTTP 200, première réponse en 60 / 261 / 60 ms — dégradation par à-coups, pas indisponibilité | — | — | 2026-09-13 |
| Absence de crash mémoire | Journaux des derniers jours | ✅ Aucun kill (code 137) ; seuls arrêts = déploiements (code 143 / SIGTERM) | — | — | 2026-09-13 |
| Hypothèse "Node ignore la limite du conteneur" | `scalingo run` sur conteneur de même taille | — | Hypothèse à vérifier avant d'agir | ✅ **Infirmée** : `heap_size_limit` = 259 Mo alors que `os.totalmem()` = 56 234 Mo — Node est déjà contraint. Un `NODE_OPTIONS=--max-old-space-size` aurait été inutile | 2026-09-13 |
| Localisation de la mémoire manquante | Déduction depuis les deux mesures précédentes | ✅ Tas JS plafonné à 259 Mo contre 489 Mo de RSS → ~230 Mo **hors tas** (natif), donc pas une fuite d'objets JavaScript | — | — | 2026-09-13 |
| Conditions de fragmentation glibc | `scalingo run` (cœurs + variables) | ✅ 8 cœurs, `MALLOC_ARENA_MAX` non défini → jusqu'à 64 arènes possibles ; cause classique avec libvips (`sharp`) | — | — | 2026-09-13 |
| Plafond d'arènes appliqué | `scalingo env` après pose | ✅ `MALLOC_ARENA_MAX=2` présent, conteneur redémarré par le déploiement | — | — | 2026-09-13 |
| Sonde mémoire accessible à l'admin | `GET /api/admin/memoire` en production | ✅ Route déployée et listée au build | Requête sans session admin | ✅ HTTP 403 (même garde que `/api/admin/search`) — ces chiffres d'infrastructure ne sont pas publics | 2026-09-13 |
| Preuve que le plafond d'arènes règle le problème | — | — | Non observable dans le temps d'une session | ⚠️ **Pas encore confirmé.** Au redéploiement le conteneur repart à 297 Mo, ce qui ne prouve rien (un conteneur frais est toujours bas). Seule preuve valable : la courbe sur plusieurs heures/jours. Si la mémoire replafonne nettement sous 489 Mo → correctif validé ; sinon, `/api/admin/memoire` dira quelle part (tas / tampons / natif) grossit | 2026-09-13 |

## Module Community management — livraison 1 (2026-09-18)

`tsc --noEmit`, lint et `npm run build` propres. Parcours complet testé en navigateur (dev local, vraies sessions admin et client), en base et par `curl` — y compris les fichiers réellement envoyés par le sélecteur du formulaire. Conversions horaires testées sous `TZ=UTC` (comme la production) et sous un fuseau volontairement hostile (`America/New_York`).

| Fonction | Cas passant | Résultat | Cas bloquant | Résultat | Dernière validation |
|---|---|---|---|---|---|
| Heure de Paris | "2026-09-24T18:00" (été), "2026-12-24T18:00" (hiver), veille/lendemain du changement d'heure, 00 h 30 | ✅ 12/12 vérifications (instant exact, aller-retour saisie, jour du calendrier) sous UTC et sous New York | Saisie vide ou au mauvais format | ✅ `null`, pas de date inventée | 2026-09-18 |
| Création d'une publication | Carrousel Instagram + Facebook, samedi 26/09 18 h | ✅ Stockée à `16:00Z` (= 18 h Paris), affichée "sam. 26 sept., 18:00", redirection vers la fiche | Aucun réseau coché ; client absent (garde du navigateur retirée) | ✅ "Choisissez au moins un réseau." / "Choisissez un client." renvoyés par le serveur | 2026-09-18 |
| Saisie conservée après une erreur | Même formulaire, erreur serveur provoquée | ✅ Titre, réseaux cochés, format (liste déroulante), date, texte et hashtags tous conservés | Version initiale du formulaire (`<form action>`) | ❌ puis ✅ **Défaut React 19 trouvé et corrigé** : saisie effacée après l'erreur, et liste déroulante affichant "Post" alors que l'état interne gardait "Carrousel" — envoi manuel désormais | 2026-09-18 |
| Visuels | 2 JPEG envoyés par le sélecteur du formulaire | ✅ Ajoutés dans l'ordre, vignette WebP (200), fichier complet avec `Accept-Ranges` | Faux JPEG (texte) ; PDF | ✅ "le contenu du fichier ne correspond pas à son type déclaré" / "format non autorisé", rien ajouté | 2026-09-18 |
| Ordre du carrousel | Flèche "reculer" sur le 1er visuel | ✅ Ordre inversé, visible aussi côté client ; flèches désactivées aux extrémités | — | — | 2026-09-18 |
| Cloisonnement des fichiers | Admin sur un visuel | ✅ 200 | Anonyme ; client alors que la publication est un brouillon | ✅ 403 / 403 — et 200 pour ce client une fois la publication soumise | 2026-09-18 |
| Brouillons invisibles côté client | — | — | Publication au statut "Idée" | ✅ Page client vide, **onglet "Réseaux sociaux" absent** | 2026-09-18 |
| Envoi en validation | "Envoyer au client pour validation" | ✅ Statut "À valider", email au contact du client (titre, heure de Paris, lien), onglet client visible avec pastille "1" | — | — | 2026-09-18 |
| Demande de modification (client) | Motif saisi | ✅ Section "En cours de modification" avec le motif, pastille retirée, email à l'admin avec le motif (apostrophes échappées) et le lien | Motif vide (garde du navigateur retirée) | ✅ "Le motif est requis." (serveur) | 2026-09-18 |
| Renvoi en validation | Depuis "À modifier" | ✅ Bandeau du motif affiché avant, effacé après | — | — | 2026-09-18 |
| Validation (client) | "Valider la publication" | ✅ Section "Validées, à venir", email à l'admin, "Validée par Compte de démo le ven. 18 sept., 06:45" | — | — | 2026-09-18 |
| Validation au nom du client | Accord obtenu hors de l'app | ✅ "Validée par Mikko (au nom du client)" | — | — | 2026-09-18 |
| Rappel "à publier" | Date repassée dans le passé via le formulaire | ✅ `{"sentCount":1}` puis `{"sentCount":0}` (pas de doublon), email à l'admin, pastille "Réseaux 1", section "À publier maintenant (1)" | Sans secret / mauvais secret ; date encore future | ✅ 401 / 401 ; `{"sentCount":0}` | 2026-09-18 |
| Marquer comme publiée | Lien Instagram | ✅ Statut "Publié", lien affiché, pastille retirée | Lien sans `https://` (garde du navigateur retirée) | ✅ "Lien invalide…", statut inchangé, **lien tapé conservé dans le champ** | 2026-09-18 |
| Revenir en rédaction | Publication marquée publiée par erreur | ✅ Statut "Rédaction", validation et lien effacés | — | — | 2026-09-18 |
| Calendrier admin | Vue Calendrier filtrée sur Instagram | ✅ Publication au bon jour ; mois précédent/suivant **conservent la vue et le filtre** | Non-régression du calendrier des tâches (composant modifié) | ✅ Lien "Suivant" identique à avant (`?vue=calendrier&mois=…`) | 2026-09-18 |
| Suppression | "Supprimer la publication" | ✅ Retour à la liste, 0 publication et 0 média en base, **fichiers effacés du stockage** | — | — | 2026-09-18 |
| Tâches planifiées regroupées | Simulation bash des 4 commandes de `cron.json`, `curl` remplacé par un appel qui échoue | ✅ Chaque tâche regroupée exécute bien ses deux appels, même si le premier échoue | Premier déploiement avec 6 tâches | ❌ puis ✅ Refusé par Scalingo ("max is 5") — corrigé en regroupant à 4 tâches | 2026-09-18 |
| Espace de démonstration | — | — | Validation / refus depuis le compte de démo public | ⚠️ Vérifié par lecture de code uniquement (`assertNotDemo` en tête des deux actions, boutons remplacés par un message) ; le client de démo est de plus exclu du sélecteur de création | 2026-09-18 |
| Publication d'un autre client | — | — | Valider/refuser une publication d'un autre client | ⚠️ Vérifié par lecture de code uniquement (comparaison `clientId` avant toute écriture) — une seule base de test avec un seul client actif | 2026-09-18 |

## Formulaires qui ne perdent plus la saisie après une erreur (2026-09-18)

`tsc --noEmit`, lint et `npm run build` propres. 44 formulaires convertis par script (arrêt au moindre fichier non conforme : aucun), puis relus. Testé en navigateur sur des formulaires représentatifs de chaque catégorie. Les pages de connexion n'ont pas été exercées en navigateur (aucune saisie de mot de passe par la session de test) — elles utilisent exactement le même branchement.

| Fonction | Cas passant | Résultat | Cas bloquant | Résultat | Dernière validation |
|---|---|---|---|---|---|
| Formulaire d'édition | Fiche prospect : nom, ville, email et statut (liste déroulante) modifiés | — | Email invalide (garde du navigateur retirée pour atteindre le serveur) | ✅ "Adresse email invalide." ; **nom, ville, email tapé et statut choisi tous conservés** | 2026-09-18 |
| Formulaire vidé après succès | Ajout manuel de 45 min sur une tâche | ✅ Session ajoutée, formulaire vidé (date revenue à aujourd'hui, durée vide), aucune erreur affichée | Durée de −5 min | ✅ "La durée doit être d'au moins 1 minute." ; date et durée conservées | 2026-09-18 |
| Formulaire qui se vidait déjà lui-même | Ajout d'un élément à la liste des catégories de client | ✅ Élément créé, champ "Nouveau libellé" vidé | — | — | 2026-09-18 |
| Envoi avant que la page soit interactive | HTML rendu par le serveur (fiche prospect, page de connexion admin) | ✅ Toutes les balises `<form>` en `method="POST"` vers l'action serveur — jamais en GET avec les champs (mot de passe compris) dans l'URL | — | — | 2026-09-18 |
| Données de test | — | ✅ Session de 45 min et élément de liste supprimés après le test | — | — | 2026-09-18 |

## Module Community management — livraison 2 (2026-09-18)

`tsc --noEmit`, lint complet et `npm run build` propres. Testé en navigateur (dev local, vraies sessions admin et client), en base, par `curl` et par la route cron réelle, sur un client de test dédié ("ZZ Test CM L2") **supprimé après les tests avec ses fichiers**. Calculs de dates testés sous `TZ=UTC` (comme la production), `America/New_York` et `Asia/Tokyo`. Un vrai appel à l'API Anthropic a été fait pour la rédaction assistée.

| Fonction | Cas passant | Résultat | Cas bloquant | Résultat | Dernière validation |
|---|---|---|---|---|---|
| Saisie de date stricte | Dates valides, été/hiver, changement d'heure | ✅ 23/23 sous les 3 fuseaux | "25:00", "30 février" | ✅ Refusées (`null`) — avant ce lot, reportées silencieusement au lendemain / au 2 mars | 2026-09-18 |
| Occurrence et heure de rappel d'un créneau | Jeudi 18 h vu du vendredi ; rappel 3 j avant ; créneau le soir même ; lundi après le passage à l'heure d'hiver | ✅ 9/9 sous les 3 fuseaux (jeu. 24 à 18 h, rappel lun. 21 à 8 h, 17:00Z en hiver, rappel sam. 24/10 à 06:00Z) | Créneau à 7 h rappelé le jour même | ✅ Rappel avancé à 6 h (8 h tomberait après le créneau) | 2026-09-18 |
| Rappel des créneaux (tâche horaire) | 4 créneaux : samedi (dû), dimanche (déjà couvert), jeudi (trop tôt), un en pause | ✅ `{"slotReminderCount":1,"coveredSlotCount":1}` — email pour le samedi seul, lien pré-rempli correct (`&amp;` échappé) | 2ᵉ passage immédiat ; sans secret | ✅ `{"slotReminderCount":0,"coveredSlotCount":0}` (pas de doublon) ; 401 | 2026-09-18 |
| Pré-remplissage depuis le lien du rappel | Client, titre, format "reel", réseaux instagram+tiktok, date | ✅ Tous les champs remplis, date 19/09 18:00 | Réseau inconnu "bidon" dans l'URL | ✅ Ignoré, les deux autres cochés | 2026-09-18 |
| Bibliothèque dans le formulaire | Modèle inséré, groupe de hashtags ajouté deux fois sur "#Techno #fete" | ✅ Modèle dans le texte, compteur à jour (41), hashtags "#Techno #fete #lyon #clubbing" (**ni doublon ni casse différente**) ; rappel de la ligne éditoriale affiché | — | — | 2026-09-18 |
| Rédaction assistée par IA | Titre "Flyer du samedi", brouillon = modèle, ton "festif, tutoiement" | ✅ Légende au tutoiement avec emojis, **repères [date] / [lieu] conservés sans rien inventer**, 10 hashtags dont ceux du client ; "Utiliser ce texte" remplace le texte | Titre vide | ✅ "Donnez d'abord un titre (le sujet de la publication)." ; texte déjà saisi conservé | 2026-09-18 |
| Rédaction IA sans clé | — | — | `ANTHROPIC_API_KEY` absente | ⚠️ Vérifié par lecture de code uniquement (même garde que la recherche de prospects, message explicite, aucun appel) | 2026-09-18 |
| Création puis modification | Publication créée depuis le formulaire pré-rempli + texte IA | ✅ Redirection vers la fiche, tous les champs enregistrés ; bibliothèque et lien "Réglages réseaux" présents en modification | — | — | 2026-09-18 |
| Page Réglages réseaux | Affichage d'un client complet | ✅ 4 créneaux avec prochaine occurrence ("En pause" pour l'inactif), septembre "1 350 +150", engagement 650 ÷ 10 000 = "6,5 %" | Accès avec une session client | ✅ 307 vers `/admin/connexion` | 2026-09-18 |
| Formulaires de la page Réglages | Créneau ajouté (formulaire vidé) ; ligne éditoriale et ton enregistrés ; septembre ressaisi | ✅ "Créneau ajouté" ; "Enregistré" ; **septembre remplacé, pas dupliqué** (toujours 2 mois) — portée laissée vide affichée "—" et engagement "—" | Créneau sans réseau ; abonnés à −5 | ✅ "Choisissez au moins un réseau." et "Un chiffre ne peut pas être négatif." — **saisie conservée** dans les deux cas | 2026-09-18 |
| Pause et suppression | Créneau mis en pause ; modèle de texte supprimé | ✅ "En pause" affiché ; modèle retiré, compteur à 0 | — | — | 2026-09-18 |
| Rapport mensuel PDF | Septembre : 3 publications publiées dont 2 avec visuel | ✅ PDF 200, nom `rapport-reseaux-<client>-2026-09.pdf`, KPI + évolution "+200", vignettes JPEG, extraits de légende tronqués, liens ; publication du **1er oct. 0 h 30 Paris (30/09 22:30 UTC) absente de septembre et présente en octobre** | Sans session ; session client ; `mois=13` ; client inconnu | ✅ 403 ; 403 ; 400 avec message ; 404 | 2026-09-18 |
| Séparateur de milliers du PDF | "1 400" | ❌ puis ✅ **Défaut trouvé à l'œil sur le premier PDF** : "1/400" (espace fine U+202F absente de Clash Display) — remplacée par une espace normale | Mois sans chiffres saisis | ✅ "—" partout, pas de 0 inventé | 2026-09-18 |
| Création depuis une tâche | Tâche avec 2 JPEG finaux + 1 BAT + 1 PDF final | ✅ Bouton "(2 visuels)", publication "carrousel" avec les 2 visuels dans l'ordre, "Créée depuis la tâche…" ; **clés de stockage distinctes des livrables** (copies) | BAT et PDF | ✅ Ignorés | 2026-09-18 |
| Grille Instagram | Client choisi | ✅ Plus récente d'abord (1/10, 20/09, 19/09, 3/09…), dates prévues affichées sur les non publiées, **publication sans date exclue** | Aucun client choisi | ✅ Message "Choisissez un client…" | 2026-09-18 |
| Aperçu côté client | Session d'un contact du client | ✅ Aperçu Instagram, compteur "1/2", "plus", texte complet dépliable ; publications "à valider" et "publiées" visibles | Brouillons ("Idée", "Rédaction") ; données internes | ✅ Absents ; ni ligne éditoriale ni hashtags du client affichés | 2026-09-18 |
| Données de test | — | ✅ Client de test, publications, médias (base + 4 fichiers de stockage), tâche, contact et sessions supprimés ; scripts temporaires effacés | — | — | 2026-09-18 |

## Réseaux — catégories, notes, créations demandées, calendrier (2026-09-18)

`tsc --noEmit`, lint complet et `npm run build` propres. Testé en navigateur (dev local, vraies sessions admin et client), par `curl` et en base, sur un client de test ("ZZ Test CM L3") avec un contact client et une tâche normale témoin — **tout supprimé après les tests**, fichiers compris.

| Fonction | Cas passant | Résultat | Cas bloquant | Résultat | Dernière validation |
|---|---|---|---|---|---|
| Liste "Catégories de publication" | Migration + `/admin/listes` | ✅ Liste présente, 3 valeurs (Flyer soirée, Contenu food, Contenu club) | — | — | 2026-09-18 |
| Catégorie d'une publication | "Flyer soirée" à la création, puis "Contenu food" en modification | ✅ Badge sur la fiche et la carte, ligne dans le calendrier ; filtre `categorie=contenu-food` montre la publication, `flyer-soiree` ne la montre plus | Identifiant de catégorie falsifié dans le formulaire | ✅ "Catégorie inconnue.", rien d'enregistré | 2026-09-18 |
| Demande de création à la création | Case cochée + type "Graphisme", publication prévue le 26/09 | ✅ Publication + tâche interne "Réseaux — …", type Graphisme, statut Nouveau, **échéance 23/09** (3 jours avant) | Case cochée sans type (garde du navigateur retirée) | ✅ "Choisissez le type de création à demander." — **ni publication ni tâche créées**, catégorie/case/titre conservés | 2026-09-18 |
| Demande depuis la fiche | Nouvelle demande "Vidéo" une fois la première terminée | ✅ 2ᵉ tâche interne créée, formulaire masqué tant qu'elle est en cours | Même demande envoyée depuis un 2ᵉ onglet ouvert avant | ✅ "Une création est déjà en cours pour cette publication." — toujours 2 tâches en base, pas 3 | 2026-09-18 |
| Tâche invisible du client | Tâche normale témoin | ✅ Toujours visible dans Suivi et Calendrier du client | Tâche interne vue par le client : pages Suivi, Calendrier, Livrables, À valider, Accueil ; fiche directe ; fichier direct | ✅ Absente des 5 pages ; fiche **404** ; fichier **403** (200 pour l'admin) | 2026-09-18 |
| Emails client | — | — | Tâche interne mise "À valider" puis "Terminé" | ✅ **0 email** au contact du client (`EmailLog` vide pour son adresse) | 2026-09-18 |
| Visuels ajoutés au passage "Terminé" | Tâche avec 1 PNG final + 1 BAT | ✅ Le PNG final copié dans les visuels (BAT exclu), "fichiers finaux ajoutés aux visuels le …" sur la fiche | Tâche repassée "En cours" puis "Terminé" | ✅ **Pas de doublon** (toujours 1 visuel, date d'import inchangée) | 2026-09-18 |
| Avancement sur les cartes | Liste et calendrier Réseaux | ✅ "Flyer soirée · Création : Nouveau · 1 note" sur la carte ; catégorie et "Création : …" dans la case du calendrier | — | — | 2026-09-18 |
| Repères côté Tâches | Liste des tâches ; fiche de la tâche interne | ✅ Badge "Interne" ; bandeau "Tâche interne — le client ne la voit pas" avec lien vers la publication ; bouton "Créer une publication" masqué | — | — | 2026-09-18 |
| Notes internes | Note ajoutée, 2ᵉ note ajoutée puis supprimée | ✅ Champ vidé après ajout, compteur à jour, la bonne note supprimée | Note composée d'espaces (garde du navigateur retirée) | ✅ "La note est vide." | 2026-09-18 |
| Calendrier sans élargissement | Titre de 80 caractères dans une case | ✅ 7 colonnes à largeur égale (121 px chacune), aucun défilement horizontal, titre passé à la ligne | Mot long coupé au milieu ("volontaireme-nt") | ❌ puis ✅ césure française activée (`hyphens-auto`, page en `lang="fr"`) | 2026-09-18 |
| Date de l'évènement de la création demandée | 3 oct. saisi depuis la section "Création" d'une fiche | ✅ Tâche interne avec `eventDate` 2026-10-03 (même stockage que les autres tâches), "évènement le 3 oct." affiché sur la fiche | "30 février" envoyé depuis la case de la nouvelle publication | ❌ puis ✅ **Défaut trouvé en test** : accepté et enregistré au 2 mars (`new Date` décale sans erreur) — vérification stricte par aller-retour ajoutée (échéance comprise) : "Date de l'évènement invalide.", rien de créé | 2026-09-18 |
| Pages Réseaux en pleine largeur | Fenêtre de 1 600 px : fiche publication, nouvelle publication, réglages client | ✅ Contenu sur toute la largeur (1 589 px) ; fiche en 2 colonnes (1 085 + 416 px) ; réglages en 2 colonnes (751 + 751 px) ; aucun défilement horizontal | Téléphone (375 px) | ❌ puis ✅ **Défaut trouvé en test** : la page Réglages débordait à 626 px (tableau des chiffres qui élargissait la grille) — colonnes contraintes, les 3 pages à 375 px, le tableau défile dans son cadre (560 px dans 293) | 2026-09-18 |
| Rapport d'état / récapitulatif client | — | — | Tâche interne dans les PDF remis au client | ⚠️ Vérifié par lecture de code uniquement (filtre `internal: false` ajouté aux deux requêtes) | 2026-09-18 |

## Calendrier éditorial — 9 améliorations (2026-09-22)

`tsc --noEmit`, lint complet et `npm run build` propres. Testé en navigateur (dev local, vraies sessions admin et client), par `curl` et en base, sur un client de test ("ZZ Test CM L6") **supprimé après les tests**, fichiers compris.

| Fonction | Cas passant | Résultat | Cas bloquant | Résultat | Dernière validation |
|---|---|---|---|---|---|
| Glisser-déposer dans le calendrier | Publication du 18 déplacée sur le 19 (événements de glisser réels) | ✅ Enregistrée au 19/09 16:00 UTC = **18 h Paris conservée** ; la case du 18 se vide, celle du 19 affiche la publication | Publication sans date ; jour invalide | ⚠️ Vérifié par lecture de code (gardes `Publication sans date.` / `Jour invalide.`) — une publication sans date n'apparaît pas dans la grille | 2026-09-22 |
| Créneaux récurrents en pointillés | Créneau "samedi 18 h", mois de septembre | ✅ Cases fantômes sur les samedis **à venir** (19 et 26), liens pré-remplis corrects ; **aucune sur les samedis passés** | Jour déjà couvert par une publication | ✅ La case fantôme du 19 disparaît dès qu'une publication y est déplacée | 2026-09-22 |
| Texte adapté par réseau | Variante LinkedIn enregistrée | ✅ Reprise dans le formulaire, dans le kit ("Copier le texte LinkedIn") et côté client ("Texte LinkedIn") ; l'aperçu Instagram garde le texte commun | Variante > 4 000 caractères | ⚠️ Vérifié par lecture de code (message "Texte par réseau trop long") | 2026-09-22 |
| Dupliquer une publication | Copie vers la date proposée (+7 jours) | ✅ Nouvelle publication en **"Idée"** au 26/09 18 h, textes, variante, catégorie et 2 visuels repris ; **clés de stockage neuves** (copies) ; 0 note, 0 échange | — | — | 2026-09-22 |
| Équilibre du mois | Client filtré, septembre | ✅ "3 publications · Flyer soirée 1 · Contenu food 0 · Contenu club 0 · Sans catégorie 2" | — | — | 2026-09-22 |
| Échange avec le client | Message admin, puis réponse du client | ✅ Fil des deux côtés, champ vidé après envoi, **un email dans chaque sens** (`EmailLog` : admin et contact client) | Message vide ; publication en brouillon (formulaire resté ouvert dans un 2ᵉ onglet) | ✅ "Le message est vide." ; "Le client ne voit pas encore cette publication : envoyez-la d'abord en validation." | 2026-09-22 |
| Contacts non notifiables | — | — | Contact sans notifications email activées | ✅ Aucun email envoyé (règle existante `notifiableEmailsFromContacts`), le message est quand même enregistré | 2026-09-22 |
| Voir les changements | Version refusée "vendredi… #techno #club" vs nouvelle "samedi… avec DJ invité" | ✅ Mot à mot des deux côtés : barré "vendredi" et " #club", surligné "samedi" et " avec DJ invité" | — | — | 2026-09-22 |
| Kit de publication — copie | Bouton "Copier le texte LinkedIn" | ❌ puis ✅ **Défaut trouvé en test** : l'API presse-papiers refusée ne donnait aucun retour — repli `execCommand` ajouté (confirmation "Copié" obtenue), et affichage du texte à copier à la main si les deux échouent | — | — | 2026-09-22 |
| Kit de publication — visuels | Archive .zip d'une publication à 2 visuels | ✅ 200 `application/zip`, entrées numérotées `01-visuel-1.jpg`, `02-visuel-2.jpg` | Session client ; anonyme | ✅ 403 / 403 | 2026-09-22 |
| Tableau de bord "Réseaux — aujourd'hui" | Données de test | ✅ "À publier (1)", "En attente du client (1)", "Créations en cours (0)" et "1 publication publiée sans lien du post" | — | — | 2026-09-22 |
| Lien du post ajouté après coup | Lien Instagram valide sur une publication déjà publiée | ✅ Encart "Lien du post manquant" remplacé par "Voir le post publié" ; repère "Lien manquant" retiré de la liste | Champ vide ; lien sans `https://` | ✅ "Collez le lien du post." ; "Lien invalide (il doit commencer par http:// ou https://)." — **saisie conservée** | 2026-09-22 |

## Passe de nettoyage du code (2026-09-22)

`tsc --noEmit`, lint complet et `npm run build` propres après chaque lot. Passe à comportement constant : la vérification a donc porté sur l'**absence de régression** — toutes les pages d'administration, les 8 exports et les 6 tâches planifiées exercés pour de vrai, en dev local avec une vraie session admin.

| Fonction | Cas passant | Résultat | Cas bloquant | Résultat | Dernière validation |
|---|---|---|---|---|---|
| Exports (8 routes refactorées) | Téléchargement des 8 exports : clients.csv, documents.csv, taches.csv, guide PDF, sauvegarde .zip, rapport client PDF, facturation PDF, facturation en aperçu | ✅ 200 pour les 8, types corrects (csv / pdf / zip), **noms de fichiers identiques à avant** la mise en commun du `slugify`, aperçu bien en `inline` et téléchargement en `attachment` | Sans session admin | ✅ 403 | 2026-09-22 |
| Journalisation des exports | Les 8 téléchargements ci-dessus | ✅ **8 entrées `data_export`** dans la piste d'audit, avec le bon nom de fichier — la journalisation déplacée dans le module commun fonctionne | — | — | 2026-09-22 |
| Zip des visuels d'une publication | — | ✅ Désormais journalisé lui aussi (il ne l'était pas) | — | — | 2026-09-22 |
| Tâches planifiées (garde factorisée) | Les 6 routes `/api/cron/*` appelées avec le secret | ✅ Les 6 répondent leur résultat habituel (purges, rappels, récapitulatif hebdomadaire) | Les 6 appelées sans secret | ✅ **401 pour les 6** | 2026-09-22 |
| Purge des journaux (nouvelle) | Premier passage sur la base de développement | ✅ `{"purgedCount":8,"emailLogsPurged":0,"loginAttemptsPurged":65,"clientLoginsPurged":0}` — 8 sessions expirées et 65 tentatives de connexion obsolètes réellement supprimées | Second passage immédiat | ✅ Tout à 0, rien de plus à purger | 2026-09-22 |
| Pages d'administration (requêtes allégées) | Les 14 pages ouvertes : tableau de bord, Notes, Tâches, Nouvelle tâche, Administratif, Réseaux, Clients, Prospection, Réglages, Planning, Audit, Contacts, Portfolio | ✅ 200 partout, rendu inchangé | — | — | 2026-09-22 |
| Site public | Accueil et une galerie du portfolio | ✅ 200 sur les deux | `/portfolio` sans galerie | ✅ 404 — comportement d'avant la passe (il n'existe pas de page d'index) | 2026-09-22 |
| Code mort supprimé | `form-submit-button.tsx`, `task-row.tsx`, `groupTasksByClient`, 5 SVG du gabarit Next | ✅ Aucun import restant (vérifié avant suppression), build propre | — | — | 2026-09-22 |

## Programmation — routines (2026-09-25)

`tsc --noEmit`, lint et `npm run build` propres. Moteur de cadences testé sous `TZ=UTC`, `America/New_York` et `Asia/Tokyo` ; parcours complet exercé en navigateur avec une vraie session admin, et **exécution réelle** de la tâche planifiée. Client de test supprimé après les tests.

| Fonction | Cas passant | Résultat | Cas bloquant | Résultat | Dernière validation |
|---|---|---|---|---|---|
| Moteur de cadences | Hebdo multi-jours, 1 semaine sur 2, le N du mois, 1er lundi / dernier vendredi, changement d'heure, période de validité | ✅ **21 vérifications OK sous les 3 fuseaux** — dont "lundi 26/10 à 18 h Paris = 17:00 UTC" après le passage à l'heure d'hiver, et un 31 qui tombe le 28 février | Cadence incomplète (aucun jour coché, mensuel sans jour, heure "25:00") | ✅ `null` : aucune occurrence inventée | 2026-09-25 |
| Migration des créneaux | Créneau témoin (jeudi 18 h 30, Instagram + TikTok, reel, rappel 5 j, en pause, déjà rappelé) | ✅ Devenu une routine hebdomadaire **identique** : mêmes jour, heure, réseaux, format, avance, état et dernière occurrence traitée | — | — | 2026-09-25 |
| Routine de client (les 3 productions) | Samedi 18 h, avance 30 j, rappel + brouillon + tâche | ✅ `{"routineReminderCount":1,"routineDraftsCreated":1,"routineTasksCreated":1}` — brouillon au 26/09 18 h avec texte "Samedi chez ZZ Test Routines — sam. 26 sept., 18:00" (variables remplies), tâche **interne** échéance 24/09, email listant ce qui a été produit | 2ᵉ passage immédiat de la tâche planifiée | ✅ Tout à 0 : une occurrence n'est jamais traitée deux fois | 2026-09-25 |
| Anti-doublon | Publication déjà prévue ce jour-là | ✅ `{"routinesAlreadyCovered":1}` — rien de créé, aucun email | — | — | 2026-09-25 |
| Routine interne (sans client) | Lundi 9 h, pense-bête + rappel | ✅ Ligne "ZZ Programmer la semaine" ajoutée au pense-bête, email envoyé ; le formulaire masque le brouillon et parle de "ligne dans le pense-bête" | Champ "format" absent de ce formulaire | ❌ puis ✅ **Défaut trouvé en test** : le schéma exigeait un format inexistant pour ce cas ("Invalid option: expected one of post\|carrousel…") — valeurs par défaut ajoutées | 2026-09-25 |
| Type de tâche | Routine de client avec tâche | ✅ Type exigé et vérifié | Routine **interne** avec pense-bête | ❌ puis ✅ **Défaut trouvé en test** : le type de tâche était exigé alors qu'il n'existe pas dans ce cas — règle déplacée dans l'action, qui sait si le calendrier a un client | 2026-09-25 |
| Calendriers internes vs modèles | Création des deux depuis "Nouveau calendrier" | ❌ puis ✅ **Défaut de conception trouvé en test** : tout calendrier sans client devenait un *modèle*, donc n'était jamais exécuté — les deux natures sont désormais distinctes (bouton dédié pour chacune) | — | — | 2026-09-25 |
| Modèle réutilisable | "Enregistrer comme modèle" puis application à un autre client | ✅ Modèle créé sans client, application crée un calendrier **indépendant** chez le client choisi ("Modèle appliqué") | — | — | 2026-09-25 |
| Calendrier éditorial | Vue Calendrier d'octobre | ✅ 9 cases "à préparer" en pointillés (5 samedis × 2 clients, moins le jour déjà couvert), lien "Programmation" dans l'en-tête | — | — | 2026-09-25 |
| Fiche Réglages d'un client | Section Routines | ✅ "Routines (1)", cadence et prochaine occurrence affichées, renvoi vers Programmation | — | — | 2026-09-25 |

## Programmation — plans de communication (2026-09-25)

`tsc --noEmit`, lint et `npm run build` propres. Parcours complet exercé en navigateur avec une vraie session admin, **application réelle** d'un plan et **exécution réelle** de la tâche planifiée. Client et plan de test supprimés après les tests.

| Fonction | Cas passant | Résultat | Cas bloquant | Résultat | Dernière validation |
|---|---|---|---|---|---|
| Modèle de plan | Plan "ZZ Soirée club" + 3 étapes (J-30 avec tâche, J-7, J+1) | ✅ Étapes rangées dans l'ordre du décalage, résumé "de J-30 à J+1", production affichée par étape | — | — | 2026-09-25 |
| Aperçu avant application | Évènement au 05/10 (dans 10 jours) | ✅ Dates calculées justes (J-7 = lun. 28 sept. 12:00, J+1 = mar. 6 oct. 19:00), titres remplis par les variables ("Rappel — Techno Night") | Étape J-30 déjà passée | ✅ **Décochée et signalée "déjà passée"**, mais cochable ; rien n'est créé avant validation | 2026-09-25 |
| Application | Validation de l'aperçu (2 étapes cochées) | ✅ 2 brouillons créés aux bonnes dates (28/09 10:00 UTC = 12 h Paris, 06/10 17:00 UTC = 19 h Paris), rappels programmés 2 j avant, redirection vers le suivi | Plan inexistant dans l'URL | ✅ 404 | 2026-09-25 |
| Rappel d'étape | Rappel arrivé à échéance | ✅ Email "Étape à préparer — Rappel (Techno Night)" avec lien vers la publication ; `planStepReminderCount: 1` | 2ᵉ passage de la tâche planifiée | ✅ 0 : jamais deux fois | 2026-09-25 |
| Suivi | Plan appliqué | ✅ "0/2 étapes prêtes", chaque étape avec sa publication, sa tâche et son rappel (envoyé ou prévu) | — | — | 2026-09-25 |
| Annulation groupée | Plan dont une publication a été **validée** | ✅ Les 2 brouillons et la tâche non terminée supprimés, **la publication validée conservée**, plan marqué "Annulé" | Annulation d'un plan déjà annulé | ✅ Sans effet (garde `canceledAt`) | 2026-09-25 |
| Application depuis une tâche | Tâche "Soirée Halloween" avec date d'évènement au 31/10 | ✅ Bloc "Appliquer un plan de communication" pré-rempli : client, nom de l'évènement, date, et tâche d'origine transmise | Tâche sans date d'évènement | ✅ Bloc absent | 2026-09-25 |
| Date d'évènement affichée | — | ❌ puis ✅ **Défaut trouvé en test** : la date d'évènement s'affichait avec une heure parasite ("lun. 5 oct., 14:00") — format date seule ajouté ("lun. 5 octobre 2026") | — | — | 2026-09-25 |
| Client Prisma périmé | — | — | Serveur de développement lancé avant la migration | ❌ puis ✅ **Défaut d'environnement** : "Unknown argument remindDaysBefore" — le serveur tournait avec l'ancien client généré ; redémarrage suffisant, aucun code en cause | 2026-09-25 |

## Fluidité Réseaux ↔ Tâches (2026-09-25)

`tsc --noEmit`, lint et `npm run build` propres. Parcours exercé en navigateur avec une vraie session admin, sur une publication et sa création liée ; client de test supprimé après les tests.

| Fonction | Cas passant | Résultat | Cas bloquant | Résultat | Dernière validation |
|---|---|---|---|---|---|
| Livrables visibles avant la fin | Livrable final déposé, tâche encore "Nouveau" | ✅ Vignette affichée sur la fiche publication, avec "Livrables finaux déposés (1)" | — | — | 2026-09-25 |
| Import immédiat | "Ajouter aux visuels maintenant" | ✅ "Visuels (1)", bouton retiré ensuite | Libellé après import manuel | ❌ puis ✅ **Défaut trouvé en test** : la fiche annonçait encore que les fichiers "s'ajouteront quand elle sera terminée" — l'état d'import prime désormais sur le statut de la tâche | 2026-09-25 |
| Alerte "visuels prêts" | Tâche passée "Terminé" depuis sa fiche | ✅ Email "Visuels prêts — Post avec création" (1 visuel ajouté, lien), **pastille "Réseaux 1"**, et bloc "Visuels prêts (1)" dans la carte du tableau de bord | — | — | 2026-09-25 |
| Demander une retouche | Motif saisi depuis la publication | ✅ Tâche repassée "À modifier", motif enregistré et consigné dans l'historique des refus, bloc masqué ensuite | Formulaire envoyant le motif sous un autre nom de champ | ❌ puis ✅ **Défaut trouvé en test** : la demande partait dans le vide (champ `body` contre `reason` attendu) — les deux noms sont acceptés | 2026-09-25 |
| Retouche déjà demandée | — | — | Deuxième demande sur une création déjà "À modifier" | ⚠️ Vérifié par lecture de code (garde explicite) — le bloc est de toute façon masqué dans ce cas | 2026-09-25 |
| Contexte sur la fiche tâche | Tâche interne liée à une publication du 10/10 | ✅ "Publication prévue : sam. 10 oct., 18:00" et "À livrer avant le 8 octobre 2026" dans le bandeau | — | — | 2026-09-25 |

## Actions à cocher et repères « prête / faite » (2026-09-25)

`tsc --noEmit`, lint et `npm run build` propres. Parcours exercé en navigateur avec une vraie session admin, exécution réelle de la tâche planifiée, client de test supprimé après les tests.

| Fonction | Cas passant | Résultat | Cas bloquant | Résultat | Dernière validation |
|---|---|---|---|---|---|
| Onglet « À faire » | Action créée pour aujourd'hui 9 h | ✅ Rangée sous "Aujourd'hui (1)", 4ᵉ onglet présent à côté de Liste / Calendrier / Grille | Action sans date (attribut `required` retiré pour atteindre le serveur) | ✅ "Donnez une date à l'action.", rien enregistré (exercé dans la passe d'éditabilité ci-dessous) | 2026-09-25 |
| Cocher une action | Clic sur la case | ✅ Action barrée, déplacée dans "Faites (1)", groupe du jour vidé | — | — | 2026-09-25 |
| Actions dans le calendrier | Mois de septembre | ✅ "✓ ZZ Répondre aux commentaires — Action faite — Interne" dans la case du jour | — | — | 2026-09-25 |
| Action produite par une routine | Routine hebdo "action à cocher", avance 30 j, action posée le jour de l'occurrence | ✅ `{"routineActionsCreated":1}` — action au lun. 28 sept. 18 h, rattachée au client et à la routine ; résumé "Produit : action à cocher · rappel email" | 2ᵉ passage de la tâche planifiée | ✅ 0 : jamais deux fois | 2026-09-25 |
| Repère « Prête » | Case cochée sur une publication validée | ✅ `readyAt` enregistré, repère affiché ; le statut du cycle client n'a pas bougé | — | — | 2026-09-25 |
| Repère « Faite » | Case cochée | ✅ Publication passée "Publié" avec sa date | Case décochée ensuite | ✅ Retour à "Validé" (le client avait validé), date et lien de publication effacés, "Prête" conservée | 2026-09-25 |
| Tableau de bord | Action en retard ou due aujourd'hui | ✅ Bloc "À faire aujourd'hui (1)" dans la carte "Réseaux — aujourd'hui" | Rien de dû | ✅ Carte entièrement masquée | 2026-09-25 |
| Annulation d'un plan | — | — | Plan annulé avec des actions | ⚠️ Vérifié par lecture de code : seules les actions **non cochées** sont supprimées | 2026-09-25 |

## Passe d'éditabilité de la section Réseaux (2026-09-25)

`tsc --noEmit`, lint et `npm run build` propres. Parcours exercé en navigateur avec une vraie session admin sur un client de test (publication, notes, messages des deux côtés, bibliothèque, chiffres mensuels), un modèle de routines et un plan réellement appliqué ; toutes les données de test supprimées après les tests (vérification : 0 client, 0 action, 0 plan, 0 calendrier, 0 suivi, 0 tâche et 0 publication de test restants).

| Fonction | Cas passant | Résultat | Cas bloquant | Résultat | Dernière validation |
|---|---|---|---|---|---|
| Bouton « Nouvelle action » en tête de page | Ouverture de la pop-up depuis l'en-tête de Réseaux | ✅ En-tête = ["Nouvelle action", "Nouvelle publication"] ; la modale s'ouvre, l'action est créée, la modale se referme seule et la liste se met à jour ; plus aucun formulaire de création dans l'onglet "À faire" | — | — | 2026-09-25 |
| Modifier une action | Crayon sur une ligne de l'onglet "À faire" | ✅ Pop-up préremplie (`{titre: "ZZ Action modale", date: "2026-09-26T10:00"}`), enregistrement répercuté dans la liste | Date vidée (`required` retiré pour atteindre le serveur) | ✅ "Donnez une date à l'action.", **modale maintenue ouverte** et titre conservé — rien n'est enregistré | 2026-09-25 |
| Supprimer une action | Corbeille + confirmation | ✅ Action disparue de la liste | — | — | 2026-09-25 |
| Note interne modifiable | "Modifier" sous une note | ✅ Champ prérempli "Note initiale", enregistré en "Note corrigée" | — | — | 2026-09-25 |
| Échange client — messages de l'admin | Message écrit par l'admin | ✅ Boutons ["Modifier", "Enregistrer", "Supprimer le message"] ; modification prise en compte | — | — | 2026-09-25 |
| Échange client — message du client | Message écrit par le client | ✅ Un seul bouton : ["Supprimer le message"] — aucun moyen de le réécrire depuis l'interface ; suppression effective ("Échange avec le client (1)") | Tentative de réécriture en forçant l'identifiant du message dans une soumission native du formulaire (chemin sans JavaScript) | ✅ Message du client **inchangé en base** ("Message du client (bis)") ; l'action n'a même pas été invoquée (aucune trace dans le journal du serveur). La garde serveur elle-même (auteur ADMIN uniquement) reste vérifiée par lecture de code — voir "Points restant ouverts" | 2026-09-25 |
| Groupe de hashtags modifiable | "Modifier" sur un groupe | ✅ Champs préremplis ("Groupe initial", "#a #b"), enregistré en "Groupe corrigé" / "#c #d" | Nom composé uniquement d'espaces (`required` retiré) | ✅ "Donnez un nom.", groupe inchangé dans la liste | 2026-09-25 |
| Modèle de texte modifiable | "Modifier" sur un modèle | ✅ Champs préremplis ("Modèle initial", "Texte type"), enregistré en "Modèle corrigé" / "Texte revu" | — | — | 2026-09-25 |
| Chiffres d'un mois modifiables | Crayon "Modifier ce mois" sur la ligne Août 2026 | ✅ Formulaire prérempli (mois 8, année 2026, 100 / 1 000 / 50) ; enregistré en 250 / 2 000 / 160, **engagement recalculé à 8,0 %** sur la même ligne (pas de doublon de mois) | — | — | 2026-09-25 |
| Modèle de routines renommable | "Renommer" sur un modèle | ✅ Champ prérempli "ZZ Modèle test", renommé en "ZZ Modèle renommé", répercuté dans la liste déroulante d'application | — | — | 2026-09-25 |
| Plan appliqué : nom et lieu | Fiche de suivi d'un plan réellement appliqué | ✅ Champs préremplis ("ZZ Soirée test", "Lyon"), enregistrés en "ZZ Soirée corrigée" / "Villeurbanne" — titre de la page et en-tête mis à jour | Nom d'évènement composé uniquement d'espaces (`required` retiré) | ✅ "Donnez un nom à l'évènement.", titre inchangé et saisie conservée dans le champ | 2026-09-25 |
| Plan appliqué : date | — | — | Date de l'évènement | ✅ **Volontairement non modifiable** : la fiche l'explique et propose les deux issues (déplacer les publications dans le calendrier, ou annuler et réappliquer le plan) | 2026-09-25 |
| Couverture de la section | Inventaire des objets Réseaux | ✅ Chaque objet a une action de modification **et** une action de suppression, toutes câblées dans l'interface (publication, visuel, note, message, action, groupe de hashtags, modèle de texte, chiffres mensuels, routine, calendrier de routines, modèle, plan, étape, plan appliqué) ; les catégories restent gérées dans /admin/listes | — | — | 2026-09-25 |

**Corrigé pendant la passe** : le message de confirmation des formulaires de bibliothèque affichait "Ajouté" après une **modification** ; il affiche désormais "Enregistré" quand le formulaire édite un élément existant (observé avant/après en navigateur).

## Page « Application club » et démo sous /demo (2026-09-27)

Testé en navigateur (Chromium) contre `next build` + `next start` en local,
base PostgreSQL de test migrée, et l'API de l'application lancée en local en
`DEMO_MODE=true` (démo construite pour ce test contre cette API locale,
puis reconstruite contre l'adresse de l'API de démonstration Scalingo pour
le commit).

| Fonction | Cas passant | Résultat | Cas bloquant | Résultat | Dernière validation |
|---|---|---|---|---|---|
| Page `/application-club` | Affichage bureau (1440 px) en thème clair et sombre, et téléphone (390 px) | ✅ Page rendue (200), sections et icônes affichées, capture de l'application nette, aucune erreur JavaScript | — | — | 2026-09-27 |
| Bouton « Essayer la démo » → `/demo` → « Essayer la demo » | Clic depuis la page, puis entrée dans la démo | ✅ Bureau et téléphone : arrivée sur `/demo`, écran de connexion avec bandeau « Démonstration », puis accueil de l'application connecté au compte de démonstration | API injoignable ou n'autorisant pas l'origine du site (CORS) | ✅ Observé en premier essai (API lancée avec un autre `CORS_ORIGINS`) : la démo affiche « Configuration du club indisponible. Failed to fetch » dans son cadre, sans page blanche ni erreur du site | 2026-09-27 |
| Réécritures `/demo` | `/demo`, `/demo/agenda`, `/demo/profile` | ✅ 200, page d'entrée de la démo ; les fichiers `/demo/_expo/...` servis tels quels (200, `application/javascript`) | Adresse d'un fichier réel sous `/demo` | ✅ Le fichier est servi, pas la page d'entrée (réécritures en `afterFiles`) | 2026-09-27 |
| Bandeau « Vous gérez un club ? » (accueil) | Affichage téléphone, clic sur « Découvrir l'application » | ✅ Bandeau visible entre portfolio et contact, arrivée sur `/application-club` | — | — | 2026-09-27 |
| Ancres de l'en-tête | Liens `/#contact`… depuis `/application-club` | ⚠️ Vérifié par lecture du rendu (`href="/#contact"`) et par le clic « Parler de votre club » de la page ; les autres liens de l'en-tête non cliqués un à un | — | — | 2026-09-27 |
| CSP (Report-Only) | En-tête de `/demo` | ✅ `connect-src 'self' https://mikkoclub-demo-api.osc-fr1.scalingo.io` présent ; seul message console : l'avertissement déjà existant sur `upgrade-insecure-requests` en Report-Only | — | — | 2026-09-27 |
| Types et lint | `tsc --noEmit`, `eslint` sur les fichiers modifiés, `next build` | ✅ Sans erreur | Lien `<a>` vers une page du site | ✅ Signalé par ESLint (`no-html-link-for-pages`), corrigé en `<Link>` | 2026-09-27 |

## Mise en ligne de l'API de démonstration et publication de /demo (2026-09-28)

`tsc --noEmit`, lint et `npm run build` propres. Vérifié en navigateur contre l'**API réellement déployée** sur Scalingo (et non plus une API locale), depuis `http://localhost:3000`, origine présente dans `CORS_ORIGINS`.

| Fonction | Cas passant | Résultat | Cas bloquant | Résultat | Dernière validation |
|---|---|---|---|---|---|
| Domaine réellement servi | Quel domaine sert le site ? | ✅ `www.mikkovisuel.fr` est le seul domaine déclaré sur Scalingo et répond 200 avec l'en-tête de l'application | Apex `mikkovisuel.fr` | ✅ Sert encore l'ancien portfolio Adobe (`cdn.myportfolio.com`, `server: Varnish`, 404 sur HEAD) — l'origine fournie par leur guide aurait bloqué tous les appels de la démo | 2026-09-28 |
| Déploiement de l'API | `git push` de la branche vers `mikkoclub-demo-api` | ✅ `success` en 3 min 21 après trois correctifs de build (voir ci-dessous), image 1,2 Gio | Client Prisma jamais généré | ✅ Trois échecs successifs réellement observés : `nest build` sans client généré, puis « Command "prisma" not found » (`scalingo-prebuild` tourne avant l'installation), puis « @prisma/client did not initialize yet » au démarrage (l'élagage recrée le dossier pnpm et efface les fichiers générés) | 2026-09-28 |
| Santé de l'API | `GET /api/health/ready` | ✅ `{"status":"ok","database":"up"}` | — | — | 2026-09-28 |
| Migrations | `prisma migrate deploy` en conteneur ponctuel | ✅ « All migrations have been successfully applied » — 16 migrations sur base vierge | Séparateur `--` omis dans `scalingo run` | ✅ « flag provided but not defined: -filter » — la CLI Scalingo interceptait `--filter`, rien n'a été exécuté | 2026-09-28 |
| Jeu de démonstration | `node apps/api/dist/seed/cli.js --demo` | ✅ 8 membres dont 2 VIP, 4 soirées, 6 réservations, 5 photos et 2 vidéos, 8 tables, 3 badges, 1 sondage, 5 invités, groupe à 2 établissements | Stockage non configuré | ✅ Averti explicitement au démarrage et au remplissage : « STORAGE_DRIVER=local : les photos seront perdues au prochain redeploiement » — les 14 fichiers sont écrits sur le disque du conteneur | 2026-09-28 |
| Conteneur | Taille demandée | ✅ `web: 1 × S`, `worker: 0` — 14,40 € HT/mois avec la base | — | — | 2026-09-28 |
| Démo `/demo` contre l'API réelle | Ouverture de `/demo`, puis « Essayer la démo » | ✅ Écran de connexion avec bandeau « Démonstration · club et données fictifs », puis accueil connecté affichant les **données réellement semées** (soirée « SOLSTICE — Kaya », actualités « il y a 4 min », offre du moment, fidélité) | Contenu figé dans le bundle ? | ✅ Écarté : aucune de ces chaînes n'est présente dans `public/demo/_expo/.../entry-*.js` — les données viennent bien du serveur | 2026-09-28 |
| CORS depuis une origine autorisée | `fetch` vers l'API depuis `http://localhost:3000` | ✅ 200 et corps lu — la requête inter-origines aboutit | — | — | 2026-09-28 |
| Erreurs console de la démo | Console de `/demo` | ✅ Seul message : l'avertissement préexistant sur `upgrade-insecure-requests` en Report-Only | — | — | 2026-09-28 |

**Refus d'environnement rencontré** : la recopie des identifiants S3 du site vers l'application de démonstration a été refusée (écriture de secrets d'un magasin vers un autre). Les variables ont donc été posées par le client dans le tableau de bord Scalingo.

### Bascule sur le stockage S3 (2026-09-28, même journée)

| Fonction | Cas passant | Résultat | Cas bloquant | Résultat | Dernière validation |
|---|---|---|---|---|---|
| Variables posées | Relevé des noms sur `mikkoclub-demo-api` | ✅ Les 6 variables présentes et correctement nommées (`STORAGE_S3_ACCESS_KEY` / `STORAGE_S3_SECRET_KEY`, pas les noms du site) ; `DATABASE_URL` et `SCALINGO_POSTGRESQL_URL` intactes | Croisement des noms raté | — (non rencontré : le client a suivi la correspondance) | 2026-09-28 |
| Pilote actif au démarrage | Journaux après redémarrage | ✅ L'avertissement « STORAGE_DRIVER=local : les photos seront perdues » a disparu ; `Nest application successfully started` | — | — | 2026-09-28 |
| Remplissage rejoué sur S3 | `node apps/api/dist/seed/cli.js --demo` | ✅ « Stockage : seau S3 « marked-reines » sur https://s3.gra.io.cloud.ovh.net » puis jeu complet ; **idempotent**, aucun doublon | — | — | 2026-09-28 |
| Fichier réellement déposé | `GET /api/gallery/media/:id/file` en ligne de commande, redirection suivie | ✅ `200`, `image/jpeg`, 5 952 octets — le fichier est bien sur le seau et servi | — | — | 2026-09-28 |
| Liste de la galerie | `GET /api/gallery/photos` avec un jeton de démonstration | ✅ `200`, 5 photos publiées, horodatées du remplissage | Sans jeton | ✅ `401` « Jeton d'authentification manquant. » | 2026-09-28 |
| **Affichage des photos dans la démo** | Page `/demo/galerie` en ligne | ❌ **Échec** : les trois vignettes restent vides, aucune image chargée | Cause identifiée | ✅ L'API renvoie une **redirection 302 vers une URL signée OVH**, et le seau ne renvoie **aucun en-tête CORS** (vérifié : `GET` avec `Origin: https://www.mikkovisuel.fr` → `200 image/jpeg`, zéro en-tête `access-control-*`). Le navigateur, qui demande le fichier avec un jeton, bloque donc la réponse — « Failed to fetch ». Avec le disque local, l'API servait les octets depuis sa propre origine, d'où le fonctionnement précédent | 2026-09-28 |
| CSP du site | Hypothèse écartée | ✅ La CSP est en `Content-Security-Policy-Report-Only` : elle n'a rien bloqué. Le sujet est bien le CORS du seau, pas la CSP | — | — | 2026-09-28 |

**Trois issues possibles pour les images**, par ordre de propreté croissante :

1. **Règle CORS sur le seau `marked-reines`** autorisant `GET` depuis `https://www.mikkovisuel.fr` — le plus rapide, mais c'est une modification sur le seau qui héberge les fichiers des clients. Elle n'ouvre aucun accès nouveau (l'URL signée reste l'unique laissez-passer), elle autorise seulement un navigateur de cette origine à lire la réponse.
2. **Seau OVH dédié à la démo**, avec sa propre règle CORS et ses propres identifiants — règle du même coup le partage d'identifiants avec un service dont le mot de passe est public.
3. **Faire transiter les octets par l'API** au lieu de rediriger (changement dans le dépôt de l'application). C'est le correctif durable pour une démo **web** : l'application mobile native ignore le CORS, le navigateur non. Les médias de démonstration pèsent quelques kilo-octets, le coût serait nul.

## Import de document réparé et téléchargement explicite (2026-09-29)

`tsc --noEmit`, lint et `npm run build` propres. Exercé en navigateur sur `/admin/administratif` et sur une fiche tâche (les deux variantes du composant de sélection de fichier), données de test supprimées après coup.

| Fonction | Cas passant | Résultat | Cas bloquant | Résultat | Dernière validation |
|---|---|---|---|---|---|
| Ouverture du sélecteur | Clic sur « Choisir un fichier » | ✅ `showPicker()` appelé une fois, champ natif toujours masqué, aucun message | Navigateur refusant d'ouvrir la fenêtre (`NotAllowedError` simulée) | ✅ Le champ natif est dévoilé et le message s'affiche : « Votre navigateur a refusé d'ouvrir la fenêtre de sélection… » — avant, le clic ne produisait **rien** | 2026-09-29 |
| Envoi sans fichier | — | — | « Ajouter le document » avec client et type saisis, sans PDF | ✅ **Défaut trouvé et corrigé** : rien ne se passait du tout (champ requis invisible, que Chrome refuse de soumettre sans pouvoir le mettre en évidence). Désormais le champ est dévoilé avec « Choisissez d'abord un fichier » et la modale reste ouverte | 2026-09-29 |
| Import complet | PDF choisi puis envoyé | ✅ Le nom s'affiche, le repli éventuel se referme, la modale se ferme et le document apparaît dans la liste | — | — | 2026-09-29 |
| Variante glisser-déposer | Survol puis dépôt d'un fichier sur la zone (fiche tâche) | ✅ Surlignage pendant le survol, fichier listé après le dépôt — le passage de `<label>` à `<button type="button">` n'a rien cassé | — | — | 2026-09-29 |
| Bouton « Télécharger » | Lignes de `/admin/administratif` | ✅ 5 boutons libellés rendus (documents clients et documents de société), avec l'attribut `download` | — | — | 2026-09-29 |
| Journaux de production | Recherche de la trace des tentatives du client | ✅ **Aucune** : ni requête, ni erreur au moment du signalement — ce qui a orienté vers un échec côté navigateur, confirmé ensuite | Erreurs `Server Reference ID … Received "x"` | ✅ Écartées : même motif depuis le 2026-09-21 à 02 h, 04 h et 01 h du matin, valeurs « x » et « y » — un robot qui sonde les actions serveur, sans rapport avec le signalement | 2026-09-29 |

**Non reproduit** : la panne exacte du client (sélecteur qui ne s'ouvre pas sur Chrome bureau) n'a pas pu être reproduite ici — le parcours fonctionnait déjà en local avant correction. Le correctif ne prouve donc pas la cause racine ; il garantit qu'aucun refus du navigateur ne peut plus bloquer l'import sans le dire.

## Sélecteur de fichier dans l'application installée (2026-10-01)

`tsc --noEmit`, lint et `npm run build` propres. Le client a précisé travailler depuis l'**application installée** (fenêtre « standalone »), pas un onglet Chrome — ce qui explique l'échec et invalide la première hypothèse.

| Fonction | Cas passant | Résultat | Cas bloquant | Résultat | Dernière validation |
|---|---|---|---|---|---|
| Le champ masqué est-il en cause ? | `showPicker()` sur un champ `sr-only`, clic réel dans Chromium | ✅ **La fenêtre s'ouvre** — confirmé par l'événement `cancel` reçu après Échap. Le champ masqué n'est donc pas le problème, l'hypothèse de la veille est écartée | — | — | 2026-10-01 |
| Détection d'une fenêtre qui ne s'ouvre pas | `showPicker()` neutralisé, page gardant le focus | ✅ Après 1,2 s : champ natif dévoilé et message « La fenêtre de sélection ne s'est pas ouverte. Utilisez le champ ci-dessus, ou glissez votre fichier directement sur le bouton. » | Faux positif quand la fenêtre s'ouvre vraiment | ✅ Écarté : `cancel` émis 300 ms après l'ouverture → aucun repli affiché, le champ reste masqué | 2026-10-01 |
| Page sans le focus système | Même scénario, page n'ayant pas le focus | ✅ Aucun repli — la condition exige le focus, donc pas de message intempestif quand l'utilisateur a simplement changé de fenêtre | — | — | 2026-10-01 |
| Glisser-déposer sur le bouton compact | Survol puis dépôt d'un PDF sur « Choisir un fichier » | ✅ Surlignage pendant le survol, fichier listé, champ natif synchronisé (`ZZ-depose.pdf`) | — | — | 2026-10-01 |
| Import complet par dépôt | Envoi du fichier déposé | ✅ Modale fermée, document présent dans la liste — le chemin de secours mène bien au bout | — | — | 2026-10-01 |
| Code réellement déployé | Recherche de `showPicker` dans le conteneur en production | ✅ Présent — le correctif de la veille tournait bien, ce qui a permis de conclure que l'appel n'échoue pas mais n'ouvre rien | — | — | 2026-10-01 |

**Non reproduit** : l'échec lui-même, faute d'application installée pilotable depuis cette session. Les trois issues (détection, champ natif, glisser-déposer) ont chacune été exercées séparément.

### Zone de dépôt sur les formulaires de document (2026-10-01, même journée)

La détection est restée muette chez le client — aucun message, alors que le code était bien déployé. Par élimination, la fenêtre de sélection s'ouvre **derrière** celle de l'application : la page perd le focus, la condition de détection n'est donc jamais remplie, et rien n'apparaît à l'écran. D'où le passage à une zone de dépôt, qui n'appelle aucune fenêtre système.

| Fonction | Cas passant | Résultat | Cas bloquant | Résultat | Dernière validation |
|---|---|---|---|---|---|
| Zone de dépôt « Nouveau document » | Ouverture de la fenêtre d'ajout | ✅ Grande zone en pointillés sur toute la largeur (420 × 134 px à cette taille de fenêtre), texte « Glissez vos fichiers ici, ou choisissez un fichier » et aide « PDF · 20 Mo max. Vous pouvez aussi déposer le fichier directement sur la zone. » | — | — | 2026-10-01 |
| Dépôt d'un PDF | Survol puis dépôt sur la zone | ✅ Surlignage pendant le survol, fichier listé sous la zone, champ natif synchronisé | — | — | 2026-10-01 |
| Import complet par dépôt | Client et type choisis, puis envoi | ✅ Fenêtre fermée, document présent dans la liste — aucune fenêtre système sollicitée de bout en bout | — | — | 2026-10-01 |
| Documents de société | Même formulaire sur la même page | ✅ Passé à la zone de dépôt également, par cohérence d'écran | — | — | 2026-10-01 |

## Back-office : pleine largeur et téléphone (2026-10-14)

`tsc --noEmit`, lint et `npm run build` propres. Exercé dans le navigateur avec une vraie session admin à deux largeurs : 1 512 px (MacBook Pro 14") et 375 px (iPhone). La base de développement locale avait disparu (serveur Postgres réinitialisé) : recréée vide, migrée et initialisée pour ces tests. Les données de test ont été supprimées ensuite.

| Fonction | Cas passant | Résultat | Cas bloquant | Résultat | Dernière validation |
|---|---|---|---|---|---|
| Pleine largeur | `/admin/taches` à 1 512 px | ✅ Conteneur de 1 501 px (le reste correspond à la barre de défilement), contre 1 280 px avant | Formulaires de création sur un très grand écran | ✅ Limités à `max-w-5xl` ; textes d'explication, fiches et formulaires gardent leur limite de lecture (inventaire des 20 limites intérieures, seules l'audit et la liste des e-mails ont été élargies) | 2026-10-14 |
| Débordement horizontal sur téléphone | 19 pages admin mesurées à 375 px | ✅ Aucune page ne déborde | — | — | 2026-10-14 |
| Navigation : rubrique active | `/admin/taches` sur ordinateur | ✅ « Tâches » soulignée en couleur d'accent (`aria-current="page"`) — avant, aucune rubrique n'était jamais signalée | Tableau de bord `/admin` | ✅ Comparaison stricte : il n'apparaît pas comme actif sur les autres pages | 2026-10-14 |
| Navigation sur téléphone | Bouton du menu | ✅ Le bouton affiche la rubrique courante (« Tâches » et son compteur). Il déplie 10 rubriques sur deux colonnes, la rubrique courante est mise en évidence et la recherche globale est présente. Aucun débordement | Changement de page | ✅ Le menu se referme de lui-même : son état est lié à l'adresse de la page, sans effet de resynchronisation | 2026-10-14 |
| Liste des tâches sur téléphone | 3 tâches, dont une en retard | ✅ Affichage en cartes de 147 px de haut (contre environ 250 px par ligne dans le tableau compressé). On y trouve le titre, le client, l'échéance (en rouge et « en retard » si dépassée), le statut modifiable, l'épingle, le minuteur et le lien « Rappel » | Même page sur ordinateur | ✅ Le tableau est affiché et les cartes sont masquées | 2026-10-14 |
| Pastilles de vue Réseaux | 375 px | ✅ « Grille Instagram » et « À faire » restent sur une ligne, à 38 px de haut chacune ; avant, elles se coupaient en deux lignes et la dernière débordait | — | — | 2026-10-14 |

## Refonte « macOS » du back-office (2026-10-14)

`tsc --noEmit`, lint et `npm run build` propres (aucun avertissement, y compris sur `useSearchParams` dans la barre latérale). Vérifié avec une vraie session admin sur un jeu de données factice (5 clients, 8 tâches, 3 prospects, 3 factures, 3 publications, un chrono en cours), supprimé ensuite (vérification : 0 client de test, 0 chrono ouvert). Captures à 1 512 px de large en mode clair et sombre (Chrome sans interface piloté par le protocole DevTools) et à 390 px pour le téléphone.

| Fonction | Cas passant | Résultat | Cas bloquant | Résultat | Dernière validation |
|---|---|---|---|---|---|
| Périmètre | Site public `/` | ✅ Inchangé : titres en Clash Display, texte en Manrope, boutons en pilule (rayon infini), aucune classe `admin-macos` présente | — | — | 2026-10-14 |
| Barre latérale | 15 rubriques en 5 groupes, compteurs | ✅ Rubrique active surlignée ; « Configuration » donne accès à Réglages, Listes, Exports et Audit | Rubriques de configuration sur téléphone | ✅ Absentes du menu téléphone, toujours accessibles par la roue crantée de l'en-tête | 2026-10-14 |
| Barre d'outils unifiée | 31 écrans convertis | ✅ Plus aucun conteneur ancien style (`px-4 py-10`) ni grand titre dans les pages admin ; titres, retours et commandes rendus sur les 14 écrans capturés | Fiche client (bandeau « Enregistrer » déjà collant) | ✅ Une seule barre : le bandeau existant tient lieu de barre d'outils, avec retour, avatar, nom, « Emails » et « Enregistrer » | 2026-10-14 |
| Statut en pastille | Changement « À valider » → « Nouveau » d'une tâche | ✅ Enregistré en base (constaté après rechargement), et le compteur « Nouveau » de la barre latérale passe à 2 | La pastille reste-t-elle un vrai menu ? | ✅ Oui : `select` natif à 8 options, seule sa flèche est masquée | 2026-10-14 |
| Raccourcis sous « Tâches » | Clic sur « Nouveau » | ✅ URL `?status=nouveau`, liste réduite aux 2 tâches « Nouveau », raccourci surligné et « Tâches » ne l'est plus | — | — | 2026-10-14 |
| Menu de filtres compact | Ouverture depuis la barre d'outils | ✅ Le panneau s'ouvre vers la gauche et reste entièrement dans l'écran | — | — | 2026-10-14 |
| Sélection multiple | Case d'une ligne | ✅ La barre « 1 tâche sélectionnée » apparaît | — | — | 2026-10-14 |
| Colonne Temps | Tâche avec un chrono en cours | ✅ « 1h 19 », puis « 1h 28 » à la capture suivante ; « — » pour les autres | — | — | 2026-10-14 |
| Épingle et chrono | Survol d'une ligne | ✅ Icônes visibles au survol, et en permanence sur la tâche dont le chrono tourne | — | — | 2026-10-14 |
| Commandes segmentées | Tâches, Prospection, Administratif, Réseaux, Planning | ✅ Onglet courant en relief sur fond gris, y compris pour les bascules du planning qui étaient en pastilles pleines | — | — | 2026-10-14 |
| Mode sombre | Tâches et tableau de bord | ✅ Palette anthracite, bouton principal jaune, statuts lisibles | — | — | 2026-10-14 |
| Téléphone | Fiche tâche à 390 px | ✅ Pas de barre latérale ; la barre d'outils passe sur deux lignes (retour, titre, client, puis actions) | — | — | 2026-10-14 |
| Chrono et hydratation | Chrono en cours, chargement d'une page | ✅ Plus d'erreur « Hydration failed » ni de badge « Issues » | Défaut existant mis au jour | ✅ L'heure lue côté serveur et côté navigateur différait d'une seconde : React reconstruisait toute la mise en page à chaque chargement tant qu'un chrono tournait. Corrigé | 2026-10-14 |

## Invitation d'un administrateur (2026-10-14)

`tsc --noEmit`, lint et `npm run build` propres. Parcours rejoué en local de bout en bout, l'invité étant simulé par un navigateur **sans session** ; les liens ont été lus dans le journal d'envoi des e-mails (mode console en développement). Comptes de test supprimés ensuite.

| Fonction | Cas passant | Résultat | Cas bloquant | Résultat | Dernière validation |
|---|---|---|---|---|---|
| Parcours d'origine | Invitation → lien suivi aussitôt → mot de passe → connexion | ✅ Fonctionnait déjà : le défaut n'apparaît qu'avec un lien expiré | Lien expiré (reproduit avant correction) | ✅ Impasse confirmée : formulaire affiché normalement, « Ce lien de réinitialisation est invalide ou expiré » seulement après validation, puis nouvelle invitation refusée (« Un compte admin existe déjà avec cet email ») | 2026-10-14 |
| Durée de l'invitation | Lien émis | ✅ 7,00 jours en base (contre 1 h), e-mail « valable 7 jours » | — | — | 2026-10-14 |
| Renvoi par bouton | « Renvoyer l'invitation » sur un compte jamais connecté | ✅ « Invitation renvoyée. », un seul lien actif en base (l'ancien retiré) | Compte déjà connecté | ✅ Pas de bouton affiché ; l'action refuse de toute façon un compte activé | 2026-10-14 |
| Renvoi par nouvelle saisie | Même adresse, invitation restée sans suite | ✅ « Cette adresse avait déjà une invitation sans suite : un nouveau lien vient de lui être envoyé (valable 7 jours). » | Même adresse, compte activé | ✅ « Un compte admin existe déjà avec cet email. » — inchangé | 2026-10-14 |
| Page du lien — expiré | Ouverture d'un lien expiré | ✅ Pas de formulaire : « Ce lien a expiré. » + « Recevoir un nouveau lien » (vers « Mot de passe oublié ») et l'explication pour un invité | — | — | 2026-10-14 |
| Page du lien — remplacé | Ouverture du lien précédent après un renvoi | ✅ « Ce lien n'est pas valide — il est peut-être incomplet, ou un lien plus récent l'a remplacé. » | — | — | 2026-10-14 |
| Page du lien — valide | Nouveau lien | ✅ Formulaire, mot de passe accepté, redirection vers la connexion, **connexion réussie** du compte invité | — | — | 2026-10-14 |
| Page du lien — déjà utilisé | Réouverture du lien après usage | ✅ « Ce lien a déjà servi : le mot de passe a été choisi. » + « Se connecter » | — | — | 2026-10-14 |
| Espace client | Lien invalide sur `/espace-client/reinitialiser-mot-de-passe/…` | ✅ Même message, issue vers le « mot de passe oublié » de l'espace client | — | — | 2026-10-14 |

## Refonte « Google Workspace » du back-office — livraison 1, coquille (2026-10-20)

`tsc --noEmit`, lint et `npm run build` propres. Vérifié avec une vraie session admin sur la base locale (vide de données métier). Captures à 1 512 px (clair et sombre) et à 390 px (téléphone) avec Chrome sans interface.

| Fonction | Cas passant | Résultat | Cas bloquant | Résultat | Dernière validation |
|---|---|---|---|---|---|
| Périmètre | `/admin` avec session | ✅ Classe `admin-workspace` présente, Roboto appliquée | Site public `/`, `/espace-client/connexion`, `/admin/connexion` | ✅ Aucune classe `admin-workspace` : rendu inchangé | 2026-10-20 |
| Accès | — | — | `/admin` sans session | ✅ 307 vers `/admin/connexion`, la coquille n'est jamais rendue | 2026-10-20 |
| Barre du haut | Tâches, Clients, Réseaux, tableau de bord | ✅ Menu, logo, recherche en pilule centrée, thème, roue crantée, déconnexion, initiales | — | — | 2026-10-20 |
| Tiroir | Rubrique active | ✅ Pilule jaune clair en gras collée au bord gauche (Tâches, Clients, Réseaux, Tableau de bord) | Écrans de configuration | ✅ Absents du tiroir, accessibles par la roue crantée | 2026-10-20 |
| Tiroir réduit | Clic sur le bouton menu à 1 512 px | ✅ Colonne d'icônes de 72 px, séparateurs entre groupes, la feuille s'élargit | — | — | 2026-10-20 |
| Bouton « Nouveau » | Ouverture depuis Réseaux | ✅ Menu avec « Nouvelle publication » en tête, puis tâche, client, prospect | — | — | 2026-10-20 |
| Mode sombre | Tableau de bord | ✅ Fond #131314, feuille #1e1f20, sélection jaune atténuée lisible | — | — | 2026-10-20 |
| Téléphone | Tâches à 390 px | ✅ Pas de tiroir fixe ; barre d'outils et commandes segmentées sur la largeur, sans débordement | Menu ouvert sur Clients | ✅ Tiroir par-dessus le contenu avec voile, recherche et « Nouveau », rubrique courante surlignée | 2026-10-20 |
| Commandes segmentées | Tâches, Réseaux | ✅ Contour en pilule, segment courant coché en jaune clair | — | — | 2026-10-20 |

## Refonte « Google Workspace » — livraison 2, listes compactes (2026-10-20)

`tsc --noEmit`, lint et `npm run build` propres. Migration `admin_preferences` appliquée en local. Vérifié avec une vraie session admin et un jeu factice (5 clients « ZZ », 15 tâches réparties sur 8 statuts, 5 contacts, 5 prospects), supprimé ensuite (base vidée, préférences remises à `{}`).

| Fonction | Cas passant | Résultat | Cas bloquant | Résultat | Dernière validation |
|---|---|---|---|---|---|
| Densité des listes | Roue crantée → « Confortable » | ✅ Effet immédiat, ligne de tâche à 48 px (32 px en Compacte), `{"density":"confortable"}` enregistré pour cet admin seul | Valeur inconnue en base (`"xxl"`, plus une clé étrangère) | ✅ Page rendue normalement (HTTP 200), densité retombée sur Compacte ; l'action refuse aussi toute valeur hors liste (`isDensity("xxl")` faux) | 2026-10-20 |
| Onglets de statut | « Bloqué » | ✅ URL `?status=bloque`, 3 tâches affichées sur 3 attendues, onglet souligné et compteur jaune | Clé en double : un statut s'appelle « En cours » | ✅ Erreur React « two children with the same key » repérée en développement ; premier onglet renommé « À traiter », plus d'erreur | 2026-10-20 |
| Compteurs des onglets | « À traiter » | ✅ 15 = somme des statuts hors Terminé ; statuts vides grisés | — | — | 2026-10-20 |
| Tiroir | Tâches | ✅ Statuts retirés (devenus onglets), raccourcis clients conservés avec leur compteur | — | — | 2026-10-20 |
| Lignes façon Gmail | Tâches, Clients, Contacts (sombre), Prospection | ✅ Listes bord à bord, ombre au survol, sélection jaune clair ; contacts : actions modifier/supprimer intactes | — | — | 2026-10-20 |
| Téléphone | Tâches à 390 px | ✅ Onglets défilants, cartes sans cadre séparées d'un filet, statut, épingle, chrono et rappel présents | — | — | 2026-10-20 |

## Édition dans Administratif (2026-10-20)

`tsc --noEmit`, lint et `npm run build` propres. Rejoué dans Chrome sans interface avec une vraie session admin, sur un jeu factice (2 clients « ZZ », une facture, un devis accepté et signé, une facture payée par Stripe, un paiement sans facture, un document société), supprimé ensuite avec ses entrées d'audit et le fichier de test.

| Fonction | Cas passant | Résultat | Cas bloquant | Résultat | Dernière validation |
|---|---|---|---|---|---|
| Facture | Montant 450 → 480,50, client changé, nom « ZZ-facture-042-corrigee » | ✅ Enregistré en base (48 050 centimes, nouveau client, nom complété en « .pdf »), fenêtre refermée | Montant « abc » | ✅ « Montant invalide. », fenêtre ouverte, rien d'enregistré | 2026-10-20 |
| Devis signé | « Enregistrer quand même » après l'avertissement | ✅ Montant 1 200 → 1 250 € enregistré, audit marqué « devis signé » | Premier envoi | ✅ Avertissement « Ce devis a été accepté et signé… », montant inchangé en base | 2026-10-20 |
| Facture payée en ligne | Échéance ajoutée après confirmation | ✅ Échéance enregistrée, statut « payé » conservé, audit marqué « payée en ligne » | Premier envoi | ✅ Avertissement « Cette facture a été payée en ligne… » | 2026-10-20 |
| Paiement sans facture | Montant 200 → 250 €, libellé « Acompte 1/2 » | ✅ Enregistré, audit « Paiement sans facture modifié » | Montant 0 | ✅ « Indiquez un montant supérieur à zéro. » | 2026-10-20 |
| Document société | Renommé, catégorie Commercial → Société, fichier remplacé par un PDF | ✅ Enregistré, nouveau fichier écrit dans le stockage, audit avec « fichierRemplace : true » | — | — | 2026-10-20 |
| Journal d'audit | 5 modifications | ✅ 5 entrées, avec l'avant/après des seuls champs changés | — | — | 2026-10-20 |
| Fiche client | Client avec un devis et un paiement | ✅ 2 boutons « Modifier » | — | — | 2026-10-20 |

## Notes en pleine page (2026-10-20)

Lint, `tsc --noEmit` et `npm run build` propres. Vérifié avec une vraie session admin sur 3 notes et 2 dossiers factices (supprimés ensuite), à 1 512 px en clair et sombre et à 390 px.

| Fonction | Cas passant | Résultat | Cas bloquant | Résultat | Dernière validation |
|---|---|---|---|---|---|
| Pleine page | Ouverture d'une note à 1 512 px | ✅ Aucun cadre ; la feuille est remplie exactement (hauteur de défilement = hauteur visible : 820 px), seule la note défile | — | — | 2026-10-20 |
| Colonne de texte | Note avec titre, intertitre et liste | ✅ Titre en grand, barre de mise en forme arrondie, texte centré ; mode sombre lisible | — | — | 2026-10-20 |
| Enregistrement | Titre modifié au clavier | ✅ « ZZ Idées de contenus janvier » retrouvé en base après 4 s | — | — | 2026-10-20 |
| Téléphone | Note ouverte à 390 px | ✅ Retour, informations, titre, barre sur deux lignes, texte ; la page tient dans l'écran (844 px) | Sous-titre long dans la barre d'outils | ✅ Défaut constaté (« Notes » invisible) puis corrigé : le titre reste entier, le sous-titre se coupe | 2026-10-20 |
| Pleine largeur (2026-10-20) | Note longue à 1 512 px, mode sombre | ✅ Texte large de 680 px pour un volet de 680 px (colonne centrée retirée), titre et barre de mise en forme alignés | — | — | 2026-10-20 |

## Personnalisation « Mon affichage » (2026-10-20)

Lint, `tsc --noEmit` et `npm run build` propres. Rejoué dans Chrome sans interface avec une vraie session admin sur un jeu factice (3 clients, 9 tâches, 3 contacts), supprimé ensuite et profil remis à vide.

| Fonction | Cas passant | Résultat | Cas bloquant | Résultat | Dernière validation |
|---|---|---|---|---|---|
| Enregistrement | Bleu, Sombre, Grande, Portfolio masqué, accueil Tâches, Clients descendu, Évènement masqué, Type affiché, Statut monté de 2, « Installer » masqué, Chiffres descendus, Tâches en Kanban | ✅ « Réglages enregistrés. », profil complet en base, thème `dark` | Profil corrompu en base (types faux, couleur « red; background:url(x) », clés inconnues, chemin « ../../etc ») | ✅ Les 9 pages en HTTP 200 ; couleur ignorée, densité Compacte, pas de taille de texte, colonnes et vue par défaut ; les valeurs valides restent (Tâches masquée, Statut en tête) | 2026-10-20 |
| Couleur et texte | Pages admin après enregistrement | ✅ `--color-accent:#8ab4f8`, texte noir posé dessus (contraste), `html{font-size:112.5%}` | — | — | 2026-10-20 |
| Colonnes Tâches | `?vue=liste` | ✅ Tâche, Client, Statut, Échéance, Temps, Type — Évènement masqué | — | — | 2026-10-20 |
| Colonnes Contacts | Email masqué / visible | ✅ Lien `mailto:` absent / présent | — | — | 2026-10-20 |
| Clients | « Ajouté le » en tête, tri Date d'ajout décroissant | ✅ Colonne affichée, plus récent en premier | — | — | 2026-10-20 |
| Vue par défaut | `/admin/taches` sans paramètre | ✅ Kanban actif | Bouton « Liste » | ✅ Lien `?vue=liste`, la liste s'ouvre bien | 2026-10-20 |
| Navigation | Tiroir | ✅ Portfolio absent, Contacts avant Clients, logo vers `/admin/taches` | — | — | 2026-10-20 |
| Tableau de bord | Blocs | ✅ « Installer » absent, ordre respecté | — | — | 2026-10-20 |
| Rétablir | Bouton avec confirmation | ✅ « Réglages par défaut rétablis. », profil `{}`, thème `system` | — | — | 2026-10-20 |
| Téléphone | Onglet Listes et colonnes à 390 px | ✅ Pas de défilement horizontal (390/390), flèches monter/descendre visibles | — | — | 2026-10-20 |

## Refonte « Google Workspace » — livraison 3, Administratif façon Drive et calendriers façon Agenda (2026-10-20)

Lint, `tsc --noEmit` et `npm run build` propres. Rejoué dans Chrome sans interface avec une vraie session admin sur un jeu factice (4 clients, 5 documents dont une facture en retard, un devis signé et une facture mensuelle, 18 publications, 2 actions), supprimé ensuite.

| Fonction | Cas passant | Résultat | Cas bloquant | Résultat | Dernière validation |
|---|---|---|---|---|---|
| Puces de filtre | Statut → « En attente de paiement » | ✅ URL `status=unpaid` (vue conservée), 3 lignes sur 5, puce cochée avec le libellé choisi | — | — | 2026-10-20 |
| Cartes « À surveiller » | 3 impayés | ✅ Retard en premier (rouge), puis signé et en attente ; montant et client | Page 2 de la liste | ✅ Cartes affichées sur la première page seulement (code) | 2026-10-20 |
| Tableau | 5 documents | ✅ Pastilles justes : Payée, Signé, Payée, En attente, En retard ; « mensuelle 08/2026 » ; « Non envoyé » | Commandes hors survol | ✅ Invisibles (opacité 0) mais présentes (11 commandes) ; « Modifier » ouvre bien sa fenêtre | 2026-10-20 |
| Téléphone | Administratif à 390 px | ✅ Pas de défilement horizontal (390/390), cartes en bandeau, lignes détaillées avec toutes leurs commandes | — | — | 2026-10-20 |
| Calendrier Réseaux | Octobre 2026 | ✅ 18 éléments, couleur par client, heure, « 1 autre » le 18, jour courant entouré, mode sombre lisible | Client décoché (SASU Sajj) | ✅ 18 → 14 éléments, case décochée, `masquer=` dans l'URL | 2026-10-20 |
| Afficher aussi | Actions à cocher décoché | ✅ « Rapport mensuel » retiré, `actions=0`, le client décoché le reste | — | — | 2026-10-20 |
| Espace client | — | — | Calendrier de l'espace client | ✅ Composant d'origine inchangé (`TaskCalendarView`), seul l'admin utilise le nouveau | 2026-10-20 |

## Fiche client façon Google Contacts (2026-10-20)

Lint, `tsc --noEmit` et `npm run build` propres. Rejoué dans Chrome sans interface avec une vraie session admin sur un client factice (2 contacts, 5 tâches, une facture impayée), supprimé ensuite.

| Fonction | Cas passant | Résultat | Cas bloquant | Résultat | Dernière validation |
|---|---|---|---|---|---|
| Modification par bloc | Règles de paiement, puis Coordonnées (e-mail, Drive), puis Notes | ✅ Chaque bloc enregistré ; en base, les champs des autres blocs inchangés (nom, raison sociale, adresse, SIRET, règle de paiement cochée conservée après la modification des notes) | E-mail de facturation « pas-un-email » | ✅ Envoi bloqué par le champ e-mail du navigateur, fenêtre ouverte, rien d'enregistré (le serveur refuse aussi : « Email de facturation invalide. ») | 2026-10-20 |
| Chiffres clés | 5 tâches, facture de 240 € impayée | ✅ 5 en cours, 0 en retard, 240 € à encaisser en rouge, 240 € facturés dans l'année | — | — | 2026-10-20 |
| En-tête | Client avec raison sociale et facture impayée | ✅ Raison sociale, « client depuis octobre 2026 », puce « 1 document en attente de paiement », Drive apparu après ajout du lien | Aucun contact avec espace actif | ✅ Bouton « Voir son espace client » absent | 2026-10-20 |
| Menu ⋮ | Ouverture | ✅ Rapport PDF, Archiver, Supprimer ce client | — | — | 2026-10-20 |
| Contacts | Colonne étroite | ✅ Nom, fonction et e-mail sur deux lignes, badge d'accès à droite, sans débordement | — | — | 2026-10-20 |
| Téléphone | Fiche à 390 px | ✅ Pas de défilement horizontal (390/390), logo à côté du nom, colonnes empilées | — | — | 2026-10-20 |
| Débordement de colonne (signalé) | Fiche type Bokao's (adresse sur 2 lignes, SIRET + TVA, 3 contacts « Espace client actif », 8 tâches) à 1 100, 1 280, 1 512 et 1 920 px | ✅ 0 élément hors de la colonne de gauche ; tableau des tâches entier (largeur utile = largeur du tableau) à chaque taille ; 390 px sans défilement horizontal | Défaut reproduit avant correction | ✅ Cartes de gauche larges de 530 px pour une colonne de 352 px à 1 100, 1 280 et 1 440 px — corrigé | 2026-10-20 |

## Écran d'une tâche, panneau Détails et enregistrement automatique (2026-10-20)

Lint, `tsc --noEmit` et `npm run build` propres. Rejoué dans Chrome sans interface avec une vraie session admin sur une tâche factice (checklist 1/3, un commentaire client, type et formats), supprimée ensuite.

| Fonction | Cas passant | Résultat | Cas bloquant | Résultat | Dernière validation |
|---|---|---|---|---|---|
| Titre | « … (v2) » puis sortie du champ | ✅ Enregistré en base | Titre vidé | ✅ Ancien titre remis, rien d'enregistré | 2026-10-20 |
| Description | Texte saisi puis sortie du champ | ✅ Enregistrée en base | — | — | 2026-10-20 |
| Échéance | 28/10/2026 | ✅ « Enregistré », en base | — | — | 2026-10-20 |
| Temps estimé | 180 | ✅ En base (160 → 180) | −5 | ✅ « Le temps estimé doit être un nombre de minutes positif. », valeur précédente gardée | 2026-10-20 |
| Type / formats | Clic sur « Vidéo » | ✅ Puce cochée, `video` ajouté en base à côté de `flyer` | — | — | 2026-10-20 |
| Disposition | 1 512 px | ✅ Travail à gauche, Détails puis Temps passé à droite | 390 px | ✅ Ordre Détails > travail > Temps passé, pas de défilement horizontal | 2026-10-20 |
| Paiements sans facture (fiche client) | 2 paiements | ✅ Une ligne chacun : libellé, montant, statut, date ; boutons au survol | — | — | 2026-10-20 |
| Paiements sans facture (Administratif) | 3 paiements de 2 clients | ✅ Tableau Client / Libellé / Montant / Statut / Date, « — » si pas de libellé ; boutons masqués hors survol (opacité 0), « Modifier » ouvre « Modifier le paiement » | — | — | 2026-10-20 |

## Feuille de route — 1. Travail à deux admins (2026-10-20)

Lint, `tsc --noEmit` propres ; migration `assignment` appliquée en local. Rejoué avec une vraie session admin, un second admin factice et 3 tâches (à moi, au second, à personne), supprimés ensuite.

| Fonction | Cas passant | Résultat | Cas bloquant | Résultat | Dernière validation |
|---|---|---|---|---|---|
| Attribuer une tâche | Panneau Détails → second admin | ✅ « Enregistré », en base, e-mail « assignment » envoyé au second admin (journal des e-mails : succès) | Admin inconnu | ✅ Refusé par l'action (« Admin introuvable. ») — menu limité aux admins existants | 2026-10-20 |
| Mes tâches | `moi=1` | ✅ Seules les tâches de l'admin connecté | Tâche réattribuée à l'autre admin | ✅ Disparaît de « Mes tâches » | 2026-10-20 |
| Action réseaux | « Nouvelle action » | ✅ Responsable proposé = admin connecté, enregistré en base ; aucun e-mail (attribuée à soi-même) | — | — | 2026-10-20 |
| Mes publications | Bascule sur Réseaux | ✅ Lien `?moi=1`, filtre posts et actions | — | — | 2026-10-20 |

## Feuille de route — 2. Tableau de bord « Aujourd'hui » (2026-10-20)

| Fonction | Cas passant | Résultat | Cas bloquant | Résultat | Dernière validation |
|---|---|---|---|---|---|
| Bloc « À moi » | Tâche en retard, tâche du jour, action du jour, publication validée passée, facture échue | ✅ 5 lignes, retards en rouge, liens vers la tâche / la publication / Administratif filtré | Tâche du jour attribuée à l'autre admin | ✅ Absente de « À moi », présente dans « Tout » | 2026-10-20 |
| Cocher une action | Case dans la liste | ✅ L'action disparaît, compteur 5 → 4 | — | — | 2026-10-20 |

## Feuille de route — 3. Raccourcis clavier (2026-10-20)

Touches simulées dans Chrome sans interface, vraie session admin.

| Fonction | Cas passant | Résultat | Cas bloquant | Résultat | Dernière validation |
|---|---|---|---|---|---|
| Navigation dans une liste | « j » deux fois puis « Entrée » sur Tâches | ✅ 2e ligne choisie, puis ouverture de la tâche | — | — | 2026-10-20 |
| Recherche | « / » puis ⌘K | ✅ Champ de recherche sélectionné | « n » tapé dans le champ de recherche | ✅ Aucune création, on reste sur la page | 2026-10-20 |
| Créer | « n » sur Clients | ✅ `/admin/clients/nouveau` | — | — | 2026-10-20 |
| Aller à | « g » puis « c » | ✅ `/admin/clients` | — | — | 2026-10-20 |
| Aide | « ? » | ✅ Fenêtre « Raccourcis clavier » | — | — | 2026-10-20 |

## Feuille de route — 4. Relance automatique des factures impayées (2026-10-20)

Rejoué en appelant la tâche planifiée `/api/cron/invoice-reminders` en local (e-mails en mode console), avec une facture échue, une facture à J+3 et un devis échu.

| Fonction | Cas passant | Résultat | Cas bloquant | Résultat | Dernière validation |
|---|---|---|---|---|---|
| 1re relance | Activée, facture à J+10 | ✅ 1 envoi au contact (copie à l'adresse Cc), texte proposé avec montant et échéance, compteur à 1 | Désactivée (défaut) | ✅ `{"enabled":false,"sent":0}`, rien d'envoyé | 2026-10-20 |
| Écart minimal | Nouvel appel le même jour | ✅ 0 envoi | — | — | 2026-10-20 |
| 2e relance | 8 jours plus tard, J+20 | ✅ 1 envoi, compteur à 2 | 3e passage, 8 jours après | ✅ 0 envoi (deux relances au plus) | 2026-10-20 |
| Périmètre | — | — | Devis échu depuis 30 jours ; facture à J+3 | ✅ Jamais relancés | 2026-10-20 |
| Sécurité | — | — | Appel sans `CRON_SECRET` | ✅ HTTP 401 | 2026-10-20 |
| Réglages | Page Réglages | ✅ Section, case « Activer » décochée, texte proposé prérempli | — | — | 2026-10-20 |

## Feuille de route — 5. Tests automatiques et blocage au push (2026-10-20)

| Fonction | Cas passant | Résultat | Cas bloquant | Résultat | Dernière validation |
|---|---|---|---|---|---|
| Suite de tests | `npm test` | ✅ 209 tests réussis en moins d'une seconde | Premier passage | ✅ 8 actions signalées ; dont **une faille réelle** (lien de réinitialisation client envoyable à n'importe quelle adresse) corrigée, 3 actions groupées renforcées, 4 actions publiques par nature listées | 2026-10-20 |
| Crochet `pre-push` | Lint + types + tests sans erreur | ✅ Code 0, « Vérifications réussies » | Un test en échec ajouté volontairement | ✅ Code 1, « Envoi annulé… Rien n'a été poussé ni déployé » | 2026-10-20 |
| Bouton « Nouveau » | Tiroir à 1 512 px | ✅ Pilule de 40 px comme « Nouvelle tâche », icône à 24 px du bord comme celles du menu | — | — | 2026-10-20 |

## Calendrier : vues Jour / Semaine / Mois et numéros de semaine (2026-10-20)

| Fonction | Cas passant | Résultat | Cas bloquant | Résultat | Dernière validation |
|---|---|---|---|---|---|
| Vue Mois | Octobre 2026, 8 publications et une action | ✅ Colonne « S. » (S40 à S44), jour courant entouré, « 1 autre » mène à la journée | — | — | 2026-10-20 |
| Vue Semaine | Semaine du 19 au 25 octobre | ✅ Titre « 19 oct. – 25 oct. 2026 » + S43, heure au-dessus du titre entier, semaine surlignée dans le petit mois | — | — | 2026-10-20 |
| Vue Jour | Mardi 20 octobre | ✅ Liste : action, puis 10:30, 15:00, 20:29, avec client et statut | Jour sans rien | ✅ « Rien de prévu ce jour-là. » (code) | 2026-10-20 |
| Navigation | « Semaine suivante » | ✅ `cal=semaine&jour=2026-10-26` | Ancienne adresse `?mois=2026-10` | ✅ Comprise par `parseAgendaParams` (vue Mois) | 2026-10-20 |

## Refonte de la page Prospection (2026-10-20)

| Fonction | Cas passant | Résultat | Cas bloquant | Résultat | Dernière validation |
|---|---|---|---|---|---|
| Filtre par région | 10 prospects de test, clic sur « Provence-Alpes-Côte d'Azur » | ✅ 2 prospects, puce « Région » affichée | Onglet « Discussions » + région, puis retrait de la région | ✅ 1, puis 2 | 2026-10-20 |
| Carte | Clic sur une bulle de la carte compacte | ✅ `region=` ajouté à l'adresse, liste filtrée | Filtre sans résultat | ✅ Message « Aucun prospect ne correspond » au lieu d'un tableau vide | 2026-10-20 |
| Recherche | « lyon » | ✅ 3 prospects | — | — | 2026-10-20 |
| Kanban / fenêtres | Vue Kanban ; bouton « Importer » | ✅ Page 200, Kanban pleine largeur ; fenêtre d'import ouverte | — | — | 2026-10-20 |
| Mobile | Largeur 390 px | ✅ Aucun défilement horizontal de la page | — | — | 2026-10-20 |
| Actions retirées | Recherche d'usages de `updateProspectField` / `updateProspectReminderDate` | ✅ Aucun, supprimées ; types et lint OK | Test de sécurité des actions serveur | ✅ Toujours vert (aucune action sans garde) | 2026-10-21 |

## Corrections de l'audit du code (2026-10-21)

| Fonction | Cas passant | Résultat | Cas bloquant | Résultat | Dernière validation |
|---|---|---|---|---|---|
| E-mails Resend | — | — | Envoi avec une clé Resend invalide (vrai appel) | ✅ Journal : succès = non, « API key is invalid » (avant : noté réussi) | 2026-10-21 |
| Valider un BAT (client) | Tâche « À valider », clic « Valider » | ✅ Passe en « BAT validé », 1 ligne d'historique | Page ouverte, tâche passée « Terminé » entre-temps, clic « Valider » | ✅ Reste « Terminé », aucun historique ajouté | 2026-10-21 |
| Refuser un BAT (client) | — | — | Même scénario, motif saisi, « Confirmer le refus » | ✅ « Cette tâche n'est plus en attente de validation. », statut inchangé | 2026-10-21 |
| Connexion Gmail | Bouton « Connecter Gmail » | ✅ L'adresse Google contient `state` | Retour forgé (`code` sans `state`, ou `state` inventé) | ✅ Redirigé vers Réglages `gmail=error` | 2026-10-21 |
| Pièces jointes client | Nouvelle demande avec un vrai PNG | ✅ Tâche créée, pièce `image/png` 70 o | Fichier HTML déclaré `image/png` | ✅ « le contenu du fichier ne correspond pas à son type déclaré » | 2026-10-21 |
| Signature de devis | Admin, `?signature=1` | ✅ 200 `image/png` | Client propriétaire ; visiteur | ✅ 404 ; 403 | 2026-10-21 |
| Paiement Stripe | Webhook signé, 150 € sur une facture de 150 € | ✅ Facture « payée » | 100 € payés sur une facture passée à 150 € ; signature fausse | ✅ Reste impayée + 1 alerte admin ; HTTP 400 | 2026-10-21 |
| Accès aux fichiers | Tests : client propriétaire | ✅ Autorisé | Autre client, fichier caché, sans session ; document sans session (navigateur) | ✅ Refusés (4 tests) ; 403 | 2026-10-21 |
| Vérifications | `npm run check` | ✅ Lint, types, 211 tests | — | — | 2026-10-21 |

## Calendrier : plein écran, panneau repliable, lisibilité (2026-10-21)

| Fonction | Cas passant | Résultat | Cas bloquant | Résultat | Dernière validation |
|---|---|---|---|---|---|
| Plein écran | Réseaux, Mois, fenêtre 1880×1080, 10 publications de test | ✅ Grille jusqu'en bas (plus de vide dessous), 5 semaines de même hauteur | Écran bas 1440×700 | ✅ Hauteur minimale, la page défile | 2026-10-21 |
| Vue Semaine / Tâches | Semaine du 19 oct. ; calendrier des Tâches | ✅ Colonnes pleine hauteur, titres en entier ; Tâches plein écran sous le pense-bête | — | — | 2026-10-21 |
| Panneau repliable | Bouton panneau | ✅ Panneau masqué, grille pleine largeur ; « Semaine suivante » garde `panneau=0` ; le bouton rouvre | Téléphone 390 px | ✅ Bouton masqué (pas de panneau), aucun défilement horizontal | 2026-10-21 |
| Lisibilité | Thèmes clair et sombre | ✅ Week-ends et hors mois teintés, 21 oct. surligné, jours passés atténués | — | — | 2026-10-21 |

## Actions réseaux pour tout client, notes en arborescence (2026-10-21)

| Fonction | Cas passant | Résultat | Cas bloquant | Résultat | Dernière validation |
|---|---|---|---|---|---|
| Client d'une action | « Nouvelle action » avec un client sans publication en base | ✅ Proposé dans la liste (3 options : interne + 2 clients) | Client inconnu envoyé au serveur | ✅ « Client introuvable. » (contrôle existant, inchangé) | 2026-10-21 |
| Arborescence des notes | 2 dossiers, 4 notes (1 épinglée, 1 rappel, 1 sans dossier) | ✅ Épinglées 1, Rappels 1 (pastille), dossiers dépliés avec leurs notes, Sans dossier | Dossier vide | ✅ « Vide — glissez une note ici » | 2026-10-21 |
| Glisser-déposer | « ZZ Note en vrac » déposée sur « ZZ Idées » | ✅ Rangée dans ZZ Idées (vérifié en base) | — | — | 2026-10-21 |
| Ouverture mémorisée | Repli de « ZZ Clients » | ✅ `aria-expanded=false`, enregistré dans le navigateur | — | — | 2026-10-21 |
| Recherche | « reels » | ✅ La note trouvée (dans Rappels et son dossier) | Mot introuvable | ✅ « Aucune note ne correspond. » | 2026-10-21 |
| Téléphone | 390 px | ✅ Arborescence seule, aucun défilement horizontal | — | — | 2026-10-21 |

## Assistant Claude (2026-10-21)

| Fonction | Cas passant | Résultat | Cas bloquant | Résultat | Dernière validation |
|---|---|---|---|---|---|
| Accès | Admin connecté | ✅ Réponse en flux | Sans session ; conversation d'un autre (id inconnu) ; demande vide | ✅ 403 ; 404 « Conversation introuvable. » ; 400 « Demande invalide. » | 2026-10-21 |
| Lecture | « Quelles factures de ZZ Assist Bokao sont en retard ? » (vrai appel Sonnet 5.5) | ✅ « A lu : clients », « A lu : factures » ; 450 €, échue le 02/10, 19 jours de retard | — | — | 2026-10-21 |
| Action confirmée | Carte « Créer une tâche », échéance demain → Confirmer | ✅ Tâche créée en base avec échéance 22/10, lien cliquable, 1 entrée au journal d'audit | — | — | 2026-10-21 |
| Action annulée | — | — | « Marque cette facture payée » → Annuler | ✅ Facture toujours impayée, aucune entrée d'audit ajoutée, Claude le dit | 2026-10-21 |
| Panneau | Bouton étoiles depuis le tableau de bord, demande de note | ✅ Carte « Créer une note » avec client et texte (après correctif : la 1re question d'une conversation neuve était refusée) | Téléphone 390 px | ✅ Panneau plein écran, aucun défilement horizontal | 2026-10-21 |
| Historique | Page Assistant, clic sur la conversation | ✅ Fil rechargé : lectures, cartes « Faite » / « Annulée », réponses | — | — | 2026-10-21 |

## Onglet Mail (2026-10-21)

| Fonction | Cas passant | Résultat | Cas bloquant | Résultat | Dernière validation |
|---|---|---|---|---|---|
| Fabrication des e-mails | Test : copie, objet accentué, pièce jointe | ✅ En-tête Cc, objet encodé, multipart, lignes base64 ≤ 76 caractères | Sans pièce jointe | ✅ Simple e-mail HTML (test) | 2026-10-21 |
| Extraits Gmail | Test : `l&#39;affiche &amp; …` | ✅ Décodé | — | — | 2026-10-21 |
| Accès | Rubrique « Mail » dans le menu | ✅ Présente | Gmail non connecté (local) | ✅ « Gmail n'est pas connecté » + bouton « Connecter Gmail », aucune erreur | 2026-10-21 |
| Vraie boîte (liste, conversation, rangement, envoi, brouillon, liens) | — | ⏳ À valider en production après reconnexion de Gmail par le client | — | — | — |

## Calendrier Réseaux : actions prévues par les routines (2026-10-21)

| Fonction | Cas passant | Résultat | Cas bloquant | Résultat | Dernière validation |
|---|---|---|---|---|---|
| Routine interne (sans client) | « Chaque lundi 9 h », action le jour même | ✅ « Action prévue · … · interne » le lundi 26 oct. ; 5 lundis en novembre | Routine désactivée | ✅ Rien d'affiché | 2026-10-21 |
| Routine client avec avance | « Chaque vendredi 18 h », action 2 jours avant | ✅ Pointillé le mercredi 28 oct. (pour le 30) ; 4 en novembre | Occurrence déjà traitée (vraie action posée) | ✅ Vraie action le 21 oct., pas de pointillé en double | 2026-10-21 |
| Affichage | — | — | « Routines prévues » décoché | ✅ Pointillés masqués, vraie action toujours visible | 2026-10-21 |

## Éditeur de publication (2026-10-21)

| Fonction | Cas passant | Résultat | Cas bloquant | Résultat | Dernière validation |
|---|---|---|---|---|---|
| Visuels à la création | 2 images déposées puis « Créer la publication » | ✅ 2 vignettes + aperçu en direct ; publication créée avec affiche.png (0) puis lineup.png (1) | Faux PNG (page HTML renommée) | ✅ « le contenu du fichier ne correspond pas à son type déclaré », aucune publication créée | 2026-10-21 |
| Texte d'après les visuels | Vrai appel Claude avec 2 images texte (« SOIRÉE DJ / SAMEDI 24/10 / 21H », « BOKAO / LINE-UP ») | ✅ Légende reprenant date, heure, couleurs, repères [heure de fin] [adresse] [tarif] ; « Utiliser ce texte » remplit le texte commun | — | — | 2026-10-21 |
| Visuels sur une publication existante | Dépôt d'une 3e image sur la fiche | ✅ Ajoutée tout de suite (3 vignettes, « 1/3 » dans l'aperçu) | — | — | 2026-10-21 |
| Téléphone | Fiche avec 3 visuels, 390 px | ✅ Aucun défilement horizontal (après correctif : la rangée de visuels élargissait la page à 453 px) | — | — | 2026-10-21 |

## Module Réseaux plus compact (2026-10-22)

| Fonction | Cas passant | Résultat | Cas bloquant | Résultat | Dernière validation |
|---|---|---|---|---|---|
| Liste | 12 publications de test (6 statuts), écran 1512×900 | ✅ Une ligne chacune ; 10 « à venir » visibles sans défiler (7 avant) ; retard et lien manquant sur la ligne | Téléphone 390 px | ✅ Aucun défilement horizontal | 2026-10-22 |
| À faire | 5 actions (4 à faire, 1 faite) | ✅ Groupes En retard / Aujourd'hui / Demain / Cette semaine en listes d'une ligne, « Faites (1) » replié | — | — | 2026-10-22 |
| Grille Instagram | Aucun client choisi | ✅ Boutons des 2 clients dans l'écran, lien vers leur grille | — | — | 2026-10-22 |
| Programmation | Calendrier de routines | ✅ Introduction en une ligne, « Renommer » replié | — | — | 2026-10-22 |

## Fiche publication : parcours en un coup d'œil (2026-10-22)

| Fonction | Cas passant | Résultat | Cas bloquant | Résultat | Dernière validation |
|---|---|---|---|---|---|
| Frise | 4 publications : rédaction + création en cours ; à modifier ; validée et prête ; publiée | ✅ « Création En cours » ; « ! Modification demandée » ; « Validation client 20 oct. · Prête 21 oct. » ; « Publiée 19 oct. » | Création jamais demandée | ✅ « Création non demandée » en pointillés | 2026-10-22 |
| Validation au nom du client | Clic sur « Modification demandée » dans la frise, confirmation | ✅ Statut « validée », « Mikko (au nom du client) », demande de modification effacée | « Publiée » sur un brouillon | ✅ Non cliquable avant validation (l'ancienne case « Faite » le permettait) | 2026-10-22 |
| Mise en page | Fiche complète | ✅ Frise et actions en tête, cartes du bas en colonnes | Téléphone 390 px | ✅ Aucun défilement horizontal | 2026-10-22 |

## BAT : annotation sur l'image et versions (2026-10-22)

| Fonction | Cas passant | Résultat | Cas bloquant | Résultat | Dernière validation |
|---|---|---|---|---|---|
| Annotation (client) | Tâche « À valider », V2 de 2 images, clic à 30 % / 40 % de l'affiche + « Ce texte plus grand » | ✅ Point n°1 à l'endroit cliqué, enregistré (0,30 ; 0,40), nom du client affiché | Refus sans motif ni annotation | ✅ « Le motif est requis. », tâche toujours « à valider » | 2026-10-22 |
| Refus avec annotations | « Refuser » sans motif écrit | ✅ Statut « à modifier », motif « Voir les corrections annotées… 1. affiche-v2.png : Ce texte plus grand » | — | — | 2026-10-22 |
| Versions | V1 (2 images) après un refus, puis V2 | ✅ Pastille V2, « Versions précédentes (V1) » replié, « Comparer avec V1 » côte à côte avec les points | — | — | 2026-10-22 |
| Admin | Fiche tâche après le refus | ✅ V2 avec pastille « 1 », comparaison, V1 repliée, gestion des fichiers | — | — | 2026-10-22 |
| Téléphone | Grande vue d'annotation, 390 px | ✅ Image puis liste des corrections, aucun défilement horizontal | — | — | 2026-10-22 |

## MIKKO EDITOR (2026-12-15)

Vérifié sur le site en local (PostgreSQL, navigateur Chromium) avec un vrai
flyer PSD de 24 Mo. Google n'étant pas joignable depuis l'environnement de
développement, Drive et Google Fonts ont été exercés contre un faux serveur
Google.

| Fonction | Cas passant | Résultat | Cas bloquant | Résultat | Dernière validation |
|---|---|---|---|---|---|
| Accès | Clic sur « MIKKO EDITOR » dans le menu | ✅ Éditeur ouvert, polices et bibliothèques servies par le site | Page et API sans session, puis avec un faux cookie | ✅ Page : retour à la connexion ; API : 403 | 2026-12-15 |
| Ouverture d'un PSD | Flyer de 18 calques | ✅ 8 textes modifiables calés au pixel près, 3 objets dynamiques, 3 formes vectorielles | Calque opaque posé sur tout le visuel | ✅ Signalé, bouton « Masquer ce calque » | 2026-12-15 |
| Texte | Clic sur « SAMEDI 19 DÉCEMBRE », frappe ; couleur sur un seul caractère | ✅ Texte et portion modifiés | Police absente | ✅ Aperçu gardé, bouton vers la bibliothèque | 2026-12-15 |
| Panneau Texte | Boutons Gauche / Centre / Droite | ✅ Libellés entiers, aucun débordement (corrigé après relecture : « Gauche » dépassait) | — (mise en forme) | — | 2026-12-15 |
| Objet dynamique | Contenu PSB ouvert, modifié, renvoyé ; remplacement ; filtre modifiable ; contenu Illustrator | ✅ Visuel mis à jour, place et fusion gardées, tracés modifiables | Contenu lié externe, absent du PSD | Message prévu, non rejoué | 2026-12-15 |
| Enregistrement PSD | Même flyer réécrit, relu par un logiciel tiers (psd-tools) | ✅ 8 textes, 3 objets dynamiques avec leurs fichiers, 3 formes | — | — | 2026-12-15 |
| Polices | Zip de 3 polices ; Google « Bebas Neue » ; rechargement ; suppression | ✅ Enregistrées, retrouvées, supprimées | Fichier HTML nommé `.ttf` | ✅ 415 « Ce fichier n'est pas une police » | 2026-12-15 |
| Drive, connexion | Consentement simulé | ✅ Compte connecté, retour dans l'éditeur | Retour Google forgé (mauvais `state`) | ✅ Refusé, aucun compte relié | 2026-12-15 |
| Drive, fichiers | Dossier parcouru, PSD ouvert ; PSD de 23 Mo remplacé en 3 morceaux ; 4 JPEG dans un nouveau dossier | ✅ Fichiers reçus complets et relus | Nom `page.html` ; session d'envoi forgée | ✅ 400 dans les deux cas | 2026-12-15 |
| Base | Migrations `editor_fonts` et `admin_drive_connection` sur une base neuve | ✅ Appliquées à la main par `psql` | — | — | 2026-12-15 |

## Points restant ouverts pour une prochaine passe de validation

- Glisser-déposer et `<select>` natif du Kanban Prospection (limite outil, voir ci-dessus).
- Rendu en navigateur de `/admin/contacts` (grille alignée, bouton "Modifier" en icône, tri, bouton "Créer un contact" avec choix Nouveau/Affecter) et du même choix sur la fiche client : **non observé**, pages derrière la connexion admin. La logique serveur (actions, contraintes, migration) a en revanche été testée directement contre la base réelle. À confirmer à la première ouverture : le sélecteur "Affecter un contact existant" (liste potentiellement longue selon le nombre de contacts), et le comportement du formulaire de création quand `clients`/`existingContacts` sont vides.
- Flux "mot de passe oublié" et "réinitialiser depuis l'admin" pour un contact ayant plusieurs accès ouverts (email partagé entre 2+ clients) : le code choisit le premier accès trouvé (voir commentaire dans `password-reset.ts`), non testé en conditions réelles faute de cas réel existant — à surveiller si ce cas se présente un jour.
- Rendu en navigateur de l'ensemble de ce lot (Clients, fiche client, Tâches, fiche tâche, Documents, Notes, Finances) : **non observé** — toutes ces pages sont derrière la connexion admin. `tsc`, lint et build de production passent sur l'ensemble ; les points les plus sensibles (promotion BAT, facture mensuelle, CompanyDocument/PaymentRecord, export PDF des notes) ont en revanche été testés directement en base ou par rendu réel, pas seulement par lecture de code. À confirmer à la première ouverture : la vue "Bacs" des documents, les deux colonnes de la fiche tâche, et le rendu visuel du PDF exporté (police, mise en page) qui n'a été vérifié que par inspection des octets, pas à l'œil.
- Rendu en navigateur de la refonte des réglages, du menu de la roue et des trois nouveaux menus des Notes (taille, couleur, surlignage) : **non observés** — pages derrière la connexion admin. Les extensions TipTap, le schéma de l'éditeur et les règles CSS ont en revanche été vérifiés pour de vrai. À confirmer à la première ouverture : la fermeture des menus au clic extérieur, le rendu des deux colonnes de réglages, et surtout la **lisibilité réelle d'un surlignage en thème sombre**, qui n'a été établie que par calcul.
- **Le client ne voit pas qu'une tâche est bloquée** : "Bloqué" se replie sur l'étape "Nouveau" de la timeline de l'espace client. Choix assumé (le blocage est une information interne), consigné au cahier des charges le 2026-07-31 — à rouvrir si le client doit être averti, ce qui demanderait une 5e étape ou un état d'avertissement.
- Statut "Bloqué" : **finalement observé en navigateur** dans les filtres de l'espace client (« Tous / Nouveau / Non commencé / **Bloqué** / En cours / À valider / BAT validé / À modifier / Terminé »), au bon rang. Restent non observés le Kanban et le sélecteur de statut de l'admin, qui se peuplent depuis la même requête.
- Rendu en navigateur du nouveau sélecteur de couleur (`/admin/listes`, 2026-07-31) : **non observé**, même raison que ci-dessus (page derrière la connexion admin). Les classes CSS, la cohérence des tables et la compatibilité des données ont en revanche été vérifiées pour de vrai. À confirmer à la première ouverture : l'ouverture/fermeture de la grille, le clic à l'extérieur, et le rendu des 24 pastilles en mode sombre.
- Rendu en navigateur des 4 changements côté **admin** de la session du 2026-07-31 (menu `FilterMenu` sur les 6 pages, modale "Ajouter un document", champ "Temps estimé" à la création, barre d'outils collante des Notes) : **non observés**. La session d'assistance ne saisit pas de mot de passe dans un formulaire, y compris en développement local, et toutes ces pages sont derrière la connexion admin — seul l'espace client de démo, accessible sans identifiants, a pu être exercé réellement. Build de production, `tsc --noEmit` et lint passent sur l'ensemble. À confirmer à la première ouverture de l'admin, en particulier : la pastille de filtres actifs, et le comportement du `<details>` sur mobile (largeur du panneau, débordement).
- Cron `/api/cron/prospect-reminders` en conditions réelles (avec `CRON_SECRET`).
- Envoi d'email prospect avec un compte Gmail réellement connecté (le compte de test a un token expiré).
- Recherche IA avec une vraie clé `ANTHROPIC_API_KEY` (le client doit la fournir).
- Rendu visuel pixel du guide PDF (aucun visualiseur PDF disponible dans cette session).
- Reprise complète de l'historique pré-2026-07-28 (voir portée ci-dessus).
- Invalidation multi-session réelle (`destroyOtherSessionsForSubject`) avec deux appareils/navigateurs simultanés.
- Suppression réelle d'un client via le step-up (`deleteClient`) — vérifié uniquement jusqu'à l'ouverture du formulaire.
- Upload réel en navigateur pour la validation par signature binaire (outil sans sélecteur de fichier).
- CSP en mode bloquant (une fois le Report-Only confirmé propre sur une période d'usage réel).
- Rate limiting général au-delà du login/reset (routes API coûteuses) — priorité basse, non traité cette passe.
- 2FA/TOTP admin — chantier séparé, non traité cette passe.
- Notifications multi-admin (`getAdminEmails`/`sendEmailToAdmins`) avec plusieurs comptes admin réellement actifs simultanément (vérifié par relecture de code uniquement, un seul compte réel disponible pour les tests du 2026-07-29).
- Digest hebdomadaire (`sendWeeklyDigest`) en conditions cron réelles sur Scalingo (testé manuellement en local avec le bon secret, pas encore observé via le planificateur Scalingo lui-même).
- Sauvegarde des fichiers OVH Object Storage (documents/livrables/médias) — aucune solution automatisée à ce jour, piste notée dans le cahier des charges.
- Cas `createAdmin` avec un email déjà utilisé par un admin existant — vérifié par relecture de code uniquement.
- **Aucun test automatisé dans le projet** : chaque validation repose sur une passe manuelle en navigateur. Les 3 dernières sessions ont chacune révélé de cette façon un bug qu'un test unitaire aurait attrapé immédiatement (compteur incluant les tâches archivées, création de contact cassée par un `null`, taux horaire global gonflé). Proposé en priorité le 2026-07-30, écarté par le client — constat maintenu ici.
- Sauvegarde complète sur un **gros volume réel** (plusieurs Go, livrables vidéo) : testée en local sur quelques fichiers seulement. Le flux et la mémoire constante sont vérifiés par construction, pas encore par une archive de plusieurs Go.
- Alerte d'erreur avec une **vraie clé Resend** : validée avec le repli console (`RESEND_API_KEY` absente en local), pas encore avec un envoi réel.
- Plafond de 10 alertes/heure : la déduplication par erreur a été testée, le plafond global ne l'a pas été (il faudrait provoquer plus de 10 erreurs distinctes).
- CSP toujours en Report-Only **sans point de collecte** (`report-uri`/`report-to` absents) : les violations n'arrivent que dans la console du visiteur, donc la phase d'observation ne peut pas conclure. Signalé le 2026-07-30, non traité.
- L'alerte d'erreur passe par `sendEmailToAdmins`, qui **lit la base** pour connaître les destinataires et y journalise l'envoi. Or une panne de base est précisément un incident qu'on veut voir remonter : dans ce cas l'alerte échoue silencieusement. Constat relevé pendant la passe de nettoyage, non traité (il faudrait une adresse de secours en variable d'environnement).
- L'inventaire de sauvegarde sous-estime le volume : les avatars et les couvertures du portfolio comptent pour 0 octet (leur taille n'est pas stockée en base). Le libellé dit « environ », mais l'écart grandira avec le nombre d'avatars.
- Mentions légales et conditions de vente toujours en texte d'attente depuis le 2026-07-13 — obligation légale, nécessite les informations réelles et une relecture professionnelle.
- **Assignation des tâches à un administrateur** : non construit (le client travaille seul aujourd'hui, "prévu mais pas encore"). Constat à reprendre le jour où un second compte est actif — les comptes multi-admin existent depuis le 2026-07-29 mais `Task` n'a aucun champ de responsable.
- Rapport Temps & rentabilité : le rattachement d'une session de chronomètre à une période se fait sur sa date de **début**. Une session à cheval sur une borne compte donc entièrement pour le jour où elle a commencé — acceptable à ce volume, à revoir si des sessions de plusieurs jours apparaissent.
- Seuils du planning de charge (25 h "chargée", 40 h "surcharge") : valeurs posées par défaut pour une activité solo, jamais confrontées au rythme réel. À ajuster dans `workload-chart.tsx` après quelques semaines d'usage — utilisés uniquement en repli pour les semaines sans capacité réellement saisie depuis le 2026-07-31.
- Rendu en navigateur du moteur de capacité (2026-07-31) : pop-up de saisie hebdomadaire, section "Charge non répartie" et alerte orange/rouge sur le champ Échéance — **non observés**, page Planning et fiche tâche derrière la connexion admin. La logique de calcul a en revanche été testée directement en base (voir section dédiée ci-dessus). À confirmer à la première ouverture : la navigation entre semaines dans la pop-up, et le déclenchement effectif de l'alerte à la saisie (débounce de 400 ms).
- Rendu en navigateur du design retravaillé du Planning (2026-08-01) : nouvelle palette de statut, repère de capacité, infobulles, bouton "Copier la semaine précédente", bascule évènement/échéance, tuiles du tableau de bord, graphique de tendance — **non observés**, page derrière la connexion admin. La logique (calculs, bascule de base, temps chronométré) a été testée directement en base ; le rendu visuel du graphique de charge a en revanche été confirmé par reproduction HTML isolée (voir section dédiée). À confirmer à la première ouverture : couleurs réelles des tuiles en mode sombre, infobulles des deux graphiques, alignement des 4 tuiles sur mobile.
- Planning : tuiles "client le plus chargé" et "vélocité récente" — proposées mais non retenues par le client pour le tableau de bord du 2026-08-01, à reprendre si besoin, rien à valider pour l'instant.
- Rendu en navigateur des retours d'usage du 2026-08-01 sur les graphiques Planning (position de la bulle "+n", infobulles corrigées, navigation entre semaines, paliers basés sur la capacité moyenne) : **non observé**, page derrière la connexion admin. La logique de calcul et le mécanisme des infobulles ont en revanche été testés directement en base et via une reproduction HTML isolée. À confirmer à la première ouverture : lisibilité du texte de navigation ("Du ... au ...") sur mobile, et l'infobulle à l'extrémité gauche/droite de la fenêtre de 16 semaines (clipping horizontal potentiel non testé, distinct du clipping vertical corrigé ici).
- Rendu en navigateur de la vue jour, de la surbrillance de la semaine en cours et des couleurs d'écart corrigées (2026-08-01) : **non observé**, page derrière la connexion admin. La logique d'agrégation par jour et la palette de couleurs ont été testées directement en base ; le rendu de `DailyChart` (jauges, statut en icône, surbrillance "aujourd'hui") a été confirmé par une reproduction HTML isolée fidèle à la structure réelle du composant. À confirmer à la première ouverture : lisibilité du texte "*" (repli sur la capacité moyenne) en bas de la vue jour, et la bascule Vue semaine/Vue jour sur mobile.
- Rendu en navigateur de la barre "Reste" (2026-08-01, temps réel restant) : **non observé** — la reproduction HTML isolée préparée pour ce point n'a pas pu être affichée (panneau navigateur bloqué au moment du test). Le calcul a en revanche été vérifié directement en base (deux tâches réelles, dont une en dépassement), et la structure (grille, pas de ligne `items-end` donc pas de risque du défaut d'alignement déjà rencontré sur cette page) a été relue avec attention. À confirmer à la première ouverture : alignement visuel de la seconde barre sous la première, et lisibilité du texte "Dépassé de Xh" en couleur d'avertissement.
- Rendu en navigateur du filtre "Sans client", de l'action rapide "Affecter à un client" et du formulaire de suppression définitive (2026-08-02) : **non observé**, page derrière la connexion admin. La logique (détection d'orphelin, cascade, destruction de session) a été testée directement en base sur un cycle complet réel. À confirmer à la première ouverture : alignement de la ligne "orpheline" (3 colonnes seulement, contre 6 pour une ligne normale), et l'affichage du message d'avertissement multi-clients quand il dépasse une ligne.
- Bouton "Préparer le mail" sur la fiche tâche (`SendDeliverablesButton`) — rendu non observé en navigateur, voir la ligne correspondante ci-dessus.
- Ouverture réelle du brouillon dans un client de messagerie (Mail, Gmail web, Outlook) — le lien `mailto:` a été vérifié dans le DOM et décodé, mais aucun client mail n'est pilotable depuis cette session : à confirmer une fois en usage réel, en particulier le rendu des guillemets français et du tiret cadratin dans l'objet.
- Création et édition d'un contact en navigateur (les deux formulaires ont été affichés, aucune soumission exercée) — voir les deux lignes ⚠️ ci-dessus.
- Connexion réelle d'un contact à son espace après avoir suivi un lien d'invitation (le parcours a été vérifié jusqu'à la génération du lien, pas jusqu'à la définition du mot de passe puis la connexion).
- Fermeture d'accès pendant qu'une session client est ouverte : la révocation (`destroyAllSessionsForSubject`) est appelée, mais l'effet sur un navigateur client réellement connecté n'a pas été observé.
- Réordonnancement (boutons monter/descendre) des galeries au sein d'un pilier et des médias au sein d'une galerie (2026-08-16) : logique identique à celle déjà validée pour l'ancien réordonnancement des médias directement sous un pilier (même transaction d'échange de `sortOrder`), non ré-exercée en navigateur pour cette passe.
- Suppression d'une galerie ou d'un pilier avec plusieurs galeries/médias réels en stockage S3 (2026-08-16) : le parcours de nettoyage du stockage a été relu (traverse pilier → galeries → médias) mais exercé seulement sur des fichiers de test factices en local, pas sur un volume réel.
- Rendu mobile des nouvelles pages portfolio (liste des galeries d'un pilier, page dédiée d'une galerie) : non observé, seul le rendu desktop a été vérifié en navigateur.
- Purge automatique planifiée (`cron.json`, tâche quotidienne) avec les nouveaux réglages : seul le déclenchement manuel ("Purger maintenant") a été testé pour cette passe ; le chemin cron lui-même appelle la même fonction (`purgeExpiredDeliverables`), non re-testé via un vrai déclenchement planifié.
- Rendu en navigateur de la vue Liste "tableur" de la prospection (2026-08-17) : **finalement observé** dans une passe ultérieure la même journée (capture d'écran, dev server + compte admin de test + prospects de démo) — édition en place confirmée visuellement et persistée en base. Restent non observés à ce stade : la largeur du tableau sur mobile/tablette (`overflow-x-auto`), et le remontage de la cellule (`key={defaultValue}`) après une modification par un autre onglet ouvert sur la même page.
- Rendu en navigateur des 4 nouveaux champs prospect (Ville/Activité/Lien Instagram/Lien WhatsApp) et de l'import du fichier réel du client (2026-08-17) : **non observé** — ajoutés après la capture d'écran ci-dessus, pas de nouvelle capture prise pour ce lot précis. La logique (schéma, formulaire, table, import CSV avec découpage de la colonne "Contact") a en revanche été testée directement contre une base Postgres réelle avec les 87 lignes réelles du fichier client (voir section dédiée). À confirmer à la première ouverture : la largeur du tableau à 11 colonnes (`min-w-[1440px]`, défilement horizontal), et l'icône d'ouverture de lien à côté des cellules "Lien Instagram"/"Lien WhatsApp" une fois renseignées.
- Blocage au téléchargement direct d'un livrable verrouillé (`/api/fichiers/livrables/[id]`, code 402) : vérifié par relecture de code seulement — non exercé par une requête directe sur l'URL du fichier dans cette passe (voir section dédiée pour le détail).
- Verrou paiement avec un BAT réel en attente sur un client verrouillé : non exercé (le client de démo réutilisé pour les tests n'en avait pas) — la logique de code exclut explicitement `kind !== "final"` à deux endroits (affichage et téléchargement), non re-testée avec un cas réel.
- Rendu mobile des nouveaux contrôles (case à cocher sur la fiche client, contrôle tri-état sur la fiche tâche, message bloqué côté espace client) : seul le rendu desktop a été observé en navigateur (2026-08-21).
- **PayPal, tout le parcours réel** (création de commande, redirection, approbation, capture) : non testable dans cet environnement, aucun compte PayPal Developer disponible. Seule la dégradation "non configuré → bouton masqué" a été vérifiée. À tester en priorité dès que le client fournit des identifiants sandbox, avant tout identifiant de production.
- **Cas limite assumé de la capture PayPal** : contrairement à Stripe (webhook serveur-à-serveur, fiable même si le client ferme l'onglet), la confirmation PayPal de ce lot se fait uniquement au retour du navigateur sur `/api/paypal/capture`. Un client qui paierait puis fermerait l'onglet avant la redirection resterait donc marqué "impayé" côté site, malgré un débit réel côté PayPal — décalage à surveiller si ça arrive ; ajouter un webhook PayPal serait le correctif si ce cas se présente en usage réel.
- Glisser-déposer Kanban d'une tâche "Nouveau" verrouillée "avant travail" (2026-08-22) : non exercé réellement — voir section dédiée pour le détail. Comportement attendu par construction (même action serveur que le sélecteur de statut), pas confirmé visuellement.
- Rendu mobile des nouveaux contrôles "avant de travailler" (case client, contrôle tri-état sur la fiche tâche) : seul le rendu desktop a été observé en navigateur (2026-08-22).
- Galerie publique 2 colonnes avec une vraie vidéo uploadée (2026-08-22) : non observé, voir section dédiée — la galerie de test ne contenait que des photos.
- Galerie publique 2 colonnes avec un texte avant/après réellement long (2026-08-22) : `max-w-[65ch]` vérifié par lecture de code seulement, non observé avec du vrai contenu.
- **Comportement réel sous les 512 Mo de production (2026-08-23)** : les mesures mémoire ont été faites dans cet environnement de développement, pas dans le conteneur Scalingo. Le facteur ×2,5 et le raisonnement sur les plafonds valent donc par construction, mais le fait que les crashs cessent effectivement ne pourra être confirmé qu'après mise en ligne, en surveillant les redémarrages et les emails "Erreur serveur".
- **Envoi d'un fichier entre 50 et 80 Mo** (juste sous le plafond par fichier, proche du plafond de cumul) : non exercé, seuls un fichier de 2 Mo (accepté) et un de 55 Mo (refusé) l'ont été. Le comportement attendu est un envoi qui aboutit, à confirmer en usage réel.
- **Envoi multi-fichiers dépassant le cumul de 80 Mo** : le garde `MAX_UPLOAD_TOTAL_SIZE` a été vérifié par lecture de code seulement, non exercé avec plusieurs fichiers réels.
- **Téléchargement en streaming depuis un stockage S3 réel** : vérifié uniquement contre le stockage local (`storage/`), les deux implémentations partageant la même interface `readStream` déjà utilisée en production pour les livrables. À confirmer au premier téléchargement réel de document en ligne.
- **Pagination : cas limite "page au-delà du total"** (ex. `?page=999` sur une liste qui n'a que 18 pages) : non exercé — `skip`/`take` de Prisma renvoie simplement une liste vide dans ce cas, la page afficherait "Aucun document/aucune tâche" sans lien "Précédent" cassé (le composant `Pagination` recalcule ses liens à partir de `currentPage` et `totalPages`, pas de code spécifique à ce cas), à confirmer en usage réel.
- **Rendu mobile de la pagination** (2026-08-24) : seul le rendu desktop a été observé en navigateur.
- **Bump `@aws-sdk/client-s3` 3.726.1 → 3.1117.0 contre le vrai bucket OVH (2026-08-24)** : non testable depuis cet environnement local (`STORAGE_S3_*` non renseignées en dev, stockage disque local utilisé à la place). La confiance repose sur la fermeture officielle du ticket OVH ayant motivé le figeage (voir ci-dessus), pas sur un envoi réel. **À vérifier en priorité juste après le déploiement** : un envoi + téléchargement + suppression réels d'un document ou livrable en production, en surveillant les logs Scalingo pour toute erreur `SignatureDoesNotMatch` (403) — le signal exact de la régression déjà rencontrée une fois sur cette dépendance.
- **Sélecteur de club, requête forgée réelle (2026-08-25)** : le garde-fou anti-usurpation de `switchClientSpace` (id d'un `ClientContact` appartenant à un autre `Contact`) a été relu en code, pas exercé par une vraie requête HTTP forgée contournant l'UI — à confirmer si l'occasion se présente (outil d'intercession HTTP, ou test automatisé futur).
- **Pense-bête avec un second compte admin réellement actif** (2026-08-27) : non exercé, un seul compte admin de test disponible dans cet environnement. La liste est partagée par construction (pas de champ `adminId`), à confirmer visuellement le jour où un second compte admin est utilisé en parallèle.
- **Rendu mobile du pense-bête** (2026-08-27) : seul le rendu desktop a été observé en navigateur.
- **Garde serveur « on ne modifie que ses propres messages »** (2026-09-25) : vérifiée par lecture de code, pas exercée de bout en bout. L'interface ne propose pas le bouton sur un message du client, et une soumission forcée du formulaire avec l'identifiant d'un message client n'a pas abouti (action jamais invoquée, message inchangé en base) — mais aucune requête n'a réellement atteint la garde elle-même. La seule façon de l'atteindre depuis cette session aurait été de retirer temporairement le contrôle d'affichage, ce que la protection de l'environnement refuse à juste titre. À confirmer le jour où un harnais de tests automatisés permettra d'appeler l'action directement.
- **Rendu mobile des nouvelles pop-up et des formulaires d'édition de la section Réseaux** (2026-09-25) : seul le rendu desktop a été observé en navigateur.
- **Images de la galerie de la démo** (2026-09-28) : **cassées en ligne**, faute d'en-tête CORS sur le seau OVH (voir la section dédiée). Le reste de la démo — soirées, réservations, coupons, fidélité, infos pratiques, avis — fonctionne. Les vidéos n'ont pas été testées séparément : elles empruntent le même chemin et échoueront de la même façon.
- **Mot de passe public de la démo** (2026-09-28) : `Motdepasse123` figure dans le dépôt de l'application, pour le compte propriétaire comme pour le compte membre. Le changer a été retenu, mais reste à faire — et le bouton « Réinitialiser la démo » du back-office le rétablirait, puisqu'il rejoue le jeu de démonstration. À confirmer le jour où le back-office sera déployé.
- **Démo `/demo` en ligne sur www.mikkovisuel.fr** (2026-09-28) : vérifiée depuis `http://localhost:3000` contre l'API réelle, pas encore depuis le domaine de production au moment de la rédaction. Les galeries photos et vidéos de la démo n'ont pas été ouvertes une à une.
- **Cause racine du sélecteur de fichier bloqué chez le client** (2026-09-29, précisé le 2026-10-01) : l'environnement est l'**application installée** (fenêtre « standalone »), où la fenêtre de sélection ne s'ouvre pas sans lever d'erreur. Le pourquoi exact reste inconnu (limitation de Chrome en mode standalone, ou fenêtre système rendue derrière). Contourné plutôt que corrigé : détection + champ natif + glisser-déposer. Reste non identifiée : Non reproduite en local ni dans le navigateur intégré ; les journaux de production ne portent aucune trace des tentatives. Pistes non vérifiées faute d'accès à sa machine : une fenêtre de sélection restée active dans Chrome (l'ouverture suivante est alors ignorée en silence jusqu'au rechargement de l'onglet), ou une extension interceptant le clic. À confirmer au prochain signalement — le repli affiche désormais un message qui permettra de trancher.
- **Refonte macOS, écrans non regardés** (2026-10-14) : 18 écrans vus en capture (dont Kanban, Calendrier, Portfolio, Notes) ; 20 écrans vérifiés en rendu serveur (HTTP 200, barre d'outils et titre présents, aucune erreur). Non vérifiés faute de données : la boîte mail Gmail d'un client et un fil de messages, l'application d'un plan et le suivi d'un plan appliqué, les réglages réseaux d'un client — convertis par le même outil, ils passent la compilation et le lint.
- **Affichage téléphone sur un vrai appareil** (2026-10-14) : contrôlé seulement par émulation à 375 px dans le navigateur, pas sur un iPhone. La sélection multiple des tâches en cartes (barre d'actions groupées) n'a pas été exercée.
- **Campagnes programmées de la démo** (2026-09-28) : le processus `worker` est à zéro instance, aucun planificateur ne tourne. Un écran montrant une campagne programmée resterait figé, sans erreur visible. Non exercé.
- **Démo `/demo` contre l'API de démonstration réelle** (2026-09-27) : non exercée, l'API de démonstration n'est pas encore en ligne sur Scalingo. Testée contre une API locale identique. À vérifier après sa mise en ligne : chargement de la configuration, « Essayer la démo », photos de la galerie.
- **Coquille Workspace avec données** (2026-10-20) : la base locale ne contenait aucune donnée métier ; compteurs du tiroir, raccourcis statuts/clients sous « Tâches », chrono dans la barre du haut et résultats de la recherche n'ont pas été revus visuellement dans le nouveau style (logique inchangée). À regarder en production.
- **Édition Administratif, remplacement du PDF d'une facture** (2026-10-20) : le remplacement a été exercé sur un document société (même code) mais pas sur une facture ; le refus d'un fichier non PDF n'a pas été rejoué dans la fenêtre (même contrôle que l'ajout).
- **Mon affichage** (2026-10-20) : le glisser-déposer à la souris n'a pas été rejoué (les flèches, même fonction, l'ont été) ; la page d'accueil après une vraie connexion par mot de passe non rejouée (mot de passe local inconnu) ; colonnes de la Prospection vérifiées en compilation seulement, faute de prospect dans le jeu de test final.
- **Livraison 3** (2026-10-20) : glisser-déposer d'une publication dans le nouveau calendrier non rejoué (même composant de dépôt qu'avant) ; vue Bacs et calendrier des Tâches vus en compilation seulement ; routines prévues absentes du jeu de test.
- **Fiche client** (2026-10-20) : changement du logo dans sa nouvelle fenêtre, archivage et suppression depuis le menu ⋮ non rejoués (composants d'origine, déplacés) ; « Voir son espace client » non vu faute de contact avec espace actif.
- **Écran d'une tâche** (2026-10-20) : l'alerte de capacité à l'échéance n'a pas été vue (pas de capacité saisie en local) ; dupliquer / archiver / supprimer depuis « ⋮ », validation/refus et verrou « avant de travailler » non rejoués (composants d'origine, déplacés).
- **Prospection** (2026-10-20) : la modification groupée du statut et la suppression groupée n'ont pas été rejouées après la refonte (code inchangé) ; Recherche IA dans sa fenêtre non lancée (coût d'API).
- **Audit 2026-10-21** : l'IP retenue derrière Scalingo (dernière valeur de `X-Forwarded-For`) n'a pas été vérifiée en production ; la connexion Gmail complète avec un vrai compte Google n'a pas été rejouée (seuls le départ avec `state` et le refus d'un retour forgé l'ont été) ; la pastille d'accent du bloc « Aujourd'hui » et le lien « Signé » vus en code seulement.
- **Notes 2026-10-21** : glisser-déposer testé par évènements simulés dans Chrome, pas à la souris ; création d'une note par le survol d'un dossier et passage arborescence → éditeur → retour sur téléphone non rejoués.
- **Assistant 2026-10-21** : seules les actions « créer une tâche », « créer une note » (carte) et « marquer une facture payée » (annulée) ont été rejouées ; les autres (modifier tâche / prospect, action et brouillon réseaux, relance de paiement par e-mail) sont vérifiées par compilation seulement. Comportement derrière le routeur Scalingo (réponses longues) non observé en production.
- **Onglet Mail 2026-10-21** : aucune boîte Gmail connectée en local ; liste, lecture, rangement, envoi, transfert avec pièces jointes, brouillons, création de tâche / note et lecture d'e-mail par l'assistant sont à valider en production avec la vraie boîte, après reconnexion de Gmail.
- **Éditeur de publication 2026-10-21** : réordonner et retirer un visuel (création et fiche), onglets de texte par réseau et enregistrement d'une modification vérifiés par compilation seulement ; dépôt d'une vidéo MP4 non rejoué.
- **BAT 2026-10-22** : numérotation V3 après un 2e refus et passage en livrable final de la seule dernière version vérifiés par lecture du code ; refus d'une annotation par le serveur hors « À valider » non rejoué (l'écran ne la propose plus).
- **MIKKO EDITOR** (2026-12-15) : PSD enregistré non rouvert dans Photoshop lui-même ; éditeur non testé dans Safari ; Google Drive et Google Fonts jamais exercés contre les vrais serveurs Google ; polices non testées sur le stockage S3 de production (même adaptateur que les notes) ; `prisma migrate deploy` non exécuté ici (moteur Prisma non téléchargeable), le SQL l'a été.
