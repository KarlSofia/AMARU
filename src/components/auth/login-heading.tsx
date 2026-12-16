"use client";

import { useFrom } from "./use-from";

/** Título del login: cambia cuando se viene del panel de administración. */
export function LoginEyebrow() {
  return useFrom()?.startsWith("/admin") ? "Panel de administración" : "Hola de nuevo";
}

export function LoginTitle() {
  return useFrom()?.startsWith("/admin") ? "Acceso al panel" : "Iniciar sesión";
}
