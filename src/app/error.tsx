"use client";

import Link from "next/link";

/** Pantalla de error en español (en lugar de la de Next en inglés). */
export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="mx-auto max-w-2xl px-6 py-28 text-center" role="alert">
      <p className="eyebrow">Algo salió mal</p>
      <h1 className="mt-4 font-display text-5xl">No pudimos cargar esta página</h1>
      <p className="mt-6 text-cream/75">
        Intenta de nuevo en un momento. Si quieres reservar, también puedes llamarnos al{" "}
        <a href="tel:+528183784792" className="text-link">+52 81 8378 4792</a>.
      </p>
      <div className="mt-10 flex flex-wrap justify-center gap-4">
        <button type="button" onClick={reset} className="btn-gold">Reintentar</button>
        <Link href="/" className="btn-ghost">Volver al inicio</Link>
      </div>
    </div>
  );
}
