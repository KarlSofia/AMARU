import type { Metadata } from "next";
import { ReservationForm } from "@/components/reservations/reservation-form";
import { getRestaurantInfo } from "@/lib/data";
import { getBiggestTableSeats, getReservationSettings } from "@/lib/reservations/queries";

export const metadata: Metadata = {
  title: "Reservar mesa",
  description: "Reserva tu mesa en Amaru, speakeasy en San Pedro Garza García. Elige fecha, personas y hora; no necesitas crear una cuenta.",
};

export default async function ReservePage() {
  const [settings, info, biggestTable] = await Promise.all([getReservationSettings(), getRestaurantInfo(), getBiggestTableSeats()]);
  // Con mesas registradas, el grupo más grande en línea es la mesa más grande.
  const maxPartySize = biggestTable > 0 ? Math.min(settings.maxPartySize, biggestTable) : settings.maxPartySize;
  return (
    <div className="mx-auto max-w-3xl px-6 py-20">
      <p className="eyebrow">Reservaciones</p>
      <h1 className="mt-4 font-display text-5xl md:text-6xl">Reservar mesa</h1>
      <p className="mt-4 max-w-xl text-cream/70">
        Elige la fecha y cuántas personas vienen; te mostramos los horarios disponibles. No necesitas crear una cuenta.
      </p>
      <noscript>
        <p className="mt-6 text-cream/80">
          Para reservar en línea activa JavaScript, o llámanos{info.phone ? ` al ${info.phone}` : ""}.
        </p>
      </noscript>
      <div className="mt-12">
        <ReservationForm maxPartySize={maxPartySize} maxDaysAhead={settings.maxDaysAhead} phone={info.phone} />
      </div>
      {info.reservationPolicy && <p className="mt-12 text-sm text-muted">{info.reservationPolicy}</p>}
    </div>
  );
}
