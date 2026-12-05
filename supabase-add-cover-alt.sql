-- Texte alternatif de l'image de couverture, sur les dossiers et les opinions.
--
-- Pourquoi : la couverture sert a la fois d'illustration de l'article et
-- d'og:image. Elle est aujourd'hui affichee en fond assombri derriere le
-- titre, donc rendue avec alt="" — le choix correct pour une image
-- decorative. Avec ce champ, un editeur peut lui donner une vraie
-- description : le site s'en sert alors pour l'attribut alt du hero et pour
-- og:image:alt, ce qui la rend indexable par Google Images et lisible par un
-- lecteur d'ecran.
--
-- Laisse vide, rien ne change : l'image reste decorative, alt="". C'est
-- volontaire, remplir un alt sur une image purement decorative ferait
-- annoncer deux fois la meme chose.
--
-- ORDRE : ce script D'ABORD, le code ensuite. Le site nomme la colonne dans
-- son SELECT au build ; pousser le code avant l'ALTER ferait echouer tous
-- les builds sur « column dossiers.cover_alt does not exist ».

ALTER TABLE public.dossiers
  ADD COLUMN IF NOT EXISTS cover_alt TEXT;

ALTER TABLE public.contributions
  ADD COLUMN IF NOT EXISTS cover_alt TEXT;

COMMENT ON COLUMN public.dossiers.cover_alt IS
  'Description de l''image de couverture, saisie a la main dans le dashboard. Sert d''attribut alt sur le hero de l''article et d''og:image:alt. NULL ou vide = couverture traitee comme decorative.';
COMMENT ON COLUMN public.contributions.cover_alt IS
  'Description de l''image de couverture, saisie a la main dans le dashboard. Sert d''attribut alt sur le hero de l''opinion et d''og:image:alt. NULL ou vide = couverture traitee comme decorative.';
