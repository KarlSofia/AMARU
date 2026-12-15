import type { Metadata } from "next";
import Link from "next/link";
import { CloudImage } from "@/components/media/cloud-image";
import { getMenu } from "@/lib/data";

export const metadata: Metadata = {
  title: "Menú",
  description: "Menú de Amaru en San Pedro Garza García: entradas, cortes a la ceniza, platos fuertes, postres y coctelería de autor.",
};

const mxn = new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN", maximumFractionDigits: 0 });

export default async function MenuPage() {
  const menu = await getMenu();
  const hasPrices = menu.some((c) => c.items.some((i) => i.priceMxn != null));

  return (
    <div className="mx-auto max-w-4xl px-6 py-20">
      <p className="eyebrow">Nuestra cocina</p>
      <h1 className="mt-4 font-display text-5xl md:text-6xl">Menú</h1>
      <nav aria-label="Categorías" className="mt-8 flex flex-wrap gap-3">
        {menu.map((c) => (
          <a key={c.slug} href={`#${c.slug}`} className="inline-flex min-h-11 items-center rounded-full border border-cream/30 px-4 text-[0.8125rem] uppercase tracking-[0.2em] hover:border-gold hover:text-gold">
            {c.name}
          </a>
        ))}
      </nav>

      {menu.map((cat) => (
        <section key={cat.slug} id={cat.slug} className="mt-16 scroll-mt-24">
          <h2 className="font-display text-3xl text-gold-soft">{cat.name}</h2>
          {cat.description && <p className="mt-1 text-sm text-muted">{cat.description}</p>}
          <ul className="mt-6 divide-y divide-cream/10">
            {cat.items.map((item) => (
              <li key={item.name} className="flex items-center justify-between gap-5 py-4">
                {item.imagePublicId && (
                  <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-ink-soft">
                    <CloudImage publicId={item.imagePublicId} alt="" sizes="64px" className="object-cover" />
                  </div>
                )}
                <div className="flex-1">
                  <p className="font-display text-xl">
                    {item.name}
                    {item.isSignature && <span className="ml-3 align-middle font-sans text-[0.6875rem] uppercase tracking-[0.25em] text-gold">Insignia</span>}
                  </p>
                  {item.description && <p className="mt-1 text-sm text-cream/65">{item.description}</p>}
                </div>
                {item.priceMxn != null && <span className="shrink-0 text-sm text-cream/80">{mxn.format(item.priceMxn)}</span>}
              </li>
            ))}
          </ul>
        </section>
      ))}

      <div className="mt-16 space-y-2 text-sm text-muted">
        <p>
          {hasPrices
            ? "Precios en pesos mexicanos, IVA incluido. La disponibilidad puede variar."
            : "Selección de nuestra carta. La disponibilidad puede variar."}
        </p>
        <p>Si tienes alguna alergia o restricción, avísale a tu mesero.</p>
        <p>
          <Link href="/reservar" className="text-link">Reservar mesa</Link>
        </p>
      </div>
    </div>
  );
}
