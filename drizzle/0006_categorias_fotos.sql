CREATE TYPE "public"."photo_category" AS ENUM('ambiente', 'platillos', 'bebidas', 'clientes');--> statement-breakpoint
ALTER TABLE "gallery_images" ADD COLUMN "category" "photo_category" DEFAULT 'ambiente' NOT NULL;--> statement-breakpoint
-- Las fotos que ya estaban asignadas a un platillo pasan a "platillos" (o "bebidas" si el platillo es de la sección de bebidas).
UPDATE "gallery_images" g SET "category" = CASE WHEN c."section" = 'drinks' THEN 'bebidas'::photo_category ELSE 'platillos'::photo_category END
FROM "menu_items" m JOIN "menu_categories" c ON c."id" = m."category_id"
WHERE m."image_public_id" = g."public_id";
