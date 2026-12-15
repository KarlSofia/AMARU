"use client";

import Link from "next/link";
import { useSession } from "@/lib/auth-client";

const BAR = "nav-link whitespace-nowrap text-[0.875rem] uppercase tracking-[0.16em] xl:tracking-[0.22em] text-cream/80 transition hover:text-gold";
const DRAWER = "inline-flex min-h-11 items-center text-sm uppercase tracking-[0.3em] text-cream/70 transition hover:text-gold";

/**
 * Se resuelve en el navegador para que las páginas públicas sigan siendo estáticas.
 * variant "bar" = en la barra del header; "drawer" = dentro del menú de celular.
 */
export function UserMenu({ variant = "bar", onNavigate }: { variant?: "bar" | "drawer"; onNavigate?: () => void }) {
  const { data, isPending } = useSession();
  const linkClass = variant === "bar" ? BAR : DRAWER;
  if (isPending) return <span className="w-24" aria-hidden />;
  if (!data) {
    return (
      <Link href="/login" className={linkClass} onClick={onNavigate}>
        Mi cuenta
      </Link>
    );
  }
  return (
    <div className={variant === "bar" ? "flex items-center gap-5 xl:gap-6" : "flex flex-col items-center gap-5"}>
      {(data.user as { role?: string | null }).role === "admin" && (
        <Link href="/admin" className={linkClass} onClick={onNavigate}>
          Admin
        </Link>
      )}
      <Link href="/perfil" className={linkClass} onClick={onNavigate}>
        Mi cuenta
      </Link>
    </div>
  );
}
