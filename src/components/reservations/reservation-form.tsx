"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore, useTransition } from "react";
import { FormError } from "@/components/auth/auth-card";
import { useSession } from "@/lib/auth-client";
import { createReservationAction, getAvailabilityAction, type ReservationInput } from "@/lib/reservations/actions";
import type { AvailabilityResult } from "@/lib/reservations/availability";
import { OCCASION_LABEL } from "@/lib/reservations/labels";
import { addDays, capitalize, formatLongDate, isIsoDate, restaurantNow } from "@/lib/reservations/time";
import { formatTime } from "@/lib/hours";
import { whatsappUrl } from "@/lib/legal";

const subscribeNoop = () => () => {};

type Props = { maxPartySize: number; maxDaysAhead: number; phone: string | null };

type Slots = AvailabilityResult | { ok: false; reason: "error"; message: string } | null;

const personas = (n: number) => `${n} ${n === 1 ? "persona" : "personas"}`;

export function ReservationForm({ maxPartySize, maxDaysAhead, phone: restaurantPhone }: Props) {
  const { data: session, isPending: sessionLoading } = useSession();
  const today = useSyncExternalStore(subscribeNoop, () => restaurantNow().date, () => null);
  const [date, setDate] = useState("");
  const [partySize, setPartySize] = useState(2);
  const [time, setTime] = useState<string | null>(null);
  const [availability, setAvailability] = useState<Slots>(null);
  const [loadingSlots, startLoading] = useTransition();
  const [submitting, startSubmit] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<{ code: string; guest: boolean } | null>(null);
  const restored = useRef(false);

  const tel = restaurantPhone?.replace(/[^\d+]/g, "");

  function loadSlots(nextDate: string, nextParty: number) {
    setTime(null);
    setError(null);
    // Mientras se escribe el año, el campo manda fechas como "0002-12-21": no consultamos hasta que sea válida.
    if (!nextDate || !isIsoDate(nextDate)) return setAvailability(null);
    startLoading(async () => {
      try {
        const result = await getAvailabilityAction(nextDate, nextParty);
        setAvailability(result);
      } catch {
        setAvailability({ ok: false, reason: "error", message: "No pudimos cargar los horarios." });
      }
    });
  }

  // Al volver de iniciar sesión: recupera fecha, personas y hora de la URL.
  useEffect(() => {
    if (restored.current) return;
    restored.current = true;
    const q = new URLSearchParams(window.location.search);
    const f = q.get("fecha");
    const p = Number(q.get("personas"));
    if (!f || !isIsoDate(f)) return;
    const party = p >= 1 && p <= maxPartySize ? p : 2;
    const hora = q.get("hora");
    startLoading(async () => {
      let result: Slots;
      try {
        result = await getAvailabilityAction(f, party);
      } catch {
        result = { ok: false, reason: "error", message: "No pudimos cargar los horarios." };
      }
      // Todo junto, después de la consulta, para que fecha y horarios lleguen al mismo tiempo.
      setDate(f);
      setPartySize(party);
      setAvailability(result);
      if (hora && result.ok && result.slots.some((sl) => sl.time === hora && sl.available)) setTime(hora);
    });
  }, [maxPartySize]);

  // Regreso a /reservar con la selección actual, para el login.
  const back = encodeURIComponent(`/reservar?fecha=${date}&personas=${partySize}${time ? `&hora=${time}` : ""}`);

  const slotsCount = availability?.ok ? availability.slots.filter((sl) => sl.available).length : 0;
  const status = loadingSlots
    ? "Buscando horarios…"
    : availability?.ok && isIsoDate(date)
      ? time
        ? `Elegiste ${formatTime(time)}.`
        : `${slotsCount} ${slotsCount === 1 ? "horario disponible" : "horarios disponibles"} para el ${formatLongDate(date)}.`
      : availability && !availability.ok
        ? availability.message
        : "";

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!time) return;
    const form = new FormData(e.currentTarget);
    setError(null);
    startSubmit(async () => {
      try {
        const res = await createReservationAction({
          date,
          time,
          partySize,
          phone: String(form.get("phone") ?? ""),
          occasion: String(form.get("occasion") ?? "") as ReservationInput["occasion"],
          specialRequest: String(form.get("specialRequest") ?? ""),
          name: session ? undefined : String(form.get("name") ?? ""),
          email: session ? undefined : String(form.get("email") ?? ""),
          privacy: session ? undefined : form.get("privacy") === "on",
        });
        if (res.ok) setDone({ code: res.code, guest: !session });
        else {
          // Si el horario se llenó, refrescamos la disponibilidad.
          if (res.slotsChanged) loadSlots(date, partySize);
          setError(res.message);
        }
      } catch {
        setError(`No pudimos confirmar tu reservación. Intenta de nuevo${restaurantPhone ? ` o llámanos al ${restaurantPhone}` : ""}.`);
      }
    });
  }

  const wa = whatsappUrl("Hola, quiero reservar en Amaru para un grupo");
  const callUs = tel ? (
    <>
      {" al "}
      <a href={`tel:${tel}`} className="text-link">{restaurantPhone}</a>
    </>
  ) : null;

  if (done) {
    return (
      <div className="rounded-2xl border border-gold/40 bg-ink-soft p-8" role="status">
        <p className="eyebrow">Reservación confirmada</p>
        <p className="mt-4 font-display text-4xl">¡Te esperamos!</p>
        <p className="mt-4 text-cream/80">
          {capitalize(formatLongDate(date))} · {formatTime(time!)} · {personas(partySize)}
        </p>
        <p className="mt-2 text-sm text-muted">
          Código de reservación: <span className="font-sans tracking-[0.3em] text-gold">{done.code}</span>
        </p>
        {done.guest ? (
          <>
            <p className="mt-6 text-sm text-cream/80">Guarda tu código. Para cambiar o cancelar, llámanos{callUs}.</p>
            <p className="mt-4 text-sm text-muted">
              ¿Quieres ver y cancelar tus reservaciones en línea? <Link href="/registro" className="text-link">Crea tu cuenta</Link>
            </p>
          </>
        ) : (
          <Link href="/perfil" className="btn-ghost mt-8">
            Ver mis reservaciones
          </Link>
        )}
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-10">
      {/* Anuncia los cambios a quien usa lector de pantalla */}
      <p role="status" className="sr-only">{status}</p>

      {/* Paso 1: fecha y personas */}
      <fieldset className="grid gap-6 sm:grid-cols-2">
        <legend className="sr-only">Fecha y personas</legend>
        <div>
          <label htmlFor="date" className="field-label">Fecha</label>
          <input
            id="date"
            name="fecha"
            type="date"
            required
            value={date}
            min={today ?? undefined}
            max={today ? addDays(today, maxDaysAhead) : undefined}
            onChange={(e) => {
              setDate(e.target.value);
              loadSlots(e.target.value, partySize);
            }}
            className="field-input [color-scheme:dark]"
          />
        </div>
        <div>
          <label htmlFor="partySize" className="field-label">Personas</label>
          <select
            id="partySize"
            name="personas"
            value={partySize}
            aria-describedby="personas-ayuda"
            onChange={(e) => {
              setPartySize(Number(e.target.value));
              loadSlots(date, Number(e.target.value));
            }}
            className="field-input"
          >
            {Array.from({ length: maxPartySize }, (_, i) => i + 1).map((n) => (
              <option key={n} value={n}>{personas(n)}</option>
            ))}
          </select>
          <p id="personas-ayuda" className="mt-2 text-sm text-muted">
            ¿Más de {maxPartySize}? Llámanos{callUs}
            {wa && (
              <>
                {" o "}
                <a href={wa} target="_blank" rel="noopener noreferrer" className="text-link">
                  escríbenos por WhatsApp<span className="sr-only"> (se abre en otra pestaña)</span>
                </a>
              </>
            )}
            .
          </p>
        </div>
      </fieldset>

      {/* Paso 2: hora */}
      <fieldset aria-busy={loadingSlots}>
        <legend id="leyenda-hora" className="field-label">Hora</legend>
        {!date || !isIsoDate(date) ? (
          <p className="text-sm text-muted">Elige una fecha para ver los horarios.</p>
        ) : loadingSlots || !availability ? (
          <div>
            <p className="text-sm text-muted">Buscando horarios…</p>
            <div className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-5" aria-hidden>
              {Array.from({ length: 10 }, (_, i) => (
                <div key={i} className="h-12 animate-pulse rounded-lg bg-cream/5" />
              ))}
            </div>
          </div>
        ) : !availability.ok ? (
          availability.reason === "error" ? (
            <div role="alert" className="text-sm text-cream/80">
              <p>
                {availability.message} Intenta de nuevo o llámanos{callUs}.
              </p>
              <button type="button" onClick={() => loadSlots(date, partySize)} className="btn-ghost mt-4 !px-5 !py-2.5">
                Reintentar
              </button>
            </div>
          ) : (
            <p className="text-sm text-cream/80">{availability.message}</p>
          )
        ) : (
          <div role="radiogroup" aria-labelledby="leyenda-hora" className="grid grid-cols-3 gap-3 sm:grid-cols-5">
            {availability.slots.map((slot) => (
              <button
                key={slot.time}
                type="button"
                role="radio"
                disabled={!slot.available}
                aria-checked={time === slot.time}
                onClick={() => setTime(slot.time)}
                className={`rounded-lg border px-2 py-3 text-sm transition ${
                  time === slot.time
                    ? "border-gold bg-gold text-ink"
                    : slot.available
                      ? "border-cream/30 hover:border-gold hover:text-gold"
                      : "cursor-not-allowed border-cream/5 text-muted/50 line-through"
                }`}
              >
                {formatTime(slot.time)}
                {!slot.available && <span className="sr-only"> (lleno)</span>}
              </button>
            ))}
          </div>
        )}
      </fieldset>

      {/* Paso 3: datos y confirmación */}
      {time && !sessionLoading && (
        <fieldset className="flex flex-col gap-6 border-t border-cream/10 pt-10">
          <legend className="sr-only">Tus datos</legend>
          {session ? (
            <p className="text-sm text-muted">
              Reservando como <span className="text-cream">{session.user.name}</span>
            </p>
          ) : (
            <>
              <p className="text-sm text-muted">
                ¿Ya tienes cuenta? <Link href={`/login?from=${back}`} className="text-link">Inicia sesión</Link> y tus datos se llenan solos.
              </p>
              <div className="grid gap-6 sm:grid-cols-2">
                <div>
                  <label htmlFor="name" className="field-label">Nombre</label>
                  <input id="name" name="name" autoComplete="name" required minLength={2} maxLength={80} className="field-input" />
                </div>
                <div>
                  <label htmlFor="email" className="field-label">Correo</label>
                  <input id="email" name="email" type="email" autoComplete="email" required maxLength={160} className="field-input" />
                </div>
              </div>
            </>
          )}
          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <label htmlFor="phone" className="field-label">Teléfono de contacto</label>
              <input
                id="phone"
                name="phone"
                type="tel"
                autoComplete="tel"
                required
                pattern="[0-9+ \(\)\-]{10,20}"
                aria-describedby="phone-ayuda"
                defaultValue={session?.user.phone ?? ""}
                className="field-input"
              />
              <p id="phone-ayuda" className="mt-2 text-sm text-muted">10 dígitos, por ejemplo 81 1234 5678.</p>
            </div>
            <div>
              <label htmlFor="occasion" className="field-label">Ocasión (opcional)</label>
              <select id="occasion" name="occasion" defaultValue="" className="field-input">
                <option value="">Sin ocasión especial</option>
                {Object.entries(OCCASION_LABEL).map(([value, label]) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label htmlFor="specialRequest" className="field-label">Solicitud especial (opcional)</label>
            <textarea id="specialRequest" name="specialRequest" maxLength={500} rows={3} className="field-input" />
          </div>
          {!session && (
            <label className="flex items-start gap-3 text-sm text-cream/80">
              <input type="checkbox" name="privacy" required className="mt-1 h-4 w-4 shrink-0 accent-[var(--gold)]" />
              <span>
                Acepto el{" "}
                <Link href="/aviso-de-privacidad" target="_blank" className="text-link">
                  Aviso de privacidad<span className="sr-only"> (se abre en otra pestaña)</span>
                </Link>
                .
              </span>
            </label>
          )}
          <FormError message={error} />
          <div>
            <p className="mb-3 text-cream/80">
              {capitalize(formatLongDate(date))} · {formatTime(time)} · {personas(partySize)}
            </p>
            <button type="submit" disabled={submitting} className="btn-gold disabled:opacity-60">
              {submitting ? "Confirmando…" : "Confirmar reservación"}
            </button>
          </div>
        </fieldset>
      )}
      {!time && <FormError message={error} />}
    </form>
  );
}
