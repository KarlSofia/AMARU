/**
 * URL pública del sitio (para enlaces absolutos: sitemap, Open Graph, datos
 * estructurados). En Vercel, si no se define NEXT_PUBLIC_SITE_URL, se usa el
 * dominio de producción del proyecto.
 */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000")
).replace(/\/$/, "");

/** Solo se indexa en Google cuando se activa a propósito en el dominio final. */
export const ALLOW_INDEXING = process.env.NEXT_PUBLIC_ALLOW_INDEXING === "true";
