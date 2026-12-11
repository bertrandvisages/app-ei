"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { fmtDay, fmtFullDate } from "@/lib/seo/format";

// Graphiques du module SEO : une seule série par graphique (jamais de double
// axe : clics et impressions vont dans deux graphiques), couleur de marque,
// trait de 2 px, grille discrète, info-bulle au survol, et les chiffres
// consultables en tableau sous chaque courbe.

const BRAND = "#E35205";

export type Point = { date: string; value: number };

function niceStep(range: number, count: number): number {
  const raw = range / Math.max(count, 1);
  const mag = 10 ** Math.floor(Math.log10(raw || 1));
  const norm = raw / mag;
  const nice = norm <= 1 ? 1 : norm <= 2 ? 2 : norm <= 5 ? 5 : 10;
  return nice * mag;
}

function ticksFor(min: number, max: number, count = 4): number[] {
  if (min === max) {
    max = min + 1;
    min = Math.max(0, min - 1);
  }
  const step = niceStep(max - min, count);
  const start = Math.floor(min / step) * step;
  const out: number[] = [];
  for (let v = start; v <= max + step * 0.5; v += step) out.push(Number(v.toFixed(6)));
  return out;
}

function useWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setWidth(Math.floor(entry.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return { ref, width };
}

export function LineChart({
  title,
  data,
  format,
  axisFormat,
  invert = false,
  height = 200,
}: {
  title: string;
  data: Point[];
  format: (v: number) => string;
  axisFormat?: (v: number) => string;
  // Position Google : 1 = meilleur, donc affiché en haut.
  invert?: boolean;
  height?: number;
}) {
  const { ref, width } = useWidth<HTMLDivElement>();
  const [hover, setHover] = useState<number | null>(null);
  const pad = { left: 44, right: 12, top: 12, bottom: 24 };
  const innerW = Math.max(width - pad.left - pad.right, 10);
  const innerH = height - pad.top - pad.bottom;

  const geo = useMemo(() => {
    if (data.length === 0) return null;
    const times = data.map((d) => Date.parse(`${d.date}T00:00:00Z`));
    const t0 = times[0];
    const t1 = times[times.length - 1];
    const values = data.map((d) => d.value);
    let lo = Math.min(...values);
    let hi = Math.max(...values);
    if (!invert) lo = 0;
    if (invert) lo = Math.max(1, Math.floor(lo));
    const ticks = ticksFor(lo, hi);
    lo = invert ? Math.max(1, Math.min(lo, ticks[0])) : ticks[0];
    hi = ticks[ticks.length - 1];
    const x = (t: number) => pad.left + (t1 === t0 ? innerW / 2 : ((t - t0) / (t1 - t0)) * innerW);
    const y = (v: number) => {
      const r = hi === lo ? 0.5 : (v - lo) / (hi - lo);
      return pad.top + (invert ? r : 1 - r) * innerH;
    };
    const pts = data.map((d, i) => ({ x: x(times[i]), y: y(d.value) }));
    const line = pts.map((p, i) => `${i ? "L" : "M"}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join("");
    const baseY = invert ? pad.top : pad.top + innerH;
    const area = `${line}L${pts[pts.length - 1].x.toFixed(1)},${baseY}L${pts[0].x.toFixed(1)},${baseY}Z`;
    const visibleTicks = ticks.filter((t) => t >= lo && t <= hi);
    return { pts, line, area, ticks: visibleTicks, y };
    // pad est constant
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, innerW, innerH, invert]);

  const onMove = (e: React.PointerEvent<SVGRectElement>) => {
    if (!geo) return;
    const box = e.currentTarget.getBoundingClientRect();
    const mx = e.clientX - box.left + pad.left;
    let best = 0;
    for (let i = 1; i < geo.pts.length; i++) {
      if (Math.abs(geo.pts[i].x - mx) < Math.abs(geo.pts[best].x - mx)) best = i;
    }
    setHover(best);
  };

  const hp = hover != null && geo ? geo.pts[hover] : null;
  const axis = axisFormat ?? format;
  const labelIdx =
    data.length <= 1 ? [0] : data.length === 2 ? [0, 1] : [0, Math.floor((data.length - 1) / 2), data.length - 1];

  return (
    <div className="space-y-2">
      <p className="text-sm font-medium">{title}</p>
      <div ref={ref} className="relative w-full" style={{ height }}>
        {!geo ? (
          <div className="flex h-full items-center justify-center rounded-md border border-dashed text-sm text-muted-foreground">
            Pas encore de données sur cette période
          </div>
        ) : width > 0 ? (
          <>
            <svg
              width={width}
              height={height}
              role="img"
              aria-label={`${title}, ${data.length} jours, du ${fmtDay(data[0].date)} au ${fmtDay(data[data.length - 1].date)}`}
            >
              {geo.ticks.map((t) => (
                <g key={t}>
                  <line
                    x1={pad.left}
                    x2={width - pad.right}
                    y1={geo.y(t)}
                    y2={geo.y(t)}
                    className="stroke-border"
                    strokeWidth={1}
                  />
                  <text
                    x={pad.left - 8}
                    y={geo.y(t)}
                    textAnchor="end"
                    dominantBaseline="middle"
                    className="fill-muted-foreground text-[11px] tabular-nums"
                  >
                    {axis(t)}
                  </text>
                </g>
              ))}
              {labelIdx.map((i) => (
                <text
                  key={i}
                  x={geo.pts[i].x}
                  y={height - 6}
                  textAnchor={i === 0 ? "start" : i === data.length - 1 ? "end" : "middle"}
                  className="fill-muted-foreground text-[11px]"
                >
                  {fmtDay(data[i].date)}
                </text>
              ))}
              {!invert && <path d={geo.area} fill={BRAND} opacity={0.08} />}
              <path d={geo.line} fill="none" stroke={BRAND} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
              {data.length === 1 && <circle cx={geo.pts[0].x} cy={geo.pts[0].y} r={4} fill={BRAND} />}
              {hp && (
                <>
                  <line x1={hp.x} x2={hp.x} y1={pad.top} y2={pad.top + innerH} className="stroke-muted-foreground/40" strokeWidth={1} />
                  <circle cx={hp.x} cy={hp.y} r={5} fill={BRAND} className="stroke-card" strokeWidth={2} />
                </>
              )}
              <rect
                x={pad.left}
                y={pad.top}
                width={innerW}
                height={innerH}
                fill="transparent"
                onPointerMove={onMove}
                onPointerLeave={() => setHover(null)}
              />
            </svg>
            {hp && hover != null && (
              <div
                className="pointer-events-none absolute z-10 rounded-md border bg-card px-2.5 py-1.5 text-xs shadow-md"
                style={{
                  left: Math.min(Math.max(hp.x - 70, 0), width - 140),
                  top: Math.max(hp.y - 58, 0),
                  width: 140,
                }}
              >
                <p className="text-muted-foreground">{fmtFullDate(data[hover].date)}</p>
                <p className="font-semibold tabular-nums">{format(data[hover].value)}</p>
              </div>
            )}
          </>
        ) : null}
      </div>
      {geo && (
        <details className="text-xs text-muted-foreground">
          <summary className="cursor-pointer select-none">Voir les chiffres</summary>
          <div className="mt-2 max-h-48 overflow-y-auto rounded-md border">
            <table className="w-full">
              <tbody>
                {[...data].reverse().map((d) => (
                  <tr key={d.date} className="border-b last:border-0">
                    <td className="px-2 py-1">{fmtFullDate(d.date)}</td>
                    <td className="px-2 py-1 text-right tabular-nums text-foreground">{format(d.value)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      )}
    </div>
  );
}

// Mini-courbe de position dans le tableau des mots-clés (1 = en haut).
export function Sparkline({ values }: { values: number[] }) {
  const w = 88;
  const h = 26;
  if (values.length < 2) {
    return <span className="text-xs text-muted-foreground">–</span>;
  }
  const lo = Math.min(...values);
  const hi = Math.max(...values);
  const d = values
    .map((v, i) => {
      const x = 2 + (i / (values.length - 1)) * (w - 4);
      const y = 2 + (hi === lo ? 0.5 : (v - lo) / (hi - lo)) * (h - 4);
      return `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join("");
  return (
    <svg width={w} height={h} aria-hidden="true">
      <path d={d} fill="none" stroke={BRAND} strokeWidth={1.5} strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}

// Écart avec la période précédente. `betterWhenLower` pour la position.
// Toujours un signe + une flèche en plus de la couleur.
export function Delta({
  value,
  kind,
  betterWhenLower = false,
}: {
  value: number | null;
  kind: "percent" | "places";
  betterWhenLower?: boolean;
}) {
  if (value == null || !Number.isFinite(value) || Math.abs(value) < (kind === "percent" ? 0.0005 : 0.05)) {
    return <span className="text-xs text-muted-foreground">=</span>;
  }
  const good = betterWhenLower ? value < 0 : value > 0;
  const text =
    kind === "percent"
      ? new Intl.NumberFormat("fr-FR", { style: "percent", maximumFractionDigits: 0, signDisplay: "always" }).format(value)
      : `${value > 0 ? "+" : "−"}${new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 1 }).format(Math.abs(value))}`;
  return (
    <span className={cn("text-xs font-medium tabular-nums", good ? "text-emerald-700" : "text-red-700")}>
      {good ? "▲" : "▼"} {text}
    </span>
  );
}

export function StatTile({
  label,
  value,
  delta,
}: {
  label: string;
  value: string;
  delta?: React.ReactNode;
}) {
  return (
    <div className="rounded-xl bg-card p-4 ring-1 ring-foreground/10">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 text-2xl font-semibold tabular-nums">{value}</p>
      {delta && <div className="mt-1 flex items-center gap-1.5">{delta}<span className="text-[11px] text-muted-foreground">vs période précédente</span></div>}
    </div>
  );
}

// Barres horizontales simples (canaux d'acquisition).
export function BarList({ items, format }: { items: { label: string; value: number }[]; format: (v: number) => string }) {
  const max = Math.max(...items.map((i) => i.value), 1);
  return (
    <ul className="space-y-2">
      {items.map((i) => (
        <li key={i.label} className="space-y-1">
          <div className="flex justify-between gap-3 text-sm">
            <span>{i.label}</span>
            <span className="tabular-nums text-muted-foreground">{format(i.value)}</span>
          </div>
          <div className="h-2 rounded-full bg-muted">
            <div className="h-2 rounded-full" style={{ width: `${(i.value / max) * 100}%`, background: BRAND }} />
          </div>
        </li>
      ))}
    </ul>
  );
}
