import { Experience } from "@/components/sections/experience";
import { Gallery } from "@/components/sections/gallery";
import { Hero } from "@/components/sections/hero";
import { HoursLocation } from "@/components/sections/hours-location";
import { SignatureDishes } from "@/components/sections/signature-dishes";
import { WhatsAppContact } from "@/components/sections/whatsapp-contact";
import {
  getGallery,
  getHeroImage,
  getHighlights,
  getOpeningHours,
  getRestaurantInfo,
  getSignatureDishes,
} from "@/lib/data";
import { SITE_URL } from "@/lib/site";

const SCHEMA_DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export default async function HomePage() {
  const [info, heroImage, highlights, dishes, hours, gallery] = await Promise.all([
    getRestaurantInfo(),
    getHeroImage(),
    getHighlights(),
    getSignatureDishes(),
    getOpeningHours(),
    getGallery(),
  ]);

  // Datos estructurados (schema.org/Restaurant) para Google, de la misma fuente que el pie.
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Restaurant",
    name: `${info.name} Restaurant & Bar`,
    url: SITE_URL,
    telephone: info.phone ?? undefined,
    servesCuisine: ["Contemporánea", "Cortes", "Coctelería de autor"],
    acceptsReservations: `${SITE_URL}/reservar`,
    menu: `${SITE_URL}/menu`,
    priceRange: info.priceRange ?? undefined,
    address: {
      "@type": "PostalAddress",
      streetAddress: [info.addressLine, info.addressDetail].filter(Boolean).join(", "),
      addressLocality: "San Pedro Garza García",
      addressRegion: "N.L.",
      postalCode: info.postalCode ?? undefined,
      addressCountry: "MX",
    },
    openingHoursSpecification: hours
      .filter((d) => !d.isClosed && d.opensAt && d.closesAt)
      .map((d) => ({
        "@type": "OpeningHoursSpecification",
        dayOfWeek: SCHEMA_DAYS[d.dayOfWeek],
        opens: d.opensAt!.slice(0, 5),
        closes: d.closesAt!.slice(0, 5),
      })),
    sameAs: info.instagramHandle ? [`https://www.instagram.com/${info.instagramHandle}/`] : undefined,
  };

  return (
    <>
      <script
        type="application/ld+json"
        // JSON propio (no viene del usuario); se escapa "<" por seguridad.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <Hero info={info} image={heroImage} />
      <Experience items={highlights} />
      <SignatureDishes items={dishes} />
      <HoursLocation info={info} hours={hours} />
      <Gallery images={gallery} />
      <WhatsAppContact />
    </>
  );
}
