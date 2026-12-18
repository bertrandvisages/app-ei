@AGENTS.md

# Place dans l'architecture

DASH-EI est le dashboard d'admin de l'écosystème `lenoncote.fr`. Trois composants :

| Composant | Rôle | URL | Repo |
|---|---|---|---|
| `lenoncote` | Site public Astro statique | `preview.lenoncote.fr` | `bertrandvisages/noncote` |
| **`DASH-EI`** (ce repo) | Dashboard Next.js | `dash.lenoncote.fr` | `bertrandvisages/app-ei` |
| Supabase self-host | Auth + DB + Storage | `supabase.lenoncote.fr` | — |

Les trois tournent sur le même VPS Hostinger (`178.16.130.176`) orchestré par Coolify.

# Stack

- **Next.js 16** App Router (note les changements de convention v16 : `app/icon.svg` pas `app/favicon.svg`, etc.)
- React 19, TypeScript strict
- Tailwind v4 (sans `tailwind.config`, directives dans `globals.css`)
- shadcn/ui (composants dans `src/components/ui/`)
- Tiptap 3 (`rich-editor.tsx` simple, `rich-editor-full.tsx` complet avec table + headings)
- Supabase SSR (`@supabase/ssr` + middleware) — clé anon côté front, service_role côté server

# Workflow éditorial

L'éditeur navigue dans le dashboard et :
1. Crée / édite un dossier ou une opinion (table `dossiers` / `contributions` côté Supabase)
2. Clic **Publier** ou **Republier** → `PUT /api/content/<entity>` met le status à `publie` et bump `published_at`
3. Le route handler appelle **`triggerLenoncoteRebuild()`** (helper `src/lib/trigger-deploy.ts`) qui POST le webhook Coolify avec `Bearer COOLIFY_API_TOKEN`
4. Le site `preview.lenoncote.fr` rebuilde (~1 min) et lit les nouvelles données depuis Supabase

Le status badge dans les tables affiche **Modifié** quand `updated_at > published_at + 2s` (calculé serveur dans `is_modified`). Republier remet à zéro.

# Pages dashboard

| Route | Données | Notes |
|---|---|---|
| `/dashboard` | redirect → `/dashboard/dossiers` | |
| `/dashboard/dossiers` | `dossiers` table | CRUD, publish, génération image Gemini |
| `/dashboard/contributions` | `contributions` table | dito + champ `citation` (avec génération IA) |
| `/dashboard/auteurs` | `authors` table | CRUD, upload photo Supabase Storage |
| `/dashboard/abonnes` | `subscribers` ∪ `inscrits` | filtres, tri, suppression admin |
| `/dashboard/utilisateurs` | `profiles` | admin only, créer/supprimer éditeurs |
| `/dashboard/seo` | `seo_keywords` + API Google | admin + seo (onglet Connexion : admin seul) : mots-clés suivis (historique de positions), Search Console et GA4 en direct |
| `/dashboard/utm` | — (navigateur) | admin + seo : générateur de liens UTM (source/support calés sur les canaux GA4), historique en localStorage ; les visites ressortent dans SEO › Analytics › Campagnes |

Les routes de contenu vivent sous `/api/content/*`. Elles s'appelaient `/api/wordpress/*` jusqu'au 18 novembre 2026, nom hérité de la migration d'origine ; si tu croises ce chemin quelque part, il est périmé.

# Tables Supabase consommées

Voir CLAUDE.md de `lenoncote` pour la vue globale. Côté DASH-EI :
- `profiles` (rôle `admin`, `seo` ou `editeur`, cf. `src/lib/roles.ts`) → gate les pages et boutons. `seo` (« Éditeur SEO ») = éditeur + module SEO + bouton « Générer SEO », sans utilisateurs, comptes Google ni suppression d'abonnés (migration `supabase-role-seo.sql`)
- `authors`, `dossiers`, `contributions`, `articles` → CRUD éditorial
- `inscrits` + `subscribers` → vue Abonnés
- `storage.objects` (bucket `media`) → upload via `/api/content/upload` puis URL stockée dans `image_url` / `cover_image_url`

# Intégrations externes

## Supabase Storage (MinIO)

Bucket `media`, public read. RLS autorise les authentifiés à INSERT/UPDATE/DELETE. Les uploads vont dans des sous-dossiers conventionnels :
- `authors/<original-path>` pour les photos d'auteurs
- `dossiers/generated/<timestamp>.png` pour les covers IA
- `contributions/generated/<timestamp>.png` idem
- `uploads/<folder>/<timestamp>-<name>` pour les uploads ad hoc

## Gemini 3 Pro Image

- `/api/generate-image` : prompt construit serveur à partir de `style` + `title` + `content`, préfixe photoréaliste hardcodé (voir AGENTS.md du repo `lenoncote`)
- `/api/generate-citation` : Gemini 2.5 Flash, `thinkingConfig.thinkingBudget=0` pour éviter les troncatures
- Requiert `GEMINI_API_KEY` runtime côté serveur

## Google Search Console + GA4 (module SEO)

- Accès par **OAuth** (client « Application Web » dans Google Cloud, projet `noncote`), géré dans le dashboard : SEO → onglet **Connexion** → « Connecter un compte Google ». Plusieurs comptes possibles ; `seo_settings` dit quel compte sert Search Console et lequel sert GA4 (ex. GSC agence, GA4 client). Code dans `src/lib/seo/google.ts`, aucune dépendance npm.
- Runtime : `GOOGLE_OAUTH_CLIENT_ID`, `GOOGLE_OAUTH_CLIENT_SECRET` (+ `GOOGLE_OAUTH_REDIRECT_URI` facultatif, sinon déduite des en-têtes `x-forwarded-*`). URI de redirection à déclarer dans Google Cloud : `https://dash.lenoncote.fr/api/seo/google/callback`.
- ⚠️ Écran de consentement **publié** (« En production »). En mode « Test », Google expire les refresh tokens au bout de 7 jours → le module se déconnecte tout seul. L'avertissement « application non validée » à la connexion est normal (Paramètres avancés → Accéder).
- API à activer dans le projet : Search Console API, Google Analytics Data API, **Google Analytics Admin API** (listes des propriétés GA4).
- On a d'abord essayé un compte de service : Search Console et GA4 refusaient son e-mail (« ne correspond à aucun compte Google »). Abandonné.
- GA4 du site = la nôtre (`G-DHHWE8LZ37`) ; celle du client vit dans son conteneur GTM. GA4 ne compte que les visiteurs ayant accepté les cookies (tarteaucitron).
- Schéma : `supabase-seo.sql` (v1 mots-clés, v2 colonnes éditoriales, v3 comptes Google + réglages, v4 page qui se positionne, v5 brief de contenu, v6 brouillons `seo_drafts` ; RLS activée sans policy : accès uniquement via les routes, en service_role).

## SERPmantics (rédaction assistée)

- Serveur MCP en JSON-RPC (`https://app.serpmantics.com/api/v1/mcp`, `Authorization: Bearer`), même compte et même clé que le blog BSA (`site-bsa/blog-kit/tools/serpmantics.py`). Runtime : `SERPMANTICS_API_KEY`.
- **Guide + score uniquement** : `create_guides`, `get_guide`, `create_score` (gratuit). Les outils à jetons IA (`create_outline`, `create_meta`, `create_intent`, `create_internal_links`, `create_eeat*`) sont refusés dans `src/lib/seo/serpmantics.ts` : le brief Gemini les remplace.
- Un guide consomme du quota : il est réutilisé 90 jours par mot-clé (`seo_drafts.guide`).

## Coolify webhook

- `COOLIFY_DEPLOY_WEBHOOK_URL` + `COOLIFY_API_TOKEN` runtime
- ⚠️ L'URL **DOIT** finir par **`&force=true`**. Le site public est un statique nourri par Supabase **au build** ; son contenu ne vit pas dans git. Avec `force=false`, Coolify voit « même SHA git qu'au dernier build » et **skippe le rebuild** (`Build step skipped`) → le site reste figé malgré les publications. `force=true` force un vrai rebuild (donc un re-`SELECT` Supabase) à chaque fois.
- ⚠️ L'appel se fait en **POST** (`trigger-deploy.ts`). Depuis une mise à jour Coolify (~août 2026) l'endpoint `/api/v1/deploy` renvoie **405** en GET (`This endpoint has changed to a POST request.`) → aucun build déclenché, site figé. C'était la vraie cause du site bloqué (le `force` était un leurre). Vérifiable : `curl -i -X POST ".../api/v1/deploy?uuid=...&force=true" -H "Authorization: Bearer $COOLIFY_API_TOKEN"` doit renvoyer 200 + `Deployment queued`.
- Le token `COOLIFY_API_TOKEN` doit avoir la permission **Deploy** (pas seulement Read).
- Helper `src/lib/trigger-deploy.ts` (fire-and-forget, logué via console)
- Appelé depuis `/api/content/publish`, `/api/content/dossiers` PUT (sur status `publie`), `/api/content/contributions` PUT (sur status `publie`)

# Build & déploiement

## En local

```bash
nvm use 22
npm install
npm run dev   # http://localhost:3001
```

`.env.local` requis :
```
NEXT_PUBLIC_SUPABASE_URL=https://supabase.lenoncote.fr
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
GEMINI_API_KEY=...
COOLIFY_DEPLOY_WEBHOOK_URL=...
COOLIFY_API_TOKEN=...
```

## En prod (Coolify)

- Build Pack : **Dockerfile** (multi-stage Node 22 → Next.js standalone)
- Build args : `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` (cochés Build Time **ET** Runtime)
- Runtime only : `SUPABASE_SERVICE_ROLE_KEY`, `GEMINI_API_KEY`, `COOLIFY_DEPLOY_WEBHOOK_URL`, `COOLIFY_API_TOKEN`
- Port : `3000`
- Domains : `https://dash.lenoncote.fr`

Si tu ajoutes une env var et un simple Restart ne la voit pas, fais un **Redeploy** (force-recreate). Restart ne re-lit pas le `.env`.

# Routes API maison

| Route | Méthode | Auth | Rôle |
|---|---|---|---|
| `/api/content/authors` | GET/POST/PUT/DELETE | authenticated | CRUD auteurs |
| `/api/content/dossiers` | GET/POST/PUT/DELETE | authenticated | CRUD dossiers, déclenche rebuild |
| `/api/content/contributions` | GET/POST/PUT/DELETE | authenticated | CRUD opinions, déclenche rebuild |
| `/api/content/publish` | POST | authenticated | flip article à `publie` + rebuild |
| `/api/content/delete` | POST | authenticated | no-op (suppression côté page) |
| `/api/content/upload` | POST | authenticated | upload Supabase Storage |
| `/api/generate-image` | POST | authenticated | Gemini 3 Pro Image |
| `/api/generate-citation` | POST | authenticated | Gemini 2.5 Flash |
| `/api/generate-classification` | POST | authenticated | Gemini 2.5 Flash → suggère `theme`+`sujet` (contraint aux listes de `src/lib/taxonomy.ts`) |
| `/api/users/create` | POST | **admin** | crée un éditeur (service_role) |
| `/api/users/delete` | POST | **admin** | supprime un éditeur |
| `/api/subscribers/delete` | POST | **admin** | supprime un abonné (wp ou inscription) |
| `/api/seo/keywords` | GET/POST/PUT/DELETE | **admin, seo** | mots-clés suivis + chiffres agrégés ; POST rattrape 16 mois d'historique GSC |
| `/api/seo/gsc` | GET | **admin, seo** | Search Console en direct (totaux, courbe, requêtes, pages) |
| `/api/seo/ga4` | GET | **admin, seo** | GA4 Data API en direct (totaux, courbe, pages, canaux) |
| `/api/seo/sync` | POST | **admin, seo** | bouton « Mettre à jour maintenant » (même synchro que le cron) |
| `/api/seo/keywords/import` | POST | **admin, seo** | import du tableau de mots-clés (CSV lu côté client) |
| `/api/seo/brief` | GET/POST | **admin, seo** | brief de contenu d'un mot-clé (Gemini 2.5 Flash + recherches GSC qui contiennent le mot-clé + pages du site pour le maillage) ; enregistré dans `seo_keywords.brief` |
| `/api/seo/draft` | GET/POST | **admin, seo** | rédaction assistée en tâche de fond (`after()`) : guide SERPmantics (réutilisé 90 j) → Gemini 2.5 Pro partie par partie → score SERPmantics + couverture des termes → 1 passe d'optimisation. Table `seo_drafts`, jamais publié tel quel |
| `/api/seo/google` | GET/PUT/DELETE | **admin** | comptes Google connectés + leurs propriétés, choix GSC/GA4, déconnexion |
| `/api/seo/google/connect` · `/callback` | GET | **admin** | aller-retour OAuth Google (state anti-CSRF en cookie) |
| `/api/cron/seo-sync` | GET | `Bearer CRON_SECRET` | archive chaque jour les 10 derniers jours GSC des mots-clés dans `seo_keyword_daily`. Scheduled Task Coolify quotidienne. |
| `/api/cron/publish-scheduled` | GET | `Bearer CRON_SECRET` | publie les dossiers/contributions `programme` dont `scheduled_publish_at` est passé, puis 1 rebuild. Appelé par une Scheduled Task Coolify (`0 8 * * *`). |

Toutes les routes wrappent leur logique dans try/catch et renvoient **toujours** du JSON (jamais un body vide même en 500), pour éviter le `JSON.parse unexpected end of data` côté client.

# Pièges déjà rencontrés

- **Env var manquante en runtime** : Next.js dans Coolify peut compiler avec une var Build Time mais ne pas l'avoir en runtime. Si une route serveur dit `SUPABASE_URL ou SUPABASE_SERVICE_ROLE_KEY manquant`, c'est qu'il faut ajouter en Runtime + Redeploy.
- **Disabled button au premier paint** : sur une page client lourde, l'import de `@supabase/supabase-js` peut prendre 1-3 s. Si un bouton dépend du module chargé, montrer un "Chargement…" visible (cf. `/inscription` du repo `lenoncote`).
- **Tiptap n'affiche pas les bullets** : Tailwind preflight reset `list-style: none` sur `ul/ol`. Forcer `list-style: disc outside` / `decimal outside` dans le style de l'éditeur (déjà fait dans `rich-editor-full.tsx`).
- **Partial PUT vs full PUT** : pour les entités (auteurs, dossiers, contributions), n'updater côté DB **que les champs présents** dans le body (`if (body.x !== undefined)`). Sinon une édition de linkedin remet le `image_url` à null parce que le client n'a pas envoyé `image_url`.
- **is_modified post-migration** : si tous les items publiés affichent "Modifié" d'un coup, c'est que `updated_at` a été setté à `now()` lors de la migration alors que `published_at` est l'ancienne date. SQL fix : `UPDATE table SET updated_at = published_at WHERE status='publie' AND updated_at > published_at + interval '2s'`.
- **Scheduled Task Coolify `curl: not found`** : Coolify exécute les Scheduled Tasks **dans** le conteneur de l'app (docker exec), et `node:20-alpine` n'embarque pas curl. Symptôme : "Job permanently failed after 1 attempts: sh: curl: not found" et les publications programmées ne partent pas. Fix : `apk add --no-cache curl` dans le Dockerfile (fait), ou utiliser `wget -qO- --header="Authorization: Bearer $CRON_SECRET" <url>` dans la commande de la tâche. La tâche n'a en réalité JAMAIS fonctionné (tous les runs failed depuis sa création le 30 juin 2026) — les publications "automatiques" antérieures étaient des clics manuels sur Publier.
- **Site public figé malgré les publications (`force=false`)** : symptôme = un dossier passe bien en `publie` en base (vérifiable en SQL) mais n'apparaît jamais sur `www.lenoncote.fr`, dont le `last-modified` ne bouge plus. Cause : `COOLIFY_DEPLOY_WEBHOOK_URL` finissait par `&force=false`. Coolify indexe son cache d'image sur le **SHA git** ; le contenu du site venant de Supabase (pas de git), le SHA ne change pas d'une publication à l'autre → log `No build configuration changed & image found ... Build step skipped` → rolling update sur la **vieille image**. Le deploy manuel dans l'UI skippe pareil. Fix : `&force=true` dans la webhook (+ Redeploy DASH-EI). Pour débloquer un site déjà figé : dans Coolify, flèche ▾ à côté de Deploy → **Force rebuild (without cache)**. Cassé vers le 12 août 2026 (probable auto-update Coolify qui a changé le traitement de `force=false`).
