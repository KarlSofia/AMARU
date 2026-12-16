"use client";

import { useState } from "react";
import { sendVerificationEmail } from "@/lib/auth-client";
import { useQueryParam } from "./use-from";

/** Aviso en el perfil: confirma tu correo (con botón para reenviar) o "correo confirmado". */
export function VerifyEmailNotice({ email, verified }: { email: string; verified: boolean }) {
  const justVerified = useQueryParam("verificado");
  const linkError = useQueryParam("error");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");

  if (verified) {
    return justVerified ? (
      <p role="status" className="mt-4 rounded-lg border border-gold/40 bg-gold/10 px-4 py-3 text-sm text-cream">
        Listo, tu correo quedó confirmado.
      </p>
    ) : null;
  }

  async function resend() {
    setState("sending");
    const { error } = await sendVerificationEmail({ email, callbackURL: "/perfil?verificado=1" });
    setState(error ? "error" : "sent");
  }

  return (
    <div className="mt-4 rounded-lg border border-cream/15 bg-ink-soft px-4 py-3 text-sm text-cream/80">
      <p>
        {linkError
          ? "El enlace para confirmar tu correo venció o ya se usó."
          : "Aún no confirmas tu correo. Te enviamos un enlace al registrarte."}
      </p>
      <p className="mt-2" role="status">
        {state === "sent" ? (
          "Te enviamos un enlace nuevo. Revisa tu bandeja de entrada y la carpeta de spam."
        ) : state === "error" ? (
          "No pudimos enviarlo. Intenta de nuevo en unos minutos."
        ) : (
          <button type="button" onClick={resend} disabled={state === "sending"} className="text-link disabled:opacity-60">
            {state === "sending" ? "Enviando…" : "Enviar enlace de nuevo"}
          </button>
        )}
      </p>
    </div>
  );
}
