import "server-only";
import nodemailer from "nodemailer";

/**
 * Envío de correos con una cuenta de Gmail (SMTP de Google).
 * Gratis y sin dominio propio: basta una cuenta de Gmail del proyecto con
 * verificación en 2 pasos y una "contraseña de aplicación".
 *
 * Variables en .env (y en Vercel):
 *   GMAIL_USER          la cuenta, p. ej. amaru.reservaciones@gmail.com
 *   GMAIL_APP_PASSWORD  la contraseña de aplicación de 16 letras (no la de la cuenta)
 *
 * Si faltan, no se envía nada: el enlace se imprime en la terminal para
 * poder probar en desarrollo. Gmail permite unos 500 correos al día.
 */
type Email = { to: string; subject: string; html: string; text: string };

const user = process.env.GMAIL_USER;
const pass = process.env.GMAIL_APP_PASSWORD?.replace(/\s+/g, ""); // Google la muestra con espacios

const transporter =
  user && pass ? nodemailer.createTransport({ service: "gmail", auth: { user, pass } }) : null;

export async function sendEmail({ to, subject, html, text }: Email): Promise<void> {
  if (!transporter) {
    console.info(`\n[correo sin enviar: faltan GMAIL_USER y GMAIL_APP_PASSWORD]\nPara: ${to}\nAsunto: ${subject}\n${text}\n`);
    return;
  }
  try {
    await transporter.sendMail({ from: `"Amaru Restaurant & Bar" <${user}>`, to, subject, html, text });
  } catch (err) {
    // No se lanza el error: la persona ve el mismo mensaje exista o no la cuenta.
    console.error("[correo] Gmail no pudo enviar el correo:", err);
  }
}
