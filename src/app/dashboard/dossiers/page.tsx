"use client";

import { canSeo } from "@/lib/roles";
import { useEffect, useRef, useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { RichEditorFull } from "@/components/rich-editor-full";
import { DeleteConfirmDialog } from "@/components/delete-confirm-dialog";
import { PENDING_DEPLOY_EVENT } from "@/components/header";
import { createClient } from "@/lib/supabase/client";
import { generateSlug } from "@/lib/slug";
import { THEMES, SUJETS, themeLabel, sujetLabel } from "@/lib/taxonomy";
import { toast } from "sonner";
import { DOSSIER_PREFILL_KEY } from "@/lib/seo/brief-html";

// Pour afficher a l'editeur l'URL que produira le slug qu'il tape.
const PUBLIC_SITE = "https://www.lenoncote.fr";

interface Author {
  id: string;
  name: string;
  avatar_url: string;
}

interface Contribution {
  id: string;
  title: string;
  slug: string;
  content: string;
  status: string;
  is_modified?: boolean;
  homepage: boolean;
  author: string;
  author2: string | null;
  date: string;
  created_at: string;
  updated_at: string;
  published_at: string | null;
  first_published_at: string | null;
  scheduled_publish_at: string | null;
  revised_at: string | null;
  theme: string | null;
  sujet: string | null;
  link: string;
  image: string;
  image_id: number | null;
  seo_title: string;
  seo_description: string;
  // Description de la couverture, pour l'attribut alt et og:image:alt.
  cover_alt: string;
  // Extrait choisi a la main pour la carte du site. "" = le site derive le
  // resume du debut du corps.
  excerpt: string;
}

interface ImageCandidate {
  url: string;
  id: number;
}

type SortKey = "title" | "author" | "date" | "status";
type SortDir = "asc" | "desc";

// ISO UTC ("2026-06-20T08:00:00.000Z") → "2026-06-20T10:00" en heure locale
// (format attendu par <input type="datetime-local">).
function toLocalInputValue(iso: string): string {
  const d = new Date(iso);
  const tzOffset = d.getTimezoneOffset() * 60000;
  return new Date(d.getTime() - tzOffset).toISOString().slice(0, 16);
}

// "2026-06-20T10:00" (heure locale) → ISO UTC pour stockage Supabase.
function fromLocalInputValue(local: string): string {
  return new Date(local).toISOString();
}

// Date du jour au format "YYYY-MM-DD" attendu par <input type="date">.
// Construite depuis les composants locaux et non via toISOString(), qui
// basculerait en UTC et renverrait la veille en soiree.
function todayInputValue(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export default function DossiersPage() {
  const [authors, setAuthors] = useState<Author[]>([]);
  const [contributions, setContributions] = useState<Contribution[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [creating, setCreating] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editContent, setEditContent] = useState("");
  const [editAuthorId, setEditAuthorId] = useState<string>("");
  const [editAuthorId2, setEditAuthorId2] = useState<string>("");
  const [editSlug, setEditSlug] = useState("");
  const [editSeoTitle, setEditSeoTitle] = useState("");
  const [editSeoDesc, setEditSeoDesc] = useState("");
  const [editExcerpt, setEditExcerpt] = useState("");
  const [editTheme, setEditTheme] = useState("");
  const [editSujet, setEditSujet] = useState("");
  // Datetime au format input HTML5 "YYYY-MM-DDTHH:mm" (heure locale).
  const [editRevisedAt, setEditRevisedAt] = useState("");
  const [editScheduledAt, setEditScheduledAt] = useState("");
  const [scheduling, setScheduling] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState<string | null>(null);
  const [togglingHomepage, setTogglingHomepage] = useState<string | null>(null);
  // Cible courante du dialog de confirmation. null = dialog ferme.
  const [deleteTarget, setDeleteTarget] = useState<Contribution | null>(null);
  const [sortKey, setSortKey] = useState<SortKey>("date");
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  // Grille de couverture (matrice sujet × thème) + filtre du tableau
  const [showGrid, setShowGrid] = useState(false);
  const [filterSujet, setFilterSujet] = useState<string | null>(null);
  const [filterTheme, setFilterTheme] = useState<string | null>(null);
  const [filterUnclassified, setFilterUnclassified] = useState(false);
  const [generatingIds, setGeneratingIds] = useState<Set<string>>(new Set());
  const [imageStyle, setImageStyle] = useState("");
  const [candidates, setCandidates] = useState<Record<string, ImageCandidate[]>>({});
  const [selectedImage, setSelectedImage] = useState<Record<string, number | null>>({});
  const [dirtyImages, setDirtyImages] = useState<Set<string>>(new Set());
  // Nouveau flow Gemini : prompt libre + URL de la cover sélectionnée
  const [editPrompt, setEditPrompt] = useState("");
  const [editCoverUrl, setEditCoverUrl] = useState("");
  const [editCoverAlt, setEditCoverAlt] = useState("");
  const [genCandidates, setGenCandidates] = useState<Record<string, string[]>>({});
  const [canGenerateSeo, setCanGenerateSeo] = useState(false);
  const [generatingSeo, setGeneratingSeo] = useState(false);
  const [suggestingClass, setSuggestingClass] = useState(false);

  // Restore session state on mount
  useEffect(() => {
    try {
      const c = sessionStorage.getItem("dossiers_candidates");
      const s = sessionStorage.getItem("dossiers_selected");
      const d = sessionStorage.getItem("dossiers_dirty");
      if (c) setCandidates(JSON.parse(c));
      if (s) setSelectedImage(JSON.parse(s));
      if (d) setDirtyImages(new Set(JSON.parse(d)));
    } catch {}
  }, []);

  useEffect(() => {
    try {
      sessionStorage.setItem("dossiers_candidates", JSON.stringify(candidates));
    } catch {}
  }, [candidates]);

  useEffect(() => {
    try {
      sessionStorage.setItem("dossiers_selected", JSON.stringify(selectedImage));
    } catch {}
  }, [selectedImage]);

  useEffect(() => {
    try {
      sessionStorage.setItem("dossiers_dirty", JSON.stringify(Array.from(dirtyImages)));
    } catch {}
  }, [dirtyImages]);

  // Persistance des 3 vignettes (genCandidates) sur la session — pour qu'on
  // retrouve l'historique de generations / uploads en quittant puis en
  // revenant sur un dossier dans le meme onglet.
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem("dossiers_gen_candidates");
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") setGenCandidates(parsed);
      }
    } catch {}
  }, []);

  useEffect(() => {
    try {
      sessionStorage.setItem("dossiers_gen_candidates", JSON.stringify(genCandidates));
    } catch {}
  }, [genCandidates]);

  const [newTitle, setNewTitle] = useState("");
  const [newContent, setNewContent] = useState("");
  const [newAuthorId, setNewAuthorId] = useState<string>("");
  const [newAuthorId2, setNewAuthorId2] = useState<string>("");
  const [newSeoTitle, setNewSeoTitle] = useState("");
  const [newSeoDesc, setNewSeoDesc] = useState("");
  const [newExcerpt, setNewExcerpt] = useState("");
  const [newTheme, setNewTheme] = useState("");
  const [newSujet, setNewSujet] = useState("");

  // Pré-remplissage depuis le brief SEO (« Créer le dossier à partir du brief »).
  useEffect(() => {
    let raw: string | null = null;
    try {
      raw = sessionStorage.getItem(DOSSIER_PREFILL_KEY);
      sessionStorage.removeItem(DOSSIER_PREFILL_KEY);
    } catch {}
    if (!raw) return;
    try {
      const p = JSON.parse(raw) as Partial<Record<"title" | "content" | "seo_title" | "seo_description" | "excerpt", string>>;
      setNewTitle(p.title ?? "");
      setNewContent(p.content ?? "");
      setNewSeoTitle(p.seo_title ?? "");
      setNewSeoDesc(p.seo_description ?? "");
      setNewExcerpt(p.excerpt ?? "");
      setShowForm(true);
      toast.info("Dossier pré-rempli avec le brief\u00a0: remplacez chaque «\u00a0À rédiger\u00a0» par votre texte.");
    } catch {}
  }, []);

  useEffect(() => {
    async function load() {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("role")
          .eq("id", user.id)
          .single();
        setCanGenerateSeo(canSeo((profile as { role?: string } | null)?.role));
      }
      const [authorsRes, contribRes] = await Promise.all([
        fetch("/api/content/authors"),
        fetch("/api/content/dossiers"),
      ]);
      if (authorsRes.ok) setAuthors(await authorsRes.json());
      if (contribRes.ok) setContributions(await contribRes.json());
      setLoading(false);
    }
    load();
  }, []);

  const handleGenerateSeo = async () => {
    if (!editingId) return;
    if (!editTitle.trim()) {
      toast.error("Renseigne d'abord un titre");
      return;
    }
    setGeneratingSeo(true);
    try {
      const res = await fetch("/api/generate-seo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: editTitle,
          content: editContent,
          type: "dossier",
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Erreur");
      setEditSeoTitle(data.seo_title || "");
      setEditSeoDesc(data.seo_description || "");
      toast.success("Title et description SEO générés");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erreur");
    } finally {
      setGeneratingSeo(false);
    }
  };

  const handleSuggestClassification = async () => {
    if (!editingId) return;
    if (!editTitle.trim()) {
      toast.error("Renseigne d'abord un titre");
      return;
    }
    setSuggestingClass(true);
    try {
      const res = await fetch("/api/generate-classification", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: editTitle, content: editContent }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Erreur");
      if (data.sujet) setEditSujet(data.sujet);
      if (data.theme) setEditTheme(data.theme);
      toast.success("Classement suggéré — vérifie puis Sauvegarde");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erreur");
    } finally {
      setSuggestingClass(false);
    }
  };

  const getAuthorName = (authorId: string) => {
    return authors.find((a) => a.id === authorId)?.name || "Inconnu";
  };

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir(sortDir === "asc" ? "desc" : "asc");
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
  };

  const sorted = useMemo(() => {
    return [...contributions].sort((a, b) => {
      let va: string;
      let vb: string;
      switch (sortKey) {
        case "title": va = a.title; vb = b.title; break;
        case "author": va = getAuthorName(a.author); vb = getAuthorName(b.author); break;
        case "date": va = a.date; vb = b.date; break;
        case "status": va = a.status; vb = b.status; break;
      }
      return sortDir === "asc" ? va.localeCompare(vb) : vb.localeCompare(va);
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [contributions, sortKey, sortDir, authors]);

  // Compteurs de la grille de couverture : par case (sujet×thème), par ligne
  // (sujet, tous thèmes), par colonne (thème, tous sujets) + non classés.
  const gridCounts = useMemo(() => {
    const cell: Record<string, number> = {};
    const row: Record<string, number> = {};
    const col: Record<string, number> = {};
    let unclassified = 0;
    for (const c of contributions) {
      if (c.sujet) row[c.sujet] = (row[c.sujet] ?? 0) + 1;
      if (c.theme) col[c.theme] = (col[c.theme] ?? 0) + 1;
      if (c.sujet && c.theme)
        cell[`${c.sujet}|${c.theme}`] = (cell[`${c.sujet}|${c.theme}`] ?? 0) + 1;
      if (!c.sujet && !c.theme) unclassified++;
    }
    return { cell, row, col, unclassified };
  }, [contributions]);

  // Tableau filtré par la grille (sinon = tout, trié)
  const filtered = useMemo(() => {
    if (filterUnclassified)
      return sorted.filter((c) => !c.sujet && !c.theme);
    let list = sorted;
    if (filterSujet) list = list.filter((c) => c.sujet === filterSujet);
    if (filterTheme) list = list.filter((c) => c.theme === filterTheme);
    return list;
  }, [sorted, filterSujet, filterTheme, filterUnclassified]);

  const clearFilter = () => {
    setFilterSujet(null);
    setFilterTheme(null);
    setFilterUnclassified(false);
  };
  const toggleCellFilter = (sujet: string, theme: string) => {
    if (filterSujet === sujet && filterTheme === theme && !filterUnclassified) {
      clearFilter();
    } else {
      setFilterUnclassified(false);
      setFilterSujet(sujet);
      setFilterTheme(theme);
    }
  };
  const toggleSujetFilter = (sujet: string) => {
    setFilterUnclassified(false);
    setFilterTheme(null);
    setFilterSujet((prev) => (prev === sujet ? null : sujet));
  };
  const toggleThemeFilter = (theme: string) => {
    setFilterUnclassified(false);
    setFilterSujet(null);
    setFilterTheme((prev) => (prev === theme ? null : theme));
  };
  const hasFilter = !!(filterSujet || filterTheme || filterUnclassified);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    try {
      const res = await fetch("/api/content/dossiers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: newTitle,
          content: newContent,
          author_id: newAuthorId || undefined,
          author_id_2: newAuthorId2 || null,
          seo_title: newSeoTitle || undefined,
          seo_description: newSeoDesc || undefined,
          excerpt: newExcerpt || undefined,
          theme: newTheme || null,
          sujet: newSujet || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      toast.success("Dossier créé");
      setShowForm(false);
      setNewTitle("");
      setNewContent("");
      setNewAuthorId("");
      setNewAuthorId2("");
      setNewSeoTitle("");
      setNewSeoDesc("");
      setNewExcerpt("");
      setNewTheme("");
      setNewSujet("");
      const res2 = await fetch("/api/content/dossiers");
      if (res2.ok) setContributions(await res2.json());
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erreur");
    }
    setCreating(false);
  };

  const toggleEdit = (contrib: Contribution) => {
    if (editingId === contrib.id) {
      setEditingId(null);
    } else {
      setEditingId(contrib.id);
      setEditTitle(contrib.title);
      setEditContent(contrib.content);
      setEditAuthorId(contrib.author || "");
      setEditAuthorId2(contrib.author2 || "");
      setEditSlug(contrib.slug || "");
      setEditSeoTitle(contrib.seo_title || "");
      setEditSeoDesc(contrib.seo_description || "");
      setEditExcerpt(contrib.excerpt || "");
      setEditCoverAlt(contrib.cover_alt || "");
      setEditTheme(contrib.theme || "");
      setEditSujet(contrib.sujet || "");
      // Datetime picker : convertit ISO UTC → "YYYY-MM-DDTHH:mm" en
      // heure locale du navigateur (format attendu par input datetime-local).
      setEditRevisedAt(contrib.revised_at || "");
      setEditScheduledAt(
        contrib.scheduled_publish_at
          ? toLocalInputValue(contrib.scheduled_publish_at)
          : ""
      );
      // Cover actuelle
      setEditCoverUrl(contrib.image || "");
      // Seed les vignettes :
      // - si on a deja des candidates en session (qu'on a generes/uploades
      //   precedemment sans sauvegarder), on les garde et on s'assure que la
      //   cover actuelle est presente dans la liste
      // - si la session est vide pour cet item, on init avec [cover] ou []
      setGenCandidates((prev) => {
        const existing = prev[contrib.id] || [];
        if (existing.length > 0) {
          if (contrib.image && !existing.includes(contrib.image)) {
            return {
              ...prev,
              [contrib.id]: [contrib.image, ...existing].slice(0, 3),
            };
          }
          return prev;
        }
        return {
          ...prev,
          [contrib.id]: contrib.image ? [contrib.image] : [],
        };
      });
      // Reset prompt et style
      setEditPrompt("");
      setImageStyle("");
    }
  };

  // Upload depuis le disque : limite 5 MB cote client. L'API
  // /api/content/upload convertit automatiquement en AVIF via le helper
  // toAvif (meme pipeline que les PNG Gemini).
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadingIds, setUploadingIds] = useState<Set<string>>(new Set());

  const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

  const handlePickFile = () => {
    if (!editingId) return;
    if ((genCandidates[editingId]?.length || 0) >= 3) {
      toast.error("Limite de 3 images atteinte. Supprime-en une dans les vignettes pour pouvoir en ajouter.");
      return;
    }
    fileInputRef.current?.click();
  };

  const handleUploadCover = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ""; // reset pour pouvoir reselectionner le meme fichier
    if (!file || !editingId) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Le fichier doit être une image");
      return;
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      toast.error(`Fichier trop lourd (${(file.size / 1024 / 1024).toFixed(1)} MB). Limite : 5 MB.`);
      return;
    }

    const id = editingId;
    setUploadingIds((prev) => new Set(prev).add(id));
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", "dossiers/uploaded");
      const res = await fetch("/api/content/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload échoué");

      setGenCandidates((prev) => ({
        ...prev,
        [id]: [data.url, ...(prev[id] || [])].slice(0, 3),
      }));
      setEditCoverUrl(data.url);
      toast.success("Image uploadée (convertie en AVIF)");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload échoué");
    } finally {
      setUploadingIds((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }
  };

  const handleGenerateGemini = async (contrib: Contribution) => {
    if (!editingId) return;
    if (!imageStyle) {
      toast.error("Choisis un style d'image");
      return;
    }
    setGeneratingIds((prev) => new Set(prev).add(editingId));
    try {
      const res = await fetch("/api/generate-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: editTitle || contrib.title,
          content: editContent || contrib.content,
          style: imageStyle,
          folder: "dossiers/generated",
          aspectRatio: "16:9",
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Erreur de génération");

      setGenCandidates((prev) => ({
        ...prev,
        [editingId]: [data.url, ...(prev[editingId] || [])].slice(0, 3),
      }));
      setEditCoverUrl(data.url);
      toast.success("Image générée");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erreur");
    } finally {
      setGeneratingIds((prev) => {
        const next = new Set(prev);
        next.delete(editingId);
        return next;
      });
    }
  };

  const handleSave = async () => {
    if (!editingId) return;
    setSaving(true);
    try {
      const currentContrib = contributions.find((c) => c.id === editingId);
      const coverChanged = editCoverUrl !== (currentContrib?.image || "");
      // On n'envoie le slug que s'il a bouge : sinon chaque sauvegarde
      // declencherait une requete de collision pour rien.
      const slugChanged = editSlug !== (currentContrib?.slug || "");

      const res = await fetch("/api/content/dossiers", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingId,
          title: editTitle,
          content: editContent,
          author_id: editAuthorId || null,
          author_id_2: editAuthorId2 || null,
          seo_title: editSeoTitle || undefined,
          seo_description: editSeoDesc || undefined,
          // Envoye meme vide : c'est ainsi qu'on efface un extrait pour
          // revenir au resume automatique.
          excerpt: editExcerpt,
          cover_alt: editCoverAlt,
          revised_at: editRevisedAt || null,
          theme: editTheme || null,
          sujet: editSujet || null,
          ...(coverChanged ? { cover_image_url: editCoverUrl || null } : {}),
          ...(slugChanged ? { slug: editSlug } : {}),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      toast.success("Sauvegardé");

      setContributions(contributions.map((c) =>
        c.id === editingId
          ? {
              ...c,
              title: editTitle,
              content: editContent,
              author: editAuthorId,
              author2: editAuthorId2 || null,
              // On resynchronise le SEO dans l'etat local, sinon en rouvrant
              // l'edition sans recharger la page le formulaire relit l'ancien
              // SEO (vide pour un dossier recent) et il semble avoir disparu.
              seo_title: editSeoTitle,
              seo_description: editSeoDesc,
              excerpt: editExcerpt,
              cover_alt: editCoverAlt,
              revised_at: editRevisedAt || null,
              theme: editTheme || null,
              sujet: editSujet || null,
              // Si l'item était déjà publié, l'édition le marque comme modifié
              is_modified: c.status === "publish" ? true : c.is_modified,
              ...(coverChanged ? { image: editCoverUrl } : {}),
              // Le serveur normalise ce qu'on lui envoie : on reflete la meme
              // valeur localement pour que le champ ne reaffiche pas la
              // saisie brute apres sauvegarde.
              ...(slugChanged ? { slug: generateSlug(editSlug) } : {}),
            }
          : c
      ));

      setDirtyImages((prev) => {
        const next = new Set(prev);
        next.delete(editingId);
        return next;
      });
      setCandidates((prev) => {
        const next = { ...prev };
        delete next[editingId];
        return next;
      });
      setSelectedImage((prev) => {
        const next = { ...prev };
        delete next[editingId];
        return next;
      });
      setEditingId(null);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erreur");
    }
    setSaving(false);
  };

  const handleDeleteConfirmed = async () => {
    if (!deleteTarget) return;
    const res = await fetch(
      `/api/content/dossiers?id=${encodeURIComponent(deleteTarget.id)}`,
      { method: "DELETE" }
    );
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      toast.error(data.error || "Suppression échouée");
      return;
    }
    setContributions((prev) => prev.filter((c) => c.id !== deleteTarget.id));
    if (editingId === deleteTarget.id) setEditingId(null);
    toast.success("Dossier supprimé");
  };

  const handleGenerateImage = (contrib: Contribution) => {
    if (!imageStyle) {
      toast.error("Sélectionnez un style d'image");
      return;
    }

    fetch("https://n8n.lenoncote.fr/webhook/4158ee4d-c5f6-439e-a0cf-e226e2c342a0", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        post_id: contrib.id,
        title: contrib.title,
        slug: contrib.slug,
        content: contrib.content,
        author: getAuthorName(contrib.author),
        style: imageStyle,
      }),
    }).catch(() => {});

    setGeneratingIds((prev) => new Set(prev).add(contrib.id));
    toast.success("Génération d'image lancée");
  };

  // Poll for image-ready notifications
  useEffect(() => {
    if (generatingIds.size === 0) return;

    const interval = setInterval(async () => {
      try {
        const res = await fetch("/api/contributions/notifications");
        if (!res.ok) return;
        const notifications = await res.json();

        for (const notif of notifications) {
          if (notif.post_id && notif.image_url && notif.image_id) {
            toast.success("Image générée !");
            setCandidates((prev) => {
              const existing = prev[notif.post_id] || [];
              const newList = [...existing, { url: notif.image_url, id: notif.image_id }];
              return { ...prev, [notif.post_id]: newList.slice(-2) };
            });
            setSelectedImage((prev) => ({ ...prev, [notif.post_id]: notif.image_id }));
            setDirtyImages((prev) => new Set(prev).add(notif.post_id));
            setGeneratingIds((prev) => {
              const next = new Set(prev);
              next.delete(notif.post_id);
              return next;
            });
          }
        }
      } catch {}
    }, 5000);

    return () => clearInterval(interval);
  }, [generatingIds]);

  // Warn before leaving with unsaved image changes
  useEffect(() => {
    if (dirtyImages.size === 0) return;
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [dirtyImages]);

  const handleToggleHomepage = async (contrib: Contribution) => {
    const next = !contrib.homepage;
    setTogglingHomepage(contrib.id);
    // Optimiste : on met à jour l'UI tout de suite, on rollback si erreur.
    setContributions((prev) =>
      prev.map((c) => (c.id === contrib.id ? { ...c, homepage: next } : c))
    );
    try {
      const res = await fetch("/api/content/dossiers", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: contrib.id, homepage: next }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      toast.success(next ? "Ajouté à la page d'accueil" : "Retiré de la page d'accueil");
    } catch (err) {
      // rollback
      setContributions((prev) =>
        prev.map((c) => (c.id === contrib.id ? { ...c, homepage: contrib.homepage } : c))
      );
      toast.error(err instanceof Error ? err.message : "Erreur");
    }
    setTogglingHomepage(null);
  };

  const handlePublish = async (id: string) => {
    const c = contributions.find((x) => x.id === id);
    if (
      (!c?.theme || !c?.sujet) &&
      !window.confirm(
        "Ce dossier n'est pas entièrement classé (univers + angle) : il ne remontera pas dans les hubs du site. Publier quand même ?"
      )
    ) {
      return;
    }
    setPublishing(id);
    try {
      const res = await fetch("/api/content/dossiers", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status: "publish" }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      toast.success("Marqué comme publié — clique « Mettre à jour le site » pour diffuser");
      // Republish remet le flag is_modified à false (synchro updated_at/published_at)
      setContributions(contributions.map((c) =>
        c.id === id
          ? {
              ...c,
              status: "publish",
              is_modified: false,
              first_published_at: c.first_published_at ?? new Date().toISOString(),
            }
          : c
      ));
      window.dispatchEvent(new Event(PENDING_DEPLOY_EVENT));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erreur");
    }
    setPublishing(null);
  };

  const handleSchedule = async () => {
    if (!editingId) return;
    if (!editScheduledAt) {
      toast.error("Choisis une date de mise en ligne");
      return;
    }
    const iso = fromLocalInputValue(editScheduledAt);
    if (new Date(iso).getTime() <= Date.now()) {
      toast.error("La date programmée doit être dans le futur");
      return;
    }
    if (
      (!editSujet || !editTheme) &&
      !window.confirm(
        "Ce dossier n'est pas entièrement classé (univers + angle) : il ne remontera pas dans les hubs du site. Programmer quand même ?"
      )
    ) {
      return;
    }
    setScheduling(editingId);
    try {
      const res = await fetch("/api/content/dossiers", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingId,
          status: "programme",
          scheduled_publish_at: iso,
          theme: editTheme || null,
          sujet: editSujet || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      toast.success(
        `Programmé pour le ${new Date(iso).toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short" })}`
      );
      setContributions(contributions.map((c) =>
        c.id === editingId
          ? {
              ...c,
              status: "programme",
              scheduled_publish_at: iso,
              theme: editTheme || null,
              sujet: editSujet || null,
              is_modified: false,
            }
          : c
      ));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erreur");
    }
    setScheduling(null);
  };

  const handleCancelSchedule = async (id: string) => {
    setScheduling(id);
    try {
      const res = await fetch("/api/content/dossiers", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status: "draft" }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      toast.success("Programmation annulée — repassé en brouillon");
      setContributions(contributions.map((c) =>
        c.id === id ? { ...c, status: "draft", scheduled_publish_at: null } : c
      ));
      if (editingId === id) setEditScheduledAt("");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erreur");
    }
    setScheduling(null);
  };

  const SortArrow = ({ col }: { col: SortKey }) => (
    <svg
      className={`inline-block ml-1 h-3 w-3 transition-transform ${sortKey === col ? "text-foreground" : "text-muted-foreground/40"} ${sortKey === col && sortDir === "desc" ? "rotate-180" : ""}`}
      fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 15.75l7.5-7.5 7.5 7.5" />
    </svg>
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-muted-foreground">Chargement...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Dossiers</h1>
          <p className="text-muted-foreground">
            Articles de la rubrique Dossiers
          </p>
        </div>
        <Button onClick={() => setShowForm(!showForm)}>
          {showForm ? "Annuler" : "Nouveau dossier"}
        </Button>
      </div>

      {showForm && (
        <Card>
          <CardHeader>
            <CardTitle>Nouveau dossier</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreate} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Auteur (optionnel)</Label>
                  <select
                    value={newAuthorId}
                    onChange={(e) => setNewAuthorId(e.target.value)}
                    className="flex h-9 w-full rounded-md border bg-background px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                  >
                    <option value="">Choisir un auteur</option>
                    {authors.map((a) => (
                      <option key={a.id} value={a.id.toString()}>
                        {a.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <Label>Auteur 2 (optionnel)</Label>
                  <select
                    value={newAuthorId2}
                    onChange={(e) => setNewAuthorId2(e.target.value)}
                    className="flex h-9 w-full rounded-md border bg-background px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                  >
                    <option value="">Aucun</option>
                    {authors.map((a) => (
                      <option key={a.id} value={a.id.toString()}>
                        {a.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <Label>Titre</Label>
                  <Input
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    required
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Contenu</Label>
                <RichEditorFull
                  content={newContent}
                  onChange={setNewContent}
                />
              </div>
              <div className="rounded-md border p-4 space-y-3 bg-muted/30">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Classement</p>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label className="text-xs">Sujet (univers)</Label>
                    <select
                      value={newSujet}
                      onChange={(e) => setNewSujet(e.target.value)}
                      className="flex h-9 w-full rounded-md border bg-background px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                    >
                      <option value="">— Non classé —</option>
                      {SUJETS.map((s) => (
                        <option key={s.value} value={s.value}>
                          {s.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Thème (angle)</Label>
                    <select
                      value={newTheme}
                      onChange={(e) => setNewTheme(e.target.value)}
                      className="flex h-9 w-full rounded-md border bg-background px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                    >
                      <option value="">— Non classé —</option>
                      {THEMES.map((t) => (
                        <option key={t.value} value={t.value}>
                          {t.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
              <div className="rounded-md border p-4 space-y-3 bg-muted/30">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Extrait</p>
                <p className="text-[11px] text-muted-foreground">
                  Texte affiché sous le titre sur les cartes du site, 2 à
                  3 lignes. Peut être renseigné plus tard.
                </p>
                <Textarea
                  value={newExcerpt}
                  onChange={(e) => setNewExcerpt(e.target.value)}
                  placeholder="Deux ou trois phrases qui donnent envie de lire le dossier"
                  rows={3}
                  maxLength={400}
                />
                <p className="text-[10px] text-muted-foreground text-right">{newExcerpt.length}/400</p>
              </div>
              <div className="rounded-md border p-4 space-y-3 bg-muted/30">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Données SEO</p>
                <div className="space-y-2">
                  <Label className="text-xs">Titre SEO</Label>
                  <Input
                    value={newSeoTitle}
                    onChange={(e) => setNewSeoTitle(e.target.value)}
                    placeholder="Titre optimisé pour le référencement"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-xs">Meta description</Label>
                  <Input
                    value={newSeoDesc}
                    onChange={(e) => setNewSeoDesc(e.target.value)}
                    placeholder="Description de 155 caractères max"
                    maxLength={160}
                  />
                  <p className="text-[10px] text-muted-foreground text-right">{newSeoDesc.length}/160</p>
                </div>
              </div>
              <div className="flex justify-end">
                <Button type="submit" disabled={creating}>
                  {creating ? "Création..." : "Créer le dossier"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Grille de couverture éditoriale (matrice sujet × thème) */}
      <div className="rounded-lg border bg-card">
        <button
          type="button"
          onClick={() => setShowGrid((v) => !v)}
          className="flex w-full items-center justify-between px-4 py-3 text-sm font-medium hover:bg-muted/50"
        >
          <span>
            Couverture éditoriale
            <span className="text-muted-foreground font-normal">
              {" "}· {contributions.length} dossiers
              {gridCounts.unclassified > 0 &&
                ` · ${gridCounts.unclassified} non classé${gridCounts.unclassified > 1 ? "s" : ""}`}
            </span>
          </span>
          <span className="text-muted-foreground text-xs">
            {showGrid ? "Masquer ▲" : "Afficher ▾"}
          </span>
        </button>
        {showGrid && (
          <div className="border-t p-4 overflow-x-auto">
            <table className="w-full border-collapse text-xs">
              <thead>
                <tr>
                  <th className="p-2 text-left"></th>
                  {THEMES.map((t) => (
                    <th
                      key={t.value}
                      onClick={() => toggleThemeFilter(t.value)}
                      className={`p-2 text-center font-medium cursor-pointer hover:bg-muted whitespace-nowrap ${
                        filterTheme === t.value && !filterSujet ? "bg-[#E35205]/15 text-[#E35205]" : "text-muted-foreground"
                      }`}
                      title={`Filtrer : ${t.label}`}
                    >
                      {t.label}
                    </th>
                  ))}
                  <th className="p-2 text-center font-semibold text-muted-foreground">Total</th>
                </tr>
              </thead>
              <tbody>
                {SUJETS.map((s) => (
                  <tr key={s.value} className="border-t">
                    <th
                      onClick={() => toggleSujetFilter(s.value)}
                      className={`p-2 text-left font-medium cursor-pointer hover:bg-muted whitespace-nowrap ${
                        filterSujet === s.value && !filterTheme ? "bg-[#E35205]/15 text-[#E35205]" : ""
                      }`}
                      title={`Filtrer : ${s.label}`}
                    >
                      {s.label}
                    </th>
                    {THEMES.map((t) => {
                      const n = gridCounts.cell[`${s.value}|${t.value}`] ?? 0;
                      const active =
                        filterSujet === s.value && filterTheme === t.value && !filterUnclassified;
                      return (
                        <td
                          key={t.value}
                          onClick={() => n > 0 && toggleCellFilter(s.value, t.value)}
                          className={`p-2 text-center tabular-nums ${
                            n === 0
                              ? "text-muted-foreground/25"
                              : active
                              ? "bg-[#E35205]/15 text-[#E35205] font-semibold ring-1 ring-[#E35205] cursor-pointer"
                              : "font-semibold cursor-pointer hover:bg-muted"
                          }`}
                        >
                          {n === 0 ? "·" : n}
                        </td>
                      );
                    })}
                    <td className="p-2 text-center font-semibold text-muted-foreground tabular-nums">
                      {gridCounts.row[s.value] ?? 0}
                    </td>
                  </tr>
                ))}
                <tr className="border-t">
                  <th className="p-2 text-left font-semibold text-muted-foreground">Total</th>
                  {THEMES.map((t) => (
                    <td key={t.value} className="p-2 text-center font-semibold text-muted-foreground tabular-nums">
                      {gridCounts.col[t.value] ?? 0}
                    </td>
                  ))}
                  <td className="p-2 text-center font-bold tabular-nums">{contributions.length}</td>
                </tr>
              </tbody>
            </table>
            <div className="mt-3 flex items-center gap-4 text-[11px] text-muted-foreground">
              <span>Clique une case, une ligne ou une colonne pour filtrer. « · » = trou éditorial.</span>
              {gridCounts.unclassified > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setFilterSujet(null);
                    setFilterTheme(null);
                    setFilterUnclassified(true);
                  }}
                  className="text-amber-600 hover:underline font-medium"
                >
                  Voir les {gridCounts.unclassified} non classé{gridCounts.unclassified > 1 ? "s" : ""}
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Barre de filtre actif */}
      {hasFilter && (
        <div className="flex items-center gap-2 text-sm">
          <span className="text-muted-foreground">Filtre actif :</span>
          {filterUnclassified && (
            <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-700 text-xs font-medium">Non classé</span>
          )}
          {filterSujet && (
            <span className="px-2 py-0.5 rounded bg-[#E35205]/10 text-[#E35205] text-xs font-medium">
              {sujetLabel(filterSujet)}
            </span>
          )}
          {filterTheme && (
            <span className="px-2 py-0.5 rounded bg-muted text-muted-foreground text-xs font-medium">
              {themeLabel(filterTheme)}
            </span>
          )}
          <span className="text-muted-foreground text-xs">({filtered.length})</span>
          <button onClick={clearFilter} className="text-xs underline text-muted-foreground hover:text-foreground">
            Réinitialiser
          </button>
        </div>
      )}

      <div className="rounded-lg border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[40px]"></TableHead>
              <TableHead className="cursor-pointer select-none" onClick={() => toggleSort("title")}>
                Titre <SortArrow col="title" />
              </TableHead>
              <TableHead className="w-[160px] cursor-pointer select-none" onClick={() => toggleSort("author")}>
                Auteur <SortArrow col="author" />
              </TableHead>
              <TableHead className="w-[140px] cursor-pointer select-none" onClick={() => toggleSort("date")}>
                Dates <SortArrow col="date" />
              </TableHead>
              <TableHead className="w-[100px] cursor-pointer select-none" onClick={() => toggleSort("status")}>
                Publié <SortArrow col="status" />
              </TableHead>
              <TableHead className="w-[80px] text-center">Accueil</TableHead>
              <TableHead className="w-[120px] text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-12 text-muted-foreground">
                  {hasFilter ? "Aucun dossier pour ce filtre" : "Aucun dossier"}
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((contrib) => (
                <>
                  <TableRow
                    key={contrib.id}
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => toggleEdit(contrib)}
                  >
                    <TableCell className="text-muted-foreground">
                      <svg
                        className={`h-4 w-4 transition-transform ${editingId === contrib.id ? "rotate-90" : ""}`}
                        fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
                      </svg>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        {contrib.image && (
                          <img src={contrib.image} alt="" className="w-10 h-10 rounded object-cover flex-shrink-0" />
                        )}
                        <div className="min-w-0">
                          <p className="font-medium text-sm line-clamp-1">{contrib.title}</p>
                          <div className="flex flex-wrap gap-1 mt-0.5">
                            {sujetLabel(contrib.sujet) && (
                              <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#E35205]/10 text-[#E35205] font-medium">
                                {sujetLabel(contrib.sujet)}
                              </span>
                            )}
                            {themeLabel(contrib.theme) && (
                              <span className="text-[10px] px-1.5 py-0.5 rounded bg-muted text-muted-foreground font-medium">
                                {themeLabel(contrib.theme)}
                              </span>
                            )}
                            {!contrib.theme && !contrib.sujet && (
                              <span className="text-[10px] text-muted-foreground/60 italic">Non classé</span>
                            )}
                          </div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {getAuthorName(contrib.author)}
                      {contrib.author2 ? ` & ${getAuthorName(contrib.author2)}` : ""}
                    </TableCell>
                    <TableCell className="text-[11px] text-muted-foreground leading-tight">
                      <div>
                        <span className="text-muted-foreground/70">Créé&nbsp;: </span>
                        {new Date(contrib.created_at).toLocaleDateString("fr-FR")}
                      </div>
                      <div>
                        <span className="text-muted-foreground/70">Modifié&nbsp;: </span>
                        {new Date(contrib.updated_at).toLocaleDateString("fr-FR")}
                      </div>
                      {contrib.revised_at && (
                        <div className="text-green-600 font-medium">
                          <span className="text-green-600/70">Màj&nbsp;: </span>
                          {new Date(contrib.revised_at).toLocaleDateString("fr-FR")}
                        </div>
                      )}
                    </TableCell>
                    <TableCell>
                      {contrib.status === "publish" ? (
                        <div className="leading-tight">
                          {contrib.is_modified ? (
                            <span className="text-xs text-amber-600 font-medium">Modifié</span>
                          ) : (
                            <span className="text-xs text-green-600 font-medium">Publié</span>
                          )}
                          {(contrib.first_published_at ?? contrib.published_at) && (
                            <div className="text-[11px] text-muted-foreground">
                              {new Date(contrib.first_published_at ?? contrib.published_at!).toLocaleDateString("fr-FR")}
                            </div>
                          )}
                        </div>
                      ) : contrib.status === "programme" ? (
                        <span
                          className="text-xs text-blue-600 font-medium"
                          title={
                            contrib.scheduled_publish_at
                              ? `Mise en ligne automatique le ${new Date(contrib.scheduled_publish_at).toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short" })}`
                              : undefined
                          }
                        >
                          {contrib.scheduled_publish_at
                            ? `Programmé · ${new Date(contrib.scheduled_publish_at).toLocaleDateString("fr-FR")}`
                            : "Programmé"}
                        </span>
                      ) : (
                        <span className="text-xs text-muted-foreground">Brouillon</span>
                      )}
                    </TableCell>
                    <TableCell className="text-center" onClick={(e) => e.stopPropagation()}>
                      <input
                        type="checkbox"
                        className="h-4 w-4 cursor-pointer accent-[#E35205] align-middle"
                        checked={contrib.homepage}
                        disabled={togglingHomepage === contrib.id}
                        onChange={() => handleToggleHomepage(contrib)}
                        title="Mettre en avant sur la page d'accueil du site"
                      />
                    </TableCell>
                    <TableCell className="text-right" onClick={(e) => e.stopPropagation()}>
                      <div className="flex justify-end gap-1.5">
                        <Button
                          size="sm"
                          className="text-xs h-7 bg-[#E35205] hover:bg-[#c44604]"
                          onClick={() => handlePublish(contrib.id)}
                          disabled={publishing === contrib.id}
                          title={
                            contrib.status === "publish"
                              ? "Marquer comme republié (la diffusion se fait via « Mettre à jour le site »)"
                              : "Marquer comme publié (la diffusion se fait via « Mettre à jour le site »)"
                          }
                        >
                          {publishing === contrib.id
                            ? "..."
                            : contrib.status === "publish"
                            ? "Republier"
                            : "Publier"}
                        </Button>
                        <Button
                          variant="destructive"
                          size="sm"
                          className="text-xs h-7"
                          onClick={() => setDeleteTarget(contrib)}
                          title="Supprimer ce dossier"
                        >
                          Suppr.
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>

                  {editingId === contrib.id && (
                    <TableRow key={`${contrib.id}-edit`}>
                      <TableCell colSpan={7} className="bg-muted/30 p-0">
                        <div className="p-5 space-y-4">
                          {/* Aperçu de la cover actuelle */}
                          {editCoverUrl ? (
                            <div className="space-y-2">
                              <Label className="text-xs font-medium text-muted-foreground">Image actuelle</Label>
                              <img
                                src={editCoverUrl}
                                alt="Cover"
                                className="block rounded-lg border max-w-full"
                                style={{ maxHeight: 320 }}
                              />
                            </div>
                          ) : (
                            <div className="rounded-lg border border-dashed bg-muted/30 p-8 text-center text-sm text-muted-foreground">
                              Aucune image. Génère-en une ci-dessous.
                            </div>
                          )}

                          {/* Alternatives générées */}
                          {(genCandidates[contrib.id]?.length || 0) > 0 && (
                            <div className="space-y-2">
                              <Label className="text-xs font-medium text-muted-foreground">
                                Images disponibles ({genCandidates[contrib.id]?.length || 0}/3) — clique pour sélectionner
                              </Label>
                              <div className="flex gap-2 flex-wrap">
                                {genCandidates[contrib.id]!.map((url) => (
                                  <button
                                    type="button"
                                    key={url}
                                    onClick={() => setEditCoverUrl(url)}
                                    className={`relative rounded-md overflow-hidden border-2 transition-all ${
                                      editCoverUrl === url
                                        ? "border-[#E35205]"
                                        : "border-transparent hover:border-muted-foreground/30"
                                    }`}
                                  >
                                    <img src={url} alt="" className="block" style={{ width: 160, height: 90, objectFit: "cover" }} />
                                  </button>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Génération IA */}
                          <div className="rounded-md border p-4 space-y-3 bg-muted/30">
                            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                              Générer une nouvelle image
                            </p>
                            <div className="flex items-end gap-3">
                              <div className="flex-1 space-y-1">
                                <Label className="text-xs">Style</Label>
                                <select
                                  value={imageStyle}
                                  onChange={(e) => setImageStyle(e.target.value)}
                                  className="flex h-9 w-full rounded-md border bg-background px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                                >
                                  <option value="">Choisir un style…</option>
                                  <option value="corporate-elegant">Corporate élégant</option>
                                  <option value="analogie-sportive">Analogie sportive</option>
                                  <option value="metaphore-nature">Métaphore nature</option>
                                  <option value="industriel-terrain">Industriel / terrain</option>
                                  <option value="abstrait-data">Abstrait / data</option>
                                  <option value="architecture-infrastructure">Architecture / infrastructure</option>
                                  <option value="equipe-humain">Équipe / humain</option>
                                  <option value="echiquier-strategie">Échiquier / stratégie</option>
                                  <option value="exploration-aventure">Exploration / aventure</option>
                                  <option value="coffre-fort-patrimoine">Coffre-fort / patrimoine</option>
                                </select>
                              </div>
                              <Button
                                size="sm"
                                className="text-xs h-9 bg-[#E35205] hover:bg-[#c44604]"
                                onClick={() => handleGenerateGemini(contrib)}
                                disabled={
                                  generatingIds.has(contrib.id) ||
                                  !imageStyle ||
                                  (genCandidates[contrib.id]?.length || 0) >= 3
                                }
                              >
                                {generatingIds.has(contrib.id)
                                  ? "Génération…"
                                  : (genCandidates[contrib.id]?.length || 0) >= 3
                                  ? "Limite atteinte"
                                  : "Générer"}
                              </Button>
                            </div>
                            <p className="text-[11px] text-muted-foreground">
                              {(genCandidates[contrib.id]?.length || 0) >= 3
                                ? "Limite de 3 images atteinte. Choisis une vignette ci-dessus, ou sauvegarde puis rouvre l'édition pour repartir."
                                : "Le titre et le contenu du dossier servent à composer automatiquement le prompt avec le style choisi."}
                            </p>
                          </div>

                          {/* Upload depuis le disque */}
                          <div className="rounded-md border p-4 space-y-3 bg-muted/30">
                            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                              Ou uploader une image depuis le disque
                            </p>
                            <div className="flex items-center gap-3">
                              <input
                                ref={fileInputRef}
                                type="file"
                                accept="image/*"
                                onChange={handleUploadCover}
                                className="hidden"
                              />
                              <Button
                                size="sm"
                                variant="outline"
                                className="text-xs h-9"
                                onClick={handlePickFile}
                                disabled={
                                  uploadingIds.has(contrib.id) ||
                                  (genCandidates[contrib.id]?.length || 0) >= 3
                                }
                              >
                                {uploadingIds.has(contrib.id)
                                  ? "Upload…"
                                  : (genCandidates[contrib.id]?.length || 0) >= 3
                                  ? "Limite atteinte"
                                  : "Choisir une image"}
                              </Button>
                              <p className="text-[11px] text-muted-foreground">
                                JPG, PNG, WebP… 5 MB max. Convertie automatiquement en AVIF.
                              </p>
                            </div>
                          </div>
                          <div className="rounded-md border p-4 space-y-3 bg-muted/30">
                            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                              Texte alternatif de la couverture
                            </p>
                            <p className="text-[11px] text-muted-foreground">
                              Décrit l'image pour Google Images et pour les
                              lecteurs d'écran, et accompagne l'aperçu lors d'un
                              partage. Laissé vide, l'image est traitée comme
                              décorative, ce qui est le bon choix si elle
                              n'apporte rien au sens : ne remplis ce champ que
                              si l'image dit quelque chose.
                            </p>
                            <Input
                              value={editCoverAlt}
                              onChange={(e) => setEditCoverAlt(e.target.value)}
                              placeholder="Ex. : une poignée de main devant un chantier de construction"
                              maxLength={160}
                            />
                            <p className="text-[10px] text-muted-foreground text-right">
                              {editCoverAlt.length}/160
                            </p>
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="space-y-2 md:col-span-2">
                              <Label className="text-xs font-medium text-muted-foreground">Titre</Label>
                              <Input
                                value={editTitle}
                                onChange={(e) => setEditTitle(e.target.value)}
                              />
                            </div>
                            <div className="space-y-2">
                              <Label className="text-xs font-medium text-muted-foreground">Auteur</Label>
                              <select
                                value={editAuthorId}
                                onChange={(e) => setEditAuthorId(e.target.value)}
                                className="flex h-9 w-full rounded-md border bg-background px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                              >
                                <option value="">— Aucun —</option>
                                {authors.map((a) => (
                                  <option key={a.id} value={a.id.toString()}>
                                    {a.name}
                                  </option>
                                ))}
                              </select>
                            </div>
                            <div className="space-y-2">
                              <Label className="text-xs font-medium text-muted-foreground">Auteur 2</Label>
                              <select
                                value={editAuthorId2}
                                onChange={(e) => setEditAuthorId2(e.target.value)}
                                className="flex h-9 w-full rounded-md border bg-background px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                              >
                                <option value="">— Aucun —</option>
                                {authors.map((a) => (
                                  <option key={a.id} value={a.id.toString()}>
                                    {a.name}
                                  </option>
                                ))}
                              </select>
                            </div>
                          </div>
                          <div className="rounded-md border p-4 space-y-3 bg-muted/30">
                            <div className="flex items-center justify-between gap-3">
                              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                                Classement
                              </p>
                              <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                className="text-xs h-7"
                                onClick={handleSuggestClassification}
                                disabled={suggestingClass}
                                title="Suggérer l'univers et l'angle"
                              >
                                {suggestingClass ? "Analyse…" : "Suggérer le classement"}
                              </Button>
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                              <div className="space-y-1">
                                <Label className="text-xs">Thème (angle)</Label>
                                <select
                                  value={editTheme}
                                  onChange={(e) => setEditTheme(e.target.value)}
                                  className="flex h-9 w-full rounded-md border bg-background px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                                >
                                  <option value="">— Non classé —</option>
                                  {THEMES.map((t) => (
                                    <option key={t.value} value={t.value}>
                                      {t.label}
                                    </option>
                                  ))}
                                </select>
                              </div>
                              <div className="space-y-1">
                                <Label className="text-xs">Sujet (univers)</Label>
                                <select
                                  value={editSujet}
                                  onChange={(e) => setEditSujet(e.target.value)}
                                  className="flex h-9 w-full rounded-md border bg-background px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                                >
                                  <option value="">— Non classé —</option>
                                  {SUJETS.map((s) => (
                                    <option key={s.value} value={s.value}>
                                      {s.label}
                                    </option>
                                  ))}
                                </select>
                              </div>
                            </div>
                          </div>
                          <div className="space-y-2">
                            <Label className="text-xs font-medium text-muted-foreground">Contenu</Label>
                            <RichEditorFull
                              content={editContent}
                              onChange={setEditContent}
                            />
                          </div>
                          <div className="rounded-md border p-4 space-y-3 bg-muted/30">
                            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                              Extrait
                            </p>
                            <p className="text-[11px] text-muted-foreground">
                              Texte affiché sous le titre sur les cartes du
                              site, 2 à 3 lignes. Laissé vide, le site reprend
                              le début du dossier, ce qui donne un résultat
                              bancal quand l'article commence par un titre ou
                              un tableau.
                            </p>
                            <Textarea
                              value={editExcerpt}
                              onChange={(e) => setEditExcerpt(e.target.value)}
                              placeholder="Deux ou trois phrases qui donnent envie de lire le dossier"
                              rows={3}
                              maxLength={400}
                            />
                            <p className="text-[10px] text-muted-foreground text-right">
                              {editExcerpt.length}/400
                            </p>
                          </div>
                          <div className="rounded-md border p-4 space-y-3 bg-muted/30">
                            <div className="flex items-center justify-between gap-3">
                              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Données SEO</p>
                              {canGenerateSeo && (
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="outline"
                                  className="text-xs h-7"
                                  onClick={handleGenerateSeo}
                                  disabled={generatingSeo}
                                  title="Générer un title et une meta description SEO"
                                >
                                  {generatingSeo ? "Génération…" : "Générer le SEO"}
                                </Button>
                              )}
                            </div>
                            <div className="space-y-2">
                              <Label className="text-xs">Titre SEO</Label>
                              <Input
                                value={editSeoTitle}
                                onChange={(e) => setEditSeoTitle(e.target.value)}
                                placeholder="Titre de 60 caractères max"
                                maxLength={60}
                              />
                              <p className="text-[10px] text-muted-foreground text-right">{editSeoTitle.length}/60</p>
                            </div>
                            <div className="space-y-2">
                              <Label className="text-xs">Meta description</Label>
                              <Input
                                value={editSeoDesc}
                                onChange={(e) => setEditSeoDesc(e.target.value)}
                                placeholder="Description de 160 caractères max"
                                maxLength={160}
                              />
                              <p className="text-[10px] text-muted-foreground text-right">{editSeoDesc.length}/160</p>
                            </div>
                          </div>
                          <div className="rounded-md border p-4 space-y-3 bg-muted/30">
                            <div className="flex items-center justify-between gap-3">
                              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                                Adresse de la page
                              </p>
                              <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                className="text-xs h-7"
                                onClick={() => setEditSlug(generateSlug(editTitle))}
                                title="Recalculer l'adresse à partir du titre actuel"
                              >
                                Reprendre le titre
                              </Button>
                            </div>
                            <Input
                              value={editSlug}
                              onChange={(e) => setEditSlug(e.target.value)}
                              placeholder="le-titre-du-dossier"
                            />
                            <p className="text-[11px] text-muted-foreground break-all">
                              {PUBLIC_SITE}/dossiers/{generateSlug(editSlug) || "…"}/
                            </p>
                            {editSlug !== contrib.slug && contrib.status === "publish" && (
                              <p className="text-[11px] text-amber-600 dark:text-amber-500">
                                Ce dossier est en ligne : son ancienne adresse
                                deviendra introuvable. Pose une redirection 301
                                dans le nginx.conf du site avant de republier.
                              </p>
                            )}
                          </div>
                          <div className="rounded-md border p-4 space-y-3 bg-muted/30">
                            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                              Date de mise à jour
                            </p>
                            <p className="text-[11px] text-muted-foreground">
                              S'affiche sur l'article à côté de la date de
                              publication, sous la forme « Mis à jour le
                              5 novembre 2026 », et alimente le dateModified
                              lu par Google. Laissée vide, aucune mention n'apparaît et la date de publication fait foi. Renseigne-la uniquement quand le fond est réellement actualisé (une simple sauvegarde ne l'affecte pas).
                            </p>
                            <div className="flex items-end gap-2">
                              <div className="flex-1 space-y-1">
                                <Label className="text-xs">Date</Label>
                                <Input
                                  type="date"
                                  value={editRevisedAt}
                                  onChange={(e) => setEditRevisedAt(e.target.value)}
                                />
                              </div>
                              <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                className="text-xs h-9"
                                onClick={() => setEditRevisedAt(todayInputValue())}
                                title="Mettre la date du jour"
                              >
                                Aujourd'hui
                              </Button>
                              {editRevisedAt && (
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="outline"
                                  className="text-xs h-9"
                                  onClick={() => setEditRevisedAt("")}
                                  title="Retirer la mention de l'article"
                                >
                                  Effacer
                                </Button>
                              )}
                            </div>
                            {editRevisedAt &&
                              (contrib.first_published_at ?? contrib.published_at) &&
                              editRevisedAt <
                                (contrib.first_published_at ??
                                  contrib.published_at)!.slice(0, 10) && (
                                <p className="text-[11px] text-amber-600 dark:text-amber-500">
                                  Cette date est antérieure à la publication du 
                                  {new Date(
                                    (contrib.first_published_at ??
                                      contrib.published_at)!
                                  ).toLocaleDateString("fr-FR")}
                                  . Le site ignorera la mention tant que ce dossier 
                                  gardera une date antérieure.
                                </p>
                              )}
                          </div>
                          <div className="rounded-md border p-4 space-y-3 bg-muted/30">
                            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                              Programmer la mise en ligne
                            </p>
                            <p className="text-[11px] text-muted-foreground">
                              Le job tourne tous les jours vers 5h du matin et publie automatiquement les dossiers dont la date est passée (puis déclenche le rebuild du site).
                            </p>
                            <div className="flex items-end gap-3">
                              <div className="flex-1 space-y-1">
                                <Label className="text-xs">Date et heure</Label>
                                <Input
                                  type="datetime-local"
                                  value={editScheduledAt}
                                  onChange={(e) => setEditScheduledAt(e.target.value)}
                                />
                              </div>
                              <Button
                                size="sm"
                                className="text-xs h-9"
                                onClick={handleSchedule}
                                disabled={scheduling === contrib.id || !editScheduledAt}
                              >
                                {scheduling === contrib.id ? "..." : "Programmer"}
                              </Button>
                              {contrib.status === "programme" && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="text-xs h-9"
                                  onClick={() => handleCancelSchedule(contrib.id)}
                                  disabled={scheduling === contrib.id}
                                  title="Annuler la programmation (repasse en brouillon)"
                                >
                                  Annuler
                                </Button>
                              )}
                            </div>
                          </div>
                          <div className="flex justify-end gap-2">
                            <Button variant="outline" size="sm" onClick={() => setEditingId(null)}>
                              Annuler
                            </Button>
                            <Button size="sm" onClick={handleSave} disabled={saving}>
                              {saving ? "..." : "Sauvegarder"}
                            </Button>
                          </div>
                        </div>
                      </TableCell>
                    </TableRow>
                  )}
                </>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <DeleteConfirmDialog
        open={deleteTarget !== null}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        itemLabel={`le dossier « ${deleteTarget?.title ?? ""} »`}
        onConfirm={handleDeleteConfirmed}
      />
    </div>
  );
}
