import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Figtree, Josefin_Sans } from "next/font/google";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { ALLOW_INDEXING, SITE_URL } from "@/lib/site";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
});

const josefin = Josefin_Sans({
  variable: "--font-josefin",
  subsets: ["latin"],
});

/* Fuente de lectura para párrafos y formularios (VIS-04) */
const figtree = Figtree({
  variable: "--font-figtree",
  subsets: ["latin"],
});

const DESCRIPTION =
  "Speakeasy en San Pedro Garza García: cortes a la ceniza, cocina contemporánea con toques latinos y coctelería de autor. Reserva tu mesa en línea.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Amaru · Restaurant & Bar · San Pedro Garza García",
    template: "%s · Amaru",
  },
  description: DESCRIPTION,
  alternates: { canonical: "./" },
  openGraph: {
    type: "website",
    locale: "es_MX",
    siteName: "Amaru Restaurant & Bar",
    title: "Amaru · Restaurant & Bar · San Pedro Garza García",
    description: DESCRIPTION,
  },
  twitter: { card: "summary_large_image" },
  // Solo se indexa cuando NEXT_PUBLIC_ALLOW_INDEXING=true (dominio final).
  robots: ALLOW_INDEXING ? undefined : { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#0b0a09",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es-MX" data-scroll-behavior="smooth" className={`${cormorant.variable} ${josefin.variable} ${figtree.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-body">
        <a href="#contenido" className="skip-link btn-gold">
          Saltar al contenido
        </a>
        <SiteHeader />
        <main id="contenido" tabIndex={-1} className="flex-1 focus:outline-none">
          {children}
        </main>
        <SiteFooter />
      </body>
    </html>
  );
}
