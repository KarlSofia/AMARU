"use server";

import { and, asc, eq, gte, inArray, ne, sql } from "drizzle-orm";
import { updateTag } from "next/cache";
import type { z } from "zod";
import { db } from "@/db";
import * as s from "@/db/schema";
import { ACTIVE_STATUSES } from "@/lib/reservations/labels";
import { getReservationSettings } from "@/lib/reservations/queries";
import { restaurantNow, toMinutes } from "@/lib/reservations/time";
import { getAdminSession } from "@/lib/session";
import { SUGGESTED_LAYOUT } from "@/lib/tables";
import { type AdminResult, firstIssue, tableSchema } from "./schemas";

const DENIED: AdminResult = { ok: false, message: "Solo administradores." };

export async function saveTableAction(id: number | null, input: z.input<typeof tableSchema>): Promise<AdminResult> {
  if (!(await getAdminSession())) return DENIED;
  const parsed = tableSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: firstIssue(parsed.error) };
  const data = parsed.data;

  const [clash] = await db
    .select({ id: s.restaurantTables.id })
    .from(s.restaurantTables)
    .where(id ? and(eq(s.restaurantTables.name, data.name), ne(s.restaurantTables.id, id)) : eq(s.restaurantTables.name, data.name))
    .limit(1);
  if (clash) return { ok: false, message: `Ya existe una mesa llamada "${data.name}" (revisa también las archivadas).` };

  if (id) {
    await db.update(s.restaurantTables).set(data).where(eq(s.restaurantTables.id, id));
  } else {
    const [{ next }] = await db
      .select({ next: sql<number>`coalesce(max(${s.restaurantTables.sortOrder}), -1)::int + 1` })
      .from(s.restaurantTables);
    await db.insert(s.restaurantTables).values({ ...data, sortOrder: next });
  }
  updateTag("tables");
  return { ok: true };
}

/**
 * Archiva (o restaura) una mesa. Archivada ya no se reserva ni aparece en la agenda,
 * pero sus reservaciones pasadas conservan la mesa. No se archiva si tiene reservaciones próximas.
 */
export async function archiveTableAction(id: number, archive: boolean): Promise<AdminResult> {
  if (!(await getAdminSession())) return DENIED;
  if (archive) {
    const today = restaurantNow().date;
    const [{ n }] = await db
      .select({ n: sql<number>`count(*)::int` })
      .from(s.reservations)
      .where(and(eq(s.reservations.tableId, id), gte(s.reservations.date, today), inArray(s.reservations.status, ACTIVE_STATUSES)));
    if (n > 0) {
      return {
        ok: false,
        message: `Tiene ${n} ${n === 1 ? "reservación próxima" : "reservaciones próximas"}. Cámbialas de mesa en Reservaciones antes de archivarla.`,
      };
    }
  }
  await db.update(s.restaurantTables).set({ archivedAt: archive ? new Date() : null }).where(eq(s.restaurantTables.id, id));
  updateTag("tables");
  return { ok: true };
}

/** Activa o desactiva una mesa (desactivada = no se reserva en línea, por mantenimiento o evento). */
export async function setTableActiveAction(id: number, isActive: boolean): Promise<AdminResult> {
  if (!(await getAdminSession())) return DENIED;
  await db.update(s.restaurantTables).set({ isActive }).where(eq(s.restaurantTables.id, id));
  updateTag("tables");
  return { ok: true };
}

/** Carga la distribución sugerida (solo si todavía no hay mesas). */
export async function loadSuggestedLayoutAction(): Promise<AdminResult> {
  if (!(await getAdminSession())) return DENIED;
  const [{ n }] = await db.select({ n: sql<number>`count(*)::int` }).from(s.restaurantTables);
  if (n > 0) return { ok: false, message: "Ya hay mesas registradas." };
  await db.insert(s.restaurantTables).values(SUGGESTED_LAYOUT.map((t, i) => ({ ...t, sortOrder: i })));
  updateTag("tables");
  return { ok: true };
}

/** Cambia (o quita) la mesa de una reservación desde la agenda. */
export async function assignTableAction(reservationId: number, tableId: number | null): Promise<AdminResult> {
  if (!(await getAdminSession())) return DENIED;
  const [r] = await db.select().from(s.reservations).where(eq(s.reservations.id, reservationId)).limit(1);
  if (!r) return { ok: false, message: "No existe esa reservación." };

  if (tableId !== null) {
    const [table] = await db.select().from(s.restaurantTables).where(eq(s.restaurantTables.id, tableId)).limit(1);
    if (!table || table.archivedAt) return { ok: false, message: "Esa mesa ya no existe." };
    if (table.seats < r.partySize) {
      return { ok: false, message: `${table.name} tiene ${table.seats} sillas y el grupo es de ${r.partySize}.` };
    }

    // ¿Alguien más tiene esa mesa en ese rango de tiempo?
    const { seatingMinutes } = await getReservationSettings();
    const sameTable = await db
      .select({ time: s.reservations.time, contactName: s.reservations.contactName })
      .from(s.reservations)
      .where(
        and(
          eq(s.reservations.tableId, tableId),
          eq(s.reservations.date, r.date),
          ne(s.reservations.id, r.id),
          inArray(s.reservations.status, ACTIVE_STATUSES),
        ),
      )
      .orderBy(asc(s.reservations.time));
    const conflict = sameTable.find((o) => Math.abs(toMinutes(o.time) - toMinutes(r.time)) < seatingMinutes);
    if (conflict) {
      return { ok: false, message: `${table.name} ya está ocupada a las ${conflict.time.slice(0, 5)} (${conflict.contactName}).` };
    }
  }

  await db.update(s.reservations).set({ tableId }).where(eq(s.reservations.id, reservationId));
  return { ok: true };
}
