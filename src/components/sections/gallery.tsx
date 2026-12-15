import { CloudImage } from "@/components/media/cloud-image";
import { Reveal } from "@/components/media/reveal";
import type { GalleryEntry } from "@/lib/data";

export function Gallery({ images }: { images: GalleryEntry[] }) {
  if (images.length === 0) return null; // sin fotos todavía: la sección no aparece
  return (
    <section className="bg-ink-soft">
      <div className="mx-auto max-w-6xl 2xl:max-w-7xl px-6 py-14 md:py-24 lg:py-32">
        <Reveal>
          <p className="eyebrow">Galería</p>
          <h2 className="mt-4 font-display text-4xl md:text-6xl">El ambiente</h2>
        </Reveal>
        <div className="mt-10 grid grid-cols-2 gap-3 md:mt-12 md:gap-4 md:grid-cols-4">
          {images.map((img, i) => (
            <Reveal as="figure" key={img.publicId} delay={(i % 4) * 90} className={`zoom-on-hover relative ${i >= 4 ? "max-md:hidden" : ""} aspect-square overflow-hidden rounded-xl`}>
              <CloudImage publicId={img.publicId} alt={img.alt === "Fotografía de Amaru" ? "" : img.alt} sizes="(min-width: 768px) 25vw, 50vw" />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
