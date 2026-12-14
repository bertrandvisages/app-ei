-- Rôle intermédiaire « seo » (Éditeur SEO) entre « editeur » et « admin » :
-- accès au module SEO et aux boutons « Générer SEO », sans la gestion des
-- utilisateurs, des comptes Google ni la suppression d'abonnés.
-- À exécuter une fois dans l'éditeur SQL de Supabase.

ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_role_check;
ALTER TABLE public.profiles
  ADD CONSTRAINT profiles_role_check CHECK (role IN ('admin', 'seo', 'editeur'));

-- Les éditeurs SEO lisent les inscrits comme les éditeurs (vue Abonnés).
DROP POLICY IF EXISTS "Admins voient tous les inscrits" ON public.inscrits;
CREATE POLICY "Admins voient tous les inscrits"
  ON public.inscrits FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = auth.uid()
        AND profiles.role IN ('admin','seo','editeur')
    )
  );
