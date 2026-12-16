import { and, asc, eq, ilike, isNotNull, isNull, type SQL, sql } from "drizzle-orm";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Badge, EmptyRow, one, Segment, TableFrame, TD, TH, THEAD, adminHref } from "@/components/admin/admin-ui";
import { FilterForm } from "@/components/admin/filter-form";
import { Pagination } from "@/components/admin/pagination";
import { TableIcon } from "@/components/admin/table-icon";
import { LoadLayoutButton, NewTableButton, TableRowActions } from "@/components/admin/tables-admin";
import { db } from "@/db";
import * as s from "@/db/schema";
import { requireAdmin } from "@/lib/session";
import { SHAPE_LABEL, ZONE_LABEL, ZONES } from "@/lib/tables";

export const metadata: Metadata = { title: "Mesas · Administración" };

const PAGE_SIZE = 15;
const ESTADOS = ["activas", "inactivas", "archivadas"] as const;
type Estado = (typeof ESTADOS)[number] | "";

export default function AdminTablesPage({ searchParams }: PageProps<"/admin/mesas">) {
  return (
    <div className="mx-auto max-w-6xl px-6 py-20">
      <Link href="/admin" className="text-xs uppercase tracking-[0.25em] text-muted hover:text-gold">← Panel</Link>
      <h1 className="mt-4 font-display text-5xl">Mesas</h1>
      <p className="mt-4 max-w-2xl text-sm text-cream/70">
        Las reservaciones en línea se asignan solas a la mesa libre más chica donde quepa el grupo. Desactiva una mesa si
        está en mantenimiento o apartada; archívala si ya no existe en el salón.
      </p>
      <Suspense fallback={<p className="mt-10 text-muted">Cargando…</p>}>
        <TablesAdmin searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function TablesAdmin({ searchParams }: Pick<PageProps<"/admin/mesas">, "searchParams">) {
  await requireAdmin();
  const sp = await searchParams;
  const q = one(sp.q).trim().slice(0, 40);
  const zonaRaw = one(sp.zona);
  const zona = ZONES.some((z) => z.value === zonaRaw) ? (zonaRaw as s.TableZone) : "";
  const estadoRaw = one(sp.estado);
  const estado: Estado = (ESTADOS as readonly string[]).includes(estadoRaw) ? (estadoRaw as Estado) : "";
  const page = Math.max(1, Number(one(sp.pagina)) || 1);

  const t = s.restaurantTables;
  const base: SQL[] = [];
  if (q) base.push(ilike(t.name, `%${q.replace(/[\\%_]/g, (c) => `\\${c}`)}%`));
  if (zona) base.push(eq(t.zone, zona));
  const byEstado: Record<Estado, SQL> = {
    "": isNull(t.archivedAt),
    activas: and(isNull(t.archivedAt), eq(t.isActive, true))!,
    inactivas: and(isNull(t.archivedAt), eq(t.isActive, false))!,
    archivadas: isNotNull(t.archivedAt),
  };

  const [[counts], [summary], rows] = await Promise.all([
    db
      .select({
        todas: sql<number>`count(*) filter (where ${t.archivedAt} is null)::int`,
        activas: sql<number>`count(*) filter (where ${t.archivedAt} is null and ${t.isActive})::int`,
        inactivas: sql<number>`count(*) filter (where ${t.archivedAt} is null and not ${t.isActive})::int`,
        archivadas: sql<number>`count(*) filter (where ${t.archivedAt} is not null)::int`,
      })
      .from(t)
      .where(base.length ? and(...base) : undefined),
    // Resumen general (sin filtros) de lo que se puede reservar.
    db
      .select({
        total: sql<number>`count(*)::int`,
        active: sql<number>`count(*) filter (where ${t.isActive} and ${t.archivedAt} is null)::int`,
        seats: sql<number>`coalesce(sum(${t.seats}) filter (where ${t.isActive} and ${t.archivedAt} is null), 0)::int`,
        biggest: sql<number>`coalesce(max(${t.seats}) filter (where ${t.isActive} and ${t.archivedAt} is null), 0)::int`,
        mesas: sql<number>`count(*) filter (where ${t.name} like 'Mesa %')::int`,
        archived: sql<number>`count(*) filter (where ${t.archivedAt} is not null)::int`,
      })
      .from(t),
    db
      .select()
      .from(t)
      .where(and(...base, byEstado[estado]))
      .orderBy(asc(t.sortOrder), asc(t.id))
      .limit(PAGE_SIZE)
      .offset((page - 1) * PAGE_SIZE),
  ]);

  const total = estado === "" ? counts.todas : counts[estado];
  const archivedTotal = summary.archived;
  const keep = { q, zona, estado };
  const href = (params: Record<string, string>) => adminHref("/admin/mesas", params);

  if (summary.total === 0) {
    return (
      <div className="mt-10 space-y-8">
        <section className="rounded-2xl border border-gold/40 p-6">
          <h2 className="font-display text-2xl text-gold-soft">Todavía no hay mesas</h2>
          <p className="mt-2 max-w-2xl text-sm text-cream/70">
            Mientras no haya mesas, las reservaciones usan el cupo general de personas (en Horarios). Puedes empezar con
            una distribución típica de speakeasy (redondas, cuadradas, booths, barra y un privado, unos 70 lugares) y
            luego ajustarla, o agregar tus mesas una por una.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-4">
            <LoadLayoutButton />
            <NewTableButton nextName="Mesa 1" />
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="mt-10">
      <dl className="grid gap-4 sm:grid-cols-3">
        {[
          ["Mesas activas", `${summary.active} de ${summary.total - archivedTotal}`],
          ["Sillas disponibles", String(summary.seats)],
          ["Grupo más grande en línea", `${summary.biggest} personas`],
        ].map(([label, value]) => (
          <div key={label} className="rounded-2xl border border-cream/10 p-5">
            <dt className="text-xs uppercase tracking-[0.2em] text-muted">{label}</dt>
            <dd className="mt-2 font-display text-3xl text-cream">{value}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-10 flex flex-wrap items-end justify-between gap-4">
        <FilterForm
          action="/admin/mesas"
          q={q}
          placeholder="Nombre de la mesa"
          hidden={{ estado }}
          selects={[
            { name: "zona", label: "Zona", value: zona, options: [{ value: "", label: "Todas" }, ...ZONES] },
          ]}
        />
        <NewTableButton nextName={`Mesa ${summary.mesas + 1}`} />
      </div>

      <div className="mt-6 flex flex-wrap gap-2" aria-label="Filtrar por estado">
        <Segment href={href({ ...keep, estado: "" })} active={estado === ""} label="Todas" count={counts.todas} />
        <Segment href={href({ ...keep, estado: "activas" })} active={estado === "activas"} label="Activas" count={counts.activas} />
        <Segment href={href({ ...keep, estado: "inactivas" })} active={estado === "inactivas"} label="Inactivas" count={counts.inactivas} />
        <Segment href={href({ ...keep, estado: "archivadas" })} active={estado === "archivadas"} label="Archivadas" count={counts.archivadas} />
      </div>
      {(q !== "" || zona !== "") && (
        <p className="mt-4 text-sm text-muted">
          <Link href={href({ estado })} className="text-link">Quitar filtros</Link>
        </p>
      )}

      <TableFrame>
        <table className="w-full min-w-[44rem] text-left text-sm">
          <caption className="sr-only">Mesas del restaurante</caption>
          <thead className={THEAD}>
            <tr>
              <th scope="col" className={TH}>Mesa</th>
              <th scope="col" className={TH}>Tipo</th>
              <th scope="col" className={TH}>Zona</th>
              <th scope="col" className={`${TH} text-right`}>Sillas</th>
              <th scope="col" className={TH}>Grupos de</th>
              <th scope="col" className={TH}>Estado</th>
              <th scope="col" className={`${TH} text-right`}>Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-cream/10">
            {rows.length === 0 && (
              <EmptyRow colSpan={7}>
                {q || zona ? "No encontramos mesas con esos filtros." : estado === "archivadas" ? "No hay mesas archivadas." : "No hay mesas aquí."}
              </EmptyRow>
            )}
            {rows.map((row) => {
              const archived = !!row.archivedAt;
              return (
                <tr key={row.id} className={archived ? "text-cream/60" : ""}>
                  <td className={TD}>
                    <span className="flex items-center gap-3">
                      <TableIcon shape={row.shape} seats={row.seats} className={`h-10 w-10 shrink-0 ${row.isActive && !archived ? "" : "opacity-30"}`} />
                      <span className="text-base text-cream">{row.name}</span>
                    </span>
                  </td>
                  <td className={`${TD} text-cream/80`}>{SHAPE_LABEL[row.shape]}</td>
                  <td className={`${TD} text-cream/80`}>{ZONE_LABEL[row.zone]}</td>
                  <td className={`${TD} text-right tabular-nums`}>{row.seats}</td>
                  <td className={`${TD} whitespace-nowrap tabular-nums text-cream/80`}>
                    {row.minSeats === row.seats ? row.seats : `${row.minSeats} a ${row.seats}`}
                  </td>
                  <td className={TD}>
                    {archived ? <Badge tone="muted">Archivada</Badge> : row.isActive ? <Badge tone="ok">Activa</Badge> : <Badge tone="warn">Inactiva</Badge>}
                  </td>
                  <td className={TD}>
                    <TableRowActions
                      table={{ id: row.id, name: row.name, shape: row.shape, zone: row.zone, seats: row.seats, minSeats: row.minSeats, isActive: row.isActive }}
                      archived={archived}
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </TableFrame>
      <Pagination page={page} pageSize={PAGE_SIZE} total={total} hrefFor={(n) => href({ ...keep, pagina: n > 1 ? String(n) : "" })} />
    </div>
  );
}
