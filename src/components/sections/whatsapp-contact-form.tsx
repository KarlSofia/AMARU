"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { describedBy, FieldError, type FieldErrors, PHONE_RE } from "@/components/auth/field-error";
import { restaurantNow } from "@/lib/reservations/time";
import {
  buildContactMessage,
  CONTACT_REASONS,
  type ContactMessage,
  type ContactReason,
  contactWhatsappUrl,
  REASONS_WITH_DETAILS,
} from "@/lib/whatsapp";

type Step = "form" | "preview" | "sent";

const subscribeNoop = () => () => {};
/** Fecha de hoy en Monterrey; solo en el navegador (en el servidor la página se genera antes). */
const getToday = () => restaurantNow().date;

const EMPTY: ContactMessage = { name: "", phone: "", reason: "info", date: "", people: "", message: "" };

function validate(v: ContactMessage, today: string): FieldErrors {
  const e: FieldErrors = {};
  if (v.name.trim().length < 2) e.name = "Escribe tu nombre.";
  if (!PHONE_RE.test(v.phone.trim())) e.phone = "Escribe un teléfono de 10 dígitos.";
  if (REASONS_WITH_DETAILS.includes(v.reason)) {
    if (v.date && v.date < today) e.date = "Elige una fecha de hoy en adelante.";
    const n = Number(v.people);
    if (v.people && (!Number.isInteger(n) || n < 1 || n > 300)) e.people = "Escribe un número de personas entre 1 y 300.";
  }
  if (v.message.trim().length < 5) e.message = "Cuéntanos en qué te ayudamos.";
  return e;
}

/**
 * Formulario → vista previa del mensaje → WhatsApp se abre con el texto listo.
 * Nada se envía desde el sitio: la persona revisa y presiona Enviar en WhatsApp.
 */
export function WhatsAppContactForm({ numberLabel }: { numberLabel: string }) {
  const [step, setStep] = useState<Step>("form");
  const [values, setValues] = useState<ContactMessage>(EMPTY);
  const [errors, setErrors] = useState<FieldErrors>({});
  const headingRef = useRef<HTMLHeadingElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const moved = useRef(false);
  const today = useSyncExternalStore(subscribeNoop, getToday, () => "");
  const withDetails = REASONS_WITH_DETAILS.includes(values.reason);
  const text = buildContactMessage(values);
  const url = contactWhatsappUrl(text);

  // Al cambiar de paso, el foco va al título del paso nuevo (lectores de pantalla y teclado).
  useEffect(() => {
    if (!moved.current) return;
    if (step === "form") formRef.current?.querySelector<HTMLElement>("input, select, textarea")?.focus();
    else headingRef.current?.focus();
  }, [step]);

  function go(next: Step) {
    moved.current = true;
    setStep(next);
  }

  function set<K extends keyof ContactMessage>(key: K, value: ContactMessage[K]) {
    setValues((v) => ({ ...v, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }));
  }

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const found = validate(values, today || getToday());
    setErrors(found);
    const firstKey = (["name", "phone", "date", "people", "message"] as const).find((k) => found[k]);
    if (firstKey) {
      formRef.current?.querySelector<HTMLElement>(`[name="${firstKey}"]`)?.focus();
      return;
    }
    go("preview");
  }

  if (step === "preview") {
    return (
      <div className="rounded-2xl border border-cream/10 bg-ink-soft p-6 md:p-8">
        <h3 ref={headingRef} tabIndex={-1} className="font-display text-3xl focus:outline-none">Así se verá tu mensaje</h3>
        <p className="mt-2 text-sm text-muted">Revísalo. Se abrirá WhatsApp con este texto para que lo envíes al {numberLabel}.</p>
        <div className="mt-6 rounded-2xl rounded-tr-sm border border-gold/20 bg-gold/[0.07] p-5">
          <p className="whitespace-pre-line break-words text-[0.9375rem] leading-relaxed text-cream/90">{text}</p>
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-4">
          {url && (
            <a href={url} target="_blank" rel="noopener noreferrer" onClick={() => go("sent")} className="btn-gold">
              Abrir WhatsApp<span className="sr-only"> (se abre en otra pestaña)</span>
            </a>
          )}
          <button type="button" onClick={() => go("form")} className="btn-ghost">Editar</button>
        </div>
      </div>
    );
  }

  if (step === "sent") {
    return (
      <div className="rounded-2xl border border-gold/30 bg-ink-soft p-6 md:p-8" role="status">
        <svg viewBox="0 0 40 40" className="h-11 w-11 text-gold" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
          <circle cx="20" cy="20" r="18" />
          <path d="M12.5 20.5l5 5 10-11" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <h3 ref={headingRef} tabIndex={-1} className="mt-5 font-display text-3xl focus:outline-none">Se abrió WhatsApp con tu mensaje</h3>
        <p className="mt-3 text-base text-cream/80">
          Revisa la otra pestaña y presiona <strong className="text-cream">Enviar</strong> para que nos llegue. Te respondemos
          en horario de servicio.
        </p>
        <p className="mt-6 text-sm text-muted">
          ¿No se abrió?{" "}
          {url && (
            <a href={url} target="_blank" rel="noopener noreferrer" className="text-link">
              Abrir WhatsApp<span className="sr-only"> (se abre en otra pestaña)</span>
            </a>
          )}
          {" · "}
          <button type="button" onClick={() => go("form")} className="text-link">Editar mis datos</button>
          {" · "}
          <button
            type="button"
            onClick={() => {
              setValues(EMPTY);
              go("form");
            }}
            className="text-link"
          >
            Escribir otro mensaje
          </button>
        </p>
      </div>
    );
  }

  const field = (name: keyof ContactMessage) => ({
    id: `wa-${name}`,
    name,
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": describedBy(errors[name] && `wa-${name}-error`),
  });

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate className="rounded-2xl border border-cream/10 bg-ink-soft p-6 md:p-8">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="wa-name" className="field-label">Nombre</label>
          <input {...field("name")} autoComplete="name" maxLength={80} value={values.name} onChange={(e) => set("name", e.target.value)} className="field-input" />
          <FieldError id="wa-name-error" message={errors.name} />
        </div>
        <div>
          <label htmlFor="wa-phone" className="field-label">Teléfono</label>
          <input {...field("phone")} type="tel" autoComplete="tel" inputMode="tel" maxLength={20} value={values.phone} onChange={(e) => set("phone", e.target.value)} className="field-input" />
          <FieldError id="wa-phone-error" message={errors.phone} />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="wa-reason" className="field-label">Motivo</label>
          <select {...field("reason")} value={values.reason} onChange={(e) => set("reason", e.target.value as ContactReason)} className="field-input">
            {CONTACT_REASONS.map((r) => (
              <option key={r.value} value={r.value}>{r.label}</option>
            ))}
          </select>
        </div>
        {withDetails && (
          <>
            <div>
              <label htmlFor="wa-date" className="field-label">Fecha tentativa <span className="normal-case tracking-normal text-muted">(opcional)</span></label>
              <input {...field("date")} type="date" min={today || undefined} value={values.date} onChange={(e) => set("date", e.target.value)} className="field-input" />
              <FieldError id="wa-date-error" message={errors.date} />
            </div>
            <div>
              <label htmlFor="wa-people" className="field-label">Personas <span className="normal-case tracking-normal text-muted">(opcional)</span></label>
              <input {...field("people")} type="number" inputMode="numeric" min={1} max={300} value={values.people} onChange={(e) => set("people", e.target.value)} className="field-input" />
              <FieldError id="wa-people-error" message={errors.people} />
            </div>
          </>
        )}
        <div className="sm:col-span-2">
          <label htmlFor="wa-message" className="field-label">Mensaje</label>
          <textarea {...field("message")} rows={4} maxLength={500} value={values.message} onChange={(e) => set("message", e.target.value)} className="field-input" />
          <FieldError id="wa-message-error" message={errors.message} />
        </div>
      </div>
      <div className="mt-6 flex flex-wrap items-center gap-4">
        <button type="submit" className="btn-gold">Ver mi mensaje</button>
        <p className="text-sm text-muted">Antes de enviarlo podrás revisarlo.</p>
      </div>
    </form>
  );
}
