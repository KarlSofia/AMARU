import { and, asc, eq, ilike, isNotNull, isNull, type SQL, sql } from "drizzle-orm";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { one, Segment, adminHref } from "@/components/admin/admin-ui";
import { FilterForm } from "@/components/admin/filter-form";
import { GalleryAdminItem } from "@/components/admin/gallery-admin-item";
import { ImageUploader } from "@/components/admin/image-uploader";
import { Pagination } from "@/components/admin/pagination";
import { db } from "@/db";
import * as s from "@/db/schema";
import { CLOUDINARY_FOLDER, isCloudinaryConfigured } from "@/lib/cloudinary";
import { PHOTO_CATEGORIES, PHOTO_CATEGORY_LABEL, isPhotoCategory } from "@/lib/photo-categories";
import { requireAdmin } from "@/lib/session";

export const metadata: Metadata = { title: "Imágenes · Administración" };

const PAGE_SIZE = 15;
const BASE = "/admin/imagenes";
const ESTADOS = ["visibles", "ocultas", "archivadas"] as const;
type Estado = (typeof ESTADOS)[number] | "";

export default function AdminImagesPage({ searchParams }: PageProps<"/admin/imagenes">) {
  return (
    <div className="mx-auto max-w-6xl px-6 py-20">
      <Link href="/admin" className="text-xs uppercase tracking-[0.25em] text-muted hover:text-gold">← Panel</Link>
      <h1 className="mt-4 font-display text-5xl">Imágenes</h1>
      <p className="mt-4 max-w-2xl text-sm text-cream/70">
        Las fotos nuevas llegan ocultas: márcalas como <strong>Visible</strong> cuando estén listas. En &ldquo;El
        ambiente&rdquo; del inicio solo aparecen las de Ambiente y Clientes. Lo que archives deja de mostrarse y lo puedes
        restaurar.
      </p>
      <Suspense fallback={<p className="mt-10 text-muted">Cargando…</p>}>
        <AdminImages searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function AdminImages({ searchParams }: Pick<PageProps<"/admin/imagenes">, "searchParams">) {
  await requireAdmin();
  if (!isCloudinaryConfigured()) {
    return (
      <p className="mt-10 rounded-2xl border border-red-400/30 p-6 text-sm text-red-200">
        Las fotos todavía no se pueden subir: falta terminar la configuración del servicio de imágenes.
      </p>
    );
  }
  const sp = await searchParams;
  const q = one(sp.q).trim().slice(0, 80);
  const tipoRaw = one(sp.tipo);
  const tipo = isPhotoCategory(tipoRaw) ? tipoRaw : null;
  const estadoRaw = one(sp.estado);
  const estado: Estado = (ESTADOS as readonly string[]).includes(estadoRaw) ? (estadoRaw as Estado) : "";
  const page = Math.max(1, Number(one(sp.pagina)) || 1);

  const g = s.galleryImages;
  const base: SQL[] = [];
  if (q) base.push(ilike(g.alt, `%${q.replace(/[\\%_]/g, (c) => `\\${c}`)}%`));
  if (tipo) base.push(eq(g.category, tipo));
  const byEstado: Record<Estado, SQL> = {
    "": isNull(g.archivedAt),
    visibles: and(isNull(g.archivedAt), eq(g.isPermissionCleared, true))!,
    ocultas: and(isNull(g.archivedAt), eq(g.isPermissionCleared, false))!,
    archivadas: isNotNull(g.archivedAt),
  };

  const [[counts], images, info, menu] = await Promise.all([
    db
      .select({
        todas: sql<number>`count(*) filter (where ${g.archivedAt} is null)::int`,
        visibles: sql<number>`count(*) filter (where ${g.archivedAt} is null and ${g.isPermissionCleared})::int`,
        ocultas: sql<number>`count(*) filter (where ${g.archivedAt} is null and not ${g.isPermissionCleared})::int`,
        archivadas: sql<number>`count(*) filter (where ${g.archivedAt} is not null)::int`,
      })
      .from(g)
      .where(base.length ? and(...base) : undefined),
    db
      .select()
      .from(g)
      .where(and(...base, byEstado[estado]))
      .orderBy(asc(g.sortOrder), asc(g.id))
      .limit(PAGE_SIZE)
      .offset((page - 1) * PAGE_SIZE),
    db.select({ heroImageId: s.restaurantInfo.heroImageId }).from(s.restaurantInfo).limit(1),
    db
      .select({ id: s.menuItems.id, name: s.menuItems.name, category: s.menuCategories.name, imagePublicId: s.menuItems.imagePublicId })
      .from(s.menuItems)
      .innerJoin(s.menuCategories, eq(s.menuItems.categoryId, s.menuCategories.id))
      .where(isNull(s.menuItems.archivedAt))
      .orderBy(asc(s.menuCategories.sortOrder), asc(s.menuItems.sortOrder)),
  ]);

  const total = estado === "" ? counts.todas : counts[estado];
  const heroId = info[0]?.heroImageId ?? null;
  const menuOptions = menu.map((m) => ({ id: m.id, label: `${m.category} · ${m.name}` }));
  // Las flechas para ordenar solo tienen sentido viendo un tipo completo, sin búsqueda.
  const canMove = !!tipo && !q && estado === "";
  const keep = { q, tipo: tipo ?? "", estado };
  const href = (params: Record<string, string>) => adminHref(BASE, { ...keep, ...params });
  const uploadCategory = tipo ?? "ambiente";

  return (
    <div className="mt-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <FilterForm
          action={BASE}
          q={q}
          placeholder="Descripción de la foto"
          hidden={{ estado }}
          selects={[
            {
              name: "tipo",
              label: "Tipo",
              value: tipo ?? "",
              options: [{ value: "", label: "Todos" }, ...PHOTO_CATEGORIES.map((c) => ({ value: c.value, label: c.label }))],
            },
          ]}
        />
        <ImageUploader
          cloudName={process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME!}
          apiKey={process.env.CLOUDINARY_API_KEY!}
          folder={`${CLOUDINARY_FOLDER}/${uploadCategory}`}
          category={uploadCategory}
          label={`Subir fotos de ${PHOTO_CATEGORY_LABEL[uploadCategory].toLowerCase()}`}
          className="btn-gold !px-5 !py-3 text-xs"
        />
      </div>

      <div className="mt-6 flex flex-wrap gap-2" aria-label="Filtrar por estado">
        <Segment href={href({ estado: "" })} active={estado === ""} label="Todas" count={counts.todas} />
        <Segment href={href({ estado: "visibles" })} active={estado === "visibles"} label="Visibles" count={counts.visibles} />
        <Segment href={href({ estado: "ocultas" })} active={estado === "ocultas"} label="Ocultas" count={counts.ocultas} />
        <Segment href={href({ estado: "archivadas" })} active={estado === "archivadas"} label="Archivadas" count={counts.archivadas} />
      </div>
      {(q !== "" || tipo !== null) && (
        <p className="mt-4 text-sm text-muted">
          <Link href={adminHref(BASE, { estado })} className="text-link">Quitar filtros</Link>
        </p>
      )}

      {images.length === 0 ? (
        <p className="mt-10 rounded-2xl border border-cream/10 px-4 py-10 text-center text-sm text-muted">
          {q || tipo ? "No encontramos fotos con esos filtros." : estado === "archivadas" ? "No hay fotos archivadas." : "Todavía no hay fotos aquí."}
        </p>
      ) : (
        <ul className="mt-6 grid grid-cols-2 items-stretch gap-4 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {images.map((img, i) => {
            const dish = menu.find((m) => m.imagePublicId === img.publicId);
            const position = (page - 1) * PAGE_SIZE + i;
            return (
              <GalleryAdminItem
                key={img.id}
                item={img}
                archived={!!img.archivedAt}
                isHero={img.publicId === heroId}
                menuItemId={dish?.id ?? null}
                menuItemName={dish?.name ?? null}
                menuOptions={menuOptions}
                move={canMove ? { isFirst: position === 0, isLast: position === total - 1 } : null}
              />
            );
          })}
        </ul>
      )}
      <Pagination page={page} pageSize={PAGE_SIZE} total={total} hrefFor={(n) => href({ pagina: n > 1 ? String(n) : "" })} />
      {!canMove && estado === "" && total > 1 && (
        <p className="mt-4 text-sm text-muted">Para cambiar el orden en que aparecen, filtra por un tipo.</p>
      )}
    </div>
  );
}
