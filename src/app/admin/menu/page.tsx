import { and, asc, eq, ilike, inArray, isNotNull, isNull, or, type SQL, sql } from "drizzle-orm";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import {
  CategoryRowActions,
  ItemRowActions,
  MenuFilters,
  NewCategoryButton,
  NewItemButton,
} from "@/components/admin/menu-admin";
import { Pagination } from "@/components/admin/pagination";
import { CloudImage } from "@/components/media/cloud-image";
import { db } from "@/db";
import * as s from "@/db/schema";
import { isCloudinaryConfigured } from "@/lib/cloudinary";
import { requireAdmin } from "@/lib/session";

export const metadata: Metadata = { title: "Menú · Administración" };

const PAGE_SIZE = 10;
const PRICE = new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN", maximumFractionDigits: 0 });
const ESTADOS = ["visibles", "ocultos", "archivados"] as const;
type Estado = (typeof ESTADOS)[number] | "";

type Params = { vista?: string; q?: string; cat?: string; estado?: string; pagina?: string };

/** Arma /admin/menu?… sin parámetros vacíos. */
function menuHref(params: Params) {
  const qs = new URLSearchParams(Object.entries(params).filter(([, v]) => v) as [string, string][]).toString();
  return qs ? `/admin/menu?${qs}` : "/admin/menu";
}

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

export default function AdminMenuPage({ searchParams }: PageProps<"/admin/menu">) {
  return (
    <div className="mx-auto max-w-6xl px-6 py-20">
      <Link href="/admin" className="text-xs uppercase tracking-[0.25em] text-muted hover:text-gold">← Panel</Link>
      <h1 className="mt-4 font-display text-5xl">Menú</h1>
      <p className="mt-4 max-w-2xl text-sm text-cream/70">
        Los cambios se ven en el sitio al momento. Lo que archives deja de mostrarse, pero no se borra: lo puedes restaurar
        cuando quieras.
      </p>
      <Suspense fallback={<p className="mt-10 text-muted">Cargando…</p>}>
        <MenuAdmin searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function MenuAdmin({ searchParams }: { searchParams: PageProps<"/admin/menu">["searchParams"] }) {
  await requireAdmin();
  const sp = await searchParams;
  const vista = one(sp.vista) === "categorias" ? "categorias" : "platillos";

  const tab = (key: "platillos" | "categorias", label: string) => (
    <Link
      href={key === "platillos" ? "/admin/menu" : "/admin/menu?vista=categorias"}
      aria-current={vista === key ? "page" : undefined}
      className={`border-b-2 px-1 pb-3 text-sm uppercase tracking-[0.2em] transition ${
        vista === key ? "border-gold text-gold" : "border-transparent text-muted hover:text-cream"
      }`}
    >
      {label}
    </Link>
  );

  return (
    <div className="mt-10">
      <nav aria-label="Secciones del menú" className="flex gap-8 border-b border-cream/10">
        {tab("platillos", "Platillos")}
        {tab("categorias", "Categorías")}
      </nav>
      {vista === "platillos" ? <ItemsView sp={sp} /> : <CategoriesView archived={one(sp.estado) === "archivadas"} />}
    </div>
  );
}

/* ─────────── Platillos ─────────── */

async function ItemsView({ sp }: { sp: Record<string, string | string[] | undefined> }) {
  const q = one(sp.q).trim().slice(0, 80);
  const catId = Number(one(sp.cat)) || 0;
  const estado = (ESTADOS as readonly string[]).includes(one(sp.estado)) ? (one(sp.estado) as Estado) : "";
  const page = Math.max(1, Number(one(sp.pagina)) || 1);

  // Filtros comunes (búsqueda y categoría); el estado se agrega aparte para poder contar cada uno.
  const base: SQL[] = [];
  if (q) {
    const like = `%${q.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;
    base.push(or(ilike(s.menuItems.name, like), ilike(s.menuItems.description, like))!);
  }
  if (catId) base.push(eq(s.menuItems.categoryId, catId));

  const byEstado: Record<Estado, SQL> = {
    "": isNull(s.menuItems.archivedAt),
    visibles: and(isNull(s.menuItems.archivedAt), eq(s.menuItems.isAvailable, true))!,
    ocultos: and(isNull(s.menuItems.archivedAt), eq(s.menuItems.isAvailable, false))!,
    archivados: isNotNull(s.menuItems.archivedAt),
  };
  const where = and(...base, byEstado[estado]);

  const [categories, [counts], rows, photos] = await Promise.all([
    db.select().from(s.menuCategories).orderBy(asc(s.menuCategories.sortOrder), asc(s.menuCategories.id)),
    db
      .select({
        todos: sql<number>`count(*) filter (where ${s.menuItems.archivedAt} is null)::int`,
        visibles: sql<number>`count(*) filter (where ${s.menuItems.archivedAt} is null and ${s.menuItems.isAvailable})::int`,
        ocultos: sql<number>`count(*) filter (where ${s.menuItems.archivedAt} is null and not ${s.menuItems.isAvailable})::int`,
        archivados: sql<number>`count(*) filter (where ${s.menuItems.archivedAt} is not null)::int`,
      })
      .from(s.menuItems)
      .where(base.length ? and(...base) : undefined),
    db
      .select({ item: s.menuItems, catName: s.menuCategories.name, section: s.menuCategories.section, catArchived: s.menuCategories.archivedAt })
      .from(s.menuItems)
      .innerJoin(s.menuCategories, eq(s.menuItems.categoryId, s.menuCategories.id))
      .where(where)
      .orderBy(asc(s.menuCategories.sortOrder), asc(s.menuItems.sortOrder), asc(s.menuItems.id))
      .limit(PAGE_SIZE)
      .offset((page - 1) * PAGE_SIZE),
    db
      .select({ id: s.galleryImages.id, publicId: s.galleryImages.publicId, alt: s.galleryImages.alt, category: s.galleryImages.category })
      .from(s.galleryImages)
      .where(and(inArray(s.galleryImages.category, ["platillos", "bebidas"]), isNull(s.galleryImages.archivedAt)))
      .orderBy(asc(s.galleryImages.sortOrder)),
  ]);

  const total = estado === "" ? counts.todos : counts[estado];
  const activeCategories = categories.filter((c) => !c.archivedAt).map((c) => ({ id: c.id, name: c.name }));
  const cloud = isCloudinaryConfigured()
    ? { cloudName: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME!, apiKey: process.env.CLOUDINARY_API_KEY! }
    : null;
  // Las flechas para ordenar solo tienen sentido viendo una categoría completa, sin búsqueda.
  const canMove = !!catId && !q && estado === "";
  const keep = { q, cat: catId ? String(catId) : "", estado };

  const segment = (value: Estado, label: string, count: number) => (
    <Link
      key={value || "todos"}
      href={menuHref({ ...keep, estado: value })}
      aria-current={estado === value ? "true" : undefined}
      className={`rounded-full border px-4 py-2 text-xs uppercase tracking-[0.18em] transition ${
        estado === value ? "border-gold bg-gold/15 text-gold-soft" : "border-cream/15 text-muted hover:border-gold/60 hover:text-cream"
      }`}
    >
      {label} <span className="tabular-nums">({count})</span>
    </Link>
  );

  return (
    <div className="mt-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <MenuFilters q={q} cat={catId ? String(catId) : ""} estado={estado} categories={categories.map((c) => ({ id: c.id, name: c.archivedAt ? `${c.name} (archivada)` : c.name }))} />
        <NewItemButton categories={activeCategories} categoryId={catId || undefined} />
      </div>

      <div className="mt-6 flex flex-wrap gap-2" aria-label="Filtrar por estado">
        {segment("", "Activos", counts.todos)}
        {segment("visibles", "Visibles", counts.visibles)}
        {segment("ocultos", "Ocultos", counts.ocultos)}
        {segment("archivados", "Archivados", counts.archivados)}
      </div>

      {(q !== "" || catId > 0) && (
        <p className="mt-4 text-sm text-muted">
          <Link href={menuHref({ estado })} className="text-link">Quitar filtros</Link>
        </p>
      )}

      <div className="relative mt-6 overflow-x-auto rounded-2xl border border-cream/10">
        <table className="w-full min-w-[46rem] text-left text-sm">
          <caption className="sr-only">Platillos del menú</caption>
          <thead className="border-b border-cream/10 bg-cream/[0.03] text-xs uppercase tracking-[0.18em] text-muted">
            <tr>
              <th scope="col" className="w-20 px-4 py-3 font-normal"><span className="sr-only">Foto</span></th>
              <th scope="col" className="px-4 py-3 font-normal">Platillo</th>
              <th scope="col" className="px-4 py-3 font-normal">Categoría</th>
              <th scope="col" className="px-4 py-3 text-right font-normal">Precio</th>
              <th scope="col" className="px-4 py-3 font-normal">Estado</th>
              <th scope="col" className="px-4 py-3 text-right font-normal">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-cream/10">
            {rows.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-muted">
                  {q || catId ? "No encontramos platillos con esos filtros." : estado === "archivados" ? "No hay platillos archivados." : "Todavía no hay platillos."}
                </td>
              </tr>
            )}
            {rows.map(({ item, catName, section, catArchived }, i) => {
              const archived = !!item.archivedAt;
              const position = (page - 1) * PAGE_SIZE + i;
              return (
                <tr key={item.id} className={archived ? "text-cream/60" : ""}>
                  <td className="px-4 py-3">
                    <div className="relative h-12 w-16 overflow-hidden rounded-lg border border-cream/10">
                      <CloudImage publicId={item.imagePublicId} alt="" sizes="4rem" placeholderLabel="" />
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <p className="flex flex-wrap items-center gap-2 text-base text-cream">
                      {item.name}
                      {item.isSignature && (
                        <span className="rounded-full bg-gold/20 px-2 py-0.5 text-[0.6875rem] uppercase tracking-[0.15em] text-gold-soft">Insignia</span>
                      )}
                    </p>
                    {item.description && <p className="mt-1 line-clamp-1 max-w-md text-muted">{item.description}</p>}
                  </td>
                  <td className="px-4 py-3 text-cream/80">{catName}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-right tabular-nums text-gold-soft">
                    {item.priceMxn === null ? <span className="text-muted">En sitio</span> : PRICE.format(item.priceMxn)}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge archived={archived} categoryArchived={!!catArchived} available={item.isAvailable} />
                  </td>
                  <td className="px-4 py-3">
                    <ItemRowActions
                      item={item}
                      archived={archived}
                      categories={activeCategories}
                      photo={{
                        section,
                        cloud,
                        library: photos.filter((p) => p.category === (section === "drinks" ? "bebidas" : "platillos")),
                      }}
                      move={canMove ? { isFirst: position === 0, isLast: position === total - 1 } : null}
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <Pagination page={page} pageSize={PAGE_SIZE} total={total} hrefFor={(n) => menuHref({ ...keep, pagina: n > 1 ? String(n) : "" })} />
      {!canMove && estado === "" && (
        <p className="mt-4 text-sm text-muted">Para cambiar el orden en que aparecen, filtra por una categoría.</p>
      )}
    </div>
  );
}

function StatusBadge({ archived, categoryArchived, available }: { archived: boolean; categoryArchived: boolean; available: boolean }) {
  const [label, style] = archived
    ? ["Archivado", "border-cream/15 text-muted"]
    : categoryArchived
      ? ["Categoría archivada", "border-cream/15 text-muted"]
      : available
        ? ["Visible", "border-emerald-400/40 text-emerald-200"]
        : ["Oculto", "border-amber-400/40 text-amber-200"];
  return <span className={`inline-block whitespace-nowrap rounded-full border px-2.5 py-1 text-xs ${style}`}>{label}</span>;
}

/* ─────────── Categorías ─────────── */

async function CategoriesView({ archived }: { archived: boolean }) {
  const [categories, itemCounts] = await Promise.all([
    db.select().from(s.menuCategories).orderBy(asc(s.menuCategories.sortOrder), asc(s.menuCategories.id)),
    db
      .select({ categoryId: s.menuItems.categoryId, n: sql<number>`count(*)::int` })
      .from(s.menuItems)
      .where(isNull(s.menuItems.archivedAt))
      .groupBy(s.menuItems.categoryId),
  ]);
  const countOf = (id: number) => itemCounts.find((c) => c.categoryId === id)?.n ?? 0;
  const active = categories.filter((c) => !c.archivedAt);
  const archivedList = categories.filter((c) => c.archivedAt);
  const list = archived ? archivedList : active;

  const segment = (isArchived: boolean, label: string, count: number) => (
    <Link
      href={isArchived ? "/admin/menu?vista=categorias&estado=archivadas" : "/admin/menu?vista=categorias"}
      aria-current={archived === isArchived ? "true" : undefined}
      className={`rounded-full border px-4 py-2 text-xs uppercase tracking-[0.18em] transition ${
        archived === isArchived ? "border-gold bg-gold/15 text-gold-soft" : "border-cream/15 text-muted hover:border-gold/60 hover:text-cream"
      }`}
    >
      {label} <span className="tabular-nums">({count})</span>
    </Link>
  );

  return (
    <div className="mt-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          {segment(false, "Activas", active.length)}
          {segment(true, "Archivadas", archivedList.length)}
        </div>
        <NewCategoryButton />
      </div>
      {!archived && (
        <p className="mt-4 text-sm text-muted">El orden de esta tabla es el orden en que aparecen en el menú del sitio.</p>
      )}

      <div className="relative mt-6 overflow-x-auto rounded-2xl border border-cream/10">
        <table className="w-full min-w-[40rem] text-left text-sm">
          <caption className="sr-only">Categorías del menú</caption>
          <thead className="border-b border-cream/10 bg-cream/[0.03] text-xs uppercase tracking-[0.18em] text-muted">
            <tr>
              <th scope="col" className="px-4 py-3 font-normal">Categoría</th>
              <th scope="col" className="px-4 py-3 font-normal">Sección</th>
              <th scope="col" className="px-4 py-3 text-right font-normal">Platillos</th>
              <th scope="col" className="px-4 py-3 text-right font-normal">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-cream/10">
            {list.length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-10 text-center text-muted">
                  {archived ? "No hay categorías archivadas." : "Todavía no hay categorías."}
                </td>
              </tr>
            )}
            {list.map((c, i) => (
              <tr key={c.id} className={archived ? "text-cream/60" : ""}>
                <td className="px-4 py-3">
                  <p className="text-base text-cream">{c.name}</p>
                  {c.description && <p className="mt-1 line-clamp-1 max-w-md text-muted">{c.description}</p>}
                </td>
                <td className="px-4 py-3 text-cream/80">{c.section === "drinks" ? "Bebidas" : "Cocina"}</td>
                <td className="px-4 py-3 text-right tabular-nums">
                  <Link href={menuHref({ cat: String(c.id) })} className="text-link">
                    {countOf(c.id)}<span className="sr-only"> platillos, ver</span>
                  </Link>
                </td>
                <td className="px-4 py-3">
                  <CategoryRowActions category={c} archived={archived} isFirst={i === 0} isLast={i === list.length - 1} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
