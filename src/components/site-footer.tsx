import Link from "next/link";
import { getOpeningHours, getRestaurantInfo } from "@/lib/data";
import { groupHours } from "@/lib/hours";

/* Íconos de línea fina (SVG en línea, sin dependencias). */
function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-[1.15rem] w-[1.15rem]" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  );
}
function PhoneIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-[1.15rem] w-[1.15rem]" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
      <path d="M5 4h3.5l1.7 4.3-2.2 1.4a11 11 0 0 0 6.3 6.3l1.4-2.2L20 15.5V19a1.5 1.5 0 0 1-1.6 1.5A16.5 16.5 0 0 1 3.5 5.6 1.5 1.5 0 0 1 5 4Z" strokeLinejoin="round" />
    </svg>
  );
}
function PinIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-[1.15rem] w-[1.15rem]" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
      <path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11Z" strokeLinejoin="round" />
      <circle cx="12" cy="10" r="2.3" />
    </svg>
  );
}

const ICON_LINK =
  "flex h-11 w-11 items-center justify-center rounded-full border border-gold/35 text-gold-soft transition hover:border-gold hover:bg-gold hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold";

const NAV = [
  { href: "/menu", label: "Menú" },
  { href: "/reservar", label: "Reservar" },
  { href: "/#experiencia", label: "La experiencia" },
  { href: "/perfil", label: "Mi cuenta" },
];

export async function SiteFooter() {
  const [info, hours] = await Promise.all([getRestaurantInfo(), getOpeningHours()]);
  const tel = info.phone?.replace(/[^\d+]/g, "");

  return (
    <footer className="relative border-t border-cream/10 bg-ink-soft">
      {/* Filete dorado al centro */}
      <div className="absolute inset-x-0 top-0 flex justify-center" aria-hidden>
        <div className="h-px w-40 bg-gradient-to-r from-transparent via-gold to-transparent" />
      </div>

      <div className="mx-auto grid max-w-6xl gap-12 px-6 py-16 text-[0.9375rem] text-cream/70 sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_0.8fr] 2xl:max-w-7xl">
        {/* Marca y redes */}
        <div>
          <Link href="/" className="font-sans text-2xl tracking-[0.45em] text-gold">AMARU</Link>
          <p className="mt-3 font-display text-xl italic text-cream/80">{info.tagline}</p>
          <div className="mt-6 flex gap-3">
            {info.instagramHandle && (
              <a
                href={`https://www.instagram.com/${info.instagramHandle}/`}
                target="_blank"
                rel="noopener noreferrer"
                className={ICON_LINK}
                aria-label={`Instagram @${info.instagramHandle}`}
                title={`@${info.instagramHandle}`}
              >
                <InstagramIcon />
              </a>
            )}
            {tel && (
              <a href={`tel:${tel}`} className={ICON_LINK} aria-label={`Llamar al ${info.phone}`} title={info.phone ?? undefined}>
                <PhoneIcon />
              </a>
            )}
            {info.mapsUrl && (
              <a href={info.mapsUrl} target="_blank" rel="noopener noreferrer" className={ICON_LINK} aria-label="Ver en el mapa" title="Cómo llegar">
                <PinIcon />
              </a>
            )}
          </div>
        </div>

        {/* Visítanos */}
        <div>
          <p className="eyebrow">Visítanos</p>
          <address className="mt-4 not-italic leading-relaxed">
            {info.addressLine}
            <br />
            {info.addressDetail}
            <br />
            {info.city} {info.postalCode}
          </address>
          {tel && (
            <a href={`tel:${tel}`} className="mt-3 inline-flex items-center gap-2 text-cream/80 transition hover:text-gold">
              <PhoneIcon />
              {info.phone}
            </a>
          )}
        </div>

        {/* Horario */}
        <div>
          <p className="eyebrow">Horario</p>
          <dl className="mt-4 space-y-2">
            {groupHours(hours).map((g) => (
              <div key={g.days} className="flex justify-between gap-4">
                <dt className="text-cream/80">{g.days}</dt>
                <dd className={g.hours === "Cerrado" ? "text-muted" : ""}>{g.hours}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Navegación */}
        <nav aria-label="Pie de página">
          <p className="eyebrow">Explora</p>
          <ul className="mt-4 space-y-2">
            {NAV.map((n) => (
              <li key={n.href}>
                <Link href={n.href} className="transition hover:text-gold">{n.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="border-t border-cream/5">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-6 py-5 text-center text-xs uppercase tracking-[0.2em] text-muted/80 sm:flex-row sm:text-left 2xl:max-w-7xl">
          <p>© {info.name} Restaurant &amp; Bar</p>
          <p>San Pedro Garza García · Valet parking</p>
        </div>
      </div>
    </footer>
  );
}
