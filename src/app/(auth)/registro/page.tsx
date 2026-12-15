import type { Metadata } from "next";
import { AuthCard } from "@/components/auth/auth-card";
import { RegisterForm } from "@/components/auth/register-form";

export const metadata: Metadata = {
  title: "Crear cuenta",
  description: "Crea tu cuenta en Amaru para reservar más rápido y ver tus reservaciones.",
  robots: { index: false, follow: false },
};

export default function RegisterPage() {
  return (
    <AuthCard eyebrow="Tu mesa te espera" title="Crear cuenta">
      <RegisterForm />
    </AuthCard>
  );
}
