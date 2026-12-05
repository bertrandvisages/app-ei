-- Module « Contenu des pages » (WYSIWYG léger) du dashboard.
--
-- Une ligne = une ZONE éditable d'une page statique du site Astro
-- (ex. page « mentions-legales », zone « editeur.body »). Le site lit cette
-- table au BUILD via src/lib/content.ts (getZone / getZoneHtml / getZoneImage)
-- et retombe sur la valeur codée en dur dans la page tant qu'aucune ligne
-- n'existe : on peut donc créer la table AVANT de toucher au site, sans
-- aucune régression (page inchangée tant que personne n'a édité la zone).
--
-- Sûr à (ré)exécuter : tout est idempotent (if not exists / drop policy if…).
--
-- À LANCER dans Supabase Studio → SQL Editor. Aucune donnée à migrer : la
-- table naît vide, le site continue d'afficher son contenu actuel.

create table if not exists public.site_zones (
  -- Clé de la page, = identifiant côté registre dashboard (src/lib/site-pages.ts)
  -- et côté appels getZone() du site. Ex. « mentions-legales ».
  page        text not null,
  -- Clé de la zone dans la page. Ex. « editeur.body », « hero.image ».
  zone        text not null,
  -- 'text'      → texte simple (titre, date, libellé)
  -- 'richtext'  → HTML riche (Tiptap), rendu via set:html
  -- 'image'     → `value` contient l'URL publique Storage, `image_alt` l'alt
  kind        text not null default 'text'
              check (kind in ('text', 'richtext', 'image')),
  value       text,
  image_alt   text,
  updated_at  timestamptz not null default now(),
  updated_by  uuid references auth.users(id) on delete set null,
  primary key (page, zone)
);

comment on table public.site_zones is
  'Zones de contenu éditables des pages statiques du site (module « Contenu des pages » du dashboard). Lu au build par lenoncote/src/lib/content.ts.';

-- updated_at tenu à jour automatiquement (sert au compteur « à publier »).
create or replace function public.touch_site_zones_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_site_zones_updated_at on public.site_zones;
create trigger trg_site_zones_updated_at
  before update on public.site_zones
  for each row execute function public.touch_site_zones_updated_at();

-- RLS : lecture publique (le build lit avec la clé anon), écriture réservée
-- aux utilisateurs authentifiés du dashboard (même modèle que `dossiers`).
alter table public.site_zones enable row level security;

drop policy if exists site_zones_read on public.site_zones;
create policy site_zones_read on public.site_zones
  for select using (true);

drop policy if exists site_zones_write on public.site_zones;
create policy site_zones_write on public.site_zones
  for all to authenticated using (true) with check (true);

grant select on public.site_zones to anon, authenticated;
grant insert, update, delete on public.site_zones to authenticated;
