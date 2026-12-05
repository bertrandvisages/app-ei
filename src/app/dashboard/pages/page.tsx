import Link from "next/link";
import { SITE_PAGES, SITE_BASE_URL, GROUP_ORDER } from "@/lib/site-pages";

// Module « Contenu des pages » : liste des pages statiques du site dont le
// contenu (textes, images) est éditable depuis le dashboard. Le périmètre est
// défini dans src/lib/site-pages.ts (registre partagé avec l'API et le site).
export default function PagesIndex() {
  const groups = SITE_PAGES.reduce<Record<string, typeof SITE_PAGES>>(
    (acc, p) => {
      (acc[p.group] ||= []).push(p);
      return acc;
    },
    {}
  );

  return (
    <div className="max-w-4xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[#101820]">Contenu des pages</h1>
        <p className="mt-1 text-sm text-gray-500">
          Modifie les textes et les images des pages du site. Après
          enregistrement, clique sur «&nbsp;Mettre à jour le site&nbsp;» (en
          haut) pour publier&nbsp;: les changements apparaissent après le
          rebuild (~1&nbsp;min).
        </p>
      </div>

      <div className="space-y-8">
        {Object.entries(groups)
          .sort(([a], [b]) => {
            const ia = GROUP_ORDER.indexOf(a);
            const ib = GROUP_ORDER.indexOf(b);
            return (ia === -1 ? 999 : ia) - (ib === -1 ? 999 : ib);
          })
          .map(([group, pages]) => (
          <section key={group}>
            <h2 className="mb-3 text-[11px] font-semibold uppercase tracking-widest text-gray-400">
              {group}
            </h2>
            <div className="divide-y rounded-lg border bg-white">
              {pages.map((p) => (
                <div
                  key={p.key}
                  className="flex items-center justify-between gap-4 px-4 py-3"
                >
                  <div className="min-w-0">
                    <Link
                      href={`/dashboard/pages/${p.key}`}
                      className="font-medium text-[#101820] hover:text-[#E35205]"
                    >
                      {p.label}
                    </Link>
                    <p className="truncate text-xs text-gray-400">
                      {p.zones.length} zone{p.zones.length > 1 ? "s" : ""}{" "}
                      éditable{p.zones.length > 1 ? "s" : ""}
                    </p>
                  </div>
                  <div className="flex flex-shrink-0 items-center gap-3">
                    <a
                      href={`${SITE_BASE_URL}${p.path}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-gray-400 underline-offset-2 hover:text-gray-600 hover:underline"
                    >
                      Voir la page ↗
                    </a>
                    <Link
                      href={`/dashboard/pages/${p.key}`}
                      className="rounded-md bg-[#E35205] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#c6460a]"
                    >
                      Modifier
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
