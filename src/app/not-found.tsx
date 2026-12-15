import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Página no encontrada" };

export default function NotFound() {
  return (
    <div className="mx-auto max-w-2xl px-6 py-28 text-center">
      <p className="eyebrow">Error 404</p>
      <h1 className="mt-4 font-display text-5xl md:text-6xl">No encontramos esta página</h1>
      <p className="mt-6 text-cream/75">Quizá el enlace cambió o se escribió mal. Te dejamos algunos caminos:</p>
      <div className="mt-10 flex flex-wrap justify-center gap-4">
        <Link href="/" className="btn-ghost">Volver al inicio</Link>
        <Link href="/menu" className="btn-ghost">Ver menú</Link>
        <Link href="/reservar" className="btn-gold">Reservar mesa</Link>
      </div>
    </div>
  );
}
