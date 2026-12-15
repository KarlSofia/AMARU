/** Solo permite volver a rutas internas (evita redirecciones a otros sitios). */
export function safeRedirect(target: string | null | undefined, fallback = "/perfil") {
  if (!target || !target.startsWith("/") || target.startsWith("//") || target.includes("\\")) return fallback;
  try {
    // Si al resolverla contra un origen cualquiera cambia de origen, no es interna.
    const base = "http://interno.local";
    const url = new URL(target, base);
    if (url.origin !== base) return fallback;
    return url.pathname + url.search + url.hash;
  } catch {
    return fallback;
  }
}
