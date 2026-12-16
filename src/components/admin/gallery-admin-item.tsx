"use client";

import { useState } from "react";
import { CloudImage } from "@/components/media/cloud-image";
import type { PhotoCategory } from "@/db/schema";
import {
  archiveGalleryImageAction,
  deleteGalleryImageAction,
  moveGalleryImageAction,
  setHeroImageAction,
  updateGalleryImageAction,
} from "@/lib/admin/image-actions";
import { PHOTO_CATEGORIES, PHOTO_CATEGORY_LABEL } from "@/lib/photo-categories";
import { ICON_BTN, TEXT_BTN } from "./admin-ui";
import { Drawer } from "./drawer";
import { ActionMessage, useAdminAction } from "./use-admin-action";

type Item = {
  id: number;
  publicId: string;
  alt: string;
  isPermissionCleared: boolean;
  category: PhotoCategory;
};

type Props = {
  item: Item;
  archived: boolean;
  isHero: boolean;
  menuItemId: number | null;
  menuItemName: string | null;
  menuOptions: { id: number; label: string }[];
  /** Solo cuando se ve un tipo completo en su orden. */
  move: { isFirst: boolean; isLast: boolean } | null;
};

const ROUND_BTN =
  "flex h-9 w-9 items-center justify-center rounded-full border border-cream/15 text-sm text-cream/80 transition hover:border-gold hover:text-gold disabled:opacity-30";

/** Tarjeta de una foto: miniatura, estado y acciones. La edición se abre en una ventana lateral. */
export function GalleryAdminItem({ item, archived, isHero, menuItemId, menuItemName, menuOptions, move }: Props) {
  const { pending, message, run } = useAdminAction();
  const [open, setOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  function toggleVisible() {
    run(() => updateGalleryImageAction(item.id, { alt: item.alt, isPermissionCleared: !item.isPermissionCleared, category: item.category }));
  }

  return (
    <li className="flex flex-col overflow-hidden rounded-xl border border-cream/10 bg-ink" aria-busy={pending}>
      <button type="button" onClick={() => !archived && setOpen(true)} disabled={archived} className={`relative block aspect-square ${item.isPermissionCleared && !archived ? "" : "opacity-50"}`}>
        <CloudImage publicId={item.publicId} alt={item.alt} sizes="(min-width: 1280px) 16rem, (min-width: 768px) 25vw, 50vw" />
        <span className="sr-only">Editar foto: {item.alt}</span>
        {isHero && (
          <span className="absolute left-2 top-2 rounded-full bg-gold px-2 py-0.5 text-[10px] uppercase tracking-[0.2em] text-ink">Portada</span>
        )}
      </button>

      <div className="flex flex-1 flex-col gap-3 p-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] uppercase tracking-[0.2em] text-muted">{PHOTO_CATEGORY_LABEL[item.category]}</span>
          {archived ? (
            <span className="text-[11px] uppercase tracking-[0.2em] text-muted">Archivada</span>
          ) : (
            <label className="flex cursor-pointer items-center gap-2 text-xs text-cream/80">
              <input type="checkbox" checked={item.isPermissionCleared} disabled={pending} onChange={toggleVisible} className="accent-[var(--gold)]" />
              Visible
            </label>
          )}
        </div>
        <p className="line-clamp-2 text-xs text-cream/70">{item.alt}</p>
        {menuItemName && <p className="text-xs text-gold-soft">En el menú: {menuItemName}</p>}

        {archived ? (
          <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-2">
            <button type="button" disabled={pending} onClick={() => run(() => archiveGalleryImageAction(item.id, false))} className={`${TEXT_BTN} text-gold-soft hover:text-gold`}>
              Restaurar
            </button>
            {!confirmDelete ? (
              <button type="button" onClick={() => setConfirmDelete(true)} className={`${TEXT_BTN} text-muted hover:text-red-200`}>
                Eliminar
              </button>
            ) : (
              <span className="flex flex-wrap items-center gap-2 text-xs">
                <span className="text-cream/80">Se borra para siempre. ¿Seguro?</span>
                <button type="button" disabled={pending} onClick={() => run(() => deleteGalleryImageAction(item.id))} className="rounded-full border border-red-400/40 px-3 py-1 uppercase tracking-[0.15em] text-red-200">
                  Sí, eliminar
                </button>
                <button type="button" onClick={() => setConfirmDelete(false)} className="uppercase tracking-[0.15em] text-muted">No</button>
              </span>
            )}
          </div>
        ) : (
          <div className="mt-auto flex items-center gap-1.5">
            <button type="button" onClick={() => setOpen(true)} className={ICON_BTN}>Editar</button>
            <button
              type="button"
              disabled={pending}
              onClick={() => run(() => setHeroImageAction(isHero ? null : item.id), isHero ? "Portada quitada" : "Ahora es la portada")}
              className={`${ROUND_BTN} ${isHero ? "!border-gold !text-gold" : ""}`}
              title={isHero ? "Quitar de portada" : "Usar de portada"}
              aria-label={isHero ? "Quitar de portada" : "Usar de portada"}
            >
              ★
            </button>
            {move && (
              <>
                <button type="button" disabled={pending || move.isFirst} onClick={() => run(() => moveGalleryImageAction(item.id, -1))} className={ROUND_BTN} title="Mover antes" aria-label="Mover antes">←</button>
                <button type="button" disabled={pending || move.isLast} onClick={() => run(() => moveGalleryImageAction(item.id, 1))} className={ROUND_BTN} title="Mover después" aria-label="Mover después">→</button>
              </>
            )}
            <button type="button" disabled={pending} onClick={() => run(() => archiveGalleryImageAction(item.id, true))} className={`${TEXT_BTN} ml-auto text-muted hover:text-red-200`}>
              Archivar<span className="sr-only"> foto</span>
            </button>
          </div>
        )}
        <ActionMessage message={message} />
      </div>

      <Drawer open={open} onClose={() => setOpen(false)} title="Editar foto">
        <PhotoForm item={item} menuItemId={menuItemId} menuOptions={menuOptions} onSaved={() => setOpen(false)} />
      </Drawer>
    </li>
  );
}

function PhotoForm({ item, menuItemId, menuOptions, onSaved }: { item: Item; menuItemId: number | null; menuOptions: { id: number; label: string }[]; onSaved: () => void }) {
  const { pending, message, run } = useAdminAction();
  const [category, setCategory] = useState<PhotoCategory>(item.category);
  const [visible, setVisible] = useState(item.isPermissionCleared);
  const isDishPhoto = category === "platillos" || category === "bebidas";

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const menu = String(f.get("menuItemId") ?? "");
    run(
      () =>
        updateGalleryImageAction(item.id, {
          alt: String(f.get("alt") ?? ""),
          isPermissionCleared: visible,
          category,
          menuItemId: isDishPhoto ? (menu ? Number(menu) : null) : null,
        }),
      undefined,
      onSaved,
    );
  }

  const p = `img-${item.id}`;
  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-5" aria-busy={pending}>
      <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-cream/10">
        <CloudImage publicId={item.publicId} alt={item.alt} sizes="36rem" className="!object-contain" />
      </div>
      <div>
        <label htmlFor={`${p}-alt`} className="field-label">Descripción</label>
        <input id={`${p}-alt`} name="alt" defaultValue={item.alt} required minLength={3} maxLength={200} className="field-input" />
        <p className="mt-1 text-xs text-muted">Lo que se ve en la foto. Ayuda a quien usa lector de pantalla.</p>
      </div>
      <div>
        <label htmlFor={`${p}-cat`} className="field-label">Tipo</label>
        <select id={`${p}-cat`} value={category} onChange={(e) => setCategory(e.target.value as PhotoCategory)} className="field-input">
          {PHOTO_CATEGORIES.map((c) => (
            <option key={c.value} value={c.value}>{c.label}</option>
          ))}
        </select>
      </div>
      {isDishPhoto && (
        <div>
          <label htmlFor={`${p}-menu`} className="field-label">Platillo</label>
          <select id={`${p}-menu`} name="menuItemId" defaultValue={menuItemId ?? ""} className="field-input">
            <option value="">Ninguno</option>
            {menuOptions.map((m) => (
              <option key={m.id} value={m.id}>{m.label}</option>
            ))}
          </select>
        </div>
      )}
      <label className="flex items-center gap-3 text-sm text-cream/80">
        <input type="checkbox" checked={visible} onChange={(e) => setVisible(e.target.checked)} className="h-4 w-4 accent-[var(--gold)]" />
        <span>Visible en el sitio <span className="text-muted">(si la ocultas, se quita de la portada y del platillo)</span></span>
      </label>
      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" disabled={pending} className="btn-gold !px-6 !py-3 text-xs disabled:opacity-60">
          {pending ? "Guardando…" : "Guardar cambios"}
        </button>
        <ActionMessage message={message} />
      </div>
    </form>
  );
}
