-- Module « SEO » du dashboard : mots-clés suivis + historique de positions,
-- connexion Google (OAuth).
--
-- Les statistiques globales Search Console et GA4 sont lues EN DIRECT par les
-- API Google (rien n'est stocké). Seul l'historique des mots-clés suivis est
-- archivé ici, jour par jour : Search Console ne garde que 16 mois, cette
-- table garde tout.
--
-- Alimentation :
--   - à l'ajout d'un mot-clé : rattrapage des 16 derniers mois (API GSC) ;
--   - chaque jour : /api/cron/seo-sync recharge les 10 derniers jours de tous
--     les mots-clés (Search Console consolide ses chiffres avec 2-3 jours de
--     retard, la réécriture remplace les valeurs provisoires).
--
-- Accès : uniquement via les routes serveur du dashboard (service_role, qui
-- passe outre la RLS) après contrôle du rôle admin. RLS activée SANS policy
-- => ni anon ni authenticated ne lisent ces tables directement.
--
-- Sûr à (ré)exécuter (if not exists). À LANCER dans Supabase Studio → SQL Editor.

create table if not exists public.seo_keywords (
  id              uuid primary key default gen_random_uuid(),
  -- Toujours en minuscules, espaces normalisés (les requêtes GSC le sont).
  keyword         text not null unique,
  -- 'variants' → requête = ce mot-clé, aux accents/tirets/pluriel près
  -- 'exact'    → la requête Google est exactement ce mot-clé
  -- 'contains' → toutes les requêtes qui contiennent ce mot-clé (agrégées)
  -- (contrainte et défaut redéfinis plus bas, section v2)
  match_type      text not null default 'exact',
  -- Page du site qu'on veut voir se positionner sur ce mot-clé (indicatif).
  target_url      text,
  notes           text,
  last_synced_at  timestamptz,
  created_at      timestamptz not null default now(),
  created_by      uuid references auth.users(id) on delete set null
);

create table if not exists public.seo_keyword_daily (
  keyword_id   uuid not null references public.seo_keywords(id) on delete cascade,
  date         date not null,
  clicks       integer not null default 0,
  impressions  integer not null default 0,
  ctr          double precision not null default 0,
  -- Position moyenne Google du jour (1 = premier résultat).
  position     double precision not null default 0,
  primary key (keyword_id, date)
);

create index if not exists seo_keyword_daily_date_idx
  on public.seo_keyword_daily (date);

comment on table public.seo_keywords is
  'Mots-clés SEO suivis (module SEO du dashboard).';
comment on table public.seo_keyword_daily is
  'Historique quotidien Search Console des mots-clés suivis (archivé au-delà des 16 mois de GSC).';

alter table public.seo_keywords enable row level security;
alter table public.seo_keyword_daily enable row level security;

-- ---------------------------------------------------------------------------
-- v2 : colonnes du tableau de mots-clés éditorial (import CSV) + mode
-- « variants ». Rejouable : à relancer même si la v1 a déjà été exécutée.
-- ---------------------------------------------------------------------------

alter table public.seo_keywords
  -- Libellé tel qu'écrit (casse conservée : « FCPI », « LBO »). `keyword`
  -- reste la forme normalisée en minuscules, clé d'unicité et de matching.
  add column if not exists label           text,
  add column if not exists section         text,              -- « Liste initiale », « Recommandé »
  add column if not exists theme           text,              -- « Fiscalité », « Dette privée »…
  add column if not exists popularity      text,              -- « Très recherché », « Niche »…
  add column if not exists variant_of      text,              -- « À utiliser en variante de… »
  add column if not exists caution         text,              -- consigne « Attention »
  add column if not exists seed_keyword    text,              -- « Mot-clé de départ »
  add column if not exists monthly_volume  integer,           -- recherches Google / mois
  add column if not exists cpc             double precision,  -- coût par clic Ads (€)
  add column if not exists competition     double precision,  -- concurrence Ads, 0 à 1
  add column if not exists remark          text;

-- 'variants' : tolère accents, tirets, apostrophes, pluriel (par défaut).
alter table public.seo_keywords drop constraint if exists seo_keywords_match_type_check;
alter table public.seo_keywords
  add constraint seo_keywords_match_type_check
  check (match_type in ('exact', 'contains', 'variants'));
alter table public.seo_keywords alter column match_type set default 'variants';

-- ---------------------------------------------------------------------------
-- v3 : connexion Google par OAuth, gérée depuis le dashboard (onglet
-- « Connexion »). Plusieurs comptes Google peuvent être connectés ; les
-- réglages désignent quel compte sert Search Console et lequel sert GA4
-- (ex. Search Console sur le compte de l'agence, GA4 sur celui du client).
-- Rejouable.
-- ---------------------------------------------------------------------------

create table if not exists public.seo_google_accounts (
  id             uuid primary key default gen_random_uuid(),
  google_email   text not null unique,
  -- Jeton de rafraîchissement OAuth. Inutilisable sans le client secret
  -- (variable Coolify GOOGLE_OAUTH_CLIENT_SECRET), et table sans policy RLS :
  -- seul le service_role la lit.
  refresh_token  text not null,
  scope          text,
  connected_at   timestamptz not null default now(),
  connected_by   uuid references auth.users(id) on delete set null
);

create table if not exists public.seo_settings (
  -- Une seule ligne (id = 1).
  id                 smallint primary key default 1 check (id = 1),
  gsc_account_id     uuid references public.seo_google_accounts(id) on delete set null,
  -- Propriété Search Console : « sc-domain:lenoncote.fr » ou « https://… / ».
  gsc_site_url       text,
  ga4_account_id     uuid references public.seo_google_accounts(id) on delete set null,
  -- ID numérique de la propriété GA4 (pas le « G-… »).
  ga4_property_id    text,
  ga4_property_name  text,
  updated_at         timestamptz not null default now()
);

insert into public.seo_settings (id) values (1) on conflict (id) do nothing;

comment on table public.seo_google_accounts is
  'Comptes Google connectés au module SEO (OAuth, lecture seule Search Console + GA4).';
comment on table public.seo_settings is
  'Réglages du module SEO : propriété Search Console et propriété GA4 utilisées, et par quel compte Google.';

alter table public.seo_google_accounts enable row level security;
alter table public.seo_settings enable row level security;

-- ---------------------------------------------------------------------------
-- v4 : page qui se positionne sur chaque mot-clé (calculée à la synchro, sur
-- les 90 derniers jours) pour la comparer à la page visée. Rejouable.
-- ---------------------------------------------------------------------------

alter table public.seo_keywords
  add column if not exists top_page              text,              -- URL que Google affiche le plus
  add column if not exists top_page_clicks       integer,
  add column if not exists top_page_impressions  integer,
  add column if not exists top_page_position     double precision,
  -- Nombre de pages du site qui ressortent sur ce mot-clé (> 1 = risque de
  -- cannibalisation : deux contenus se concurrencent).
  add column if not exists ranking_pages         integer;

-- ---------------------------------------------------------------------------
-- v5 : brief de contenu par mot-clé (généré par Gemini à partir de Search
-- Console, du tableau de mots-clés et des pages du site). Rejouable.
-- ---------------------------------------------------------------------------

alter table public.seo_keywords
  add column if not exists brief        jsonb,        -- dernier brief généré
  add column if not exists brief_at     timestamptz,  -- date de génération
  -- Termes collés depuis l'outil d'analyse sémantique (facultatif), réutilisés
  -- à chaque régénération.
  add column if not exists brief_terms  text;

-- ---------------------------------------------------------------------------
-- v6 : rédaction assistée. Un brouillon par lancement : guide SERPmantics
-- (termes, longueur, plans concurrents), texte rédigé par Gemini partie par
-- partie, score SERPmantics et couverture des termes. Jamais publié tel quel :
-- l'éditeur le reprend dans un dossier. Rejouable.
-- ---------------------------------------------------------------------------

create table if not exists public.seo_drafts (
  id           uuid primary key default gen_random_uuid(),
  keyword_id   uuid not null references public.seo_keywords(id) on delete cascade,
  -- queued → guide → writing → scoring → optimizing → done | error
  status       text not null default 'queued',
  step         text,                 -- étape en clair, pour l'écran
  guide_id     text,                 -- guide SERPmantics (réutilisé 90 jours)
  guide        jsonb,                -- extrait utile du guide
  title        text,
  content      text,                 -- HTML du brouillon
  word_count   integer,
  score        double precision,     -- score SERPmantics (objectif 75)
  coverage     jsonb,                -- termes couverts / manquants
  verify       jsonb,                -- points à vérifier (chiffres, fiscalité)
  error        text,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  created_by   uuid references auth.users(id) on delete set null
);

create index if not exists seo_drafts_keyword_idx on public.seo_drafts (keyword_id, created_at desc);

comment on table public.seo_drafts is
  'Brouillons rédigés par le module SEO (SERPmantics + Gemini), à reprendre dans un dossier.';

alter table public.seo_drafts enable row level security;
