import type { Metadata } from "next";
import Link from "next/link";
import { getRestaurantInfo } from "@/lib/data";
import { LEGAL } from "@/lib/legal";

export const metadata: Metadata = {
  title: "Aviso de privacidad",
  description: "Cómo Amaru Restaurant & Bar trata los datos personales que nos compartes al reservar o crear una cuenta.",
};

/** Dato que todavía no da el restaurante: se marca para que se note. */
function Pending({ value, label }: { value: string | null; label: string }) {
  return value ? <>{value}</> : <span className="text-gold">[{label} por confirmar]</span>;
}

export default async function PrivacyPage() {
  const info = await getRestaurantInfo();
  return (
    <article className="mx-auto max-w-3xl px-6 py-20 text-cream/80 [&_h2]:mt-12 [&_h2]:font-display [&_h2]:text-3xl [&_h2]:text-cream [&_li]:mt-2 [&_p]:mt-4 [&_ul]:mt-4 [&_ul]:list-disc [&_ul]:pl-6">
      <p className="eyebrow">Legal</p>
      <h1 className="mt-4 font-display text-5xl text-cream md:text-6xl">Aviso de privacidad</h1>
      <p className="text-sm text-muted">Última actualización: {LEGAL.actualizado}.</p>

      <h2>Quién es responsable de tus datos</h2>
      <p>
        <Pending value={LEGAL.razonSocial} label="Razón social" />, que opera {info.name} Restaurant &amp; Bar, con domicilio en{" "}
        <Pending value={LEGAL.domicilio} label="Domicilio" />, es responsable del tratamiento de tus datos personales conforme a la
        Ley Federal de Protección de Datos Personales en Posesión de los Particulares.
      </p>

      <h2>Qué datos recabamos</h2>
      <ul>
        <li>Nombre, correo electrónico y teléfono.</li>
        <li>Datos de tu reservación: fecha, hora, número de personas, ocasión y solicitudes especiales.</li>
        <li>Si creas una cuenta, tu contraseña, que se guarda cifrada; nadie en el restaurante puede verla.</li>
      </ul>
      <p>No recabamos datos sensibles ni datos financieros en este sitio.</p>

      <h2>Para qué los usamos</h2>
      <ul>
        <li>Registrar, confirmar, modificar o cancelar tus reservaciones.</li>
        <li>Contactarte sobre tu reservación (por ejemplo, si hay un cambio de horario).</li>
        <li>Administrar tu cuenta, si creaste una.</li>
      </ul>
      <p>No usamos tus datos para publicidad ni los vendemos.</p>

      <h2>Con quién los compartimos</h2>
      <p>
        No compartimos tus datos con terceros, salvo con los proveedores que nos dan el servicio del sitio (alojamiento y base de
        datos), que solo los guardan por nuestra cuenta, o cuando lo pida una autoridad competente.
      </p>

      <h2>Cookies</h2>
      <p>
        Usamos una cookie necesaria para mantener tu sesión iniciada. No usamos cookies de publicidad ni de seguimiento.
      </p>

      <h2>Tus derechos ARCO</h2>
      <p>
        Puedes pedir acceso, rectificación, cancelación u oposición al uso de tus datos, o revocar tu consentimiento, escribiendo a{" "}
        {LEGAL.correoPrivacidad ? (
          <a href={`mailto:${LEGAL.correoPrivacidad}`} className="text-link">{LEGAL.correoPrivacidad}</a>
        ) : (
          <Pending value={null} label="Correo de privacidad" />
        )}
        . Indica tu nombre, el dato y lo que solicitas;
        te respondemos en un máximo de 20 días hábiles.
      </p>

      <h2>Cambios a este aviso</h2>
      <p>Cualquier cambio se publicará en esta misma página con su nueva fecha de actualización.</p>

      <p className="mt-12">
        <Link href="/reservar" className="text-link">Reservar mesa</Link>
      </p>
    </article>
  );
}
