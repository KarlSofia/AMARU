/**
 * Datos legales y de contacto del responsable del sitio (LFPDPPP).
 *
 * EJEMPLO: estos valores son de muestra mientras el restaurante confirma los
 * reales (razón social, domicilio fiscal, correos y WhatsApp). Cambiarlos aquí
 * actualiza el pie de página, la página de reservar y el Aviso de privacidad.
 * Si alguno se deja en null, el sitio lo oculta o muestra "por confirmar".
 */
export const LEGAL = {
  /** Razón social del operador. EJEMPLO */
  razonSocial: "Amaru Restaurant & Bar, S.A. de C.V." as string | null,
  /** Domicilio para oír y recibir notificaciones. EJEMPLO (dirección del restaurante) */
  domicilio:
    "Av. José Vasconcelos 616, planta alta, Plaza San Carlos Valle, col. Valle del Campestre, San Pedro Garza García, N.L., C.P. 66265" as
      | string
      | null,
  /** Correo para solicitudes ARCO (acceso, rectificación, cancelación, oposición). EJEMPLO */
  correoPrivacidad: "privacidad@amarurestaurante.mx" as string | null,
  /** Correo general de contacto. EJEMPLO */
  correoContacto: "contacto@amarurestaurante.mx" as string | null,
  /** WhatsApp en formato internacional sin "+" ni espacios. EJEMPLO: mismo número del restaurante */
  whatsapp: "528183784792" as string | null,
  /** Fecha de la última actualización del aviso (texto) */
  actualizado: "diciembre de 2026",
};

/** Enlace de WhatsApp con un mensaje inicial, o null si no hay número. */
export function whatsappUrl(text = "Hola, quiero reservar en Amaru") {
  return LEGAL.whatsapp ? `https://wa.me/${LEGAL.whatsapp}?text=${encodeURIComponent(text)}` : null;
}
