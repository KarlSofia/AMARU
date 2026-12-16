import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { admin } from "better-auth/plugins";
import { db } from "@/db";
import * as schema from "@/db/schema";
import { sendEmail } from "@/lib/email/send";
import { resetPasswordEmail, verifyEmail } from "@/lib/email/templates";

/**
 * Configuración de autenticación (Better Auth).
 * - Correo + contraseña, con "olvidé mi contraseña" y verificación de correo
 *   (los correos salen por Gmail: ver src/lib/email/send.ts).
 * - Plugin `admin`: agrega `role` ("user" | "admin") y herramientas para
 *   administrar usuarios; lo usaremos en la fase del panel administrativo.
 * - Campo extra `phone` para contactar al comensal sobre su reservación.
 *
 * Si cambias algo aquí que afecte tablas, regenera el esquema:
 *   npm run auth:generate && npm run db:generate && npm run db:migrate
 */
export const auth = betterAuth({
  appName: "Amaru",
  database: drizzleAdapter(db, { provider: "pg", schema }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    autoSignIn: true,
    // Enlace para elegir nueva contraseña: vence en 1 hora y cierra las sesiones abiertas.
    resetPasswordTokenExpiresIn: 60 * 60,
    revokeSessionsOnPasswordReset: true,
    sendResetPassword: async ({ user, url }) => {
      await sendEmail({ to: user.email, ...resetPasswordEmail(user.name, url) });
    },
  },
  // Se pide confirmar el correo al registrarse, pero no bloquea: se puede
  // iniciar sesión y reservar aunque todavía no se confirme.
  emailVerification: {
    sendOnSignUp: true,
    autoSignInAfterVerification: true,
    expiresIn: 60 * 60 * 24,
    sendVerificationEmail: async ({ user, url }) => {
      await sendEmail({ to: user.email, ...verifyEmail(user.name, url) });
    },
  },
  user: {
    additionalFields: {
      phone: { type: "string", required: false, input: true },
    },
  },
  session: {
    expiresIn: 60 * 60 * 24 * 7, // 7 días
    cookieCache: { enabled: true, maxAge: 5 * 60 },
  },
  plugins: [admin({ defaultRole: "user", adminRoles: ["admin"] }), nextCookies()], // nextCookies siempre al final
});

export type Session = typeof auth.$Infer.Session;
