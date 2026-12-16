/**
 * Errores debajo de cada campo (A11Y-21).
 * El campo con error lleva aria-invalid y apunta a su mensaje con
 * aria-describedby; al enviar, el foco va al primer campo con error, así el
 * lector de pantalla lee el mensaje junto con la etiqueta.
 */
export type FieldErrors = Partial<Record<string, string>>;

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const PHONE_RE = /^[0-9+ ()-]{10,20}$/;

export function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-2 flex items-start gap-2 text-sm text-red-300">
      <svg viewBox="0 0 16 16" className="mt-[0.2rem] h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
        <circle cx="8" cy="8" r="6.5" />
        <path d="M8 4.5v4M8 11h.01" strokeLinecap="round" />
      </svg>
      <span>{message}</span>
    </p>
  );
}

/** Une los ids de ayuda y de error para aria-describedby. */
export function describedBy(...ids: (string | false | undefined)[]) {
  return ids.filter(Boolean).join(" ") || undefined;
}

/** Lleva el foco al primer campo con error, en el orden del formulario. */
export function focusFirstError(form: HTMLFormElement, errors: FieldErrors) {
  const first = Array.from(form.elements).find(
    (el): el is HTMLInputElement => el instanceof HTMLInputElement && !!errors[el.name],
  );
  first?.focus();
}

/** Quita el error de un campo en cuanto la persona lo corrige. */
export function clearOnInput(setErrors: React.Dispatch<React.SetStateAction<FieldErrors>>) {
  return (e: React.FormEvent<HTMLFormElement>) => {
    const name = (e.target as HTMLInputElement).name;
    if (name) setErrors((prev) => (prev[name] ? { ...prev, [name]: undefined } : prev));
  };
}
