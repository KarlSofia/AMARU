import { inferAdditionalFields } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";
import type { auth } from "./auth";

export const authClient = createAuthClient({
  // Sin el plugin de admin: el panel usa el servidor y así no se descarga en páginas públicas.
  plugins: [inferAdditionalFields<typeof auth>()],
});

export const { signIn, signUp, signOut, useSession, updateUser, requestPasswordReset, resetPassword, sendVerificationEmail } = authClient;
