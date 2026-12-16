"use client";

import { useState } from "react";
import type { ReservationStatus } from "@/db/schema";
import { setReservationStatusAction } from "@/lib/admin/reservation-actions";
import { ICON_BTN } from "./admin-ui";
import { Drawer } from "./drawer";
import { ReservationStatusControl } from "./reservation-status";
import { TableAssign } from "./tables-admin";
import { ActionMessage, useAdminAction } from "./use-admin-action";

export type ReservationRow = {
  id: number;
  code: string;
  /** Texto ya formateado, p. ej. "Viernes 18 de diciembre · 8:30 p.m." */
  when: string;
  partySize: number;
  tableId: number | null;
  status: ReservationStatus;
  statusLabel: string;
  occasionLabel: string | null;
  specialRequest: string | null;
  contactName: string;
  contactPhone: string | null;
  email: string | null;
  isGuest: boolean;
};

/** Acción rápida desde la tabla: lo que normalmente sigue para cada estado. */
const QUICK: Partial<Record<ReservationStatus, { next: ReservationStatus; label: string }>> = {
  pending: { next: "confirmed", label: "Confirmar" },
  confirmed: { next: "completed", label: "Llegó" },
};

export function ReservationRowActions({ r, tables }: { r: ReservationRow; tables: { id: number; name: string; seats: number }[] }) {
  const { pending, message, run } = useAdminAction();
  const [open, setOpen] = useState(false);
  const quick = QUICK[r.status];
  return (
    <div className="flex flex-wrap items-center justify-end gap-2">
      {quick && (
        <button type="button" disabled={pending} onClick={() => run(() => setReservationStatusAction(r.id, quick.next))} className={`${ICON_BTN} !border-gold/40 !text-gold-soft hover:!bg-gold hover:!text-ink`}>
          {quick.label}
          <span className="sr-only"> ({r.contactName})</span>
        </button>
      )}
      <button type="button" onClick={() => setOpen(true)} className={ICON_BTN}>
        Detalles<span className="sr-only"> de {r.contactName}</span>
      </button>
      <div className="w-full text-right empty:hidden"><ActionMessage message={message} /></div>
      <Drawer open={open} onClose={() => setOpen(false)} title={r.contactName}>
        <div className="flex flex-col gap-8 text-sm">
          <dl className="grid grid-cols-2 gap-x-6 gap-y-4">
            <div className="col-span-2">
              <dt className="field-label">Cuándo</dt>
              <dd className="text-base text-cream">{r.when}</dd>
            </div>
            <div>
              <dt className="field-label">Personas</dt>
              <dd className="text-base text-cream">{r.partySize}</dd>
            </div>
            <div>
              <dt className="field-label">Código</dt>
              <dd className="font-sans text-base tracking-[0.2em] text-gold-soft">{r.code}</dd>
            </div>
            <div className="col-span-2">
              <dt className="field-label">Contacto</dt>
              <dd className="flex flex-col gap-1 text-cream/90">
                {r.contactPhone && <a href={`tel:${r.contactPhone}`} className="hover:text-gold">{r.contactPhone}</a>}
                {r.email && <a href={`mailto:${r.email}`} className="break-all hover:text-gold">{r.email}</a>}
                <span className="text-muted">{r.isGuest ? "Reservó sin cuenta" : "Tiene cuenta en el sitio"}</span>
              </dd>
            </div>
            {(r.occasionLabel || r.specialRequest) && (
              <div className="col-span-2">
                <dt className="field-label">Ocasión y comentarios</dt>
                <dd className="text-cream/90">
                  {r.occasionLabel && <span className="text-gold-soft">{r.occasionLabel}. </span>}
                  {r.specialRequest}
                </dd>
              </div>
            )}
          </dl>
          <div className="border-t border-cream/10 pt-6">
            <p className="field-label">Estado: {r.statusLabel}</p>
            <div className="mt-3">
              <ReservationStatusControl id={r.id} status={r.status} />
            </div>
          </div>
          {tables.length > 0 && (
            <div className="border-t border-cream/10 pt-6">
              <TableAssign reservationId={r.id} tableId={r.tableId} partySize={r.partySize} tables={tables} />
            </div>
          )}
        </div>
      </Drawer>
    </div>
  );
}
