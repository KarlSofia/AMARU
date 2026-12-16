"use client";

import { useState } from "react";
import type { TableShape, TableZone } from "@/db/schema";
import {
  archiveTableAction,
  assignTableAction,
  loadSuggestedLayoutAction,
  saveTableAction,
  setTableActiveAction,
} from "@/lib/admin/table-actions";
import { SHAPES, ZONES, suggestedMinSeats } from "@/lib/tables";
import { Drawer } from "./drawer";
import { ICON_BTN, TEXT_BTN } from "./admin-ui";
import { TableIcon } from "./table-icon";
import { ActionMessage, useAdminAction } from "./use-admin-action";

type Table = { id: number; name: string; shape: TableShape; zone: TableZone; seats: number; minSeats: number; isActive: boolean };

/* ─────────── Formulario de mesa (nueva o editar) ─────────── */

export function TableForm({ table, nextName, onSaved }: { table?: Table; nextName?: string; onSaved?: () => void }) {
  const { pending, message, run } = useAdminAction();
  const [shape, setShape] = useState<TableShape>(table?.shape ?? "round");
  const [seats, setSeats] = useState(table?.seats ?? 4);
  const [minSeats, setMinSeats] = useState(table?.minSeats ?? 1);
  const preset = SHAPES.find((x) => x.value === shape)!;

  function changeShape(value: TableShape) {
    setShape(value);
    if (!table) {
      // En una mesa nueva, sugerimos sillas y mínimo según el tipo.
      const p = SHAPES.find((x) => x.value === value)!;
      setSeats(p.seats);
      setMinSeats(suggestedMinSeats(p.seats));
    }
  }

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    run(
      () =>
        saveTableAction(table?.id ?? null, {
          name: String(f.get("name") ?? ""),
          shape,
          zone: String(f.get("zone")) as TableZone,
          seats: String(seats),
          minSeats: String(minSeats),
          isActive: f.get("isActive") === "on",
        }),
      undefined,
      onSaved,
    );
  }

  const p = table ? `t-${table.id}` : "t-new";
  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-5" aria-busy={pending}>
      <div>
        <label htmlFor={`${p}-name`} className="field-label">Nombre</label>
        <input id={`${p}-name`} name="name" defaultValue={table?.name ?? nextName} required maxLength={40} className="field-input" />
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor={`${p}-shape`} className="field-label">Tipo</label>
          <select id={`${p}-shape`} value={shape} onChange={(e) => changeShape(e.target.value as TableShape)} className="field-input">
            {SHAPES.map((x) => (
              <option key={x.value} value={x.value}>{x.label}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor={`${p}-zone`} className="field-label">Zona</label>
          <select id={`${p}-zone`} name="zone" defaultValue={table?.zone ?? "salon"} className="field-input">
            {ZONES.map((z) => (
              <option key={z.value} value={z.value}>{z.label}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor={`${p}-seats`} className="field-label">Sillas</label>
          <input
            id={`${p}-seats`}
            type="number"
            min={1}
            max={30}
            required
            value={seats}
            list={`${p}-seat-options`}
            onChange={(e) => setSeats(Number(e.target.value))}
            className="field-input"
          />
          <datalist id={`${p}-seat-options`}>
            {preset.options.map((o) => (
              <option key={o} value={o} />
            ))}
          </datalist>
        </div>
        <div>
          <label htmlFor={`${p}-min`} className="field-label">Mínimo de personas</label>
          <input id={`${p}-min`} type="number" min={1} max={seats || 1} required value={minSeats} onChange={(e) => setMinSeats(Number(e.target.value))} className="field-input" />
        </div>
      </div>

      <div className="flex items-center gap-4 rounded-xl bg-cream/[0.03] p-4">
        <TableIcon shape={shape} seats={seats || 1} className="h-14 w-14 shrink-0" />
        <p className="text-sm text-muted">
          {preset.hint} Se reserva para grupos de {minSeats} a {seats} personas.
        </p>
      </div>
      <label className="flex items-center gap-3 text-sm text-cream/80">
        <input type="checkbox" name="isActive" defaultChecked={table?.isActive ?? true} className="h-4 w-4 accent-[var(--gold)]" />
        <span>Activa <span className="text-muted">(desmárcala si está en mantenimiento o apartada)</span></span>
      </label>
      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" disabled={pending} className="btn-gold !px-6 !py-3 text-xs disabled:opacity-60">
          {pending ? "Guardando…" : table ? "Guardar cambios" : "Agregar mesa"}
        </button>
        <ActionMessage message={message} />
      </div>
    </form>
  );
}

export function NewTableButton({ nextName }: { nextName: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="btn-gold !px-5 !py-3 text-xs">+ Nueva mesa</button>
      <Drawer open={open} onClose={() => setOpen(false)} title="Nueva mesa">
        <TableForm nextName={nextName} onSaved={() => setOpen(false)} />
      </Drawer>
    </>
  );
}

export function TableRowActions({ table, archived }: { table: Table; archived: boolean }) {
  const { pending, message, run } = useAdminAction();
  const [open, setOpen] = useState(false);
  return (
    <div className="flex flex-wrap items-center justify-end gap-2">
      {!archived && (
        <>
          <button type="button" disabled={pending} onClick={() => run(() => setTableActiveAction(table.id, !table.isActive))} className={ICON_BTN}>
            {table.isActive ? "Desactivar" : "Activar"}
            <span className="sr-only"> {table.name}</span>
          </button>
          <button type="button" onClick={() => setOpen(true)} className={ICON_BTN}>
            Editar<span className="sr-only"> {table.name}</span>
          </button>
        </>
      )}
      <button
        type="button"
        disabled={pending}
        onClick={() => run(() => archiveTableAction(table.id, !archived))}
        className={`${TEXT_BTN} ml-1 ${archived ? "text-gold-soft hover:text-gold" : "text-muted hover:text-red-200"}`}
      >
        {archived ? "Restaurar" : "Archivar"}
        <span className="sr-only"> {table.name}</span>
      </button>
      <div className="w-full text-right empty:hidden"><ActionMessage message={message} /></div>
      <Drawer open={open} onClose={() => setOpen(false)} title="Editar mesa">
        <TableForm table={table} onSaved={() => setOpen(false)} />
      </Drawer>
    </div>
  );
}

/* ─────────── Distribución sugerida ─────────── */

export function LoadLayoutButton() {
  const { pending, message, run } = useAdminAction();
  return (
    <div className="flex flex-wrap items-center gap-4">
      <button type="button" disabled={pending} onClick={() => run(() => loadSuggestedLayoutAction(), "Distribución cargada")} className="btn-gold !px-5 !py-2 text-xs disabled:opacity-60">
        Cargar distribución sugerida
      </button>
      <ActionMessage message={message} />
    </div>
  );
}

/* ─────────── Mesa de una reservación (agenda) ─────────── */

export function TableAssign({
  reservationId,
  tableId,
  partySize,
  tables,
}: {
  reservationId: number;
  tableId: number | null;
  partySize: number;
  tables: { id: number; name: string; seats: number }[];
}) {
  const { pending, message, run } = useAdminAction();
  return (
    <div className="flex flex-wrap items-center gap-2 text-xs">
      <label htmlFor={`mesa-${reservationId}`} className="uppercase tracking-[0.2em] text-muted">Mesa</label>
      <select
        id={`mesa-${reservationId}`}
        value={tableId ?? ""}
        disabled={pending}
        onChange={(e) => run(() => assignTableAction(reservationId, e.target.value ? Number(e.target.value) : null), "Mesa cambiada")}
        className="rounded-full border border-cream/20 bg-ink-soft px-3 py-1 text-cream"
      >
        <option value="">Sin mesa</option>
        {tables.map((t) => (
          <option key={t.id} value={t.id} disabled={t.seats < partySize}>
            {t.name} · {t.seats} sillas
          </option>
        ))}
      </select>
      <ActionMessage message={message} />
    </div>
  );
}
