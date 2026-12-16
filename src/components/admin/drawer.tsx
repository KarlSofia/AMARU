"use client";

import { useEffect, useId, useRef, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";

const subscribeNoop = () => () => {};

type Props = {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
};

/**
 * Ventana lateral del panel (para crear o editar sin que la página crezca).
 * Se comporta como ventana modal: lo de atrás queda inerte, Escape la cierra
 * y el foco regresa al botón que la abrió.
 */
export function Drawer({ open, onClose, title, children }: Props) {
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const mounted = useSyncExternalStore(subscribeNoop, () => true, () => false);
  const closeRef = useRef(onClose);
  useEffect(() => {
    closeRef.current = onClose;
  });

  useEffect(() => {
    if (!open) return;
    const opener = document.activeElement as HTMLElement | null;
    const behind = [document.querySelector("header"), document.querySelector("main"), document.querySelector("footer")].filter(
      (el): el is HTMLElement => el instanceof HTMLElement,
    );
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeRef.current();
    };
    document.documentElement.style.overflow = "hidden";
    behind.forEach((el) => (el.inert = true));
    // Foco al primer campo de la ventana (o al panel si no hay campos).
    // Se ignoran los campos ocultos (como el selector de archivo) y los deshabilitados.
    const candidates = panelRef.current?.querySelectorAll<HTMLElement>("input, select, textarea, button:not([data-close])") ?? [];
    const first = Array.from(candidates).find(
      (el) => !el.hasAttribute("disabled") && el.getAttribute("type") !== "hidden" && el.getClientRects().length > 0,
    );
    (first ?? panelRef.current)?.focus();
    window.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.style.overflow = "";
      behind.forEach((el) => (el.inert = false));
      window.removeEventListener("keydown", onKey);
      opener?.focus();
    };
  }, [open]);

  if (!mounted || !open) return null;

  return createPortal(
    <div className="fixed inset-0 z-[60] flex justify-end">
      <div className="absolute inset-0 bg-ink/70 backdrop-blur-sm" onClick={onClose} aria-hidden />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="menu-in relative flex h-full w-full max-w-xl flex-col overflow-y-auto border-l border-cream/10 bg-ink-soft shadow-2xl focus:outline-none"
      >
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-cream/10 bg-ink-soft px-6 py-5">
          <h2 id={titleId} className="font-display text-3xl">{title}</h2>
          <button
            type="button"
            data-close
            onClick={onClose}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-cream/20 text-cream/80 hover:border-gold hover:text-gold"
            aria-label="Cerrar"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
              <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
            </svg>
          </button>
        </div>
        <div className="flex-1 px-6 py-6">{children}</div>
      </div>
    </div>,
    document.body,
  );
}
