import Link from "next/link";

type Props = {
  page: number;
  pageSize: number;
  total: number;
  /** Arma el enlace de una página conservando los filtros. */
  hrefFor: (page: number) => string;
};

/** "Mostrando 11–20 de 34" + Anterior / páginas / Siguiente. */
export function Pagination({ page, pageSize, total, hrefFor }: Props) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(total, page * pageSize);
  // Páginas visibles: la primera, la última y dos alrededor de la actual.
  const shown = Array.from({ length: pages }, (_, i) => i + 1).filter((n) => n === 1 || n === pages || Math.abs(n - page) <= 1);

  const base = "inline-flex h-10 min-w-10 items-center justify-center rounded-full border px-3 text-sm transition";
  return (
    <nav aria-label="Paginación" className="mt-6 flex flex-wrap items-center justify-between gap-4">
      <p className="text-sm text-muted">
        {total === 0 ? "Sin resultados" : `Mostrando ${from}–${to} de ${total}`}
      </p>
      {pages > 1 && (
        <ul className="flex flex-wrap items-center gap-2">
          <li>
            {page > 1 ? (
              <Link href={hrefFor(page - 1)} className={`${base} border-cream/20 hover:border-gold hover:text-gold`}>← Anterior</Link>
            ) : (
              <span className={`${base} border-cream/10 text-muted/50`} aria-disabled="true">← Anterior</span>
            )}
          </li>
          {shown.map((n, i) => (
            <li key={n} className="flex items-center gap-2">
              {i > 0 && n - shown[i - 1] > 1 && <span className="text-muted" aria-hidden>…</span>}
              <Link
                href={hrefFor(n)}
                aria-current={n === page ? "page" : undefined}
                aria-label={`Página ${n}`}
                className={`${base} ${n === page ? "border-gold bg-gold text-ink" : "border-cream/20 hover:border-gold hover:text-gold"}`}
              >
                {n}
              </Link>
            </li>
          ))}
          <li>
            {page < pages ? (
              <Link href={hrefFor(page + 1)} className={`${base} border-cream/20 hover:border-gold hover:text-gold`}>Siguiente →</Link>
            ) : (
              <span className={`${base} border-cream/10 text-muted/50`} aria-disabled="true">Siguiente →</span>
            )}
          </li>
        </ul>
      )}
    </nav>
  );
}
