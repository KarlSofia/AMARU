import type { Metadata } from "next";
import { AuthCard } from "@/components/auth/auth-card";
import { ResetPasswordForm } from "@/components/auth/reset-password-form";

export const metadata: Metadata = {
  title: "Nueva contraseña",
  robots: { index: false, follow: false },
  // El token viaja en la URL: que no se mande a otros sitios como "referrer".
  referrer: "no-referrer",
};

export default function ResetPasswordPage() {
  return (
    <AuthCard eyebrow="Tu cuenta" title="Elige una nueva contraseña">
      <ResetPasswordForm />
    </AuthCard>
  );
}
