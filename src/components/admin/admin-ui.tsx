import Link from "next/link";

/* Piezas comunes de las tablas del panel (sin JavaScript en el navegador). */

/** Botones chicos de las filas. */
export const ICON_BTN =
  "inline-flex h-9 min-w-9 items-center justify-center rounded-full border border-cream/20 px-3 text-xs text-cream/80 transition hover:border-gold hover:text-gold disabled:opacity-30 disabled:hover:border-cream/20 disabled:hover:text-cream/80";
export const TEXT_BTN = "inline-flex min-h-9 items-center text-xs uppercase tracking-[0.2em] transition";

/** Primer valor de un parámetro de la URL. */
export const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

/** Arma `base?…` sin parámetros vacíos. */
export function adminHref(base: string, params: Record<string, string | undefined>) {
  const qs = new URLSearchParams(Object.entries(params).filter(([, v]) => v) as [string, string][]).toString();
  return qs ? `${base}?${qs}` : base;
}

/** Botón-pastilla de filtro por estado, con su número. */
export function Segment({ href, active, label, count }: { href: string; active: boolean; label: string; count?: number }) {
  return (
    <Link
      href={href}
      aria-current={active ? "true" : undefined}
      className={`rounded-full border px-4 py-2 text-xs uppercase tracking-[0.18em] transition ${
        active ? "border-gold bg-gold/15 text-gold-soft" : "border-cream/15 text-muted hover:border-gold/60 hover:text-cream"
      }`}
    >
      {label}
      {count !== undefined && <span className="tabular-nums"> ({count})</span>}
    </Link>
  );
}

export type BadgeTone = "ok" | "warn" | "muted" | "danger" | "gold";
const TONE: Record<BadgeTone, string> = {
  ok: "border-emerald-400/40 text-emerald-200",
  warn: "border-amber-400/40 text-amber-200",
  muted: "border-cream/15 text-muted",
  danger: "border-red-400/40 text-red-200",
  gold: "border-gold/50 text-gold-soft",
};

export function Badge({ tone, children }: { tone: BadgeTone; children: React.ReactNode }) {
  return <span className={`inline-block whitespace-nowrap rounded-full border px-2.5 py-1 text-xs ${TONE[tone]}`}>{children}</span>;
}

/** Contenedor de tabla con desplazamiento horizontal en pantallas chicas. */
export function TableFrame({ children }: { children: React.ReactNode }) {
  // `relative` hace que los textos ocultos (sr-only) no ensanchen la página en el celular.
  return <div className="relative mt-6 overflow-x-auto rounded-2xl border border-cream/10">{children}</div>;
}

export const TH = "px-4 py-3 font-normal";
export const THEAD = "border-b border-cream/10 bg-cream/[0.03] text-xs uppercase tracking-[0.18em] text-muted";
export const TD = "px-4 py-3";

/** Fila de "no hay resultados" dentro de la tabla. */
export function EmptyRow({ colSpan, children }: { colSpan: number; children: React.ReactNode }) {
  return (
    <tr>
      <td colSpan={colSpan} className="px-4 py-10 text-center text-muted">{children}</td>
    </tr>
  );
}
