"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { PENDING_DEPLOY_EVENT } from "@/components/header";
import { RichEditorFull } from "@/components/rich-editor-full";
import {
  getSitePage,
  pageZones,
  SITE_BASE_URL,
  type ZoneDef,
} from "@/lib/site-pages";

type ZoneState = { value: string; alt: string };

const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

// Les images par défaut sont des chemins relatifs au site (« /images/… ») :
// pour les prévisualiser dans le dashboard, on les sert depuis le site public.
// Une image fraîchement uploadée est déjà une URL Storage absolue.
function previewSrc(value: string): string {
  if (!value) return "";
  return value.startsWith("/") ? `${SITE_BASE_URL}${value}` : value;
}

export function PageZonesEditor({ pageKey }: { pageKey: string }) {
  const def = getSitePage(pageKey);

  const [state, setState] = useState<Record<string, ZoneState>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [uploadingZone, setUploadingZone] = useState<string | null>(null);
  const fileInputs = useRef<Record<string, HTMLInputElement | null>>({});
  // Sections repliées par défaut (Set des sections OUVERTES).
  const [openSections, setOpenSections] = useState<Set<string>>(new Set());

  const toggleSection = (name: string) =>
    setOpenSections((prev) => {
      const next = new Set(prev);
      if (next.has(name)) next.delete(name);
      else next.add(name);
      return next;
    });

  useEffect(() => {
    if (!def) return;
    let cancelled = false;

    const zones = pageZones(def);
    const seedFromDefaults = (): Record<string, ZoneState> => {
      const next: Record<string, ZoneState> = {};
      for (const z of zones) {
        next[z.key] = { value: z.defaultValue ?? "", alt: z.defaultAlt ?? "" };
      }
      return next;
    };

    (async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `/api/content/pages?page=${encodeURIComponent(pageKey)}`
        );
        const data = res.ok ? await res.json() : { zones: {} };
        const stored: Record<
          string,
          { value: string | null; image_alt: string | null }
        > = data.zones ?? {};
        const next: Record<string, ZoneState> = {};
        for (const z of zones) {
          const s = stored[z.key];
          next[z.key] = {
            value: s?.value != null ? s.value : z.defaultValue ?? "",
            alt: s?.image_alt != null ? s.image_alt : z.defaultAlt ?? "",
          };
        }
        if (!cancelled) setState(next);
      } catch {
        if (!cancelled) setState(seedFromDefaults());
      } finally {
        if (!cancelled) {
          setLoading(false);
          setDirty(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [pageKey, def]);

  if (!def) return null;

  const setZone = (key: string, patch: Partial<ZoneState>) => {
    setState((prev) => ({ ...prev, [key]: { ...prev[key], ...patch } }));
    setDirty(true);
  };

  const handleUpload = async (zoneKey: string, file: File) => {
    if (!file.type.startsWith("image/")) {
      toast.error("Seules les images sont acceptées.");
      return;
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      toast.error("Image trop lourde (5 Mo maximum).");
      return;
    }
    setUploadingZone(zoneKey);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", `pages/${pageKey}`);
      const res = await fetch("/api/content/upload", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload échoué");
      setZone(zoneKey, { value: data.url });
      toast.success("Image mise à jour (convertie en AVIF).");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload échoué");
    } finally {
      setUploadingZone(null);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const zones = pageZones(def).map((z) => ({
        zone: z.key,
        kind: z.kind,
        value: state[z.key]?.value ?? "",
        image_alt: state[z.key]?.alt ?? "",
      }));
      const res = await fetch("/api/content/pages", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ page: pageKey, zones }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Enregistrement échoué");
      setDirty(false);
      toast.success(
        data.saved === 0
          ? "Aucune modification à enregistrer."
          : `${data.saved} zone${data.saved > 1 ? "s" : ""} enregistrée${data.saved > 1 ? "s" : ""}. Clique sur «\u00a0Mettre à jour le site\u00a0» pour publier.`
      );
      window.dispatchEvent(new Event(PENDING_DEPLOY_EVENT));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Enregistrement échoué");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl pb-24">
      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <Link
            href="/dashboard/pages"
            className="text-xs text-gray-400 hover:text-gray-600"
          >
            ← Contenu des pages
          </Link>
          <h1 className="mt-1 text-2xl font-bold text-[#101820]">
            {def.label}
          </h1>
        </div>
        <a
          href={`${SITE_BASE_URL}${def.path}`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex-shrink-0 text-xs text-gray-400 underline-offset-2 hover:text-gray-600 hover:underline"
        >
          Voir la page ↗
        </a>
      </div>

      {loading ? (
        <p className="text-sm text-gray-400">Chargement…</p>
      ) : (
        (() => {
          const SECTIONLESS = "Contenu de la page";
          const sections: { name: string; zones: ZoneDef[] }[] = [];
          for (const z of pageZones(def)) {
            const name = z.section ?? SECTIONLESS;
            let s = sections.find((x) => x.name === name);
            if (!s) {
              s = { name, zones: [] };
              sections.push(s);
            }
            s.zones.push(z);
          }
          const allOpen = sections.every((s) => openSections.has(s.name));
          return (
            <div>
              <div className="mb-3 flex justify-end">
                <button
                  type="button"
                  onClick={() =>
                    setOpenSections(
                      allOpen ? new Set() : new Set(sections.map((s) => s.name))
                    )
                  }
                  className="text-xs font-medium text-gray-500 hover:text-[#E35205]"
                >
                  {allOpen ? "Tout replier" : "Tout déplier"}
                </button>
              </div>
              <div className="space-y-3">
                {sections.map((sec) => {
                  const open = openSections.has(sec.name);
                  return (
                    <div
                      key={sec.name}
                      className="overflow-hidden rounded-lg border bg-white"
                    >
                      <button
                        type="button"
                        onClick={() => toggleSection(sec.name)}
                        className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left hover:bg-gray-50"
                      >
                        <span className="text-sm font-semibold text-[#101820]">
                          {sec.name}
                        </span>
                        <span className="flex items-center gap-2 text-xs text-gray-400">
                          {sec.zones.length} zone{sec.zones.length > 1 ? "s" : ""}
                          <svg
                            className={`h-4 w-4 transition-transform ${open ? "rotate-180" : ""}`}
                            fill="none"
                            viewBox="0 0 24 24"
                            strokeWidth={2}
                            stroke="currentColor"
                          >
                            <path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
                          </svg>
                        </span>
                      </button>
                      {open && (
                        <div className="space-y-5 border-t px-4 py-4">
                          {sec.zones.map((z) => (
                            <ZoneField
                              key={z.key}
                              zone={z}
                              state={state[z.key] ?? { value: "", alt: "" }}
                              uploading={uploadingZone === z.key}
                              onText={(v) => setZone(z.key, { value: v })}
                              onAlt={(v) => setZone(z.key, { alt: v })}
                              onPickImage={() => fileInputs.current[z.key]?.click()}
                              registerInput={(el) => {
                                fileInputs.current[z.key] = el;
                              }}
                              onFile={(file) => handleUpload(z.key, file)}
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })()
      )}

      {/* Barre d'enregistrement collante */}
      <div className="fixed bottom-0 left-0 right-0 z-20 border-t bg-white/95 backdrop-blur md:left-64">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-4 px-6 py-3">
          <p className="text-xs text-gray-400">
            {dirty
              ? "Modifications non enregistrées"
              : "Enregistré. Pense à « Mettre à jour le site » pour publier."}
          </p>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving || loading}
            className="rounded-md bg-[#E35205] px-4 py-2 text-sm font-semibold text-white hover:bg-[#c6460a] disabled:opacity-50"
          >
            {saving ? "Enregistrement…" : "Enregistrer"}
          </button>
        </div>
      </div>
    </div>
  );
}

function ZoneField({
  zone,
  state,
  uploading,
  onText,
  onAlt,
  onPickImage,
  registerInput,
  onFile,
}: {
  zone: ZoneDef;
  state: ZoneState;
  uploading: boolean;
  onText: (v: string) => void;
  onAlt: (v: string) => void;
  onPickImage: () => void;
  registerInput: (el: HTMLInputElement | null) => void;
  onFile: (file: File) => void;
}) {
  return (
    <div>
      <div className="mb-2">
        <label className="text-sm font-semibold text-[#101820]">
          {zone.label}
        </label>
        {zone.help && (
          <p className="text-xs text-gray-400">{zone.help}</p>
        )}
      </div>

      {zone.kind === "text" && zone.multiline && (
        <textarea
          value={state.value}
          onChange={(e) => onText(e.target.value)}
          rows={Math.max(3, state.value.split("\n").length)}
          className="w-full rounded-md border px-3 py-2 text-sm focus:border-[#E35205] focus:outline-none"
        />
      )}

      {zone.kind === "text" && !zone.multiline && (
        <input
          type="text"
          value={state.value}
          onChange={(e) => onText(e.target.value)}
          className="w-full rounded-md border px-3 py-2 text-sm focus:border-[#E35205] focus:outline-none"
        />
      )}

      {zone.kind === "richtext" && (
        <RichEditorFull content={state.value} onChange={onText} />
      )}

      {zone.kind === "image" && (
        <div className="flex items-start gap-4">
          <div className="h-24 w-40 flex-shrink-0 overflow-hidden rounded-md border bg-gray-50">
            {state.value ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={previewSrc(state.value)}
                alt=""
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-xs text-gray-300">
                Aucune image
              </div>
            )}
          </div>
          <div className="flex-1 space-y-2">
            <div>
              <button
                type="button"
                onClick={onPickImage}
                disabled={uploading}
                className="rounded-md border px-3 py-1.5 text-xs font-semibold text-[#101820] hover:bg-gray-50 disabled:opacity-50"
              >
                {uploading ? "Envoi…" : "Remplacer l'image"}
              </button>
              <input
                ref={registerInput}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) onFile(file);
                  e.target.value = "";
                }}
              />
              <p className="mt-1 text-[11px] text-gray-400">
                JPG, PNG ou WebP, 5&nbsp;Mo max. Converti automatiquement en
                AVIF.
              </p>
            </div>
            <div>
              <label className="text-[11px] font-medium text-gray-500">
                Texte alternatif (accessibilité / SEO)
              </label>
              <input
                type="text"
                value={state.alt}
                onChange={(e) => onAlt(e.target.value)}
                placeholder="Description de l'image"
                className="w-full rounded-md border px-3 py-1.5 text-sm focus:border-[#E35205] focus:outline-none"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
