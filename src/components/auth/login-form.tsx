"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { signIn } from "@/lib/auth-client";
import { safeRedirect } from "@/lib/safe-redirect";
import { AdminAccessNotice } from "./admin-access-notice";
import { FormError } from "./auth-card";
import { clearOnInput, describedBy, EMAIL_RE, FieldError, type FieldErrors, focusFirstError } from "./field-error";
import { PasswordInput } from "./password-input";
import { useFrom, useQueryParam } from "./use-from";

function validate(email: string, password: string): FieldErrors {
  const errors: FieldErrors = {};
  if (!email) errors.email = "Escribe tu correo.";
  else if (!EMAIL_RE.test(email)) errors.email = "Revisa el correo, por ejemplo nombre@correo.com.";
  if (!password) errors.password = "Escribe tu contraseña.";
  return errors;
}

// method="post": si se envía antes de que cargue el JS, la contraseña no viaja en la URL.
export function LoginForm() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [pending, setPending] = useState(false);
  const from = useFrom();
  const denied = useQueryParam("sin-permiso");
  const forAdmin = !!from?.startsWith("/admin");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const formEl = e.currentTarget;
    const form = new FormData(formEl);
    const email = String(form.get("email") ?? "").trim();
    const password = String(form.get("password") ?? "");
    const found = validate(email, password);
    setErrors(found);
    if (Object.keys(found).length) {
      focusFirstError(formEl, found);
      return;
    }
    setPending(true);
    const { error } = await signIn.email({ email, password });
    setPending(false);
    if (error) {
      setError(
        error.status === 401
          ? "Correo o contraseña incorrectos."
          : error.status === 429
            ? "Hiciste varios intentos seguidos. Espera un minuto e intenta de nuevo."
            : "No pudimos iniciar sesión. Intenta de nuevo.",
      );
      return;
    }
    router.replace(safeRedirect(from));
    router.refresh();
  }

  return (
    <>
      {forAdmin && <AdminAccessNotice />}
      {denied && (
        <FormError message="Tu cuenta no tiene permiso para entrar al panel. Inicia sesión con una cuenta de administrador." />
      )}
      <form
        onSubmit={onSubmit}
        onInput={clearOnInput(setErrors)}
        noValidate
        method="post"
        action="/login"
        className={`flex flex-col gap-6 ${denied ? "mt-6" : ""}`}
      >
        <FormError message={error} />
        <div>
          <label htmlFor="email" className="field-label">Correo</label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            aria-invalid={!!errors.email}
            aria-describedby={describedBy(errors.email && "email-error")}
            className="field-input"
          />
          <FieldError id="email-error" message={errors.email} />
        </div>
        <div>
          <label htmlFor="password" className="field-label">Contraseña</label>
          <PasswordInput
            id="password"
            name="password"
            autoComplete="current-password"
            required
            aria-invalid={!!errors.password}
            aria-describedby={describedBy(errors.password && "password-error")}
          />
          <FieldError id="password-error" message={errors.password} />
          <p className="mt-2 text-right text-sm">
            <Link href="/recuperar" className="text-link">¿Olvidaste tu contraseña?</Link>
          </p>
        </div>
        <button type="submit" disabled={pending} className="btn-gold disabled:opacity-60">
          {pending ? "Iniciando sesión…" : forAdmin ? "Entrar al panel" : "Iniciar sesión"}
        </button>
        {!forAdmin && (
          <p className="text-center text-sm text-muted">
            ¿No tienes cuenta?{" "}
            <Link href={from ? `/registro?from=${encodeURIComponent(from)}` : "/registro"} className="text-link">Regístrate</Link>
          </p>
        )}
      </form>
    </>
  );
}
