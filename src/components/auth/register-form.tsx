"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { signUp } from "@/lib/auth-client";
import { safeRedirect } from "@/lib/safe-redirect";
import { FormError } from "./auth-card";
import { clearOnInput, describedBy, EMAIL_RE, FieldError, type FieldErrors, focusFirstError, PHONE_RE } from "./field-error";
import { PasswordInput } from "./password-input";
import { useFrom } from "./use-from";

type Values = { name: string; email: string; phone: string; password: string; privacy: boolean };

function validate(v: Values): FieldErrors {
  const errors: FieldErrors = {};
  if (!v.name) errors.name = "Escribe tu nombre.";
  if (!v.email) errors.email = "Escribe tu correo.";
  else if (!EMAIL_RE.test(v.email)) errors.email = "Revisa el correo, por ejemplo nombre@correo.com.";
  if (v.phone && (!PHONE_RE.test(v.phone) || v.phone.replace(/\D/g, "").length < 10))
    errors.phone = "Revisa el teléfono: deben ser al menos 10 dígitos.";
  if (!v.password) errors.password = "Escribe una contraseña.";
  else if (v.password.length < 8) errors.password = "La contraseña debe tener al menos 8 caracteres.";
  if (!v.privacy) errors.privacy = "Para crear tu cuenta necesitas aceptar el Aviso de privacidad.";
  return errors;
}

export function RegisterForm() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [pending, setPending] = useState(false);
  const from = useFrom();

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const formEl = e.currentTarget;
    const form = new FormData(formEl);
    const values: Values = {
      name: String(form.get("name") ?? "").trim(),
      email: String(form.get("email") ?? "").trim(),
      phone: String(form.get("phone") ?? "").trim(),
      password: String(form.get("password") ?? ""),
      privacy: form.get("privacy") === "on",
    };
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length) {
      focusFirstError(formEl, found);
      return;
    }
    setPending(true);
    const { error } = await signUp.email({
      name: values.name,
      email: values.email,
      phone: values.phone || undefined,
      password: values.password,
      // Al confirmar el correo desde el enlace, regresa a su perfil.
      callbackURL: "/perfil?verificado=1",
    });
    setPending(false);
    if (error) {
      if (error.code === "USER_ALREADY_EXISTS" || error.code === "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL") {
        const next = { email: "Ya existe una cuenta con ese correo. Inicia sesión o usa otro correo." };
        setErrors(next);
        focusFirstError(formEl, next);
      } else if (error.code === "PASSWORD_TOO_SHORT") {
        const next = { password: "La contraseña debe tener al menos 8 caracteres." };
        setErrors(next);
        focusFirstError(formEl, next);
      } else {
        setError("No pudimos crear tu cuenta. Intenta de nuevo.");
      }
      return;
    }
    router.replace(safeRedirect(from));
    router.refresh();
  }

  return (
    <form
      onSubmit={onSubmit}
      onInput={clearOnInput(setErrors)}
      noValidate
      method="post"
      action="/registro"
      className="flex flex-col gap-6"
    >
      <FormError message={error} />
      <div>
        <label htmlFor="name" className="field-label">Nombre completo</label>
        <input
          id="name"
          name="name"
          autoComplete="name"
          required
          maxLength={80}
          aria-invalid={!!errors.name}
          aria-describedby={describedBy(errors.name && "name-error")}
          className="field-input"
        />
        <FieldError id="name-error" message={errors.name} />
      </div>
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
        <label htmlFor="phone" className="field-label">Teléfono de contacto (opcional)</label>
        <input
          id="phone"
          name="phone"
          type="tel"
          autoComplete="tel"
          aria-invalid={!!errors.phone}
          aria-describedby={describedBy(errors.phone && "phone-error", "phone-ayuda")}
          className="field-input"
        />
        <FieldError id="phone-error" message={errors.phone} />
        <p id="phone-ayuda" className="mt-2 text-sm text-muted">10 dígitos, por ejemplo 81 1234 5678. Lo usamos para tus reservaciones.</p>
      </div>
      <div>
        <label htmlFor="password" className="field-label">Contraseña</label>
        <PasswordInput
          id="password"
          name="password"
          autoComplete="new-password"
          minLength={8}
          required
          aria-invalid={!!errors.password}
          aria-describedby={describedBy(errors.password && "password-error", "pass-ayuda")}
        />
        <FieldError id="password-error" message={errors.password} />
        <p id="pass-ayuda" className="mt-2 text-sm text-muted">Mínimo 8 caracteres.</p>
      </div>
      <div>
        <label className="flex items-start gap-3 text-sm text-cream/80">
          <input
            type="checkbox"
            name="privacy"
            required
            aria-invalid={!!errors.privacy}
            aria-describedby={describedBy(errors.privacy && "privacy-error")}
            className="mt-1 h-4 w-4 shrink-0 accent-[var(--gold)]"
          />
          <span>
            Acepto el{" "}
            <Link href="/aviso-de-privacidad" target="_blank" className="text-link">
              Aviso de privacidad<span className="sr-only"> (se abre en otra pestaña)</span>
            </Link>
            .
          </span>
        </label>
        <FieldError id="privacy-error" message={errors.privacy} />
      </div>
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
