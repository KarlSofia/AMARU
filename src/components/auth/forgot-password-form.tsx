"use client";

import Link from "next/link";
import { useState } from "react";
import { requestPasswordReset } from "@/lib/auth-client";
import { FormError } from "./auth-card";
import { describedBy, EMAIL_RE, FieldError } from "./field-error";

export function ForgotPasswordForm() {
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [emailError, setEmailError] = useState<string | undefined>();
  const [pending, setPending] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const formEl = e.currentTarget;
    const email = String(new FormData(formEl).get("email") ?? "").trim();
    const invalid = !email ? "Escribe tu correo." : !EMAIL_RE.test(email) ? "Revisa el correo, por ejemplo nombre@correo.com." : undefined;
    setEmailError(invalid);
    if (invalid) {
      (formEl.elements.namedItem("email") as HTMLInputElement | null)?.focus();
      return;
    }
    setPending(true);
    const { error } = await requestPasswordReset({ email, redirectTo: "/restablecer" });
    setPending(false);
    if (error) {
      setError(
        error.status === 429
          ? "Hiciste varias solicitudes seguidas. Espera un minuto e intenta de nuevo."
          : "No pudimos enviar el correo. Intenta de nuevo en unos minutos.",
      );
      return;
    }
    setSentTo(email);
  }

  if (sentTo) {
    return (
      <div role="status" className="flex flex-col gap-4">
        <p className="text-cream/80">
          Si existe una cuenta con <strong className="text-cream">{sentTo}</strong>, te enviamos un enlace para elegir una
          nueva contraseña. Revisa tu bandeja de entrada y la carpeta de spam.
        </p>
        <p className="text-sm text-muted">El enlace vence en 1 hora.</p>
        <p className="mt-4 text-sm">
          <Link href="/login" className="text-link">Volver a iniciar sesión</Link>
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} onInput={() => setEmailError(undefined)} noValidate method="post" action="/recuperar" className="flex flex-col gap-6">
      <p className="text-cream/80">Escribe el correo de tu cuenta y te enviaremos un enlace para elegir una nueva contraseña.</p>
      <FormError message={error} />
      <div>
        <label htmlFor="email" className="field-label">Correo</label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          aria-invalid={!!emailError}
          aria-describedby={describedBy(emailError && "email-error")}
          className="field-input"
        />
        <FieldError id="email-error" message={emailError} />
      </div>
      <button type="submit" disabled={pending} className="btn-gold disabled:opacity-60">
        {pending ? "Enviando…" : "Enviar enlace"}
      </button>
      <p className="text-center text-sm text-muted">
        ¿La recordaste? <Link href="/login" className="text-link">Inicia sesión</Link>
      </p>
    </form>
  );
}
