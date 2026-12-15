import type { Metadata } from "next";
import { AuthCard } from "@/components/auth/auth-card";
import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = {
  title: "Iniciar sesión",
  description: "Inicia sesión en Amaru para ver, cambiar o cancelar tus reservaciones.",
  robots: { index: false, follow: false },
};

export default function LoginPage() {
  return (
    <AuthCard eyebrow="Hola de nuevo" title="Iniciar sesión">
      <LoginForm />
    </AuthCard>
  );
}
