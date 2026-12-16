/**
 * Plantillas de correo: HTML con estilos en línea (los clientes de correo no
 * leen hojas de estilo) y una versión de solo texto.
 */
const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

type Template = { name: string; title: string; intro: string; button: string; url: string; note: string };

function render({ name, title, intro, button, url, note }: Template) {
  const first = name.trim().split(/\s+/)[0] || "";
  const hello = first ? `Hola, ${first}:` : "Hola:";
  const html = `<!doctype html>
<html lang="es"><body style="margin:0;background:#0b0a09;padding:32px 16px;font-family:Arial,Helvetica,sans-serif;color:#f3ead8">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#15130f;border:1px solid #3a3226;border-radius:16px">
      <tr><td style="padding:32px 32px 8px;text-align:center;letter-spacing:8px;font-size:20px;color:#d79a2b">AMARU</td></tr>
      <tr><td style="padding:16px 32px 0">
        <h1 style="margin:0 0 16px;font-family:Georgia,serif;font-weight:normal;font-size:26px;color:#f3ead8">${escapeHtml(title)}</h1>
        <p style="margin:0 0 12px;font-size:16px;line-height:1.6">${escapeHtml(hello)}</p>
        <p style="margin:0 0 24px;font-size:16px;line-height:1.6">${escapeHtml(intro)}</p>
        <p style="margin:0 0 24px;text-align:center"><a href="${escapeHtml(url)}" style="display:inline-block;background:#d79a2b;color:#0b0a09;text-decoration:none;padding:14px 28px;border-radius:999px;font-size:14px;letter-spacing:2px;text-transform:uppercase">${escapeHtml(button)}</a></p>
        <p style="margin:0 0 8px;font-size:13px;line-height:1.6;color:#a89f8e">Si el botón no funciona, copia este enlace en tu navegador:</p>
        <p style="margin:0 0 24px;font-size:13px;line-height:1.5;word-break:break-all"><a href="${escapeHtml(url)}" style="color:#e9b75a">${escapeHtml(url)}</a></p>
        <p style="margin:0 0 32px;font-size:13px;line-height:1.6;color:#a89f8e">${escapeHtml(note)}</p>
      </td></tr>
    </table>
    <p style="margin:16px 0 0;font-size:12px;color:#a89f8e">Amaru Restaurant &amp; Bar · San Pedro Garza García, N.L.</p>
  </td></tr></table>
</body></html>`;
  const text = `${hello}\n\n${intro}\n\n${button}: ${url}\n\n${note}\n\nAmaru Restaurant & Bar`;
  return { html, text };
}

export function resetPasswordEmail(name: string, url: string) {
  return {
    subject: "Restablece tu contraseña de Amaru",
    ...render({
      name,
      url,
      title: "Restablece tu contraseña",
      intro: "Recibimos una solicitud para cambiar la contraseña de tu cuenta. Da clic en el botón para elegir una nueva.",
      button: "Elegir nueva contraseña",
      note: "El enlace vence en 1 hora y solo se puede usar una vez. Si no lo pediste tú, ignora este correo: tu contraseña no cambia.",
    }),
  };
}

export function verifyEmail(name: string, url: string) {
  return {
    subject: "Confirma tu correo en Amaru",
    ...render({
      name,
      url,
      title: "Confirma tu correo",
      intro: "Gracias por crear tu cuenta. Confirma que este correo es tuyo para que podamos enviarte avisos de tus reservaciones.",
      button: "Confirmar correo",
      note: "El enlace vence en 24 horas. Si no creaste una cuenta en Amaru, ignora este correo.",
    }),
  };
}
