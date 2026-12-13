"use client";

import { CldUploadWidget } from "next-cloudinary";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { addGalleryImageAction } from "@/lib/admin/image-actions";

import type { PhotoCategory } from "@/db/schema";

type Props = {
  cloudName: string;
  apiKey: string;
  folder: string;
  category: PhotoCategory;
  /** Si se sube desde un platillo: una sola foto, se asigna y queda visible. */
  menuItemId?: number;
  label?: string;
  className?: string;
};

/** Botón para subir fotos. Las subidas van firmadas por /api/cloudinary/sign (solo admin). */
export function ImageUploader({ cloudName, apiKey, folder, category, menuItemId, label = "Subir fotos", className = "btn-gold" }: Props) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);

  return (
    <div>
      <CldUploadWidget
        signatureEndpoint="/api/cloudinary/sign"
        config={{ cloud: { cloudName, apiKey } }}
        options={{
          folder,
          multiple: !menuItemId,
          maxFiles: menuItemId ? 1 : 10,
          maxFileSize: 10_000_000, // 10 MB
          sources: ["local", "url", "camera"],
          resourceType: "image",
          clientAllowedFormats: ["jpg", "jpeg", "png", "webp", "heic", "avif"],
          language: "es",
        }}
        onSuccess={async (result) => {
          if (typeof result.info !== "object" || !result.info) return;
          const res = await addGalleryImageAction({
            publicId: result.info.public_id,
            width: result.info.width,
            height: result.info.height,
            category,
            menuItemId,
          });
          if (!res.ok) setError(res.message);
        }}
        onQueuesEnd={() => router.refresh()}
        onError={() => setError("No se pudo subir la foto. Revisa tu conexión e intenta de nuevo.")}
      >
        {({ open, isLoading }) => (
          <button type="button" onClick={() => open()} disabled={isLoading} className={`${className} disabled:opacity-60`}>
            {isLoading ? "Cargando…" : label}
          </button>
        )}
      </CldUploadWidget>
      {error && (
        <p role="alert" className="mt-3 text-sm text-red-200">
          {error}
        </p>
      )}
    </div>
  );
}
