"use client";

import { useState } from "react";
import { CloudImage } from "@/components/media/cloud-image";
import { setMenuItemPhotoAction } from "@/lib/admin/image-actions";
import { ImageUploader } from "./image-uploader";
import { ActionMessage, useAdminAction } from "./use-admin-action";

type LibraryPhoto = { id: number; publicId: string; alt: string };

type Props = {
  itemId: number;
  dishName: string;
  publicId: string | null;
  section: "food" | "drinks";
  library: LibraryPhoto[];
  /** null si las fotos no están configuradas en el servidor. */
  cloud: { cloudName: string; apiKey: string } | null;
};

/** Foto de un platillo: subir una nueva, elegir una de la biblioteca o quitarla. */
export function DishPhoto({ itemId, dishName, publicId, section, library, cloud }: Props) {
  const { pending, message, run } = useAdminAction();
  const category = section === "drinks" ? "bebidas" : "platillos";
  const [picking, setPicking] = useState(false);

  return (
    <div className="flex flex-wrap items-start gap-5">
      <div className="relative aspect-[4/3] w-40 shrink-0 overflow-hidden rounded-xl border border-cream/10">
        <CloudImage publicId={publicId} alt={dishName} sizes="10rem" placeholderLabel="Sin foto" />
      </div>
      <div className="flex min-w-[14rem] flex-1 flex-col gap-3" aria-busy={pending}>
        <p className="field-label !mb-0">Foto del platillo</p>
        <div className="flex flex-wrap items-center gap-3">
          {cloud && (
            <ImageUploader
              cloudName={cloud.cloudName}
              apiKey={cloud.apiKey}
              folder={`amaru/${category}`}
              category={category}
              menuItemId={itemId}
              label={publicId ? "Cambiar foto" : "Subir foto"}
              className="btn-gold !px-4 !py-2 text-xs"
            />
          )}
          {publicId && (
            <button
              type="button"
              disabled={pending}
              onClick={() => run(() => setMenuItemPhotoAction(itemId, null), "Foto quitada")}
              className="text-xs uppercase tracking-[0.2em] text-muted hover:text-red-200"
            >
              Quitar foto
            </button>
          )}
        </div>
        {library.length > 0 && (
          <div>
            <button
              type="button"
              onClick={() => setPicking((v) => !v)}
              aria-expanded={picking}
              className="text-xs uppercase tracking-[0.2em] text-gold-soft hover:text-gold"
            >
              {picking ? "Cerrar biblioteca" : `O elige una de la biblioteca (${library.length})`}
            </button>
            {picking && (
              <ul className="mt-3 grid max-h-72 grid-cols-3 gap-2 overflow-y-auto pr-1 sm:grid-cols-4 lg:grid-cols-6">
                {library.map((p) => {
                  const selected = p.publicId === publicId;
                  return (
                    <li key={p.id}>
                      <button
                        type="button"
                        disabled={pending || selected}
                        onClick={() => run(() => setMenuItemPhotoAction(itemId, p.id), "Foto asignada", () => setPicking(false))}
                        aria-label={`Usar esta foto: ${p.alt}`}
                        aria-pressed={selected}
                        className={`relative block aspect-square w-full overflow-hidden rounded-lg border-2 transition ${
                          selected ? "border-gold" : "border-transparent hover:border-gold/60"
                        }`}
                      >
                        <CloudImage publicId={p.publicId} alt="" sizes="6rem" />
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        )}
        <ActionMessage message={message} />
      </div>
    </div>
  );
}
