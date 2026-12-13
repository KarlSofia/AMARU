import { asc, eq } from "drizzle-orm";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { GalleryAdminItem } from "@/components/admin/gallery-admin-item";
import { ImageUploader } from "@/components/admin/image-uploader";
import { db } from "@/db";
import * as s from "@/db/schema";
import { CLOUDINARY_FOLDER, isCloudinaryConfigured } from "@/lib/cloudinary";
import { PHOTO_CATEGORIES, PHOTO_CATEGORY_LABEL, isPhotoCategory } from "@/lib/photo-categories";
import { requireAdmin } from "@/lib/session";

const PER_PAGE = 15;

export const metadata: Metadata = { title: "Imágenes · Administración" };

export default function AdminImagesPage({ searchParams }: PageProps<"/admin/imagenes">) {
  return (
    <div className="mx-auto max-w-6xl px-6 py-20">
      <Link href="/admin" className="text-xs uppercase tracking-[0.25em] text-muted hover:text-gold">← Panel</Link>
      <h1 className="mt-4 font-display text-5xl">Imágenes</h1>
      <p className="mt-4 max-w-2xl text-sm text-cream/70">
        Las fotos nuevas llegan ocultas: márcalas como <strong>Visible</strong> cuando estén listas. En &ldquo;El
        ambiente&rdquo; del inicio solo aparecen las de Ambiente y Clientes.
      </p>
      <Suspense fallback={<p className="mt-10 text-muted">Cargando…</p>}>
        <AdminImages searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function AdminImages({ searchParams }: Pick<PageProps<"/admin/imagenes">, "searchParams">) {
  await requireAdmin();
  const { tipo, pagina } = await searchParams;
  const filter = isPhotoCategory(tipo) ? tipo : null;
  if (!isCloudinaryConfigured()) {
    return (
      <p className="mt-10 rounded-2xl border border-red-400/30 p-6 text-sm text-red-200">
        Falta configurar Cloudinary: agrega NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY y CLOUDINARY_API_SECRET
        en tu .env y reinicia el servidor.
      </p>
    );
  }

  const [images, info, menu] = await Promise.all([
    db.select().from(s.galleryImages).orderBy(asc(s.galleryImages.sortOrder), asc(s.galleryImages.id)),
    db.select({ heroImageId: s.restaurantInfo.heroImageId }).from(s.restaurantInfo).limit(1),
    db
      .select({ id: s.menuItems.id, name: s.menuItems.name, category: s.menuCategories.name, imagePublicId: s.menuItems.imagePublicId })
      .from(s.menuItems)
      .innerJoin(s.menuCategories, eq(s.menuItems.categoryId, s.menuCategories.id))
      .orderBy(asc(s.menuCategories.sortOrder), asc(s.menuItems.sortOrder)),
  ]);
  const heroId = info[0]?.heroImageId ?? null;
  const filtered = filter ? images.filter((img) => img.category === filter) : images;
  const pages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const page = Math.min(pages, Math.max(1, Number(pagina) || 1));
  const shown = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  const pageHref = (n: number) => `/admin/imagenes?${new URLSearchParams({ ...(filter ? { tipo: filter } : {}), ...(n > 1 ? { pagina: String(n) } : {}) })}`;
  const count = (c: string) => images.filter((img) => img.category === c).length;
  const menuOptions = menu.map((m) => ({ id: m.id, label: `${m.category} · ${m.name}` }));

  return (
    <div className="mt-10">
      {/* Filtros por tipo (funcionan sin JavaScript) */}
      <nav aria-label="Tipo de foto" className="flex flex-wrap gap-2 text-xs uppercase tracking-[0.2em]">
        {[{ value: null, label: "Todas", n: images.length }, ...PHOTO_CATEGORIES.map((c) => ({ ...c, n: count(c.value) }))].map((c) => (
          <Link
            key={c.label}
            href={c.value ? `/admin/imagenes?tipo=${c.value}` : "/admin/imagenes"}
            aria-current={filter === c.value ? "page" : undefined}
            className={`rounded-full border px-4 py-2 ${filter === c.value ? "border-gold bg-gold text-ink" : "border-cream/15 text-cream/80 hover:border-gold"}`}
          >
            {c.label} · {c.n}
          </Link>
        ))}
      </nav>
      <div className="mt-6">
        <ImageUploader
          cloudName={process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME!}
          apiKey={process.env.CLOUDINARY_API_KEY!}
          folder={`${CLOUDINARY_FOLDER}/${filter ?? "ambiente"}`}
          category={filter ?? "ambiente"}
          label={`Subir fotos de ${PHOTO_CATEGORY_LABEL[filter ?? "ambiente"].toLowerCase()}`}
        />
      </div>
      {shown.length === 0 ? (
        <p className="mt-10 text-sm text-muted">Todavía no hay fotos aquí.</p>
      ) : (
        <>
        <ul className="mt-10 grid grid-cols-2 items-start gap-4 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {shown.map((img) => (
            <GalleryAdminItem
              key={img.id}
              item={img}
              isHero={img.publicId === heroId}
              menuItemId={menu.find((m) => m.imagePublicId === img.publicId)?.id ?? null}
              menuOptions={menuOptions}
              isFirst={images.filter((g) => g.category === img.category)[0]?.id === img.id}
              isLast={images.filter((g) => g.category === img.category).at(-1)?.id === img.id}
            />
          ))}
        </ul>
        {pages > 1 && (
          <nav aria-label="Páginas" className="mt-10 flex flex-wrap items-center justify-center gap-2 text-sm">
            {page > 1 && <Link href={pageHref(page - 1)} className="rounded-full border border-cream/15 px-4 py-2 hover:border-gold">← Anterior</Link>}
            {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
              <Link
                key={n}
                href={pageHref(n)}
                aria-current={n === page ? "page" : undefined}
                className={`flex h-10 w-10 items-center justify-center rounded-full border ${n === page ? "border-gold bg-gold text-ink" : "border-cream/15 hover:border-gold"}`}
              >
                {n}
              </Link>
            ))}
            {page < pages && <Link href={pageHref(page + 1)} className="rounded-full border border-cream/15 px-4 py-2 hover:border-gold">Siguiente →</Link>}
          </nav>
        )}
        </>
      )}
    </div>
  );
}
