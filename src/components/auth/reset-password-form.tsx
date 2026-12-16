"use client";

import Link from "next/link";
import { useState } from "react";
import { resetPassword } from "@/lib/auth-client";
import { FormError } from "./auth-card";
import { describedBy, FieldError } from "./field-error";
import { PasswordInput } from "./password-input";
import { useQueryParam } from "./use-from";

export function ResetPasswordForm() {
  // El enlace del correo pasa por el servidor de autenticación y llega aquí
  // con ?token=… si es válido o con ?error=INVALID_TOKEN si venció o ya se usó.
  const token = useQueryParam("token");
  const linkError = useQueryParam("error");
  const [error, setError] = useState<string | null>(null);
  const [passError, setPassError] = useState<string | undefined>();
  const [pending, setPending] = useState(false);
  const [done, setDone] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!token) return;
    setError(null);
    const formEl = e.currentTarget;
    const newPassword = String(new FormData(formEl).get("password") ?? "");
    const invalid = !newPassword ? "Escribe tu nueva contraseña." : newPassword.length < 8 ? "La contraseña debe tener al menos 8 caracteres." : undefined;
    setPassError(invalid);
    if (invalid) {
      (formEl.elements.namedItem("password") as HTMLInputElement | null)?.focus();
      return;
    }
    setPending(true);
    const { error } = await resetPassword({ newPassword, token });
    setPending(false);
    if (error) {
      setError(
        error.code === "PASSWORD_TOO_SHORT"
          ? "La contraseña debe tener al menos 8 caracteres."
          : error.code === "INVALID_TOKEN"
            ? "El enlace venció o ya se usó. Pide uno nuevo."
            : "No pudimos cambiar tu contraseña. Intenta de nuevo.",
      );
      return;
    }
    setDone(true);
  }

  if (done) {
    return (
      <div role="status" className="flex flex-col gap-4">
        <p className="text-cream/80">Listo, tu contraseña cambió. Por seguridad cerramos las sesiones que tenías abiertas.</p>
        <Link href="/login" className="btn-gold self-start">Iniciar sesión</Link>
      </div>
    );
  }

  if (linkError || !token) {
    return (
      <div className="flex flex-col gap-4">
        <p className="text-cream/80">
          {linkError
            ? "Este enlace venció o ya se usó. Los enlaces duran 1 hora y sirven una sola vez."
            : "Para elegir una nueva contraseña, abre el enlace que te enviamos por correo."}
        </p>
        <Link href="/recuperar" className="btn-gold self-start">Pedir un enlace nuevo</Link>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} onInput={() => setPassError(undefined)} noValidate method="post" action="/restablecer" className="flex flex-col gap-6">
      <FormError message={error} />
      <div>
        <label htmlFor="password" className="field-label">Nueva contraseña</label>
        <PasswordInput
          id="password"
          name="password"
          autoComplete="new-password"
          required
          minLength={8}
          aria-invalid={!!passError}
          aria-describedby={describedBy(passError && "password-error", "password-ayuda")}
        />
        <FieldError id="password-error" message={passError} />
        <p id="password-ayuda" className="mt-2 text-sm text-muted">Mínimo 8 caracteres.</p>
      </div>
      <button type="submit" disabled={pending} className="btn-gold disabled:opacity-60">
        {pending ? "Guardando…" : "Guardar contraseña"}
      </button>
    </form>
  );
}
