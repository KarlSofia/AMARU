-- Datos de EJEMPLO para el portafolio (confirmar con el restaurante).
-- Solo cambian lo que sigue igual que antes: no pisan lo que ya se editó en el panel.

UPDATE "menu_items" SET "description" = 'Atún aleta amarilla, aguacate, ajonjolí y aderezo de soya con cítricos.', "price_mxn" = 345 WHERE "name" = 'Tartar de atún' AND coalesce("description", '') = '' AND "price_mxn" IS NULL;--> statement-breakpoint
UPDATE "menu_items" SET "description" = 'Diezmillo sellado en aguachile de chiles toreados, pepino y cebolla morada.', "price_mxn" = 320 WHERE "name" = 'Aguachile de diezmillo' AND coalesce("description", '') = '' AND "price_mxn" IS NULL;--> statement-breakpoint
UPDATE "menu_items" SET "description" = 'Elote tierno con mayonesa de chipotle, queso cotija y chile piquín.', "price_mxn" = 185 WHERE "name" = 'Elotitos callejeros' AND coalesce("description", '') = '' AND "price_mxn" IS NULL;--> statement-breakpoint
UPDATE "menu_items" SET "description" = 'Corazones de alcachofa, arúgula, parmesano y vinagreta de limón amarillo.', "price_mxn" = 245 WHERE "name" = 'Ensalada de alcachofa' AND coalesce("description", '') = '' AND "price_mxn" IS NULL;--> statement-breakpoint
UPDATE "menu_items" SET "description" = 'Rib eye de 400 g cocinado sobre brasa y ceniza, con sal de grano y chimichurri.', "price_mxn" = 890 WHERE "name" = 'Rib eye a la ceniza' AND coalesce("description", '') = '' AND "price_mxn" IS NULL;--> statement-breakpoint
UPDATE "menu_items" SET "description" = 'Rib eye de 400 g con chicharrón de rib eye crujiente y salsa de la casa.', "price_mxn" = 950 WHERE "name" = 'Rib eye Amaru con chicharrón' AND coalesce("description", '') = '' AND "price_mxn" IS NULL;--> statement-breakpoint
UPDATE "menu_items" SET "description" = 'Carrilleras cocinadas a fuego lento con puré de papa ahumado.', "price_mxn" = 420 WHERE "name" = 'Carrilleras de rib eye' AND coalesce("description", '') = '' AND "price_mxn" IS NULL;--> statement-breakpoint
UPDATE "menu_items" SET "description" = 'Filete de res sobre tostada de maíz con aguacate y salsa macha.', "price_mxn" = 395 WHERE "name" = 'Cachetada de filete' AND coalesce("description", '') = '' AND "price_mxn" IS NULL;--> statement-breakpoint
UPDATE "menu_items" SET "description" = 'Salmón a la parrilla con risotto de limón y espárragos.', "price_mxn" = 465 WHERE "name" = 'Salmón' AND coalesce("description", '') = '' AND "price_mxn" IS NULL;--> statement-breakpoint
UPDATE "menu_items" SET "description" = 'Pastel tibio de chocolate semiamargo con helado de vainilla.', "price_mxn" = 195 WHERE "name" = 'Pastel de chocolate' AND coalesce("description", '') = '' AND "price_mxn" IS NULL;--> statement-breakpoint
UPDATE "menu_items" SET "description" = 'Postre helado de vainilla y caramelo servido como malteada. Sin alcohol.', "price_mxn" = 210 WHERE "name" = 'Not a Milkshake' AND coalesce("description", '') = '' AND "price_mxn" IS NULL;--> statement-breakpoint
UPDATE "menu_items" SET "description" = 'Mezcal joven, limón, jarabe natural y sal de gusano.', "price_mxn" = 220 WHERE "name" = 'Mezcalita' AND coalesce("description", '') = '' AND "price_mxn" IS NULL;--> statement-breakpoint
UPDATE "menu_items" SET "description" = 'Tequila blanco, toronja, carbón activado y sal de chile.', "price_mxn" = 235 WHERE "name" = 'Paloma negra' AND coalesce("description", '') = '' AND "price_mxn" IS NULL;--> statement-breakpoint
INSERT INTO "menu_categories" ("slug", "name", "section", "description", "sort_order")
SELECT 'bebidas', 'Bebidas', 'drinks', 'Vinos, cervezas y opciones sin alcohol.', coalesce(max("sort_order"), 0) + 1 FROM "menu_categories"
WHERE NOT EXISTS (SELECT 1 FROM "menu_categories" WHERE "slug" = 'bebidas');--> statement-breakpoint
INSERT INTO "menu_items" ("category_id", "name", "description", "price_mxn", "sort_order")
SELECT c."id", 'Vino tinto por copa', 'Selección de la casa. Pregunta por la carta de vinos.', 230, 0 FROM "menu_categories" c
WHERE c."slug" = 'bebidas' AND NOT EXISTS (SELECT 1 FROM "menu_items" WHERE "name" = 'Vino tinto por copa');--> statement-breakpoint
INSERT INTO "menu_items" ("category_id", "name", "description", "price_mxn", "sort_order")
SELECT c."id", 'Cerveza artesanal', 'Cervezas de productores de la región.', 120, 1 FROM "menu_categories" c
WHERE c."slug" = 'bebidas' AND NOT EXISTS (SELECT 1 FROM "menu_items" WHERE "name" = 'Cerveza artesanal');--> statement-breakpoint
INSERT INTO "menu_items" ("category_id", "name", "description", "price_mxn", "sort_order")
SELECT c."id", 'Mocktail de frutos rojos', 'Frutos rojos, limón y agua mineral. Sin alcohol.', 140, 2 FROM "menu_categories" c
WHERE c."slug" = 'bebidas' AND NOT EXISTS (SELECT 1 FROM "menu_items" WHERE "name" = 'Mocktail de frutos rojos');--> statement-breakpoint
INSERT INTO "menu_items" ("category_id", "name", "description", "price_mxn", "sort_order")
SELECT c."id", 'Limonada de pepino y menta', 'Sin alcohol.', 95, 3 FROM "menu_categories" c
WHERE c."slug" = 'bebidas' AND NOT EXISTS (SELECT 1 FROM "menu_items" WHERE "name" = 'Limonada de pepino y menta');--> statement-breakpoint
-- Horario: martes igual que miércoles y jueves; sábado desde la 1:00 p.m. (OpenTable e Instagram)
UPDATE "opening_hours" SET "opens_at" = '17:00', "closes_at" = '00:00' WHERE "day_of_week" = 2 AND "opens_at" = '18:00';--> statement-breakpoint
UPDATE "opening_hours" SET "opens_at" = '13:00' WHERE "day_of_week" = 6 AND "opens_at" = '17:00';--> statement-breakpoint
UPDATE "restaurant_info" SET "postal_code" = '66265';--> statement-breakpoint
UPDATE "restaurant_info" SET "price_range" = '$500 a $1,000 MXN' WHERE "price_range" IN ('desde $500 MXN', '$500 MXN o más por persona');--> statement-breakpoint
UPDATE "restaurant_info" SET "reservation_policy" = 'Con reservación, guardamos tu mesa 10 minutos; después se libera. Si necesitas cambiar o cancelar, avísanos con al menos 2 horas de anticipación por teléfono, WhatsApp o desde Mi cuenta. Cancelar no tiene costo.' WHERE "reservation_policy" LIKE 'Con reservación, guardamos tu mesa 10 minutos.%' OR "reservation_policy" LIKE 'Tolerancia de 10 minutos.%';--> statement-breakpoint
UPDATE "highlights" SET "body" = 'Mesas amplias para celebraciones y cenas especiales. Para 6 personas o más, llámanos o escríbenos por WhatsApp.' WHERE "title" = 'Grupos y ocasiones';
