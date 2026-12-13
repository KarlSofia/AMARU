"use client";

import { useState } from "react";
import { CloudImage } from "@/components/media/cloud-image";
import type { PhotoCategory } from "@/db/schema";
import {
  deleteGalleryImageAction,
  moveGalleryImageAction,
  setHeroImageAction,
  updateGalleryImageAction,
} from "@/lib/admin/image-actions";
import { PHOTO_CATEGORIES, PHOTO_CATEGORY_LABEL } from "@/lib/photo-categories";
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
  isHero: boolean;
  menuItemId: number | null;
  menuOptions: { id: number; label: string }[];
  isFirst: boolean;
  isLast: boolean;
};

const ICON_BTN =
  "flex h-8 w-8 items-center justify-center rounded-full border border-cream/15 text-sm text-cream/80 transition hover:border-gold hover:text-gold disabled:opacity-30";

/** Tarjeta compacta de una foto: miniatura, acciones rápidas y edición desplegable. */
export function GalleryAdminItem({ item, isHero, menuItemId, menuOptions, isFirst, isLast }: Props) {
  const { pending, message, run } = useAdminAction();
  const [editing, setEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [category, setCategory] = useState<PhotoCategory>(item.category);
  const isDishPhoto = category === "platillos" || category === "bebidas";

  function toggleVisible() {
    run(() =>
      updateGalleryImageAction(item.id, {
        alt: item.alt,
        isPermissionCleared: !item.isPermissionCleared,
        category: item.category,
      }),
    );
  }

  function onSave(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const menu = String(f.get("menuItemId") ?? "");
    run(
      () =>
        updateGalleryImageAction(item.id, {
          alt: String(f.get("alt") ?? ""),
          isPermissionCleared: item.isPermissionCleared,
          category,
          menuItemId: isDishPhoto ? (menu ? Number(menu) : null) : null,
        }),
      "Guardado",
      () => setEditing(false),
    );
  }

  return (
    <li className="flex flex-col overflow-hidden rounded-xl border border-cream/10 bg-ink" aria-busy={pending}>
      <div className={`relative aspect-square ${item.isPermissionCleared ? "" : "opacity-50"}`}>
        <CloudImage publicId={item.publicId} alt={item.alt} sizes="(min-width: 1280px) 16rem, (min-width: 768px) 25vw, 50vw" />
        {isHero && (
          <span className="absolute left-2 top-2 rounded-full bg-gold px-2 py-0.5 text-[10px] uppercase tracking-[0.2em] text-ink">
            Portada
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-3 p-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] uppercase tracking-[0.2em] text-muted">{PHOTO_CATEGORY_LABEL[item.category]}</span>
          <label className="flex cursor-pointer items-center gap-2 text-xs text-cream/80">
            <input type="checkbox" checked={item.isPermissionCleared} disabled={pending} onChange={toggleVisible} className="accent-[var(--gold)]" />
            Visible
          </label>
        </div>

        <div className="flex items-center gap-1.5">
          <button type="button" onClick={() => setEditing((v) => !v)} className={ICON_BTN} aria-expanded={editing} title="Editar" aria-label="Editar foto">
            ✎
          </button>
          <button
            type="button"
            disabled={pending}
            onClick={() => run(() => setHeroImageAction(isHero ? null : item.id), isHero ? "Portada quitada" : "Ahora es la portada")}
            className={`${ICON_BTN} ${isHero ? "!border-gold !text-gold" : ""}`}
            title={isHero ? "Quitar de portada" : "Usar de portada"}
            aria-label={isHero ? "Quitar de portada" : "Usar de portada"}
          >
            ★
          </button>
          <button type="button" disabled={pending || isFirst} onClick={() => run(() => moveGalleryImageAction(item.id, -1))} className={ICON_BTN} title="Mover antes" aria-label="Mover antes">
            ←
          </button>
          <button type="button" disabled={pending || isLast} onClick={() => run(() => moveGalleryImageAction(item.id, 1))} className={ICON_BTN} title="Mover después" aria-label="Mover después">
            →
          </button>
          <button type="button" onClick={() => setConfirmDelete(true)} className={`${ICON_BTN} ml-auto hover:!border-red-400/60 hover:!text-red-200`} title="Eliminar" aria-label="Eliminar foto">
            ✕
          </button>
        </div>

        {confirmDelete && (
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-cream/80">¿Borrar definitivamente?</span>
            <button type="button" disabled={pending} onClick={() => run(() => deleteGalleryImageAction(item.id))} className="rounded-full border border-red-400/40 px-3 py-1 uppercase tracking-[0.15em] text-red-200">
              Sí
            </button>
            <button type="button" onClick={() => setConfirmDelete(false)} className="uppercase tracking-[0.15em] text-muted">No</button>
          </div>
        )}

        {editing && (
          <form onSubmit={onSave} className="flex flex-col gap-3 border-t border-cream/10 pt-3">
            <div>
              <label htmlFor={`alt-${item.id}`} className="field-label">Descripción</label>
              <input id={`alt-${item.id}`} name="alt" defaultValue={item.alt} required minLength={3} maxLength={200} className="field-input !py-2 text-sm" />
            </div>
            <div>
              <label htmlFor={`cat-${item.id}`} className="field-label">Tipo</label>
              <select id={`cat-${item.id}`} value={category} onChange={(e) => setCategory(e.target.value as PhotoCategory)} className="field-input !py-2 text-sm">
                {PHOTO_CATEGORIES.map((c) => (
                  <option key={c.value} value={c.value}>{c.label}</option>
                ))}
              </select>
            </div>
            {isDishPhoto && (
              <div>
                <label htmlFor={`menu-${item.id}`} className="field-label">Platillo</label>
                <select id={`menu-${item.id}`} name="menuItemId" defaultValue={menuItemId ?? ""} className="field-input !py-2 text-sm">
                  <option value="">Ninguno</option>
                  {menuOptions.map((m) => (
                    <option key={m.id} value={m.id}>{m.label}</option>
                  ))}
                </select>
              </div>
            )}
            <button type="submit" disabled={pending} className="btn-gold self-start !px-4 !py-2 text-xs disabled:opacity-60">
              Guardar
            </button>
          </form>
        )}
        <ActionMessage message={message} />
      </div>
    </li>
  );
}
