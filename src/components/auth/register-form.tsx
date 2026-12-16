"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { signUp } from "@/lib/auth-client";
import { safeRedirect } from "@/lib/safe-redirect";
import { FormError } from "./auth-card";
import { PasswordInput } from "./password-input";
import { useFrom } from "./use-from";

export function RegisterForm() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const from = useFrom();

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const form = new FormData(e.currentTarget);
    const password = String(form.get("password"));
    setPending(true);
    const { error } = await signUp.email({
      name: String(form.get("name")).trim(),
      email: String(form.get("email")).trim(),
      phone: String(form.get("phone")).trim() || undefined,
      password,
      // Al confirmar el correo desde el enlace, regresa a su perfil.
      callbackURL: "/perfil?verificado=1",
    });
    setPending(false);
    if (error) {
      setError(
        error.code === "USER_ALREADY_EXISTS" || error.code === "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL"
          ? "Ya existe una cuenta con ese correo."
          : error.code === "PASSWORD_TOO_SHORT"
            ? "La contraseña debe tener al menos 8 caracteres."
            : "No pudimos crear tu cuenta. Intenta de nuevo.",
      );
      return;
    }
    router.replace(safeRedirect(from));
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} method="post" action="/registro" className="flex flex-col gap-6">
      <FormError message={error} />
      <div>
        <label htmlFor="name" className="field-label">Nombre completo</label>
        <input id="name" name="name" autoComplete="name" required maxLength={80} className="field-input" />
      </div>
      <div>
        <label htmlFor="email" className="field-label">Correo</label>
        <input id="email" name="email" type="email" autoComplete="email" required className="field-input" />
      </div>
      <div>
        <label htmlFor="phone" className="field-label">Teléfono de contacto (opcional)</label>
        <input id="phone" name="phone" type="tel" autoComplete="tel" pattern="[0-9+ \(\)\-]{10,20}" aria-describedby="phone-ayuda" className="field-input" />
        <p id="phone-ayuda" className="mt-2 text-sm text-muted">10 dígitos, por ejemplo 81 1234 5678. Lo usamos para tus reservaciones.</p>
      </div>
      <div>
        <label htmlFor="password" className="field-label">Contraseña</label>
        <PasswordInput id="password" name="password" autoComplete="new-password" minLength={8} required aria-describedby="pass-ayuda" />
        <p id="pass-ayuda" className="mt-2 text-sm text-muted">Mínimo 8 caracteres.</p>
      </div>
      <label className="flex items-start gap-3 text-sm text-cream/80">
        <input type="checkbox" name="privacy" required className="mt-1 h-4 w-4 shrink-0 accent-[var(--gold)]" />
        <span>
          Acepto el{" "}
          <Link href="/aviso-de-privacidad" target="_blank" className="text-link">
            Aviso de privacidad<span className="sr-only"> (se abre en otra pestaña)</span>
          </Link>
          .
        </span>
      </label>
      <button type="submit" disabled={pending} className="btn-gold disabled:opacity-60">
        {pending ? "Creando cuenta…" : "Crear cuenta"}
      </button>
      <p className="text-center text-sm text-muted">
        ¿Ya tienes cuenta?{" "}
        <Link href={from ? `/login?from=${encodeURIComponent(from)}` : "/login"} className="text-link">Inicia sesión</Link>
      </p>
    </form>
  );
}
