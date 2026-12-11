"use client";

import { useCallback, useEffect, useState } from "react";

// Chargement JSON d'une route /api/seo/* avec état (chargement, erreur,
// rechargement). Le résultat est indexé par la requête qui l'a produit :
// « en chargement » = le dernier résultat ne correspond pas à la requête
// courante. Les données précédentes restent affichées pendant le rechargement.
export function useSeoFetch<T>(url: string | null) {
  const [nonce, setNonce] = useState(0);
  const key = url ? `${url}#${nonce}` : null;
  const [result, setResult] = useState<{ key: string | null; data: T | null; error: string | null }>({
    key: null,
    data: null,
    error: null,
  });

  useEffect(() => {
    if (!url || !key) return;
    let alive = true;
    fetch(url)
      .then(async (r) => {
        const body = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(body.error ?? `Erreur ${r.status}`);
        return body as T;
      })
      .then((body) => {
        if (alive) setResult({ key, data: body, error: null });
      })
      .catch((err) => {
        if (alive)
          setResult((prev) => ({ key, data: prev.data, error: err instanceof Error ? err.message : String(err) }));
      });
    return () => {
      alive = false;
    };
  }, [url, key]);

  const reload = useCallback(() => setNonce((n) => n + 1), []);
  return {
    data: result.data,
    error: result.key === key ? result.error : null,
    loading: key !== null && result.key !== key,
    reload,
  };
}
