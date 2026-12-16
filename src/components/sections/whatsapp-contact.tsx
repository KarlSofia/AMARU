import Link from "next/link";
import { Reveal } from "@/components/media/reveal";
import { formatWhatsappNumber } from "@/lib/whatsapp";
import { WhatsAppContactForm } from "./whatsapp-contact-form";

/** "Escríbenos": dudas, grupos y eventos por WhatsApp. Se oculta si no hay número. */
export function WhatsAppContact() {
  const number = formatWhatsappNumber();
  if (!number) return null;
  return (
    <section id="contacto" className="scroll-mt-24 border-t border-cream/5">
      <div className="mx-auto grid max-w-6xl gap-10 px-6 py-14 md:grid-cols-[2fr_3fr] md:gap-16 md:py-24 lg:py-32 2xl:max-w-7xl">
        <Reveal>
          <div>
            <p className="eyebrow">Contacto</p>
            <h2 className="mt-4 font-display text-4xl md:text-5xl">Escríbenos por WhatsApp</h2>
            <p className="mt-6 text-lg leading-relaxed text-cream/80">
              ¿Un grupo grande, un evento privado o alguna duda? Llena tus datos, revisa el mensaje y se abrirá WhatsApp para
              que nos lo envíes.
            </p>
            <p className="mt-6 text-base text-muted">
              Si solo quieres apartar una mesa, es más rápido{" "}
              <Link href="/reservar" className="text-link">reservar en línea</Link>.
            </p>
            <p className="mt-6 text-sm text-muted">Tus datos no se guardan en el sitio: el mensaje sale desde tu WhatsApp.</p>
          </div>
        </Reveal>
        <Reveal delay={150}>
          <WhatsAppContactForm numberLabel={number} />
        </Reveal>
      </div>
    </section>
  );
}
