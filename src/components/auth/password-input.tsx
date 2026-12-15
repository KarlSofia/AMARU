"use client";

import { useState } from "react";

type Props = Omit<React.InputHTMLAttributes<HTMLInputElement>, "type" | "className"> & { id: string };

/** Campo de contraseña con botón para mostrarla u ocultarla. */
export function PasswordInput(props: Props) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="relative">
      <input {...props} type={visible ? "text" : "password"} className="field-input pr-24" />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        aria-controls={props.id}
        aria-pressed={visible}
        className="absolute inset-y-0 right-0 flex min-w-11 items-center px-4 text-xs uppercase tracking-[0.2em] text-muted transition hover:text-gold"
      >
        {visible ? "Ocultar" : "Mostrar"}
        <span className="sr-only"> contraseña</span>
      </button>
    </div>
  );
}
