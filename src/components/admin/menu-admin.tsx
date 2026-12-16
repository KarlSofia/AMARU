"use client";

import { useRef, useState } from "react";
import {
  archiveCategoryAction,
  archiveMenuItemAction,
  moveCategoryAction,
  moveMenuItemAction,
  saveCategoryAction,
  saveMenuItemAction,
} from "@/lib/admin/menu-actions";
import { ICON_BTN, TEXT_BTN } from "./admin-ui";
import { DishPhoto } from "./dish-photo";
import { Drawer } from "./drawer";
import { ActionMessage, useAdminAction } from "./use-admin-action";

type Category = { id: number; name: string; description: string | null; section: "food" | "drinks" };
type CategoryOption = { id: number; name: string };
type Item = {
  id: number;
  categoryId: number;
  name: string;
  description: string | null;
  priceMxn: number | null;
  isSignature: boolean;
  isAvailable: boolean;
  imagePublicId: string | null;
};
type PhotoProps = {
  section: "food" | "drinks";
  library: { id: number; publicId: string; alt: string }[];
  cloud: { cloudName: string; apiKey: string } | null;
};

/* ─────────── Categoría ─────────── */

export function CategoryForm({ category, onSaved }: { category?: Category; onSaved?: () => void }) {
  const { pending, message, run } = useAdminAction();

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    run(
      () =>
        saveCategoryAction(category?.id ?? null, {
          name: String(f.get("name") ?? ""),
          description: String(f.get("description") ?? ""),
          section: f.get("section") === "drinks" ? "drinks" : "food",
        }),
      undefined,
      onSaved,
    );
  }

  const p = category ? `cat-${category.id}` : "cat-new";
  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-5" aria-busy={pending}>
      <div>
        <label htmlFor={`${p}-name`} className="field-label">Nombre de la categoría</label>
        <input id={`${p}-name`} name="name" defaultValue={category?.name} required minLength={2} maxLength={80} className="field-input" placeholder="Entradas" />
      </div>
      <div>
        <label htmlFor={`${p}-section`} className="field-label">Sección</label>
        <select id={`${p}-section`} name="section" defaultValue={category?.section ?? "food"} className="field-input">
          <option value="food">Cocina</option>
          <option value="drinks">Bebidas</option>
        </select>
      </div>
      <div>
        <label htmlFor={`${p}-desc`} className="field-label">Descripción (opcional)</label>
        <textarea id={`${p}-desc`} name="description" defaultValue={category?.description ?? ""} maxLength={300} rows={2} className="field-input" />
      </div>
      <ActionMessage message={message} />
      <button type="submit" disabled={pending} className="btn-gold self-start disabled:opacity-60">
        {pending ? "Guardando…" : category ? "Guardar cambios" : "Crear categoría"}
      </button>
    </form>
  );
}

export function NewCategoryButton() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="btn-gold !px-5 !py-3 text-xs">+ Nueva categoría</button>
      <Drawer open={open} onClose={() => setOpen(false)} title="Nueva categoría">
        <CategoryForm onSaved={() => setOpen(false)} />
      </Drawer>
    </>
  );
}

export function CategoryRowActions({
  category,
  archived,
  isFirst,
  isLast,
}: {
  category: Category;
  archived: boolean;
  isFirst: boolean;
  isLast: boolean;
}) {
  const { pending, message, run } = useAdminAction();
  const [open, setOpen] = useState(false);
  return (
    <div className="flex flex-wrap items-center justify-end gap-2">
      {!archived && (
        <>
          <button type="button" aria-label={`Subir ${category.name}`} disabled={pending || isFirst} onClick={() => run(() => moveCategoryAction(category.id, -1))} className={ICON_BTN}>↑</button>
          <button type="button" aria-label={`Bajar ${category.name}`} disabled={pending || isLast} onClick={() => run(() => moveCategoryAction(category.id, 1))} className={ICON_BTN}>↓</button>
          <button type="button" onClick={() => setOpen(true)} className={ICON_BTN}>Editar</button>
        </>
      )}
      <button
        type="button"
        disabled={pending}
        onClick={() => run(() => archiveCategoryAction(category.id, !archived))}
        className={`${TEXT_BTN} ml-1 ${archived ? "text-gold-soft hover:text-gold" : "text-muted hover:text-red-200"}`}
      >
        {archived ? "Restaurar" : "Archivar"}
        <span className="sr-only"> {category.name}</span>
      </button>
      <ActionMessage message={message} />
      <Drawer open={open} onClose={() => setOpen(false)} title="Editar categoría">
        <CategoryForm category={category} onSaved={() => setOpen(false)} />
      </Drawer>
    </div>
  );
}

/* ─────────── Platillo ─────────── */

export function MenuItemForm({
  item,
  categories,
  categoryId,
  onSaved,
}: {
  item?: Item;
  categories: CategoryOption[];
  categoryId?: number;
  onSaved?: () => void;
}) {
  const { pending, message, run } = useAdminAction();

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    run(
      () =>
        saveMenuItemAction(item?.id ?? null, {
          categoryId: String(f.get("categoryId") ?? ""),
          name: String(f.get("name") ?? ""),
          description: String(f.get("description") ?? ""),
          priceMxn: String(f.get("priceMxn") ?? ""),
          isSignature: f.get("isSignature") === "on",
          isAvailable: f.get("isAvailable") === "on",
        }),
      undefined,
      onSaved,
    );
  }

  const p = item ? `item-${item.id}` : "item-new";
  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-5" aria-busy={pending}>
      <div>
        <label htmlFor={`${p}-name`} className="field-label">Nombre</label>
        <input id={`${p}-name`} name="name" defaultValue={item?.name} required minLength={2} maxLength={120} className="field-input" />
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor={`${p}-cat`} className="field-label">Categoría</label>
          <select id={`${p}-cat`} name="categoryId" defaultValue={item?.categoryId ?? categoryId ?? categories[0]?.id} className="field-input">
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor={`${p}-price`} className="field-label">Precio (MXN)</label>
          <input id={`${p}-price`} name="priceMxn" type="number" min={0} step={1} inputMode="numeric" defaultValue={item?.priceMxn ?? ""} placeholder="Vacío = precio en sitio" className="field-input" />
        </div>
      </div>
      <div>
        <label htmlFor={`${p}-desc`} className="field-label">Descripción (opcional)</label>
        <textarea id={`${p}-desc`} name="description" defaultValue={item?.description ?? ""} maxLength={500} rows={3} className="field-input" />
      </div>
      <div className="flex flex-col gap-3 text-sm text-cream/80">
        <label className="flex items-start gap-3">
          <input type="checkbox" name="isAvailable" defaultChecked={item?.isAvailable ?? true} className="mt-1 h-4 w-4 accent-[var(--gold)]" />
          <span>Visible en el menú <span className="text-muted">(desmárcalo si hoy no hay o se agotó)</span></span>
        </label>
        <label className="flex items-start gap-3">
          <input type="checkbox" name="isSignature" defaultChecked={item?.isSignature ?? false} className="mt-1 h-4 w-4 accent-[var(--gold)]" />
          <span>Platillo insignia <span className="text-muted">(aparece en la página de inicio)</span></span>
        </label>
      </div>
      <ActionMessage message={message} />
      <button type="submit" disabled={pending} className="btn-gold self-start disabled:opacity-60">
        {pending ? "Guardando…" : item ? "Guardar cambios" : "Agregar platillo"}
      </button>
    </form>
  );
}

export function NewItemButton({ categories, categoryId }: { categories: CategoryOption[]; categoryId?: number }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} disabled={categories.length === 0} className="btn-gold !px-5 !py-3 text-xs disabled:opacity-50">
        + Nuevo platillo
      </button>
      <Drawer open={open} onClose={() => setOpen(false)} title="Nuevo platillo">
        <MenuItemForm categories={categories} categoryId={categoryId} onSaved={() => setOpen(false)} />
        <p className="mt-6 text-sm text-muted">La foto se agrega después, desde Editar.</p>
      </Drawer>
    </>
  );
}

export function ItemRowActions({
  item,
  archived,
  categories,
  photo,
  move,
}: {
  item: Item;
  archived: boolean;
  categories: CategoryOption[];
  photo: PhotoProps;
  /** Solo cuando la tabla muestra una categoría completa en su orden. */
  move: { isFirst: boolean; isLast: boolean } | null;
}) {
  const { pending, message, run } = useAdminAction();
  const [open, setOpen] = useState(false);
  return (
    <div className="flex flex-wrap items-center justify-end gap-2">
      {move && !archived && (
        <>
          <button type="button" aria-label={`Subir ${item.name}`} disabled={pending || move.isFirst} onClick={() => run(() => moveMenuItemAction(item.id, -1))} className={ICON_BTN}>↑</button>
          <button type="button" aria-label={`Bajar ${item.name}`} disabled={pending || move.isLast} onClick={() => run(() => moveMenuItemAction(item.id, 1))} className={ICON_BTN}>↓</button>
        </>
      )}
      {!archived && (
        <button type="button" onClick={() => setOpen(true)} className={ICON_BTN}>
          Editar<span className="sr-only"> {item.name}</span>
        </button>
      )}
      <button
        type="button"
        disabled={pending}
        onClick={() => run(() => archiveMenuItemAction(item.id, !archived))}
        className={`${TEXT_BTN} ml-1 ${archived ? "text-gold-soft hover:text-gold" : "text-muted hover:text-red-200"}`}
      >
        {archived ? "Restaurar" : "Archivar"}
        <span className="sr-only"> {item.name}</span>
      </button>
      <ActionMessage message={message} />
      <Drawer open={open} onClose={() => setOpen(false)} title="Editar platillo">
        <div className="flex flex-col gap-8">
          <DishPhoto itemId={item.id} dishName={item.name} publicId={item.imagePublicId} {...photo} />
          <div className="border-t border-cream/10 pt-6">
            <MenuItemForm item={item} categories={categories} onSaved={() => setOpen(false)} />
          </div>
        </div>
      </Drawer>
    </div>
  );
}

/* ─────────── Filtros ─────────── */

/** Buscador y filtro por categoría. Es un formulario GET: funciona también sin JavaScript. */
export function MenuFilters({ q, cat, estado, categories }: { q: string; cat: string; estado: string; categories: CategoryOption[] }) {
  const formRef = useRef<HTMLFormElement>(null);
  return (
    <form ref={formRef} action="/admin/menu" className="flex flex-wrap items-end gap-3" role="search">
      {estado && <input type="hidden" name="estado" value={estado} />}
      <div className="min-w-[14rem] flex-1">
        <label htmlFor="q" className="field-label">Buscar</label>
        <input id="q" name="q" type="search" defaultValue={q} placeholder="Nombre o ingrediente" className="field-input !py-2.5" />
      </div>
      <div className="w-full sm:w-56">
        <label htmlFor="cat" className="field-label">Categoría</label>
        <select id="cat" name="cat" defaultValue={cat} onChange={() => formRef.current?.requestSubmit()} className="field-input !py-2.5">
          <option value="">Todas</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </div>
      <button type="submit" className="btn-ghost !px-5 !py-2.5 text-xs">Buscar</button>
    </form>
  );
}
