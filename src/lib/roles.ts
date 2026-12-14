import type { UserRole } from "@/lib/types";

// Trois niveaux d'accès :
//   editeur : contenus (dossiers, opinions, auteurs, pages, messages…)
//   seo     : éditeur + module SEO (mots-clés, Search Console, Analytics,
//             rédaction assistée) et boutons « Générer SEO »
//   admin   : tout, dont utilisateurs, comptes Google et suppression d'abonnés

export const ROLES: UserRole[] = ["editeur", "seo", "admin"];

export const ROLE_LABELS: Record<UserRole, string> = {
  editeur: "Éditeur",
  seo: "Éditeur SEO",
  admin: "Admin",
};

export const isRole = (v: unknown): v is UserRole => typeof v === "string" && (ROLES as string[]).includes(v);

export const canSeo = (role: string | null | undefined) => role === "admin" || role === "seo";
