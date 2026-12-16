"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { signIn } from "@/lib/auth-client";
import { safeRedirect } from "@/lib/safe-redirect";
import { FormError } from "./auth-card";
import { PasswordInput } from "./password-input";
import { useFrom } from "./use-from";

// method="post": si se envía antes de que cargue el JS, la contraseña no viaja en la URL.
export function LoginForm() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const from = useFrom();

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setPending(true);
    const form = new FormData(e.currentTarget);
    const { error } = await signIn.email({
      email: String(form.get("email")),
      password: String(form.get("password")),
    });
    setPending(false);
    if (error) {
      setError(error.status === 401 ? "Correo o contraseña incorrectos." : "No pudimos iniciar sesión. Intenta de nuevo.");
      return;
    }
    router.replace(safeRedirect(from));
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} method="post" action="/login" className="flex flex-col gap-6">
      <FormError message={error} />
      <div>
        <label htmlFor="email" className="field-label">Correo</label>
        <input id="email" name="email" type="email" autoComplete="email" required className="field-input" />
      </div>
      <div>
        <label htmlFor="password" className="field-label">Contraseña</label>
        <PasswordInput id="password" name="password" autoComplete="current-password" required />
        <p className="mt-2 text-right text-sm">
          <Link href="/recuperar" className="text-link">¿Olvidaste tu contraseña?</Link>
        </p>
      </div>
      <button type="submit" disabled={pending} className="btn-gold disabled:opacity-60">
        {pending ? "Iniciando sesión…" : "Iniciar sesión"}
      </button>
      <p className="text-center text-sm text-muted">
        ¿No tienes cuenta?{" "}
        <Link href={from ? `/registro?from=${encodeURIComponent(from)}` : "/registro"} className="text-link">Regístrate</Link>
      </p>
    </form>
  );
}
