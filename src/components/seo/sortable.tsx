"use client";

import { useMemo, useState } from "react";
import { cn } from "@/lib/utils";

// Tri des tableaux du module SEO.
//  - valeurs vides (null) toujours en bas, quel que soit le sens ;
//  - premier clic : croissant pour les textes et la position Google
//    (1 = meilleur), décroissant pour les chiffres (le plus gros en haut).

export type SortValue = number | string | null | undefined;
export type SortState<K extends string> = { key: K; asc: boolean };

export function useSorted<T, K extends string>(
  rows: T[],
  initial: SortState<K>,
  value: (row: T, key: K) => SortValue,
  ascFirst: readonly K[] = []
) {
  const [sort, setSort] = useState<SortState<K>>(initial);

  const sorted = useMemo(() => {
    const list = [...rows];
    list.sort((a, b) => {
      const va = value(a, sort.key);
      const vb = value(b, sort.key);
      const ea = va == null || va === "";
      const eb = vb == null || vb === "";
      if (ea && eb) return 0;
      if (ea) return 1;
      if (eb) return -1;
      const cmp =
        typeof va === "string" || typeof vb === "string"
          ? String(va).localeCompare(String(vb), "fr", { numeric: true })
          : (va as number) - (vb as number);
      return sort.asc ? cmp : -cmp;
    });
    return list;
    // `value` est une fonction pure recréée à chaque rendu : on ne dépend
    // que des données et du tri.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rows, sort]);

  const toggle = (key: K) =>
    setSort((s) => ({ key, asc: s.key === key ? !s.asc : ascFirst.includes(key) }));

  return { sorted, sort, toggle };
}

export function SortTh<K extends string>({
  k,
  label,
  sort,
  onSort,
  align = "right",
  className,
}: {
  k: K;
  label: string;
  sort: SortState<K>;
  onSort: (k: K) => void;
  align?: "left" | "right";
  className?: string;
}) {
  const active = sort.key === k;
  return (
    <th
      className={cn("px-3 py-2 font-medium", align === "right" ? "text-right" : "text-left", className)}
      aria-sort={active ? (sort.asc ? "ascending" : "descending") : "none"}
    >
      <button
        type="button"
        className={cn("inline-flex items-center gap-1 hover:text-foreground", active && "text-foreground")}
        onClick={() => onSort(k)}
      >
        {label}
        <span aria-hidden="true" className={active ? "" : "opacity-0"}>
          {active && !sort.asc ? "↓" : "↑"}
        </span>
      </button>
    </th>
  );
}
