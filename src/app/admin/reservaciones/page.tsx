import { and, asc, desc, eq, gte, ilike, inArray, isNull, lte, or, type SQL, sql } from "drizzle-orm";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Badge, type BadgeTone, EmptyRow, one, Segment, TableFrame, TD, TH, THEAD, adminHref } from "@/components/admin/admin-ui";
import { FilterForm } from "@/components/admin/filter-form";
import { Pagination } from "@/components/admin/pagination";
import { type ReservationRow, ReservationRowActions } from "@/components/admin/reservation-admin";
import { db } from "@/db";
import * as s from "@/db/schema";
import { formatTime } from "@/lib/hours";
import { ACTIVE_STATUSES, OCCASION_LABEL, STATUS_LABEL } from "@/lib/reservations/labels";
import { addDays, capitalize, formatLongDate, isIsoDate, restaurantNow } from "@/lib/reservations/time";
import { requireAdmin } from "@/lib/session";

export const metadata: Metadata = { title: "Reservaciones · Administración" };

const PAGE_SIZE = 15;
const BASE = "/admin/reservaciones";

/** Filtros de estado: los de la URL → estados de la BD. */
const ESTADOS = {
  pendientes: "pending",
  confirmadas: "confirmed",
  llegaron: "completed",
  "no-asistieron": "no_show",
  canceladas: "cancelled",
} as const satisfies Record<string, s.ReservationStatus>;
type Estado = keyof typeof ESTADOS | "";
const ESTADO_LABEL: Record<keyof typeof ESTADOS, string> = {
  pendientes: "Pendientes",
  confirmadas: "Confirmadas",
  llegaron: "Llegaron",
  "no-asistieron": "No asistieron",
  canceladas: "Canceladas",
};

const STATUS_TONE: Record<s.ReservationStatus, BadgeTone> = {
  pending: "warn",
  confirmed: "ok",
  completed: "gold",
  cancelled: "muted",
  no_show: "danger",
};
/** En el panel "Completada" se lee mejor como "Llegó". */
const STATUS_TEXT: Record<s.ReservationStatus, string> = { ...STATUS_LABEL, completed: "Llegó" };

const SHORT_DATE = new Intl.DateTimeFormat("es-MX", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
const shortDate = (iso: string) => SHORT_DATE.format(new Date(`${iso}T12:00:00Z`)).replace(/\./g, "");

export default function AdminReservationsPage({ searchParams }: PageProps<"/admin/reservaciones">) {
  return (
    <div className="mx-auto max-w-6xl px-6 py-20">
      <Link href="/admin" className="text-xs uppercase tracking-[0.25em] text-muted hover:text-gold">← Panel</Link>
      <h1 className="mt-4 font-display text-5xl">Reservaciones</h1>
      <Suspense fallback={<p className="mt-10 text-muted">Cargando…</p>}>
        <ReservationsAdmin searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

type SP = Awaited<PageProps<"/admin/reservaciones">["searchParams"]>;

async function ReservationsAdmin({ searchParams }: Pick<PageProps<"/admin/reservaciones">, "searchParams">) {
  await requireAdmin();
  const sp = await searchParams;
  const vista = one(sp.vista) === "todas" ? "todas" : "dia";
  const estadoRaw = one(sp.estado);
  const estado: Estado = estadoRaw in ESTADOS ? (estadoRaw as Estado) : "";

  const tab = (key: "dia" | "todas", label: string) => (
    <Link
      href={key === "dia" ? BASE : `${BASE}?vista=todas`}
      aria-current={vista === key ? "page" : undefined}
      className={`border-b-2 px-1 pb-3 text-sm uppercase tracking-[0.2em] transition ${
        vista === key ? "border-gold text-gold" : "border-transparent text-muted hover:text-cream"
      }`}
    >
      {label}
    </Link>
  );

  // Mesas para reasignar (las archivadas no se ofrecen).
  const tables = await db
    .select({ id: s.restaurantTables.id, name: s.restaurantTables.name, seats: s.restaurantTables.seats, isActive: s.restaurantTables.isActive })
    .from(s.restaurantTables)
    .where(isNull(s.restaurantTables.archivedAt))
    .orderBy(asc(s.restaurantTables.sortOrder), asc(s.restaurantTables.id));

  return (
    <div className="mt-10">
      <nav aria-label="Vistas de reservaciones" className="flex gap-8 border-b border-cream/10">
        {tab("dia", "Agenda del día")}
        {tab("todas", "Todas")}
      </nav>
      {vista === "dia" ? <DayView sp={sp} estado={estado} tables={tables} /> : <AllView sp={sp} estado={estado} tables={tables} />}
    </div>
  );
}

type TableOpt = { id: number; name: string; seats: number; isActive: boolean };

/* ─────────── Consultas comunes ─────────── */

const r = s.reservations;
const rowSelect = {
  id: r.id,
  code: r.code,
  date: r.date,
  time: r.time,
  partySize: r.partySize,
  tableId: r.tableId,
  tableName: s.restaurantTables.name,
  status: r.status,
  occasion: r.occasion,
  specialRequest: r.specialRequest,
  contactName: r.contactName,
  contactPhone: r.contactPhone,
  email: sql<string | null>`coalesce(${r.contactEmail}, ${s.user.email})`,
  isGuest: sql<boolean>`${r.userId} is null`,
};

const statusCounts = (where: SQL | undefined) =>
  db
    .select({
      total: sql<number>`count(*)::int`,
      pendientes: sql<number>`count(*) filter (where ${r.status} = 'pending')::int`,
      confirmadas: sql<number>`count(*) filter (where ${r.status} = 'confirmed')::int`,
      llegaron: sql<number>`count(*) filter (where ${r.status} = 'completed')::int`,
      "no-asistieron": sql<number>`count(*) filter (where ${r.status} = 'no_show')::int`,
      canceladas: sql<number>`count(*) filter (where ${r.status} = 'cancelled')::int`,
    })
    .from(r)
    .leftJoin(s.user, eq(r.userId, s.user.id))
    .where(where);

function Segments({ counts, estado, href }: { counts: Record<string, number>; estado: Estado; href: (e: Estado) => string }) {
  return (
    <div className="mt-6 flex flex-wrap gap-2" aria-label="Filtrar por estado">
      <Segment href={href("")} active={estado === ""} label="Todas" count={counts.total} />
      {(Object.keys(ESTADOS) as (keyof typeof ESTADOS)[]).map((e) => (
        <Segment key={e} href={href(e)} active={estado === e} label={ESTADO_LABEL[e]} count={counts[e]} />
      ))}
    </div>
  );
}

type Row = Awaited<ReturnType<typeof fetchRows>>[number];
function fetchRows(where: SQL | undefined, order: SQL[], limit?: number, offset = 0) {
  const q = db
    .select(rowSelect)
    .from(r)
    .leftJoin(s.user, eq(r.userId, s.user.id))
    .leftJoin(s.restaurantTables, eq(r.tableId, s.restaurantTables.id))
    .where(where)
    .orderBy(...order);
  return limit ? q.limit(limit).offset(offset) : q;
}

function ReservationsTable({ rows, tables, showDate, empty }: { rows: Row[]; tables: TableOpt[]; showDate: boolean; empty: string }) {
  const cols = showDate ? 7 : 6;
  return (
    <TableFrame>
      <table className="w-full min-w-[48rem] text-left text-sm">
        <caption className="sr-only">Reservaciones</caption>
        <thead className={THEAD}>
          <tr>
            {showDate && <th scope="col" className={TH}>Fecha</th>}
            <th scope="col" className={TH}>Hora</th>
            <th scope="col" className={TH}>Cliente</th>
            <th scope="col" className={`${TH} text-right`}>Personas</th>
            <th scope="col" className={TH}>Mesa</th>
            <th scope="col" className={TH}>Estado</th>
            <th scope="col" className={`${TH} text-right`}>Acciones</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-cream/10">
          {rows.length === 0 && <EmptyRow colSpan={cols}>{empty}</EmptyRow>}
          {rows.map((row) => {
            const time = formatTime(row.time.slice(0, 5));
            const data: ReservationRow = {
              id: row.id,
              code: row.code,
              when: `${capitalize(formatLongDate(row.date))} · ${time}`,
              partySize: row.partySize,
              tableId: row.tableId,
              status: row.status,
              statusLabel: STATUS_TEXT[row.status],
              occasionLabel: row.occasion ? OCCASION_LABEL[row.occasion] : null,
              specialRequest: row.specialRequest,
              contactName: row.contactName,
              contactPhone: row.contactPhone,
              email: row.email,
              isGuest: row.isGuest,
            };
            const inactive = row.status === "cancelled" || row.status === "no_show";
            return (
              <tr key={row.id} className={inactive ? "text-cream/60" : ""}>
                {showDate && <td className={`${TD} whitespace-nowrap text-cream/80`}>{capitalize(shortDate(row.date))}</td>}
                <td className={`${TD} whitespace-nowrap font-display text-xl text-gold-soft`}>{time}</td>
                <td className={TD}>
                  <p className="text-base text-cream">{row.contactName}</p>
                  <p className="mt-0.5 text-xs text-muted">
                    <span className="font-sans tracking-[0.15em]">{row.code}</span>
                    {row.isGuest && " · Sin cuenta"}
                    {(row.occasion || row.specialRequest) && <span className="text-gold-soft"> · {row.occasion ? OCCASION_LABEL[row.occasion] : "Con comentarios"}</span>}
                  </p>
                </td>
                <td className={`${TD} text-right tabular-nums`}>{row.partySize}</td>
                <td className={`${TD} whitespace-nowrap text-cream/80`}>{row.tableName ?? <span className="text-muted">Sin mesa</span>}</td>
                <td className={TD}><Badge tone={STATUS_TONE[row.status]}>{STATUS_TEXT[row.status]}</Badge></td>
                <td className={TD}>
                  <ReservationRowActions
                    r={data}
                    tables={tables.filter((t) => t.isActive || t.id === row.tableId).map(({ id, name, seats }) => ({ id, name, seats }))}
                  />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </TableFrame>
  );
}

/* ─────────── Agenda del día ─────────── */

async function DayView({ sp, estado, tables }: { sp: SP; estado: Estado; tables: TableOpt[] }) {
  const fecha = one(sp.fecha);
  const today = restaurantNow().date;
  const date = isIsoDate(fecha) ? fecha : today;
  const dayHref = (params: Record<string, string>) => adminHref(BASE, { fecha: date === today ? "" : date, estado, ...params });

  const dayWhere = eq(r.date, date);
  const [rows, [counts], upcoming, blocked] = await Promise.all([
    fetchRows(estado ? and(dayWhere, eq(r.status, ESTADOS[estado])) : dayWhere, [asc(r.time), asc(r.id)]),
    statusCounts(dayWhere),
    db
      .select({ date: r.date, count: sql<number>`count(*)::int`, covers: sql<number>`sum(${r.partySize})::int` })
      .from(r)
      .where(and(gte(r.date, today), lte(r.date, addDays(today, 13)), inArray(r.status, ACTIVE_STATUSES)))
      .groupBy(r.date)
      .orderBy(asc(r.date)),
    db.select().from(s.blockedDates).where(eq(s.blockedDates.date, date)).limit(1),
  ]);
  const [{ covers }] = await db
    .select({ covers: sql<number>`coalesce(sum(${r.partySize}), 0)::int` })
    .from(r)
    .where(and(dayWhere, inArray(r.status, ACTIVE_STATUSES)));
  const activeCount = counts.pendientes + counts.confirmadas;

  return (
    <div className="mt-8">
      {/* Navegación por fecha (funciona sin JavaScript) */}
      <div className="flex flex-wrap items-end gap-3">
        <Link href={adminHref(BASE, { fecha: addDays(date, -1), estado })} className="btn-ghost !px-4 !py-2.5 text-xs" aria-label="Día anterior">←</Link>
        <form action={BASE} className="flex items-end gap-3">
          {estado && <input type="hidden" name="estado" value={estado} />}
          <div>
            <label htmlFor="fecha" className="field-label">Fecha</label>
            <input id="fecha" name="fecha" type="date" defaultValue={date} className="field-input !py-2.5" />
          </div>
          <button type="submit" className="btn-gold !px-4 !py-2.5 text-xs">Ver</button>
        </form>
        <Link href={adminHref(BASE, { fecha: addDays(date, 1), estado })} className="btn-ghost !px-4 !py-2.5 text-xs" aria-label="Día siguiente">→</Link>
        {date !== today && (
          <Link href={adminHref(BASE, { estado })} className="pb-3 text-xs uppercase tracking-[0.2em] text-muted hover:text-gold">Hoy</Link>
        )}
      </div>

      {upcoming.length > 0 && (
        <div className="mt-6">
          <p className="field-label">Próximos 14 días</p>
          <ul className="mt-2 flex flex-wrap gap-2 text-xs">
            {upcoming.map((u) => (
              <li key={u.date}>
                <Link
                  href={adminHref(BASE, { fecha: u.date === today ? "" : u.date })}
                  className={`block rounded-full border px-3 py-1.5 ${u.date === date ? "border-gold bg-gold text-ink" : "border-cream/15 text-cream/80 hover:border-gold"}`}
                >
                  {capitalize(shortDate(u.date))} · {u.count} res. · {u.covers} pers.
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-10 flex flex-wrap items-baseline justify-between gap-4">
        <h2 className="font-display text-3xl">{capitalize(formatLongDate(date))}</h2>
        <p className="font-sans text-sm tabular-nums text-muted">
          {activeCount} {activeCount === 1 ? "activa" : "activas"} · {covers} {covers === 1 ? "persona" : "personas"}
        </p>
      </div>

      {blocked[0] && (
        <p className="mt-4 rounded-xl border border-amber-400/30 bg-amber-950/30 px-4 py-3 text-sm text-amber-100">
          Fecha bloqueada para reservaciones en línea{blocked[0].reason ? `: ${blocked[0].reason}` : "."}
        </p>
      )}

      <Segments counts={counts} estado={estado} href={(e) => dayHref({ estado: e })} />
      <ReservationsTable
        rows={rows}
        tables={tables}
        showDate={false}
        empty={estado ? "No hay reservaciones con ese estado este día." : "No hay reservaciones para este día."}
      />
    </div>
  );
}

/* ─────────── Todas (búsqueda) ─────────── */

async function AllView({ sp, estado, tables }: { sp: SP; estado: Estado; tables: TableOpt[] }) {
  const q = one(sp.q).trim().slice(0, 80);
  const desde = isIsoDate(one(sp.desde)) ? one(sp.desde) : "";
  const hasta = isIsoDate(one(sp.hasta)) ? one(sp.hasta) : "";
  const page = Math.max(1, Number(one(sp.pagina)) || 1);

  const base: SQL[] = [];
  if (q) {
    const like = `%${q.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;
    base.push(or(ilike(r.contactName, like), ilike(r.code, like), ilike(r.contactPhone, like), ilike(r.contactEmail, like), ilike(s.user.email, like))!);
  }
  if (desde) base.push(gte(r.date, desde));
  if (hasta) base.push(lte(r.date, hasta));
  const baseWhere = base.length ? and(...base) : undefined;
  const where = estado ? and(...base, eq(r.status, ESTADOS[estado])) : baseWhere;

  const [rows, [counts]] = await Promise.all([
    fetchRows(where, [desc(r.date), asc(r.time), asc(r.id)], PAGE_SIZE, (page - 1) * PAGE_SIZE),
    statusCounts(baseWhere),
  ]);
  const total = estado ? counts[estado] : counts.total;
  const keep = { vista: "todas", q, desde, hasta, estado };
  const href = (params: Record<string, string>) => adminHref(BASE, { ...keep, ...params });
  const filtered = q !== "" || desde !== "" || hasta !== "";

  return (
    <div className="mt-8">
      <FilterForm
        action={BASE}
        q={q}
        placeholder="Nombre, código, teléfono o correo"
        hidden={{ vista: "todas", estado }}
        dates={[
          { name: "desde", label: "Desde", value: desde },
          { name: "hasta", label: "Hasta", value: hasta },
        ]}
      />
      <Segments counts={counts} estado={estado} href={(e) => href({ estado: e, pagina: "" })} />
      {filtered && (
        <p className="mt-4 text-sm text-muted">
          <Link href={adminHref(BASE, { vista: "todas", estado })} className="text-link">Quitar filtros</Link>
        </p>
      )}
      <ReservationsTable
        rows={rows}
        tables={tables}
        showDate
        empty={filtered || estado ? "No encontramos reservaciones con esos filtros." : "Todavía no hay reservaciones."}
      />
      <Pagination page={page} pageSize={PAGE_SIZE} total={total} hrefFor={(n) => href({ pagina: n > 1 ? String(n) : "" })} />
    </div>
  );
}
