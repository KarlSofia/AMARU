"use server";

import { asc, eq, isNull, sql } from "drizzle-orm";
import { updateTag } from "next/cache";
import { z } from "zod";
import { db } from "@/db";
import * as s from "@/db/schema";
import { CLOUDINARY_FOLDER, cloudinary } from "@/lib/cloudinary";
import { getAdminSession } from "@/lib/session";

type Result = { ok: true } | { ok: false; message: string };
const DENIED: Result = { ok: false, message: "Solo administradores." };

function refreshPublicPages() {
  updateTag("gallery");
  updateTag("info");
  updateTag("menu");
}

const category = z.enum(s.photoCategory.enumValues);

const uploadSchema = z.object({
  publicId: z.string().startsWith(`${CLOUDINARY_FOLDER}/`).max(255),
  width: z.number().int().positive().optional(),
  height: z.number().int().positive().optional(),
  category: category.default("ambiente"),
  /** Si la foto se sube desde un platillo, se asigna y se muestra de una vez. */
  menuItemId: z.number().int().positive().optional(),
});

/** Registra en la BD una imagen recién subida. Entra oculta, salvo que se suba desde un platillo. */
export async function addGalleryImageAction(input: z.input<typeof uploadSchema>): Promise<Result> {
  if (!(await getAdminSession())) return DENIED;
  const parsed = uploadSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: "Imagen inválida." };
  const { menuItemId, ...data } = parsed.data;

  let alt = "Fotografía de Amaru";
  if (menuItemId) {
    const [dish] = await db.select({ name: s.menuItems.name }).from(s.menuItems).where(eq(s.menuItems.id, menuItemId)).limit(1);
    if (!dish) return { ok: false, message: "Ese platillo ya no existe." };
    alt = dish.name;
  }

  const [{ next }] = await db
    .select({ next: sql<number>`coalesce(max(${s.galleryImages.sortOrder}), -1)::int + 1` })
    .from(s.galleryImages);
  await db
    .insert(s.galleryImages)
    .values({ ...data, alt, isPermissionCleared: Boolean(menuItemId), sortOrder: next })
    .onConflictDoNothing();
  if (menuItemId) {
    await db.update(s.menuItems).set({ imagePublicId: data.publicId }).where(eq(s.menuItems.id, menuItemId));
  }
  refreshPublicPages();
  return { ok: true };
}

/** Pone (o quita, con null) la foto de un platillo usando una foto de la biblioteca. */
export async function setMenuItemPhotoAction(menuItemId: number, galleryImageId: number | null): Promise<Result> {
  if (!(await getAdminSession())) return DENIED;
  let publicId: string | null = null;
  if (galleryImageId !== null) {
    const [img] = await db.select().from(s.galleryImages).where(eq(s.galleryImages.id, galleryImageId)).limit(1);
    if (!img || img.archivedAt) return { ok: false, message: "Esa foto ya no existe." };
    publicId = img.publicId;
    // Elegirla para un platillo la hace visible y la cuenta como foto de comida/bebida.
    await db
      .update(s.galleryImages)
      .set({ isPermissionCleared: true, category: img.category === "bebidas" ? "bebidas" : "platillos" })
      .where(eq(s.galleryImages.id, img.id));
  }
  await db.update(s.menuItems).set({ imagePublicId: publicId }).where(eq(s.menuItems.id, menuItemId));
  refreshPublicPages();
  return { ok: true };
}

const updateSchema = z.object({
  alt: z.string().trim().min(3, "Describe la foto (mínimo 3 letras).").max(200),
  credit: z.string().trim().max(120).optional(),
  isPermissionCleared: z.boolean(),
  category,
  menuItemId: z.number().int().positive().nullable().optional(),
});

export async function updateGalleryImageAction(id: number, input: z.input<typeof updateSchema>): Promise<Result> {
  if (!(await getAdminSession())) return DENIED;
  const parsed = updateSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "Datos inválidos." };
  const { menuItemId, ...data } = parsed.data;

  const [img] = await db
    .update(s.galleryImages)
    .set({ ...data, credit: data.credit || null })
    .where(eq(s.galleryImages.id, id))
    .returning();
  if (!img) return { ok: false, message: "No existe esa imagen." };

  // Sin permiso, la foto no puede aparecer en ningún lado del sitio.
  if (!img.isPermissionCleared) await unlinkEverywhere(img.publicId);

  // Asignar (o quitar) la foto a un platillo. Fotos de ambiente o clientes no van en platillos.
  const isDishPhoto = data.category === "platillos" || data.category === "bebidas";
  const dishId = isDishPhoto ? menuItemId : null;
  if (dishId !== undefined) {
    await db.update(s.menuItems).set({ imagePublicId: null }).where(eq(s.menuItems.imagePublicId, img.publicId));
    if (dishId !== null) {
      if (!img.isPermissionCleared) return { ok: false, message: "Primero marca la foto como visible en el sitio." };
      await db.update(s.menuItems).set({ imagePublicId: img.publicId }).where(eq(s.menuItems.id, dishId));
    }
  }

  refreshPublicPages();
  return { ok: true };
}

/** Usa una foto como portada (o quita la portada con id = null). */
export async function setHeroImageAction(id: number | null): Promise<Result> {
  if (!(await getAdminSession())) return DENIED;
  let publicId: string | null = null;
  if (id !== null) {
    const [img] = await db.select().from(s.galleryImages).where(eq(s.galleryImages.id, id)).limit(1);
    if (!img || img.archivedAt) return { ok: false, message: "No existe esa imagen." };
    if (!img.isPermissionCleared) return { ok: false, message: "Primero marca la foto como visible en el sitio." };
    publicId = img.publicId;
  }
  await db.update(s.restaurantInfo).set({ heroImageId: publicId });
  refreshPublicPages();
  return { ok: true };
}

/**
 * Archiva (o restaura) una foto. Archivada deja de verse en el sitio y en la biblioteca;
 * si era la portada o la foto de un platillo, se quita de ahí.
 */
export async function archiveGalleryImageAction(id: number, archive: boolean): Promise<Result> {
  if (!(await getAdminSession())) return DENIED;
  const [img] = await db
    .update(s.galleryImages)
    .set({ archivedAt: archive ? new Date() : null })
    .where(eq(s.galleryImages.id, id))
    .returning();
  if (!img) return { ok: false, message: "No existe esa imagen." };
  if (archive) await unlinkEverywhere(img.publicId);
  refreshPublicPages();
  return { ok: true };
}

/** Borra la foto para siempre (también el archivo). Solo desde Archivadas. */
export async function deleteGalleryImageAction(id: number): Promise<Result> {
  if (!(await getAdminSession())) return DENIED;
  const [img] = await db.select().from(s.galleryImages).where(eq(s.galleryImages.id, id)).limit(1);
  if (!img) return { ok: true };
  if (!img.archivedAt) return { ok: false, message: "Primero archiva la foto." };

  try {
    await cloudinary.uploader.destroy(img.publicId, { invalidate: true });
  } catch {
    return { ok: false, message: "No se pudo borrar en Cloudinary. Intenta de nuevo." };
  }
  await unlinkEverywhere(img.publicId);
  await db.delete(s.galleryImages).where(eq(s.galleryImages.id, id));
  refreshPublicPages();
  return { ok: true };
}

/** Mueve una foto una posición antes (-1) o después (+1) entre las fotos de su mismo tipo. */
export async function moveGalleryImageAction(id: number, direction: -1 | 1): Promise<Result> {
  if (!(await getAdminSession())) return DENIED;
  const [img] = await db.select().from(s.galleryImages).where(eq(s.galleryImages.id, id)).limit(1);
  if (!img) return { ok: true };
  const all = await db
    .select()
    .from(s.galleryImages)
    .where(isNull(s.galleryImages.archivedAt))
    .orderBy(asc(s.galleryImages.sortOrder), asc(s.galleryImages.id));
  // Renumeramos todo 0..n para que no haya empates, y luego intercambiamos con la vecina del mismo tipo.
  const order = all.map((g) => g.id);
  const same = all.filter((g) => g.category === img.category).map((g) => g.id);
  const i = same.indexOf(id);
  const neighbor = same[i + direction];
  if (neighbor === undefined) return { ok: true };
  const a = order.indexOf(id);
  const b = order.indexOf(neighbor);
  [order[a], order[b]] = [order[b], order[a]];
  for (const [index, gid] of order.entries()) {
    if (all.find((g) => g.id === gid)!.sortOrder !== index) {
      await db.update(s.galleryImages).set({ sortOrder: index }).where(eq(s.galleryImages.id, gid));
    }
  }
  refreshPublicPages();
  return { ok: true };
}

async function unlinkEverywhere(publicId: string) {
  await db.update(s.restaurantInfo).set({ heroImageId: null }).where(eq(s.restaurantInfo.heroImageId, publicId));
  await db.update(s.menuItems).set({ imagePublicId: null }).where(eq(s.menuItems.imagePublicId, publicId));
}
