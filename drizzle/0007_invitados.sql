ALTER TABLE "reservations" ALTER COLUMN "user_id" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "reservations" ADD COLUMN "contact_email" varchar(160);--> statement-breakpoint
-- Copia el correo de las reservaciones existentes (hechas con cuenta)
UPDATE "reservations" r SET "contact_email" = u."email" FROM "user" u WHERE r."user_id" = u."id" AND r."contact_email" IS NULL;
--> statement-breakpoint
-- Correcciones de texto de la auditoría (solo si siguen con el texto original)
UPDATE "highlights" SET "title" = 'Coctelería de autor' WHERE "title" = 'Mixología de autor';--> statement-breakpoint
UPDATE "menu_items" SET "name" = 'Not a Milkshake' WHERE "name" = 'Not A Milkshake';--> statement-breakpoint
UPDATE "restaurant_info" SET "description" = replace("description", 'mixología de autor', 'coctelería de autor');--> statement-breakpoint
UPDATE "restaurant_info" SET "price_range" = 'desde $500 MXN' WHERE "price_range" = '$500 MXN o más por persona';--> statement-breakpoint
UPDATE "restaurant_info" SET "reservation_policy" = 'Con reservación, guardamos tu mesa 10 minutos. Si vas a llegar más tarde, llámanos.' WHERE "reservation_policy" LIKE 'Tolerancia de 10 minutos.%';
