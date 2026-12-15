import Link from "next/link";
import { CloudImage } from "@/components/media/cloud-image";
import { Reveal } from "@/components/media/reveal";
import type { MenuEntry } from "@/lib/data";

export function SignatureDishes({ items }: { items: (MenuEntry & { categorySlug: string })[] }) {
  return (
    <section className="bg-ink-soft">
      <div className="mx-auto max-w-6xl 2xl:max-w-7xl px-6 py-14 md:py-24 lg:py-32">
        <Reveal className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="eyebrow">De la casa</p>
            <h2 className="mt-4 font-display text-4xl md:text-6xl">Platillos insignia</h2>
          </div>
          <Link href="/menu" className="btn-ghost">
            Menú completo
          </Link>
        </Reveal>
        {/* En celular las tarjetas se deslizan de lado (se asoma la siguiente); desde sm es cuadrícula. */}
        <ul className="mt-10 -mx-6 flex snap-x snap-mandatory scroll-px-6 gap-4 overflow-x-auto px-6 pb-2 [scrollbar-width:none] sm:mx-0 sm:grid sm:overflow-visible sm:px-0 sm:pb-0 sm:gap-6 sm:grid-cols-2 md:mt-12 lg:grid-cols-3">
          {items.map((dish, i) => (
            <Reveal as="li" key={dish.name} delay={(i % 3) * 110} className="zoom-on-hover w-[80%] shrink-0 snap-start overflow-hidden rounded-2xl sm:w-auto border border-cream/10 transition hover:border-gold/50">
              <Link href={`/menu#${dish.categorySlug}`} className="block h-full">
                <div className="relative aspect-[4/3] overflow-hidden">
                  {/* alt vacío: el nombre ya lo da el título de la tarjeta */}
                  <CloudImage publicId={dish.imagePublicId} alt="" sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" />
                </div>
                <div className="p-5 sm:p-6">
                  <h3 className="font-display text-2xl md:text-3xl">{dish.name}</h3>
                  {dish.description && <p className="mt-2 line-clamp-3 text-base text-cream/75 sm:line-clamp-none">{dish.description}</p>}
                </div>
              </Link>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
