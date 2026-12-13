import type { PhotoCategory } from "@/db/schema";

/** Tipos de foto. "El ambiente" (inicio) muestra solo los que tienen inGallery. */
export const PHOTO_CATEGORIES: { value: PhotoCategory; label: string; inGallery: boolean }[] = [
  { value: "ambiente", label: "Ambiente", inGallery: true },
  { value: "clientes", label: "Clientes", inGallery: true },
  { value: "platillos", label: "Platillos", inGallery: false },
  { value: "bebidas", label: "Bebidas", inGallery: false },
];

export const PHOTO_CATEGORY_LABEL = Object.fromEntries(PHOTO_CATEGORIES.map((c) => [c.value, c.label])) as Record<
  PhotoCategory,
  string
>;

export function isPhotoCategory(value: unknown): value is PhotoCategory {
  return PHOTO_CATEGORIES.some((c) => c.value === value);
}
