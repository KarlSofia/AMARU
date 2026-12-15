import { Reveal } from "@/components/media/reveal";
import type { HighlightEntry } from "@/lib/data";

export function Experience({ items }: { items: HighlightEntry[] }) {
  return (
    <section id="experiencia" className="mx-auto max-w-6xl 2xl:max-w-7xl scroll-mt-24 px-6 py-14 md:py-24 lg:py-32">
      <Reveal>
        <p className="eyebrow">La experiencia</p>
        <h2 className="mt-4 font-display text-4xl md:text-6xl">Una noche que se descubre</h2>
      </Reveal>
      {/* En celular: tarjetas que se deslizan de lado. Desde sm: cuadrícula con filetes. */}
      <div className="mt-10 -mx-6 flex snap-x snap-mandatory scroll-px-6 gap-4 overflow-x-auto px-6 pb-2 [scrollbar-width:none] sm:mx-0 sm:grid sm:overflow-visible sm:px-0 sm:pb-0 sm:gap-px sm:overflow-hidden sm:rounded-2xl sm:border sm:border-cream/10 sm:bg-cream/10 sm:grid-cols-2 md:mt-12 xl:grid-cols-4">
        {items.map((h, i) => (
          <Reveal as="article" key={h.title} delay={i * 110} className="w-[80%] shrink-0 snap-start rounded-2xl border border-cream/10 bg-ink p-6 sm:w-auto sm:rounded-none sm:border-0 md:p-8 lg:p-10">
            <h3 className="font-display text-2xl text-gold-soft md:text-3xl">{h.title}</h3>
            <p className="mt-3 text-base leading-relaxed text-cream/75">{h.body}</p>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
