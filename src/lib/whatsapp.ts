/**
 * Mensaje de contacto por WhatsApp: se arma en el navegador y se abre en
 * WhatsApp ya escrito, para que la persona lo revise y lo envíe. El sitio no
 * guarda estos datos.
 */
import { LEGAL } from "./legal";

export const CONTACT_REASONS = [
  { value: "info", label: "Información general" },
  { value: "grupo", label: "Reservación para grupo grande" },
  { value: "evento", label: "Evento privado o celebración" },
  { value: "otro", label: "Otro" },
] as const;
export type ContactReason = (typeof CONTACT_REASONS)[number]["value"];

/** Motivos en los que tiene sentido preguntar fecha y número de personas. */
export const REASONS_WITH_DETAILS: ContactReason[] = ["grupo", "evento"];

export type ContactMessage = {
  name: string;
  phone: string;
  reason: ContactReason;
  /** YYYY-MM-DD, opcional */
  date?: string;
  people?: string;
  message: string;
};

const DATE = new Intl.DateTimeFormat("es-MX", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });

function formatDate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return iso;
  return DATE.format(new Date(Date.UTC(y, m - 1, d)));
}

/** Texto exacto que se enviará (el mismo que se muestra en la vista previa). */
export function buildContactMessage(c: ContactMessage) {
  const reason = CONTACT_REASONS.find((r) => r.value === c.reason)?.label ?? "Información general";
  const withDetails = REASONS_WITH_DETAILS.includes(c.reason);
  const lines = [
    "¡Hola, Amaru! Les escribo desde su sitio web.",
    "",
    `Nombre: ${c.name.trim()}`,
    `Teléfono: ${c.phone.trim()}`,
    `Motivo: ${reason}`,
  ];
  if (withDetails && c.date) lines.push(`Fecha tentativa: ${formatDate(c.date)}`);
  if (withDetails && c.people?.trim()) lines.push(`Personas: ${c.people.trim()}`);
  lines.push("", c.message.trim());
  return lines.join("\n");
}

/** Número para mostrar, p. ej. "+52 81 8378 4792". */
export function formatWhatsappNumber(n = LEGAL.whatsapp) {
  if (!n) return null;
  const m = n.match(/^52(\d{2})(\d{4})(\d{4})$/);
  return m ? `+52 ${m[1]} ${m[2]} ${m[3]}` : `+${n}`;
}

/** Enlace que abre WhatsApp con el mensaje ya escrito (null si no hay número). */
export function contactWhatsappUrl(text: string, n = LEGAL.whatsapp) {
  return n ? `https://wa.me/${n}?text=${encodeURIComponent(text)}` : null;
}
