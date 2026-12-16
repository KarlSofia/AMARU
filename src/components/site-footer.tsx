import { cacheLife } from "next/cache";
import Link from "next/link";
import { getOpeningHours, getRestaurantInfo } from "@/lib/data";
import { groupHours } from "@/lib/hours";
import { LEGAL, whatsappUrl } from "@/lib/legal";

/** Año actual, cacheado (el prerender no permite leer la hora directamente). */
async function currentYear() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}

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
function WhatsAppIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-[1.15rem] w-[1.15rem]" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
      <path d="M4 20l1.2-3.6A8 8 0 1 1 8 19l-4 1Z" strokeLinejoin="round" />
      <path d="M9.2 8.6c.2-.4.5-.4.8-.4l.5.1.8 1.8c.1.2 0 .4-.1.6l-.5.6c.6 1.1 1.5 2 2.6 2.6l.6-.5c.2-.1.4-.2.6-.1l1.8.8v.5c0 .3 0 .6-.4.8-.5.3-1.2.4-1.8.2a8 8 0 0 1-4.6-4.6c-.2-.6-.1-1.3.2-1.8Z" fill="currentColor" stroke="none" />
    </svg>
  );
}
function MailIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-[1.15rem] w-[1.15rem]" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m4 7 8 6 8-6" strokeLinejoin="round" />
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
  { href: "/reservar", label: "Reservar mesa" },
  { href: "/#experiencia", label: "La experiencia" },
  ...(LEGAL.whatsapp ? [{ href: "/#contacto", label: "Contacto" }] : []),
  { href: "/perfil", label: "Mi cuenta" },
  { href: "/aviso-de-privacidad", label: "Aviso de privacidad" },
];

/* Enlaces de texto del pie con área táctil de 44 px */
const TEXT_LINK = "inline-flex min-h-11 items-center transition hover:text-gold";

export async function SiteFooter() {
  const [info, hours, year] = await Promise.all([getRestaurantInfo(), getOpeningHours(), currentYear()]);
  const tel = info.phone?.replace(/[^\d+]/g, "");
  const wa = whatsappUrl();

  return (
    <footer className="relative border-t border-cream/10 bg-ink-soft">
      {/* Filete dorado al centro */}
      <div className="absolute inset-x-0 top-0 flex justify-center" aria-hidden>
        <div className="h-px w-40 bg-gradient-to-r from-transparent via-gold to-transparent" />
      </div>

      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-x-6 gap-y-10 px-6 py-12 text-[0.9375rem] text-cream/70 md:gap-12 md:py-16 lg:grid-cols-[1.3fr_1fr_1fr_0.8fr] 2xl:max-w-7xl">
        {/* Marca y redes (en celular, a todo lo ancho; Horarios y Explora van lado a lado) */}
        <div className="col-span-2 lg:col-span-1">
          <Link href="/" className="font-sans text-2xl tracking-[0.45em] text-gold">AMARU</Link>
          <p lang="en" className="mt-3 font-display text-xl italic text-cream/80">{info.tagline}</p>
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
            {wa && (
              <a href={wa} target="_blank" rel="noopener noreferrer" className={ICON_LINK} aria-label="Escríbenos por WhatsApp" title="WhatsApp">
                <WhatsAppIcon />
              </a>
            )}
            {info.mapsUrl && (
              <a href={info.mapsUrl} target="_blank" rel="noopener noreferrer" className={ICON_LINK} aria-label="Ver en el mapa" title="Cómo llegar">
                <PinIcon />
              </a>
            )}
          </div>
          {info.instagramHandle && (
            <a
              href={`https://www.instagram.com/${info.instagramHandle}/`}
              target="_blank"
              rel="noopener noreferrer"
              className={`${TEXT_LINK} mt-2 text-cream/80`}
            >
              @{info.instagramHandle}
              <span className="sr-only"> en Instagram (se abre en otra pestaña)</span>
            </a>
          )}
        </div>

        {/* Visítanos */}
        <div className="col-span-2 sm:col-span-1">
          <h2 className="eyebrow">Visítanos</h2>
          <address className="mt-4 not-italic leading-relaxed">
            {info.addressLine}
            <br />
            {info.addressDetail}
            <br />
            {info.city} {info.postalCode}
          </address>
          {tel && (
            <a href={`tel:${tel}`} className={`${TEXT_LINK} mt-1 gap-2 text-cream/80`}>
              <PhoneIcon />
              {info.phone}
            </a>
          )}
          {LEGAL.correoContacto && (
            <a href={`mailto:${LEGAL.correoContacto}`} className={`${TEXT_LINK} gap-2 break-all text-cream/80`}>
              <MailIcon />
              {LEGAL.correoContacto}
            </a>
          )}
        </div>

        {/* Horario */}
        <div>
          <h2 className="eyebrow">Horarios</h2>
          <dl className="mt-4 space-y-2 md:space-y-3">
            {groupHours(hours).map((g) => (
              <div key={g.days}>
                <dt className="text-cream/80">{g.days}</dt>
                <dd className={`sm:whitespace-nowrap ${g.hours === "Cerrado" ? "text-muted" : ""}`}>{g.hours}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Navegación */}
        <nav aria-label="Pie de página">
          <h2 className="eyebrow">Explora</h2>
          <ul className="mt-2">
            {NAV.map((n) => (
              <li key={n.href}>
                <Link href={n.href} className={TEXT_LINK}>{n.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="border-t border-cream/5">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-6 py-5 text-center text-xs uppercase tracking-[0.2em] text-muted sm:flex-row sm:text-left 2xl:max-w-7xl">
          <p>
            © {year} {LEGAL.razonSocial ?? `${info.name} Restaurant & Bar`}
          </p>
          <p>Evita el exceso · Venta de bebidas alcohólicas solo a mayores de 18 años</p>
        </div>
      </div>
    </footer>
  );
}
